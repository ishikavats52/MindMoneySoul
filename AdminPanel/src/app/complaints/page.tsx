import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedAdmin } from "@/lib/session";
import { getAdminComplaints, getAdminOverviewData } from "@/services/admin-service";
import { AdminShell } from "@/components/AdminShell";
import { ComplaintsClient } from "./ComplaintsClient";

async function AdminComplaintsContent() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) redirect("/login");

  const webUrl = process.env.NEXT_PUBLIC_WEB_URL || "http://localhost:3000";
  const [complaints, overview] = await Promise.all([
    getAdminComplaints(),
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
          <h1 className="font-serif text-3xl text-deep-forest">Care & Compliance Tickets</h1>
          <p className="text-xs text-muted-text mt-1">
            Review and resolve support, refund, or ethical care reports cleanly.
          </p>
        </div>

        <ComplaintsClient
          initialComplaints={complaints.map((c) => ({
            id: c.id,
            subject: c.subject,
            description: c.description,
            status: c.status,
            resolutionNote: c.resolutionNote,
            reporterName: c.reporter.name,
            reporterEmail: c.reporter.email,
            bookingRef: c.booking?.bookingRef || null,
          }))}
        />
      </div>
    </AdminShell>
  );
}

export default function AdminComplaintsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-muted-text">Loading support tickets...</div>}>
      <AdminComplaintsContent />
    </Suspense>
  );
}
