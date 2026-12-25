import { createHash } from "crypto";
import { passwordMeetsRules, setAuthUserPassword } from "@/lib/auth";
import { dbSelect, dbUpdate, describeDbError } from "@/lib/db";
import { apiError, apiOk, cleanText, readJson } from "@/lib/http";
import type { PasswordResetRow } from "@/lib/types";

export async function POST(request: Request) {
  const body = await readJson(request);
  if (!body) return apiError("We could not read your request. Try again.", 400);

  const token = cleanText(body.token, 300);
  const password = typeof body.password === "string" ? body.password : "";

  if (!token) return apiError("This reset link is incomplete. Request a new one.", 400);
  const ruleError = passwordMeetsRules(password);
  if (ruleError) return apiError(ruleError, 400);

  try {
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const rows = await dbSelect<PasswordResetRow>(
      "password_resets",
      `select=*&token_hash=eq.${tokenHash}&limit=1`,
    );
    const reset = rows[0];

    if (!reset || reset.used_at || new Date(reset.expires_at).getTime() < Date.now()) {
      return apiError("This reset link is invalid or has expired. Request a new one.", 400);
    }

    const updated = await setAuthUserPassword(reset.auth_user_id, password);
    if (!updated.ok) {
      return apiError(
        "Could not set your new password right now. Request a new link and try again.",
        502,
      );
    }

    try {
      await dbUpdate(
        "password_resets",
        `auth_user_id=eq.${encodeURIComponent(reset.auth_user_id)}&used_at=is.null`,
        { used_at: new Date().toISOString() },
      );
    } catch (error) {
      console.error("Could not mark reset link as used:", error);
    }

    return apiOk({
      loginPath: reset.role === "admin" ? "/admin/login" : "/login",
      message: "Your password is changed. Sign in with your new password.",
    });
  } catch (error) {
    console.error("Password reset failed:", error);
    return apiError(describeDbError(error), 500);
  }
}
