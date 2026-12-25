import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { Logo } from "@/components/logo";
import { PixelCluster } from "@/components/pixel-cluster";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-300 py-800 text-center">
      <PixelCluster tone="ember" className="left-300 top-300 opacity-70 md:left-800 md:top-500" />
      <PixelCluster
        tone="gold"
        className="bottom-300 right-300 rotate-180 md:bottom-500 md:right-800"
      />

      <div className="relative flex max-w-170 flex-col items-center gap-300">
        <Logo />
        <p className="heading-4 hero-gradient md:heading-2">404</p>
        <h1 className="heading-4 text-brown-deep md:heading-3">Page not found.</h1>
        <p className="body-3 text-brown-soft">
          The page you are looking for does not exist or has moved. Go back to the home page, or
          book a free consultation.
        </p>
        <div className="mt-100 flex flex-col items-center gap-100 sm:flex-row">
          <Link href="/" className="btn-primary button-md">
            Go to home
            <Icon name="arrow-right" size={18} weight="bold" />
          </Link>
          <Link href="/contact" className="btn-outline button-md">
            Book a consultation
          </Link>
        </div>
      </div>
    </main>
  );
}
