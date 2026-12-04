import { Suspense } from "react";
import { requireApprovedProfessionalPortal } from "@/lib/professional-gate";
import { ProfessionalShell } from "@/components/professional/ProfessionalShell";
import { AppointmentsClient } from "./AppointmentsClient";

async function AppointmentsLoader() {
  const { profile } = await requireApprovedProfessionalPortal();

  const serialized = profile.bookings.map((b) => ({
    id: b.id,
    bookingRef: b.bookingRef,
    customerName: b.customer.name,
    scheduledDate: b.scheduledDate,
    scheduledTime: b.scheduledTime,
    mode: b.mode,
    durationMinutes: b.durationMinutes,
    feeInINR: b.feeInINR,
    status: b.status,
    concernCategory: b.concernCategory,
  }));

  return (
    <ProfessionalShell fullName={profile.fullName} slug={profile.slug}>
      <AppointmentsClient initialBookings={serialized} />
    </ProfessionalShell>
  );
}

export default function ProfessionalAppointmentsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-muted-text">Loading appointments...</div>}>
      <AppointmentsLoader />
    </Suspense>
  );
}
