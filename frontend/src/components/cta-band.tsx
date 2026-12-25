import Link from "next/link";
import { Icon } from "@/components/icon";
import { PixelCluster } from "@/components/pixel-cluster";
import { site } from "@/lib/content";

type CtaBandProps = {
  title?: string;
  body?: string;
};

export function CtaBand({
  title = "Ready to build software that fits your business?",
  body = "Tell us what you need. We will show you the right way to build it, with a clear plan, timeline, and price.",
}: CtaBandProps) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-brown px-300 py-700 text-center md:px-700 md:py-800">
      <PixelCluster tone="gold" className="left-300 top-300 opacity-70 md:left-500 md:top-500" />
      <PixelCluster
        tone="ember"
        className="bottom-300 right-300 rotate-180 opacity-70 md:bottom-500 md:right-500"
      />

      <div className="relative mx-auto flex max-w-170 flex-col items-center gap-300">
        <p className="caption-3 uppercase tracking-wider text-gold">Free consultation</p>
        <h2 className="heading-4 text-gold md:heading-2">{title}</h2>
        <p className="body-3 max-w-140 text-gold/85">{body}</p>

        <div className="mt-100 flex flex-col items-center gap-200">
          <Link href="/contact" className="btn-on-brown button-md">
            Book a free consultation
            <Icon name="arrow-right" size={18} weight="bold" />
          </Link>
          <p className="caption-2 text-gold/80">{site.riskLine}</p>
        </div>

        <div className="mt-200 flex flex-col items-center gap-100 sm:flex-row sm:gap-300">
          <a
            href={site.phoneHref}
            className="footer-link inline-flex items-center gap-75 caption-1 text-gold"
          >
            <Icon name="phone-call" size={16} className="text-ember" />
            {site.phoneDisplay}
          </a>
          <a
            href={`mailto:${site.email}`}
            className="footer-link inline-flex items-center gap-75 caption-1 break-words text-gold"
          >
            <Icon name="mail" size={16} className="text-ember" />
            {site.email}
          </a>
        </div>
      </div>
    </section>
  );
}
