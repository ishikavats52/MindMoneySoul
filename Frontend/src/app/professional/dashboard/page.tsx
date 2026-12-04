import { Suspense } from "react";
import { requireApprovedProfessionalPortal } from "@/lib/professional-gate";
import { ProfessionalDashboardClient } from "./ProfessionalDashboardClient";

async function ProfessionalDashboardGate() {
  const { profile } = await requireApprovedProfessionalPortal();

  const totalNetEarnings = profile.ledgerEntries
    .filter((entry) => entry.entryType === "SESSION_EARNING")
    .reduce((acc, entry) => acc + entry.professionalShareInINR, 0);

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
        totalNetEarnings,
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
        notifications: profile.notifications.slice(0, 4).map((n) => ({
          id: n.id,
          title: n.title,
          body: n.body,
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
