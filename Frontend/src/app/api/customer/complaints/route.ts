import { NextResponse } from "next/server";
import { z } from "zod";
import { getAuthenticatedUser } from "@/lib/session";
import {
  createCustomerComplaint,
  getCustomerComplaints,
} from "@/services/customer-service";

const complaintSchema = z.object({
  bookingId: z.string().optional(),
  subject: z.string().min(5, "Please enter a brief subject").max(120),
  description: z.string().min(15, "Please describe the issue").max(1200),
});

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const complaints = await getCustomerComplaints(user.id);
  return NextResponse.json({ complaints });
}

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = complaintSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid complaint details" },
        { status: 400 }
      );
    }

    const complaint = await createCustomerComplaint({
      userId: user.id,
      ...parsed.data,
    });
    return NextResponse.json({ ok: true, complaint }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to submit concern." }, { status: 400 });
  }
}
