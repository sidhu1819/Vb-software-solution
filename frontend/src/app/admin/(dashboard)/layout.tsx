import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BackendKeeper } from "@/components/backend-wake";
import { DashboardNav, type DashboardNavItem } from "@/components/dashboard-nav";
import { Logo } from "@/components/logo";
import { LogoutButton } from "@/components/logout-button";
import { requireAdmin } from "@/lib/session";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin dashboard",
  robots: { index: false, follow: false },
};

const adminNav: DashboardNavItem[] = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/leads", label: "Leads" },
  { href: "/admin/appointments", label: "Appointments" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/sales", label: "Sales" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/team", label: "Team" },
];

export default async function AdminDashboardLayout({ children }: { children: ReactNode }) {
  const session = await requireAdmin();

  return (
    <div className="flex min-h-dvh flex-col bg-cream">
      <BackendKeeper />
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur-md">
        <div className="shell flex flex-col gap-200 py-200">
          <div className="flex flex-wrap items-center justify-between gap-200">
            <div className="flex items-center gap-200">
              <Logo />
              <span className="rounded-full bg-gold px-100 py-50 caption-4 text-brown-deep">
                Admin
              </span>
            </div>
            <div className="flex items-center gap-200">
              <span className="hidden caption-2 text-brown-soft sm:inline">{session.email}</span>
              <LogoutButton />
            </div>
          </div>
          <DashboardNav items={adminNav} />
        </div>
      </header>
      <main className="shell flex-1 py-400 md:py-600">{children}</main>
    </div>
  );
}
