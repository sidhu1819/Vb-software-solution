"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icon";

type ResetResult = { loginPath: string; message: string };

export function ResetPasswordForm({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<ResetResult | null>(null);

  if (!token) {
    return (
      <div role="alert" className="flex flex-col items-start gap-200">
        <span className="flex h-600 w-600 items-center justify-center rounded-full bg-gold text-brown-deep">
          <Icon name="warning" size={24} weight="bold" />
        </span>
        <h2 className="heading-6 text-brown-deep">This link is incomplete.</h2>
        <p className="body-6 text-brown">
          Request a new reset link and open it from your email.
        </p>
        <Link href="/forgot-password" className="btn-primary button-sm">
          Request a new link
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div role="status" className="flex flex-col items-start gap-200">
        <span className="flex h-600 w-600 items-center justify-center rounded-full bg-gold text-brown-deep">
          <Icon name="check-circle" size={24} weight="bold" />
        </span>
        <h2 className="heading-6 text-brown-deep">Password changed.</h2>
        <p className="body-6 text-brown">{done.message}</p>
        <Link href={done.loginPath} className="btn-primary button-sm">
          Go to sign in
        </Link>
      </div>
    );
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("The new password and the confirmation do not match.");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok || !data || typeof data !== "object") {
        const message =
          data && typeof data === "object" && "error" in data && typeof data.error === "string"
            ? data.error
            : "Could not set your new password. Try again.";
        setError(message);
        setBusy(false);
        return;
      }

      const result = data as Partial<ResetResult>;
      setDone({
        loginPath: typeof result.loginPath === "string" ? result.loginPath : "/login",
        message:
          typeof result.message === "string"
            ? result.message
            : "Your password is changed. Sign in with your new password.",
      });
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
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
        <label htmlFor="reset-password" className="title-4 text-brown-deep">
          New password
        </label>
        <input
          id="reset-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          placeholder="At least 8 characters"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="field body-3"
        />
      </div>

      <div className="flex flex-col gap-75">
        <label htmlFor="reset-confirm-password" className="title-4 text-brown-deep">
          Confirm new password
        </label>
        <input
          id="reset-confirm-password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          placeholder="Type the password again"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          className="field body-3"
        />
      </div>

      <p className="caption-5 text-brown-soft">
        Use at least 8 characters with one letter and one number.
      </p>

      <button
        type="submit"
        disabled={busy}
        aria-busy={busy}
        className="btn-primary button-md w-full disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? "Saving..." : "Set new password"}
      </button>
    </form>
  );
}
