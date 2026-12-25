"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icon";
import { invoiceStatuses, statusLabels, type InvoiceStatus } from "@/lib/types";

type CustomerOption = { id: string; name: string; company: string | null; email: string };
type ProjectOption = { id: string; customer_id: string; title: string };

export function InvoiceForm({
  customers,
  projects,
  today,
}: {
  customers: CustomerOption[];
  projects: ProjectOption[];
  today: string;
}) {
  const router = useRouter();
  const [customerId, setCustomerId] = useState(customers[0]?.id ?? "");
  const [projectId, setProjectId] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState<InvoiceStatus>("paid");
  const [issuedOn, setIssuedOn] = useState(today);
  const [dueOn, setDueOn] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const customerProjects = projects.filter((project) => project.customer_id === customerId);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setSaved(false);
    try {
      const response = await fetch("/api/admin/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId,
          projectId,
          description,
          amount,
          status,
          issuedOn,
          dueOn,
          notes,
        }),
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message =
          data && typeof data === "object" && "error" in data && typeof data.error === "string"
            ? data.error
            : "Could not save the sale record. Try again.";
        setError(message);
        setBusy(false);
        return;
      }
      setDescription("");
      setAmount("");
      setDueOn("");
      setNotes("");
      setProjectId("");
      setSaved(true);
      router.refresh();
    } catch {
      setError("Could not reach the server. Try again.");
    }
    setBusy(false);
  }

  if (customers.length === 0) {
    return (
      <p className="body-6 text-brown-soft">
        Accept a lead first. Sales records and invoices are linked to a customer.
      </p>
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

      <div className="grid gap-300 md:grid-cols-2">
        <div className="flex flex-col gap-75">
          <label htmlFor="invoice-customer" className="title-4 text-brown-deep">
            Customer
          </label>
          <select
            id="invoice-customer"
            value={customerId}
            onChange={(event) => {
              setCustomerId(event.target.value);
              setProjectId("");
              setSaved(false);
            }}
            className="field body-3"
          >
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.name}
                {customer.company ? ` (${customer.company})` : ""}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-75">
          <label htmlFor="invoice-project" className="title-4 text-brown-deep">
            Project <span className="font-normal text-brown-soft">(optional)</span>
          </label>
          <select
            id="invoice-project"
            value={projectId}
            onChange={(event) => {
              setProjectId(event.target.value);
              setSaved(false);
            }}
            className="field body-3"
          >
            <option value="">No project</option>
            {customerProjects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-75 md:col-span-2">
          <label htmlFor="invoice-description" className="title-4 text-brown-deep">
            Description
          </label>
          <input
            id="invoice-description"
            type="text"
            required
            value={description}
            onChange={(event) => {
              setDescription(event.target.value);
              setSaved(false);
            }}
            placeholder="e.g. Restaurant billing system, first instalment"
            className="field body-3"
          />
        </div>

        <div className="flex flex-col gap-75">
          <label htmlFor="invoice-amount" className="title-4 text-brown-deep">
            Amount in rupees
          </label>
          <input
            id="invoice-amount"
            type="number"
            min="1"
            step="0.01"
            inputMode="decimal"
            required
            value={amount}
            onChange={(event) => {
              setAmount(event.target.value);
              setSaved(false);
            }}
            placeholder="10000"
            className="field body-3"
          />
        </div>

        <div className="flex flex-col gap-75">
          <label htmlFor="invoice-status" className="title-4 text-brown-deep">
            Payment status
          </label>
          <select
            id="invoice-status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as InvoiceStatus);
              setSaved(false);
            }}
            className="field body-3"
          >
            {invoiceStatuses.map((value) => (
              <option key={value} value={value}>
                {statusLabels[value]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-75">
          <label htmlFor="invoice-issued" className="title-4 text-brown-deep">
            Issue date
          </label>
          <input
            id="invoice-issued"
            type="date"
            required
            value={issuedOn}
            onChange={(event) => {
              setIssuedOn(event.target.value);
              setSaved(false);
            }}
            className="field body-3"
          />
        </div>

        <div className="flex flex-col gap-75">
          <label htmlFor="invoice-due" className="title-4 text-brown-deep">
            Due date <span className="font-normal text-brown-soft">(optional)</span>
          </label>
          <input
            id="invoice-due"
            type="date"
            value={dueOn}
            onChange={(event) => {
              setDueOn(event.target.value);
              setSaved(false);
            }}
            className="field body-3"
          />
        </div>

        <div className="flex flex-col gap-75 md:col-span-2">
          <label htmlFor="invoice-notes" className="title-4 text-brown-deep">
            Notes <span className="font-normal text-brown-soft">(optional)</span>
          </label>
          <input
            id="invoice-notes"
            type="text"
            value={notes}
            onChange={(event) => {
              setNotes(event.target.value);
              setSaved(false);
            }}
            placeholder="Payment reference or remarks"
            className="field body-3"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-200">
        <button
          type="submit"
          disabled={busy}
          className="btn-primary button-sm disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? "Saving..." : "Add sale record"}
        </button>
        {saved ? (
          <span role="status" className="caption-1 text-brown-soft">
            Sale record added.
          </span>
        ) : null}
      </div>
    </form>
  );
}
