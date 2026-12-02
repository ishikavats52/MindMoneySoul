import "server-only";
import crypto from "node:crypto";

function getSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("AUTH_SECRET environment variable must be configured in production.");
    }
    return "mindmoneysoul-dev-only-fallback-secret-change-me";
  }
  return secret;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  if (!salt || !originalHex) return false;

  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, "hex");
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

export function generateNumericOtp(): string {
  return crypto.randomInt(100000, 1000000).toString();
}

export function hashOtpCode(
  identifier: string,
  purpose: string,
  code: string
): string {
  return crypto
    .createHmac("sha256", getSecret())
    .update(`${identifier.toLowerCase()}:${purpose}:${code}`)
    .digest("hex");
}

export function verifyOtpHash(
  identifier: string,
  purpose: string,
  code: string,
  storedHash: string
): boolean {
  const candidateHex = hashOtpCode(identifier, purpose, code);
  const candidateBuf = Buffer.from(candidateHex, "hex");
  const storedBuf = Buffer.from(storedHash, "hex");
  if (candidateBuf.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(candidateBuf, storedBuf);
}
