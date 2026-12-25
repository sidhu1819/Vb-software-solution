import { createHash, randomBytes } from "crypto";
import { findAuthUserByEmail, getAdminEmail, isAuthConfigured, siteUrl } from "@/lib/auth";
import {
  dbDelete,
  dbInsert,
  describeDbError,
  findAdminByEmail,
  findCustomerByEmail,
} from "@/lib/db";
import { buildPasswordResetEmail, emailConfigError, isEmailConfigured, sendEmail } from "@/lib/email";
import { apiError, apiOk, cleanText, isEmail, readJson } from "@/lib/http";

const RESET_TTL_MS = 60 * 60 * 1000;

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body) return apiError("We could not read your request. Try again.", 400);

  const email = cleanText(body.email, 200).toLowerCase();
  const portal = body.portal === "admin" || body.portal === "customer" ? body.portal : "";

  if (!portal) return apiError("Use the login page.", 400);
  if (!isEmail(email)) return apiError("Enter a valid email address.", 400);
  if (!isAuthConfigured()) {
    return apiError(
      "Login is not connected yet. Add the Supabase keys to the server environment.",
      503,
    );
  }
  if (!isEmailConfigured()) {
    console.error("Forgot password email config:", emailConfigError());
    return apiError("Password reset email is not set up yet. Contact us for help.", 503);
  }

  const genericMessage =
    "If this email has a login, we sent a reset link. Check your inbox and spam folder.";

  try {
    let target: { authUserId: string; role: "admin" | "customer"; name: string } | null = null;

    if (portal === "admin") {
      if (email === getAdminEmail()) {
        const authUser = await findAuthUserByEmail(email);
        if (authUser) target = { authUserId: authUser.id, role: "admin", name: "" };
      } else {
        const admin = await findAdminByEmail(email);
        if (admin?.auth_user_id) {
          target = { authUserId: admin.auth_user_id, role: "admin", name: admin.name };
        }
      }
    } else {
      const customer = await findCustomerByEmail(email);
      if (customer?.auth_user_id && email !== getAdminEmail()) {
        target = { authUserId: customer.auth_user_id, role: "customer", name: customer.name };
      }
    }

    if (!target) return apiOk({ message: genericMessage });

    await dbDelete(
      "password_resets",
      `auth_user_id=eq.${encodeURIComponent(target.authUserId)}&used_at=is.null`,
    ).catch((error) => {
      console.error("Could not clear old password resets:", error);
    });

    const token = randomBytes(32).toString("base64url");
    const expiresAt = new Date(Date.now() + RESET_TTL_MS).toISOString();

    await dbInsert(
      "password_resets",
      {
        auth_user_id: target.authUserId,
        email,
        role: target.role,
        token_hash: hashToken(token),
        expires_at: expiresAt,
      },
      "return=minimal",
    );

    const resetUrl = `${siteUrl()}/reset-password?token=${encodeURIComponent(token)}`;
    const details = buildPasswordResetEmail({
      name: target.name || undefined,
      email,
      resetUrl,
      role: target.role,
    });
    const result = await sendEmail({
      to: email,
      subject: details.subject,
      html: details.html,
      text: details.text,
      replyTo: getAdminEmail(),
    });
    if (!result.ok) {
      console.error("Password reset email failed:", result.error);
      return apiError("Could not send the reset email right now. Try again in a bit or contact us for help.", 502);
    }

    return apiOk({ message: genericMessage });
  } catch (error) {
    console.error("Forgot password failed:", error);
    return apiError(describeDbError(error), 500);
  }
}
