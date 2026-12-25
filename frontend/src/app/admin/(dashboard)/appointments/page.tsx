import { connection } from "next/server";
import Link from "next/link";
import { SetupNotice } from "@/components/setup-notice";
import { StatusBadge } from "@/components/status-badge";
import { describeLoadError, serverApiGet } from "@/lib/backend";
import { formatBookingDate, formatSlot, indianToday } from "@/lib/slots";
import type { Booking } from "@/lib/types";

export const instant = false;

function AppointmentRow({ booking }: { booking: Booking }) {
  return (
    <li>
      <Link
        href={`/admin/leads/${booking.id}`}
        className="card flex flex-col gap-200 p-300 hover:border-ember sm:flex-row sm:items-center sm:gap-300"
      >
        <span className="flex shrink-0 flex-col items-start gap-25 rounded-lg bg-sand px-200 py-100 sm:w-56">
          <span className="caption-4 text-brown-soft">{formatBookingDate(booking.preferred_date)}</span>
          <span className="title-3 text-brown-deep">{formatSlot(booking.preferred_slot)} IST</span>
        </span>
        <span className="flex flex-1 flex-col gap-50">
          <span className="title-3 text-brown-deep">{booking.name}</span>
          <span className="body-6 text-brown-soft">
            {booking.service}
            {booking.company ? ` · ${booking.company}` : ""}
          </span>
          <span className="body-6 break-words text-brown">
            {booking.phone} · {booking.email}
          </span>
        </span>
        <StatusBadge status={booking.status} />
      </Link>
    </li>
  );
}

export default async function AdminAppointmentsPage() {
  await connection();
  let bookings: Booking[] | null = null;
  let loadError = "";
  try {
    const data = await serverApiGet<{ bookings: Booking[] }>("/api/admin/appointments");
    bookings = data.bookings;
  } catch (error) {
    loadError = describeLoadError(error);
  }

  const header = (
    <div className="flex flex-col gap-100">
      <h1 className="heading-4 text-brown-deep">Appointments</h1>
      <p className="body-6 text-brown-soft">
        Consultation slots from the booking form, sorted by date and time. Open a row to view the
        full lead and update its status.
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

  const today = indianToday();
  const sorted = [...bookings].sort(
    (a, b) =>
      a.preferred_date.localeCompare(b.preferred_date) ||
      a.preferred_slot.localeCompare(b.preferred_slot),
  );
  const upcoming = sorted.filter(
    (booking) => booking.preferred_date >= today && booking.status !== "cancelled",
  );
  const previous = sorted
    .filter((booking) => booking.preferred_date < today || booking.status === "cancelled")
    .reverse();

  return (
    <div className="flex flex-col gap-400">
      {header}

      <section className="flex flex-col gap-200">
        <h2 className="heading-6 text-brown-deep">Upcoming ({upcoming.length})</h2>
        {upcoming.length === 0 ? (
          <div className="card p-300">
            <p className="body-6 text-brown-soft">No upcoming appointments.</p>
          </div>
        ) : (
          <ul className="flex flex-col gap-200">
            {upcoming.map((booking) => (
              <AppointmentRow key={booking.id} booking={booking} />
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-col gap-200">
        <h2 className="heading-6 text-brown-deep">Past and cancelled ({previous.length})</h2>
        {previous.length === 0 ? (
          <div className="card p-300">
            <p className="body-6 text-brown-soft">Nothing here yet.</p>
          </div>
        ) : (
          <ul className="flex flex-col gap-200">
            {previous.map((booking) => (
              <AppointmentRow key={booking.id} booking={booking} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
