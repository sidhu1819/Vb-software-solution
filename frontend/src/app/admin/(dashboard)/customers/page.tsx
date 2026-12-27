import { connection } from "next/server";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { SetupNotice } from "@/components/setup-notice";
import { StatusBadge } from "@/components/status-badge";
import { AddCustomerForm } from "@/components/admin/add-customer-form";
import { describeLoadError, serverApiGet } from "@/lib/backend";
import { formatDateTime, type Customer, type ProjectWithCustomer } from "@/lib/types";

export const instant = false;

export default async function AdminCustomersPage() {
  await connection();
  let customers: Customer[] | null = null;
  let projects: ProjectWithCustomer[] = [];
  let loadError = "";

  try {
    const data = await serverApiGet<{ customers: Customer[]; projects: ProjectWithCustomer[] }>(
      "/api/admin/customers",
    );
    customers = data.customers;
    projects = data.projects;
  } catch (error) {
    loadError = describeLoadError(error);
  }

  const header = (
    <div className="flex flex-col gap-100">
      <h1 className="heading-4 text-brown-deep">Customers</h1>
      <p className="body-6 text-brown-soft">
        Customer logins are created when you accept a lead, or you can create one below without a
        booking. No one can sign up from the website.
      </p>
    </div>
  );

  if (!customers) {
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

      <section className="card flex flex-col gap-300 p-300 md:p-400">
        <h2 className="heading-6 text-brown-deep">Create a customer login</h2>
        <AddCustomerForm />
      </section>

      {customers.length === 0 ? (
        <div className="card p-300">
          <p className="body-6 text-brown-soft">
            No customers yet. Create a login above, or open a lead and accept it.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-200">
          {customers.map((customer) => {
            const customerProjects = projects.filter(
              (project) => project.customer_id === customer.id,
            );
            return (
              <li key={customer.id} className="card flex flex-col gap-200 p-300 md:p-400">
                <div className="flex flex-wrap items-start justify-between gap-200">
                  <div className="flex flex-col gap-50">
                    <span className="title-2 text-brown-deep">{customer.name}</span>
                    <span className="body-6 break-words text-brown-soft">
                      {customer.email}
                      {customer.phone ? ` · ${customer.phone}` : ""}
                      {customer.company ? ` · ${customer.company}` : ""}
                    </span>
                    <span className="caption-5 text-brown-soft">
                      Customer since {formatDateTime(customer.created_at)}
                      {customer.auth_user_id ? "" : " · login not linked"}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-200">
                    <Link
                      href={`/admin/customers/${customer.id}`}
                      className="btn-primary button-sm"
                    >
                      Open customer
                      <Icon name="arrow-right" size={16} weight="bold" />
                    </Link>
                    <Link
                      href={`/admin/messages?customer=${customer.id}`}
                      className="btn-outline button-sm"
                    >
                      Message
                    </Link>
                  </div>
                </div>

                {customerProjects.length > 0 ? (
                  <ul className="flex flex-wrap gap-100 border-t border-line pt-200">
                    {customerProjects.map((project) => (
                      <li key={project.id}>
                        <Link
                          href={`/admin/projects/${project.id}`}
                          className="inline-flex items-center gap-100 rounded-lg border border-line bg-cream px-100 py-75 body-6 text-brown hover:border-ember"
                        >
                          {project.title}
                          <StatusBadge status={project.status} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="caption-5 text-brown-soft">No projects yet.</p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
