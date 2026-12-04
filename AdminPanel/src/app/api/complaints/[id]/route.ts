import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedAdmin } from "@/lib/session";
import { resolveAdminComplaint } from "@/services/admin-service";

const schema = z.object({
  status: z.enum(["IN_REVIEW", "RESOLVED"]),
  resolutionNote: z.string().min(3).max(800),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid resolution details" },
        { status: 400 }
      );
    }

    const complaint = await resolveAdminComplaint({
      adminUser: { id: admin.id, email: admin.email },
      complaintId: id,
      ...parsed.data,
    });

    return NextResponse.json({ ok: true, complaint });
  } catch {
    return NextResponse.json({ error: "Unable to update complaint." }, { status: 400 });
  }
}
