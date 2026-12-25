import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/lib/session";

// Public backend URL (Render). Used by the browser to ping the server health
// endpoint while it wakes up.
export const publicApiBase = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/+$/, "");

// Server-side calls from pages run on Vercel, so they use the same URL.
function serverApiBase(): string {
  return (
    process.env.BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:4000"
  ).replace(/\/+$/, "");
}

export class BackendError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "BackendError";
    this.status = status;
  }
}

export async function serverApiGet<T>(path: string): Promise<T> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  const headers: Record<string, string> = { Accept: "application/json" };
  if (token) headers.Cookie = `${SESSION_COOKIE}=${token}`;

  let response: Response;
  try {
    response = await fetch(`${serverApiBase()}${path}`, {
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(55000),
    });
  } catch {
    throw new BackendError(
      "The server is waking up. Refresh this page in a moment and it will open.",
      503,
    );
  }

  const data = (await response.json().catch(() => null)) as
    | (Record<string, unknown> & { error?: string })
    | null;

  if (!response.ok) {
    const message =
      data && typeof data.error === "string" && data.error
        ? data.error
        : "Could not load this page right now. Refresh and try again.";
    throw new BackendError(message, response.status);
  }

  if (!data) {
    throw new BackendError("Could not read the server reply. Refresh and try again.", 502);
  }

  return data as T;
}

export function describeLoadError(error: unknown): string {
  if (error instanceof BackendError) return error.message;
  return "Could not load this page right now. Refresh and try again.";
}

export function isNotFoundError(error: unknown): boolean {
  return error instanceof BackendError && error.status === 404;
}
