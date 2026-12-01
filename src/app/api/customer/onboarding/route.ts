import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/session";
import { updateCustomerOnboarding } from "@/services/customer-service";

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user || user.role !== "CUSTOMER") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const result = await updateCustomerOnboarding(user.id, body);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json(result, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Unable to save onboarding preferences." },
      { status: 400 }
    );
  }
}
