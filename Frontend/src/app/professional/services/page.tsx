import { Suspense } from "react";
import { requireApprovedProfessionalPortal } from "@/lib/professional-gate";
import { ProfessionalShell } from "@/components/professional/ProfessionalShell";
import { ServicesClient } from "./ServicesClient";

function parseJsonArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function ServicesLoader() {
  const { profile } = await requireApprovedProfessionalPortal();

  const serialized = profile.services.map((s) => ({
    id: s.id,
    mode: s.mode,
    title: s.title,
    durationMinutes: s.durationMinutes,
    feeInINR: s.feeInINR,
    description: s.description,
    availableDays: parseJsonArray(s.availableDays),
    isActive: s.isActive,
  }));

  return (
    <ProfessionalShell fullName={profile.fullName} slug={profile.slug}>
      <ServicesClient initialServices={serialized} />
    </ProfessionalShell>
  );
}

export default function ProfessionalServicesPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-muted-text">Loading services...</div>}>
      <ServicesLoader />
    </Suspense>
  );
}
