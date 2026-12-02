import "server-only";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

const CREDENTIALS_DIR = path.join(process.cwd(), "storage", "credentials");

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
  "text/plain",
]);

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateUploadFile(file: File): { valid: boolean; error?: string } {
  if (!file || file.size === 0) {
    return { valid: false, error: "File is empty." };
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return { valid: false, error: "File size exceeds the 5 MB limit." };
  }
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return {
      valid: false,
      error: "Unsupported file format. Please upload PDF, PNG, JPG, or WEBP.",
    };
  }
  return { valid: true };
}

export async function savePrivateCredentialFile(file: File): Promise<{
  storageKey: string;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  fileBuffer: Uint8Array<ArrayBuffer>;
}> {
  const safeBase = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 60);
  const storageKey = `${crypto.randomUUID()}-${safeBase}`;
  const arrayBuffer = await file.arrayBuffer();
  const fileBuffer = new Uint8Array(arrayBuffer);

  // Best-effort local disk cache for dev; DB Bytes ensures cross-Vercel compatibility
  try {
    await fs.mkdir(CREDENTIALS_DIR, { recursive: true });
    await fs.writeFile(path.join(CREDENTIALS_DIR, storageKey), fileBuffer);
  } catch {
    // Read-only filesystem in serverless environments is handled via DB Bytes
  }

  return {
    storageKey,
    fileName: file.name,
    mimeType: file.type,
    fileSizeBytes: file.size,
    fileBuffer,
  };
}

export async function readPrivateCredentialFile(storageKey: string): Promise<Buffer | null> {
  const normalized = path.basename(storageKey);
  if (normalized !== storageKey) return null;

  const fullPath = path.join(CREDENTIALS_DIR, normalized);
  try {
    return await fs.readFile(fullPath);
  } catch {
    return null;
  }
}
