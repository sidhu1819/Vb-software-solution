import { getCustomerSession } from "@/lib/auth";
import { describeDbError, listCustomerProjects } from "@/lib/db";
import { apiError, apiOk } from "@/lib/http";

export async function GET() {
  const session = await getCustomerSession();
  if (!session) return apiError("Sign in to view your projects.", 401);

  try {
    const projects = await listCustomerProjects(session.customerId);
    return apiOk({ projects });
  } catch (error) {
    console.error("Customer projects load failed:", error);
    return apiError(describeDbError(error), 500);
  }
}
