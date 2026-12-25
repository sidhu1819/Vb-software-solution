import { getAdminSession } from "@/lib/auth";
import { describeDbError, listCustomers, listInvoices, listProjects } from "@/lib/db";
import { apiError, apiOk } from "@/lib/http";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return apiError("Admin login is required.", 401);

  try {
    const [invoices, customers, projects] = await Promise.all([
      listInvoices(),
      listCustomers(),
      listProjects(),
    ]);
    return apiOk({ invoices, customers, projects });
  } catch (error) {
    console.error("Admin sales load failed:", error);
    return apiError(describeDbError(error), 500);
  }
}
