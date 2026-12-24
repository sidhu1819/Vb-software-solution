import { getAdminSession } from "@/lib/auth";
import { dbInsertOne, dbUpdate, describeDbError, getProject } from "@/lib/db";
import { apiError, apiOk, cleanText, isUuid, readJson } from "@/lib/http";
import type { ProjectUpdate } from "@/lib/types";

type Context = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: Context) {
  const session = await getAdminSession();
  if (!session) return apiError("Admin login is required.", 401);

  const { id } = await context.params;
  if (!isUuid(id)) return apiError("Project not found.", 404);

  const body = await readJson(request);
  if (!body) return apiError("We could not read your request. Try again.", 400);

  const title = cleanText(body.title, 160);
  const text = cleanText(body.body, 4000);
  if (title.length < 2) return apiError("Enter a short title for the update.", 400);
  if (!text) return apiError("Write the update before saving.", 400);

  try {
    const project = await getProject(id);
    if (!project) return apiError("Project not found.", 404);

    const update = await dbInsertOne<ProjectUpdate>("project_updates", {
      project_id: id,
      title,
      body: text,
    });
    try {
      await dbUpdate("projects", `id=eq.${id}`, { updated_at: new Date().toISOString() });
    } catch (error) {
      console.error("Could not update project timestamp:", error);
    }
    return apiOk({ update }, 201);
  } catch (error) {
    console.error("Add update failed:", error);
    return apiError(describeDbError(error), 500);
  }
}
