import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { WakeGate } from "@/components/backend-wake";
import { LoginForm } from "@/components/login-form";
import { Logo } from "@/components/logo";
import { getSession } from "@/lib/session";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin login",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  await connection();
  const session = await getSession();
  if (session?.role === "admin") redirect("/admin");

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-400 bg-sand px-200 py-800">
      <Logo />

      <div className="card w-full max-w-120 p-300 md:p-400">
        <div className="mb-300 flex flex-col gap-100">
          <p className="caption-3 uppercase tracking-wider text-brown-soft">Admin</p>
          <h1 className="heading-5 text-brown-deep">Sign in to the dashboard.</h1>
        </div>
        <WakeGate label="Preparing secure admin sign in">
          <LoginForm portal="admin" />
        </WakeGate>
      </div>

      <p className="caption-2 max-w-170 text-center text-brown-soft">
        Use your admin email and password. Forgot your password? Use the link on this form to get a
        reset link by email. If you have not created the first admin user yet, add it in Supabase,
        Authentication, Users, and turn off public sign ups.
      </p>

      <Link
        href="/"
        className="caption-2 text-brown underline decoration-ember decoration-2 underline-offset-4"
      >
        Back to the website
      </Link>
    </main>
  );
}
