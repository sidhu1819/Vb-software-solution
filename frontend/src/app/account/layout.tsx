import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { BackendKeeper } from "@/components/backend-wake";
import { DashboardNav, type DashboardNavItem } from "@/components/dashboard-nav";
import { Logo } from "@/components/logo";
import { LogoutButton } from "@/components/logout-button";
import { serverApiGet } from "@/lib/backend";
import { requireCustomer } from "@/lib/session";

export const instant = false;

export const metadata: Metadata = {
  title: "Your account",
  robots: { index: false, follow: false },
};

const accountNav: DashboardNavItem[] = [
  { href: "/account", label: "Overview" },
  { href: "/account/invoices", label: "Invoices" },
  { href: "/account/messages", label: "Messages" },
  { href: "/account/profile", label: "Profile" },
];

export default async function AccountLayout({ children }: { children: ReactNode }) {
  const session = await requireCustomer();

  let name = session.name;
  try {
    const data = await serverApiGet<{ customer: { name: string } | null }>("/api/account/profile");
    if (data.customer) name = data.customer.name;
  } catch {
    // Keep the name from the session when the backend is not ready.
  }

  return (
    <div className="flex min-h-dvh flex-col bg-cream">
      <BackendKeeper />
      <header className="border-b border-line bg-white">
        <div className="shell flex flex-col gap-200 py-200">
          <div className="flex flex-wrap items-center justify-between gap-200">
            <div className="flex items-center gap-200">
              <Logo />
              <span className="hidden rounded-full bg-sand px-100 py-50 caption-4 text-brown sm:inline">
                Customer
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-200">
              <span className="caption-2 text-brown-soft">{name}</span>
              <Link
                href="/"
                className="caption-2 text-brown underline decoration-ember decoration-2 underline-offset-4"
              >
                Website
              </Link>
              <LogoutButton />
            </div>
          </div>
          <DashboardNav items={accountNav} />
        </div>
      </header>
      <main className="shell flex-1 py-400 md:py-600">{children}</main>
    </div>
  );
}
