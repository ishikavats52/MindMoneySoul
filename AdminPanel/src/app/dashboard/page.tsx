import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { UserCheck, Users, ShieldCheck, Clock, Calendar, ArrowRight, ScrollText, IndianRupee, MessageSquareWarning } from "lucide-react";

import { getAuthenticatedAdmin } from "@/lib/session";
import { getAdminOverviewData } from "@/services/admin-service";
import { AdminShell } from "@/components/AdminShell";
import { Button } from "@/components/ui/Button";
import { formatINR } from "@/lib/utils";

async function AdminDashboardContent() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) redirect("/login");

  const webUrl = process.env.NEXT_PUBLIC_WEB_URL || "http://localhost:3000";
  const { metrics, recentProfessionals, recentLogs } = await getAdminOverviewData();

  return (
    <AdminShell
      adminName={admin.name}
      adminRole={admin.role}
      pendingCount={metrics.pendingQueueCount}
      webUrl={webUrl}
    >
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl text-deep-forest">
              Compliance & Marketplace Overview
            </h1>
            <p className="text-xs text-muted-text mt-1">
              Review pending psychologist applications, verify RCI credentials, and oversee platform activity.
            </p>
          </div>
          <Link href="/professionals?status=SUBMITTED">
            <Button variant="primary" size="sm" className="rounded-xl text-xs gap-1.5">
              <span>Open Verification Queue ({metrics.pendingQueueCount})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            {
              label: "Awaiting Verification",
              value: metrics.pendingQueueCount,
              sub: `${metrics.needsMoreInfoCount} awaiting resubmission`,
              icon: <Clock className="w-4 h-4 text-status-warning" />,
              highlight: metrics.pendingQueueCount > 0,
            },
            {
              label: "Approved Professionals",
              value: metrics.approvedProfessionalsCount,
              sub: `Out of ${metrics.totalProfessionals} registered`,
              icon: <ShieldCheck className="w-4 h-4 text-status-success" />,
            },
            {
              label: "Registered Clients",
              value: metrics.totalCustomers,
              sub: "OTP-verified customer accounts",
              icon: <Users className="w-4 h-4 text-deep-forest" />,
            },
            {
              label: "Total Bookings",
              value: metrics.totalBookings,
              sub: "Platform appointment records",
              icon: <Calendar className="w-4 h-4 text-deep-forest" />,
            },
            {
              label: "Gross Booking Value",
              value: formatINR(metrics.grossBookingValue),
              sub: `Platform share: ${formatINR(metrics.platformRevenue)}`,
              icon: <IndianRupee className="w-4 h-4 text-status-success" />,
            },
            {
              label: "Open Support Tickets",
              value: metrics.openComplaintsCount,
              sub: "Client care & compliance queue",
              icon: <MessageSquareWarning className="w-4 h-4 text-terracotta" />,
              highlight: metrics.openComplaintsCount > 0,
            },
          ].map((m) => (
            <div
              key={m.label}
              className={`bg-white rounded-3xl p-5 border shadow-soft-xs space-y-2 ${
                m.highlight ? "border-terracotta/50" : "border-border-subtle"
              }`}
            >
              <div className="flex items-center justify-between text-xs text-muted-text">
                <span>{m.label}</span>
                {m.icon}
              </div>
              <div className="font-serif text-3xl font-bold text-deep-forest">{m.value}</div>
              <p className="text-[11px] text-muted-text">{m.sub}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-border-subtle shadow-soft-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl text-deep-forest flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-deep-forest" />
                Recent Practitioner Applications
              </h2>
              <Link href="/professionals" className="text-xs font-semibold text-deep-forest underline">
                View All
              </Link>
            </div>

            <div className="divide-y divide-border-subtle/70">
              {recentProfessionals.map((prof) => (
                <div key={prof.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-semibold text-deep-forest text-sm">{prof.fullName}</div>
                    <div className="text-muted-text">
                      {prof.designation} &bull; {prof.city} &bull; {prof.credentials.length} docs
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                        prof.verificationStatus === "APPROVED"
                          ? "bg-emerald-50 text-status-success border-emerald-200"
                          : prof.verificationStatus === "NEEDS_MORE_INFO"
                          ? "bg-amber-50 text-status-warning border-amber-200"
                          : prof.verificationStatus === "REJECTED" || prof.verificationStatus === "SUSPENDED"
                          ? "bg-red-50 text-status-danger border-red-200"
                          : "bg-pale-sage text-deep-forest border-border-soft"
                      }`}
                    >
                      {prof.verificationStatus}
                    </span>
                    <Link href={`/professionals/${prof.id}`}>
                      <Button variant="secondary" size="sm" className="rounded-xl text-xs h-8 px-3">
                        Review
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-border-subtle shadow-soft-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl text-deep-forest flex items-center gap-2">
                <ScrollText className="w-5 h-5 text-deep-forest" />
                Recent Audit Trail
              </h2>
              <Link href="/audit-logs" className="text-xs font-semibold text-deep-forest underline">
                Full Log
              </Link>
            </div>
            <div className="space-y-3">
              {recentLogs.map((log) => (
                <div key={log.id} className="p-3 rounded-2xl bg-soft-sage/40 border border-border-subtle text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-deep-forest text-[11px]">{log.action}</span>
                    <span className="text-[10px] text-muted-text">
                      {new Date(log.createdAt).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                  <p className="text-muted-text">{log.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F5F7F5] flex items-center justify-center text-sm text-muted-text">
          Loading admin dashboard...
        </div>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}
