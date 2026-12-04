"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Lock,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/Button";
import { ProfessionalProfile, ConsultationMode } from "@/types";
import { formatINR } from "@/lib/utils";

const STEPS = [
  "Service Mode",
  "Date & Slot",
  "Intake & Consent",
  "Review & Pay",
];

const MODE_LABELS: Record<ConsultationMode, string> = {
  ONLINE_VIDEO: "Online Video Session",
  CALL: "Counselling on Call",
  IN_OFFICE: "In-Office Consultation",
  DOORSTEP: "Doorstep Home Visit",
};

export function BookingWizardClient({
  therapist,
  customerName,
  customerEmail,
  initialMode,
  defaultDate,
}: {
  therapist: ProfessionalProfile;
  customerName: string;
  customerEmail: string;
  initialMode?: string;
  defaultDate: string;
}) {
  const router = useRouter();
  const [step, setStep] = React.useState(0);

  const defaultIndex = React.useMemo(() => {
    if (!initialMode) return 0;
    const idx = therapist.services.findIndex((s) => s.mode === initialMode);
    return idx >= 0 ? idx : 0;
  }, [therapist.services, initialMode]);

  const [selectedIdx, setSelectedIdx] = React.useState(defaultIndex);
  const selectedService = therapist.services[selectedIdx] || therapist.services[0];

  const [scheduledDate, setScheduledDate] = React.useState(defaultDate);
  const [slotsState, setSlotsState] = React.useState<{ key: string; list: string[] }>({
    key: "",
    list: [],
  });
  const [scheduledTime, setScheduledTime] = React.useState("");

  const [concernCategory, setConcernCategory] = React.useState(
    therapist.specialties[0] || "General Emotional Support"
  );
  const [notes, setNotes] = React.useState("");
  const [consentChecked, setConsentChecked] = React.useState(false);

  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const queryKey =
    scheduledDate && selectedService
      ? `${therapist.id}:${scheduledDate}:${selectedService.mode}`
      : "";
  const slotsLoading = Boolean(queryKey) && slotsState.key !== queryKey;
  const slots = slotsState.key === queryKey ? slotsState.list : [];

  React.useEffect(() => {
    if (!queryKey || !selectedService) return;
    let active = true;

    fetch(
      `/api/bookings/slots?professionalId=${encodeURIComponent(
        therapist.id
      )}&date=${encodeURIComponent(scheduledDate)}&mode=${encodeURIComponent(
        selectedService.mode
      )}`
    )
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        const list: string[] = Array.isArray(data.slots) ? data.slots : [];
        setSlotsState({ key: queryKey, list });
        setScheduledTime(list[0] || "");
      })
      .catch(() => {
        if (active) {
          setSlotsState({ key: queryKey, list: [] });
          setScheduledTime("");
        }
      });

    return () => {
      active = false;
    };
  }, [queryKey, therapist.id, scheduledDate, selectedService]);

  const handleCheckout = async () => {
    setError(null);
    if (!consentChecked) {
      setError("Please review and accept the confidential session & cancellation policy.");
      return;
    }
    if (!scheduledDate || !scheduledTime) {
      setError("Please select an available date and time slot.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          professionalId: therapist.id,
          mode: selectedService.mode,
          scheduledDate,
          scheduledTime,
          concernCategory,
          notes,
        }),
      });
      const data = await res.json();
      if (res.status === 401) {
        router.push(`/auth/sign-in?next=/book/${therapist.slug}`);
        return;
      }
      if (!res.ok) {
        setError(data.error || "Could not complete booking.");
        return;
      }
      router.push(`/dashboard/appointments/${data.booking.id}`);
      router.refresh();
    } catch {
      setError("Network error while confirming booking.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href={`/therapists/${therapist.slug}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-deep-forest hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to {therapist.fullName}</span>
        </Link>
        <span className="text-[11px] font-medium text-muted-text">
          Booking for <strong className="text-deep-forest">{customerName}</strong> ({customerEmail})
        </span>
      </div>

      {/* Calm Step Indicator */}
      <div className="bg-white rounded-3xl border border-border-subtle p-4 sm:p-5 shadow-soft-xs">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {STEPS.map((label, idx) => {
            const done = idx < step;
            const current = idx === step;
            return (
              <button
                key={label}
                type="button"
                onClick={() => idx <= step && setStep(idx)}
                className={`flex items-center gap-2.5 p-2.5 rounded-2xl text-left border transition-colors ${
                  current
                    ? "bg-pale-sage border-deep-forest/30 text-deep-forest"
                    : done
                    ? "bg-soft-sage/40 border-border-subtle text-deep-forest"
                    : "bg-white border-transparent text-muted-text"
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                    current || done
                      ? "bg-deep-forest text-warm-ivory"
                      : "bg-soft-sage text-muted-text"
                  }`}
                >
                  {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : idx + 1}
                </span>
                <span className="text-xs font-semibold truncate">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-xs text-status-danger flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white rounded-3xl border border-border-subtle p-6 sm:p-8 shadow-soft-xs space-y-6">
          {step === 0 && (
            <div className="space-y-4">
              <h1 className="font-serif text-2xl text-deep-forest">
                1. Choose Consultation Format
              </h1>
              <p className="text-xs text-muted-text">
                Select how you would like to connect with {therapist.fullName}.
              </p>

              <div className="space-y-3">
                {therapist.services.map((svc, idx) => (
                  <button
                    key={`${svc.mode}-${idx}`}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all ${
                      selectedIdx === idx
                        ? "bg-pale-sage/60 border-deep-forest shadow-soft-xs"
                        : "bg-white border-border-subtle hover:bg-soft-sage/30"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-xs font-bold uppercase tracking-wider text-sage-dark">
                          {MODE_LABELS[svc.mode] || svc.mode}
                        </div>
                        <div className="text-sm font-serif font-semibold text-deep-forest mt-0.5">
                          {svc.title}
                        </div>
                        <p className="text-xs text-muted-text mt-1">{svc.description}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-serif text-lg font-bold text-deep-forest">
                          {formatINR(svc.feeInINR)}
                        </div>
                        <div className="text-[11px] text-muted-text">
                          {svc.durationMinutes} mins
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              <div className="flex justify-end pt-2">
                <Button onClick={() => setStep(1)} className="rounded-xl text-xs">
                  Continue to Date & Time
                </Button>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <h1 className="font-serif text-2xl text-deep-forest">
                2. Pick a Date & Live Slot
              </h1>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-ink/75 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-deep-forest" />
                  <span>Session Date</span>
                </label>
                <input
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full sm:w-64 h-11 px-3.5 rounded-xl border border-border-subtle bg-soft-sage/20 text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wide text-ink/75 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-deep-forest" />
                  <span>Available Slots (IST)</span>
                </label>

                {slotsLoading ? (
                  <p className="text-xs text-muted-text py-4">Checking real-time calendar...</p>
                ) : slots.length === 0 ? (
                  <div className="p-4 rounded-2xl bg-soft-sage/40 border border-border-subtle text-xs text-muted-text">
                    No open slots on this date for {MODE_LABELS[selectedService.mode]}. Try selecting another day.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {slots.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setScheduledTime(slot)}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-colors ${
                          scheduledTime === slot
                            ? "bg-deep-forest text-warm-ivory border-deep-forest"
                            : "bg-white text-ink border-border-subtle hover:bg-soft-sage"
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-between pt-2">
                <Button variant="outline" onClick={() => setStep(0)} className="rounded-xl text-xs">
                  Back
                </Button>
                <Button
                  disabled={!scheduledDate || !scheduledTime}
                  onClick={() => setStep(2)}
                  className="rounded-xl text-xs"
                >
                  Continue to Intake
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <h1 className="font-serif text-2xl text-deep-forest">
                3. Optional Intake & Informed Consent
              </h1>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-ink/75 block">
                  Primary Area You Would Like Support With
                </label>
                <select
                  value={concernCategory}
                  onChange={(e) => setConcernCategory(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-border-subtle bg-white text-xs"
                >
                  {therapist.specialties.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                  <option value="General Emotional Wellbeing">General Emotional Wellbeing</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-ink/75 block">
                  Private Note for {therapist.fullName} (Optional)
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share only what feels comfortable ahead of your session..."
                  className="w-full p-3.5 rounded-2xl border border-border-subtle text-xs bg-soft-sage/15"
                />
              </div>

              <label className="flex items-start gap-3 p-4 rounded-2xl bg-soft-sage/40 border border-border-subtle cursor-pointer text-xs">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  className="mt-0.5 rounded border-border-subtle text-deep-forest"
                />
                <span className="text-ink/85 leading-relaxed">
                  I understand MindMoneySoul is a planned, non-emergency mental healthcare service, sessions are confidential and never recorded, and free rescheduling/cancellation applies up to 24 hours before the slot.
                </span>
              </label>

              <div className="flex justify-between pt-2">
                <Button variant="outline" onClick={() => setStep(1)} className="rounded-xl text-xs">
                  Back
                </Button>
                <Button
                  disabled={!consentChecked}
                  onClick={() => setStep(3)}
                  className="rounded-xl text-xs"
                >
                  Review & Proceed to Pay
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <h1 className="font-serif text-2xl text-deep-forest">
                4. Review & Confirm Payment
              </h1>

              <div className="p-4 rounded-2xl bg-soft-sage/40 border border-border-subtle space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-text">Practitioner</span>
                  <strong className="text-deep-forest">{therapist.fullName}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-text">Consultation Mode</span>
                  <strong className="text-deep-forest">{MODE_LABELS[selectedService.mode]}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-text">Scheduled Slot</span>
                  <strong className="text-deep-forest">
                    {scheduledDate} at {scheduledTime} IST
                  </strong>
                </div>
                <div className="flex justify-between pt-2 border-t border-border-subtle text-sm">
                  <span className="font-semibold text-deep-forest">Total Payable</span>
                  <strong className="font-serif text-lg text-deep-forest">
                    {formatINR(selectedService.feeInINR)}
                  </strong>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-pale-sage/40 border border-border-subtle text-xs flex items-start gap-2.5">
                <CreditCard className="w-4 h-4 text-deep-forest shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-semibold text-deep-forest">
                    Instant Booking & Receipt Generation
                  </div>
                  <p className="text-muted-text leading-relaxed">
                    Confirming creates a Razorpay-ready payment record and locks your slot immediately against concurrent double-booking.
                  </p>
                </div>
              </div>

              <div className="flex justify-between pt-2">
                <Button variant="outline" onClick={() => setStep(2)} className="rounded-xl text-xs">
                  Back
                </Button>
                <Button
                  isLoading={submitting}
                  onClick={handleCheckout}
                  className="rounded-xl text-xs gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Confirm & Pay {formatINR(selectedService.feeInINR)}</span>
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Summary Card */}
        <aside className="lg:col-span-4 bg-white rounded-3xl border border-border-subtle p-6 shadow-soft-xs space-y-4">
          <div className="flex items-center gap-3 pb-4 border-b border-border-subtle">
            <div className="w-12 h-12 rounded-2xl bg-pale-sage text-deep-forest font-serif font-bold flex items-center justify-center text-lg">
              {therapist.fullName.charAt(0)}
            </div>
            <div>
              <h2 className="font-serif text-lg text-deep-forest">{therapist.fullName}</h2>
              <p className="text-[11px] text-muted-text">{therapist.title}</p>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-text">Format</span>
              <span className="font-semibold text-deep-forest">{selectedService.title}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-text">Duration</span>
              <span className="font-semibold text-deep-forest">
                {selectedService.durationMinutes} mins
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-text">Session Fee</span>
              <span className="font-semibold text-deep-forest">
                {formatINR(selectedService.feeInINR)}
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-border-subtle space-y-2 text-[11px] text-muted-text">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-status-success shrink-0" />
              <span>Full refund if cancelled &gt; 24 hours ahead</span>
            </div>
            <div className="flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-deep-forest shrink-0" />
              <span>Private intake & zero audio/video recording</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
