import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/session";
import { ddbPut, ddbUpdate, newId, nowIso } from "@/lib/db";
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
      {
        error:
          "Resubmission is only available when additional information is requested.",
      },
      { status: 400 }
    );
  }

  try {
    const formData = await request.formData();
    const note = String(formData.get("resubmissionNote") ?? "").trim();
    const additionalFile = formData.get("additionalFile");
    const docTitle = String(
      formData.get("documentTitle") ?? "Supplemental Verification Document"
    ).trim();
    const now = nowIso();
    const profId = user.professionalProfile.id;

    if (additionalFile instanceof File && additionalFile.size > 0) {
      const check = validateUploadFile(additionalFile);
      if (!check.valid) {
        return NextResponse.json({ error: check.error }, { status: 400 });
      }
      const stored = await savePrivateCredentialFile(additionalFile);
      const credId = newId();
      await ddbPut({
        PK: `PROF#${profId}`,
        SK: `CRED#${credId}`,
        GSI1PK: `CRED#${credId}`,
        GSI1SK: "META",
        id: credId,
        professionalId: profId,
        userId: user.id,
        type: "DEGREE",
        title: docTitle,
        institution: null,
        registrationNumber: null,
        yearOfCompletion: null,
        fileName: stored.fileName,
        mimeType: stored.mimeType,
        fileSizeBytes: stored.fileSizeBytes,
        storageKey: stored.storageKey,
        s3Key: stored.s3Key,
        status: "PENDING",
        reviewNote: note || null,
        createdAt: now,
        updatedAt: now,
      });
    }

    await ddbUpdate({
      pk: `PROF#${profId}`,
      sk: "META",
      updates: {
        GSI2PK: "PROF_STATUS#SUBMITTED",
        verificationStatus: "SUBMITTED",
        adminReviewNote: note
          ? `Applicant note on resubmission: ${note}`
          : "Resubmitted for administrator verification.",
        updatedAt: now,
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
