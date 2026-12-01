import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import { createBookingSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user || user.role !== "CUSTOMER") {
    return NextResponse.json(
      { error: "Please sign in as a customer to schedule an appointment." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid booking details" },
        { status: 400 }
      );
    }

    const { professionalId, mode, scheduledDate, scheduledTime, concernCategory, notes } =
      parsed.data;

    const prof = await prisma.professionalProfile.findFirst({
      where: {
        id: professionalId,
        verificationStatus: "APPROVED",
        user: { isActive: true },
      },
      include: { services: { where: { isActive: true } } },
    });

    if (!prof) {
      return NextResponse.json(
        { error: "This professional is currently unavailable for booking." },
        { status: 404 }
      );
    }

    const service = prof.services.find((s) => s.mode === mode) || prof.services[0];
    if (!service) {
      return NextResponse.json(
        { error: "Selected consultation mode is not offered by this professional." },
        { status: 400 }
      );
    }

    // Prevent double-booking the same professional slot
    const conflict = await prisma.booking.findFirst({
      where: {
        professionalId: prof.id,
        scheduledDate,
        scheduledTime,
        status: { in: ["PENDING_CONFIRMATION", "CONFIRMED", "RESCHEDULED"] },
      },
    });

    if (conflict) {
      return NextResponse.json(
        { error: "That time slot was just reserved. Please pick another time." },
        { status: 409 }
      );
    }

    const bookingRef = `MMS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const booking = await prisma.booking.create({
      data: {
        bookingRef,
        customerId: user.id,
        professionalId: prof.id,
        mode: service.mode,
        scheduledDate,
        scheduledTime,
        durationMinutes: service.durationMinutes,
        feeInINR: service.feeInINR,
        concernCategory: concernCategory || null,
        notes: notes || null,
        status: "CONFIRMED",
      },
    });

    return NextResponse.json({ ok: true, booking }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to create booking right now." },
      { status: 400 }
    );
  }
}
