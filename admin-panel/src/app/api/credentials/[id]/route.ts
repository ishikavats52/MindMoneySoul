import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Administrator access required" }, { status: 403 });
  }

  const { id } = await params;
  const credential = await prisma.credential.findUnique({ where: { id } });
  if (!credential) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  let fileBytes: Buffer | Uint8Array | null = credential.fileData;

  if (!fileBytes) {
    // Fallback to root local storage/credentials in local multi-app dev
    const safeKey = path.basename(credential.storageKey);
    const localDiskPath = path.join(process.cwd(), "..", "storage", "credentials", safeKey);
    try {
      fileBytes = await fs.readFile(localDiskPath);
    } catch {
      fileBytes = null;
    }
  }

  if (!fileBytes) {
    return NextResponse.json({ error: "Stored file missing" }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(fileBytes), {
    status: 200,
    headers: {
      "Content-Type": credential.mimeType,
      "Content-Disposition": `inline; filename="${credential.fileName}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
