import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { prisma } from "@/lib/db";

export type SessionRole = "CUSTOMER" | "PROFESSIONAL" | "ADMIN" | "SUPER_ADMIN";

export interface SessionPayload {
  userId: string;
  role: SessionRole;
  name: string;
}

const USER_COOKIE_NAME = "mms_session";
const ADMIN_COOKIE_NAME = "mms_admin_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getJwtKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("AUTH_SECRET is required in production.");
    }
    return new TextEncoder().encode("mindmoneysoul-dev-only-fallback-secret-change-me");
  }
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({
    userId: payload.userId,
    role: payload.role,
    name: payload.name,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getJwtKey());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtKey());
    if (
      typeof payload.userId !== "string" ||
      typeof payload.role !== "string" ||
      typeof payload.name !== "string"
    ) {
      return null;
    }
    return {
      userId: payload.userId,
      role: payload.role as SessionRole,
      name: payload.name,
    };
  } catch {
    return null;
  }
}

export async function setUserSessionCookie(payload: SessionPayload) {
  const token = await createSessionToken(payload);
  const cookieStore = await cookies();
  cookieStore.set(USER_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  });
}

export async function clearUserSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(USER_COOKIE_NAME);
}

export async function setAdminSessionCookie(payload: SessionPayload) {
  const token = await createSessionToken(payload);
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  });
}

export async function clearAdminSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
}

/**
 * Authoritative DB-verified session lookup for Customer / Professional portals.
 * Never trusts cookie claims without checking user existence & active status.
 */
export async function getAuthenticatedUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(USER_COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifySessionToken(token);
  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      role: true,
      name: true,
      email: true,
      phone: true,
      isActive: true,
      customerProfile: {
        select: {
          id: true,
          ageConfirmed: true,
          preferredLanguage: true,
          city: true,
          timezone: true,
          preferredGender: true,
          preferredMode: true,
          budgetMaxInINR: true,
          communicationStyle: true,
          concernCategories: true,
          onboardingCompleted: true,
        },
      },
      professionalProfile: {
        select: {
          id: true,
          slug: true,
          fullName: true,
          designation: true,
          verificationStatus: true,
          adminReviewNote: true,
          isRciRegistered: true,
          rciNumber: true,
          city: true,
          startingFeeInINR: true,
        },
      },
    },
  });

  if (!user || !user.isActive) return null;
  if (user.role !== "CUSTOMER" && user.role !== "PROFESSIONAL") return null;

  return user;
}

/**
 * Authoritative DB-verified session lookup for the isolated Admin portal.
 */
export async function getAuthenticatedAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifySessionToken(token);
  if (!payload) return null;

  const admin = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      role: true,
      name: true,
      email: true,
      isActive: true,
    },
  });

  if (!admin || !admin.isActive) return null;
  if (admin.role !== "ADMIN" && admin.role !== "SUPER_ADMIN") return null;

  return admin;
}
