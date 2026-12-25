import { connection } from "next/server";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { SetupNotice } from "@/components/setup-notice";
import { StatusBadge } from "@/components/status-badge";
import { describeLoadError, serverApiGet } from "@/lib/backend";
import { formatDay, formatDateTime, type ProjectWithCustomer } from "@/lib/types";

export const instant = false;

export default async function AdminProjectsPage() {
  await connection();
  let projects: ProjectWithCustomer[] | null = null;
  let loadError = "";
  try {
    const data = await serverApiGet<{ projects: ProjectWithCustomer[] }>("/api/admin/projects");
    projects = data.projects;
  } catch (error) {
    loadError = describeLoadError(error);
  }

  const header = (
    <div className="flex flex-col gap-100">
      <h1 className="heading-4 text-brown-deep">Projects</h1>
      <p className="body-6 text-brown-soft">
        Accepted work. Open a project to change its status, add updates and files, and link sales.
      </p>
    </div>
  );

  if (!projects) {
    return (
      <div className="flex flex-col gap-400">
        {header}
        <SetupNotice message={loadError} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-400">
      {header}

      {projects.length === 0 ? (
        <div className="card p-300">
          <p className="body-6 text-brown-soft">
            No projects yet. Accept a lead from the Leads page to create the first project.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-200">
          {projects.map((project) => (
            <li key={project.id}>
              <Link
                href={`/admin/projects/${project.id}`}
                className="card flex flex-col gap-200 p-300 hover:border-ember md:p-400"
              >
                <div className="flex flex-wrap items-start justify-between gap-200">
                  <div className="flex flex-col gap-50">
                    <span className="title-2 text-brown-deep">{project.title}</span>
                    <span className="body-6 break-words text-brown-soft">
                      {project.customer?.name}
                      {project.customer?.company ? ` · ${project.customer.company}` : ""}
                      {project.customer?.email ? ` · ${project.customer.email}` : ""}
                    </span>
                  </div>
                  <StatusBadge status={project.status} />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-200">
                  <span className="caption-5 text-brown-soft">
                    Created {formatDateTime(project.created_at)}
                    {project.due_on ? ` · target ${formatDay(project.due_on)}` : ""}
                    {" · "}updated {formatDateTime(project.updated_at)}
                  </span>
                  <span className="inline-flex items-center gap-75 button-sm text-brown">
                    Open project
                    <Icon name="arrow-right" size={16} weight="bold" />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
