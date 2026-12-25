import { NextResponse } from "next/server";
import {
  SESSION_COOKIE,
  createSessionToken,
  getAdminEmail,
  isAuthConfigured,
  resolveCustomerSession,
  sessionCookieOptions,
  signInWithPassword,
  type Session,
} from "@/lib/auth";
import { apiError, cleanText, isEmail, readJson } from "@/lib/http";

export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body) return apiError("We could not read your request. Try again.", 400);

  const email = cleanText(body.email, 200).toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";
  const portal = body.portal === "admin" || body.portal === "customer" ? body.portal : "";

  if (!portal) return apiError("Use the login page.", 400);
  if (!isEmail(email)) return apiError("Enter a valid email address.", 400);
  if (!password) return apiError("Enter your password.", 400);
  if (!isAuthConfigured()) {
    return apiError("Login is not connected yet. Add the Supabase keys to the server environment.", 503);
  }

  const result = await signInWithPassword(email, password);
  if (!result.ok) {
    return apiError(result.error, result.notConfigured ? 503 : result.unreachable ? 502 : 401);
  }

  const { user } = result;
  let session: Omit<Session, "exp">;
  let redirectTo: string;

  if (portal === "admin") {
    if (user.email !== getAdminEmail() && !user.isAdminRole) {
      return apiError("This account is not an admin. Use the customer login page.", 403);
    }
    session = { role: "admin", userId: user.id, email: user.email, name: "Admin" };
    redirectTo = "/admin";
  } else {
    const resolved = await resolveCustomerSession(user);
    if (!resolved.ok) {
      if (user.email === getAdminEmail() || user.isAdminRole) {
        return apiError("Use the admin login page for this account.", 403);
      }
      return apiError(resolved.error, 403);
    }
    session = {
      role: "customer",
      userId: user.id,
      email: resolved.email,
      name: resolved.name,
      customerId: resolved.customerId,
    };
    redirectTo = "/account";
  }

  try {
    const response = NextResponse.json({ ok: true, redirect: redirectTo });
    response.cookies.set(SESSION_COOKIE, createSessionToken(session), sessionCookieOptions);
    return response;
  } catch (error) {
    console.error("Session creation failed:", error);
    return apiError("Could not start your session. Check the server environment and try again.", 500);
  }
}
