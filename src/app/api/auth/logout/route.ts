import { NextResponse } from "next/server";
import {
  clearAdminSessionCookie,
  clearUserSessionCookie,
} from "@/lib/session";

export async function POST(request: Request) {
  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope");

  if (scope === "admin") {
    await clearAdminSessionCookie();
  } else if (scope === "all") {
    await clearUserSessionCookie();
    await clearAdminSessionCookie();
  } else {
    await clearUserSessionCookie();
  }

  return NextResponse.json({ ok: true });
}
