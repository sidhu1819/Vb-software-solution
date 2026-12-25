import { connection } from "next/server";
import { SetupNotice } from "@/components/setup-notice";
import { StatusBadge } from "@/components/status-badge";
import { describeLoadError, serverApiGet } from "@/lib/backend";
import { requireCustomer } from "@/lib/session";
import { formatDay, formatINR, type CustomerInvoice } from "@/lib/types";

export const instant = false;

export default async function AccountInvoicesPage() {
  await connection();
  await requireCustomer();

  let invoices: CustomerInvoice[] | null = null;
  let loadError = "";
  try {
    const data = await serverApiGet<{ invoices: CustomerInvoice[] }>("/api/account/invoices");
    invoices = data.invoices;
  } catch (error) {
    loadError = describeLoadError(error);
  }

  const paid = invoices
    ?.filter((invoice) => invoice.status === "paid")
    .reduce((sum, invoice) => sum + Number(invoice.amount), 0);
  const pending = invoices
    ?.filter((invoice) => invoice.status === "unpaid")
    .reduce((sum, invoice) => sum + Number(invoice.amount), 0);

  return (
    <div className="flex flex-col gap-400">
      <div className="flex flex-col gap-100">
        <h1 className="heading-4 text-brown-deep">Invoices</h1>
        <p className="body-6 text-brown-soft">
          Invoices and payment records shared with you by VB Software Solutions.
        </p>
      </div>

      {!invoices ? (
        <SetupNotice message={loadError} />
      ) : (
        <>
          <div className="grid gap-200 sm:grid-cols-2">
            <div className="card flex flex-col gap-100 p-300">
              <span className="caption-3 uppercase tracking-wider text-brown-soft">
                Paid to date
              </span>
              <span className="heading-5 text-brown-deep">{formatINR(paid ?? 0)}</span>
            </div>
            <div className="card flex flex-col gap-100 p-300">
              <span className="caption-3 uppercase tracking-wider text-brown-soft">
                Payment due
              </span>
              <span className="heading-5 text-brown-deep">{formatINR(pending ?? 0)}</span>
            </div>
          </div>

          {invoices.length === 0 ? (
            <div className="card p-300">
              <p className="body-6 text-brown-soft">
                No invoices yet. When we share an invoice or record a payment, it appears here.
              </p>
            </div>
          ) : (
            <ul className="flex flex-col gap-200">
              {invoices.map((invoice) => (
                <li key={invoice.id} className="card flex flex-col gap-200 p-300 md:p-400">
                  <div className="flex flex-wrap items-start justify-between gap-200">
                    <div className="flex flex-col gap-50">
                      <span className="title-2 text-brown-deep">{invoice.invoice_number}</span>
                      <span className="body-6 text-brown-soft">
                        {invoice.project ? `${invoice.project.title} · ` : ""}
                        Issued {formatDay(invoice.issued_on)}
                        {invoice.due_on ? ` · due ${formatDay(invoice.due_on)}` : ""}
                        {invoice.paid_on ? ` · paid ${formatDay(invoice.paid_on)}` : ""}
                      </span>
                    </div>
                    <StatusBadge status={invoice.status} />
                  </div>
                  <p className="body-6 break-words text-brown">{invoice.description}</p>
                  {invoice.notes ? (
                    <p className="caption-5 break-words text-brown-soft">Note: {invoice.notes}</p>
                  ) : null}
                  <div className="flex flex-wrap items-center justify-between gap-200 border-t border-line pt-200">
                    <span className="heading-5 text-brown-deep">{formatINR(invoice.amount)}</span>
                    <span className="caption-5 text-brown-soft">
                      Questions about this invoice? Message us from the Messages page.
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
