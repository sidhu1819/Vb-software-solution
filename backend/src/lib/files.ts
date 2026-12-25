import { DbNotConfiguredError, supabaseAdminConfig } from "@/lib/db";

export const PROJECT_FILES_BUCKET = "project-files";
export const MAX_FILE_BYTES = 20 * 1024 * 1024;

function encodePath(path: string): string {
  return path
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");
}

function requireConfig(): { url: string; key: string } {
  const config = supabaseAdminConfig();
  if (!config) throw new DbNotConfiguredError();
  return config;
}

let bucketPromise: Promise<void> | null = null;

async function ensureBucket(config: { url: string; key: string }): Promise<void> {
  if (!bucketPromise) {
    bucketPromise = (async () => {
      const headers = {
        apikey: config.key,
        Authorization: `Bearer ${config.key}`,
      };
      const check = await fetch(`${config.url}/storage/v1/bucket/${PROJECT_FILES_BUCKET}`, {
        headers,
        cache: "no-store",
      });
      if (check.ok) return;

      const create = await fetch(`${config.url}/storage/v1/bucket`, {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({
          id: PROJECT_FILES_BUCKET,
          name: PROJECT_FILES_BUCKET,
          public: false,
          file_size_limit: MAX_FILE_BYTES,
        }),
        cache: "no-store",
      });
      if (!create.ok) {
        const detail = await create.text().catch(() => "");
        throw new Error(`Could not prepare file storage: ${create.status} ${detail}`);
      }
    })().catch((error: unknown) => {
      bucketPromise = null;
      throw error;
    });
  }
  await bucketPromise;
}

export async function uploadStoredFile(
  path: string,
  data: ArrayBuffer,
  contentType: string,
): Promise<void> {
  const config = requireConfig();
  await ensureBucket(config);

  const response = await fetch(
    `${config.url}/storage/v1/object/${PROJECT_FILES_BUCKET}/${encodePath(path)}`,
    {
      method: "POST",
      headers: {
        apikey: config.key,
        Authorization: `Bearer ${config.key}`,
        "Content-Type": contentType || "application/octet-stream",
        "x-upsert": "true",
      },
      body: data,
      cache: "no-store",
    },
  );

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`File upload failed: ${response.status} ${detail}`);
  }
}

export async function fetchStoredFile(path: string): Promise<Response> {
  const config = requireConfig();
  return fetch(
    `${config.url}/storage/v1/object/${PROJECT_FILES_BUCKET}/${encodePath(path)}`,
    {
      headers: {
        apikey: config.key,
        Authorization: `Bearer ${config.key}`,
      },
      cache: "no-store",
    },
  );
}

export async function deleteStoredFile(path: string): Promise<void> {
  const config = supabaseAdminConfig();
  if (!config) return;
  try {
    const response = await fetch(`${config.url}/storage/v1/object/${PROJECT_FILES_BUCKET}`, {
      method: "DELETE",
      headers: {
        apikey: config.key,
        Authorization: `Bearer ${config.key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ prefixes: [path] }),
      cache: "no-store",
    });
    if (!response.ok) {
      console.error("File delete failed:", response.status, await response.text().catch(() => ""));
    }
  } catch (error) {
    console.error("File delete request failed:", error);
  }
}
