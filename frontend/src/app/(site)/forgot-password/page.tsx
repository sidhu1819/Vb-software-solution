import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { WakeGate } from "@/components/backend-wake";
import { ForgotPasswordForm } from "@/components/forgot-password-form";

export const instant = false;

export const metadata: Metadata = {
  title: "Forgot password",
  description: "Request a password reset link for your VB Software Solutions login.",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await connection();
  const params = await searchParams;
  const portal = params.portal === "admin" ? "admin" : "customer";
  const loginHref = portal === "admin" ? "/admin/login" : "/login";

  return (
    <section className="pb-800 pt-900 md:pb-900">
      <div className="shell flex flex-col items-center gap-400">
        <div className="flex max-w-170 flex-col items-center gap-200 text-center">
          <p className="caption-3 uppercase tracking-wider text-brown-soft">
            {portal === "admin" ? "Admin login" : "Customer login"}
          </p>
          <h1 className="heading-4 text-brown-deep md:heading-3">Reset your password.</h1>
          <p className="body-3 text-brown-soft">
            Enter your email and we will send a reset link. The link works for 1 hour and can be
            used one time.
          </p>
        </div>

        <div className="card w-full max-w-120 p-300 md:p-400">
          <WakeGate label="Preparing password reset">
            <ForgotPasswordForm portal={portal} loginHref={loginHref} />
          </WakeGate>
        </div>

        <Link
          href={loginHref}
          className="caption-2 text-brown underline decoration-ember decoration-2 underline-offset-4"
        >
          Back to sign in
        </Link>
      </div>
    </section>
  );
}
