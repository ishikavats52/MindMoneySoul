import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/session";
import { getProfessionalPortalData } from "@/services/professional-service";
import { ProfessionalDashboardClient } from "./ProfessionalDashboardClient";

async function ProfessionalDashboardGate() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/professional/login");
  }
  if (user.role !== "PROFESSIONAL") {
    redirect("/dashboard");
  }

  const profile = await getProfessionalPortalData(user.id);
  if (!profile) {
    redirect("/professional/register");
  }

  // Strict server-side approval gate: unapproved professionals cannot enter dashboard
  if (profile.verificationStatus !== "APPROVED") {
    redirect("/professional/application-status");
  }

  return (
    <ProfessionalDashboardClient
      profile={{
        id: profile.id,
        slug: profile.slug,
        fullName: profile.fullName,
        designation: profile.designation,
        city: profile.city,
        startingFeeInINR: profile.startingFeeInINR,
        isRciRegistered: profile.isRciRegistered,
        rciNumber: profile.rciNumber,
        services: profile.services.map((s) => ({
          id: s.id,
          title: s.title,
          mode: s.mode,
          feeInINR: s.feeInINR,
          durationMinutes: s.durationMinutes,
        })),
        credentials: profile.credentials.map((c) => ({
          id: c.id,
          title: c.title,
          status: c.status,
        })),
        bookings: profile.bookings.map((b) => ({
          id: b.id,
          bookingRef: b.bookingRef,
          scheduledDate: b.scheduledDate,
          scheduledTime: b.scheduledTime,
          mode: b.mode,
          feeInINR: b.feeInINR,
          status: b.status,
          customerName: b.customer.name,
        })),
      }}
    />
  );
}

export default function ProfessionalDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-warm-ivory flex items-center justify-center text-sm text-muted-text">
          Loading practitioner dashboard...
        </div>
      }
    >
      <ProfessionalDashboardGate />
    </Suspense>
  );
}
