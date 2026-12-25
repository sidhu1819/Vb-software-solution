import { getAdminSession } from "@/lib/auth";
import { describeDbError, listProjects } from "@/lib/db";
import { apiError, apiOk } from "@/lib/http";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return apiError("Admin login is required.", 401);

  try {
    const projects = await listProjects();
    return apiOk({ projects });
  } catch (error) {
    console.error("Admin projects load failed:", error);
    return apiError(describeDbError(error), 500);
  }
}
