"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Percent, CheckCircle2, AlertCircle, IndianRupee } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { formatINR } from "@/lib/utils";

interface PaymentItem {
  id: string;
  bookingRef: string;
  customerName: string;
  professionalName: string;
  amountInINR: number;
  status: string;
  gateway: string;
  gatewayOrderId: string | null;
}

interface CommissionRuleItem {
  id: string;
  name: string;
  commissionPercent: number;
  isDefault: boolean;
  professionalName: string | null;
}

interface LedgerItem {
  id: string;
  bookingRef: string;
  professionalName: string;
  grossAmountInINR: number;
  commissionPercent: number;
  platformShareInINR: number;
  professionalShareInINR: number;
  entryType: string;
}

export function PaymentsClient({
  payments,
  commissionRules,
  ledgerEntries,
  professionals,
}: {
  payments: PaymentItem[];
  commissionRules: CommissionRuleItem[];
  ledgerEntries: LedgerItem[];
  professionals: { id: string; fullName: string }[];
}) {
  const router = useRouter();
  const defaultRule = commissionRules.find((r) => r.isDefault);
  const [commissionPercent, setCommissionPercent] = React.useState(
    defaultRule?.commissionPercent ?? 20
  );
  const [professionalId, setProfessionalId] = React.useState("");
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [saved, setSaved] = React.useState(false);

  const handleSaveRule = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaved(false);
    setSaving(true);
    try {
      const res = await fetch("/api/commission", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          commissionPercent,
          professionalId: professionalId || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to update commission rule.");
        return;
      }
      setSaved(true);
      router.refresh();
    } catch {
      setError("Network error while updating commission.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSaveRule}
          className="lg:col-span-5 bg-white rounded-3xl border border-border-subtle p-6 shadow-soft-xs space-y-4 text-xs"
        >
          <div className="flex items-center gap-2 font-serif text-xl text-deep-forest">
            <Percent className="w-5 h-5" />
            <h2>Commission Rules</h2>
          </div>
          <p className="text-muted-text">
            Set the platform-wide commission percentage or configure an individual practitioner tier.
          </p>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-status-danger flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {saved && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-status-success flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Commission rate updated and logged in audit trail.</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="font-semibold uppercase text-ink/75 block">Target Scope</label>
            <select
              value={professionalId}
              onChange={(e) => setProfessionalId(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-white"
            >
              <option value="">Platform-Wide Default Rate</option>
              {professionals.map((p) => (
                <option key={p.id} value={p.id}>
                  Override: {p.fullName}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold uppercase text-ink/75 block">
              Commission Rate (%)
            </label>
            <input
              type="number"
              min={0}
              max={50}
              value={commissionPercent}
              onChange={(e) => setCommissionPercent(Number(e.target.value))}
              className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-soft-sage/20"
            />
          </div>

          <Button type="submit" isLoading={saving} className="w-full rounded-xl text-xs">
            Save Commission Rule
          </Button>

          <div className="pt-3 border-t border-border-subtle space-y-2">
            <div className="font-semibold text-muted-text">Active Rules:</div>
            {commissionRules.map((rule) => (
              <div
                key={rule.id}
                className="flex items-center justify-between p-2.5 rounded-xl bg-soft-sage/40"
              >
                <span>
                  {rule.professionalName ? `Override (${rule.professionalName})` : rule.name}
                </span>
                <strong className="text-deep-forest">{rule.commissionPercent}%</strong>
              </div>
            ))}
          </div>
        </form>

        <div className="lg:col-span-7 bg-white rounded-3xl border border-border-subtle p-6 shadow-soft-xs space-y-4">
          <h2 className="font-serif text-xl text-deep-forest flex items-center gap-2">
            <IndianRupee className="w-5 h-5" />
            <span>Recent Ledger & Commission Splits</span>
          </h2>
          {ledgerEntries.length === 0 ? (
            <p className="text-xs text-muted-text py-6 text-center bg-soft-sage/40 rounded-2xl">
              No ledger entries yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {ledgerEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="p-3.5 rounded-2xl bg-soft-sage/35 border border-border-subtle flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="font-semibold text-deep-forest">
                      {entry.bookingRef} &bull; {entry.professionalName}
                    </div>
                    <div className="text-muted-text">
                      Gross {formatINR(entry.grossAmountInINR)} ({entry.commissionPercent}% fee)
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-deep-forest">
                      Platform {formatINR(entry.platformShareInINR)}
                    </div>
                    <div className="text-status-success">
                      Practitioner {formatINR(entry.professionalShareInINR)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-border-subtle p-6 shadow-soft-xs space-y-4">
        <h2 className="font-serif text-xl text-deep-forest">Payment Transactions</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-soft-sage/50 border-b border-border-subtle text-muted-text uppercase text-[11px]">
              <tr>
                <th className="py-3 px-4">Booking Ref</th>
                <th className="py-3 px-4">Client</th>
                <th className="py-3 px-4">Practitioner</th>
                <th className="py-3 px-4">Gateway</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle/70">
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 px-4 font-bold text-deep-forest">{p.bookingRef}</td>
                  <td className="py-3 px-4">{p.customerName}</td>
                  <td className="py-3 px-4">{p.professionalName}</td>
                  <td className="py-3 px-4">{p.gateway}</td>
                  <td className="py-3 px-4 font-semibold">{formatINR(p.amountInINR)}</td>
                  <td className="py-3 px-4">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-status-success border border-emerald-200">
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
