import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Calendar,
  Sparkles,
  ArrowRight,
  SlidersHorizontal,
  Lock,
  ShieldCheck,
  Bell,
} from "lucide-react";

import { getAuthenticatedUser } from "@/lib/session";
import { getCustomerDashboardData } from "@/services/customer-service";
import { CustomerShell } from "@/components/customer/CustomerShell";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatINR } from "@/lib/utils";

async function CustomerDashboardContent() {
  const authUser = await getAuthenticatedUser();
  if (!authUser) {
    redirect("/auth/sign-in");
  }
  if (authUser.role !== "CUSTOMER") {
    redirect("/professional/dashboard");
  }

  const { user, bookings, notifications } = await getCustomerDashboardData(authUser.id);
  if (!user) {
    redirect("/auth/sign-in");
  }

  const upcomingBookings = bookings.filter(
    (b) => b.status === "CONFIRMED" || b.status === "PENDING_CONFIRMATION"
  );

  return (
    <CustomerShell userName={user.name}>
      <div className="space-y-8">
        {/* Welcome Panel */}
        <div className="rounded-[2rem] bg-[#EAF0EB] border border-border-soft p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-deep-forest">
              <Sparkles className="w-4 h-4 text-sage" />
              <span>Private Client Space</span>
            </div>
            <h1 className="font-serif text-3xl text-deep-forest">
              Welcome back, {user.name}
            </h1>
            <p className="text-xs text-muted-text">
              Your comfort preferences and upcoming sessions are kept private and encrypted.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link href="/match">
              <Button variant="primary" size="md" className="rounded-2xl text-xs gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Guided Match Quiz</span>
              </Button>
            </Link>
            <Link href="/find-a-therapist">
              <Button variant="outline" size="md" className="rounded-2xl text-xs gap-1.5 bg-white/70">
                <span>Browse All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
            <Link href="/dashboard/preferences">
              <Button variant="outline" size="md" className="rounded-2xl text-xs bg-white/70">
                Edit Preferences
              </Button>
            </Link>
          </div>
        </div>

        {/* Two-Column Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Upcoming Sessions */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-border-subtle shadow-soft-xs space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl text-deep-forest flex items-center gap-2">
                <Calendar className="w-5 h-5 text-deep-forest" />
                Upcoming Appointments
              </h2>
              <Link
                href="/dashboard/appointments"
                className="text-xs font-semibold text-deep-forest underline"
              >
                View History ({bookings.length})
              </Link>
            </div>

            {upcomingBookings.length === 0 ? (
              <EmptyState
                title="No Upcoming Sessions"
                description="Browse our verified psychologists and schedule a calm session at your own pace."
                actionLabel="Browse Therapists"
              />
            ) : (
              <div className="space-y-3">
                {upcomingBookings.map((b) => (
                  <div
                    key={b.id}
                    className="p-4 rounded-2xl bg-soft-sage/50 border border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-deep-forest">
                        {b.professional.fullName} ({b.professional.designation})
                      </div>
                      <div className="text-xs text-muted-text">
                        {b.scheduledDate} at {b.scheduledTime} &bull; {b.mode} ({b.durationMinutes} mins)
                      </div>
                      <div className="text-[11px] text-stone-500">
                        Ref: {b.bookingRef} &bull; {formatINR(b.feeInINR)}
                      </div>
                    </div>

                    <Link href={`/dashboard/appointments/${b.id}`}>
                      <Button variant="secondary" size="sm" className="rounded-xl text-xs">
                        Session Details
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Privacy-Aware Comfort Summary */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-border-subtle shadow-soft-xs space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl text-deep-forest flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-deep-forest" />
                  Filter Preferences
                </h2>
                <Link
                  href="/dashboard/preferences"
                  className="text-xs font-semibold text-deep-forest underline"
                >
                  Edit
                </Link>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between py-2 border-b border-border-subtle/50">
                  <span className="text-muted-text">Preferred Language</span>
                  <strong className="text-deep-forest">
                    {user.customerProfile?.preferredLanguage || "English"}
                  </strong>
                </div>
                <div className="flex justify-between py-2 border-b border-border-subtle/50">
                  <span className="text-muted-text">Consultation Mode</span>
                  <strong className="text-deep-forest">
                    {user.customerProfile?.preferredMode || "Any"}
                  </strong>
                </div>
                <div className="flex justify-between py-2 border-b border-border-subtle/50">
                  <span className="text-muted-text">City</span>
                  <strong className="text-deep-forest">
                    {user.customerProfile?.city || "All India"}
                  </strong>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-soft-sage/50 border border-border-subtle text-[11px] text-muted-text flex items-start gap-2">
                <Lock className="w-3.5 h-3.5 text-deep-forest shrink-0 mt-0.5" />
                <span>
                  Sensitive intake notes are hidden on dashboard summaries to protect your screen privacy.
                </span>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-border-subtle flex items-center gap-3 text-xs text-muted-text">
              <ShieldCheck className="w-5 h-5 text-status-success shrink-0" />
              <span>
                Every therapist on MindMoneySoul is manually credential-checked before becoming bookable.
              </span>
            </div>

            {notifications.length > 0 && (
              <div className="bg-white rounded-3xl p-6 border border-border-subtle shadow-soft-xs space-y-3">
                <h2 className="font-serif text-lg text-deep-forest flex items-center gap-2">
                  <Bell className="w-4 h-4 text-deep-forest" />
                  Recent Updates
                </h2>
                <div className="space-y-2.5">
                  {notifications.slice(0, 4).map((note) => (
                    <div
                      key={note.id}
                      className="p-3 rounded-2xl bg-soft-sage/40 border border-border-subtle text-xs space-y-0.5"
                    >
                      <div className="font-semibold text-deep-forest">{note.title}</div>
                      <p className="text-muted-text leading-relaxed">{note.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </CustomerShell>
  );
}

export default function CustomerDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-warm-ivory flex items-center justify-center text-sm text-muted-text">
          Loading your dashboard...
        </div>
      }
    >
      <CustomerDashboardContent />
    </Suspense>
  );
}
