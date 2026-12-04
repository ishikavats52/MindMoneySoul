import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/session";
import { customerUpdateBooking } from "@/services/booking-service";

const updateSchema = z.object({
  action: z.enum(["CANCEL", "RESCHEDULE"]),
  scheduledDate: z.string().optional(),
  scheduledTime: z.string().optional(),
  reason: z.string().max(400).optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user || user.role !== "CUSTOMER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload" },
        { status: 400 }
      );
    }

    const result = await customerUpdateBooking({
      bookingId: id,
      customerId: user.id,
      ...parsed.data,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Unable to update appointment." },
      { status: 400 }
    );
  }
}
