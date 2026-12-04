import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/session";
import { updateProfessionalProfileDetails } from "@/services/professional-service";

const profileSchema = z.object({
  bio: z.string().min(30).max(1200),
  therapeuticApproach: z.string().min(15).max(500),
  languages: z.array(z.string()).min(1),
  specialties: z.array(z.string()).min(1),
  city: z.string().min(2).max(60),
  gender: z.string().max(30).optional(),
  officeAddress: z.string().max(250).optional(),
  doorstepCoverage: z.array(z.string()).optional(),
});

export async function PATCH(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user || user.role !== "PROFESSIONAL") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid profile details" },
        { status: 400 }
      );
    }

    const updated = await updateProfessionalProfileDetails(user.id, parsed.data);
    return NextResponse.json({ ok: true, profile: updated });
  } catch {
    return NextResponse.json({ error: "Unable to update profile." }, { status: 400 });
  }
}
