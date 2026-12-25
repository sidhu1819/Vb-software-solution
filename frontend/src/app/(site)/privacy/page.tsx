import type { Metadata } from "next";
import { site } from "@/lib/content";

export const metadata: Metadata = {
  title: "Privacy policy",
  description:
    "How VB Software Solutions collects, uses, and protects the information you share through this website.",
  alternates: { canonical: "/privacy" },
};

const lastUpdated = "23 December 2026";

export default function PrivacyPage() {
  return (
    <section className="pb-800 pt-900 md:pb-900">
      <div className="shell">
        <div className="flex max-w-170 flex-col gap-400">
          <header className="flex flex-col gap-100">
            <p className="caption-3 uppercase tracking-wider text-brown-soft">Legal</p>
            <h1 className="heading-3 text-brown-deep md:heading-2">Privacy policy</h1>
            <p className="caption-2 text-brown-soft">Last updated: {lastUpdated}</p>
          </header>

          <div className="flex flex-col gap-300">
            <p className="body-3 text-brown">
              VB Software Solutions respects your privacy. This policy explains what information we
              collect through this website, why we collect it, and how we keep it safe.
            </p>

            <h2 className="heading-6 text-brown-deep">Information we collect</h2>
            <ul className="flex list-disc flex-col gap-100 pl-300 body-6 text-brown-soft">
              <li>
                Booking and contact details you send us: name, email, phone number, company,
                service needed, budget range, project details, and preferred appointment date and
                time.
              </li>
              <li>
                Account details for customers: name, email, and login details that we create after
                we accept your project.
              </li>
              <li>Project information we store for you: updates, files, invoices, and messages.</li>
              <li>
                Basic technical data needed to run the site securely, such as login session
                cookies.
              </li>
            </ul>

            <h2 className="heading-6 text-brown-deep">How we use information</h2>
            <ul className="flex list-disc flex-col gap-100 pl-300 body-6 text-brown-soft">
              <li>To respond to your booking request and confirm your appointment.</li>
              <li>To prepare a quote and deliver the services you ask for.</li>
              <li>To create and manage your customer account after we accept your project.</li>
              <li>To send updates about your project and, when needed, login details.</li>
              <li>To keep our website and records secure.</li>
            </ul>
            <p className="body-6 text-brown-soft">
              We do not sell your personal information.
            </p>

            <h2 className="heading-6 text-brown-deep">Who can see your information</h2>
            <p className="body-6 text-brown-soft">
              Only the VB Software Solutions team can see your booking details and project records.
              We use trusted service providers for hosting, the database, and email delivery. They
              process data only to provide those services to us.
            </p>

            <h2 className="heading-6 text-brown-deep">How long we keep information</h2>
            <p className="body-6 text-brown-soft">
              We keep booking and project records for as long as needed to serve you and to meet
              legal and accounting needs. You can ask us to delete your data when there is no
              longer a business or legal reason to keep it.
            </p>

            <h2 className="heading-6 text-brown-deep">Your choices</h2>
            <p className="body-6 text-brown-soft">
              You can ask to see, correct, or delete the personal information we hold about you.
              Email us at{" "}
              <a
                href={`mailto:${site.email}`}
                className="break-words text-brown underline decoration-ember decoration-2 underline-offset-4"
              >
                {site.email}
              </a>{" "}
              and we will respond within a reasonable time.
            </p>

            <h2 className="heading-6 text-brown-deep">Cookies</h2>
            <p className="body-6 text-brown-soft">
              We use only the cookies needed for the website to work, such as keeping you signed in
              to your customer or admin account. We do not use advertising cookies.
            </p>

            <h2 className="heading-6 text-brown-deep">Contact us</h2>
            <p className="body-6 text-brown-soft">
              VB Software Solutions, {site.locations}. Phone:{" "}
              <a
                href={site.phoneHref}
                className="text-brown underline decoration-ember decoration-2 underline-offset-4"
              >
                {site.phoneDisplay}
              </a>
              . Email:{" "}
              <a
                href={`mailto:${site.email}`}
                className="break-words text-brown underline decoration-ember decoration-2 underline-offset-4"
              >
                {site.email}
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
