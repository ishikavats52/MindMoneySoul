import { Suspense } from "react";
import { Wallet, IndianRupee, CheckCircle2 } from "lucide-react";
import { requireApprovedProfessionalPortal } from "@/lib/professional-gate";
import { ProfessionalShell } from "@/components/professional/ProfessionalShell";
import { formatINR } from "@/lib/utils";

async function EarningsLoader() {
  const { profile } = await requireApprovedProfessionalPortal();

  const totalGross = profile.ledgerEntries
    .filter((e) => e.entryType === "SESSION_EARNING")
    .reduce((acc, e) => acc + e.grossAmountInINR, 0);
  const totalCommission = profile.ledgerEntries
    .filter((e) => e.entryType === "SESSION_EARNING")
    .reduce((acc, e) => acc + e.platformShareInINR, 0);
  const totalNet = profile.ledgerEntries
    .filter((e) => e.entryType === "SESSION_EARNING")
    .reduce((acc, e) => acc + e.professionalShareInINR, 0);
  const totalSettled = profile.settlements
    .filter((s) => s.status === "PROCESSED")
    .reduce((acc, s) => acc + s.netPayoutInINR, 0);

  return (
    <ProfessionalShell fullName={profile.fullName} slug={profile.slug}>
      <div className="space-y-8">
        <div>
          <h1 className="font-serif text-3xl text-deep-forest">Earnings & Settlements</h1>
          <p className="text-xs text-muted-text mt-1">
            Transparent session-by-session breakdown of gross fees, platform commission, and net practitioner payouts.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-white rounded-3xl p-6 border border-border-subtle shadow-soft-xs space-y-1">
            <div className="text-xs text-muted-text">Gross Session Volume</div>
            <div className="font-serif text-2xl font-bold text-deep-forest">
              {formatINR(totalGross)}
            </div>
          </div>
          <div className="bg-white rounded-3xl p-6 border border-border-subtle shadow-soft-xs space-y-1">
            <div className="text-xs text-muted-text">Platform Commission</div>
            <div className="font-serif text-2xl font-bold text-terracotta">
              {formatINR(totalCommission)}
            </div>
          </div>
          <div className="bg-white rounded-3xl p-6 border border-border-subtle shadow-soft-xs space-y-1">
            <div className="text-xs text-muted-text">Net Practitioner Earnings</div>
            <div className="font-serif text-2xl font-bold text-status-success">
              {formatINR(totalNet)}
            </div>
          </div>
          <div className="bg-white rounded-3xl p-6 border border-border-subtle shadow-soft-xs space-y-1">
            <div className="text-xs text-muted-text">Settled Payouts</div>
            <div className="font-serif text-2xl font-bold text-deep-forest">
              {formatINR(totalSettled)}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 bg-white rounded-3xl border border-border-subtle p-6 space-y-4">
            <h2 className="font-serif text-xl text-deep-forest flex items-center gap-2">
              <IndianRupee className="w-5 h-5" />
              <span>Session Ledger</span>
            </h2>
            {profile.ledgerEntries.length === 0 ? (
              <p className="text-xs text-muted-text py-6 text-center bg-soft-sage/40 rounded-2xl">
                Ledger entries appear automatically as client bookings are paid or completed.
              </p>
            ) : (
              <div className="space-y-3">
                {profile.ledgerEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="p-4 rounded-2xl bg-soft-sage/35 border border-border-subtle flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-deep-forest">
                        {entry.booking.bookingRef} &bull; {entry.booking.scheduledDate} ({entry.booking.mode})
                      </div>
                      <div className="text-muted-text">
                        Gross {formatINR(entry.grossAmountInINR)} &minus; Commission{" "}
                        {entry.commissionPercent}% ({formatINR(entry.platformShareInINR)})
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-pale-sage text-deep-forest">
                        {entry.settlementId ? "SETTLED" : entry.entryType}
                      </span>
                      <div className="font-serif text-base font-bold text-deep-forest mt-1">
                        Net {formatINR(entry.professionalShareInINR)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-4 bg-white rounded-3xl border border-border-subtle p-6 space-y-4">
            <h2 className="font-serif text-xl text-deep-forest flex items-center gap-2">
              <Wallet className="w-5 h-5" />
              <span>Settlement Batches</span>
            </h2>
            {profile.settlements.length === 0 ? (
              <p className="text-xs text-muted-text">No settlement batches recorded yet.</p>
            ) : (
              <div className="space-y-3">
                {profile.settlements.map((s) => (
                  <div
                    key={s.id}
                    className="p-4 rounded-2xl bg-stone-50 border border-border-subtle text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <strong className="text-deep-forest">
                        {s.referenceNumber || s.periodLabel}
                      </strong>
                      <span className="inline-flex items-center gap-1 text-status-success font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{s.status}</span>
                      </span>
                    </div>
                    <div className="text-muted-text">
                      Net Paid: {formatINR(s.netPayoutInINR)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </ProfessionalShell>
  );
}

export default function ProfessionalEarningsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-muted-text">Loading ledger...</div>}>
      <EarningsLoader />
    </Suspense>
  );
}
