"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icon";

function FormError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex items-start gap-100 rounded-lg border border-danger bg-cream p-200 text-danger"
    >
      <Icon name="warning" size={20} weight="bold" className="mt-25 shrink-0" />
      <p className="body-6">{message}</p>
    </div>
  );
}

export function ProfileForm({
  name: initialName,
  phone: initialPhone,
  company: initialCompany,
  email,
}: {
  name: string;
  phone: string;
  company: string;
  email: string;
}) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [company, setCompany] = useState(initialCompany);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setSaved(false);
    try {
      const response = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, company }),
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message =
          data && typeof data === "object" && "error" in data && typeof data.error === "string"
            ? data.error
            : "Could not save your profile. Try again.";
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
      <FormError message={error} />

      <div className="flex flex-col gap-75">
        <label htmlFor="profile-email" className="title-4 text-brown-deep">
          Login email
        </label>
        <input id="profile-email" type="email" value={email} readOnly disabled className="field body-3" />
        <p className="caption-5 text-brown-soft">Contact us if you need to change your login email.</p>
      </div>

      <div className="grid gap-300 md:grid-cols-2">
        <div className="flex flex-col gap-75">
          <label htmlFor="profile-name" className="title-4 text-brown-deep">
            Full name
          </label>
          <input
            id="profile-name"
            type="text"
            required
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setSaved(false);
            }}
            className="field body-3"
          />
        </div>
        <div className="flex flex-col gap-75">
          <label htmlFor="profile-phone" className="title-4 text-brown-deep">
            Phone <span className="font-normal text-brown-soft">(optional)</span>
          </label>
          <input
            id="profile-phone"
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(event) => {
              setPhone(event.target.value);
              setSaved(false);
            }}
            placeholder="e.g. 98765 43210"
            className="field body-3"
          />
        </div>
        <div className="flex flex-col gap-75 md:col-span-2">
          <label htmlFor="profile-company" className="title-4 text-brown-deep">
            Company <span className="font-normal text-brown-soft">(optional)</span>
          </label>
          <input
            id="profile-company"
            type="text"
            value={company}
            onChange={(event) => {
              setCompany(event.target.value);
              setSaved(false);
            }}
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
          {busy ? "Saving..." : "Save profile"}
        </button>
        {saved ? (
          <span role="status" className="caption-1 text-brown-soft">
            Profile saved.
          </span>
        ) : null}
      </div>
    </form>
  );
}

export function PasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaved(false);

    if (newPassword !== confirmPassword) {
      setError("The new password and the confirmation do not match.");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch("/api/account/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message =
          data && typeof data === "object" && "error" in data && typeof data.error === "string"
            ? data.error
            : "Could not change your password. Try again.";
        setError(message);
        setBusy(false);
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSaved(true);
    } catch {
      setError("Could not reach the server. Try again.");
    }
    setBusy(false);
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-300">
      <FormError message={error} />

      <div className="flex flex-col gap-75">
        <label htmlFor="current-password" className="title-4 text-brown-deep">
          Current password
        </label>
        <input
          id="current-password"
          type="password"
          autoComplete="current-password"
          required
          value={currentPassword}
          onChange={(event) => setCurrentPassword(event.target.value)}
          className="field body-3"
        />
      </div>

      <div className="grid gap-300 md:grid-cols-2">
        <div className="flex flex-col gap-75">
          <label htmlFor="new-password" className="title-4 text-brown-deep">
            New password
          </label>
          <input
            id="new-password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            className="field body-3"
          />
        </div>
        <div className="flex flex-col gap-75">
          <label htmlFor="confirm-password" className="title-4 text-brown-deep">
            Confirm new password
          </label>
          <input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            className="field body-3"
          />
        </div>
      </div>
      <p className="caption-5 text-brown-soft">
        Use at least 8 characters with one letter and one number.
      </p>

      <div className="flex flex-wrap items-center gap-200">
        <button
          type="submit"
          disabled={busy}
          className="btn-primary button-sm disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? "Changing..." : "Change password"}
        </button>
        {saved ? (
          <span role="status" className="caption-1 text-brown-soft">
            Password changed.
          </span>
        ) : null}
      </div>
    </form>
  );
}
