"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icon";

type Created = {
  admin: { id: string; name: string; email: string };
  loginEmailSent: boolean;
  temporaryPassword: string | null;
};

export function AddAdminForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<Created | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim() }),
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok || !data || typeof data !== "object") {
        const message =
          data && typeof data === "object" && "error" in data && typeof data.error === "string"
            ? data.error
            : "Could not create the admin login. Try again.";
        setError(message);
        setBusy(false);
        return;
      }
      setCreated(data as Created);
      setName("");
      setEmail("");
      router.refresh();
    } catch {
      setError("Could not reach the server. Try again.");
    }
    setBusy(false);
  }

  if (created) {
    return (
      <div role="status" className="flex flex-col items-start gap-200">
        <span className="flex h-600 w-600 items-center justify-center rounded-full bg-gold text-brown-deep">
          <Icon name="check-circle" size={24} weight="bold" />
        </span>
        <h3 className="heading-6 text-brown-deep">Admin login created.</h3>
        {created.loginEmailSent ? (
          <p className="body-6 text-brown">
            Login details were emailed to {created.admin.email}. They can sign in at the admin login
            and use Forgot password to set their own password.
          </p>
        ) : (
          <div className="flex w-full flex-col gap-100">
            <p className="body-6 text-brown">
              The login was created, but the email could not be sent. Share these details with the
              team member yourself:
            </p>
            <div className="flex flex-col gap-50 rounded-lg border border-ember bg-sand p-200">
              <p className="body-6 text-brown-deep">
                <span className="text-brown-soft">Login page: </span>/admin/login
              </p>
              <p className="body-6 break-words text-brown-deep">
                <span className="text-brown-soft">Email: </span>
                {created.admin.email}
              </p>
              <p className="body-6 break-words text-brown-deep">
                <span className="text-brown-soft">Temporary password: </span>
                <span className="font-semibold">{created.temporaryPassword}</span>
              </p>
            </div>
            <p className="caption-5 text-brown-soft">
              Ask them to change this password with Forgot password on the admin login page.
            </p>
          </div>
        )}
        <button
          type="button"
          onClick={() => setCreated(null)}
          className="btn-outline button-sm"
        >
          Add another
        </button>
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
        This creates an admin login and emails the details. Co-admins can use every dashboard page.
      </p>

      <div className="flex flex-col gap-75">
        <label htmlFor="admin-name" className="title-4 text-brown-deep">
          Name
        </label>
        <input
          id="admin-name"
          type="text"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="field body-3"
        />
      </div>

      <div className="flex flex-col gap-75">
        <label htmlFor="admin-email" className="title-4 text-brown-deep">
          Email
        </label>
        <input
          id="admin-email"
          type="email"
          required
          placeholder="name@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="field body-3"
        />
      </div>

      <button
        type="submit"
        disabled={busy}
        className="btn-primary button-sm w-full disabled:cursor-not-allowed disabled:opacity-60 sm:w-fit"
      >
        {busy ? "Creating..." : "Create admin login"}
      </button>
    </form>
  );
}
