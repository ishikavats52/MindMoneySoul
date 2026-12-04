import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Calendar } from "lucide-react";
import { getAuthenticatedAdmin } from "@/lib/session";
import { getAdminBookings, getAdminOverviewData } from "@/services/admin-service";
import { AdminShell } from "@/components/AdminShell";
import { formatINR } from "@/lib/utils";

async function AdminBookingsContent() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) redirect("/login");

  const webUrl = process.env.NEXT_PUBLIC_WEB_URL || "http://localhost:3000";
  const [bookings, overview] = await Promise.all([
    getAdminBookings(),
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
          <h1 className="font-serif text-3xl text-deep-forest flex items-center gap-2">
            <Calendar className="w-6 h-6" />
            <span>Platform Bookings</span>
          </h1>
          <p className="text-xs text-muted-text mt-1">
            Audit-safe appointment view across all verified practitioners (private clinical notes remain hidden).
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-border-subtle shadow-soft-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-soft-sage/50 border-b border-border-subtle text-muted-text uppercase text-[11px]">
                <tr>
                  <th className="py-3.5 px-4">Ref</th>
                  <th className="py-3.5 px-4">Client</th>
                  <th className="py-3.5 px-4">Practitioner</th>
                  <th className="py-3.5 px-4">Schedule</th>
                  <th className="py-3.5 px-4">Mode</th>
                  <th className="py-3.5 px-4">Fee</th>
                  <th className="py-3.5 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle/70">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-soft-sage/20">
                    <td className="py-3.5 px-4 font-bold text-deep-forest">{b.bookingRef}</td>
                    <td className="py-3.5 px-4">
                      <div>{b.customer.name}</div>
                      <div className="text-[11px] text-muted-text">{b.customer.email}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-deep-forest">{b.professional.fullName}</div>
                      <div className="text-[11px] text-muted-text">{b.professional.city}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      {b.scheduledDate} &bull; {b.scheduledTime}
                    </td>
                    <td className="py-3.5 px-4">{b.mode}</td>
                    <td className="py-3.5 px-4 font-semibold text-deep-forest">
                      {formatINR(b.feeInINR)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-pale-sage text-deep-forest border border-border-subtle">
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

export default function AdminBookingsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-muted-text">Loading bookings...</div>}>
      <AdminBookingsContent />
    </Suspense>
  );
}
