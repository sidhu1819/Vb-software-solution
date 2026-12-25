import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";

// Server pages on Vercel wait for the Render API. Allow time for a cold start.
export const maxDuration = 60;

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "VB Software Solutions | Software, App, and Billing System Development",
    template: "%s | VB Software Solutions",
  },
  description:
    "VB Software Solutions builds billing systems, custom software, and mobile apps for growing businesses across India. Book a free consultation.",
  openGraph: {
    type: "website",
    siteName: "VB Software Solutions",
    title: "VB Software Solutions | Software, App, and Billing System Development",
    description:
      "Billing systems, custom software, websites, and mobile apps for growing businesses across India. Book a free consultation.",
    images: [
      {
        url: "/brand/software-solutions.jpg",
        width: 1200,
        height: 1190,
        alt: "VB Software Solutions: software and app solutions poster",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "VB Software Solutions | Software, App, and Billing System Development",
    description:
      "Billing systems, custom software, websites, and mobile apps for growing businesses across India.",
    images: ["/brand/software-solutions.jpg"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${manrope.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
