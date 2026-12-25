"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icon";

export function MessageComposer({
  customerId,
  placeholder,
}: {
  customerId?: string;
  placeholder?: string;
}) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!body.trim()) {
      setError("Write a message before sending.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: body.trim(), ...(customerId ? { customerId } : {}) }),
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message =
          data && typeof data === "object" && "error" in data && typeof data.error === "string"
            ? data.error
            : "Could not send your message. Try again.";
        setError(message);
        setBusy(false);
        return;
      }
      setBody("");
      router.refresh();
    } catch {
      setError("Could not reach the server. Try again.");
    }
    setBusy(false);
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-200">
      {error ? (
        <p role="alert" className="caption-1 text-danger">
          {error}
        </p>
      ) : null}
      <label htmlFor="message-body" className="sr-only">
        Message
      </label>
      <textarea
        id="message-body"
        rows={3}
        maxLength={4000}
        value={body}
        onChange={(event) => setBody(event.target.value)}
        placeholder={placeholder ?? "Write a message..."}
        className="field body-3 resize-y"
      />
      <button
        type="submit"
        disabled={busy}
        className="btn-primary button-sm w-full disabled:cursor-not-allowed disabled:opacity-60 sm:w-fit"
      >
        {busy ? "Sending..." : "Send message"}
        {busy ? null : <Icon name="arrow-right" size={16} weight="bold" />}
      </button>
    </form>
  );
}
