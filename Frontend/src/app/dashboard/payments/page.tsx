import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CreditCard, Receipt, RotateCcw } from "lucide-react";
import { getAuthenticatedUser } from "@/lib/session";
import { getCustomerPaymentsAndRefunds } from "@/services/customer-service";
import { CustomerShell } from "@/components/customer/CustomerShell";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatINR } from "@/lib/utils";

async function PaymentsContent() {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/auth/sign-in");
  if (user.role !== "CUSTOMER") redirect("/professional/dashboard");

  const records = await getCustomerPaymentsAndRefunds(user.id);
  const paidBookings = records.filter((b) => b.payment !== null || b.refunds.length > 0);

  return (
    <CustomerShell userName={user.name}>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl text-deep-forest">Payments & Receipts</h1>
            <p className="text-xs text-muted-text mt-1">
              Transparent session receipts and 24-hour policy refund tracking.
            </p>
          </div>
          <Link
            href="/dashboard/complaints"
            className="text-xs font-semibold text-deep-forest underline"
          >
            Need billing help?
          </Link>
        </div>

        {paidBookings.length === 0 ? (
          <EmptyState
            title="No Payment History Yet"
            description="Receipts and refund tracking for your booked sessions will appear here."
            actionLabel="Browse Therapists"
          />
        ) : (
          <div className="space-y-3">
            {paidBookings.map((booking) => (
              <div
                key={booking.id}
                className="bg-white rounded-3xl border border-border-subtle p-5 shadow-soft-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-deep-forest" />
                    <span className="text-xs font-bold text-deep-forest">
                      {booking.professional.fullName}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-soft-sage text-ink/80 font-semibold">
                      {booking.payment?.status || booking.status}
                    </span>
                  </div>
                  <div className="text-xs text-muted-text">
                    Ref: {booking.bookingRef} &bull; {booking.scheduledDate} at {booking.scheduledTime} ({booking.mode})
                  </div>
                  {booking.payment?.gatewayOrderId && (
                    <div className="text-[11px] text-stone-500">
                      Order ID: {booking.payment.gatewayOrderId}
                    </div>
                  )}
                  {booking.refunds.length > 0 && (
                    <div className="text-[11px] text-emerald-800 bg-emerald-50 inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border border-emerald-200 mt-1">
                      <RotateCcw className="w-3 h-3" />
                      <span>
                        Refund {booking.refunds[0].status}: {formatINR(booking.refunds[0].amountInINR)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="text-left sm:text-right space-y-1">
                  <div className="font-serif text-xl font-bold text-deep-forest flex items-center sm:justify-end gap-1.5">
                    <CreditCard className="w-4 h-4 text-sage" />
                    <span>{formatINR(booking.payment?.amountInINR ?? booking.feeInINR)}</span>
                  </div>
                  <Link
                    href={`/dashboard/appointments/${booking.id}`}
                    className="text-xs font-semibold text-deep-forest underline inline-block"
                  >
                    View Booking
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </CustomerShell>
  );
}

export default function DashboardPaymentsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-muted-text">Loading payments...</div>}>
      <PaymentsContent />
    </Suspense>
  );
}
