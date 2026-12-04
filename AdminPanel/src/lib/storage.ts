import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";

const S3_BUCKET = process.env.AWS_S3_BUCKET || "";
const AWS_REGION = process.env.AWS_REGION || "ap-south-1";
const s3Client = S3_BUCKET ? new S3Client({ region: AWS_REGION }) : null;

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
      // Fallback to local Frontend disk below
    }
  }

  const safeKey = path.basename(storageKey);
  const localDiskPath = path.join(
    process.cwd(),
    "..",
    "Frontend",
    "storage",
    "credentials",
    safeKey
  );
  try {
    return await fs.readFile(localDiskPath);
  } catch {
    return null;
  }
}
