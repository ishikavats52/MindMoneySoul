"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, XCircle, AlertCircle, Calendar, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { formatINR } from "@/lib/utils";

interface BookingRow {
  id: string;
  bookingRef: string;
  customerName: string;
  scheduledDate: string;
  scheduledTime: string;
  mode: string;
  durationMinutes: number;
  feeInINR: number;
  status: string;
  concernCategory: string | null;
}

export function AppointmentsClient({ initialBookings }: { initialBookings: BookingRow[] }) {
  const router = useRouter();
  const [bookings, setBookings] = React.useState(initialBookings);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [filter, setFilter] = React.useState<"ALL" | "ACTIVE" | "COMPLETED" | "CANCELLED">("ALL");

  const updateBooking = async (bookingId: string, action: "CONFIRM" | "COMPLETE" | "CANCEL") => {
    setError(null);
    setBusyId(bookingId);
    try {
      const res = await fetch(`/api/professional/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          reason: action === "CANCEL" ? "Cancelled by practitioner" : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to update booking.");
        return;
      }
      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                status:
                  action === "CONFIRM"
                    ? "CONFIRMED"
                    : action === "COMPLETE"
                    ? "COMPLETED"
                    : "CANCELLED",
              }
            : b
        )
      );
      router.refresh();
    } catch {
      setError("Network error while updating session status.");
    } finally {
      setBusyId(null);
    }
  };

  const visible = bookings.filter((b) => {
    if (filter === "ACTIVE") {
      return b.status === "CONFIRMED" || b.status === "PENDING_CONFIRMATION";
    }
    if (filter === "COMPLETED") return b.status === "COMPLETED";
    if (filter === "CANCELLED") return b.status === "CANCELLED" || b.status === "REFUNDED";
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-deep-forest">Client Appointments</h1>
          <p className="text-xs text-muted-text mt-1">
            Confirm pending requests, mark sessions complete to credit your ledger, or handle schedule changes.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-white p-1.5 rounded-2xl border border-border-subtle text-xs">
          {(["ALL", "ACTIVE", "COMPLETED", "CANCELLED"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-xl font-semibold transition-colors ${
                filter === tab
                  ? "bg-deep-forest text-warm-ivory"
                  : "text-muted-text hover:text-deep-forest"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-xs text-status-danger flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {visible.length === 0 ? (
        <div className="bg-white rounded-3xl border border-border-subtle p-10 text-center text-xs text-muted-text">
          No appointments in this category yet.
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((b) => (
            <div
              key={b.id}
              className="bg-white rounded-3xl border border-border-subtle p-5 shadow-soft-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <Calendar className="w-4 h-4 text-deep-forest" />
                  <strong className="text-sm text-deep-forest">{b.customerName}</strong>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-pale-sage text-deep-forest border border-border-subtle">
                    {b.status}
                  </span>
                </div>
                <div className="text-muted-text">
                  {b.scheduledDate} at {b.scheduledTime} &bull; {b.mode} ({b.durationMinutes} mins) &bull; Ref: {b.bookingRef}
                </div>
                {b.concernCategory && (
                  <div className="text-[11px] text-stone-500">
                    Focus Area: {b.concernCategory}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="font-serif text-lg font-bold text-deep-forest mr-2">
                  {formatINR(b.feeInINR)}
                </span>

                {b.status === "PENDING_CONFIRMATION" && (
                  <Button
                    size="sm"
                    variant="primary"
                    isLoading={busyId === b.id}
                    onClick={() => updateBooking(b.id, "CONFIRM")}
                    className="rounded-xl text-xs gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Confirm</span>
                  </Button>
                )}

                {b.status === "CONFIRMED" && (
                  <Button
                    size="sm"
                    variant="primary"
                    isLoading={busyId === b.id}
                    onClick={() => updateBooking(b.id, "COMPLETE")}
                    className="rounded-xl text-xs gap-1"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>Mark Completed</span>
                  </Button>
                )}

                {(b.status === "PENDING_CONFIRMATION" || b.status === "CONFIRMED") && (
                  <Button
                    size="sm"
                    variant="outline"
                    isLoading={busyId === b.id}
                    onClick={() => updateBooking(b.id, "CANCEL")}
                    className="rounded-xl text-xs text-status-danger border-red-200 hover:bg-red-50 gap-1"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Cancel</span>
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
