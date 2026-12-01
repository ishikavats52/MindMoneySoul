import "server-only";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/crypto";
import {
  normalizeIdentifier,
  professionalRegisterSchema,
} from "@/lib/validators";
import {
  savePrivateCredentialFile,
  validateUploadFile,
} from "@/lib/storage";
import { setUserSessionCookie } from "@/lib/session";
import type {
  ProfessionalProfile as UIProfessionalProfile,
  ConsultationMode,
  ProfessionalDesignation,
  VerificationStatus,
} from "@/types";

function slugifyName(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base}-${suffix}`;
}

function safeJsonArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export async function getApprovedPublicProfessionals(): Promise<UIProfessionalProfile[]> {
  const rows = await prisma.professionalProfile.findMany({
    where: {
      verificationStatus: "APPROVED",
      user: { isActive: true },
    },
    include: {
      services: { where: { isActive: true } },
    },
    orderBy: [{ isSampleProfile: "asc" }, { createdAt: "desc" }],
  });

  return rows.map((p) => ({
    id: p.id,
    slug: p.slug,
    fullName: p.fullName,
    title: p.designation as ProfessionalDesignation,
    avatarUrl:
      p.avatarUrl ||
      "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=600&q=80",
    experienceYears: p.experienceYears,
    qualificationSummary: p.qualificationSummary,
    languages: safeJsonArray(p.languages),
    city: p.city,
    verificationStatus: p.verificationStatus as VerificationStatus,
    isRciRegistered: p.isRciRegistered,
    rciNumber: p.rciNumber ?? undefined,
    bio: p.bio,
    therapeuticApproach: p.therapeuticApproach,
    specialties: safeJsonArray(p.specialties),
    services: p.services.map((s) => ({
      mode: s.mode as ConsultationMode,
      title: s.title,
      durationMinutes: s.durationMinutes,
      feeInINR: s.feeInINR,
      description: s.description,
      availableDays: safeJsonArray(s.availableDays),
    })),
    reviewCount: 0,
    startingFee: p.startingFeeInINR,
    nextAvailableSlot: p.nextAvailableSlot,
    officeAddress: p.officeAddress ?? undefined,
    doorstepCoverage: safeJsonArray(p.doorstepCoverage),
    isMock: p.isSampleProfile as true,
  }));
}

export async function getApprovedPublicProfessionalBySlug(
  slug: string
): Promise<UIProfessionalProfile | null> {
  const p = await prisma.professionalProfile.findFirst({
    where: {
      slug,
      verificationStatus: "APPROVED",
      user: { isActive: true },
    },
    include: {
      services: { where: { isActive: true } },
    },
  });

  if (!p) return null;

  return {
    id: p.id,
    slug: p.slug,
    fullName: p.fullName,
    title: p.designation as ProfessionalDesignation,
    avatarUrl:
      p.avatarUrl ||
      "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=600&q=80",
    experienceYears: p.experienceYears,
    qualificationSummary: p.qualificationSummary,
    languages: safeJsonArray(p.languages),
    city: p.city,
    verificationStatus: p.verificationStatus as VerificationStatus,
    isRciRegistered: p.isRciRegistered,
    rciNumber: p.rciNumber ?? undefined,
    bio: p.bio,
    therapeuticApproach: p.therapeuticApproach,
    specialties: safeJsonArray(p.specialties),
    services: p.services.map((s) => ({
      mode: s.mode as ConsultationMode,
      title: s.title,
      durationMinutes: s.durationMinutes,
      feeInINR: s.feeInINR,
      description: s.description,
      availableDays: safeJsonArray(s.availableDays),
    })),
    reviewCount: 0,
    startingFee: p.startingFeeInINR,
    nextAvailableSlot: p.nextAvailableSlot,
    officeAddress: p.officeAddress ?? undefined,
    doorstepCoverage: safeJsonArray(p.doorstepCoverage),
    isMock: p.isSampleProfile as true,
  };
}

export async function registerProfessionalApplication(formData: FormData) {
  const rawPayload = {
    fullName: String(formData.get("fullName") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    password: String(formData.get("password") ?? ""),
    designation: String(formData.get("designation") ?? ""),
    experienceYears: Number(formData.get("experienceYears") ?? 0),
    qualificationSummary: String(formData.get("qualificationSummary") ?? ""),
    isRciRegistered: formData.get("isRciRegistered") === "true",
    rciNumber: String(formData.get("rciNumber") ?? ""),
    languages: JSON.parse(String(formData.get("languages") ?? "[]")),
    specialties: JSON.parse(String(formData.get("specialties") ?? "[]")),
    city: String(formData.get("city") ?? ""),
    bio: String(formData.get("bio") ?? ""),
    therapeuticApproach: String(formData.get("therapeuticApproach") ?? ""),
    modes: JSON.parse(String(formData.get("modes") ?? "[]")),
    feeInINR: Number(formData.get("feeInINR") ?? 1200),
    officeAddress: String(formData.get("officeAddress") ?? ""),
    doorstepCoverage: String(formData.get("doorstepCoverage") ?? ""),
    privateHomeAddress: String(formData.get("privateHomeAddress") ?? ""),
    acceptedVerificationPolicy:
      formData.get("acceptedVerificationPolicy") === "true",
  };

  const parsed = professionalRegisterSchema.safeParse(rawPayload);
  if (!parsed.success) {
    return {
      ok: false as const,
      status: 400,
      error: parsed.error.issues[0]?.message || "Validation failed",
      issues: parsed.error.issues,
    };
  }

  const data = parsed.data;
  const email = data.email.trim().toLowerCase();
  const phone = normalizeIdentifier(data.phone, "PHONE");

  const existing = await prisma.user.findFirst({
    where: { OR: [{ email }, { phone }] },
  });
  if (existing) {
    return {
      ok: false as const,
      status: 409,
      error:
        "An account with this email or mobile number already exists. Please sign in to check your application status.",
    };
  }

  // Validate required uploaded files
  const degreeFile = formData.get("degreeFile");
  const identityFile = formData.get("identityFile");
  const rciFile = formData.get("rciFile");

  if (!(degreeFile instanceof File) || !(identityFile instanceof File)) {
    return {
      ok: false as const,
      status: 400,
      error:
        "Both your highest academic degree certificate and government identity proof are required.",
    };
  }

  for (const f of [degreeFile, identityFile]) {
    const check = validateUploadFile(f);
    if (!check.valid) {
      return { ok: false as const, status: 400, error: check.error || "Invalid file" };
    }
  }

  if (data.isRciRegistered) {
    if (!(rciFile instanceof File)) {
      return {
        ok: false as const,
        status: 400,
        error: "Please upload your RCI Central Rehabilitation Register certificate.",
      };
    }
    const rciCheck = validateUploadFile(rciFile);
    if (!rciCheck.valid) {
      return { ok: false as const, status: 400, error: rciCheck.error || "Invalid RCI file" };
    }
  }

  const storedDegree = await savePrivateCredentialFile(degreeFile);
  const storedIdentity = await savePrivateCredentialFile(identityFile);
  const storedRci =
    data.isRciRegistered && rciFile instanceof File
      ? await savePrivateCredentialFile(rciFile)
      : null;

  const modeLabels: Record<ConsultationMode, string> = {
    CALL: "Counselling on Call (Audio)",
    ONLINE_VIDEO: "Online Video Therapy",
    IN_OFFICE: "In-Clinic Consultation",
    DOORSTEP: "Doorstep Home Consultation",
  };

  const doorstepList = data.doorstepCoverage
    ? data.doorstepCoverage
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const createdUser = await prisma.user.create({
    data: {
      role: "PROFESSIONAL",
      name: data.fullName.trim(),
      email,
      phone,
      passwordHash: hashPassword(data.password),
      emailVerified: false,
      phoneVerified: false,
      isActive: true,
      consentRecords: {
        create: {
          policyVersion: "2026-11-30",
          termsVersion: "2026-11-30",
          acceptedPrivacy: true,
          acceptedTerms: true,
          acceptedNonEmergency: true,
        },
      },
      professionalProfile: {
        create: {
          slug: slugifyName(data.fullName),
          fullName: data.fullName.trim(),
          designation: data.designation,
          experienceYears: data.experienceYears,
          qualificationSummary: data.qualificationSummary.trim(),
          bio: data.bio.trim(),
          therapeuticApproach: data.therapeuticApproach.trim(),
          languages: JSON.stringify(data.languages),
          specialties: JSON.stringify(data.specialties),
          city: data.city.trim(),
          officeAddress: data.officeAddress?.trim() || null,
          doorstepCoverage: JSON.stringify(doorstepList),
          privateHomeAddress: data.privateHomeAddress?.trim() || null,
          isRciRegistered: data.isRciRegistered,
          rciNumber: data.isRciRegistered ? data.rciNumber?.trim() || null : null,
          startingFeeInINR: data.feeInINR,
          nextAvailableSlot: "Available Upon Approval",
          verificationStatus: "SUBMITTED",
          isSampleProfile: false,
          services: {
            create: data.modes.map((m) => ({
              mode: m,
              title: modeLabels[m],
              durationMinutes: m === "CALL" ? 45 : m === "DOORSTEP" ? 60 : 50,
              feeInINR: m === "DOORSTEP" ? data.feeInINR + 700 : data.feeInINR,
              description: `${modeLabels[m]} with ${data.fullName.trim()}`,
              availableDays: JSON.stringify(["Monday", "Wednesday", "Friday"]),
            })),
          },
          credentials: {
            create: [
              {
                type: "DEGREE",
                title: data.qualificationSummary.trim(),
                fileName: storedDegree.fileName,
                mimeType: storedDegree.mimeType,
                fileSizeBytes: storedDegree.fileSizeBytes,
                storageKey: storedDegree.storageKey,
                fileData: storedDegree.fileBuffer,
                status: "PENDING",
              },
              {
                type: "IDENTITY_PROOF",
                title: "Government Identity Document",
                fileName: storedIdentity.fileName,
                mimeType: storedIdentity.mimeType,
                fileSizeBytes: storedIdentity.fileSizeBytes,
                storageKey: storedIdentity.storageKey,
                fileData: storedIdentity.fileBuffer,
                status: "PENDING",
              },
              ...(storedRci
                ? [
                    {
                      type: "RCI_CERTIFICATE" as const,
                      title: "RCI Registration Certificate",
                      registrationNumber: data.rciNumber?.trim() || null,
                      fileName: storedRci.fileName,
                      mimeType: storedRci.mimeType,
                      fileSizeBytes: storedRci.fileSizeBytes,
                      storageKey: storedRci.storageKey,
                      fileData: storedRci.fileBuffer,
                      status: "PENDING" as const,
                    },
                  ]
                : []),
            ],
          },
        },
      },
    },
    include: { professionalProfile: true },
  });

  await setUserSessionCookie({
    userId: createdUser.id,
    role: "PROFESSIONAL",
    name: createdUser.name,
  });

  return {
    ok: true as const,
    applicationId: createdUser.professionalProfile?.id,
    verificationStatus: "SUBMITTED",
    redirectTo: "/professional/application-status",
  };
}

export async function getProfessionalPortalData(userId: string) {
  return prisma.professionalProfile.findUnique({
    where: { userId },
    include: {
      user: { select: { email: true, phone: true, name: true, createdAt: true } },
      credentials: { orderBy: { createdAt: "desc" } },
      services: true,
      availabilityRules: true,
      bookings: {
        include: {
          customer: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 15,
      },
    },
  });
}
