import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icon";
import { SetupNotice } from "@/components/setup-notice";
import { StatusBadge } from "@/components/status-badge";
import { describeLoadError, isNotFoundError, serverApiGet } from "@/lib/backend";
import { isUuid } from "@/lib/http";
import {
  formatDateTime,
  formatDay,
  formatINR,
  type Customer,
  type CustomerInvoice,
  type Project,
} from "@/lib/types";

export const instant = false;

export default async function AdminCustomerPage({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  if (!isUuid(id)) notFound();

  let customer: Customer | null = null;
  let projects: Project[] = [];
  let invoices: CustomerInvoice[] = [];
  let loadError = "";

  try {
    const data = await serverApiGet<{
      customer: Customer;
      projects: Project[];
      invoices: CustomerInvoice[];
    }>(`/api/admin/customers/${id}`);
    customer = data.customer;
    projects = data.projects;
    invoices = data.invoices;
  } catch (error) {
    if (isNotFoundError(error)) notFound();
    loadError = describeLoadError(error);
  }

  if (loadError) {
    return (
      <div className="flex flex-col gap-400">
        <Link
          href="/admin/customers"
          className="inline-flex w-fit items-center gap-75 caption-1 text-brown-soft hover:text-brown"
        >
          <Icon name="arrow-right" size={14} className="rotate-180" />
          All customers
        </Link>
        <SetupNotice message={loadError} />
      </div>
    );
  }

  if (!customer) notFound();

  const collected = invoices
    .filter((invoice) => invoice.status === "paid")
    .reduce((sum, invoice) => sum + Number(invoice.amount), 0);
  const pending = invoices
    .filter((invoice) => invoice.status === "unpaid")
    .reduce((sum, invoice) => sum + Number(invoice.amount), 0);

  return (
    <div className="flex flex-col gap-400">
      <div className="flex flex-col gap-200">
        <Link
          href="/admin/customers"
          className="inline-flex w-fit items-center gap-75 caption-1 text-brown-soft hover:text-brown"
        >
          <Icon name="arrow-right" size={14} className="rotate-180" />
          All customers
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-200">
          <div className="flex flex-col gap-100">
            <h1 className="heading-4 text-brown-deep">{customer.name}</h1>
            <p className="body-6 break-words text-brown-soft">
              {customer.email}
              {customer.phone ? ` · ${customer.phone}` : ""}
              {customer.company ? ` · ${customer.company}` : ""}
            </p>
            <p className="caption-5 text-brown-soft">
              Customer since {formatDateTime(customer.created_at)}
              {customer.auth_user_id ? " · login active" : " · login not linked"}
            </p>
          </div>
          <Link href={`/admin/messages?customer=${customer.id}`} className="btn-primary button-sm">
            Message customer
            <Icon name="arrow-right" size={16} weight="bold" />
          </Link>
        </div>
      </div>

      <div className="grid gap-200 sm:grid-cols-3">
        <div className="card flex flex-col gap-100 p-300">
          <span className="caption-3 uppercase tracking-wider text-brown-soft">Projects</span>
          <span className="heading-5 text-brown-deep">{projects.length}</span>
        </div>
        <div className="card flex flex-col gap-100 p-300">
          <span className="caption-3 uppercase tracking-wider text-brown-soft">Collected</span>
          <span className="heading-5 text-brown-deep">{formatINR(collected)}</span>
        </div>
        <div className="card flex flex-col gap-100 p-300">
          <span className="caption-3 uppercase tracking-wider text-brown-soft">Pending</span>
          <span className="heading-5 text-brown-deep">{formatINR(pending)}</span>
        </div>
      </div>

      <section className="flex flex-col gap-200">
        <h2 className="heading-6 text-brown-deep">Projects</h2>
        {projects.length === 0 ? (
          <div className="card p-300">
            <p className="body-6 text-brown-soft">No projects for this customer yet.</p>
          </div>
        ) : (
          <ul className="flex flex-col gap-200">
            {projects.map((project) => (
              <li key={project.id}>
                <Link
                  href={`/admin/projects/${project.id}`}
                  className="card flex flex-wrap items-center justify-between gap-200 p-300 hover:border-ember"
                >
                  <span className="flex flex-col gap-50">
                    <span className="title-3 text-brown-deep">{project.title}</span>
                    <span className="body-6 text-brown-soft">
                      {project.service || "Project"}
                      {project.due_on ? ` · target ${formatDay(project.due_on)}` : ""}
                    </span>
                  </span>
                  <StatusBadge status={project.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-200">
        <div className="flex items-center justify-between gap-200">
          <h2 className="heading-6 text-brown-deep">Invoices and sales</h2>
          <Link
            href="/admin/sales"
            className="caption-1 text-brown underline decoration-ember decoration-2 underline-offset-4"
          >
            Manage sales
          </Link>
        </div>
        {invoices.length === 0 ? (
          <div className="card p-300">
            <p className="body-6 text-brown-soft">No invoices for this customer yet.</p>
          </div>
        ) : (
          <ul className="flex flex-col gap-200">
            {invoices.map((invoice) => (
              <li key={invoice.id} className="card flex flex-wrap items-center justify-between gap-200 p-300">
                <span className="flex flex-col gap-50">
                  <span className="title-3 text-brown-deep">
                    {invoice.invoice_number} · {formatINR(invoice.amount)}
                  </span>
                  <span className="body-6 text-brown-soft">
                    {invoice.description}
                    {invoice.project ? ` · ${invoice.project.title}` : ""} ·{" "}
                    {formatDay(invoice.issued_on)}
                  </span>
                </span>
                <StatusBadge status={invoice.status} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
