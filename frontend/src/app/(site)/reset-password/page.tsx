import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { WakeGate } from "@/components/backend-wake";
import { ResetPasswordForm } from "@/components/reset-password-form";

export const instant = false;

export const metadata: Metadata = {
  title: "Set a new password",
  description: "Set a new password for your VB Software Solutions login.",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await connection();
  const params = await searchParams;
  const token = typeof params.token === "string" ? params.token : "";

  return (
    <section className="pb-800 pt-900 md:pb-900">
      <div className="shell flex flex-col items-center gap-400">
        <div className="flex max-w-170 flex-col items-center gap-200 text-center">
          <p className="caption-3 uppercase tracking-wider text-brown-soft">Password reset</p>
          <h1 className="heading-4 text-brown-deep md:heading-3">Set a new password.</h1>
          <p className="body-3 text-brown-soft">
            Choose a new password for your login. Then sign in with the new password.
          </p>
        </div>

        <div className="card w-full max-w-120 p-300 md:p-400">
          <WakeGate label="Preparing secure password reset">
            <ResetPasswordForm token={token} />
          </WakeGate>
        </div>

        <Link
          href="/forgot-password"
          className="caption-2 text-brown underline decoration-ember decoration-2 underline-offset-4"
        >
          Request a new link
        </Link>
      </div>
    </section>
  );
}
