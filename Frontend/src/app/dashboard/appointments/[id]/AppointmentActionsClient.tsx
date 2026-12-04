"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Calendar, Clock, AlertCircle, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function AppointmentActionsClient({
  bookingId,
  professionalId,
  mode,
  currentStatus,
  currentDate,
  currentTime,
}: {
  bookingId: string;
  professionalId: string;
  mode: string;
  currentStatus: string;
  currentDate: string;
  currentTime: string;
}) {
  const router = useRouter();
  const [rescheduleOpen, setRescheduleOpen] = React.useState(false);
  const [cancelOpen, setCancelOpen] = React.useState(false);

  const [newDate, setNewDate] = React.useState(currentDate);
  const [slotsState, setSlotsState] = React.useState<{ key: string; list: string[] }>({
    key: "",
    list: [],
  });
  const [newTime, setNewTime] = React.useState(currentTime);
  const [reason, setReason] = React.useState("");

  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  const canModify =
    currentStatus === "PENDING_CONFIRMATION" || currentStatus === "CONFIRMED";

  const queryKey =
    rescheduleOpen && newDate ? `${professionalId}:${newDate}:${mode}` : "";
  const slotsLoading = Boolean(queryKey) && slotsState.key !== queryKey;
  const slots = slotsState.key === queryKey ? slotsState.list : [];

  React.useEffect(() => {
    if (!queryKey) return;
    let active = true;
    fetch(
      `/api/bookings/slots?professionalId=${encodeURIComponent(
        professionalId
      )}&date=${encodeURIComponent(newDate)}&mode=${encodeURIComponent(mode)}`
    )
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        const list: string[] = Array.isArray(data.slots) ? data.slots : [];
        setSlotsState({ key: queryKey, list });
        if (list.length > 0) setNewTime(list[0]);
      })
      .catch(() => {
        if (active) setSlotsState({ key: queryKey, list: [] });
      });

    return () => {
      active = false;
    };
  }, [queryKey, newDate, professionalId, mode]);

  if (!canModify) {
    return null;
  }

  const submitAction = async (action: "RESCHEDULE" | "CANCEL") => {
    setError(null);
    setFeedback(null);
    setBusy(true);
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          action === "RESCHEDULE"
            ? { action: "RESCHEDULE", scheduledDate: newDate, scheduledTime: newTime }
            : { action: "CANCEL", reason: reason || "Cancelled by client" }
        ),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to update appointment.");
        return;
      }
      if (action === "CANCEL") {
        setFeedback(
          data.refundInitiated
            ? "Session cancelled. Full refund has been initiated under our 24-hour policy."
            : "Session cancelled. Cancellations within 24 hours of slot time are ineligible for automatic refund."
        );
        setCancelOpen(false);
      } else {
        setFeedback("Session successfully rescheduled.");
        setRescheduleOpen(false);
      }
      router.refresh();
    } catch {
      setError("Network error while updating appointment.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="pt-4 border-t border-border-subtle space-y-4">
      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-status-danger flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {feedback && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-status-success flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setRescheduleOpen((prev) => !prev);
            setCancelOpen(false);
            setError(null);
          }}
          className="rounded-xl text-xs gap-1.5"
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Reschedule Session</span>
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            setCancelOpen((prev) => !prev);
            setRescheduleOpen(false);
            setError(null);
          }}
          className="rounded-xl text-xs text-status-danger hover:bg-red-50 gap-1.5"
        >
          <XCircle className="w-3.5 h-3.5" />
          <span>Cancel Appointment</span>
        </Button>
      </div>

      {rescheduleOpen && (
        <div className="p-4 rounded-2xl bg-soft-sage/40 border border-border-subtle space-y-4 text-xs">
          <div className="font-semibold text-deep-forest">Choose a New Date & Slot</div>
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-muted-text uppercase">
              New Date
            </label>
            <input
              type="date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="w-full sm:w-56 h-10 px-3 rounded-xl border border-border-subtle bg-white text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-muted-text uppercase flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>Available Slots</span>
            </label>
            {slotsLoading ? (
              <p className="text-muted-text">Checking calendar...</p>
            ) : slots.length === 0 ? (
              <p className="text-muted-text">No open slots on this date.</p>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {slots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setNewTime(slot)}
                    className={`py-2 px-2 rounded-xl border font-semibold ${
                      newTime === slot
                        ? "bg-deep-forest text-warm-ivory border-deep-forest"
                        : "bg-white border-border-subtle text-ink hover:bg-pale-sage"
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setRescheduleOpen(false)}
              className="rounded-xl text-xs"
            >
              Close
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              isLoading={busy}
              disabled={slots.length === 0 || !newTime}
              onClick={() => submitAction("RESCHEDULE")}
              className="rounded-xl text-xs"
            >
              Confirm Reschedule
            </Button>
          </div>
        </div>
      )}

      {cancelOpen && (
        <div className="p-4 rounded-2xl bg-red-50/50 border border-red-200 space-y-3 text-xs">
          <div className="font-semibold text-deep-forest">
            Confirm Session Cancellation
          </div>
          <p className="text-muted-text leading-relaxed">
            Cancellations made at least 24 hours before the scheduled slot qualify for an automatic full refund. Within 24 hours, fees are non-refundable unless rescheduled.
          </p>
          <textarea
            rows={2}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Optional reason for cancelling..."
            className="w-full p-2.5 rounded-xl border border-border-subtle bg-white text-xs"
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCancelOpen(false)}
              className="rounded-xl text-xs"
            >
              Keep Session
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              isLoading={busy}
              onClick={() => submitAction("CANCEL")}
              className="rounded-xl text-xs bg-status-danger hover:bg-red-700"
            >
              Confirm Cancellation
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
