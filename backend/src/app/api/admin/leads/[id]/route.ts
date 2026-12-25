import { getAdminSession } from "@/lib/auth";
import { dbUpdate, describeDbError, getBooking, getCustomer, getProject } from "@/lib/db";
import { apiError, apiOk, cleanText, isUuid, readJson } from "@/lib/http";
import { leadStatuses, type LeadStatus, type ProjectStatus } from "@/lib/types";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  const session = await getAdminSession();
  if (!session) return apiError("Admin login is required.", 401);

  const { id } = await context.params;
  if (!isUuid(id)) return apiError("Lead not found.", 404);

  const body = await readJson(request);
  if (!body) return apiError("We could not read your request. Try again.", 400);

  try {
    const booking = await getBooking(id);
    if (!booking) return apiError("Lead not found.", 404);

    const patch: Record<string, unknown> = {};
    if ("notes" in body) {
      patch.notes = cleanText(body.notes, 5000) || null;
    }

    let nextStatus: LeadStatus | null = null;
    if ("status" in body) {
      const status = cleanText(body.status, 30) as LeadStatus;
      if (!leadStatuses.includes(status)) return apiError("Select a valid status.", 400);

      if (!booking.project && (status === "in_progress" || status === "completed")) {
        return apiError("Accept this lead first, then set its progress on the project page.", 400);
      }
      if (!booking.project && status === "accepted" && booking.status !== "accepted") {
        return apiError(
          "Use the accept form to accept this lead and create the customer login.",
          400,
        );
      }
      if (booking.project && (status === "new" || status === "in_review")) {
        return apiError(
          "This lead is already a project. Update progress on the project page.",
          400,
        );
      }

      nextStatus = status;
      patch.status = status;
    }

    if (Object.keys(patch).length === 0) return apiError("Nothing to update.", 400);

    await dbUpdate("bookings", `id=eq.${id}`, patch);

    if (nextStatus && booking.project) {
      await dbUpdate("projects", `id=eq.${booking.project.id}`, {
        status: nextStatus as ProjectStatus,
        updated_at: new Date().toISOString(),
      });
    }

    return apiOk();
  } catch (error) {
    console.error("Lead update failed:", error);
    return apiError(describeDbError(error), 500);
  }
}

export async function GET(_request: Request, context: Context) {
  const session = await getAdminSession();
  if (!session) return apiError("Admin login is required.", 401);

  const { id } = await context.params;
  if (!isUuid(id)) return apiError("Lead not found.", 404);

  try {
    const booking = await getBooking(id);
    if (!booking) return apiError("Lead not found.", 404);

    let project = null;
    let customer = null;
    if (booking.project) {
      project = await getProject(booking.project.id);
      if (project) customer = await getCustomer(project.customer_id);
    }
    return apiOk({ booking, project, customer });
  } catch (error) {
    console.error("Admin lead load failed:", error);
    return apiError(describeDbError(error), 500);
  }
}
