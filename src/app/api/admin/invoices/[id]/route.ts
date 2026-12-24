import { getAdminSession } from "@/lib/auth";
import { dbUpdate, describeDbError, getInvoice } from "@/lib/db";
import { apiError, apiOk, cleanText, isUuid, readJson } from "@/lib/http";
import { indianToday } from "@/lib/slots";
import { invoiceStatuses, type Invoice, type InvoiceStatus } from "@/lib/types";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  const session = await getAdminSession();
  if (!session) return apiError("Admin login is required.", 401);

  const { id } = await context.params;
  if (!isUuid(id)) return apiError("Invoice not found.", 404);

  const body = await readJson(request);
  if (!body) return apiError("We could not read your request. Try again.", 400);

  const rawStatus = cleanText(body.status, 20) as InvoiceStatus;
  if (!invoiceStatuses.includes(rawStatus)) return apiError("Select a valid status.", 400);

  try {
    const invoice = await getInvoice(id);
    if (!invoice) return apiError("Invoice not found.", 404);

    const rows = await dbUpdate<Invoice>("invoices", `id=eq.${id}`, {
      status: rawStatus,
      paid_on: rawStatus === "paid" ? (invoice.paid_on ?? indianToday()) : null,
    });

    return apiOk({ invoice: rows[0] ?? null });
  } catch (error) {
    console.error("Invoice update failed:", error);
    return apiError(describeDbError(error), 500);
  }
}
