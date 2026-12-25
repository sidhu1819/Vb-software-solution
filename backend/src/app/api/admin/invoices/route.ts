import { getAdminSession } from "@/lib/auth";
import { dbInsertOne, describeDbError, getCustomer, getProject } from "@/lib/db";
import { apiError, apiOk, cleanText, isUuid, readJson } from "@/lib/http";
import { indianToday, isValidDateString } from "@/lib/slots";
import { invoiceStatuses, type Invoice, type InvoiceStatus } from "@/lib/types";

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return apiError("Admin login is required.", 401);

  const body = await readJson(request);
  if (!body) return apiError("We could not read your request. Try again.", 400);

  const customerId = cleanText(body.customerId, 40);
  const projectId = cleanText(body.projectId, 40);
  const description = cleanText(body.description, 300);
  const notes = cleanText(body.notes, 1000);
  const rawAmount =
    typeof body.amount === "number" ? body.amount : Number(cleanText(body.amount, 30));
  const rawStatus = cleanText(body.status, 20) || "unpaid";
  const issuedOn = cleanText(body.issuedOn, 10) || indianToday();
  const dueOn = cleanText(body.dueOn, 10);

  if (!isUuid(customerId)) return apiError("Select a customer.", 400);
  if (description.length < 2) return apiError("Enter what this sale or invoice is for.", 400);
  if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
    return apiError("Enter an amount greater than zero.", 400);
  }
  if (rawAmount > 99_999_999.99) return apiError("Enter a smaller amount.", 400);
  if (!invoiceStatuses.includes(rawStatus as InvoiceStatus)) {
    return apiError("Select a valid payment status.", 400);
  }
  if (!isValidDateString(issuedOn)) return apiError("Enter a valid issue date.", 400);
  if (dueOn && !isValidDateString(dueOn)) return apiError("Enter a valid due date.", 400);
  if (projectId && !isUuid(projectId)) return apiError("Pick a valid project.", 400);

  try {
    const customer = await getCustomer(customerId);
    if (!customer) return apiError("Select a customer.", 404);

    if (projectId) {
      const project = await getProject(projectId);
      if (!project || project.customer_id !== customerId) {
        return apiError("Pick a project that belongs to this customer.", 400);
      }
    }

    const status = rawStatus as InvoiceStatus;
    const invoice = await dbInsertOne<Invoice>("invoices", {
      customer_id: customerId,
      project_id: projectId || null,
      description,
      amount: Math.round(rawAmount * 100) / 100,
      status,
      issued_on: issuedOn,
      due_on: dueOn || null,
      paid_on: status === "paid" ? issuedOn : null,
      notes: notes || null,
    });

    return apiOk({ invoice }, 201);
  } catch (error) {
    console.error("Invoice create failed:", error);
    return apiError(describeDbError(error), 500);
  }
}
