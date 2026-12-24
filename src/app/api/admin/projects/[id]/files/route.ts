import { randomUUID } from "crypto";
import { getAdminSession } from "@/lib/auth";
import { dbInsertOne, dbUpdate, describeDbError, getProject } from "@/lib/db";
import { deleteStoredFile, MAX_FILE_BYTES, uploadStoredFile } from "@/lib/files";
import { apiError, apiOk, cleanText, isUuid } from "@/lib/http";
import type { ProjectFile } from "@/lib/types";

type Context = { params: Promise<{ id: string }> };

async function touchProject(projectId: string) {
  try {
    await dbUpdate("projects", `id=eq.${projectId}`, { updated_at: new Date().toISOString() });
  } catch (error) {
    console.error("Could not update project timestamp:", error);
  }
}

export async function POST(request: Request, context: Context) {
  const session = await getAdminSession();
  if (!session) return apiError("Admin login is required.", 401);

  const { id } = await context.params;
  if (!isUuid(id)) return apiError("Project not found.", 404);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return apiError("We could not read the upload. Try again.", 400);
  }

  const fileEntry = form.get("file");
  const file = fileEntry instanceof File && fileEntry.size > 0 ? fileEntry : null;
  const externalUrlRaw = cleanText(form.get("externalUrl"), 1000);
  const nameInput = cleanText(form.get("name"), 160);

  if (!file && !externalUrlRaw) {
    return apiError("Choose a file to upload or add a file link.", 400);
  }

  try {
    const project = await getProject(id);
    if (!project) return apiError("Project not found.", 404);

    if (file) {
      if (file.size > MAX_FILE_BYTES) {
        return apiError(
          "The file is larger than 20 MB. Upload a smaller file or add a link instead.",
          413,
        );
      }
      const originalName = cleanText(file.name, 160) || "file";
      const displayName = nameInput.length >= 2 ? nameInput : originalName;
      const safeName = originalName.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80) || "file";
      const path = `${id}/${randomUUID()}-${safeName}`;

      try {
        await uploadStoredFile(path, await file.arrayBuffer(), file.type || "application/octet-stream");
      } catch (error) {
        console.error("File upload failed:", error);
        return apiError(
          "Could not store the file. Check the Supabase storage settings and try again.",
          502,
        );
      }

      try {
        const row = await dbInsertOne<ProjectFile>("project_files", {
          project_id: id,
          name: displayName,
          storage_path: path,
          size_bytes: file.size,
          mime_type: file.type || null,
        });
        await touchProject(id);
        return apiOk({ file: row }, 201);
      } catch (error) {
        await deleteStoredFile(path);
        throw error;
      }
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(externalUrlRaw);
    } catch {
      return apiError("Enter a full file link that starts with https://.", 400);
    }
    if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
      return apiError("Enter a full file link that starts with https://.", 400);
    }
    if (nameInput.length < 2) {
      return apiError("Enter a name for the file link.", 400);
    }

    const row = await dbInsertOne<ProjectFile>("project_files", {
      project_id: id,
      name: nameInput,
      external_url: parsedUrl.toString(),
      size_bytes: null,
      mime_type: null,
    });
    await touchProject(id);
    return apiOk({ file: row }, 201);
  } catch (error) {
    console.error("Add file failed:", error);
    return apiError(describeDbError(error), 500);
  }
}
