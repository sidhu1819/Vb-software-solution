"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icon";

export function ForgotPasswordForm({
  portal,
  loginHref,
}: {
  portal: "admin" | "customer";
  loginHref: string;
}) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sentMessage, setSentMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Enter your email address.");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), portal }),
      });
      const data: unknown = await response.json().catch(() => null);
      const message =
        data && typeof data === "object" && "message" in data && typeof data.message === "string"
          ? data.message
          : "";
      const errorMessage =
        data && typeof data === "object" && "error" in data && typeof data.error === "string"
          ? data.error
          : "";

      if (!response.ok) {
        setError(errorMessage || "Could not send the reset email. Try again.");
        setBusy(false);
        return;
      }

      setSentMessage(
        message ||
          "If this email has a login, we sent a reset link. Check your inbox and spam folder.",
      );
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    }
    setBusy(false);
  }

  if (sentMessage) {
    return (
      <div role="status" className="flex flex-col items-start gap-200">
        <span className="flex h-600 w-600 items-center justify-center rounded-full bg-gold text-brown-deep">
          <Icon name="mail" size={24} weight="bold" />
        </span>
        <h2 className="heading-6 text-brown-deep">Check your email.</h2>
        <p className="body-6 text-brown">{sentMessage}</p>
        <Link href={loginHref} className="btn-primary button-sm">
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-300">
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
        <label htmlFor="forgot-email" className="title-4 text-brown-deep">
          Email
        </label>
        <input
          id="forgot-email"
          name="email"
          type="email"
          autoComplete="username"
          inputMode="email"
          required
          placeholder="name@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="field body-3"
        />
        <p className="caption-5 text-brown-soft">
          Use the email address for your {portal === "admin" ? "admin" : "customer"} login.
        </p>
      </div>

      <button
        type="submit"
        disabled={busy}
        aria-busy={busy}
        className="btn-primary button-md w-full disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? "Sending..." : "Send reset link"}
      </button>
    </form>
  );
}
