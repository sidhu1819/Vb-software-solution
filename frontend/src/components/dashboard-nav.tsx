"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type DashboardNavItem = { href: string; label: string };

export function DashboardNav({ items }: { items: DashboardNavItem[] }) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/admin" || href === "/account") return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <nav aria-label="Dashboard" className="flex items-center gap-50 overflow-x-auto pb-25">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={isActive(item.href) ? "page" : undefined}
          className={`shrink-0 rounded-full px-200 py-100 button-sm transition-colors duration-300 ease-base ${
            isActive(item.href)
              ? "bg-brown text-gold"
              : "text-brown hover:bg-sand"
          }`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
