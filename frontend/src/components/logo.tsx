import Image from "next/image";
import Link from "next/link";

export function Logo({ onDark = false }: { onDark?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="VB Software Solutions home"
      className="inline-flex shrink-0 items-center gap-100 rounded-lg"
    >
      <span className="relative block h-500 w-500 shrink-0 overflow-hidden rounded-full border border-line">
        <Image
          src="/brand/logo.png"
          alt=""
          width={40}
          height={40}
          className="h-full w-full object-cover"
        />
      </span>
      <span className="flex flex-col gap-25 leading-none">
        <span className={`body-4 ${onDark ? "text-cream" : "text-brown-deep"}`}>VB Software</span>
        <span className={`caption-4 ${onDark ? "text-gold" : "text-brown-soft"}`}>Solutions</span>
      </span>
    </Link>
  );
}
