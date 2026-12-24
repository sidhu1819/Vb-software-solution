"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icon";
import { leadStatuses, statusLabels, type LeadStatus } from "@/lib/types";

export function LeadStatusForm({
  bookingId,
  status,
  notes,
  hasProject,
}: {
  bookingId: string;
  status: LeadStatus;
  notes: string;
  hasProject: boolean;
}) {
  const router = useRouter();
  const [nextStatus, setNextStatus] = useState<LeadStatus>(status);
  const [nextNotes, setNextNotes] = useState(notes);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const options = leadStatuses.filter(
    (value) => hasProject || value !== "accepted" || value === status,
  );

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setSaved(false);
    try {
      const response = await fetch(`/api/admin/leads/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus, notes: nextNotes }),
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message =
          data && typeof data === "object" && "error" in data && typeof data.error === "string"
            ? data.error
            : "Could not save the lead. Try again.";
        setError(message);
        setBusy(false);
        return;
      }
      setSaved(true);
      router.refresh();
    } catch {
      setError("Could not reach the server. Try again.");
    }
    setBusy(false);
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

      <div className="flex flex-col gap-75">
        <label htmlFor="lead-status" className="title-4 text-brown-deep">
          Status
        </label>
        <select
          id="lead-status"
          value={nextStatus}
          onChange={(event) => {
            setNextStatus(event.target.value as LeadStatus);
            setSaved(false);
          }}
          className="field body-3"
        >
          {options.map((value) => (
            <option key={value} value={value}>
              {statusLabels[value]}
            </option>
          ))}
        </select>
        <p className="caption-5 text-brown-soft">
          {hasProject
            ? "Changes here also update the project status."
            : "Accept the lead below to create the project and customer login."}
        </p>
      </div>

      <div className="flex flex-col gap-75">
        <label htmlFor="lead-notes" className="title-4 text-brown-deep">
          Internal notes
        </label>
        <textarea
          id="lead-notes"
          rows={5}
          value={nextNotes}
          onChange={(event) => {
            setNextNotes(event.target.value);
            setSaved(false);
          }}
          placeholder="Call summary, follow up date, quote sent..."
          className="field body-3 resize-y"
        />
      </div>

      <div className="flex flex-wrap items-center gap-200">
        <button
          type="submit"
          disabled={busy}
          className="btn-primary button-sm disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? "Saving..." : "Save changes"}
        </button>
        {saved ? (
          <span role="status" className="caption-1 text-brown-soft">
            Saved.
          </span>
        ) : null}
      </div>
    </form>
  );
}
