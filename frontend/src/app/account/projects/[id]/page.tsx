import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Icon } from "@/components/icon";
import { SetupNotice } from "@/components/setup-notice";
import { StatusBadge } from "@/components/status-badge";
import { describeLoadError, isNotFoundError, serverApiGet } from "@/lib/backend";
import { requireCustomer } from "@/lib/session";
import { isUuid } from "@/lib/http";
import {
  formatBytes,
  formatDateTime,
  formatDay,
  type Project,
  type ProjectFile,
  type ProjectUpdate,
} from "@/lib/types";

export const instant = false;

export default async function AccountProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  await requireCustomer();
  const { id } = await params;
  if (!isUuid(id)) notFound();

  let project: Project | null = null;
  let updates: ProjectUpdate[] = [];
  let files: ProjectFile[] = [];
  let loadError = "";

  try {
    const data = await serverApiGet<{
      project: Project;
      updates: ProjectUpdate[];
      files: ProjectFile[];
    }>(`/api/account/projects/${id}`);
    project = data.project;
    updates = data.updates;
    files = data.files;
  } catch (error) {
    if (isNotFoundError(error)) notFound();
    loadError = describeLoadError(error);
  }

  const backLink = (
    <Link
      href="/account"
      className="inline-flex w-fit items-center gap-75 caption-1 text-brown-soft hover:text-brown"
    >
      <Icon name="arrow-right" size={14} className="rotate-180" />
      All projects
    </Link>
  );

  if (loadError) {
    return (
      <div className="flex flex-col gap-400">
        {backLink}
        <SetupNotice message={loadError} />
      </div>
    );
  }

  if (!project) notFound();

  return (
    <div className="flex flex-col gap-400">
      <div className="flex flex-col gap-200">
        {backLink}
        <div className="flex flex-wrap items-start justify-between gap-200">
          <div className="flex flex-col gap-100">
            <h1 className="heading-4 text-brown-deep">{project.title}</h1>
            <p className="body-6 text-brown-soft">{project.service || "Project"}</p>
          </div>
          <StatusBadge status={project.status} />
        </div>
      </div>

      <section className="card flex flex-col gap-300 p-300 md:p-400">
        <h2 className="heading-6 text-brown-deep">Project status</h2>
        {project.summary ? (
          <p className="body-3 whitespace-pre-line break-words text-brown">{project.summary}</p>
        ) : (
          <p className="body-6 text-brown-soft">No summary added yet.</p>
        )}
        <dl className="grid gap-200 border-t border-line pt-300 sm:grid-cols-3">
          <div className="flex flex-col gap-50">
            <dt className="caption-3 uppercase tracking-wider text-brown-soft">Started</dt>
            <dd className="body-6 text-brown-deep">{formatDateTime(project.created_at)}</dd>
          </div>
          <div className="flex flex-col gap-50">
            <dt className="caption-3 uppercase tracking-wider text-brown-soft">Last updated</dt>
            <dd className="body-6 text-brown-deep">{formatDateTime(project.updated_at)}</dd>
          </div>
          <div className="flex flex-col gap-50">
            <dt className="caption-3 uppercase tracking-wider text-brown-soft">Target date</dt>
            <dd className="body-6 text-brown-deep">
              {project.due_on ? formatDay(project.due_on) : "To be confirmed"}
            </dd>
          </div>
        </dl>
      </section>

      <div className="grid gap-300 lg:grid-cols-2">
        <section className="card flex flex-col gap-200 p-300 md:p-400">
          <h2 className="heading-6 text-brown-deep">Updates ({updates.length})</h2>
          {updates.length === 0 ? (
            <p className="body-6 text-brown-soft">No updates yet. New updates appear here.</p>
          ) : (
            <ul className="flex flex-col gap-200">
              {updates.map((update) => (
                <li
                  key={update.id}
                  className="flex flex-col gap-100 rounded-lg border border-line bg-cream p-200"
                >
                  <span className="title-3 break-words text-brown-deep">{update.title}</span>
                  <p className="body-6 whitespace-pre-line break-words text-brown">{update.body}</p>
                  <span className="caption-5 text-brown-soft">
                    {formatDateTime(update.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card flex flex-col gap-200 p-300 md:p-400">
          <h2 className="heading-6 text-brown-deep">Files ({files.length})</h2>
          {files.length === 0 ? (
            <p className="body-6 text-brown-soft">No files shared yet. Files and links appear here.</p>
          ) : (
            <ul className="flex flex-col gap-200">
              {files.map((file) => (
                <li
                  key={file.id}
                  className="flex flex-wrap items-center justify-between gap-200 rounded-lg border border-line bg-cream p-200"
                >
                  <span className="flex flex-col gap-25">
                    <span className="title-3 break-words text-brown-deep">{file.name}</span>
                    <span className="caption-5 text-brown-soft">
                      {file.external_url ? "Link" : "File"}
                      {file.size_bytes ? ` · ${formatBytes(file.size_bytes)}` : ""} ·{" "}
                      {formatDateTime(file.created_at)}
                    </span>
                  </span>
                  <a
                    href={`/api/files/${file.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-outline button-sm"
                  >
                    {file.external_url ? "Open link" : "Download"}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
