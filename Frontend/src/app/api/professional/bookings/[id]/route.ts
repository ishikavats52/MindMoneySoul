import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/session";
import { professionalUpdateBooking } from "@/services/booking-service";

const schema = z.object({
  action: z.enum(["CONFIRM", "COMPLETE", "CANCEL"]),
  reason: z.string().max(400).optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user || user.role !== "PROFESSIONAL") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.professionalProfile?.verificationStatus !== "APPROVED") {
    return NextResponse.json(
      { error: "Account must be approved by an administrator." },
      { status: 403 }
    );
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid payload" },
        { status: 400 }
      );
    }

    const result = await professionalUpdateBooking({
      bookingId: id,
      professionalUserId: user.id,
      ...parsed.data,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Unable to update booking status." },
      { status: 400 }
    );
  }
}
