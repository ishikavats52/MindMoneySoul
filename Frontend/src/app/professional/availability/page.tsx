import { Suspense } from "react";
import { requireApprovedProfessionalPortal } from "@/lib/professional-gate";
import { ProfessionalShell } from "@/components/professional/ProfessionalShell";
import { AvailabilityClient } from "./AvailabilityClient";

function parseJsonArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function AvailabilityLoader() {
  const { profile } = await requireApprovedProfessionalPortal();

  const rules = profile.availabilityRules.map((r) => ({
    id: r.id,
    dayOfWeek: r.dayOfWeek,
    startTime: r.startTime,
    endTime: r.endTime,
    slotDurationMinutes: r.slotDurationMinutes,
    bufferMinutes: r.bufferMinutes,
    modes: parseJsonArray(r.modes),
  }));

  const overrides = profile.availabilityOverrides.map((o) => ({
    id: o.id,
    date: o.date,
    isAvailable: o.isAvailable,
    reason: o.reason,
  }));

  return (
    <ProfessionalShell fullName={profile.fullName} slug={profile.slug}>
      <AvailabilityClient initialRules={rules} initialOverrides={overrides} />
    </ProfessionalShell>
  );
}

export default function ProfessionalAvailabilityPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-muted-text">Loading availability...</div>}>
      <AvailabilityLoader />
    </Suspense>
  );
}
