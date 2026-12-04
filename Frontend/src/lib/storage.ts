import "server-only";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";

const CREDENTIALS_DIR = path.join(process.cwd(), "storage", "credentials");
const S3_BUCKET = process.env.AWS_S3_BUCKET || "";
const AWS_REGION = process.env.AWS_REGION || "ap-south-1";

const s3Client = S3_BUCKET ? new S3Client({ region: AWS_REGION }) : null;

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
  s3Key: string | null;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
}> {
  const safeBase = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 60);
  const storageKey = `${crypto.randomUUID()}-${safeBase}`;
  const s3Key = `credentials/${storageKey}`;
  const arrayBuffer = await file.arrayBuffer();
  const fileBuffer = Buffer.from(arrayBuffer);

  if (s3Client && S3_BUCKET) {
    await s3Client.send(
      new PutObjectCommand({
        Bucket: S3_BUCKET,
        Key: s3Key,
        Body: fileBuffer,
        ContentType: file.type,
        ServerSideEncryption: "AES256",
      })
    );
  } else {
    // Local disk fallback when AWS_S3_BUCKET is not set in local dev
    await fs.mkdir(CREDENTIALS_DIR, { recursive: true });
    await fs.writeFile(path.join(CREDENTIALS_DIR, storageKey), fileBuffer);
  }

  return {
    storageKey,
    s3Key: s3Client && S3_BUCKET ? s3Key : null,
    fileName: file.name,
    mimeType: file.type,
    fileSizeBytes: file.size,
  };
}

export async function readPrivateCredentialFile(
  storageKey: string,
  s3Key?: string | null
): Promise<Buffer | null> {
  if (s3Client && S3_BUCKET) {
    const objectKey = s3Key || `credentials/${path.basename(storageKey)}`;
    try {
      const res = await s3Client.send(
        new GetObjectCommand({
          Bucket: S3_BUCKET,
          Key: objectKey,
        })
      );
      if (res.Body) {
        const bytes = await res.Body.transformToByteArray();
        return Buffer.from(bytes);
      }
    } catch {
      // Fallback to local disk below if present
    }
  }

  const normalized = path.basename(storageKey);
  if (normalized !== storageKey) return null;

  const fullPath = path.join(CREDENTIALS_DIR, normalized);
  try {
    return await fs.readFile(fullPath);
  } catch {
    return null;
  }
}

export async function uploadPublicMediaToS3(
  file: File,
  folder: "avatars" | "blog" = "avatars"
): Promise<{ s3Key: string; url: string } | null> {
  if (!s3Client || !S3_BUCKET) return null;

  const safeBase = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 60);
  const s3Key = `media/${folder}/${crypto.randomUUID()}-${safeBase}`;
  const arrayBuffer = await file.arrayBuffer();

  await s3Client.send(
    new PutObjectCommand({
      Bucket: S3_BUCKET,
      Key: s3Key,
      Body: Buffer.from(arrayBuffer),
      ContentType: file.type,
    })
  );

  const url = `https://${S3_BUCKET}.s3.${AWS_REGION}.amazonaws.com/${s3Key}`;
  return { s3Key, url };
}
