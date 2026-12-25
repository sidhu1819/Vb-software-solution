import { getAdminSession } from "@/lib/auth";
import { describeDbError, listCustomers, listProjects } from "@/lib/db";
import { apiError, apiOk } from "@/lib/http";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return apiError("Admin login is required.", 401);

  try {
    const [customers, projects] = await Promise.all([listCustomers(), listProjects()]);
    return apiOk({ customers, projects });
  } catch (error) {
    console.error("Admin customers load failed:", error);
    return apiError(describeDbError(error), 500);
  }
}
