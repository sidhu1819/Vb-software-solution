import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand } from "@/components/cta-band";
import { Icon } from "@/components/icon";
import { Reveal } from "@/components/reveal";
import { pricing, pricingNote, services, site } from "@/lib/content";

export const metadata: Metadata = {
  title: "Services and pricing",
  description:
    "Software, app, and billing system development from VB Software Solutions. Landing pages from ₹5,000, billing systems from ₹10,000, web apps from ₹15,000, and maintenance from ₹1,000 per month.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      <section className="pb-700 pt-900 md:pb-800">
        <div className="shell flex flex-col items-start gap-300">
          <p className="caption-3 uppercase tracking-wider text-brown-soft">Services and pricing</p>
          <h1 className="heading-3 max-w-170 text-brown-deep md:heading-2">
            Software, apps, and billing systems built for your business.
          </h1>
          <p className="body-3 max-w-170 text-brown-soft">
            Pick a ready path or bring a custom idea. Every project starts with a free consultation
            and a clear quote.
          </p>
          <div className="flex flex-col items-start gap-200 pt-100 sm:flex-row sm:items-center">
            <Link href="/contact" className="btn-primary button-md">
              Book a free consultation
              <Icon name="arrow-right" size={18} weight="bold" />
            </Link>
            <Link
              href="#pricing"
              className="button-sm text-brown underline decoration-ember decoration-2 underline-offset-4"
            >
              See starting prices
            </Link>
          </div>
        </div>
      </section>

      <section className="pb-800 md:pb-900">
        <div className="shell grid gap-300 md:grid-cols-2">
          {services.map((service) => (
            <div key={service.slug} id={service.slug} className="scroll-mt-900">
              <Reveal className="card flex h-full flex-col gap-200 p-300 md:p-400">
                <div className="flex items-center justify-between gap-200">
                  <span className="flex h-600 w-600 shrink-0 items-center justify-center rounded-full bg-sand text-brown">
                    <Icon name={service.icon} size={24} />
                  </span>
                  <span className="rounded-full bg-sand px-100 py-50 caption-4 text-brown">
                    {service.price}
                  </span>
                </div>
                <h2 className="heading-6 text-brown-deep">{service.title}</h2>
                <p className="body-5 text-brown">{service.blurb}</p>
                <p className="body-6 text-brown-soft">{service.detail}</p>
                <Link
                  href="/contact"
                  className="mt-auto inline-flex w-fit items-center gap-75 pt-100 button-sm text-brown underline decoration-ember decoration-2 underline-offset-4"
                >
                  Book a consultation for this
                  <Icon name="arrow-up-right" size={16} weight="bold" />
                </Link>
              </Reveal>
            </div>
          ))}
        </div>
      </section>

      <section id="pricing" className="scroll-mt-900 bg-sand py-800 md:py-900">
        <div className="shell">
          <Reveal className="flex flex-col gap-200 md:max-w-170">
            <p className="caption-3 uppercase tracking-wider text-brown-soft">Starting prices</p>
            <h2 className="heading-4 text-brown-deep md:heading-3">
              Simple prices to start your project.
            </h2>
            <p className="body-3 text-brown-soft">{pricingNote}</p>
          </Reveal>

          <Reveal className="mt-700 grid gap-200 sm:grid-cols-2 lg:grid-cols-4">
            {pricing.map((item) => (
              <article key={item.name} className="card flex h-full flex-col gap-200 p-300">
                <h3 className="title-2 text-brown-deep">{item.name}</h3>
                <p className="heading-5 text-brown">{item.price}</p>
                <p className="body-6 text-brown-soft">{item.note}</p>
              </article>
            ))}
          </Reveal>

          <Reveal className="mt-500 flex flex-col items-start gap-200 rounded-2xl border border-ember bg-cream p-300 md:flex-row md:items-center md:justify-between">
            <p className="body-5 text-brown">
              Not sure which one fits? Tell us what your business needs in a free consultation.
            </p>
            <a href={site.phoneHref} className="btn-outline button-sm w-fit shrink-0">
              <Icon name="phone-call" size={16} weight="bold" />
              Call {site.phoneDisplay}
            </a>
          </Reveal>
        </div>
      </section>

      <section className="py-800 md:py-900">
        <div className="shell">
          <Reveal>
            <CtaBand
              title="Have a project in mind?"
              body="Share your idea in a free 30 minute consultation and get a clear plan, timeline, and price."
            />
          </Reveal>
        </div>
      </section>
    </>
  );
}
