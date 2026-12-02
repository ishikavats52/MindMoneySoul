import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/session";
import { getCustomerDashboardData } from "@/services/customer-service";
import { CustomerShell } from "@/components/customer/CustomerShell";
import { Button } from "@/components/ui/Button";
import { formatINR } from "@/lib/utils";

async function AppointmentsContent() {
  const authUser = await getAuthenticatedUser();
  if (!authUser) redirect("/auth/sign-in");
  if (authUser.role !== "CUSTOMER") redirect("/professional/dashboard");

  const { user, bookings } = await getCustomerDashboardData(authUser.id);
  if (!user) redirect("/auth/sign-in");

  return (
    <CustomerShell userName={user.name}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-serif text-3xl text-deep-forest">Your Appointments</h1>
            <p className="text-xs text-muted-text mt-1">
              Manage upcoming consultations and review completed sessions.
            </p>
          </div>
          <Link href="/find-a-therapist">
            <Button variant="primary" size="sm" className="rounded-xl text-xs">
              Book New Session
            </Button>
          </Link>
        </div>

        <div className="bg-white rounded-3xl border border-border-subtle p-6 space-y-4">
          {bookings.length === 0 ? (
            <p className="text-sm text-muted-text text-center py-8">
              You haven&apos;t scheduled any appointments yet.
            </p>
          ) : (
            bookings.map((b) => (
              <div
                key={b.id}
                className="p-4 rounded-2xl bg-soft-sage/40 border border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
              >
                <div className="space-y-1">
                  <div className="font-semibold text-deep-forest text-sm">
                    {b.professional.fullName} &bull; {b.bookingRef}
                  </div>
                  <div className="text-muted-text">
                    {b.scheduledDate} at {b.scheduledTime} &bull; {b.mode} ({b.durationMinutes} mins)
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-status-success border border-emerald-200">
                    {b.status}
                  </span>
                  <strong className="text-deep-forest">{formatINR(b.feeInINR)}</strong>
                  <Link href={`/dashboard/appointments/${b.id}`}>
                    <Button variant="outline" size="sm" className="rounded-xl text-xs h-8">
                      Details
                    </Button>
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </CustomerShell>
  );
}

export default function DashboardAppointmentsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-muted-text">Loading appointments...</div>}>
      <AppointmentsContent />
    </Suspense>
  );
}
