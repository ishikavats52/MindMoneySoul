import "server-only";
import { ddbPut, ddbQuery, ddbTransact, ddbUpdate, newId, nowIso, TABLE_NAME } from "@/lib/db";
import {
  findUserByContact,
  findUserByEmail,
  getCustomerProfileByUserId,
  getProfessionalProfileByUserId,
} from "@/lib/ddb-queries";
import {
  generateNumericOtp,
  hashOtpCode,
  verifyOtpHash,
  verifyPassword,
} from "@/lib/crypto";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  checkTwilioVerifyOtp,
  sendTwilioVerifyOtp,
  shouldUseTwilioVerify,
} from "@/lib/twilio-verify";
import {
  normalizeIdentifier,
  passwordLoginSchema,
  requestOtpSchema,
  verifyOtpSchema,
} from "@/lib/validators";
import { setAdminSessionCookie, setUserSessionCookie } from "@/lib/session";
import type { OtpChallengeItem } from "@/lib/db-types";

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

  const existingUser = await findUserByContact(channel, identifier);

  if (purpose === "SIGN_UP" && existingUser) {
    return {
      ok: false as const,
      status: 409,
      error: "An account with this contact already exists. Please switch to Sign In.",
    };
  }

  if (purpose === "SIGN_IN") {
    if (!existingUser) {
      return {
        ok: false as const,
        status: 404,
        error: "No customer account found with this contact. Please sign up first.",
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

  // Use Twilio Verify when configured and not explicitly in dev-preview mode
  if (shouldUseTwilioVerify()) {
    const sent = await sendTwilioVerifyOtp({ to: identifier, channel });
    if (!sent.ok) {
      return {
        ok: false as const,
        status: sent.status,
        error: sent.error,
      };
    }
    return {
      ok: true as const,
      identifier,
      channel,
      expiresInSeconds: 600,
    };
  }

  const code = generateNumericOtp();
  const codeHash = hashOtpCode(identifier, purpose, code);
  const createdAt = nowIso();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
  const challengeId = newId();

  // Invalidate prior active challenges for this identifier + purpose
  const pk = `OTP#${identifier}#${purpose}`;
  const previous = await ddbQuery<OtpChallengeItem>({ pkValue: pk });
  await Promise.all(
    previous
      .filter((c) => c.consumedAt === null)
      .map((c) =>
        ddbUpdate({
          pk: c.PK,
          sk: c.SK,
          updates: { consumedAt: createdAt },
        })
      )
  );

  const challenge: OtpChallengeItem = {
    PK: pk,
    SK: `TS#${createdAt}#${challengeId}`,
    id: challengeId,
    identifier,
    channel,
    purpose,
    codeHash,
    attempts: 0,
    maxAttempts: 5,
    consumedAt: null,
    expiresAt,
    createdAt,
  };
  await ddbPut(challenge as unknown as Record<string, unknown>);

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

  const {
    channel,
    purpose,
    code,
    name,
    ageConfirmed,
    acceptedPrivacy,
    acceptedTerms,
    acceptedNonEmergency,
  } = parsed.data;
  const identifier = normalizeIdentifier(parsed.data.identifier, channel);

  const rl = checkRateLimit(`otp:ver:${identifier}`, 10, 10 * 60 * 1000);
  if (!rl.allowed) {
    return {
      ok: false as const,
      status: 429,
      error: `Too many verification attempts. Try again in ${rl.retryAfterSeconds} seconds.`,
    };
  }

  let challenge: OtpChallengeItem | null = null;

  if (shouldUseTwilioVerify()) {
    const verified = await checkTwilioVerifyOtp({ to: identifier, code });
    if (!verified.ok) {
      return {
        ok: false as const,
        status: verified.status,
        error: verified.error,
      };
    }
  } else {
    const challenges = await ddbQuery<OtpChallengeItem>({
      pkValue: `OTP#${identifier}#${purpose}`,
      scanIndexForward: false,
      limit: 10,
    });
    challenge = challenges.find((c) => c.consumedAt === null) ?? null;

    if (!challenge) {
      return {
        ok: false as const,
        status: 400,
        error: "Verification code expired or not found. Request a fresh OTP.",
      };
    }

    if (new Date(challenge.expiresAt) < new Date()) {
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
      await ddbUpdate({
        pk: challenge.PK,
        sk: challenge.SK,
        updates: { attempts: challenge.attempts + 1 },
      });
      return {
        ok: false as const,
        status: 400,
        error: "Incorrect verification code. Please check and try again.",
      };
    }
  }

  const now = nowIso();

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

    const existing = await findUserByContact(channel, identifier);
    if (existing) {
      return {
        ok: false as const,
        status: 409,
        error: "An account already exists for this contact.",
      };
    }

    const userId = newId();
    const profileId = newId();
    const consentId = newId();
    const cleanName = name.trim();

    await ddbTransact([
      ...(challenge
        ? [
            {
              Update: {
                TableName: TABLE_NAME,
                Key: { PK: challenge.PK, SK: challenge.SK },
                UpdateExpression: "SET consumedAt = :now",
                ExpressionAttributeValues: { ":now": now },
              },
            },
          ]
        : []),
      {
        Put: {
          TableName: TABLE_NAME,
          Item: {
            PK: `USER#${userId}`,
            SK: "META",
            ...(channel === "EMAIL"
              ? { GSI1PK: `EMAIL#${identifier}`, GSI1SK: `USER#${userId}` }
              : {}),
            GSI2PK: "ROLE#CUSTOMER",
            GSI2SK: `${now}#${userId}`,
            id: userId,
            role: "CUSTOMER",
            name: cleanName,
            email: channel === "EMAIL" ? identifier : null,
            phone: channel === "PHONE" ? identifier : null,
            emailVerified: channel === "EMAIL",
            phoneVerified: channel === "PHONE",
            isActive: true,
            createdAt: now,
            updatedAt: now,
          },
          ConditionExpression: "attribute_not_exists(PK)",
        },
      },
      ...(channel === "PHONE"
        ? [
            {
              Put: {
                TableName: TABLE_NAME,
                Item: {
                  PK: `PHONE#${identifier}`,
                  SK: "USER_REF",
                  userId,
                },
                ConditionExpression: "attribute_not_exists(PK)",
              },
            },
          ]
        : []),
      {
        Put: {
          TableName: TABLE_NAME,
          Item: {
            PK: `USER#${userId}`,
            SK: "CUSTOMER_PROFILE",
            id: profileId,
            userId,
            ageConfirmed: true,
            preferredLanguage: "English",
            city: null,
            timezone: "Asia/Kolkata",
            preferredGender: null,
            preferredMode: null,
            budgetMaxInINR: null,
            communicationStyle: null,
            concernCategories: "[]",
            concernSummaryPrivate: null,
            onboardingCompleted: false,
            createdAt: now,
            updatedAt: now,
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
            ipAddress: meta?.ipAddress ?? null,
            userAgent: meta?.userAgent ?? null,
            createdAt: now,
          },
        },
      },
    ]);

    await setUserSessionCookie({
      userId,
      role: "CUSTOMER",
      name: cleanName,
    });

    return {
      ok: true as const,
      redirectTo: "/onboarding",
      user: { id: userId, name: cleanName, role: "CUSTOMER" as const },
    };
  }

  // SIGN_IN
  const user = await findUserByContact(channel, identifier);
  if (!user || user.role !== "CUSTOMER" || !user.isActive) {
    return {
      ok: false as const,
      status: 404,
      error: "Customer account not found or inactive.",
    };
  }

  if (challenge) {
    await ddbUpdate({
      pk: challenge.PK,
      sk: challenge.SK,
      updates: { consumedAt: now },
    });
  }

  const customerProfile = await getCustomerProfileByUserId(user.id);

  await setUserSessionCookie({
    userId: user.id,
    role: "CUSTOMER",
    name: user.name,
  });

  const redirectTo = customerProfile?.onboardingCompleted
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

  const user = await findUserByEmail(email);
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

  const prof = await getProfessionalProfileByUserId(user.id);

  await setUserSessionCookie({
    userId: user.id,
    role: "PROFESSIONAL",
    name: user.name,
  });

  const status = prof?.verificationStatus || "SUBMITTED";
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

  const user = await findUserByEmail(email);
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

  const now = nowIso();
  const logId = newId();
  await ddbPut({
    PK: "AUDIT",
    SK: `${now}#${logId}`,
    id: logId,
    actorUserId: user.id,
    actorEmail: user.email || email,
    action: "ADMIN_LOGIN",
    targetType: "ADMIN_SESSION",
    targetId: user.id,
    summary: "Administrator signed into the verification portal.",
    metadata: null,
    createdAt: now,
  });

  return {
    ok: true as const,
    redirectTo: "/dashboard",
  };
}
