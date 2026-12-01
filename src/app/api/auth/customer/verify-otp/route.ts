import { NextResponse } from "next/server";
import { verifyCustomerOtp } from "@/services/auth-service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const ipAddress = request.headers.get("x-forwarded-for") ?? undefined;
    const userAgent = request.headers.get("user-agent") ?? undefined;

    const result = await verifyCustomerOtp(body, { ipAddress, userAgent });
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json(result, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Unable to verify OTP right now." },
      { status: 400 }
    );
  }
}
