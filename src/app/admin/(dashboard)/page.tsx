import { connection } from "next/server";
import Link from "next/link";
import { SetupNotice } from "@/components/setup-notice";
import { StatusBadge } from "@/components/status-badge";
import {
  describeDbError,
  getUnreadAdminMessageCounts,
  listBookings,
  listCustomers,
  listInvoices,
  listProjects,
} from "@/lib/db";
import { formatBookingDate, formatSlot, indianToday } from "@/lib/slots";
import {
  formatDateTime,
  formatDay,
  formatINR,
  type Booking,
  type Customer,
  type InvoiceWithRefs,
  type ProjectWithCustomer,
} from "@/lib/types";

export const instant = false;

type Overview = {
  bookings: Booking[];
  customers: Customer[];
  projects: ProjectWithCustomer[];
  invoices: InvoiceWithRefs[];
  unreadMessages: number;
};

function StatCard({
  label,
  value,
  hint,
  href,
}: {
  label: string;
  value: string;
  hint?: string;
  href: string;
}) {
  return (
    <Link href={href} className="card flex flex-col gap-100 p-300 hover:border-ember">
      <span className="caption-3 uppercase tracking-wider text-brown-soft">{label}</span>
      <span className="heading-4 text-brown-deep">{value}</span>
      {hint ? <span className="caption-2 text-brown-soft">{hint}</span> : null}
    </Link>
  );
}

export default async function AdminOverviewPage() {
  await connection();
  let data: Overview | null = null;
  let loadError = "";

  try {
    const [bookings, customers, projects, invoices, unreadCounts] = await Promise.all([
      listBookings(),
      listCustomers(),
      listProjects(),
      listInvoices(),
      getUnreadAdminMessageCounts(),
    ]);
    data = {
      bookings,
      customers,
      projects,
      invoices,
      unreadMessages: Object.values(unreadCounts).reduce((sum, count) => sum + count, 0),
    };
  } catch (error) {
    loadError = describeDbError(error);
  }

  if (!data) {
    return (
      <div className="flex flex-col gap-300">
        <h1 className="heading-4 text-brown-deep">Overview</h1>
        <SetupNotice message={loadError} />
      </div>
    );
  }

  const today = indianToday();
  const newLeads = data.bookings.filter((booking) => booking.status === "new").length;
  const inReview = data.bookings.filter((booking) => booking.status === "in_review").length;
  const upcoming = data.bookings
    .filter(
      (booking) =>
        booking.preferred_date >= today &&
        booking.status !== "cancelled" &&
        booking.status !== "completed",
    )
    .sort(
      (a, b) =>
        a.preferred_date.localeCompare(b.preferred_date) ||
        a.preferred_slot.localeCompare(b.preferred_slot),
    );
  const activeProjects = data.projects.filter(
    (project) => project.status === "accepted" || project.status === "in_progress",
  );
  const collected = data.invoices
    .filter((invoice) => invoice.status === "paid")
    .reduce((sum, invoice) => sum + Number(invoice.amount), 0);
  const pending = data.invoices
    .filter((invoice) => invoice.status === "unpaid")
    .reduce((sum, invoice) => sum + Number(invoice.amount), 0);
  const recentLeads = data.bookings.slice(0, 5);

  return (
    <div className="flex flex-col gap-400">
      <div className="flex flex-col gap-100">
        <h1 className="heading-4 text-brown-deep">Overview</h1>
        <p className="body-6 text-brown-soft">Leads, appointments, projects, and sales at a glance.</p>
      </div>

      <div className="grid gap-200 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Leads"
          value={`${newLeads} new`}
          hint={`${inReview} in review · ${data.bookings.length} total`}
          href="/admin/leads"
        />
        <StatCard
          label="Appointments"
          value={`${upcoming.length} upcoming`}
          hint={upcoming[0] ? `Next: ${formatBookingDate(upcoming[0].preferred_date)} at ${formatSlot(upcoming[0].preferred_slot)} IST` : "No appointments scheduled"}
          href="/admin/appointments"
        />
        <StatCard
          label="Projects"
          value={`${activeProjects.length} active`}
          hint={`${data.projects.length} total · ${data.customers.length} customers`}
          href="/admin/projects"
        />
        <StatCard
          label="Payments"
          value={formatINR(pending)}
          hint={`Pending · ${formatINR(collected)} collected`}
          href="/admin/sales"
        />
      </div>

      {data.unreadMessages > 0 ? (
        <Link
          href="/admin/messages"
          className="card flex flex-wrap items-center justify-between gap-200 border-ember bg-sand p-300 hover:border-brown"
        >
          <span className="body-5 text-brown-deep">
            {data.unreadMessages} unread {data.unreadMessages === 1 ? "message" : "messages"} from customers.
          </span>
          <span className="button-sm text-brown underline decoration-ember decoration-2 underline-offset-4">
            Open messages
          </span>
        </Link>
      ) : null}

      <div className="grid gap-300 lg:grid-cols-2">
        <section className="flex flex-col gap-200">
          <div className="flex items-center justify-between gap-200">
            <h2 className="heading-6 text-brown-deep">Recent leads</h2>
            <Link
              href="/admin/leads"
              className="caption-1 text-brown underline decoration-ember decoration-2 underline-offset-4"
            >
              All leads
            </Link>
          </div>
          {recentLeads.length === 0 ? (
            <div className="card p-300">
              <p className="body-6 text-brown-soft">No leads yet. Booking requests appear here.</p>
            </div>
          ) : (
            <ul className="flex flex-col gap-200">
              {recentLeads.map((booking) => (
                <li key={booking.id}>
                  <Link
                    href={`/admin/leads/${booking.id}`}
                    className="card flex flex-wrap items-center justify-between gap-200 p-300 hover:border-ember"
                  >
                    <span className="flex flex-col gap-50">
                      <span className="title-3 text-brown-deep">{booking.name}</span>
                      <span className="body-6 text-brown-soft">
                        {booking.service} · requested {formatDateTime(booking.created_at)}
                      </span>
                    </span>
                    <StatusBadge status={booking.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="flex flex-col gap-200">
          <div className="flex items-center justify-between gap-200">
            <h2 className="heading-6 text-brown-deep">Next appointments</h2>
            <Link
              href="/admin/appointments"
              className="caption-1 text-brown underline decoration-ember decoration-2 underline-offset-4"
            >
              All appointments
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <div className="card p-300">
              <p className="body-6 text-brown-soft">No upcoming appointments.</p>
            </div>
          ) : (
            <ul className="flex flex-col gap-200">
              {upcoming.slice(0, 5).map((booking) => (
                <li key={booking.id}>
                  <Link
                    href={`/admin/leads/${booking.id}`}
                    className="card flex flex-wrap items-center justify-between gap-200 p-300 hover:border-ember"
                  >
                    <span className="flex flex-col gap-50">
                      <span className="title-3 text-brown-deep">{booking.name}</span>
                      <span className="body-6 text-brown-soft">
                        {formatBookingDate(booking.preferred_date)} at {formatSlot(booking.preferred_slot)} IST
                        {booking.company ? ` · ${booking.company}` : ""}
                      </span>
                    </span>
                    <StatusBadge status={booking.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="flex flex-col gap-200">
        <div className="flex items-center justify-between gap-200">
          <h2 className="heading-6 text-brown-deep">Latest sales</h2>
          <Link
            href="/admin/sales"
            className="caption-1 text-brown underline decoration-ember decoration-2 underline-offset-4"
          >
            All sales
          </Link>
        </div>
        {data.invoices.length === 0 ? (
          <div className="card p-300">
            <p className="body-6 text-brown-soft">No sales records yet. Add one from the Sales page.</p>
          </div>
        ) : (
          <ul className="flex flex-col gap-200">
            {data.invoices.slice(0, 4).map((invoice) => (
              <li
                key={invoice.id}
                className="card flex flex-wrap items-center justify-between gap-200 p-300"
              >
                <span className="flex flex-col gap-50">
                  <span className="title-3 text-brown-deep">
                    {invoice.invoice_number} · {formatINR(invoice.amount)}
                  </span>
                  <span className="body-6 text-brown-soft">
                    {invoice.customer?.name ?? "Customer"} · {invoice.description} ·{" "}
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
