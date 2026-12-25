import { getCustomerSession } from "@/lib/auth";
import {
  describeDbError,
  getCustomerProject,
  listProjectFiles,
  listProjectUpdates,
} from "@/lib/db";
import { apiError, apiOk, isUuid } from "@/lib/http";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  const session = await getCustomerSession();
  if (!session) return apiError("Sign in to view this project.", 401);

  const { id } = await context.params;
  if (!isUuid(id)) return apiError("Project not found.", 404);

  try {
    const project = await getCustomerProject(id, session.customerId);
    if (!project) return apiError("Project not found.", 404);

    const [updates, files] = await Promise.all([
      listProjectUpdates(project.id),
      listProjectFiles(project.id),
    ]);
    return apiOk({ project, updates, files });
  } catch (error) {
    console.error("Customer project load failed:", error);
    return apiError(describeDbError(error), 500);
  }
}
