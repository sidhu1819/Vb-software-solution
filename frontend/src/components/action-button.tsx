"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type ActionButtonProps = {
  url: string;
  method?: "POST" | "PATCH" | "DELETE";
  body?: Record<string, unknown>;
  label: string;
  busyLabel?: string;
  confirm?: string;
  className?: string;
};

export function ActionButton({
  url,
  method = "POST",
  body,
  label,
  busyLabel,
  confirm,
  className = "btn-outline button-sm",
}: ActionButtonProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run() {
    if (confirm && !window.confirm(confirm)) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch(url, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message =
          data && typeof data === "object" && "error" in data && typeof data.error === "string"
            ? data.error
            : "Something went wrong. Try again.";
        setError(message);
        setBusy(false);
        return;
      }
      router.refresh();
    } catch {
      setError("Could not reach the server. Try again.");
    }
    setBusy(false);
  }

  return (
    <span className="inline-flex flex-col items-start gap-50">
      <button
        type="button"
        onClick={run}
        disabled={busy}
        className={`${className} disabled:cursor-not-allowed disabled:opacity-60`}
      >
        {busy ? (busyLabel ?? "Working...") : label}
      </button>
      {error ? (
        <span role="alert" className="caption-5 text-danger">
          {error}
        </span>
      ) : null}
    </span>
  );
}
