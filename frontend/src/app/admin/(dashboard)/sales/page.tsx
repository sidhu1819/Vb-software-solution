import { connection } from "next/server";
import Link from "next/link";
import { ActionButton } from "@/components/action-button";
import { InvoiceForm } from "@/components/admin/invoice-form";
import { SetupNotice } from "@/components/setup-notice";
import { StatusBadge } from "@/components/status-badge";
import { describeLoadError, serverApiGet } from "@/lib/backend";
import { indianToday } from "@/lib/slots";
import {
  formatDay,
  formatINR,
  invoiceStatuses,
  statusLabels,
  type Customer,
  type InvoiceStatus,
  type InvoiceWithRefs,
  type ProjectWithCustomer,
} from "@/lib/types";

export const instant = false;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminSalesPage({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const params = await searchParams;
  const statusParam = typeof params.status === "string" ? params.status : "";
  const statusFilter = invoiceStatuses.includes(statusParam as InvoiceStatus)
    ? (statusParam as InvoiceStatus)
    : "";

  let invoices: InvoiceWithRefs[] | null = null;
  let customers: Customer[] = [];
  let projects: ProjectWithCustomer[] = [];
  let loadError = "";

  try {
    const data = await serverApiGet<{
      invoices: InvoiceWithRefs[];
      customers: Customer[];
      projects: ProjectWithCustomer[];
    }>("/api/admin/sales");
    invoices = data.invoices;
    customers = data.customers;
    projects = data.projects;
  } catch (error) {
    loadError = describeLoadError(error);
  }

  const header = (
    <div className="flex flex-col gap-100">
      <h1 className="heading-4 text-brown-deep">Sales and invoices</h1>
      <p className="body-6 text-brown-soft">
        Add sales records and invoices here. Customers see their own records in their login.
      </p>
    </div>
  );

  if (!invoices) {
    return (
      <div className="flex flex-col gap-400">
        {header}
        <SetupNotice message={loadError} />
      </div>
    );
  }

  const collected = invoices
    .filter((invoice) => invoice.status === "paid")
    .reduce((sum, invoice) => sum + Number(invoice.amount), 0);
  const pending = invoices
    .filter((invoice) => invoice.status === "unpaid")
    .reduce((sum, invoice) => sum + Number(invoice.amount), 0);
  const filtered = statusFilter
    ? invoices.filter((invoice) => invoice.status === statusFilter)
    : invoices;
  const exportHref = `/api/admin/sales/export${statusFilter ? `?status=${statusFilter}` : ""}`;

  return (
    <div className="flex flex-col gap-400">
      {header}

      <div className="grid gap-200 sm:grid-cols-3">
        <div className="card flex flex-col gap-100 p-300">
          <span className="caption-3 uppercase tracking-wider text-brown-soft">Collected</span>
          <span className="heading-5 text-brown-deep">{formatINR(collected)}</span>
        </div>
        <div className="card flex flex-col gap-100 p-300">
          <span className="caption-3 uppercase tracking-wider text-brown-soft">Payment pending</span>
          <span className="heading-5 text-brown-deep">{formatINR(pending)}</span>
        </div>
        <div className="card flex flex-col gap-100 p-300">
          <span className="caption-3 uppercase tracking-wider text-brown-soft">Records</span>
          <span className="heading-5 text-brown-deep">{invoices.length}</span>
        </div>
      </div>

      <section className="card flex flex-col gap-300 p-300 md:p-400">
        <h2 className="heading-6 text-brown-deep">Add a sale record</h2>
        <InvoiceForm
          customers={customers.map((customer) => ({
            id: customer.id,
            name: customer.name,
            company: customer.company,
            email: customer.email,
          }))}
          projects={projects.map((project) => ({
            id: project.id,
            customer_id: project.customer_id,
            title: project.title,
          }))}
          today={indianToday()}
        />
      </section>

      <section className="flex flex-col gap-200">
        <div className="flex flex-wrap items-center justify-between gap-200">
          <div className="flex flex-wrap items-center gap-100">
            <Link
              href="/admin/sales"
              aria-current={!statusFilter ? "page" : undefined}
              className={`rounded-full px-200 py-100 button-sm transition-colors duration-300 ease-base ${
                !statusFilter ? "bg-brown text-gold" : "text-brown hover:bg-sand"
              }`}
            >
              All
            </Link>
            {invoiceStatuses.map((status) => (
              <Link
                key={status}
                href={`/admin/sales?status=${status}`}
                aria-current={statusFilter === status ? "page" : undefined}
                className={`rounded-full px-200 py-100 button-sm transition-colors duration-300 ease-base ${
                  statusFilter === status ? "bg-brown text-gold" : "text-brown hover:bg-sand"
                }`}
              >
                {statusLabels[status]}
              </Link>
            ))}
          </div>
          <a href={exportHref} className="btn-outline button-sm">
            Export CSV
          </a>
        </div>

        <p className="caption-2 text-brown-soft">
          Showing {filtered.length} of {invoices.length} {invoices.length === 1 ? "record" : "records"}.
        </p>

        {filtered.length === 0 ? (
          <div className="card p-300">
            <p className="body-6 text-brown-soft">No sales records match this filter.</p>
          </div>
        ) : (
          <ul className="flex flex-col gap-200">
            {filtered.map((invoice) => (
              <li key={invoice.id} className="card flex flex-col gap-200 p-300 md:p-400">
                <div className="flex flex-wrap items-start justify-between gap-200">
                  <div className="flex flex-col gap-50">
                    <span className="title-2 text-brown-deep">{invoice.invoice_number}</span>
                    <span className="body-6 break-words text-brown-soft">
                      {invoice.customer?.name ?? "Customer"}
                      {invoice.project ? ` · ${invoice.project.title}` : ""} ·{" "}
                      {formatDay(invoice.issued_on)}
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
                  <div className="flex flex-wrap items-center gap-200">
                    {invoice.customer ? (
                      <Link
                        href={`/admin/customers/${invoice.customer.id}`}
                        className="caption-1 text-brown underline decoration-ember decoration-2 underline-offset-4"
                      >
                        Customer
                      </Link>
                    ) : null}
                    {invoice.status === "unpaid" ? (
                      <ActionButton
                        url={`/api/admin/invoices/${invoice.id}`}
                        method="PATCH"
                        body={{ status: "paid" }}
                        label="Mark paid"
                        busyLabel="Saving..."
                        className="btn-primary button-sm"
                      />
                    ) : null}
                    {invoice.status === "paid" ? (
                      <ActionButton
                        url={`/api/admin/invoices/${invoice.id}`}
                        method="PATCH"
                        body={{ status: "unpaid" }}
                        label="Mark unpaid"
                        busyLabel="Saving..."
                      />
                    ) : null}
                    {invoice.status === "cancelled" ? (
                      <ActionButton
                        url={`/api/admin/invoices/${invoice.id}`}
                        method="PATCH"
                        body={{ status: "unpaid" }}
                        label="Reopen"
                        busyLabel="Saving..."
                      />
                    ) : null}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
