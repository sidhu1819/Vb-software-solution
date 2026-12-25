import { connection } from "next/server";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { SetupNotice } from "@/components/setup-notice";
import { StatusBadge } from "@/components/status-badge";
import { describeLoadError, serverApiGet } from "@/lib/backend";
import { requireCustomer } from "@/lib/session";
import { formatDateTime, formatDay, type Project } from "@/lib/types";

export const instant = false;

export default async function AccountPage() {
  await connection();
  await requireCustomer();

  let projects: Project[] | null = null;
  let loadError = "";
  try {
    const data = await serverApiGet<{ projects: Project[] }>("/api/account/projects");
    projects = data.projects;
  } catch (error) {
    loadError = describeLoadError(error);
  }

  return (
    <div className="flex flex-col gap-400">
      <div className="flex flex-col gap-100">
        <h1 className="heading-4 text-brown-deep">Your projects</h1>
        <p className="body-6 text-brown-soft">
          Track progress, updates, and files for each project.
        </p>
      </div>

      {!projects ? (
        <SetupNotice message={loadError} />
      ) : projects.length === 0 ? (
        <div className="card flex flex-col items-start gap-200 p-300 md:p-400">
          <span className="flex h-600 w-600 items-center justify-center rounded-full bg-sand text-brown">
            <Icon name="file" size={24} />
          </span>
          <h2 className="heading-6 text-brown-deep">No projects yet.</h2>
          <p className="body-6 max-w-170 text-brown-soft">
            Once we accept your request and set up your project, it appears here with status,
            updates, and files. Have a question? Send us a message.
          </p>
          <Link href="/account/messages" className="btn-primary button-sm">
            Message us
            <Icon name="arrow-right" size={16} weight="bold" />
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-200">
          {projects.map((project) => (
            <li key={project.id}>
              <Link
                href={`/account/projects/${project.id}`}
                className="card flex flex-col gap-200 p-300 hover:border-ember md:p-400"
              >
                <div className="flex flex-wrap items-start justify-between gap-200">
                  <div className="flex flex-col gap-50">
                    <span className="title-2 text-brown-deep">{project.title}</span>
                    <span className="body-6 text-brown-soft">
                      {project.service || "Project"}
                      {project.due_on ? ` · target ${formatDay(project.due_on)}` : ""}
                    </span>
                  </div>
                  <StatusBadge status={project.status} />
                </div>
                {project.summary ? (
                  <p className="body-6 whitespace-pre-line break-words text-brown">
                    {project.summary}
                  </p>
                ) : null}
                <span className="flex flex-wrap items-center justify-between gap-200 border-t border-line pt-200">
                  <span className="caption-5 text-brown-soft">
                    Updated {formatDateTime(project.updated_at)}
                  </span>
                  <span className="inline-flex items-center gap-75 button-sm text-brown">
                    Open project
                    <Icon name="arrow-right" size={16} weight="bold" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
