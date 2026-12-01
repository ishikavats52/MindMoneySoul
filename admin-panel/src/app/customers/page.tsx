import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedAdmin } from "@/lib/session";
import { getAdminCustomersList } from "@/services/admin-service";
import { AdminShell } from "@/components/AdminShell";

async function AdminCustomersContent() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) redirect("/login");

  const webUrl = process.env.NEXT_PUBLIC_WEB_URL || "http://localhost:3000";
  const customers = await getAdminCustomersList();

  return (
    <AdminShell adminName={admin.name} adminRole={admin.role} webUrl={webUrl}>
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-3xl text-deep-forest">Customer Accounts</h1>
          <p className="text-xs text-muted-text mt-1">
            Privacy-aware directory: sensitive concern notes are strictly omitted from administrative listings.
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-border-subtle shadow-soft-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-soft-sage/60 text-deep-forest uppercase text-[10px] tracking-wider border-b border-border-subtle">
                <tr>
                  <th className="px-6 py-3.5">Client Name</th>
                  <th className="px-6 py-3.5">Contact</th>
                  <th className="px-6 py-3.5">Preferred Language & City</th>
                  <th className="px-6 py-3.5">Onboarding</th>
                  <th className="px-6 py-3.5">Bookings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle/70">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-soft-sage/20">
                    <td className="px-6 py-4 font-semibold text-deep-forest">{c.name}</td>
                    <td className="px-6 py-4 text-muted-text">{c.phone || c.email}</td>
                    <td className="px-6 py-4 text-muted-text">
                      {c.customerProfile?.preferredLanguage || "English"}
                      {c.customerProfile?.city ? ` • ${c.customerProfile.city}` : ""}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          c.customerProfile?.onboardingCompleted
                            ? "bg-emerald-50 text-status-success"
                            : "bg-stone-100 text-stone-600"
                        }`}
                      >
                        {c.customerProfile?.onboardingCompleted ? "Completed" : "Pending"}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-semibold text-deep-forest">
                      {c._count.customerBookings}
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

export default function AdminCustomersPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F5F7F5] flex items-center justify-center text-sm text-muted-text">
          Loading customers...
        </div>
      }
    >
      <AdminCustomersContent />
    </Suspense>
  );
}
