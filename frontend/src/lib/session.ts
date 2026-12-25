import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";

export const SESSION_COOKIE = "vb_session";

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
  const value = (process.env.SESSION_SECRET || "").trim();
  if (!value) throw new Error("Session secret is not configured.");
  return value;
}

function sign(payload: string): string {
  return createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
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
