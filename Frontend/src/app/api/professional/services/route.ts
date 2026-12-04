import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/session";
import { upsertProfessionalService } from "@/services/professional-service";

const serviceSchema = z.object({
  id: z.string().optional(),
  mode: z.enum(["CALL", "ONLINE_VIDEO", "IN_OFFICE", "DOORSTEP"]),
  title: z.string().min(3).max(80),
  durationMinutes: z.coerce.number().int().min(20).max(120),
  feeInINR: z.coerce.number().int().min(400).max(15000),
  description: z.string().min(10).max(400),
  availableDays: z.array(z.string()).min(1),
  isActive: z.boolean().default(true),
});

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user || user.role !== "PROFESSIONAL") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.professionalProfile?.verificationStatus !== "APPROVED") {
    return NextResponse.json({ error: "Approval required" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = serviceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid service offering" },
        { status: 400 }
      );
    }

    await upsertProfessionalService(user.id, parsed.data);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Unable to save service." }, { status: 400 });
  }
}
