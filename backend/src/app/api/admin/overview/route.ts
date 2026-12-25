import { getAdminSession } from "@/lib/auth";
import {
  describeDbError,
  getUnreadAdminMessageCounts,
  listBookings,
  listCustomers,
  listInvoices,
  listProjects,
} from "@/lib/db";
import { apiError, apiOk } from "@/lib/http";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return apiError("Admin login is required.", 401);

  try {
    const [bookings, customers, projects, invoices, unreadCounts] = await Promise.all([
      listBookings(),
      listCustomers(),
      listProjects(),
      listInvoices(),
      getUnreadAdminMessageCounts(),
    ]);
    const unreadMessages = Object.values(unreadCounts).reduce((sum, count) => sum + count, 0);
    return apiOk({ bookings, customers, projects, invoices, unreadMessages });
  } catch (error) {
    console.error("Admin overview load failed:", error);
    return apiError(describeDbError(error), 500);
  }
}
