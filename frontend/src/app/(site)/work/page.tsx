import type { Metadata } from "next";
import Image from "next/image";
import { CtaBand } from "@/components/cta-band";
import { Icon } from "@/components/icon";
import { Reveal } from "@/components/reveal";
import { clients, site, stats } from "@/lib/content";

export const metadata: Metadata = {
  title: "Our work",
  description:
    "Projects delivered by VB Software Solutions: billing systems and POS for Amaravathi Ice Factory and a restaurant billing system for AR Spicy Darbar.",
  alternates: { canonical: "/work" },
};

export default function WorkPage() {
  return (
    <>
      <section className="pb-700 pt-900 md:pb-800">
        <div className="shell flex flex-col items-start gap-300">
          <p className="caption-3 uppercase tracking-wider text-brown-soft">Our work</p>
          <h1 className="heading-3 max-w-170 text-brown-deep md:heading-2">
            Projects in daily use.
          </h1>
          <p className="body-3 max-w-170 text-brown-soft">
            Billing systems and POS for Amaravathi Ice Factory. A restaurant billing system for AR
            Spicy Darbar. More projects are on the way.
          </p>
        </div>
      </section>

      <section className="pb-700 md:pb-800">
        <div className="shell grid gap-300 sm:grid-cols-3">
          {stats.map((stat) => (
            <Reveal key={stat.label} className="card flex flex-col gap-100 p-300">
              <span className="heading-4 text-brown-deep">{stat.value}</span>
              <span className="caption-1 text-brown-soft">{stat.label}</span>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="pb-800 md:pb-900">
        <div className="shell grid gap-300 lg:grid-cols-2">
          {clients.map((client) => (
            <Reveal key={client.name} className="card flex h-full flex-col gap-300 p-400">
              <div className="flex items-start gap-200">
                <span className="flex h-600 w-600 shrink-0 items-center justify-center rounded-full bg-sand text-brown">
                  <Icon name={client.testimonial ? "receipt" : "restaurant"} size={24} />
                </span>
                <div className="flex flex-col gap-25">
                  <h2 className="heading-6 text-brown-deep">{client.name}</h2>
                  <p className="title-4 text-brown-soft">{client.work}</p>
                </div>
              </div>

              {client.testimonial ? (
                <blockquote className="flex flex-col gap-200 rounded-2xl bg-brown p-300 text-gold">
                  <Icon name="quote" size={32} weight="fill" className="text-ember" />
                  <p className="heading-6 text-cream">“{client.testimonial}”</p>
                  <footer className="caption-2 text-gold/80">{client.name}</footer>
                </blockquote>
              ) : (
                <p className="body-3 text-brown-soft">
                  Our restaurant billing system brings smart ordering, kitchen display, inventory,
                  delivery, and loyalty into one place.
                </p>
              )}
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-sand py-800 md:py-900">
        <div className="shell grid items-center gap-700 lg:grid-cols-12">
          <Reveal className="flex flex-col items-start gap-200 lg:col-span-5">
            <p className="caption-3 uppercase tracking-wider text-brown-soft">
              Product sheet
            </p>
            <h2 className="heading-4 text-brown-deep md:heading-3">
              Restaurant billing, built for busy floors.
            </h2>
            <p className="body-3 text-brown-soft">
              Smart ordering, inventory and analytics, delivery and loyalty, contactless payments,
              kitchen display systems, and customer CRM in one product.
            </p>
            <ul className="mt-100 flex flex-col gap-100">
              {[
                "Mobile and tablet order taking",
                "Real time stock tracking and vendor management",
                "Loyalty programs and digital gift cards",
              ].map((point) => (
                <li key={point} className="flex items-center gap-100 body-5 text-brown">
                  <Icon name="check-circle" size={20} className="shrink-0 text-brown" />
                  {point}
                </li>
              ))}
            </ul>
            <a href={site.phoneHref} className="btn-outline button-sm mt-100 w-fit">
              <Icon name="phone-call" size={16} weight="bold" />
              Ask about the restaurant system
            </a>
          </Reveal>

          <Reveal className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-line bg-white">
              <Image
                src="/brand/restaurant-billing.jpg"
                alt="VB Software Solutions restaurant billing system poster with smart ordering, inventory and analytics, and delivery and loyalty features"
                width={1200}
                height={1200}
                className="h-auto w-full"
              />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="py-800 md:py-900">
        <div className="shell">
          <Reveal>
            <CtaBand
              title="Want results like these in your business?"
              body="Book a free consultation and tell us what your business needs. You get a clear plan, timeline, and price before work starts."
            />
          </Reveal>
        </div>
      </section>
    </>
  );
}
