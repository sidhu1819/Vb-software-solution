import {
  getCustomerSession,
  passwordMeetsRules,
  setAuthUserPassword,
  signInWithPassword,
} from "@/lib/auth";
import { describeDbError, getCustomer } from "@/lib/db";
import { apiError, apiOk, readJson } from "@/lib/http";

export async function POST(request: Request) {
  const session = await getCustomerSession();
  if (!session) return apiError("Sign in to change your password.", 401);

  const body = await readJson(request);
  if (!body) return apiError("We could not read your request. Try again.", 400);

  const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";
  const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";

  if (!currentPassword) return apiError("Enter your current password.", 400);
  const ruleError = passwordMeetsRules(newPassword);
  if (ruleError) return apiError(ruleError, 400);
  if (currentPassword === newPassword) {
    return apiError("Choose a password that is different from your current one.", 400);
  }

  try {
    const customer = await getCustomer(session.customerId);
    if (!customer || !customer.auth_user_id) {
      return apiError("Your login is not active. Contact us for help.", 400);
    }

    const verified = await signInWithPassword(customer.email, currentPassword);
    if (!verified.ok) {
      if (verified.notConfigured) return apiError(verified.error, 503);
      if (verified.unreachable) return apiError(verified.error, 502);
      return apiError("Your current password is wrong.", 400);
    }

    const updated = await setAuthUserPassword(customer.auth_user_id, newPassword);
    if (!updated.ok) return apiError(updated.error || "Could not update your password.", 502);

    return apiOk({}, 200);
  } catch (error) {
    console.error("Password change failed:", error);
    return apiError(describeDbError(error), 500);
  }
}
