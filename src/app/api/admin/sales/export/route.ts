import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { describeDbError, listInvoices } from "@/lib/db";
import { indianToday } from "@/lib/slots";
import { invoiceStatuses, statusLabels, type InvoiceStatus } from "@/lib/types";

function csvCell(value: string | number | null | undefined): string {
  const text = value === null || value === undefined ? "" : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export async function GET(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Admin login is required." }, { status: 401 });

  try {
    const url = new URL(request.url);
    const statusParam = url.searchParams.get("status") ?? "";
    const status = invoiceStatuses.includes(statusParam as InvoiceStatus)
      ? (statusParam as InvoiceStatus)
      : "";

    const invoices = await listInvoices();
    const filtered = status ? invoices.filter((invoice) => invoice.status === status) : invoices;

    const header = [
      "Invoice number",
      "Issued date",
      "Due date",
      "Paid date",
      "Customer",
      "Email",
      "Project",
      "Description",
      "Amount (INR)",
      "Status",
      "Notes",
    ];
    const rows = filtered.map((invoice) => [
      invoice.invoice_number,
      invoice.issued_on,
      invoice.due_on ?? "",
      invoice.paid_on ?? "",
      invoice.customer?.name ?? "",
      invoice.customer?.email ?? "",
      invoice.project?.title ?? "",
      invoice.description,
      Number(invoice.amount).toFixed(2),
      statusLabels[invoice.status],
      invoice.notes ?? "",
    ]);

    const csv =
      "\uFEFF" +
      [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n") +
      "\r\n";

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="vb-sales-${indianToday()}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Sales export failed:", error);
    return NextResponse.json({ error: describeDbError(error) }, { status: 500 });
  }
}
