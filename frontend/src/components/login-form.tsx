"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icon";

export function LoginForm({ portal }: { portal: "admin" | "customer" }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const prefix = portal === "admin" ? "admin" : "customer";

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password, portal }),
      });
      const data: unknown = await response.json().catch(() => null);
      const message =
        data && typeof data === "object" && "error" in data && typeof data.error === "string"
          ? data.error
          : "";

      if (!response.ok) {
        setError(message || "Could not sign in. Check your details and try again.");
        setBusy(false);
        return;
      }

      const redirectTo =
        data &&
        typeof data === "object" &&
        "redirect" in data &&
        typeof data.redirect === "string"
          ? data.redirect
          : portal === "admin"
            ? "/admin"
            : "/account";

      router.push(redirectTo);
      router.refresh();
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
      setBusy(false);
    }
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
        <label htmlFor={`${prefix}-email`} className="title-4 text-brown-deep">
          Email
        </label>
        <input
          id={`${prefix}-email`}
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
      </div>

      <div className="flex flex-col gap-75">
        <div className="flex items-center justify-between gap-100">
          <label htmlFor={`${prefix}-password`} className="title-4 text-brown-deep">
            Password
          </label>
          <Link
            href={`/forgot-password?portal=${portal}`}
            className="caption-2 text-brown underline decoration-ember decoration-2 underline-offset-4"
          >
            Forgot password?
          </Link>
        </div>
        <input
          id={`${prefix}-password`}
          name="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="Your password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="field body-3"
        />
      </div>

      <button
        type="submit"
        disabled={busy}
        aria-busy={busy}
        className="btn-primary button-md w-full disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? "Signing in..." : "Sign in"}
      </button>

      <p className="caption-2 text-center text-brown-soft">
        {portal === "customer" ? (
          <>
            Team member?{" "}
            <Link
              href="/admin/login"
              className="underline decoration-ember decoration-2 underline-offset-4"
            >
              Admin login
            </Link>
          </>
        ) : (
          <>
            Customer?{" "}
            <Link
              href="/login"
              className="underline decoration-ember decoration-2 underline-offset-4"
            >
              Customer login
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
