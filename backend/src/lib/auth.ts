import { createHmac, randomBytes, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { site } from "@/lib/content";
import { findAdminByAuthId, findCustomerByAuthId } from "@/lib/db";

export const SESSION_COOKIE = "vb_session";
const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;

export type Role = "admin" | "customer";

export type Session = {
  role: Role;
  userId: string;
  email: string;
  name: string;
  customerId?: string;
  exp: number;
};

function sessionSecret(): string {
  const value = (process.env.SESSION_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  if (!value) throw new Error("Session secret is not configured.");
  return value;
}

function sign(payload: string): string {
  return createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
}

export function createSessionToken(session: Omit<Session, "exp">): string {
  const full: Session = {
    ...session,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const payload = Buffer.from(JSON.stringify(full)).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string): Session | null {
  try {
    const [payload, signature] = token.split(".");
    if (!payload || !signature) return null;

    const expected = sign(payload);
    const givenBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expected);
    if (givenBuffer.length !== expectedBuffer.length) return null;
    if (!timingSafeEqual(givenBuffer, expectedBuffer)) return null;

    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Session;
    if (!session || typeof session.exp !== "number") return null;
    if (session.exp * 1000 < Date.now()) return null;
    if (session.role !== "admin" && session.role !== "customer") return null;
    return session;
  } catch {
    return null;
  }
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_TTL_SECONDS,
};

export async function getSession(): Promise<Session | null> {
  try {
    const store = await cookies();
    const token = store.get(SESSION_COOKIE)?.value;
    return token ? verifySessionToken(token) : null;
  } catch {
    return null;
  }
}

export async function requireAdmin(): Promise<Session> {
  await connection();
  const session = await getSession();
  if (!session || session.role !== "admin") redirect("/admin/login");
  return session;
}

export type CustomerSession = Session & { role: "customer"; customerId: string };

export async function requireCustomer(): Promise<CustomerSession> {
  await connection();
  const session = await getSession();
  if (!session || session.role !== "customer" || !session.customerId) redirect("/login");
  return session as CustomerSession;
}

export async function getAdminSession(): Promise<Session | null> {
  const session = await getSession();
  return session?.role === "admin" ? session : null;
}

export async function getCustomerSession(): Promise<CustomerSession | null> {
  const session = await getSession();
  if (!session || session.role !== "customer" || !session.customerId) return null;
  return session as CustomerSession;
}

// ---------- Supabase Auth (GoTrue) ----------

function authConfig(): { url: string; serviceKey: string; anonKey: string } | null {
  const url = (process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL ?? "")
    .trim()
    .replace(/\/+$/, "");
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY ?? "").trim();
  const anonKey =
    (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.SUPABASE_PUBLISHABLE_KEY ?? "").trim() ||
    serviceKey;
  if (!url || !serviceKey || !anonKey) return null;
  return { url, serviceKey, anonKey };
}

export function isAuthConfigured(): boolean {
  return authConfig() !== null;
}

export function getAdminEmail(): string {
  return (process.env.ADMIN_EMAIL || site.email).trim().toLowerCase();
}

export function passwordMeetsRules(password: string): string {
  if (password.length < 8) return "Use at least 8 characters for the password.";
  if (password.length > 72) return "Use 72 characters or fewer for the password.";
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return "Use at least one letter and one number in the password.";
  }
  return "";
}

export function generatePassword(length = 12): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const bytes = randomBytes(length);
  let value = "";
  for (let index = 0; index < length; index += 1) {
    value += alphabet[bytes[index] % alphabet.length];
  }
  if (!/[0-9]/.test(value) || !/[A-Za-z]/.test(value)) {
    value = `Vb${value.slice(2)}7`;
  }
  return value;
}

export type AuthUser = {
  id: string;
  email: string;
  isAdminRole: boolean;
};

export async function isAdminAccount(user: AuthUser): Promise<boolean> {
  if (user.email.toLowerCase() === getAdminEmail() || user.isAdminRole) return true;
  try {
    return Boolean(await findAdminByAuthId(user.id));
  } catch (error) {
    console.error("Admin lookup failed:", error);
    return false;
  }
}

export type SignInResult =
  | { ok: true; user: AuthUser }
  | { ok: false; error: string; unreachable?: boolean; notConfigured?: boolean };

export async function signInWithPassword(
  email: string,
  password: string,
): Promise<SignInResult> {
  const config = authConfig();
  if (!config) {
    return {
      ok: false,
      notConfigured: true,
      error: "Login is not connected yet. Add the Supabase keys to the server environment.",
    };
  }

  try {
    const response = await fetch(`${config.url}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: {
        apikey: config.anonKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
      cache: "no-store",
    });
    const data = (await response.json().catch(() => null)) as
      | {
          user?: { id?: string; email?: string; app_metadata?: { role?: string } };
          error_description?: string;
          msg?: string;
          error?: string;
          message?: string;
        }
      | null;

    if (!response.ok || !data?.user?.id) {
      const detail = String(
        data?.error_description || data?.msg || data?.message || data?.error || "",
      );
      if (/email not confirmed/i.test(detail)) {
        return {
          ok: false,
          error: "This email is not confirmed yet. Confirm it in Supabase, Authentication, Users.",
        };
      }
      if (response.status === 400 || response.status === 401) {
        return { ok: false, error: "Wrong email or password." };
      }
      console.error("Login failed:", response.status, detail);
      return { ok: false, error: "Could not sign in right now. Try again." };
    }

    return {
      ok: true,
      user: {
        id: data.user.id,
        email: String(data.user.email ?? email).toLowerCase(),
        isAdminRole: data.user.app_metadata?.role === "admin",
      },
    };
  } catch (error) {
    console.error("Login request failed:", error);
    return { ok: false, unreachable: true, error: "Could not reach the login service. Try again." };
  }
}

export type CreateAuthUserResult =
  | { ok: true; id: string }
  | { ok: false; error: string; existing?: boolean };

async function createAuthUserWithOptions(
  email: string,
  password: string,
  options: { appMetadata?: Record<string, unknown>; failureMessage: string },
): Promise<CreateAuthUserResult> {
  const config = authConfig();
  if (!config) return { ok: false, error: "Login service is not connected yet." };

  try {
    const response = await fetch(`${config.url}/auth/v1/admin/users`, {
      method: "POST",
      headers: {
        apikey: config.serviceKey,
        Authorization: `Bearer ${config.serviceKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        password,
        email_confirm: true,
        ...(options.appMetadata ? { app_metadata: options.appMetadata } : {}),
      }),
      cache: "no-store",
    });
    const data = (await response.json().catch(() => null)) as
      | { id?: string; msg?: string; message?: string; error_description?: string; error?: string }
      | null;

    if (!response.ok || !data?.id) {
      const detail = String(data?.msg || data?.message || data?.error_description || data?.error || "");
      if (response.status === 422 || /already|exists|registered/i.test(detail)) {
        return {
          ok: false,
          existing: true,
          error: "A login already exists for this email address.",
        };
      }
      console.error("Create auth user failed:", response.status, detail);
      return { ok: false, error: options.failureMessage };
    }

    return { ok: true, id: data.id };
  } catch (error) {
    console.error("Create auth user request failed:", error);
    return { ok: false, error: "Could not reach the login service. Try again." };
  }
}

export function createAuthUser(
  email: string,
  password: string,
): Promise<CreateAuthUserResult> {
  return createAuthUserWithOptions(email, password, {
    failureMessage: "Could not create the customer login. Try again.",
  });
}

export function createAdminAuthUser(
  email: string,
  password: string,
): Promise<CreateAuthUserResult> {
  return createAuthUserWithOptions(email, password, {
    appMetadata: { role: "admin" },
    failureMessage: "Could not create the admin login. Try again.",
  });
}

export async function findAuthUserByEmail(
  email: string,
): Promise<{ id: string; email: string } | null> {
  const config = authConfig();
  if (!config) return null;

  const target = email.trim().toLowerCase();
  const perPage = 200;
  try {
    for (let page = 1; page <= 50; page += 1) {
      const response = await fetch(
        `${config.url}/auth/v1/admin/users?page=${page}&per_page=${perPage}`,
        {
          headers: {
            apikey: config.serviceKey,
            Authorization: `Bearer ${config.serviceKey}`,
            Accept: "application/json",
          },
          cache: "no-store",
        },
      );
      if (!response.ok) {
        console.error("List auth users failed:", response.status, await response.text().catch(() => ""));
        return null;
      }
      const data = (await response.json().catch(() => null)) as
        | { id?: string; email?: string }[]
        | { users?: { id?: string; email?: string }[] }
        | null;
      const users = Array.isArray(data) ? data : (data?.users ?? []);
      const found = users.find((user) => String(user.email ?? "").toLowerCase() === target);
      if (found?.id) {
        return { id: found.id, email: String(found.email ?? target).toLowerCase() };
      }
      if (users.length < perPage) break;
    }
    return null;
  } catch (error) {
    console.error("List auth users request failed:", error);
    return null;
  }
}

export async function setAuthUserPassword(
  userId: string,
  password: string,
): Promise<{ ok: boolean; error?: string }> {
  const config = authConfig();
  if (!config) return { ok: false, error: "Login service is not connected yet." };

  try {
    const response = await fetch(`${config.url}/auth/v1/admin/users/${encodeURIComponent(userId)}`, {
      method: "PUT",
      headers: {
        apikey: config.serviceKey,
        Authorization: `Bearer ${config.serviceKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ password }),
      cache: "no-store",
    });
    if (!response.ok) {
      console.error("Password update failed:", response.status, await response.text().catch(() => ""));
      return { ok: false, error: "Could not update the password. Try again." };
    }
    return { ok: true };
  } catch (error) {
    console.error("Password update request failed:", error);
    return { ok: false, error: "Could not reach the login service. Try again." };
  }
}

export async function deleteAuthUser(userId: string): Promise<void> {
  const config = authConfig();
  if (!config) return;
  try {
    await fetch(`${config.url}/auth/v1/admin/users/${encodeURIComponent(userId)}`, {
      method: "DELETE",
      headers: {
        apikey: config.serviceKey,
        Authorization: `Bearer ${config.serviceKey}`,
      },
      cache: "no-store",
    });
  } catch (error) {
    console.error("Could not clean up auth user:", error);
  }
}

export async function resolveCustomerSession(
  user: AuthUser,
): Promise<{ ok: true; customerId: string; name: string; email: string } | { ok: false; error: string }> {
  try {
    const customer = await findCustomerByAuthId(user.id);
    if (!customer) {
      return {
        ok: false,
        error: "No customer account is linked to this login. Contact us for help.",
      };
    }
    return { ok: true, customerId: customer.id, name: customer.name, email: customer.email };
  } catch (error) {
    console.error("Customer lookup failed:", error);
    return { ok: false, error: "Could not load your account right now. Try again." };
  }
}

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
}
