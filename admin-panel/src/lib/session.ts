import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { prisma } from "@/lib/db";

export interface AdminSessionPayload {
  userId: string;
  role: "ADMIN" | "SUPER_ADMIN";
  name: string;
}

const ADMIN_COOKIE_NAME = "mms_admin_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;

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

export async function setAdminSessionCookie(payload: AdminSessionPayload) {
  const token = await new SignJWT({
    userId: payload.userId,
    role: payload.role,
    name: payload.name,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getJwtKey());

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

export async function getAuthenticatedAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getJwtKey());
    if (typeof payload.userId !== "string") return null;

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
  } catch {
    return null;
  }
}
