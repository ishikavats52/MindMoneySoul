import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/session";
import {
  addProfessionalAvailabilityRule,
  deleteProfessionalAvailabilityRule,
  upsertProfessionalOverride,
} from "@/services/professional-service";

const ruleSchema = z.object({
  kind: z.literal("RULE"),
  dayOfWeek: z.enum([
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ]),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  slotDurationMinutes: z.coerce.number().int().min(20).max(120),
  bufferMinutes: z.coerce.number().int().min(0).max(60),
  modes: z.array(z.enum(["CALL", "ONLINE_VIDEO", "IN_OFFICE", "DOORSTEP"])).min(1),
});

const overrideSchema = z.object({
  kind: z.literal("OVERRIDE"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  isAvailable: z.boolean(),
  reason: z.string().max(200).optional(),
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
    if (body?.kind === "OVERRIDE") {
      const parsed = overrideSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Invalid override" },
          { status: 400 }
        );
      }
      const override = await upsertProfessionalOverride(user.id, parsed.data);
      return NextResponse.json({ ok: true, override }, { status: 201 });
    }

    const parsed = ruleSchema.safeParse({ ...body, kind: "RULE" });
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid schedule rule" },
        { status: 400 }
      );
    }
    const rule = await addProfessionalAvailabilityRule(user.id, parsed.data);
    return NextResponse.json({ ok: true, rule }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to save availability." }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user || user.role !== "PROFESSIONAL") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const ruleId = searchParams.get("ruleId");
  if (!ruleId) {
    return NextResponse.json({ error: "ruleId required" }, { status: 400 });
  }

  await deleteProfessionalAvailabilityRule(user.id, ruleId);
  return NextResponse.json({ ok: true });
}
