import { getSession } from "@/lib/auth";
import { dbSelect, getProject } from "@/lib/db";
import { fetchStoredFile } from "@/lib/files";
import { isUuid } from "@/lib/http";
import type { ProjectFile } from "@/lib/types";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  const session = await getSession();
  if (!session) return new Response("Log in to open this file.", { status: 401 });

  const { id } = await context.params;
  if (!isUuid(id)) return new Response("File not found.", { status: 404 });

  try {
    const rows = await dbSelect<ProjectFile>("project_files", `select=*&id=eq.${id}&limit=1`);
    const file = rows[0];
    if (!file) return new Response("File not found.", { status: 404 });

    if (session.role === "customer") {
      const project = await getProject(file.project_id);
      if (!project || project.customer_id !== session.customerId) {
        return new Response("File not found.", { status: 404 });
      }
    }

    if (file.external_url) {
      return Response.redirect(file.external_url, 302);
    }
    if (!file.storage_path) return new Response("File not found.", { status: 404 });

    const stored = await fetchStoredFile(file.storage_path);
    if (!stored.ok || !stored.body) {
      console.error("File download failed:", stored.status);
      return new Response("File could not be loaded right now.", { status: 502 });
    }

    const originalName = file.name || "file";
    const fallbackName = originalName.replace(/[^a-zA-Z0-9._-]/g, "_") || "file";
    const headers = new Headers();
    headers.set(
      "Content-Type",
      file.mime_type || stored.headers.get("content-type") || "application/octet-stream",
    );
    headers.set(
      "Content-Disposition",
      `attachment; filename="${fallbackName}"; filename*=UTF-8''${encodeURIComponent(originalName)}`,
    );
    headers.set("Cache-Control", "private, no-store");
    headers.set("X-Content-Type-Options", "nosniff");

    return new Response(stored.body, { status: 200, headers });
  } catch (error) {
    console.error("File download failed:", error);
    return new Response("File could not be loaded right now.", { status: 500 });
  }
}
