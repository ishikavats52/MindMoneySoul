import { Suspense } from "react";
import Link from "next/link";
import { Settings, ShieldCheck } from "lucide-react";
import { requireApprovedProfessionalPortal } from "@/lib/professional-gate";
import { ProfessionalShell } from "@/components/professional/ProfessionalShell";

async function SettingsLoader() {
  const { profile } = await requireApprovedProfessionalPortal();

  return (
    <ProfessionalShell fullName={profile.fullName} slug={profile.slug}>
      <div className="max-w-3xl space-y-6">
        <div className="flex items-center gap-2 font-serif text-3xl text-deep-forest">
          <Settings className="w-6 h-6" />
          <h1>Practitioner Account Settings</h1>
        </div>

        <div className="bg-white rounded-3xl border border-border-subtle p-6 sm:p-8 shadow-soft-xs space-y-4 text-xs">
          <div className="flex items-center justify-between py-2.5 border-b border-border-subtle">
            <span className="text-muted-text">Registered Email</span>
            <strong className="text-deep-forest">{profile.user.email}</strong>
          </div>
          <div className="flex items-center justify-between py-2.5 border-b border-border-subtle">
            <span className="text-muted-text">Phone Number</span>
            <strong className="text-deep-forest">{profile.user.phone || "Not set"}</strong>
          </div>
          <div className="flex items-center justify-between py-2.5 border-b border-border-subtle">
            <span className="text-muted-text">Verification Status</span>
            <span className="inline-flex items-center gap-1 text-status-success font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>{profile.verificationStatus}</span>
            </span>
          </div>
          <div className="flex items-center justify-between py-2.5 border-b border-border-subtle">
            <span className="text-muted-text">Public Listing Slug</span>
            <Link href={`/therapists/${profile.slug}`} className="font-semibold text-deep-forest underline">
              /therapists/{profile.slug}
            </Link>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <span className="text-muted-text">Platform Commission Tier</span>
            <strong className="text-deep-forest">
              {profile.commissionOverridePercent !== null
                ? `${profile.commissionOverridePercent}% (Custom Override)`
                : "Default Platform Tier (20%)"}
            </strong>
          </div>
        </div>
      </div>
    </ProfessionalShell>
  );
}

export default function ProfessionalSettingsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-muted-text">Loading settings...</div>}>
      <SettingsLoader />
    </Suspense>
  );
}
