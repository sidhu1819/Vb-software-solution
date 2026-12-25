"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icon";

type Accepted = {
  projectId: string;
  customerId: string;
  customerEmail: string;
  reusedCustomer: boolean;
  loginEmailSent: boolean;
  temporaryPassword: string | null;
};

export function AcceptLeadForm({
  bookingId,
  defaultTitle,
  defaultName,
  defaultEmail,
}: {
  bookingId: string;
  defaultTitle: string;
  defaultName: string;
  defaultEmail: string;
}) {
  const [title, setTitle] = useState(defaultTitle);
  const [name, setName] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [accepted, setAccepted] = useState<Accepted | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId,
          projectTitle: title.trim(),
          customerName: name.trim(),
          customerEmail: email.trim(),
        }),
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok || !data || typeof data !== "object") {
        const message =
          data && typeof data === "object" && "error" in data && typeof data.error === "string"
            ? data.error
            : "Could not accept the lead. Try again.";
        setError(message);
        setBusy(false);
        return;
      }
      setAccepted(data as Accepted);
    } catch {
      setError("Could not reach the server. Try again.");
    }
    setBusy(false);
  }

  if (accepted) {
    return (
      <div role="status" className="flex flex-col items-start gap-200">
        <span className="flex h-600 w-600 items-center justify-center rounded-full bg-gold text-brown-deep">
          <Icon name="check-circle" size={24} weight="bold" />
        </span>
        <h3 className="heading-6 text-brown-deep">Project accepted.</h3>
        {accepted.reusedCustomer ? (
          <p className="body-6 text-brown">
            This email already has a customer login, so the existing login was kept. The new
            project is under that customer.
          </p>
        ) : accepted.loginEmailSent ? (
          <p className="body-6 text-brown">
            Login details were emailed to {accepted.customerEmail}. The customer can sign in and
            change the temporary password under Profile.
          </p>
        ) : (
          <div className="flex w-full flex-col gap-100">
            <p className="body-6 text-brown">
              The login was created, but the email could not be sent. Share these details with the
              customer yourself:
            </p>
            <div className="flex flex-col gap-50 rounded-lg border border-ember bg-sand p-200">
              <p className="body-6 text-brown-deep">
                <span className="text-brown-soft">Login page: </span>/login
              </p>
              <p className="body-6 break-words text-brown-deep">
                <span className="text-brown-soft">Email: </span>
                {accepted.customerEmail}
              </p>
              <p className="body-6 break-words text-brown-deep">
                <span className="text-brown-soft">Temporary password: </span>
                <span className="font-semibold">{accepted.temporaryPassword}</span>
              </p>
            </div>
            <p className="caption-5 text-brown-soft">
              Ask the customer to change this password after the first login.
            </p>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-200">
          <Link href={`/admin/projects/${accepted.projectId}`} className="btn-primary button-sm">
            Open project
            <Icon name="arrow-right" size={16} weight="bold" />
          </Link>
          <Link
            href={`/admin/customers/${accepted.customerId}`}
            className="btn-outline button-sm"
          >
            View customer
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-300">
      {error ? (
        <div
          role="alert"
          className="flex items-start gap-100 rounded-lg border border-danger bg-cream p-200 text-danger"
        >
          <Icon name="warning" size={20} weight="bold" className="mt-25 shrink-0" />
          <p className="body-6">{error}</p>
        </div>
      ) : null}

      <p className="body-6 text-brown-soft">
        This creates the project, makes the customer login, and emails the login details to the
        customer.
      </p>

      <div className="flex flex-col gap-75">
        <label htmlFor="accept-title" className="title-4 text-brown-deep">
          Project title
        </label>
        <input
          id="accept-title"
          type="text"
          required
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className="field body-3"
        />
      </div>

      <div className="grid gap-300 md:grid-cols-2">
        <div className="flex flex-col gap-75">
          <label htmlFor="accept-name" className="title-4 text-brown-deep">
            Customer name
          </label>
          <input
            id="accept-name"
            type="text"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="field body-3"
          />
        </div>
        <div className="flex flex-col gap-75">
          <label htmlFor="accept-email" className="title-4 text-brown-deep">
            Customer email
          </label>
          <input
            id="accept-email"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="field body-3"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={busy}
        className="btn-primary button-sm w-full disabled:cursor-not-allowed disabled:opacity-60 sm:w-fit"
      >
        {busy ? "Accepting..." : "Accept project and create login"}
      </button>
    </form>
  );
}
