import { connection } from "next/server";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AcceptLeadForm } from "@/components/admin/accept-lead-form";
import { LeadStatusForm } from "@/components/admin/lead-status-form";
import { Icon } from "@/components/icon";
import { SetupNotice } from "@/components/setup-notice";
import { StatusBadge } from "@/components/status-badge";
import { describeLoadError, isNotFoundError, serverApiGet } from "@/lib/backend";
import { isUuid } from "@/lib/http";
import { formatBookingDate, formatSlot } from "@/lib/slots";
import {
  formatDateTime,
  type BookingWithProject,
  type Customer,
  type ProjectWithCustomer,
} from "@/lib/types";

export const instant = false;

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-50">
      <dt className="caption-3 uppercase tracking-wider text-brown-soft">{label}</dt>
      <dd className="body-6 break-words text-brown-deep">{children}</dd>
    </div>
  );
}

export default async function AdminLeadPage({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  if (!isUuid(id)) notFound();

  let booking: BookingWithProject | null = null;
  let project: ProjectWithCustomer | null = null;
  let customer: Customer | null = null;
  let loadError = "";

  try {
    const data = await serverApiGet<{
      booking: BookingWithProject;
      project: ProjectWithCustomer | null;
      customer: Customer | null;
    }>(`/api/admin/leads/${id}`);
    booking = data.booking;
    project = data.project;
    customer = data.customer;
  } catch (error) {
    if (isNotFoundError(error)) notFound();
    loadError = describeLoadError(error);
  }

  if (loadError) {
    return (
      <div className="flex flex-col gap-400">
        <Link
          href="/admin/leads"
          className="inline-flex w-fit items-center gap-75 caption-1 text-brown-soft hover:text-brown"
        >
          <Icon name="arrow-right" size={14} className="rotate-180" />
          All leads
        </Link>
        <SetupNotice message={loadError} />
      </div>
    );
  }

  if (!booking) notFound();

  const defaultTitle = `${booking.service} for ${booking.company || booking.name}`;

  return (
    <div className="flex flex-col gap-400">
      <div className="flex flex-col gap-200">
        <Link
          href="/admin/leads"
          className="inline-flex w-fit items-center gap-75 caption-1 text-brown-soft hover:text-brown"
        >
          <Icon name="arrow-right" size={14} className="rotate-180" />
          All leads
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-200">
          <div className="flex flex-col gap-100">
            <h1 className="heading-4 text-brown-deep">{booking.name}</h1>
            <p className="body-6 text-brown-soft">
              Requested {formatDateTime(booking.created_at)} · {booking.service}
            </p>
          </div>
          <StatusBadge status={booking.status} />
        </div>
      </div>

      <div className="grid gap-300 lg:grid-cols-12">
        <section className="card flex flex-col gap-300 p-300 md:p-400 lg:col-span-7">
          <h2 className="heading-6 text-brown-deep">Request details</h2>
          <dl className="grid gap-300 sm:grid-cols-2">
            <Detail label="Email">
              <a
                href={`mailto:${booking.email}`}
                className="break-words underline decoration-ember decoration-2 underline-offset-4"
              >
                {booking.email}
              </a>
            </Detail>
            <Detail label="Phone">
              <a
                href={`tel:${booking.phone.replace(/[^\d+]/g, "")}`}
                className="underline decoration-ember decoration-2 underline-offset-4"
              >
                {booking.phone}
              </a>
            </Detail>
            <Detail label="Company">{booking.company || "Not given"}</Detail>
            <Detail label="Budget">{booking.budget || "Not given"}</Detail>
            <Detail label="Service">{booking.service}</Detail>
            <Detail label="Appointment">
              {formatBookingDate(booking.preferred_date)} at {formatSlot(booking.preferred_slot)} IST
            </Detail>
          </dl>
          {booking.message ? (
            <div className="flex flex-col gap-75 border-t border-line pt-300">
              <span className="caption-3 uppercase tracking-wider text-brown-soft">
                Project details
              </span>
              <p className="body-6 whitespace-pre-line break-words text-brown">{booking.message}</p>
            </div>
          ) : null}
        </section>

        <div className="flex flex-col gap-300 lg:col-span-5">
          <section className="card flex flex-col gap-300 p-300 md:p-400">
            <h2 className="heading-6 text-brown-deep">Status and notes</h2>
            <LeadStatusForm
              bookingId={booking.id}
              status={booking.status}
              notes={booking.notes ?? ""}
              hasProject={Boolean(booking.project)}
            />
          </section>

          {booking.project && project && customer ? (
            <section className="card flex flex-col items-start gap-200 p-300 md:p-400">
              <h2 className="heading-6 text-brown-deep">Project</h2>
              <p className="title-3 text-brown-deep">{project.title}</p>
              <p className="body-6 break-words text-brown">
                {customer.name} · {customer.email}
              </p>
              <StatusBadge status={project.status} />
              <div className="flex flex-wrap items-center gap-200 pt-100">
                <Link href={`/admin/projects/${project.id}`} className="btn-primary button-sm">
                  Open project
                  <Icon name="arrow-right" size={16} weight="bold" />
                </Link>
                <Link href={`/admin/customers/${customer.id}`} className="btn-outline button-sm">
                  View customer
                </Link>
                <Link
                  href={`/admin/messages?customer=${customer.id}`}
                  className="btn-outline button-sm"
                >
                  Message customer
                </Link>
              </div>
            </section>
          ) : (
            <section className="card flex flex-col gap-300 p-300 md:p-400">
              <h2 className="heading-6 text-brown-deep">Accept project</h2>
              <AcceptLeadForm
                bookingId={booking.id}
                defaultTitle={defaultTitle}
                defaultName={booking.name}
                defaultEmail={booking.email}
              />
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
