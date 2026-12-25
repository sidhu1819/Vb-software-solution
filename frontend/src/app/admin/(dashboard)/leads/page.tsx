import Link from "next/link";
import { connection } from "next/server";
import { SetupNotice } from "@/components/setup-notice";
import { StatusBadge } from "@/components/status-badge";
import { describeLoadError, serverApiGet } from "@/lib/backend";
import { formatBookingDate, formatSlot } from "@/lib/slots";
import {
  formatDateTime,
  leadStatuses,
  statusLabels,
  type Booking,
  type LeadStatus,
} from "@/lib/types";

export const instant = false;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminLeadsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await connection();
  const params = await searchParams;
  const statusParam = typeof params.status === "string" ? params.status : "";
  const statusFilter = leadStatuses.includes(statusParam as LeadStatus)
    ? (statusParam as LeadStatus)
    : "";
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 80) : "";

  let bookings: Booking[] | null = null;
  let loadError = "";
  try {
    const data = await serverApiGet<{ bookings: Booking[] }>("/api/admin/leads");
    bookings = data.bookings;
  } catch (error) {
    loadError = describeLoadError(error);
  }

  const header = (
    <div className="flex flex-col gap-100">
      <h1 className="heading-4 text-brown-deep">Leads</h1>
      <p className="body-6 text-brown-soft">
        Every consultation request from the website. Open a lead to add notes, change status, or
        accept the project.
      </p>
    </div>
  );

  if (!bookings) {
    return (
      <div className="flex flex-col gap-400">
        {header}
        <SetupNotice message={loadError} />
      </div>
    );
  }

  const needle = query.toLowerCase();
  const filtered = bookings.filter((booking) => {
    if (statusFilter && booking.status !== statusFilter) return false;
    if (!needle) return true;
    return [booking.name, booking.email, booking.phone, booking.company ?? "", booking.service].some(
      (value) => value.toLowerCase().includes(needle),
    );
  });

  return (
    <div className="flex flex-col gap-400">
      {header}

      <form method="get" className="card flex flex-col gap-200 p-300 sm:flex-row sm:items-end">
        <div className="flex flex-1 flex-col gap-75">
          <label htmlFor="lead-search" className="title-4 text-brown-deep">
            Search
          </label>
          <input
            id="lead-search"
            name="q"
            type="search"
            defaultValue={query}
            placeholder="Name, email, phone, company, or service"
            className="field body-3"
          />
        </div>
        <div className="flex flex-col gap-75 sm:w-56">
          <label htmlFor="lead-status-filter" className="title-4 text-brown-deep">
            Status
          </label>
          <select
            id="lead-status-filter"
            name="status"
            defaultValue={statusFilter}
            className="field body-3"
          >
            <option value="">All statuses</option>
            {leadStatuses.map((status) => (
              <option key={status} value={status}>
                {statusLabels[status]}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-200">
          <button type="submit" className="btn-primary button-sm">
            Apply
          </button>
          {query || statusFilter ? (
            <Link
              href="/admin/leads"
              className="button-sm text-brown underline decoration-ember decoration-2 underline-offset-4"
            >
              Clear
            </Link>
          ) : null}
        </div>
      </form>

      <p className="caption-2 text-brown-soft">
        Showing {filtered.length} of {bookings.length} {bookings.length === 1 ? "lead" : "leads"}.
      </p>

      {filtered.length === 0 ? (
        <div className="card p-300">
          <p className="body-6 text-brown-soft">
            No leads match these filters. Clear the filters to see all leads.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-200">
          {filtered.map((booking) => (
            <li key={booking.id}>
              <Link
                href={`/admin/leads/${booking.id}`}
                className="card flex flex-col gap-200 p-300 hover:border-ember"
              >
                <div className="flex flex-wrap items-start justify-between gap-200">
                  <span className="flex flex-col gap-50">
                    <span className="title-2 text-brown-deep">{booking.name}</span>
                    <span className="body-6 text-brown-soft">
                      {booking.service}
                      {booking.company ? ` · ${booking.company}` : ""}
                    </span>
                  </span>
                  <StatusBadge status={booking.status} />
                </div>
                <div className="grid gap-100 md:grid-cols-2">
                  <span className="body-6 break-words text-brown">
                    {booking.email} · {booking.phone}
                  </span>
                  <span className="body-6 text-brown md:text-right">
                    {formatBookingDate(booking.preferred_date)} at {formatSlot(booking.preferred_slot)} IST
                  </span>
                </div>
                <span className="caption-5 text-brown-soft">
                  Requested {formatDateTime(booking.created_at)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
