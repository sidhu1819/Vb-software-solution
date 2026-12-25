import type { Metadata } from "next";
import { site } from "@/lib/content";

export const metadata: Metadata = {
  title: "Terms of service",
  description:
    "Terms for using the VB Software Solutions website and booking a consultation or project.",
  alternates: { canonical: "/terms" },
};

const lastUpdated = "23 December 2026";

export default function TermsPage() {
  return (
    <section className="pb-800 pt-900 md:pb-900">
      <div className="shell">
        <div className="flex max-w-170 flex-col gap-400">
          <header className="flex flex-col gap-100">
            <p className="caption-3 uppercase tracking-wider text-brown-soft">Legal</p>
            <h1 className="heading-3 text-brown-deep md:heading-2">Terms of service</h1>
            <p className="caption-2 text-brown-soft">Last updated: {lastUpdated}</p>
          </header>

          <div className="flex flex-col gap-300">
            <p className="body-3 text-brown">
              These terms apply when you use the VB Software Solutions website, book a
              consultation, or use a customer account. By using this website, you agree to these
              terms.
            </p>

            <h2 className="heading-6 text-brown-deep">Consultations and quotes</h2>
            <p className="body-6 text-brown-soft">
              A consultation is free and does not create a contract for work. We share a quote with
              scope, timeline, and price before any project starts. Work begins only after you
              accept the quote.
            </p>

            <h2 className="heading-6 text-brown-deep">Customer accounts</h2>
            <p className="body-6 text-brown-soft">
              We create customer accounts only after we accept a project. Keep your login details
              private. Tell us right away if you think someone else has access to your account.
            </p>

            <h2 className="heading-6 text-brown-deep">Payments</h2>
            <p className="body-6 text-brown-soft">
              Starting prices shown on this website are a guide. Final prices come from your quote.
              Invoices shared through your customer account are payable as stated on the invoice.
              We do not collect online payments through this website at present.
            </p>

            <h2 className="heading-6 text-brown-deep">Your content and project materials</h2>
            <p className="body-6 text-brown-soft">
              Files and information you share with us stay yours. We use them only to deliver your
              project. Ownership of the final delivered work passes to you after full payment, unless
              your quote says otherwise.
            </p>

            <h2 className="heading-6 text-brown-deep">Acceptable use</h2>
            <p className="body-6 text-brown-soft">
              Do not misuse this website. Do not try to access accounts that are not yours, send
              false booking requests, or upload harmful files.
            </p>

            <h2 className="heading-6 text-brown-deep">Changes and availability</h2>
            <p className="body-6 text-brown-soft">
              We may update these terms from time to time. The date above shows the latest change.
              We may also update the website or pause it for maintenance.
            </p>

            <h2 className="heading-6 text-brown-deep">Liability</h2>
            <p className="body-6 text-brown-soft">
              We work carefully to keep this website accurate and available. Content on this
              website is for general information. Liability for a project is set by the terms in
              your accepted quote.
            </p>

            <h2 className="heading-6 text-brown-deep">Governing law</h2>
            <p className="body-6 text-brown-soft">
              These terms are governed by the laws of India. Courts in Andhra Pradesh have
              jurisdiction over any dispute.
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
