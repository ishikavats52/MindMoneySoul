import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedAdmin } from "@/lib/session";
import {
  getAdminOverviewData,
  getAdminPaymentsAndCommission,
  getAdminProfessionalsList,
} from "@/services/admin-service";
import { AdminShell } from "@/components/AdminShell";
import { PaymentsClient } from "./PaymentsClient";

async function AdminPaymentsContent() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) redirect("/login");

  const webUrl = process.env.NEXT_PUBLIC_WEB_URL || "http://localhost:3000";
  const [finance, overview, profs] = await Promise.all([
    getAdminPaymentsAndCommission(),
    getAdminOverviewData(),
    getAdminProfessionalsList("APPROVED"),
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
          <h1 className="font-serif text-3xl text-deep-forest">Finance & Commission Controls</h1>
          <p className="text-xs text-muted-text mt-1">
            Monitor session captures, ledger commission splits, and default/practitioner commission tiers.
          </p>
        </div>

        <PaymentsClient
          payments={finance.payments.map((p) => ({
            id: p.id,
            bookingRef: p.booking.bookingRef,
            customerName: p.booking.customer.name,
            professionalName: p.booking.professional.fullName,
            amountInINR: p.amountInINR,
            status: p.status,
            gateway: p.gateway,
            gatewayOrderId: p.gatewayOrderId,
          }))}
          commissionRules={finance.commissionRules.map((r) => ({
            id: r.id,
            name: r.name,
            commissionPercent: r.commissionPercent,
            isDefault: r.isDefault,
            professionalName: r.professional?.fullName || null,
          }))}
          ledgerEntries={finance.ledgerEntries.map((l) => ({
            id: l.id,
            bookingRef: l.booking.bookingRef,
            professionalName: l.professional.fullName,
            grossAmountInINR: l.grossAmountInINR,
            commissionPercent: l.commissionPercent,
            platformShareInINR: l.platformShareInINR,
            professionalShareInINR: l.professionalShareInINR,
            entryType: l.entryType,
          }))}
          professionals={profs.map((p) => ({ id: p.id, fullName: p.fullName }))}
        />
      </div>
    </AdminShell>
  );
}

export default function AdminPaymentsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-muted-text">Loading finance dashboard...</div>}>
      <AdminPaymentsContent />
    </Suspense>
  );
}
