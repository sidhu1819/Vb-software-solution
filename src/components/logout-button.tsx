"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton({ className }: { className?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function logout() {
    setBusy(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // The session cookie is cleared by the server. Continue to the home page either way.
    }
    router.push("/");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={logout}
      disabled={busy}
      className={`${className ?? "btn-outline button-sm"} disabled:cursor-not-allowed disabled:opacity-60`}
    >
      {busy ? "Signing out..." : "Log out"}
    </button>
  );
}
