import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedAdmin } from "@/lib/session";
import { getAdminOverviewData, getAdminSettlementsData } from "@/services/admin-service";
import { AdminShell } from "@/components/AdminShell";
import { SettlementsClient } from "./SettlementsClient";

async function AdminSettlementsContent() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) redirect("/login");

  const webUrl = process.env.NEXT_PUBLIC_WEB_URL || "http://localhost:3000";
  const [data, overview] = await Promise.all([
    getAdminSettlementsData(),
    getAdminOverviewData(),
  ]);

  return (
    <AdminShell
      adminName={admin.name}
      adminRole={admin.role}
      pendingCount={overview.metrics.pendingQueueCount}
      webUrl={webUrl}
    >
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-3xl text-deep-forest">Practitioner Settlements</h1>
          <p className="text-xs text-muted-text mt-1">
            Reconcile unsettled earnings and record verified payout UTR references.
          </p>
        </div>

        <SettlementsClient
          pendingQueues={data.pendingQueues}
          settlements={data.settlements.map((s) => ({
            id: s.id,
            professionalName: s.professional.fullName,
            periodLabel: s.periodLabel,
            totalGrossInINR: s.totalGrossInINR,
            totalCommissionInINR: s.totalCommissionInINR,
            netPayoutInINR: s.netPayoutInINR,
            status: s.status,
            referenceNumber: s.referenceNumber,
            entryCount: s._count.ledgerEntries,
          }))}
        />
      </div>
    </AdminShell>
  );
}

export default function AdminSettlementsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-muted-text">Loading settlements...</div>}>
      <AdminSettlementsContent />
    </Suspense>
  );
}
