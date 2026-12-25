"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/icon";
import { Logo } from "@/components/logo";
import { navLinks } from "@/lib/content";

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const isActive = (href: string) => pathname === href;

  return (
    <header className="fixed inset-x-0 top-200 z-50 flex justify-center px-200">
      <nav
        aria-label="Main"
        className="relative z-50 flex w-full max-w-6xl items-center justify-between gap-300 rounded-full border border-line bg-cream/85 px-200 py-75 backdrop-blur-md md:w-auto md:px-300 md:py-100"
      >
        <Logo />

        <ul className="hidden items-center gap-50 lg:flex">
          {navLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="nav-link button-sm"
                aria-current={isActive(link.href) ? "page" : undefined}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-100 lg:flex">
          <Link href="/login" className="nav-link button-sm">
            Log in
          </Link>
          <Link href="/contact" className="btn-primary button-sm">
            Book a consultation
            <Icon name="arrow-right" size={16} weight="bold" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className="pressable flex h-500 w-500 items-center justify-center rounded-full border border-line bg-white/70 text-brown hover:bg-sand lg:hidden"
        >
          <span className="menu-icon" data-open={open}>
            <span />
            <span />
            <span />
          </span>
        </button>
      </nav>

      <div
        id="mobile-menu"
        aria-hidden={!open}
        inert={!open}
        className={`fixed inset-0 z-40 bg-cream/95 backdrop-blur-xl transition-opacity duration-500 ease-base lg:hidden ${
          open ? "visible opacity-100" : "pointer-events-none invisible opacity-0"
        }`}
      >
        <div className="flex h-dvh flex-col overflow-y-auto px-300 pb-500 pt-900">
          <ul className="mt-500 flex flex-col gap-50">
            {navLinks.map((link, index) => (
              <li
                key={link.href}
                style={{ transitionDelay: open ? `${Math.min(index * 60, 400)}ms` : "0ms" }}
                className={`transition-[transform,opacity] duration-500 ease-base ${
                  open ? "translate-y-0 opacity-100" : "translate-y-300 opacity-0"
                }`}
              >
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className={`flex items-center justify-between rounded-lg px-100 py-100 heading-5 transition-colors duration-300 ease-base ${
                    isActive(link.href)
                      ? "bg-gold text-brown-deep"
                      : "text-brown hover:bg-sand"
                  }`}
                >
                  {link.label}
                  <Icon name="arrow-up-right" size={20} />
                </Link>
              </li>
            ))}
          </ul>

          <div
            style={{ transitionDelay: open ? "300ms" : "0ms" }}
            className={`mt-500 flex flex-col gap-200 transition-[transform,opacity] duration-500 ease-base ${
              open ? "translate-y-0 opacity-100" : "translate-y-300 opacity-0"
            }`}
          >
            <Link href="/contact" onClick={() => setOpen(false)} className="btn-primary button-lg w-full">
              Book a free consultation
              <Icon name="arrow-right" size={20} weight="bold" />
            </Link>
            <Link href="/login" onClick={() => setOpen(false)} className="btn-outline button-lg w-full">
              <Icon name="lock" size={20} weight="bold" />
              Customer log in
            </Link>
            <p className="caption-2 text-center text-brown-soft">
              Free consultation, no obligation.
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
