import { NextResponse } from "next/server";
import { getAvailableSlotsForProfessional } from "@/services/booking-service";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const professionalId = searchParams.get("professionalId") || "";
  const dateStr = searchParams.get("date") || "";
  const mode = searchParams.get("mode") || "ONLINE_VIDEO";

  if (!professionalId || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return NextResponse.json(
      { error: "Valid professionalId and YYYY-MM-DD date are required." },
      { status: 400 }
    );
  }

  const slots = await getAvailableSlotsForProfessional(professionalId, dateStr, mode);
  return NextResponse.json({ slots });
}
