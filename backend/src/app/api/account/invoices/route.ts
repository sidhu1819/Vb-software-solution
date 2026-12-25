import { getCustomerSession } from "@/lib/auth";
import { describeDbError, listCustomerInvoices } from "@/lib/db";
import { apiError, apiOk } from "@/lib/http";

export async function GET() {
  const session = await getCustomerSession();
  if (!session) return apiError("Sign in to view your invoices.", 401);

  try {
    const invoices = await listCustomerInvoices(session.customerId);
    return apiOk({ invoices });
  } catch (error) {
    console.error("Customer invoices load failed:", error);
    return apiError(describeDbError(error), 500);
  }
}
