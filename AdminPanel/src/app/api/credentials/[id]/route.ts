import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/session";
import { getCredentialById } from "@/lib/ddb-queries";
import { readPrivateCredentialFile } from "@/lib/storage";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: "Administrator access required" },
      { status: 403 }
    );
  }

  const { id } = await params;
  const credential = await getCredentialById(id);
  if (!credential) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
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
