import { getAdminSession } from "@/lib/auth";
import { dbDelete, dbSelect, describeDbError } from "@/lib/db";
import { deleteStoredFile } from "@/lib/files";
import { apiError, apiOk, isUuid } from "@/lib/http";
import type { ProjectFile } from "@/lib/types";

type Context = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, context: Context) {
  const session = await getAdminSession();
  if (!session) return apiError("Admin login is required.", 401);

  const { id } = await context.params;
  if (!isUuid(id)) return apiError("File not found.", 404);

  try {
    const rows = await dbSelect<ProjectFile>("project_files", `select=*&id=eq.${id}&limit=1`);
    const file = rows[0];
    if (!file) return apiError("File not found.", 404);

    await dbDelete("project_files", `id=eq.${id}`);
    if (file.storage_path) await deleteStoredFile(file.storage_path);
    return apiOk();
  } catch (error) {
    console.error("Delete file failed:", error);
    return apiError(describeDbError(error), 500);
  }
}
