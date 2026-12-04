import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/session";
import { ddbQuery } from "@/lib/db";
import { getBookingBundle } from "@/lib/ddb-queries";
import { createBookingWithPayment } from "@/services/booking-service";
import type { BookingItem } from "@/lib/db-types";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user || user.role !== "CUSTOMER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const bookingItems = await ddbQuery<BookingItem>({
    indexName: "GSI1",
    pkValue: `CUST_BOOKINGS#${user.id}`,
    scanIndexForward: false,
  });

  const bookings = await Promise.all(
    bookingItems.map(async (b) => {
      const { payment } = await getBookingBundle(b.id);
      return {
        ...b,
        professional: {
          fullName: b.professionalName,
          slug: b.professionalSlug,
          designation: b.professionalDesignation,
        },
        payment,
      };
    })
  );

  return NextResponse.json({ bookings });
}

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
    const result = await createBookingWithPayment(user.id, body);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json(result, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to create booking right now." },
      { status: 400 }
    );
  }
}
