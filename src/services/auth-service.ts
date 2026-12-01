import "server-only";
import { prisma } from "@/lib/db";
import {
  generateNumericOtp,
  hashOtpCode,
  verifyOtpHash,
  verifyPassword,
} from "@/lib/crypto";
import {
  normalizeIdentifier,
  requestOtpSchema,
  verifyOtpSchema,
  passwordLoginSchema,
} from "@/lib/validators";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  setUserSessionCookie,
  setAdminSessionCookie,
} from "@/lib/session";

export async function requestCustomerOtp(rawInput: unknown) {
  const parsed = requestOtpSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false as const,
      status: 400,
      error: parsed.error.issues[0]?.message || "Invalid input",
    };
  }

  const { channel, purpose } = parsed.data;
  const identifier = normalizeIdentifier(parsed.data.identifier, channel);

  const rl = checkRateLimit(`otp:req:${identifier}`, 5, 10 * 60 * 1000);
  if (!rl.allowed) {
    return {
      ok: false as const,
      status: 429,
      error: `Too many OTP requests. Please wait ${rl.retryAfterSeconds} seconds.`,
    };
  }

  // Check existence rules cleanly
  const existingUser = await prisma.user.findFirst({
    where: channel === "EMAIL" ? { email: identifier } : { phone: identifier },
    select: { id: true, role: true, isActive: true },
  });

  if (purpose === "SIGN_UP" && existingUser) {
    return {
      ok: false as const,
      status: 409,
      error:
        "An account with this contact already exists. Please switch to Sign In.",
    };
  }

  if (purpose === "SIGN_IN") {
    if (!existingUser) {
      return {
        ok: false as const,
        status: 404,
        error:
          "No customer account found with this contact. Please sign up first.",
      };
    }
    if (existingUser.role !== "CUSTOMER") {
      return {
        ok: false as const,
        status: 403,
        error:
          "This contact belongs to a practitioner or admin account. Please use the corresponding login portal.",
      };
    }
    if (!existingUser.isActive) {
      return {
        ok: false as const,
        status: 403,
        error: "This account has been deactivated. Contact support for help.",
      };
    }
  }

  const code = generateNumericOtp();
  const codeHash = hashOtpCode(identifier, purpose, code);
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  // Invalidate previous unconsumed challenges for this identifier+purpose
  await prisma.otpChallenge.updateMany({
    where: {
      identifier,
      purpose,
      consumedAt: null,
    },
    data: {
      consumedAt: new Date(),
    },
  });

  await prisma.otpChallenge.create({
    data: {
      identifier,
      channel,
      purpose,
      codeHash,
      expiresAt,
    },
  });

  // Never simulate/expose OTP in real production environments
  const allowDevPreview =
    process.env.NODE_ENV !== "production" &&
    process.env.OTP_DELIVERY_MODE === "dev-preview";

  if (allowDevPreview) {
    console.info(`[DEV OTP PREVIEW] ${channel} ${identifier} (${purpose}): ${code}`);
  }

  return {
    ok: true as const,
    identifier,
    channel,
    expiresInSeconds: 600,
    ...(allowDevPreview ? { devOtpPreview: code } : {}),
  };
}

export async function verifyCustomerOtp(
  rawInput: unknown,
  meta?: { ipAddress?: string; userAgent?: string }
) {
  const parsed = verifyOtpSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false as const,
      status: 400,
      error: parsed.error.issues[0]?.message || "Invalid verification payload",
    };
  }

  const { channel, purpose, code, name, ageConfirmed, acceptedPrivacy, acceptedTerms, acceptedNonEmergency } =
    parsed.data;
  const identifier = normalizeIdentifier(parsed.data.identifier, channel);

  const rl = checkRateLimit(`otp:ver:${identifier}`, 10, 10 * 60 * 1000);
  if (!rl.allowed) {
    return {
      ok: false as const,
      status: 429,
      error: `Too many verification attempts. Try again in ${rl.retryAfterSeconds} seconds.`,
    };
  }

  const challenge = await prisma.otpChallenge.findFirst({
    where: {
      identifier,
      purpose,
      consumedAt: null,
    },
    orderBy: { createdAt: "desc" },
  });

  if (!challenge) {
    return {
      ok: false as const,
      status: 400,
      error: "Verification code expired or not found. Request a fresh OTP.",
    };
  }

  if (challenge.expiresAt < new Date()) {
    return {
      ok: false as const,
      status: 400,
      error: "This verification code has expired. Please request a new one.",
    };
  }

  if (challenge.attempts >= challenge.maxAttempts) {
    return {
      ok: false as const,
      status: 429,
      error: "Maximum OTP attempts reached. Please request a new code.",
    };
  }

  const isMatch = verifyOtpHash(identifier, purpose, code, challenge.codeHash);
  if (!isMatch) {
    await prisma.otpChallenge.update({
      where: { id: challenge.id },
      data: { attempts: { increment: 1 } },
    });
    return {
      ok: false as const,
      status: 400,
      error: "Incorrect verification code. Please check and try again.",
    };
  }

  if (purpose === "SIGN_UP") {
    if (!name || name.trim().length < 2) {
      return {
        ok: false as const,
        status: 400,
        error: "Please provide your preferred name.",
      };
    }
    if (!ageConfirmed || !acceptedPrivacy || !acceptedTerms || !acceptedNonEmergency) {
      return {
        ok: false as const,
        status: 400,
        error:
          "Please confirm your age eligibility (18+) and accept the Privacy Policy, Terms, and Non-Emergency Notice.",
      };
    }

    const existing = await prisma.user.findFirst({
      where: channel === "EMAIL" ? { email: identifier } : { phone: identifier },
    });
    if (existing) {
      return {
        ok: false as const,
        status: 409,
        error: "An account already exists for this contact.",
      };
    }

    const created = await prisma.$transaction(async (tx) => {
      await tx.otpChallenge.update({
        where: { id: challenge.id },
        data: { consumedAt: new Date() },
      });

      return tx.user.create({
        data: {
          role: "CUSTOMER",
          name: name.trim(),
          email: channel === "EMAIL" ? identifier : null,
          phone: channel === "PHONE" ? identifier : null,
          emailVerified: channel === "EMAIL",
          phoneVerified: channel === "PHONE",
          customerProfile: {
            create: {
              ageConfirmed: true,
              preferredLanguage: "English",
              timezone: "Asia/Kolkata",
              onboardingCompleted: false,
            },
          },
          consentRecords: {
            create: {
              policyVersion: "2026-11-30",
              termsVersion: "2026-11-30",
              acceptedPrivacy: true,
              acceptedTerms: true,
              acceptedNonEmergency: true,
              ipAddress: meta?.ipAddress ?? null,
              userAgent: meta?.userAgent ?? null,
            },
          },
        },
      });
    });

    await setUserSessionCookie({
      userId: created.id,
      role: "CUSTOMER",
      name: created.name,
    });

    return {
      ok: true as const,
      redirectTo: "/onboarding",
      user: { id: created.id, name: created.name, role: created.role },
    };
  }

  // SIGN_IN
  const user = await prisma.user.findFirst({
    where: channel === "EMAIL" ? { email: identifier } : { phone: identifier },
    include: { customerProfile: true },
  });

  if (!user || user.role !== "CUSTOMER" || !user.isActive) {
    return {
      ok: false as const,
      status: 404,
      error: "Customer account not found or inactive.",
    };
  }

  await prisma.otpChallenge.update({
    where: { id: challenge.id },
    data: { consumedAt: new Date() },
  });

  await setUserSessionCookie({
    userId: user.id,
    role: "CUSTOMER",
    name: user.name,
  });

  const redirectTo = user.customerProfile?.onboardingCompleted
    ? "/dashboard"
    : "/onboarding";

  return {
    ok: true as const,
    redirectTo,
    user: { id: user.id, name: user.name, role: user.role },
  };
}

export async function loginProfessionalWithPassword(rawInput: unknown) {
  const parsed = passwordLoginSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false as const,
      status: 400,
      error: parsed.error.issues[0]?.message || "Invalid credentials",
    };
  }

  const email = parsed.data.email.trim().toLowerCase();
  const rl = checkRateLimit(`prof:login:${email}`, 8, 15 * 60 * 1000);
  if (!rl.allowed) {
    return {
      ok: false as const,
      status: 429,
      error: `Too many login attempts. Please wait ${rl.retryAfterSeconds} seconds.`,
    };
  }

  const user = await prisma.user.findUnique({
    where: { email },
    include: { professionalProfile: true },
  });

  if (!user || !user.passwordHash || user.role !== "PROFESSIONAL") {
    return {
      ok: false as const,
      status: 401,
      error: "Invalid practitioner email or password.",
    };
  }

  if (!verifyPassword(parsed.data.password, user.passwordHash)) {
    return {
      ok: false as const,
      status: 401,
      error: "Invalid practitioner email or password.",
    };
  }

  if (!user.isActive) {
    return {
      ok: false as const,
      status: 403,
      error: "This practitioner account is deactivated.",
    };
  }

  await setUserSessionCookie({
    userId: user.id,
    role: "PROFESSIONAL",
    name: user.name,
  });

  const status = user.professionalProfile?.verificationStatus || "SUBMITTED";
  const redirectTo =
    status === "APPROVED"
      ? "/professional/dashboard"
      : "/professional/application-status";

  return {
    ok: true as const,
    redirectTo,
    verificationStatus: status,
  };
}

export async function loginAdminWithPassword(rawInput: unknown) {
  const parsed = passwordLoginSchema.safeParse(rawInput);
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
      error: `Too many admin login attempts. Please wait ${rl.retryAfterSeconds} seconds.`,
    };
  }

  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (
    !user ||
    !user.passwordHash ||
    (user.role !== "ADMIN" && user.role !== "SUPER_ADMIN")
  ) {
    return {
      ok: false as const,
      status: 401,
      error: "Invalid administrator credentials.",
    };
  }

  if (!verifyPassword(parsed.data.password, user.passwordHash)) {
    return {
      ok: false as const,
      status: 401,
      error: "Invalid administrator credentials.",
    };
  }

  if (!user.isActive) {
    return {
      ok: false as const,
      status: 403,
      error: "Administrator account is inactive.",
    };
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
      summary: "Administrator signed into the verification portal.",
    },
  });

  return {
    ok: true as const,
    redirectTo: "/admin/dashboard",
  };
}
