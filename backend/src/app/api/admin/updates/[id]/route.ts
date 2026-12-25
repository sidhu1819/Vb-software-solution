import { getAdminSession } from "@/lib/auth";
import { dbDelete, describeDbError } from "@/lib/db";
import { apiError, apiOk, isUuid } from "@/lib/http";

type Context = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, context: Context) {
  const session = await getAdminSession();
  if (!session) return apiError("Admin login is required.", 401);

  const { id } = await context.params;
  if (!isUuid(id)) return apiError("Update not found.", 404);

  try {
    const deleted = await dbDelete("project_updates", `id=eq.${id}`);
    if (deleted.length === 0) return apiError("Update not found.", 404);
    return apiOk();
  } catch (error) {
    console.error("Delete update failed:", error);
    return apiError(describeDbError(error), 500);
  }
}
