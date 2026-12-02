import { NextResponse } from "next/server";
import { loginProfessionalWithPassword } from "@/services/auth-service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = await loginProfessionalWithPassword(body);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json(result, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Unable to sign in right now." },
      { status: 400 }
    );
  }
}
