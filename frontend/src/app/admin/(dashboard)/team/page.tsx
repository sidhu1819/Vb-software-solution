import { connection } from "next/server";
import { AddAdminForm } from "@/components/admin/add-admin-form";
import { SetupNotice } from "@/components/setup-notice";
import { describeLoadError, serverApiGet } from "@/lib/backend";
import { formatDateTime, type AdminUser } from "@/lib/types";

export const instant = false;

type TeamData = {
  admins: AdminUser[];
  primaryEmail: string;
};

export default async function AdminTeamPage() {
  await connection();

  let data: TeamData | null = null;
  let loadError = "";
  try {
    data = await serverApiGet<TeamData>("/api/admin/admins");
  } catch (error) {
    loadError = describeLoadError(error);
  }

  const header = (
    <div className="flex flex-col gap-100">
      <h1 className="heading-4 text-brown-deep">Team</h1>
      <p className="body-6 text-brown-soft">
        Create admin logins for team members. They can sign in at the admin login and use every
        dashboard page.
      </p>
    </div>
  );

  if (!data) {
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

      <div className="grid gap-300 lg:grid-cols-[1fr_1.2fr]">
        <section className="card flex flex-col gap-300 p-300 md:p-400">
          <h2 className="heading-6 text-brown-deep">Add a team login</h2>
          <AddAdminForm />
        </section>

        <section className="flex flex-col gap-200">
          <h2 className="heading-6 text-brown-deep">Admin logins</h2>
          <ul className="flex flex-col gap-150">
            <li className="card flex flex-col gap-50 p-300">
              <div className="flex flex-wrap items-center gap-100">
                <span className="title-2 text-brown-deep">Primary admin</span>
                <span className="rounded-full bg-gold px-100 py-50 caption-4 text-brown-deep">
                  Primary
                </span>
              </div>
              <span className="body-6 break-words text-brown-soft">{data.primaryEmail}</span>
            </li>
            {data.admins.map((admin) => (
              <li key={admin.id} className="card flex flex-col gap-50 p-300">
                <span className="title-2 text-brown-deep">{admin.name}</span>
                <span className="body-6 break-words text-brown-soft">{admin.email}</span>
                <span className="caption-5 text-brown-soft">
                  Added {formatDateTime(admin.created_at)}
                  {admin.created_by ? ` by ${admin.created_by}` : ""}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
