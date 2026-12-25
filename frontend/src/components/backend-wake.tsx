"use client";

import { useEffect, useState, type ReactNode } from "react";
import { WakeScreen } from "@/components/wake-screen";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/+$/, "");

async function pingBackend(signal?: AbortSignal): Promise<boolean> {
  if (!API_BASE) return true;
  try {
    const response = await fetch(`${API_BASE}/api/health`, { cache: "no-store", signal });
    return response.ok;
  } catch {
    return false;
  }
}

// Wait for the Render server without blocking fast visits.
// When the server is awake, the overlay never appears. When it is sleeping,
// the overlay fades in after a short delay and closes by itself when ready.
export function WakeGate({
  children,
  label = "Waking up the secure server",
}: {
  children: ReactNode;
  label?: string;
}) {
  const [ready, setReady] = useState(() => !API_BASE);
  const [showOverlay, setShowOverlay] = useState(false);

  useEffect(() => {
    if (!API_BASE) return;

    let cancelled = false;
    const controller = new AbortController();
    const revealTimer = window.setTimeout(() => {
      if (!cancelled) setShowOverlay(true);
    }, 350);

    async function waitForBackend() {
      while (!cancelled) {
        const ok = await pingBackend(controller.signal);
        if (cancelled) return;
        if (ok) {
          setReady(true);
          return;
        }
        await new Promise<void>((resolve) => {
          window.setTimeout(resolve, 2500);
        });
      }
    }

    void waitForBackend();

    return () => {
      cancelled = true;
      controller.abort();
      window.clearTimeout(revealTimer);
    };
  }, []);

  return (
    <>
      <div aria-busy={!ready}>{children}</div>
      {!ready && showOverlay ? <WakeScreen overlay label={label} /> : null}
    </>
  );
}

// Keeps a dashboard session alive so Render does not sleep while the user
// works in the dashboard. Pings at most once every 10 minutes.
export function BackendKeeper() {
  useEffect(() => {
    if (!API_BASE) return;

    const ping = () => {
      if (document.visibilityState === "visible") void pingBackend();
    };

    const timer = window.setInterval(ping, 10 * 60 * 1000);
    document.addEventListener("visibilitychange", ping);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", ping);
    };
  }, []);

  return null;
}
