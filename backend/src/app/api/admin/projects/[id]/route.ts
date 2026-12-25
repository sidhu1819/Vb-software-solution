import { getAdminSession } from "@/lib/auth";
import {
  dbUpdate,
  describeDbError,
  getProject,
  listProjectFiles,
  listProjectInvoices,
  listProjectUpdates,
} from "@/lib/db";
import { apiError, apiOk, cleanText, isUuid, readJson } from "@/lib/http";
import { isValidDateString } from "@/lib/slots";
import { projectStatuses, type Project, type ProjectStatus } from "@/lib/types";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  const session = await getAdminSession();
  if (!session) return apiError("Admin login is required.", 401);

  const { id } = await context.params;
  if (!isUuid(id)) return apiError("Project not found.", 404);

  const body = await readJson(request);
  if (!body) return apiError("We could not read your request. Try again.", 400);

  try {
    const project = await getProject(id);
    if (!project) return apiError("Project not found.", 404);

    const patch: Record<string, unknown> = {};
    let nextStatus: ProjectStatus | null = null;

    if ("title" in body) {
      const title = cleanText(body.title, 160);
      if (title.length < 2) return apiError("Enter a project title.", 400);
      patch.title = title;
    }
    if ("summary" in body) {
      patch.summary = cleanText(body.summary, 2000) || null;
    }
    if ("dueOn" in body) {
      const dueOn = cleanText(body.dueOn, 10);
      if (dueOn && !isValidDateString(dueOn)) {
        return apiError("Enter a valid due date, or leave it empty.", 400);
      }
      patch.due_on = dueOn || null;
    }
    if ("status" in body) {
      const status = cleanText(body.status, 30) as ProjectStatus;
      if (!projectStatuses.includes(status)) return apiError("Select a valid status.", 400);
      nextStatus = status;
      patch.status = status;
    }

    if (Object.keys(patch).length === 0) return apiError("Nothing to update.", 400);
    patch.updated_at = new Date().toISOString();

    const rows = await dbUpdate<Project>("projects", `id=eq.${id}`, patch);

    if (nextStatus && project.booking_id) {
      await dbUpdate("bookings", `id=eq.${project.booking_id}`, { status: nextStatus });
    }

    return apiOk({ project: rows[0] ?? null });
  } catch (error) {
    console.error("Project update failed:", error);
    return apiError(describeDbError(error), 500);
  }
}

export async function GET(_request: Request, context: Context) {
  const session = await getAdminSession();
  if (!session) return apiError("Admin login is required.", 401);

  const { id } = await context.params;
  if (!isUuid(id)) return apiError("Project not found.", 404);

  try {
    const project = await getProject(id);
    if (!project) return apiError("Project not found.", 404);

    const [updates, files, invoices] = await Promise.all([
      listProjectUpdates(id),
      listProjectFiles(id),
      listProjectInvoices(id),
    ]);
    return apiOk({ project, updates, files, invoices });
  } catch (error) {
    console.error("Admin project load failed:", error);
    return apiError(describeDbError(error), 500);
  }
}
