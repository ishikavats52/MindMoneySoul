import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldCheck, FileText } from "lucide-react";

import { getAuthenticatedAdmin } from "@/lib/session";
import { getAdminProfessionalsList } from "@/services/admin-service";
import { AdminShell } from "@/components/AdminShell";
import { Button } from "@/components/ui/Button";

const STATUS_TABS = [
  { value: "ALL", label: "All Applications" },
  { value: "SUBMITTED", label: "Submitted" },
  { value: "UNDER_REVIEW", label: "Under Review" },
  { value: "NEEDS_MORE_INFO", label: "Needs Info" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "SUSPENDED", label: "Suspended" },
];

async function AdminProfessionalsContent({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) redirect("/login");

  const webUrl = process.env.NEXT_PUBLIC_WEB_URL || "http://localhost:3000";
  const { status } = await searchParams;
  const activeFilter = status || "ALL";
  const professionals = await getAdminProfessionalsList(activeFilter);

  return (
    <AdminShell adminName={admin.name} adminRole={admin.role} webUrl={webUrl}>
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-3xl text-deep-forest">Practitioner Verification Queue</h1>
          <p className="text-xs text-muted-text mt-1">
            Inspect academic degrees, RCI registration numbers, and identity documents before approving profiles for the public directory.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => (
            <Link
              key={tab.value}
              href={tab.value === "ALL" ? "/professionals" : `/professionals?status=${tab.value}`}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                activeFilter === tab.value
                  ? "bg-deep-forest text-warm-ivory border-deep-forest"
                  : "bg-white text-ink border-border-subtle hover:bg-soft-sage"
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </div>

        <div className="bg-white rounded-3xl border border-border-subtle shadow-soft-xs overflow-hidden">
          {professionals.length === 0 ? (
            <div className="p-12 text-center text-sm text-muted-text">
              No practitioner applications match this status filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-soft-sage/60 text-deep-forest uppercase text-[10px] tracking-wider border-b border-border-subtle">
                  <tr>
                    <th className="px-6 py-3.5">Practitioner</th>
                    <th className="px-6 py-3.5">Qualification / RCI</th>
                    <th className="px-6 py-3.5">Credentials</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle/70">
                  {professionals.map((p) => (
                    <tr key={p.id} className="hover:bg-soft-sage/20">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-deep-forest text-sm">{p.fullName}</div>
                        <div className="text-muted-text">
                          {p.designation} &bull; {p.city}
                        </div>
                        <div className="text-[11px] text-stone-400">{p.user.email}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-ink max-w-xs truncate">
                          {p.qualificationSummary}
                        </div>
                        {p.isRciRegistered && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-status-success font-semibold mt-0.5">
                            <ShieldCheck className="w-3 h-3" />
                            RCI: {p.rciNumber}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="inline-flex items-center gap-1.5 text-muted-text">
                          <FileText className="w-3.5 h-3.5" />
                          <span>{p.credentials.length} uploaded</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                            p.verificationStatus === "APPROVED"
                              ? "bg-emerald-50 text-status-success border-emerald-200"
                              : p.verificationStatus === "NEEDS_MORE_INFO"
                              ? "bg-amber-50 text-status-warning border-amber-200"
                              : p.verificationStatus === "REJECTED" || p.verificationStatus === "SUSPENDED"
                              ? "bg-red-50 text-status-danger border-red-200"
                              : "bg-pale-sage text-deep-forest border-border-soft"
                          }`}
                        >
                          {p.verificationStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link href={`/professionals/${p.id}`}>
                          <Button variant="primary" size="sm" className="rounded-xl text-xs h-8">
                            Inspect & Verify
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}

export default function AdminProfessionalsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F5F7F5] flex items-center justify-center text-sm text-muted-text">
          Loading verification queue...
        </div>
      }
    >
      <AdminProfessionalsContent searchParams={searchParams} />
    </Suspense>
  );
}
