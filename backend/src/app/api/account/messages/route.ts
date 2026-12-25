import { getCustomerSession } from "@/lib/auth";
import { dbUpdate, describeDbError, listMessages } from "@/lib/db";
import { apiError, apiOk } from "@/lib/http";

export async function GET() {
  const session = await getCustomerSession();
  if (!session) return apiError("Sign in to view your messages.", 401);

  try {
    try {
      await dbUpdate(
        "messages",
        `customer_id=eq.${session.customerId}&sender=eq.admin&read_by_customer=eq.false`,
        { read_by_customer: true },
      );
    } catch (error) {
      console.error("Could not mark messages as read:", error);
    }
    const messages = await listMessages(session.customerId);
    return apiOk({ messages });
  } catch (error) {
    console.error("Customer messages load failed:", error);
    return apiError(describeDbError(error), 500);
  }
}
