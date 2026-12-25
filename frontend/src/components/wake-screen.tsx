import Image from "next/image";

export function WakeScreen({
  label,
  hint,
  overlay = false,
}: {
  label: string;
  hint?: string;
  overlay?: boolean;
}) {
  return (
    <div className={overlay ? "wake-overlay" : "wake-inline"} role="status" aria-live="polite">
      <div className="wake-card card">
        <span className="wake-mark" aria-hidden="true">
          <Image
            src="/brand/logo.png"
            alt=""
            width={56}
            height={56}
            className="h-14 w-14 rounded-full object-cover"
          />
          <span className="wake-ring" />
        </span>
        <p className="title-2 text-center text-brown-deep">{label}</p>
        <p className="caption-2 max-w-64 text-center text-brown-soft">
          {hint ??
            "The server can take up to a minute to wake up. This screen closes by itself when it is ready."}
        </p>
        <span className="wake-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      </div>
    </div>
  );
}
