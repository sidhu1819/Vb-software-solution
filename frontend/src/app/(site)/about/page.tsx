import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CtaBand } from "@/components/cta-band";
import { Icon } from "@/components/icon";
import { Reveal } from "@/components/reveal";
import { site } from "@/lib/content";

export const metadata: Metadata = {
  title: "About us",
  description:
    "VB Software Solutions is a software development studio based in Ravulapalem and Visakhapatnam, Andhra Pradesh, serving clients across India.",
  alternates: { canonical: "/about" },
};

const approach = [
  {
    icon: "users",
    title: "Listen first",
    body: "We start with your daily work, not a template. Good software is the one your team actually uses.",
  },
  {
    icon: "code",
    title: "Build simply",
    body: "We pick the simplest tool that solves the job, then make it run well.",
  },
  {
    icon: "handshake",
    title: "Stay available",
    body: "After launch, maintenance and retainer plans keep your systems updated and supported.",
  },
] as const;

const facts = [
  { icon: "pin", label: "Based in", value: site.locations },
  { icon: "globe", label: "Service area", value: site.serviceArea },
  { icon: "clock", label: "Working hours", value: site.hours },
  { icon: "phone-call", label: "Phone", value: site.phoneDisplay, href: site.phoneHref },
  { icon: "mail", label: "Email", value: site.email, href: `mailto:${site.email}` },
] as const;

export default function AboutPage() {
  return (
    <>
      <section className="pb-700 pt-900 md:pb-800">
        <div className="shell flex flex-col items-start gap-300">
          <p className="caption-3 uppercase tracking-wider text-brown-soft">About us</p>
          <h1 className="heading-3 max-w-170 text-brown-deep md:heading-2">
            Software that keeps your business moving.
          </h1>
          <p className="body-3 max-w-170 text-brown-soft">
            VB Software Solutions is a software development studio based in Ravulapalem and
            Visakhapatnam, Andhra Pradesh. We build billing systems, websites, ecommerce stores,
            and mobile apps for businesses across India.
          </p>
          <p className="title-2 text-brown">Innovate. Develop. Deliver.</p>
        </div>
      </section>

      <section className="pb-800 md:pb-900">
        <div className="shell grid items-start gap-700 lg:grid-cols-12">
          <div className="flex flex-col gap-300 lg:col-span-7">
            <Reveal className="flex flex-col gap-200">
              <p className="caption-3 uppercase tracking-wider text-brown-soft">How we work</p>
              <h2 className="heading-4 text-brown-deep md:heading-3">
                Practical software, built with you.
              </h2>
              <p className="body-3 text-brown-soft">
                Every project starts with a free consultation. We learn how your business runs,
                suggest the right solution, and share a clear plan, timeline, and price before work
                starts.
              </p>
            </Reveal>

            <div className="mt-200 flex flex-col gap-200">
              {approach.map((item) => (
                <Reveal
                  key={item.title}
                  className="flex items-start gap-200 rounded-2xl border border-line bg-white p-300"
                >
                  <span className="flex h-600 w-600 shrink-0 items-center justify-center rounded-full bg-sand text-brown">
                    <Icon name={item.icon} size={24} />
                  </span>
                  <div className="flex flex-col gap-75">
                    <h3 className="title-2 text-brown-deep">{item.title}</h3>
                    <p className="body-6 text-brown-soft">{item.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal className="mt-200">
              <ul className="grid gap-200 sm:grid-cols-2">
                {facts.map((fact) => {
                  const inner = (
                    <>
                      <span className="flex items-center gap-100">
                        <Icon name={fact.icon} size={20} className="shrink-0 text-brown-soft" />
                        <span className="caption-3 uppercase tracking-wider text-brown-soft">
                          {fact.label}
                        </span>
                      </span>
                      <span className="body-5 break-words text-brown-deep">{fact.value}</span>
                    </>
                  );

                  return (
                    <li
                      key={fact.label}
                      className={fact.label === "Email" ? "sm:col-span-2" : undefined}
                    >
                      {"href" in fact && fact.href ? (
                        <a href={fact.href} className="card card-lift flex h-full flex-col gap-100 p-300">
                          {inner}
                        </a>
                      ) : (
                        <div className="card flex h-full flex-col gap-100 p-300">{inner}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </Reveal>
          </div>

          <Reveal className="flex flex-col gap-300 lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-line bg-white">
              <Image
                src="/brand/software-solutions.jpg"
                alt="VB Software Solutions poster: complete software and app solutions with billing systems, software development, and app development"
                width={1200}
                height={1190}
                className="h-auto w-full"
              />
            </div>
            <div className="flex flex-col items-start gap-200 rounded-2xl border border-line bg-sand p-300">
              <p className="body-5 text-brown">
                Curious if we can help your business? Start with a free consultation.
              </p>
              <Link href="/contact" className="btn-primary button-sm">
                Book a free consultation
                <Icon name="arrow-right" size={16} weight="bold" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="pb-800 md:pb-900">
        <div className="shell">
          <Reveal>
            <CtaBand
              title="Let us build something great together."
              body="Tell us what your business needs. We will suggest the right solution and share a clear plan, timeline, and price."
            />
          </Reveal>
        </div>
      </section>
    </>
  );
}
