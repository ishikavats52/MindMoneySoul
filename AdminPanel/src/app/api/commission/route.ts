import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedAdmin } from "@/lib/session";
import { updateCommissionRule } from "@/services/admin-service";

const schema = z.object({
  commissionPercent: z.coerce.number().int().min(0).max(50),
  professionalId: z.string().optional(),
});

export async function POST(request: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid commission percentage" },
        { status: 400 }
      );
    }

    await updateCommissionRule({
      adminUser: { id: admin.id, email: admin.email },
      commissionPercent: parsed.data.commissionPercent,
      professionalId: parsed.data.professionalId || undefined,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Unable to update commission rule." }, { status: 400 });
  }
}
