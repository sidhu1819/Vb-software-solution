import { getAdminSession } from "@/lib/auth";
import { describeDbError, listBookings } from "@/lib/db";
import { apiError, apiOk } from "@/lib/http";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return apiError("Admin login is required.", 401);

  try {
    const bookings = await listBookings();
    return apiOk({ bookings });
  } catch (error) {
    console.error("Admin appointments load failed:", error);
    return apiError(describeDbError(error), 500);
  }
}
