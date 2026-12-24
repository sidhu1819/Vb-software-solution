"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { Icon } from "@/components/icon";
import { projectStatuses, statusLabels, type ProjectStatus } from "@/lib/types";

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

export function ProjectDetailsForm({
  projectId,
  title: initialTitle,
  status: initialStatus,
  dueOn: initialDueOn,
  summary: initialSummary,
}: {
  projectId: string;
  title: string;
  status: ProjectStatus;
  dueOn: string;
  summary: string;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(initialTitle);
  const [status, setStatus] = useState<ProjectStatus>(initialStatus);
  const [dueOn, setDueOn] = useState(initialDueOn);
  const [summary, setSummary] = useState(initialSummary);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setSaved(false);
    try {
      const response = await fetch(`/api/admin/projects/${projectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, status, dueOn, summary }),
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message =
          data && typeof data === "object" && "error" in data && typeof data.error === "string"
            ? data.error
            : "Could not save the project. Try again.";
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
      <div className="grid gap-300 md:grid-cols-2">
        <div className="flex flex-col gap-75">
          <label htmlFor="project-title" className="title-4 text-brown-deep">
            Project title
          </label>
          <input
            id="project-title"
            type="text"
            required
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              setSaved(false);
            }}
            className="field body-3"
          />
        </div>
        <div className="flex flex-col gap-75">
          <label htmlFor="project-status" className="title-4 text-brown-deep">
            Status
          </label>
          <select
            id="project-status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as ProjectStatus);
              setSaved(false);
            }}
            className="field body-3"
          >
            {projectStatuses.map((value) => (
              <option key={value} value={value}>
                {statusLabels[value]}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-75">
          <label htmlFor="project-due" className="title-4 text-brown-deep">
            Target date <span className="font-normal text-brown-soft">(optional)</span>
          </label>
          <input
            id="project-due"
            type="date"
            value={dueOn}
            onChange={(event) => {
              setDueOn(event.target.value);
              setSaved(false);
            }}
            className="field body-3"
          />
        </div>
      </div>
      <div className="flex flex-col gap-75">
        <label htmlFor="project-summary" className="title-4 text-brown-deep">
          Summary for the customer <span className="font-normal text-brown-soft">(optional)</span>
        </label>
        <textarea
          id="project-summary"
          rows={3}
          value={summary}
          onChange={(event) => {
            setSummary(event.target.value);
            setSaved(false);
          }}
          placeholder="Scope, main features, or next steps."
          className="field body-3 resize-y"
        />
      </div>
      <div className="flex flex-wrap items-center gap-200">
        <button
          type="submit"
          disabled={busy}
          className="btn-primary button-sm disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? "Saving..." : "Save project"}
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

export function ProjectUpdateForm({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setSaved(false);
    try {
      const response = await fetch(`/api/admin/projects/${projectId}/updates`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, body }),
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message =
          data && typeof data === "object" && "error" in data && typeof data.error === "string"
            ? data.error
            : "Could not add the update. Try again.";
        setError(message);
        setBusy(false);
        return;
      }
      setTitle("");
      setBody("");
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
        <label htmlFor="update-title" className="title-4 text-brown-deep">
          Update title
        </label>
        <input
          id="update-title"
          type="text"
          required
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            setSaved(false);
          }}
          placeholder="e.g. Billing screen ready for review"
          className="field body-3"
        />
      </div>
      <div className="flex flex-col gap-75">
        <label htmlFor="update-body" className="title-4 text-brown-deep">
          Details
        </label>
        <textarea
          id="update-body"
          rows={4}
          required
          value={body}
          onChange={(event) => {
            setBody(event.target.value);
            setSaved(false);
          }}
          placeholder="What changed, what is next, and anything the customer should check."
          className="field body-3 resize-y"
        />
      </div>
      <div className="flex flex-wrap items-center gap-200">
        <button
          type="submit"
          disabled={busy}
          className="btn-primary button-sm disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? "Adding..." : "Add update"}
        </button>
        {saved ? (
          <span role="status" className="caption-1 text-brown-soft">
            Update added.
          </span>
        ) : null}
      </div>
    </form>
  );
}

function UploadFileForm({ projectId }: { projectId: string }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [displayName, setDisplayName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = fileRef.current;
    const file = input?.files?.[0];
    if (!file) {
      setError("Choose a file to upload.");
      return;
    }
    setBusy(true);
    setError("");
    setSaved(false);
    try {
      const form = new FormData();
      form.append("file", file);
      if (displayName.trim()) form.append("name", displayName.trim());
      const response = await fetch(`/api/admin/projects/${projectId}/files`, {
        method: "POST",
        body: form,
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message =
          data && typeof data === "object" && "error" in data && typeof data.error === "string"
            ? data.error
            : "Could not upload the file. Try again.";
        setError(message);
        setBusy(false);
        return;
      }
      if (input) input.value = "";
      setDisplayName("");
      setSaved(true);
      router.refresh();
    } catch {
      setError("Could not reach the server. Try again.");
    }
    setBusy(false);
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-200">
      <h3 className="title-3 text-brown-deep">Upload a file</h3>
      <FormError message={error} />
      <div className="flex flex-col gap-75">
        <label htmlFor="upload-file" className="title-4 text-brown-deep">
          File <span className="font-normal text-brown-soft">(up to 20 MB)</span>
        </label>
        <input
          ref={fileRef}
          id="upload-file"
          type="file"
          onChange={() => setSaved(false)}
          className="body-6 text-brown file:mr-100 file:cursor-pointer file:rounded-lg file:border-0 file:bg-sand file:px-100 file:py-75 file:button-sm file:text-brown"
        />
      </div>
      <div className="flex flex-col gap-75">
        <label htmlFor="upload-name" className="title-4 text-brown-deep">
          Display name <span className="font-normal text-brown-soft">(optional)</span>
        </label>
        <input
          id="upload-name"
          type="text"
          value={displayName}
          onChange={(event) => setDisplayName(event.target.value)}
          placeholder="Uses the file name when empty"
          className="field body-3"
        />
      </div>
      <div className="flex flex-wrap items-center gap-200">
        <button
          type="submit"
          disabled={busy}
          className="btn-primary button-sm disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? "Uploading..." : "Upload file"}
        </button>
        {saved ? (
          <span role="status" className="caption-1 text-brown-soft">
            File uploaded.
          </span>
        ) : null}
      </div>
    </form>
  );
}

function LinkFileForm({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setSaved(false);
    try {
      const form = new FormData();
      form.append("name", name.trim());
      form.append("externalUrl", url.trim());
      const response = await fetch(`/api/admin/projects/${projectId}/files`, {
        method: "POST",
        body: form,
      });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        const message =
          data && typeof data === "object" && "error" in data && typeof data.error === "string"
            ? data.error
            : "Could not add the link. Try again.";
        setError(message);
        setBusy(false);
        return;
      }
      setName("");
      setUrl("");
      setSaved(true);
      router.refresh();
    } catch {
      setError("Could not reach the server. Try again.");
    }
    setBusy(false);
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-200">
      <h3 className="title-3 text-brown-deep">Or add a file link</h3>
      <FormError message={error} />
      <div className="grid gap-300 md:grid-cols-2">
        <div className="flex flex-col gap-75">
          <label htmlFor="link-name" className="title-4 text-brown-deep">
            File name
          </label>
          <input
            id="link-name"
            type="text"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Design preview"
            className="field body-3"
          />
        </div>
        <div className="flex flex-col gap-75">
          <label htmlFor="link-url" className="title-4 text-brown-deep">
            Link
          </label>
          <input
            id="link-url"
            type="url"
            required
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://"
            className="field body-3"
          />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-200">
        <button
          type="submit"
          disabled={busy}
          className="btn-outline button-sm disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? "Adding..." : "Add link"}
        </button>
        {saved ? (
          <span role="status" className="caption-1 text-brown-soft">
            Link added.
          </span>
        ) : null}
      </div>
    </form>
  );
}

export function ProjectFileForms({ projectId }: { projectId: string }) {
  return (
    <div className="flex flex-col gap-500">
      <UploadFileForm projectId={projectId} />
      <div className="h-px w-full bg-line" />
      <LinkFileForm projectId={projectId} />
    </div>
  );
}
