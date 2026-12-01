import { NextResponse } from "next/server";
import { loginAdminWithPassword } from "@/services/admin-service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = await loginAdminWithPassword(body);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json(result, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Unable to authenticate administrator." },
      { status: 400 }
    );
  }
}
