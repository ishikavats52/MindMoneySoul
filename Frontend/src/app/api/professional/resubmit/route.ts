import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import { savePrivateCredentialFile, validateUploadFile } from "@/lib/storage";

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user || user.role !== "PROFESSIONAL" || !user.professionalProfile) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (
    user.professionalProfile.verificationStatus !== "NEEDS_MORE_INFO" &&
    user.professionalProfile.verificationStatus !== "DRAFT"
  ) {
    return NextResponse.json(
      { error: "Resubmission is only available when additional information is requested." },
      { status: 400 }
    );
  }

  try {
    const formData = await request.formData();
    const note = String(formData.get("resubmissionNote") ?? "").trim();
    const additionalFile = formData.get("additionalFile");
    const docTitle = String(formData.get("documentTitle") ?? "Supplemental Verification Document").trim();

    if (additionalFile instanceof File && additionalFile.size > 0) {
      const check = validateUploadFile(additionalFile);
      if (!check.valid) {
        return NextResponse.json({ error: check.error }, { status: 400 });
      }
      const stored = await savePrivateCredentialFile(additionalFile);
      await prisma.credential.create({
        data: {
          professionalId: user.professionalProfile.id,
          type: "DEGREE",
          title: docTitle,
          fileName: stored.fileName,
          mimeType: stored.mimeType,
          fileSizeBytes: stored.fileSizeBytes,
          storageKey: stored.storageKey,
          fileData: stored.fileBuffer,
          status: "PENDING",
          reviewNote: note || null,
        },
      });
    }

    await prisma.professionalProfile.update({
      where: { id: user.professionalProfile.id },
      data: {
        verificationStatus: "SUBMITTED",
        adminReviewNote: note
          ? `Applicant note on resubmission: ${note}`
          : "Resubmitted for administrator verification.",
      },
    });

    return NextResponse.json({
      ok: true,
      verificationStatus: "SUBMITTED",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process resubmission." },
      { status: 400 }
    );
  }
}
