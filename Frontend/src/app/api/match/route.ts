import { NextResponse } from "next/server";
import { z } from "zod";
import { runPreferenceMatchingPipeline } from "@/services/matching-service";

const matchSchema = z.object({
  concernCategory: z.string().max(100).optional(),
  preferredLanguage: z.string().max(50).optional(),
  preferredMode: z.enum(["CALL", "ONLINE_VIDEO", "IN_OFFICE", "DOORSTEP"]).optional(),
  city: z.string().max(60).optional(),
  budgetMaxInINR: z.coerce.number().int().min(400).max(15000).optional(),
  preferredGender: z.string().max(30).optional(),
  requireClinicalPsychologist: z.boolean().optional(),
  preferredStyle: z.enum(["structured", "conversational", "any"]).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = matchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid preferences" },
        { status: 400 }
      );
    }

    const result = await runPreferenceMatchingPipeline(parsed.data);
    return NextResponse.json({ ok: true, ...result });
  } catch {
    return NextResponse.json(
      { error: "Unable to generate preference matches right now." },
      { status: 400 }
    );
  }
}
