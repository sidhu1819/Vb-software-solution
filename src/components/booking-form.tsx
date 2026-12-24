"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { Icon } from "@/components/icon";
import { services, site } from "@/lib/content";
import {
  SLOT_STARTS,
  formatBookingDate,
  formatSlot,
  indianToday,
  isBookableDate,
  isValidSlot,
} from "@/lib/slots";

// Empty for local runs and single-host deploys. Set to the Render URL when the
// site is split: frontend on Vercel, booking API on Render.
const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/+$/, "");

const budgets = [
  "Not sure yet",
  "Under ₹10,000",
  "₹10,000 to ₹25,000",
  "₹25,000 to ₹50,000",
  "₹50,000 and above",
];

type Fields = {
  name: string;
  email: string;
  phone: string;
  company: string;
  service: string;
  budget: string;
  message: string;
  date: string;
  slot: string;
};

type FieldErrors = Partial<Record<keyof Fields, string>>;

const initialFields: Fields = {
  name: "",
  email: "",
  phone: "",
  company: "",
  service: "",
  budget: "",
  message: "",
  date: "",
  slot: "",
};

function validate(values: Fields): FieldErrors {
  const errors: FieldErrors = {};

  if (!values.name.trim()) {
    errors.name = "Enter your name.";
  }

  if (!values.email.trim()) {
    errors.email = "Enter your email address.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) {
    errors.email = "Enter a valid email address, like name@example.com.";
  }

  const digits = values.phone.replace(/\D/g, "");
  if (!values.phone.trim()) {
    errors.phone = "Enter your phone number.";
  } else if (digits.length < 10 || digits.length > 13) {
    errors.phone = "Enter a valid phone number with 10 digits.";
  }

  if (!values.service) {
    errors.service = "Select the service you need.";
  }

  if (!values.date) {
    errors.date = "Pick a preferred date.";
  } else if (!isBookableDate(values.date)) {
    errors.date = "Pick a working day from today onward. We are closed on Sunday.";
  }

  if (!values.slot) {
    errors.slot = "Pick a time slot.";
  } else if (!isValidSlot(values.slot)) {
    errors.slot = "Pick a time slot from the list.";
  }

  return errors;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;

  return (
    <p id={id} className="flex items-start gap-50 caption-1 text-danger">
      <Icon name="warning" size={14} weight="bold" className="mt-25 shrink-0" />
      <span>{message}</span>
    </p>
  );
}

export function BookingForm() {
  const [today, setToday] = useState<string | undefined>(undefined);
  const [fields, setFields] = useState<Fields>(initialFields);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  const [saved, setSaved] = useState<{
    date: string;
    slot: string;
    email: string;
    emailsSent: boolean;
  } | null>(null);

  useEffect(() => {
    // The earliest bookable date is set after mount so the prerendered page stays static.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setToday(indianToday());
  }, []);

  function setField<K extends keyof Fields>(key: K, value: Fields[K]) {
    setFields((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => {
      if (!previous[key]) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validate(fields);
    setErrors(nextErrors);
    setSubmitError("");

    const firstError = Object.keys(nextErrors)[0] as keyof Fields | undefined;
    if (firstError) {
      document.getElementById(`booking-${firstError}`)?.focus();
      return;
    }

    setStatus("submitting");

    try {
      const response = await fetch(`${API_BASE}/api/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fields.name.trim(),
          email: fields.email.trim(),
          phone: fields.phone.trim(),
          company: fields.company.trim(),
          service: fields.service,
          budget: fields.budget,
          message: fields.message.trim(),
          date: fields.date,
          slot: fields.slot,
        }),
      });

      const data: unknown = await response.json().catch(() => null);
      const message =
        data && typeof data === "object" && "error" in data && typeof data.error === "string"
          ? data.error
          : "";

      if (!response.ok) {
        setSubmitError(
          message || "We could not send your request. Please try again in a moment.",
        );
        setStatus("idle");
        return;
      }

      const emailsSent =
        !!data && typeof data === "object" && "emailsSent" in data && data.emailsSent === true;

      setSaved({
        date: fields.date,
        slot: fields.slot,
        email: fields.email.trim(),
        emailsSent,
      });
      setStatus("success");
    } catch {
      setSubmitError(
        "We could not reach the booking service. Check your connection and try again, or call us.",
      );
      setStatus("idle");
    }
  }

  if (status === "success" && saved) {
    return (
      <div
        role="status"
        className="flex flex-col items-start gap-300 rounded-2xl border border-ember bg-cream p-400"
      >
        <span className="flex h-700 w-700 items-center justify-center rounded-full bg-gold text-brown-deep">
          <Icon name="check-circle" size={32} weight="bold" />
        </span>
        <h3 className="heading-5 text-brown-deep">Appointment request sent.</h3>
        <p className="body-3 text-brown">
          We saved your request for {formatBookingDate(saved.date)} at {formatSlot(saved.slot)} IST.{" "}
          {saved.emailsSent
            ? `A confirmation email is on its way to ${saved.email}. Our team will review your details before the call.`
            : `Our team will review your details before the call and contact you at ${saved.email}.`}
        </p>
        <p className="body-6 text-brown-soft">
          Need to change something? Call{" "}
          <a
            href={site.phoneHref}
            className="underline decoration-ember decoration-2 underline-offset-4"
          >
            {site.phoneDisplay}
          </a>{" "}
          or email{" "}
          <a
            href={`mailto:${site.email}`}
            className="break-words underline decoration-ember decoration-2 underline-offset-4"
          >
            {site.email}
          </a>
          .
        </p>
        <button
          type="button"
          className="btn-outline button-sm"
          onClick={() => {
            setFields(initialFields);
            setErrors({});
            setSubmitError("");
            setSaved(null);
            setStatus("idle");
          }}
        >
          Book another appointment
        </button>
      </div>
    );
  }

  const isSubmitting = status === "submitting";

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="flex flex-col gap-300 rounded-2xl border border-line bg-white p-300 md:p-400"
    >
      {submitError ? (
        <div
          role="alert"
          className="flex items-start gap-100 rounded-lg border border-danger bg-cream p-200 text-danger"
        >
          <Icon name="warning" size={20} weight="bold" className="mt-25 shrink-0" />
          <p className="body-6">{submitError}</p>
        </div>
      ) : null}

      <fieldset disabled={isSubmitting} className="flex flex-col gap-300">
        <legend className="sr-only">Appointment details</legend>

        <div className="grid gap-300 md:grid-cols-2">
          <div className="flex flex-col gap-75">
            <label htmlFor="booking-name" className="title-4 text-brown-deep">
              Full name <span className="font-normal text-brown-soft">(required)</span>
            </label>
            <input
              id="booking-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              placeholder="e.g. Ravi Kumar"
              value={fields.name}
              onChange={(event) => setField("name", event.target.value)}
              aria-invalid={errors.name ? "true" : undefined}
              aria-describedby={errors.name ? "booking-name-error" : undefined}
              className="field body-3"
            />
            <FieldError id="booking-name-error" message={errors.name} />
          </div>

          <div className="flex flex-col gap-75">
            <label htmlFor="booking-email" className="title-4 text-brown-deep">
              Email <span className="font-normal text-brown-soft">(required)</span>
            </label>
            <input
              id="booking-email"
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              required
              placeholder="name@example.com"
              value={fields.email}
              onChange={(event) => setField("email", event.target.value)}
              aria-invalid={errors.email ? "true" : undefined}
              aria-describedby={errors.email ? "booking-email-error" : undefined}
              className="field body-3"
            />
            <FieldError id="booking-email-error" message={errors.email} />
          </div>

          <div className="flex flex-col gap-75">
            <label htmlFor="booking-phone" className="title-4 text-brown-deep">
              Phone <span className="font-normal text-brown-soft">(required)</span>
            </label>
            <input
              id="booking-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              required
              placeholder="e.g. 98765 43210"
              value={fields.phone}
              onChange={(event) => setField("phone", event.target.value)}
              aria-invalid={errors.phone ? "true" : undefined}
              aria-describedby={errors.phone ? "booking-phone-error" : undefined}
              className="field body-3"
            />
            <FieldError id="booking-phone-error" message={errors.phone} />
          </div>

          <div className="flex flex-col gap-75">
            <label htmlFor="booking-company" className="title-4 text-brown-deep">
              Company <span className="font-normal text-brown-soft">(optional)</span>
            </label>
            <input
              id="booking-company"
              name="company"
              type="text"
              autoComplete="organization"
              placeholder="Your business name"
              value={fields.company}
              onChange={(event) => setField("company", event.target.value)}
              className="field body-3"
            />
          </div>

          <div className="flex flex-col gap-75">
            <label htmlFor="booking-service" className="title-4 text-brown-deep">
              Service needed <span className="font-normal text-brown-soft">(required)</span>
            </label>
            <select
              id="booking-service"
              name="service"
              required
              value={fields.service}
              onChange={(event) => setField("service", event.target.value)}
              aria-invalid={errors.service ? "true" : undefined}
              aria-describedby={errors.service ? "booking-service-error" : undefined}
              className="field body-3"
            >
              <option value="">Select a service</option>
              {services.map((service) => (
                <option key={service.slug} value={service.title}>
                  {service.title}
                </option>
              ))}
              <option value="Not sure yet">Not sure yet</option>
            </select>
            <FieldError id="booking-service-error" message={errors.service} />
          </div>

          <div className="flex flex-col gap-75">
            <label htmlFor="booking-budget" className="title-4 text-brown-deep">
              Budget range <span className="font-normal text-brown-soft">(optional)</span>
            </label>
            <select
              id="booking-budget"
              name="budget"
              value={fields.budget}
              onChange={(event) => setField("budget", event.target.value)}
              className="field body-3"
            >
              <option value="">Select a range</option>
              {budgets.map((budget) => (
                <option key={budget} value={budget}>
                  {budget}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-75">
            <label htmlFor="booking-date" className="title-4 text-brown-deep">
              Preferred date <span className="font-normal text-brown-soft">(required)</span>
            </label>
            <input
              id="booking-date"
              name="date"
              type="date"
              min={today}
              required
              value={fields.date}
              onChange={(event) => {
                setFields((previous) => ({ ...previous, date: event.target.value, slot: "" }));
                setErrors((previous) => {
                  const next = { ...previous };
                  delete next.date;
                  delete next.slot;
                  return next;
                });
              }}
              aria-invalid={errors.date ? "true" : undefined}
              aria-describedby={errors.date ? "booking-date-error" : "booking-date-hint"}
              className="field body-3"
            />
            <p id="booking-date-hint" className="caption-5 text-brown-soft">
              Monday to Saturday. We are closed on Sunday.
            </p>
            <FieldError id="booking-date-error" message={errors.date} />
          </div>

          <div className="flex flex-col gap-75">
            <label htmlFor="booking-slot" className="title-4 text-brown-deep">
              Time slot <span className="font-normal text-brown-soft">(required)</span>
            </label>
            <select
              id="booking-slot"
              name="slot"
              required
              disabled={!fields.date}
              value={fields.slot}
              onChange={(event) => setField("slot", event.target.value)}
              aria-invalid={errors.slot ? "true" : undefined}
              aria-describedby={errors.slot ? "booking-slot-error" : "booking-slot-hint"}
              className="field body-3"
            >
              <option value="">
                {fields.date ? "Select a time slot" : "Pick a date first"}
              </option>
              {SLOT_STARTS.map((slot) => (
                <option key={slot} value={slot}>
                  {formatSlot(slot)}
                </option>
              ))}
            </select>
            <p id="booking-slot-hint" className="caption-5 text-brown-soft">
              Each slot is 30 minutes. All times are IST.
            </p>
            <FieldError id="booking-slot-error" message={errors.slot} />
          </div>

          <div className="flex flex-col gap-75 md:col-span-2">
            <label htmlFor="booking-message" className="title-4 text-brown-deep">
              Project details <span className="font-normal text-brown-soft">(optional)</span>
            </label>
            <textarea
              id="booking-message"
              name="message"
              rows={4}
              placeholder="Tell us about your business and what you need."
              value={fields.message}
              onChange={(event) => setField("message", event.target.value)}
              className="field body-3 resize-y"
            />
          </div>
        </div>
      </fieldset>

      <div className="flex flex-col gap-200">
        <p className="caption-5 text-brown-soft">
          By sending this form, you agree to our{" "}
          <Link
            href="/privacy"
            className="underline decoration-ember decoration-2 underline-offset-4"
          >
            privacy policy
          </Link>
          . We use your details only to respond to this request.
        </p>
        <button
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className="btn-primary button-md w-full disabled:cursor-not-allowed disabled:opacity-60 sm:w-fit"
        >
          {isSubmitting ? "Sending request..." : "Request appointment"}
          {isSubmitting ? null : <Icon name="arrow-right" size={18} weight="bold" />}
        </button>
      </div>
    </form>
  );
}
