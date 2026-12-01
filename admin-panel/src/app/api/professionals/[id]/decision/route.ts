import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/session";
import { applyAdminVerificationDecision } from "@/services/admin-service";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Administrator access required" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const result = await applyAdminVerificationDecision(id, admin, body);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json(result, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Unable to update verification decision." },
      { status: 400 }
    );
  }
}
