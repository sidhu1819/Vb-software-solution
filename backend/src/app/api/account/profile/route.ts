import { getCustomerSession } from "@/lib/auth";
import { dbUpdate, describeDbError, getCustomer } from "@/lib/db";
import { apiError, apiOk, cleanText, readJson } from "@/lib/http";
import type { Customer } from "@/lib/types";

export async function PATCH(request: Request) {
  const session = await getCustomerSession();
  if (!session) return apiError("Sign in to update your profile.", 401);

  const body = await readJson(request);
  if (!body) return apiError("We could not read your request. Try again.", 400);

  const name = cleanText(body.name, 120);
  const phone = cleanText(body.phone, 30);
  const company = cleanText(body.company, 160);

  if (name.length < 2) return apiError("Enter your name.", 400);
  if (phone) {
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 13) {
      return apiError("Enter a valid phone number with 10 digits, or leave it empty.", 400);
    }
  }

  try {
    const rows = await dbUpdate<Customer>("customers", `id=eq.${session.customerId}`, {
      name,
      phone: phone || null,
      company: company || null,
    });
    return apiOk({ customer: rows[0] ?? null });
  } catch (error) {
    console.error("Profile update failed:", error);
    return apiError(describeDbError(error), 500);
  }
}

export async function GET() {
  const session = await getCustomerSession();
  if (!session) return apiError("Sign in to view your profile.", 401);

  try {
    const customer = await getCustomer(session.customerId);
    return apiOk({ customer });
  } catch (error) {
    console.error("Customer profile load failed:", error);
    return apiError(describeDbError(error), 500);
  }
}
