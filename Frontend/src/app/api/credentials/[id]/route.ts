import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/session";
import { ddbQuery } from "@/lib/db";
import { readPrivateCredentialFile } from "@/lib/storage";
import type { CredentialItem } from "@/lib/db-types";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = await getAuthenticatedUser();

  if (!user || user.role !== "PROFESSIONAL") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const hits = await ddbQuery<CredentialItem>({
    indexName: "GSI1",
    pkValue: `CRED#${id}`,
    limit: 1,
  });
  const credential = hits[0];

  if (!credential) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  if (user.id !== credential.userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const fileBytes = await readPrivateCredentialFile(
    credential.storageKey,
    credential.s3Key
  );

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
