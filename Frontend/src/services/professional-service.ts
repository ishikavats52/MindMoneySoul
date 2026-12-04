import "server-only";
import {
  ddbDelete,
  ddbGet,
  ddbPut,
  ddbQuery,
  ddbTransact,
  ddbUpdate,
  newId,
  nowIso,
  TABLE_NAME,
} from "@/lib/db";
import {
  findUserByEmail,
  findUserByPhone,
  getProfessionalBundle,
  getProfessionalProfileByUserId,
} from "@/lib/ddb-queries";
import { hashPassword } from "@/lib/crypto";
import {
  normalizeIdentifier,
  professionalRegisterSchema,
} from "@/lib/validators";
import { savePrivateCredentialFile, validateUploadFile } from "@/lib/storage";
import { setUserSessionCookie } from "@/lib/session";
import type {
  ProfessionalProfile as UIProfessionalProfile,
  ConsultationMode,
  ProfessionalDesignation,
  VerificationStatus,
} from "@/types";
import type {
  BookingItem,
  NotificationItem,
  ProfessionalProfileItem,
  ServiceOfferingItem,
  UserItem,
} from "@/lib/db-types";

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
    return Array.isArray(parsed)
      ? parsed.filter((x) => typeof x === "string")
      : [];
  } catch {
    return [];
  }
}

function mapToUiProfile(
  p: ProfessionalProfileItem,
  services: ServiceOfferingItem[]
): UIProfessionalProfile {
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
    services: services
      .filter((s) => s.isActive)
      .map((s) => ({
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

export async function getApprovedPublicProfessionals(): Promise<
  UIProfessionalProfile[]
> {
  const rows = await ddbQuery<ProfessionalProfileItem>({
    indexName: "GSI2",
    pkValue: "PROF_STATUS#APPROVED",
    scanIndexForward: false,
  });

  const activeRows = rows.filter((p) => p.isUserActive !== false);
  activeRows.sort((a, b) => {
    if (a.isSampleProfile !== b.isSampleProfile) {
      return a.isSampleProfile ? 1 : -1;
    }
    return b.createdAt.localeCompare(a.createdAt);
  });

  return Promise.all(
    activeRows.map(async (p) => {
      const { services } = await getProfessionalBundle(p.id);
      return mapToUiProfile(p, services);
    })
  );
}

export async function getApprovedPublicProfessionalBySlug(
  slug: string
): Promise<UIProfessionalProfile | null> {
  const hits = await ddbQuery<ProfessionalProfileItem>({
    indexName: "GSI1",
    pkValue: `SLUG#${slug}`,
    limit: 1,
  });
  const p = hits[0];
  if (!p || p.verificationStatus !== "APPROVED" || !p.isUserActive) {
    return null;
  }

  const { services } = await getProfessionalBundle(p.id);
  return mapToUiProfile(p, services);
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

  const [existingEmail, existingPhone] = await Promise.all([
    findUserByEmail(email),
    findUserByPhone(phone),
  ]);
  if (existingEmail || existingPhone) {
    return {
      ok: false as const,
      status: 409,
      error:
        "An account with this email or mobile number already exists. Please sign in to check your application status.",
    };
  }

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
      return {
        ok: false as const,
        status: 400,
        error: check.error || "Invalid file",
      };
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
      return {
        ok: false as const,
        status: 400,
        error: rciCheck.error || "Invalid RCI file",
      };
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

  const userId = newId();
  const profId = newId();
  const slug = slugifyName(data.fullName);
  const consentId = newId();
  const now = nowIso();
  const cleanName = data.fullName.trim();

  const credentialRecords = [
    {
      id: newId(),
      type: "DEGREE",
      title: data.qualificationSummary.trim(),
      registrationNumber: null,
      stored: storedDegree,
    },
    {
      id: newId(),
      type: "IDENTITY_PROOF",
      title: "Government Identity Document",
      registrationNumber: null,
      stored: storedIdentity,
    },
    ...(storedRci
      ? [
          {
            id: newId(),
            type: "RCI_CERTIFICATE",
            title: "RCI Registration Certificate",
            registrationNumber: data.rciNumber?.trim() || null,
            stored: storedRci,
          },
        ]
      : []),
  ];

  await ddbTransact([
    {
      Put: {
        TableName: TABLE_NAME,
        Item: {
          PK: `USER#${userId}`,
          SK: "META",
          GSI1PK: `EMAIL#${email}`,
          GSI1SK: `USER#${userId}`,
          GSI2PK: "ROLE#PROFESSIONAL",
          GSI2SK: `${now}#${userId}`,
          id: userId,
          role: "PROFESSIONAL",
          name: cleanName,
          email,
          phone,
          passwordHash: hashPassword(data.password),
          emailVerified: false,
          phoneVerified: false,
          isActive: true,
          createdAt: now,
          updatedAt: now,
        },
        ConditionExpression: "attribute_not_exists(PK)",
      },
    },
    {
      Put: {
        TableName: TABLE_NAME,
        Item: {
          PK: `PHONE#${phone}`,
          SK: "USER_REF",
          userId,
        },
      },
    },
    {
      Put: {
        TableName: TABLE_NAME,
        Item: {
          PK: `USER#${userId}`,
          SK: "PROF_REF",
          professionalId: profId,
        },
      },
    },
    {
      Put: {
        TableName: TABLE_NAME,
        Item: {
          PK: `USER#${userId}`,
          SK: `CONSENT#${now}#${consentId}`,
          id: consentId,
          userId,
          policyVersion: "2026-11-30",
          termsVersion: "2026-11-30",
          acceptedPrivacy: true,
          acceptedTerms: true,
          acceptedNonEmergency: true,
          createdAt: now,
        },
      },
    },
    {
      Put: {
        TableName: TABLE_NAME,
        Item: {
          PK: `PROF#${profId}`,
          SK: "META",
          GSI1PK: `SLUG#${slug}`,
          GSI1SK: `PROF#${profId}`,
          GSI2PK: "PROF_STATUS#SUBMITTED",
          GSI2SK: `${now}#${profId}`,
          id: profId,
          userId,
          slug,
          fullName: cleanName,
          designation: data.designation,
          gender: null,
          avatarUrl: null,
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
          commissionOverridePercent: null,
          verificationStatus: "SUBMITTED",
          adminReviewNote: null,
          verifiedAt: null,
          verifiedByAdminId: null,
          isSampleProfile: false,
          isUserActive: true,
          createdAt: now,
          updatedAt: now,
        },
      },
    },
    ...data.modes.map((m) => {
      const svcId = newId();
      return {
        Put: {
          TableName: TABLE_NAME,
          Item: {
            PK: `PROF#${profId}`,
            SK: `SERVICE#${svcId}`,
            id: svcId,
            professionalId: profId,
            mode: m,
            title: modeLabels[m],
            durationMinutes: m === "CALL" ? 45 : m === "DOORSTEP" ? 60 : 50,
            feeInINR: m === "DOORSTEP" ? data.feeInINR + 700 : data.feeInINR,
            description: `${modeLabels[m]} with ${cleanName}`,
            availableDays: JSON.stringify(["Monday", "Wednesday", "Friday"]),
            isActive: true,
          },
        },
      };
    }),
    ...credentialRecords.map((cred) => ({
      Put: {
        TableName: TABLE_NAME,
        Item: {
          PK: `PROF#${profId}`,
          SK: `CRED#${cred.id}`,
          GSI1PK: `CRED#${cred.id}`,
          GSI1SK: "META",
          id: cred.id,
          professionalId: profId,
          userId,
          type: cred.type,
          title: cred.title,
          institution: null,
          registrationNumber: cred.registrationNumber,
          yearOfCompletion: null,
          fileName: cred.stored.fileName,
          mimeType: cred.stored.mimeType,
          fileSizeBytes: cred.stored.fileSizeBytes,
          storageKey: cred.stored.storageKey,
          s3Key: cred.stored.s3Key,
          status: "PENDING",
          reviewNote: null,
          createdAt: now,
          updatedAt: now,
        },
      },
    })),
  ]);

  await setUserSessionCookie({
    userId,
    role: "PROFESSIONAL",
    name: cleanName,
  });

  return {
    ok: true as const,
    applicationId: profId,
    verificationStatus: "SUBMITTED",
    redirectTo: "/professional/application-status",
  };
}

export async function getProfessionalPortalData(userId: string) {
  const prof = await getProfessionalProfileByUserId(userId);
  if (!prof) return null;

  const [bundle, user, bookings, notifications] = await Promise.all([
    getProfessionalBundle(prof.id),
    ddbGet<UserItem>(`USER#${userId}`, "META"),
    ddbQuery<BookingItem>({
      indexName: "GSI2",
      pkValue: `PROF_BOOKINGS#${prof.id}`,
      scanIndexForward: false,
      limit: 30,
    }),
    ddbQuery<NotificationItem>({
      pkValue: `USER#${userId}`,
      skPrefix: "NOTIF#",
      scanIndexForward: false,
      limit: 15,
    }),
  ]);

  if (!bundle.profile) return null;

  return {
    ...bundle.profile,
    user: {
      email: user?.email || null,
      phone: user?.phone || null,
      name: user?.name || bundle.profile.fullName,
      createdAt: user?.createdAt || bundle.profile.createdAt,
    },
    credentials: bundle.credentials,
    services: bundle.services,
    availabilityRules: bundle.availabilityRules,
    availabilityOverrides: bundle.availabilityOverrides,
    bookings: bookings.map((b) => ({
      ...b,
      customer: { name: b.customerName },
    })),
    ledgerEntries: bundle.ledgerEntries.map((entry) => ({
      ...entry,
      booking: {
        bookingRef: entry.bookingRef,
        scheduledDate: entry.scheduledDate,
        mode: entry.mode,
      },
    })),
    settlements: bundle.settlements,
    notifications,
  };
}

export async function updateProfessionalProfileDetails(
  userId: string,
  input: {
    bio: string;
    therapeuticApproach: string;
    languages: string[];
    specialties: string[];
    city: string;
    gender?: string;
    officeAddress?: string;
    doorstepCoverage?: string[];
  }
) {
  const prof = await getProfessionalProfileByUserId(userId);
  if (!prof) throw new Error("Profile not found");

  return ddbUpdate({
    pk: prof.PK,
    sk: "META",
    updates: {
      bio: input.bio.trim(),
      therapeuticApproach: input.therapeuticApproach.trim(),
      languages: JSON.stringify(input.languages),
      specialties: JSON.stringify(input.specialties),
      city: input.city.trim(),
      gender: input.gender || null,
      officeAddress: input.officeAddress?.trim() || null,
      doorstepCoverage: JSON.stringify(input.doorstepCoverage || []),
      updatedAt: nowIso(),
    },
  });
}

export async function upsertProfessionalService(
  userId: string,
  input: {
    id?: string;
    mode: ConsultationMode;
    title: string;
    durationMinutes: number;
    feeInINR: number;
    description: string;
    availableDays: string[];
    isActive: boolean;
  }
) {
  const prof = await getProfessionalProfileByUserId(userId);
  if (!prof) throw new Error("Profile not found");

  const svcId = input.id || newId();
  await ddbPut({
    PK: `PROF#${prof.id}`,
    SK: `SERVICE#${svcId}`,
    id: svcId,
    professionalId: prof.id,
    mode: input.mode,
    title: input.title.trim(),
    durationMinutes: input.durationMinutes,
    feeInINR: input.feeInINR,
    description: input.description.trim(),
    availableDays: JSON.stringify(input.availableDays),
    isActive: input.isActive,
  });

  const { services } = await getProfessionalBundle(prof.id);
  const activeFees = services.filter((s) => s.isActive).map((s) => s.feeInINR);
  if (activeFees.length > 0) {
    await ddbUpdate({
      pk: prof.PK,
      sk: "META",
      updates: {
        startingFeeInINR: Math.min(...activeFees),
        updatedAt: nowIso(),
      },
    });
  }
}

export async function addProfessionalAvailabilityRule(
  userId: string,
  input: {
    dayOfWeek: string;
    startTime: string;
    endTime: string;
    slotDurationMinutes: number;
    bufferMinutes: number;
    modes: string[];
  }
) {
  const prof = await getProfessionalProfileByUserId(userId);
  if (!prof) throw new Error("Profile not found");

  const id = newId();
  const item = {
    PK: `PROF#${prof.id}`,
    SK: `RULE#${id}`,
    id,
    professionalId: prof.id,
    dayOfWeek: input.dayOfWeek,
    startTime: input.startTime,
    endTime: input.endTime,
    slotDurationMinutes: input.slotDurationMinutes,
    bufferMinutes: input.bufferMinutes,
    modes: JSON.stringify(input.modes),
    isActive: true,
  };
  await ddbPut(item);
  return item;
}

export async function deleteProfessionalAvailabilityRule(
  userId: string,
  ruleId: string
) {
  const prof = await getProfessionalProfileByUserId(userId);
  if (!prof) throw new Error("Profile not found");
  await ddbDelete(`PROF#${prof.id}`, `RULE#${ruleId}`);
}

export async function upsertProfessionalOverride(
  userId: string,
  input: { date: string; isAvailable: boolean; reason?: string }
) {
  const prof = await getProfessionalProfileByUserId(userId);
  if (!prof) throw new Error("Profile not found");

  const existing = await ddbGet<{ id: string }>(
    `PROF#${prof.id}`,
    `OVERRIDE#${input.date}`
  );
  const item = {
    PK: `PROF#${prof.id}`,
    SK: `OVERRIDE#${input.date}`,
    id: existing?.id || newId(),
    professionalId: prof.id,
    date: input.date,
    isAvailable: input.isAvailable,
    reason: input.reason?.trim() || null,
  };
  await ddbPut(item);
  return item;
}
