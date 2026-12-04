"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Wallet, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { formatINR } from "@/lib/utils";

interface PendingQueue {
  professionalId: string;
  fullName: string;
  designation: string;
  entryCount: number;
  totalGrossInINR: number;
  totalCommissionInINR: number;
  netPayoutInINR: number;
}

interface SettlementItem {
  id: string;
  professionalName: string;
  periodLabel: string;
  totalGrossInINR: number;
  totalCommissionInINR: number;
  netPayoutInINR: number;
  status: string;
  referenceNumber: string | null;
  entryCount: number;
}

export function SettlementsClient({
  pendingQueues,
  settlements,
}: {
  pendingQueues: PendingQueue[];
  settlements: SettlementItem[];
}) {
  const router = useRouter();
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [utrInputs, setUtrInputs] = React.useState<Record<string, string>>({});
  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);

  const settleProfessional = async (professionalId: string) => {
    setError(null);
    setNotice(null);
    setBusyId(professionalId);
    try {
      const res = await fetch("/api/settlements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          professionalId,
          referenceNumber: utrInputs[professionalId] || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to mark settlement.");
        return;
      }
      setNotice("Settlement batch completed and practitioner ledger marked settled.");
      router.refresh();
    } catch {
      setError("Network error while settling payouts.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-8">
      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-xs text-status-danger flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {notice && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-status-success flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="bg-white rounded-3xl border border-border-subtle p-6 shadow-soft-xs space-y-4">
        <h2 className="font-serif text-xl text-deep-forest flex items-center gap-2">
          <Wallet className="w-5 h-5" />
          <span>Unsettled Practitioner Balances</span>
        </h2>

        {pendingQueues.length === 0 ? (
          <p className="text-xs text-muted-text py-6 text-center bg-soft-sage/40 rounded-2xl">
            All practitioner session earnings have been settled.
          </p>
        ) : (
          <div className="space-y-3">
            {pendingQueues.map((q) => (
              <div
                key={q.professionalId}
                className="p-4 rounded-2xl bg-soft-sage/40 border border-border-subtle flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
              >
                <div>
                  <div className="font-semibold text-sm text-deep-forest">{q.fullName}</div>
                  <div className="text-muted-text">
                    {q.designation} &bull; {q.entryCount} unsettled session(s)
                  </div>
                  <div className="text-stone-500 mt-1">
                    Gross {formatINR(q.totalGrossInINR)} &minus; Commission {formatINR(q.totalCommissionInINR)} ={" "}
                    <strong className="text-deep-forest">Payable {formatINR(q.netPayoutInINR)}</strong>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    placeholder="UTR / Reference #"
                    value={utrInputs[q.professionalId] || ""}
                    onChange={(e) =>
                      setUtrInputs((prev) => ({ ...prev, [q.professionalId]: e.target.value }))
                    }
                    className="h-9 px-3 rounded-xl border border-border-subtle bg-white text-xs"
                  />
                  <Button
                    size="sm"
                    isLoading={busyId === q.professionalId}
                    onClick={() => settleProfessional(q.professionalId)}
                    className="rounded-xl text-xs"
                  >
                    Mark Settled ({formatINR(q.netPayoutInINR)})
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-3xl border border-border-subtle p-6 shadow-soft-xs space-y-4">
        <h2 className="font-serif text-xl text-deep-forest">Completed Settlement Batches</h2>
        {settlements.length === 0 ? (
          <p className="text-xs text-muted-text">No settlements processed yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-soft-sage/50 border-b border-border-subtle text-muted-text uppercase text-[11px]">
                <tr>
                  <th className="py-3 px-4">Practitioner</th>
                  <th className="py-3 px-4">Reference #</th>
                  <th className="py-3 px-4">Sessions</th>
                  <th className="py-3 px-4">Gross</th>
                  <th className="py-3 px-4">Net Payout</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle/70">
                {settlements.map((s) => (
                  <tr key={s.id}>
                    <td className="py-3 px-4 font-semibold text-deep-forest">
                      {s.professionalName}
                    </td>
                    <td className="py-3 px-4">{s.referenceNumber || "-"}</td>
                    <td className="py-3 px-4">{s.entryCount}</td>
                    <td className="py-3 px-4">{formatINR(s.totalGrossInINR)}</td>
                    <td className="py-3 px-4 font-bold text-deep-forest">
                      {formatINR(s.netPayoutInINR)}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-status-success border border-emerald-200">
                        {s.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
