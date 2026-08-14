import { mkdir, writeFile, unlink } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

const UPLOAD_ROOT = path.join(process.cwd(), "public", "uploads");

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/**
 * Saves an uploaded image to local disk under public/uploads/<userId>/ and
 * returns the URL it's servable at. Local disk is fine for development; a
 * production deployment should swap this for object storage (S3, R2, etc)
 * behind the same signature.
 */
export async function saveUploadedImage(
  userId: string,
  file: File
): Promise<{ url: string; buffer: Buffer }> {
  const extension = ALLOWED_TYPES[file.type];
  if (!extension) {
    throw new Error("Unsupported image type. Use JPEG, PNG, or WebP.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const userDir = path.join(UPLOAD_ROOT, userId);
  await mkdir(userDir, { recursive: true });

  const filename = `${randomUUID()}.${extension}`;
  await writeFile(path.join(userDir, filename), buffer);

  return { url: `/uploads/${userId}/${filename}`, buffer };
}

export async function deleteUploadedImage(url: string) {
  if (!url.startsWith("/uploads/")) return;
  const filePath = path.join(process.cwd(), "public", url);
  await unlink(filePath).catch(() => undefined);
}
