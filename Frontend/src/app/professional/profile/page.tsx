import { Suspense } from "react";
import { requireApprovedProfessionalPortal } from "@/lib/professional-gate";
import { ProfessionalShell } from "@/components/professional/ProfessionalShell";
import { ProfileClient } from "./ProfileClient";

function parseJsonArray(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function ProfileLoader() {
  const { profile } = await requireApprovedProfessionalPortal();

  return (
    <ProfessionalShell fullName={profile.fullName} slug={profile.slug}>
      <ProfileClient
        initial={{
          bio: profile.bio,
          therapeuticApproach: profile.therapeuticApproach,
          languages: parseJsonArray(profile.languages),
          specialties: parseJsonArray(profile.specialties),
          city: profile.city,
          gender: profile.gender || "",
          officeAddress: profile.officeAddress || "",
          doorstepCoverage: parseJsonArray(profile.doorstepCoverage),
        }}
      />
    </ProfessionalShell>
  );
}

export default function ProfessionalProfilePage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-muted-text">Loading profile...</div>}>
      <ProfileLoader />
    </Suspense>
  );
}
