import Link from "next/link";
import { Icon } from "@/components/icon";
import { Logo } from "@/components/logo";
import { navLinks, services, site } from "@/lib/content";

export function SiteFooter() {
  // Static build year. Update this value when the year changes.
  const year = 2026;

  return (
    <footer className="mt-auto bg-brown-deep text-gold">
      <div className="shell py-800">
        <div className="grid gap-700 md:grid-cols-12">
          <div className="flex flex-col items-start gap-200 md:col-span-3">
            <Logo onDark />
            <p className="body-6 max-w-80 text-gold/80">
              Software, apps, and billing systems for growing businesses. Based in Andhra Pradesh,
              serving clients across India.
            </p>
          </div>

          <div className="flex flex-col gap-100 md:col-span-2">
            <h2 className="caption-3 uppercase tracking-wider text-ember">Explore</h2>
            <ul className="mt-100 flex flex-col gap-100">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="footer-link body-6 text-gold/85">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-100 md:col-span-3">
            <h2 className="caption-3 uppercase tracking-wider text-ember">Services</h2>
            <ul className="mt-100 flex flex-col gap-100">
              {services.map((service) => (
                <li key={service.slug}>
                  <Link
                    href={`/services#${service.slug}`}
                    className="footer-link body-6 text-gold/85"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-100 md:col-span-4">
            <h2 className="caption-3 uppercase tracking-wider text-ember">Contact</h2>
            <ul className="mt-100 flex flex-col gap-200">
              <li>
                <a
                  href={site.phoneHref}
                  className="footer-link inline-flex items-center gap-100 body-6 text-gold/85"
                >
                  <Icon name="phone-call" size={16} className="shrink-0 text-ember" />
                  {site.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${site.email}`}
                  className="footer-link inline-flex items-start gap-100 body-6 break-words text-gold/85"
                >
                  <Icon name="mail" size={16} className="mt-25 shrink-0 text-ember" />
                  {site.email}
                </a>
              </li>
              <li className="flex items-start gap-100 body-6 text-gold/85">
                <Icon name="pin" size={16} className="mt-25 shrink-0 text-ember" />
                <span>
                  {site.locations}
                  <br />
                  {site.serviceArea}
                </span>
              </li>
              <li className="flex items-start gap-100 body-6 text-gold/85">
                <Icon name="clock" size={16} className="mt-25 shrink-0 text-ember" />
                <span>{site.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-800 flex flex-col gap-200 border-t border-gold/20 pt-300 md:flex-row md:items-center md:justify-between">
          <p className="caption-5 text-gold/70">
            © {year} VB Software Solutions. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-300">
            <Link href="/login" className="footer-link caption-2 text-gold/80">
              Log in
            </Link>
            <Link href="/privacy" className="footer-link caption-2 text-gold/80">
              Privacy policy
            </Link>
            <Link href="/terms" className="footer-link caption-2 text-gold/80">
              Terms of service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
