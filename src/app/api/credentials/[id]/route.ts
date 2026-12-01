import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import { readPrivateCredentialFile } from "@/lib/storage";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = await getAuthenticatedUser();

  if (!user || user.role !== "PROFESSIONAL") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const credential = await prisma.credential.findUnique({
    where: { id },
    include: {
      professional: { select: { userId: true } },
    },
  });

  if (!credential) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }

  if (user.id !== credential.professional.userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const fileBytes =
    credential.fileData ?? (await readPrivateCredentialFile(credential.storageKey));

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
