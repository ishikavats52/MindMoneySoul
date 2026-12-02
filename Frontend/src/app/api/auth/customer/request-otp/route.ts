import { NextResponse } from "next/server";
import { requestCustomerOtp } from "@/services/auth-service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = await requestCustomerOtp(body);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json(result, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Unable to process OTP request right now." },
      { status: 400 }
    );
  }
}
