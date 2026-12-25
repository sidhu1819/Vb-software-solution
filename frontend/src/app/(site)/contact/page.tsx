import type { Metadata } from "next";
import { WakeGate } from "@/components/backend-wake";
import { BookingForm } from "@/components/booking-form";
import { Icon } from "@/components/icon";
import { Reveal } from "@/components/reveal";
import { site } from "@/lib/content";

export const metadata: Metadata = {
  title: "Book a free consultation",
  description:
    "Book a free 30 minute consultation with VB Software Solutions. Pick a slot Monday to Saturday, 10:00 to 19:00 IST.",
  alternates: { canonical: "/contact" },
};

const contactItems = [
  {
    icon: "phone-call",
    label: "Call",
    value: site.phoneDisplay,
    href: site.phoneHref,
  },
  {
    icon: "mail",
    label: "Email",
    value: site.email,
    href: `mailto:${site.email}`,
  },
  {
    icon: "pin",
    label: "Locations",
    value: `${site.locations}. ${site.serviceArea}.`,
  },
  {
    icon: "clock",
    label: "Working hours",
    value: site.hours,
  },
] as const;

export default function ContactPage() {
  return (
    <section className="pb-800 pt-900 md:pb-900">
      <div className="shell grid gap-700 lg:grid-cols-12">
        <Reveal className="flex flex-col items-start gap-300 lg:col-span-5">
          <p className="caption-3 uppercase tracking-wider text-brown-soft">Contact</p>
          <h1 className="heading-3 max-w-170 text-brown-deep md:heading-2">
            Book a free consultation.
          </h1>
          <p className="body-3 max-w-170 text-brown-soft">
            Tell us what your business needs. Pick a 30 minute slot, Monday to Saturday, 10:00 to
            19:00 IST. We review your details before the call, so the time is used well.
          </p>

          <ul className="mt-100 flex w-full flex-col gap-200">
            {contactItems.map((item) => {
              const content = (
                <>
                  <span className="flex h-600 w-600 shrink-0 items-center justify-center rounded-full bg-sand text-brown">
                    <Icon name={item.icon} size={24} />
                  </span>
                  <span className="flex flex-col gap-25">
                    <span className="caption-3 uppercase tracking-wider text-brown-soft">
                      {item.label}
                    </span>
                    <span className="body-5 break-words text-brown-deep">{item.value}</span>
                  </span>
                </>
              );

              return (
                <li key={item.label}>
                  {"href" in item && item.href ? (
                    <a
                      href={item.href}
                      className="card card-lift flex items-start gap-200 p-200"
                    >
                      {content}
                    </a>
                  ) : (
                    <div className="card flex items-start gap-200 p-200">{content}</div>
                  )}
                </li>
              );
            })}
          </ul>

          <p className="caption-2 text-brown-soft">{site.riskLine}</p>
        </Reveal>

        <Reveal className="lg:col-span-7">
          <WakeGate label="Preparing the booking form">
            <BookingForm />
          </WakeGate>
        </Reveal>
      </div>
    </section>
  );
}
