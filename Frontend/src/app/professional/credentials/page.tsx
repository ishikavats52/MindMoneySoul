import { Suspense } from "react";
import Link from "next/link";
import { FileCheck2, ShieldCheck, Lock } from "lucide-react";
import { requireApprovedProfessionalPortal } from "@/lib/professional-gate";
import { ProfessionalShell } from "@/components/professional/ProfessionalShell";

async function CredentialsLoader() {
  const { profile } = await requireApprovedProfessionalPortal();

  return (
    <ProfessionalShell fullName={profile.fullName} slug={profile.slug}>
      <div className="max-w-4xl space-y-6">
        <div>
          <h1 className="font-serif text-3xl text-deep-forest">Credential Vault</h1>
          <p className="text-xs text-muted-text mt-1">
            Documents uploaded for compliance review. Files remain private and are never publicly downloadable.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-soft-sage/50 border border-border-subtle text-xs flex items-center gap-2.5 text-deep-forest">
          <Lock className="w-4 h-4 shrink-0" />
          <span>
            To submit updated licensing renewals or RCI CRR amendments, visit your{" "}
            <Link href="/professional/application-status" className="underline font-semibold">
              Application & Verification Record
            </Link>
            .
          </span>
        </div>

        <div className="space-y-3">
          {profile.credentials.map((cred) => (
            <div
              key={cred.id}
              className="bg-white rounded-3xl border border-border-subtle p-5 shadow-soft-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <FileCheck2 className="w-4 h-4 text-deep-forest" />
                  <strong className="text-sm text-deep-forest">{cred.title}</strong>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-status-success border border-emerald-200">
                    {cred.status}
                  </span>
                </div>
                <div className="text-muted-text">
                  Type: {cred.type} &bull; File: {cred.fileName}
                  {cred.institution ? ` • Institution: ${cred.institution}` : ""}
                  {cred.registrationNumber ? ` • Reg: ${cred.registrationNumber}` : ""}
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-status-success font-semibold">
                <ShieldCheck className="w-4 h-4" />
                <span>Compliance Archived</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </ProfessionalShell>
  );
}

export default function ProfessionalCredentialsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-muted-text">Loading credentials...</div>}>
      <CredentialsLoader />
    </Suspense>
  );
}
