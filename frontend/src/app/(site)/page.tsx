import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CtaBand } from "@/components/cta-band";
import { FaqList } from "@/components/faq-list";
import { Icon } from "@/components/icon";
import { PixelCluster } from "@/components/pixel-cluster";
import { Reveal } from "@/components/reveal";
import { TaglineReveal } from "@/components/tagline-reveal";
import {
  benefits,
  clients,
  faqs,
  maintenanceNote,
  services,
  site,
  stats,
  steps,
} from "@/lib/content";
import { JsonLd, businessJsonLd, faqJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const highlightServices = [
  { icon: "receipt", label: "Billing systems and POS" },
  { icon: "code", label: "Custom software and web apps" },
  { icon: "phone", label: "Mobile apps for iOS and Android" },
] as const;

const showcasePoints = [
  "Modern, responsive storefronts",
  "Admin dashboard for products and orders",
  "Scalable setup for growing catalogs",
];

export default function HomePage() {
  const quoteClient = clients[0];

  return (
    <>
      <JsonLd data={businessJsonLd} />
      <JsonLd data={faqJsonLd(faqs)} />

      {/* Hero */}
      <section className="relative overflow-hidden pb-700 pt-900 md:pb-900">
        <div className="shell relative grid items-center gap-700 lg:grid-cols-12 lg:gap-500">
          <div className="flex flex-col items-start gap-300 lg:col-span-7">
            <p className="inline-flex w-fit max-w-full items-center gap-75 rounded-full border border-line bg-sand px-100 py-50 caption-1 text-brown">
              <Icon name="pin" size={16} className="shrink-0 text-brown" />
              <span className="text-left">
                Based in Andhra Pradesh, serving clients across India
              </span>
            </p>

            <h1 className="heading-3 hero-gradient max-w-170 sm:heading-2 lg:heading-1">
              Software that runs your business,
              <br className="hidden md:inline" /> built for how you work.
            </h1>

            <p className="body-3 max-w-170 text-brown-soft md:body-2">
              VB Software Solutions builds billing systems, custom software, and mobile apps for
              growing businesses across India. Book a free consultation and get a clear plan for
              your project.
            </p>

            <div className="flex flex-col items-start gap-200 pt-100 sm:flex-row sm:items-center">
              <Link href="/contact" className="btn-primary button-md">
                Book a free consultation
                <Icon name="arrow-right" size={18} weight="bold" />
              </Link>
              <p className="caption-2 text-brown-soft">{site.riskLine}</p>
            </div>

            <div className="flex items-center gap-100 pt-100">
              <span className="flex h-500 w-500 shrink-0 items-center justify-center rounded-full bg-gold text-brown-deep">
                <Icon name="check" size={16} weight="bold" />
              </span>
              <p className="caption-1 max-w-170 text-brown">
                2+ projects delivered. Trusted by Amaravathi Ice Factory and AR Spicy Darbar.
              </p>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-120 lg:col-span-5">
            <div
              aria-hidden="true"
              className="absolute -right-200 -top-200 h-500 w-500 rounded-full bg-gold/70"
            />
            <PixelCluster tone="ember" className="-bottom-300 -left-200 hidden sm:grid" />

            <div className="relative flex flex-col gap-300 rounded-3xl bg-brown p-400 text-gold">
              <div className="flex items-center gap-200">
                <span className="relative block h-800 w-800 shrink-0 overflow-hidden rounded-full border-2 border-gold/40">
                  <Image
                    src="/brand/logo.png"
                    alt="VB Software Solutions logo"
                    width={64}
                    height={64}
                    className="h-full w-full object-cover"
                    priority
                  />
                </span>
                <div className="flex flex-col gap-25">
                  <p className="title-2 text-cream">VB Software Solutions</p>
                  <p className="caption-4 text-gold/80">Innovate. Develop. Deliver.</p>
                </div>
              </div>

              <p className="heading-6 text-gold">Smart solutions for your business growth.</p>

              <ul className="flex flex-col gap-100">
                {highlightServices.map((item) => (
                  <li
                    key={item.label}
                    className="flex items-center gap-100 rounded-lg bg-brown-deep px-200 py-100"
                  >
                    <span className="flex h-500 w-500 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold">
                      <Icon name={item.icon} size={20} />
                    </span>
                    <span className="body-5 text-cream">{item.label}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="absolute -bottom-300 -right-100 hidden items-center gap-100 rounded-2xl border border-line bg-cream px-200 py-100 shadow-sm sm:flex">
              <span className="flex h-600 w-600 shrink-0 items-center justify-center rounded-full bg-gold text-brown-deep">
                <Icon name="trend-up" size={24} weight="bold" />
              </span>
              <span className="flex flex-col">
                <span className="body-4 text-brown-deep">2+</span>
                <span className="caption-4 text-brown-soft">projects delivered</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="scroll-mt-900 bg-sand py-800 md:py-900">
        <div className="shell">
          <Reveal className="flex flex-col gap-200 md:max-w-170">
            <p className="caption-3 uppercase tracking-wider text-brown-soft">What we build</p>
            <h2 className="heading-4 text-brown-deep md:heading-3">
              Software and apps for the way your business runs.
            </h2>
            <p className="body-3 text-brown-soft">
              From a single billing counter to a full custom platform, we pick the simplest tool
              that solves the job.
            </p>
          </Reveal>

          <Reveal className="mt-700 grid gap-200 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service) => (
              <article key={service.slug} className="card card-lift flex flex-col gap-200 p-300">
                <div className="flex items-center justify-between gap-200">
                  <span className="flex h-600 w-600 shrink-0 items-center justify-center rounded-full bg-sand text-brown">
                    <Icon name={service.icon} size={24} />
                  </span>
                  <span className="rounded-full bg-sand px-100 py-50 caption-4 text-brown">
                    {service.price}
                  </span>
                </div>
                <h3 className="title-2 text-brown-deep">{service.title}</h3>
                <p className="body-6 text-brown-soft">{service.blurb}</p>
              </article>
            ))}
          </Reveal>

          <Reveal className="mt-500 flex flex-col items-start gap-300 rounded-2xl border border-ember bg-cream p-300 md:flex-row md:items-center md:justify-between">
            <p className="body-5 text-brown">
              Need ongoing support after launch? {maintenanceNote}
            </p>
            <Link href="/services" className="btn-outline button-sm w-fit shrink-0">
              See all services and prices
              <Icon name="arrow-right" size={16} weight="bold" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Tagline reveal */}
      <section className="py-800 md:py-900">
        <div className="shell">
          <div className="flex flex-col gap-300">
            <p className="caption-3 uppercase tracking-wider text-brown-soft">Our promise</p>
            <TaglineReveal
              lines={[
                "We do not just write code.",
                "We build the systems your business runs on every day.",
              ]}
              className="heading-4 max-w-170 text-brown-deep md:heading-2"
            />
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="pb-800 md:pb-900">
        <div className="shell grid gap-700 lg:grid-cols-12">
          <Reveal className="flex flex-col items-start gap-200 lg:col-span-5">
            <p className="caption-3 uppercase tracking-wider text-brown-soft">
              Why VB Software Solutions
            </p>
            <h2 className="heading-4 text-brown-deep md:heading-3">
              Built around your business, not the other way around.
            </h2>
            <p className="body-3 text-brown-soft">
              You know your daily work best. We listen first, then build the software that fits it.
            </p>
            <Link href="/about" className="btn-outline button-sm mt-100 w-fit">
              More about us
              <Icon name="arrow-right" size={16} weight="bold" />
            </Link>
          </Reveal>

          <div className="grid gap-200 sm:grid-cols-2 lg:col-span-7">
            {benefits.map((benefit) => (
              <Reveal
                key={benefit.title}
                className="flex h-full flex-col gap-200 rounded-2xl border border-line bg-white p-300"
              >
                <span className="flex h-600 w-600 shrink-0 items-center justify-center rounded-full bg-sand text-brown">
                  <Icon name={benefit.icon} size={24} />
                </span>
                <h3 className="title-2 text-brown-deep">{benefit.title}</h3>
                <p className="body-6 text-brown-soft">{benefit.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-sand py-800 md:py-900">
        <div className="shell">
          <Reveal className="flex flex-col gap-200 md:max-w-170">
            <p className="caption-3 uppercase tracking-wider text-brown-soft">How it works</p>
            <h2 className="heading-4 text-brown-deep md:heading-3">
              From first call to running software in three steps.
            </h2>
            <p className="body-3 text-brown-soft">
              Every project starts with a free consultation and a clear quote, so you know the
              plan before any work begins.
            </p>
          </Reveal>

          <div className="mt-700 grid gap-300 md:grid-cols-3">
            {steps.map((step) => (
              <Reveal
                key={step.number}
                className="flex h-full flex-col gap-200 rounded-2xl border border-line bg-cream p-300"
              >
                <span className="heading-4 text-ember">{step.number}</span>
                <h3 className="heading-6 text-brown-deep">{step.title}</h3>
                <p className="body-6 text-brown-soft">{step.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Video showcase */}
      <section className="py-800 md:py-900">
        <div className="shell grid items-center gap-700 lg:grid-cols-12">
          <Reveal className="flex flex-col items-start gap-200 lg:col-span-5">
            <p className="caption-3 uppercase tracking-wider text-brown-soft">Showcase</p>
            <h2 className="heading-4 text-brown-deep md:heading-3">
              Custom ecommerce, from first click to packed order.
            </h2>
            <p className="body-3 text-brown-soft">
              A short look at the ecommerce experience we build: a fast storefront on every screen,
              a clean admin dashboard, and an order flow your team can follow.
            </p>
            <ul className="mt-100 flex flex-col gap-100">
              {showcasePoints.map((point) => (
                <li key={point} className="flex items-center gap-100 body-5 text-brown">
                  <Icon name="check-circle" size={20} className="shrink-0 text-brown" />
                  {point}
                </li>
              ))}
            </ul>
            <Link href="/services#ecommerce" className="btn-outline button-sm mt-100 w-fit">
              Explore ecommerce development
              <Icon name="arrow-right" size={16} weight="bold" />
            </Link>
          </Reveal>

          <Reveal className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-line bg-brown-deep">
              <video
                className="aspect-video h-full w-full"
                controls
                muted
                loop
                playsInline
                preload="metadata"
                poster="/brand/showcase-poster.jpg"
                aria-label="Short showcase video for custom ecommerce websites"
              >
                <source src="/media/ecommerce-showcase.mp4" type="video/mp4" />
                Your browser cannot play this video.
              </video>
            </div>
            <p className="mt-200 caption-2 text-brown-soft">
              A 43 second showcase of custom ecommerce websites: modern, responsive, and scalable.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Proof */}
      <section className="bg-sand py-800 md:py-900">
        <div className="shell">
          <Reveal className="flex flex-col gap-200 md:max-w-170">
            <p className="caption-3 uppercase tracking-wider text-brown-soft">Track record</p>
            <h2 className="heading-4 text-brown-deep md:heading-3">
              Trusted by businesses in Andhra Pradesh.
            </h2>
            <p className="body-3 text-brown-soft">
              We measure our work by how well it runs in your business every day.
            </p>
          </Reveal>

          <div className="mt-700 grid gap-300 lg:grid-cols-12">
            <Reveal className="flex flex-col justify-between gap-400 rounded-2xl bg-brown p-400 text-gold lg:col-span-7">
              <Icon name="quote" size={40} weight="fill" className="text-ember" />
              <blockquote className="heading-5 text-cream md:heading-4">
                “{quoteClient.testimonial}”
              </blockquote>
              <footer className="flex flex-col gap-25">
                <p className="title-3 text-gold">{quoteClient.name}</p>
                <p className="caption-2 text-gold/80">{quoteClient.work}</p>
              </footer>
            </Reveal>

            <div className="flex flex-col gap-300 lg:col-span-5">
              <Reveal className="card flex items-center justify-between gap-200 p-300">
                <div className="flex items-center gap-100">
                  <span className="flex h-600 w-600 shrink-0 items-center justify-center rounded-full bg-gold text-brown-deep">
                    <Icon name="trend-up" size={24} weight="bold" />
                  </span>
                  <div className="flex flex-col gap-25">
                    <span className="heading-5 text-brown-deep">{stats[0].value}</span>
                    <span className="caption-2 text-brown-soft">{stats[0].label}</span>
                  </div>
                </div>
              </Reveal>

              <Reveal className="card flex items-start gap-200 p-300">
                <span className="flex h-600 w-600 shrink-0 items-center justify-center rounded-full bg-sand text-brown">
                  <Icon name="restaurant" size={24} />
                </span>
                <div className="flex flex-col gap-25">
                  <p className="title-3 text-brown-deep">AR Spicy Darbar</p>
                  <p className="caption-2 text-brown-soft">Restaurant billing system</p>
                </div>
              </Reveal>

              <Reveal className="card flex items-start gap-200 p-300">
                <span className="flex h-600 w-600 shrink-0 items-center justify-center rounded-full bg-sand text-brown">
                  <Icon name="pin" size={24} />
                </span>
                <div className="flex flex-col gap-25">
                  <p className="title-3 text-brown-deep">Ravulapalem and Visakhapatnam</p>
                  <p className="caption-2 text-brown-soft">{site.serviceArea}</p>
                </div>
              </Reveal>

              <Link href="/work" className="btn-outline button-sm w-fit">
                See our work
                <Icon name="arrow-right" size={16} weight="bold" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-800 md:py-900">
        <div className="shell grid gap-700 lg:grid-cols-12">
          <Reveal className="flex flex-col items-start gap-200 lg:col-span-4">
            <p className="caption-3 uppercase tracking-wider text-brown-soft">FAQ</p>
            <h2 className="heading-4 text-brown-deep md:heading-3">Questions, answered.</h2>
            <p className="body-3 text-brown-soft">
              Still unsure about something? Call, email, or book a free consultation and ask us
              directly.
            </p>
            <div className="mt-100 flex flex-col gap-100">
              <a
                href={site.phoneHref}
                className="inline-flex items-center gap-75 body-5 text-brown underline decoration-ember decoration-2 underline-offset-4"
              >
                <Icon name="phone-call" size={18} />
                {site.phoneDisplay}
              </a>
              <a
                href={`mailto:${site.email}`}
                className="inline-flex items-center gap-75 body-5 break-all text-brown underline decoration-ember decoration-2 underline-offset-4"
              >
                <Icon name="mail" size={18} />
                {site.email}
              </a>
            </div>
          </Reveal>

          <Reveal className="lg:col-span-8">
            <FaqList items={faqs} />
          </Reveal>
        </div>
      </section>

      {/* Final CTA */}
      <section className="pb-800 md:pb-900">
        <div className="shell">
          <Reveal>
            <CtaBand />
          </Reveal>
        </div>
      </section>
    </>
  );
}
