import { NextResponse } from "next/server";
import { registerProfessionalApplication } from "@/services/professional-service";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const result = await registerProfessionalApplication(formData);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    console.error("Professional registration error:", err);
    return NextResponse.json(
      { error: "Unable to submit application. Check all required fields and documents." },
      { status: 400 }
    );
  }
}
