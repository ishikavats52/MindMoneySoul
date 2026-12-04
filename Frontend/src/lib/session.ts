import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { ddbGet } from "@/lib/db";
import {
  getCustomerProfileByUserId,
  getProfessionalProfileByUserId,
} from "@/lib/ddb-queries";
import type { UserItem } from "@/lib/db-types";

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
 */
export async function getAuthenticatedUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(USER_COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifySessionToken(token);
  if (!payload) return null;

  const user = await ddbGet<UserItem>(`USER#${payload.userId}`, "META");
  if (!user || !user.isActive) return null;
  if (user.role !== "CUSTOMER" && user.role !== "PROFESSIONAL") return null;

  const [customerProfile, professionalProfile] = await Promise.all([
    user.role === "CUSTOMER" ? getCustomerProfileByUserId(user.id) : Promise.resolve(null),
    user.role === "PROFESSIONAL" ? getProfessionalProfileByUserId(user.id) : Promise.resolve(null),
  ]);

  return {
    id: user.id,
    role: user.role,
    name: user.name,
    email: user.email,
    phone: user.phone,
    isActive: user.isActive,
    customerProfile: customerProfile
      ? {
          id: customerProfile.id,
          ageConfirmed: customerProfile.ageConfirmed,
          preferredLanguage: customerProfile.preferredLanguage,
          city: customerProfile.city,
          timezone: customerProfile.timezone,
          preferredGender: customerProfile.preferredGender,
          preferredMode: customerProfile.preferredMode,
          budgetMaxInINR: customerProfile.budgetMaxInINR,
          communicationStyle: customerProfile.communicationStyle,
          concernCategories: customerProfile.concernCategories,
          onboardingCompleted: customerProfile.onboardingCompleted,
        }
      : null,
    professionalProfile: professionalProfile
      ? {
          id: professionalProfile.id,
          slug: professionalProfile.slug,
          fullName: professionalProfile.fullName,
          designation: professionalProfile.designation,
          verificationStatus: professionalProfile.verificationStatus,
          adminReviewNote: professionalProfile.adminReviewNote,
          isRciRegistered: professionalProfile.isRciRegistered,
          rciNumber: professionalProfile.rciNumber,
          city: professionalProfile.city,
          startingFeeInINR: professionalProfile.startingFeeInINR,
        }
      : null,
  };
}

/**
 * Authoritative DB-verified session lookup for the Admin portal.
 */
export async function getAuthenticatedAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifySessionToken(token);
  if (!payload) return null;

  const admin = await ddbGet<UserItem>(`USER#${payload.userId}`, "META");
  if (!admin || !admin.isActive) return null;
  if (admin.role !== "ADMIN" && admin.role !== "SUPER_ADMIN") return null;

  return {
    id: admin.id,
    role: admin.role,
    name: admin.name,
    email: admin.email,
    isActive: admin.isActive,
  };
}
