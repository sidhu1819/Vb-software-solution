import { connection } from "next/server";
import { PasswordForm, ProfileForm } from "@/components/account/profile-forms";
import { SetupNotice } from "@/components/setup-notice";
import { describeLoadError, serverApiGet } from "@/lib/backend";
import { requireCustomer } from "@/lib/session";
import type { Customer } from "@/lib/types";

export const instant = false;

export default async function AccountProfilePage() {
  await connection();
  await requireCustomer();

  let customer: Customer | null = null;
  let loadError = "";
  try {
    const data = await serverApiGet<{ customer: Customer | null }>("/api/account/profile");
    customer = data.customer;
  } catch (error) {
    loadError = describeLoadError(error);
  }

  return (
    <div className="flex flex-col gap-400">
      <div className="flex flex-col gap-100">
        <h1 className="heading-4 text-brown-deep">Profile and password</h1>
        <p className="body-6 text-brown-soft">
          Keep your contact details up to date and change your login password.
        </p>
      </div>

      {loadError ? (
        <SetupNotice message={loadError} />
      ) : !customer ? (
        <div className="card p-300">
          <p className="body-6 text-brown-soft">
            We could not find your customer record. Contact us for help.
          </p>
        </div>
      ) : (
        <>
          <section className="card flex flex-col gap-300 p-300 md:p-400">
            <h2 className="heading-6 text-brown-deep">Your details</h2>
            <ProfileForm
              name={customer.name}
              phone={customer.phone ?? ""}
              company={customer.company ?? ""}
              email={customer.email}
            />
          </section>

          <section className="card flex flex-col gap-300 p-300 md:p-400">
            <h2 className="heading-6 text-brown-deep">Change password</h2>
            <PasswordForm />
          </section>
        </>
      )}
    </div>
  );
}
