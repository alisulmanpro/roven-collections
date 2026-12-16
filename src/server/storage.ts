import "server-only";
import { supabaseAdmin } from "./supabase";

/** Public bucket for product photos. Photos are public by nature, uploads are not. */
export const BUCKET = "products";
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const IMAGE_TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as const;

let ready = false;

/** Creates the bucket on first use (size and type limits are enforced by Supabase itself). */
async function ensureBucket(): Promise<void> {
  if (ready) return;
  const { error } = await supabaseAdmin().storage.createBucket(BUCKET, {
    public: true,
    fileSizeLimit: MAX_IMAGE_BYTES,
    allowedMimeTypes: Object.keys(IMAGE_TYPES),
  });
  if (error && !/already exists|duplicate/i.test(error.message)) throw error;
  ready = true;
}

/** One-time upload link: the browser sends the photo straight to Supabase. */
export async function createUploadUrl(path: string): Promise<{ uploadUrl: string; token: string }> {
  await ensureBucket();
  const { data, error } = await supabaseAdmin().storage.from(BUCKET).createSignedUploadUrl(path);
  if (error || !data) throw error ?? new Error("no upload url");
  return { uploadUrl: data.signedUrl, token: data.token };
}

export async function objectExists(path: string): Promise<boolean> {
  const { error } = await supabaseAdmin().storage.from(BUCKET).info(path);
  return !error;
}

export const publicUrl = (path: string) => supabaseAdmin().storage.from(BUCKET).getPublicUrl(path).data.publicUrl;

/** Best effort: a leftover file is harmless, a failed delete must not block the admin. */
export async function removeObjects(paths: string[]): Promise<void> {
  if (paths.length === 0) return;
  const { error } = await supabaseAdmin().storage.from(BUCKET).remove(paths);
  if (error) console.error("[storage] could not remove files:", error.message);
}
