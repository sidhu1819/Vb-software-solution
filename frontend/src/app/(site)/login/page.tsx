import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { WakeGate } from "@/components/backend-wake";
import { LoginForm } from "@/components/login-form";
import { getSession } from "@/lib/session";

export const instant = false;

export const metadata: Metadata = {
  title: "Customer login",
  description:
    "Sign in to track your project status, updates, files, invoices, and messages from VB Software Solutions.",
  robots: { index: false, follow: false },
};

export default async function LoginPage() {
  await connection();
  const session = await getSession();
  if (session?.role === "admin") redirect("/admin");
  if (session?.role === "customer") redirect("/account");

  return (
    <section className="pb-800 pt-900 md:pb-900">
      <div className="shell flex flex-col items-center gap-400">
        <div className="flex max-w-170 flex-col items-center gap-200 text-center">
          <p className="caption-3 uppercase tracking-wider text-brown-soft">Customer login</p>
          <h1 className="heading-4 text-brown-deep md:heading-3">Track your project.</h1>
          <p className="body-3 text-brown-soft">
            Sign in with the login details we emailed you after accepting your project. See status,
            updates, files, invoices, and messages in one place.
          </p>
        </div>

        <div className="card w-full max-w-120 p-300 md:p-400">
          <WakeGate label="Preparing secure customer sign in">
            <LoginForm portal="customer" />
          </WakeGate>
        </div>

        <p className="caption-2 max-w-170 text-center text-brown-soft">
          No login yet?{" "}
          <Link
            href="/contact"
            className="underline decoration-ember decoration-2 underline-offset-4"
          >
            Book a free consultation
          </Link>{" "}
          and we will review your request. We create customer logins only after we accept a
          project.
        </p>
      </div>
    </section>
  );
}
