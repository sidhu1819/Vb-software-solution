import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionButton } from "@/components/action-button";
import {
  ProjectDetailsForm,
  ProjectFileForms,
  ProjectUpdateForm,
} from "@/components/admin/project-forms";
import { Icon } from "@/components/icon";
import { SetupNotice } from "@/components/setup-notice";
import { StatusBadge } from "@/components/status-badge";
import { describeLoadError, isNotFoundError, serverApiGet } from "@/lib/backend";
import { isUuid } from "@/lib/http";
import {
  formatBytes,
  formatDateTime,
  formatDay,
  formatINR,
  type Invoice,
  type ProjectFile,
  type ProjectUpdate,
  type ProjectWithCustomer,
} from "@/lib/types";

export const instant = false;

export default async function AdminProjectPage({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  if (!isUuid(id)) notFound();

  let project: ProjectWithCustomer | null = null;
  let updates: ProjectUpdate[] = [];
  let files: ProjectFile[] = [];
  let invoices: Invoice[] = [];
  let loadError = "";

  try {
    const data = await serverApiGet<{
      project: ProjectWithCustomer;
      updates: ProjectUpdate[];
      files: ProjectFile[];
      invoices: Invoice[];
    }>(`/api/admin/projects/${id}`);
    project = data.project;
    updates = data.updates;
    files = data.files;
    invoices = data.invoices;
  } catch (error) {
    if (isNotFoundError(error)) notFound();
    loadError = describeLoadError(error);
  }

  const backLink = (
    <Link
      href="/admin/projects"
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

  const billed = invoices
    .filter((invoice) => invoice.status !== "cancelled")
    .reduce((sum, invoice) => sum + Number(invoice.amount), 0);

  return (
    <div className="flex flex-col gap-400">
      <div className="flex flex-col gap-200">
        {backLink}
        <div className="flex flex-wrap items-start justify-between gap-200">
          <div className="flex flex-col gap-100">
            <h1 className="heading-4 text-brown-deep">{project.title}</h1>
            <p className="body-6 break-words text-brown-soft">
              {project.customer?.name}
              {project.customer?.company ? ` · ${project.customer.company}` : ""}
              {project.customer?.email ? ` · ${project.customer.email}` : ""}
            </p>
            <p className="caption-5 text-brown-soft">
              Created {formatDateTime(project.created_at)} · Updated {formatDateTime(project.updated_at)}
              {project.due_on ? ` · Target ${formatDay(project.due_on)}` : ""}
            </p>
          </div>
          <StatusBadge status={project.status} />
        </div>
      </div>

      <section className="card flex flex-col gap-300 p-300 md:p-400">
        <h2 className="heading-6 text-brown-deep">Project details</h2>
        <ProjectDetailsForm
          projectId={project.id}
          title={project.title}
          status={project.status}
          dueOn={project.due_on ?? ""}
          summary={project.summary ?? ""}
        />
      </section>

      <div className="grid gap-300 lg:grid-cols-2">
        <section className="card flex flex-col gap-300 p-300 md:p-400">
          <h2 className="heading-6 text-brown-deep">Updates</h2>
          <ProjectUpdateForm projectId={project.id} />
          <div className="flex flex-col gap-200 border-t border-line pt-300">
            <h3 className="title-3 text-brown-deep">Published updates ({updates.length})</h3>
            {updates.length === 0 ? (
              <p className="body-6 text-brown-soft">
                No updates yet. Add one above and the customer sees it in their login.
              </p>
            ) : (
              <ul className="flex flex-col gap-200">
                {updates.map((update) => (
                  <li
                    key={update.id}
                    className="flex flex-col gap-100 rounded-lg border border-line bg-cream p-200"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-200">
                      <span className="title-3 break-words text-brown-deep">{update.title}</span>
                      <ActionButton
                        url={`/api/admin/updates/${update.id}`}
                        method="DELETE"
                        label="Delete"
                        busyLabel="Deleting..."
                        confirm="Delete this update? The customer will not see it again."
                      />
                    </div>
                    <p className="body-6 whitespace-pre-line break-words text-brown">
                      {update.body}
                    </p>
                    <span className="caption-5 text-brown-soft">
                      {formatDateTime(update.created_at)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="card flex flex-col gap-300 p-300 md:p-400">
          <h2 className="heading-6 text-brown-deep">Files and links</h2>
          <ProjectFileForms projectId={project.id} />
          <div className="flex flex-col gap-200 border-t border-line pt-300">
            <h3 className="title-3 text-brown-deep">Shared files ({files.length})</h3>
            {files.length === 0 ? (
              <p className="body-6 text-brown-soft">
                No files yet. Upload a file or add a link above.
              </p>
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
                        {file.external_url ? "External link" : "Uploaded file"}
                        {file.size_bytes ? ` · ${formatBytes(file.size_bytes)}` : ""} ·{" "}
                        {formatDateTime(file.created_at)}
                      </span>
                    </span>
                    <span className="flex flex-wrap items-center gap-100">
                      <a
                        href={`/api/files/${file.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-outline button-sm"
                      >
                        {file.external_url ? "Open link" : "Download"}
                      </a>
                      <ActionButton
                        url={`/api/admin/files/${file.id}`}
                        method="DELETE"
                        label="Delete"
                        busyLabel="Deleting..."
                        confirm="Delete this file? The customer will not be able to open it again."
                      />
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      <div className="grid gap-300 lg:grid-cols-2">
        <section className="card flex flex-col items-start gap-200 p-300 md:p-400">
          <h2 className="heading-6 text-brown-deep">Customer</h2>
          <p className="title-3 text-brown-deep">{project.customer?.name}</p>
          <p className="body-6 break-words text-brown-soft">
            {project.customer?.email}
            {project.customer?.company ? ` · ${project.customer.company}` : ""}
          </p>
          <div className="flex flex-wrap items-center gap-200 pt-100">
            <Link
              href={`/admin/customers/${project.customer_id}`}
              className="btn-outline button-sm"
            >
              Open customer
            </Link>
            <Link
              href={`/admin/messages?customer=${project.customer_id}`}
              className="btn-primary button-sm"
            >
              Message customer
              <Icon name="arrow-right" size={16} weight="bold" />
            </Link>
          </div>
        </section>

        <section className="card flex flex-col gap-200 p-300 md:p-400">
          <div className="flex flex-wrap items-center justify-between gap-200">
            <h2 className="heading-6 text-brown-deep">Invoices</h2>
            <Link
              href="/admin/sales"
              className="caption-1 text-brown underline decoration-ember decoration-2 underline-offset-4"
            >
              Manage sales
            </Link>
          </div>
          <p className="body-6 text-brown-soft">
            {invoices.length === 0
              ? "No invoices are linked to this project yet. Add one from the Sales page and pick this project."
              : `Billed total: ${formatINR(billed)} across ${invoices.length} ${invoices.length === 1 ? "record" : "records"}.`}
          </p>
          {invoices.length > 0 ? (
            <ul className="flex flex-col gap-200">
              {invoices.map((invoice) => (
                <li
                  key={invoice.id}
                  className="flex flex-wrap items-center justify-between gap-200 rounded-lg border border-line bg-cream p-200"
                >
                  <span className="flex flex-col gap-25">
                    <span className="title-3 text-brown-deep">
                      {invoice.invoice_number} · {formatINR(invoice.amount)}
                    </span>
                    <span className="body-6 text-brown-soft">
                      {invoice.description} · {formatDay(invoice.issued_on)}
                    </span>
                  </span>
                  <StatusBadge status={invoice.status} />
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      </div>
    </div>
  );
}
