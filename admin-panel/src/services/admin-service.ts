import "server-only";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { verifyPassword } from "@/lib/crypto";
import { checkRateLimit } from "@/lib/rate-limit";
import { setAdminSessionCookie } from "@/lib/session";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

const adminDecisionSchema = z.object({
  verificationStatus: z.enum([
    "UNDER_REVIEW",
    "APPROVED",
    "NEEDS_MORE_INFO",
    "REJECTED",
    "SUSPENDED",
  ]),
  reviewNote: z.string().max(800).optional(),
  verifyAllCredentials: z.boolean().optional(),
});

export async function loginAdminWithPassword(rawInput: unknown) {
  const parsed = loginSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false as const,
      status: 400,
      error: parsed.error.issues[0]?.message || "Invalid credentials",
    };
  }

  const email = parsed.data.email.trim().toLowerCase();
  const rl = checkRateLimit(`admin:login:${email}`, 6, 15 * 60 * 1000);
  if (!rl.allowed) {
    return {
      ok: false as const,
      status: 429,
      error: `Too many admin login attempts. Wait ${rl.retryAfterSeconds}s.`,
    };
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (
    !user ||
    !user.passwordHash ||
    (user.role !== "ADMIN" && user.role !== "SUPER_ADMIN")
  ) {
    return { ok: false as const, status: 401, error: "Invalid administrator credentials." };
  }

  if (!verifyPassword(parsed.data.password, user.passwordHash)) {
    return { ok: false as const, status: 401, error: "Invalid administrator credentials." };
  }

  if (!user.isActive) {
    return { ok: false as const, status: 403, error: "Administrator account is inactive." };
  }

  await setAdminSessionCookie({
    userId: user.id,
    role: user.role,
    name: user.name,
  });

  await prisma.adminAuditLog.create({
    data: {
      actorUserId: user.id,
      actorEmail: user.email || email,
      action: "ADMIN_LOGIN",
      targetType: "ADMIN_SESSION",
      targetId: user.id,
      summary: "Administrator signed into the standalone verification portal.",
    },
  });

  return { ok: true as const, redirectTo: "/dashboard" };
}

export async function getAdminOverviewData() {
  const [
    totalCustomers,
    totalProfessionals,
    pendingQueueCount,
    approvedProfessionalsCount,
    needsMoreInfoCount,
    totalBookings,
    recentProfessionals,
    recentLogs,
  ] = await Promise.all([
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.professionalProfile.count(),
    prisma.professionalProfile.count({
      where: { verificationStatus: { in: ["SUBMITTED", "UNDER_REVIEW"] } },
    }),
    prisma.professionalProfile.count({
      where: { verificationStatus: "APPROVED" },
    }),
    prisma.professionalProfile.count({
      where: { verificationStatus: "NEEDS_MORE_INFO" },
    }),
    prisma.booking.count(),
    prisma.professionalProfile.findMany({
      include: {
        user: { select: { email: true, phone: true, createdAt: true } },
        credentials: { select: { id: true, type: true, status: true } },
      },
      orderBy: [{ createdAt: "desc" }],
      take: 10,
    }),
    prisma.adminAuditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 12,
    }),
  ]);

  return {
    metrics: {
      totalCustomers,
      totalProfessionals,
      pendingQueueCount,
      approvedProfessionalsCount,
      needsMoreInfoCount,
      totalBookings,
    },
    recentProfessionals,
    recentLogs,
  };
}

export async function getAdminProfessionalsList(statusFilter?: string) {
  return prisma.professionalProfile.findMany({
    where:
      statusFilter && statusFilter !== "ALL"
        ? { verificationStatus: statusFilter as never }
        : undefined,
    include: {
      user: { select: { email: true, phone: true, isActive: true, createdAt: true } },
      credentials: { select: { id: true, type: true, status: true, fileName: true } },
      services: { select: { mode: true, feeInINR: true } },
    },
    orderBy: [{ createdAt: "desc" }],
  });
}

export async function getAdminProfessionalDetail(profileId: string) {
  return prisma.professionalProfile.findUnique({
    where: { id: profileId },
    include: {
      user: { select: { id: true, email: true, phone: true, isActive: true, createdAt: true } },
      credentials: { orderBy: { createdAt: "asc" } },
      services: true,
    },
  });
}

export async function applyAdminVerificationDecision(
  profileId: string,
  adminUser: { id: string; email: string | null },
  rawInput: unknown
) {
  const parsed = adminDecisionSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false as const,
      status: 400,
      error: parsed.error.issues[0]?.message || "Invalid verification decision",
    };
  }

  const { verificationStatus, reviewNote, verifyAllCredentials } = parsed.data;

  if (
    (verificationStatus === "NEEDS_MORE_INFO" ||
      verificationStatus === "REJECTED" ||
      verificationStatus === "SUSPENDED") &&
    (!reviewNote || reviewNote.trim().length < 5)
  ) {
    return {
      ok: false as const,
      status: 400,
      error: "Please include a clear review note explaining this decision.",
    };
  }

  const existing = await prisma.professionalProfile.findUnique({
    where: { id: profileId },
    select: { id: true, fullName: true, verificationStatus: true },
  });
  if (!existing) {
    return { ok: false as const, status: 404, error: "Professional application not found." };
  }

  const updated = await prisma.$transaction(async (tx) => {
    const profile = await tx.professionalProfile.update({
      where: { id: profileId },
      data: {
        verificationStatus,
        adminReviewNote: reviewNote?.trim() || null,
        verifiedAt: verificationStatus === "APPROVED" ? new Date() : null,
        verifiedByAdminId: verificationStatus === "APPROVED" ? adminUser.id : null,
        nextAvailableSlot:
          verificationStatus === "APPROVED" ? "Next Slot Tomorrow" : "Pending Verification",
      },
    });

    if (verificationStatus === "APPROVED" && verifyAllCredentials !== false) {
      await tx.credential.updateMany({
        where: { professionalId: profileId },
        data: { status: "VERIFIED" },
      });
    } else if (verificationStatus === "REJECTED") {
      await tx.credential.updateMany({
        where: { professionalId: profileId },
        data: { status: "REJECTED", reviewNote: reviewNote?.trim() || null },
      });
    }

    await tx.adminAuditLog.create({
      data: {
        actorUserId: adminUser.id,
        actorEmail: adminUser.email || "admin@mindmoneysoul.in",
        action: `PROFESSIONAL_${verificationStatus}`,
        targetType: "PROFESSIONAL_PROFILE",
        targetId: profileId,
        summary: `Changed ${existing.fullName} status from ${existing.verificationStatus} to ${verificationStatus}.`,
        metadata: JSON.stringify({
          previousStatus: existing.verificationStatus,
          newStatus: verificationStatus,
          reviewNote: reviewNote?.trim() || null,
        }),
      },
    });

    return profile;
  });

  return { ok: true as const, profile: updated };
}

export async function getAdminCustomersList() {
  return prisma.user.findMany({
    where: { role: "CUSTOMER" },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      isActive: true,
      createdAt: true,
      customerProfile: {
        select: {
          preferredLanguage: true,
          city: true,
          onboardingCompleted: true,
        },
      },
      _count: { select: { customerBookings: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getAdminAuditLogs() {
  return prisma.adminAuditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });
}
