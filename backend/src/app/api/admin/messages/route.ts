import { getAdminSession } from "@/lib/auth";
import {
  dbUpdate,
  describeDbError,
  getUnreadAdminMessageCounts,
  listCustomers,
  listMessages,
} from "@/lib/db";
import { apiError, apiOk } from "@/lib/http";

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) return apiError("Admin login is required.", 401);

  try {
    const url = new URL(request.url);
    const requestedId = url.searchParams.get("customer") ?? "";

    const customers = await listCustomers();
    if (customers.length === 0) {
      return apiOk({ customers, selectedId: null, messages: [], unreadCounts: {} });
    }

    let selected = customers.find((customer) => customer.id === requestedId) ?? customers[0];
    try {
      if (!customers.some((customer) => customer.id === requestedId)) {
        const countsBefore = await getUnreadAdminMessageCounts();
        const withUnread = customers.find((customer) => (countsBefore[customer.id] ?? 0) > 0);
        if (withUnread) selected = withUnread;
      }

      await dbUpdate(
        "messages",
        `customer_id=eq.${selected.id}&sender=eq.customer&read_by_admin=eq.false`,
        { read_by_admin: true },
      );
      const [messages, unreadCounts] = await Promise.all([
        listMessages(selected.id),
        getUnreadAdminMessageCounts(),
      ]);

      return apiOk({ customers, selectedId: selected.id, messages, unreadCounts });
    } catch (error) {
      console.error("Admin thread load failed:", error);
      return apiOk({
        customers,
        selectedId: selected.id,
        messages: [],
        unreadCounts: {},
        threadError: describeDbError(error),
      });
    }
  } catch (error) {
    console.error("Admin messages load failed:", error);
    return apiError(describeDbError(error), 500);
  }
}
