import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Video, ShieldCheck, ReceiptText } from "lucide-react";
import { getAuthenticatedUser } from "@/lib/session";
import { getBookingBundle } from "@/lib/ddb-queries";
import { CustomerShell } from "@/components/customer/CustomerShell";
import { formatINR } from "@/lib/utils";
import { AppointmentActionsClient } from "./AppointmentActionsClient";

async function AppointmentDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getAuthenticatedUser();
  if (!user) redirect("/auth/sign-in");

  const { id } = await params;
  const { booking, payment, refunds } = await getBookingBundle(id);

  if (!booking || booking.customerId !== user.id) notFound();

  return (
    <CustomerShell userName={user.name}>
      <div className="max-w-3xl mx-auto space-y-6">
        <Link
          href="/dashboard/appointments"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-deep-forest hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Appointments</span>
        </Link>

        <div className="bg-white rounded-3xl border border-border-subtle p-6 sm:p-8 space-y-6 shadow-soft-xs">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-border-subtle">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-text">
                Booking Reference: {booking.bookingRef}
              </span>
              <h1 className="font-serif text-3xl text-deep-forest mt-1">
                {booking.professionalName}
              </h1>
              <p className="text-xs text-[#3F6355] font-semibold">
                {booking.professionalDesignation}
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-pale-sage text-deep-forest border border-border-subtle">
              {booking.status}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-soft-sage/40 border border-border-subtle">
              <div className="text-muted-text">Date & Time</div>
              <strong className="text-deep-forest text-sm">
                {booking.scheduledDate} at {booking.scheduledTime}
              </strong>
            </div>
            <div className="p-4 rounded-2xl bg-soft-sage/40 border border-border-subtle">
              <div className="text-muted-text">Consultation Mode & Fee</div>
              <strong className="text-deep-forest text-sm">
                {booking.mode} &bull; {formatINR(booking.feeInINR)}
              </strong>
            </div>
          </div>

          {booking.mode === "ONLINE_VIDEO" && (
            <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-200/70 text-xs space-y-1.5">
              <div className="font-semibold text-blue-900 flex items-center gap-1.5">
                <Video className="w-4 h-4" />
                <span>Online Session Joining Instructions</span>
              </div>
              <p className="text-blue-800">
                {booking.meetingLink
                  ? `Encrypted session link: ${booking.meetingLink}`
                  : "Your private encrypted room link activates 10 minutes before your scheduled slot time."}
              </p>
            </div>
          )}

          {payment && (
            <div className="p-4 rounded-2xl bg-soft-sage/30 border border-border-subtle text-xs flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-deep-forest font-semibold">
                <ReceiptText className="w-4 h-4" />
                <span>Payment {payment.status}</span>
              </div>
              <div className="text-muted-text">
                {formatINR(payment.amountInINR)} &bull; Order{" "}
                {payment.gatewayOrderId || payment.id}
              </div>
            </div>
          )}

          {refunds.length > 0 && (
            <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 text-xs text-deep-forest">
              Refund Status: <strong>{refunds[0].status}</strong> ({formatINR(refunds[0].amountInINR)}) &mdash; {refunds[0].reason}
            </div>
          )}

          <div className="flex items-center gap-2 text-xs text-muted-text pt-1">
            <ShieldCheck className="w-4 h-4 text-status-success" />
            <span>Free reschedule or cancellation up to 24 hours prior to the session.</span>
          </div>

          <AppointmentActionsClient
            bookingId={booking.id}
            professionalId={booking.professionalId}
            mode={booking.mode}
            currentStatus={booking.status}
            currentDate={booking.scheduledDate}
            currentTime={booking.scheduledTime}
          />
        </div>
      </div>
    </CustomerShell>
  );
}

export default function DashboardAppointmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-muted-text">Loading session details...</div>}>
      <AppointmentDetailContent params={params} />
    </Suspense>
  );
}
