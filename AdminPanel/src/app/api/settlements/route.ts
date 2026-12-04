import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedAdmin } from "@/lib/session";
import { createSettlementForProfessional } from "@/services/admin-service";

const schema = z.object({
  professionalId: z.string().min(1),
  referenceNumber: z.string().max(100).optional(),
  periodLabel: z.string().max(100).optional(),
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
        { error: parsed.error.issues[0]?.message || "Invalid settlement payload" },
        { status: 400 }
      );
    }

    const result = await createSettlementForProfessional({
      adminUser: { id: admin.id, email: admin.email },
      ...parsed.data,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    return NextResponse.json(result, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to process settlement." }, { status: 400 });
  }
}
