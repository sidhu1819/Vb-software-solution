import { getAdminSession } from "@/lib/auth";
import {
  describeDbError,
  getCustomer,
  listCustomerInvoices,
  listCustomerProjects,
} from "@/lib/db";
import { apiError, apiOk, isUuid } from "@/lib/http";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  const session = await getAdminSession();
  if (!session) return apiError("Admin login is required.", 401);

  const { id } = await context.params;
  if (!isUuid(id)) return apiError("Customer not found.", 404);

  try {
    const customer = await getCustomer(id);
    if (!customer) return apiError("Customer not found.", 404);

    const [projects, invoices] = await Promise.all([
      listCustomerProjects(customer.id),
      listCustomerInvoices(customer.id),
    ]);
    return apiOk({ customer, projects, invoices });
  } catch (error) {
    console.error("Admin customer load failed:", error);
    return apiError(describeDbError(error), 500);
  }
}
