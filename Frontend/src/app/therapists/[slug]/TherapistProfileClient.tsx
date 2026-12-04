"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Calendar,
  Lock,
  ArrowLeft,
  MapPin,
  Globe,
  Award,
  Building,
  Home,
  FileCheck2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { VerificationBadge } from "@/components/ui/Badge";
import { ProfessionalProfile } from "@/types";
import { formatINR } from "@/lib/utils";

export function TherapistProfileClient({
  therapist,
  disclaimer,
}: {
  therapist: ProfessionalProfile;
  disclaimer: string;
}) {
  const router = useRouter();
  const [selectedServiceIndex, setSelectedServiceIndex] = React.useState(0);
  const [bookingModalOpen, setBookingModalOpen] = React.useState(false);

  const [scheduledDate, setScheduledDate] = React.useState("");
  const [slotsState, setSlotsState] = React.useState<{ key: string; list: string[] }>({
    key: "",
    list: [],
  });
  const [scheduledTime, setScheduledTime] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [isBooking, setIsBooking] = React.useState(false);
  const [bookingError, setBookingError] = React.useState<string | null>(null);
  const [bookingSuccessRef, setBookingSuccessRef] = React.useState<string | null>(null);

  const selectedService =
    therapist.services[selectedServiceIndex] || therapist.services[0];

  const openQuickBookingModal = () => {
    setBookingSuccessRef(null);
    setBookingError(null);
    if (!scheduledDate) {
      const d = new Date();
      d.setDate(d.getDate() + 1);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const dd = String(d.getDate()).padStart(2, "0");
      setScheduledDate(`${yyyy}-${mm}-${dd}`);
    }
    setBookingModalOpen(true);
  };

  const queryKey =
    bookingModalOpen && scheduledDate && selectedService
      ? `${therapist.id}:${scheduledDate}:${selectedService.mode}`
      : "";
  const slotsLoading = Boolean(queryKey) && slotsState.key !== queryKey;
  const availableSlots = slotsState.key === queryKey ? slotsState.list : [];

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
        const list = Array.isArray(data.slots) && data.slots.length > 0 ? data.slots : [];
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
  }, [queryKey, scheduledDate, selectedService, therapist.id]);

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError(null);
    setIsBooking(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          professionalId: therapist.id,
          mode: selectedService.mode,
          scheduledDate,
          scheduledTime,
          concernCategory: therapist.specialties[0],
          notes,
        }),
      });
      const data = await res.json();
      if (res.status === 401) {
        router.push("/auth/sign-in");
        return;
      }
      if (!res.ok) {
        setBookingError(data.error || "Unable to schedule appointment.");
        return;
      }
      setBookingSuccessRef(data.booking?.bookingRef || "CONFIRMED");
    } catch {
      setBookingError("Network error scheduling session.");
    } finally {
      setIsBooking(false);
    }
  };

  return (
    <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Back Link & Sample Notice */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <Link
          href="/find-a-therapist"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-deep-forest hover:text-[#3F6355] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Therapists</span>
        </Link>

        {therapist.isMock && (
          <span className="text-[11px] text-terracotta bg-terracotta-light/40 px-3 py-1 rounded-xl border border-terracotta/20 font-medium">
            {disclaimer}
          </span>
        )}
      </div>

      {/* Profile Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-8">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border-subtle shadow-soft-xs space-y-6">
            <div className="flex flex-col sm:flex-row items-start gap-6">
              <div className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-3xl overflow-hidden shrink-0 border-4 border-soft-sage shadow-soft-sm">
                <Image
                  src={therapist.avatarUrl}
                  alt={therapist.fullName}
                  fill
                  className="object-cover"
                  priority
                  unoptimized
                />
              </div>

              <div className="space-y-3 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <VerificationBadge
                    status={therapist.verificationStatus}
                    isRci={therapist.isRciRegistered}
                    rciNumber={therapist.rciNumber}
                  />
                  <span className="text-xs text-muted-text font-medium">
                    &bull; {therapist.experienceYears}+ Years Clinical Practice
                  </span>
                </div>

                <h1 className="font-serif text-3xl sm:text-4xl text-deep-forest font-normal">
                  {therapist.fullName}
                </h1>

                <p className="text-sm font-semibold text-[#3F6355]">
                  {therapist.title}
                </p>

                <p className="text-xs text-muted-text">
                  {therapist.qualificationSummary}
                </p>

                <div className="flex flex-wrap items-center gap-4 text-xs text-stone-600 pt-2 border-t border-border-subtle/60">
                  <div className="flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-deep-forest" />
                    <span>{therapist.languages.join(", ")}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-deep-forest" />
                    <span>{therapist.city}, India</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border-subtle space-y-4">
            <h2 className="font-serif text-2xl text-deep-forest">
              About & Clinical Background
            </h2>
            <p className="text-sm text-ink/80 leading-relaxed">{therapist.bio}</p>
            <div className="p-4 rounded-2xl bg-soft-sage/60 border border-border-subtle/80 space-y-1.5">
              <h4 className="text-xs uppercase tracking-wider font-semibold text-deep-forest">
                Therapeutic Style & Philosophy
              </h4>
              <p className="text-xs text-muted-text leading-relaxed">
                &ldquo;{therapist.therapeuticApproach}&rdquo;
              </p>
              <p className="text-[10px] text-muted-text italic">
                *Therapy is collaborative; no outcomes or timelines are guaranteed.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border-subtle space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-border-subtle/80">
              <h2 className="font-serif text-2xl text-deep-forest flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-status-success" />
                Credentials & Licensure
              </h2>
              <span className="text-xs text-status-success font-semibold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                Verified by Administrator
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-stone-50 border border-border-subtle">
                <Award className="w-4 h-4 text-deep-forest shrink-0 mt-0.5" />
                <div>
                  <strong className="text-deep-forest block text-sm">
                    Academic Degree & Qualifications
                  </strong>
                  <span className="text-muted-text">{therapist.qualificationSummary}</span>
                </div>
              </div>

              {therapist.isRciRegistered && therapist.rciNumber && (
                <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-emerald-50/50 border border-emerald-200/60">
                  <ShieldCheck className="w-4 h-4 text-status-success shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-status-success block text-sm">
                      Rehabilitation Council of India (RCI) Licensure
                    </strong>
                    <span className="text-stone-700">
                      Central Rehabilitation Register (CRR) No:{" "}
                      <code className="font-mono font-semibold bg-white px-2 py-0.5 rounded border border-emerald-200">
                        {therapist.rciNumber}
                      </code>
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border-subtle space-y-4">
            <h2 className="font-serif text-2xl text-deep-forest">Areas of Focus</h2>
            <div className="flex flex-wrap gap-2">
              {therapist.specialties.map((spec, i) => (
                <span
                  key={i}
                  className="px-3.5 py-1.5 rounded-2xl text-xs font-semibold bg-soft-sage text-deep-forest border border-border-subtle"
                >
                  {spec}
                </span>
              ))}
            </div>
          </div>

          {(therapist.officeAddress ||
            (therapist.doorstepCoverage && therapist.doorstepCoverage.length > 0)) && (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border-subtle space-y-4">
              <h2 className="font-serif text-2xl text-deep-forest flex items-center gap-2">
                <MapPin className="w-5 h-5 text-deep-forest" />
                Service Location & Coverage
              </h2>

              {therapist.officeAddress && (
                <div className="p-4 rounded-2xl bg-stone-50 border border-border-subtle space-y-1 text-xs">
                  <div className="flex items-center gap-2 font-semibold text-deep-forest">
                    <Building className="w-4 h-4" />
                    <span>In-Clinic Address (By Appointment Only)</span>
                  </div>
                  <p className="text-muted-text pl-6">{therapist.officeAddress}</p>
                </div>
              )}

              {therapist.doorstepCoverage && therapist.doorstepCoverage.length > 0 && (
                <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200/60 space-y-1 text-xs">
                  <div className="flex items-center gap-2 font-semibold text-amber-900">
                    <Home className="w-4 h-4" />
                    <span>Doorstep Consultation Service Zones</span>
                  </div>
                  <p className="text-amber-800 pl-6">
                    Available in: {therapist.doorstepCoverage.join(", ")}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sticky Booking Card */}
        <div className="lg:col-span-4 sticky top-28 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-border-subtle shadow-soft-md space-y-6">
            <div className="space-y-1 pb-4 border-b border-border-subtle/80">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-text">
                Choose Consultation Mode
              </span>
              <div className="flex items-baseline gap-2 pt-1">
                <span className="font-serif text-3xl font-bold text-deep-forest">
                  {formatINR(selectedService.feeInINR)}
                </span>
                <span className="text-xs text-muted-text">
                  / {selectedService.durationMinutes} min session
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-text">
                Available Services:
              </label>
              <div className="space-y-2">
                {therapist.services.map((svc, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedServiceIndex(idx)}
                    className={`w-full p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between ${
                      selectedServiceIndex === idx
                        ? "bg-soft-sage border-deep-forest shadow-soft-xs text-deep-forest"
                        : "bg-white border-border-subtle text-ink hover:bg-stone-50"
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="text-xs font-semibold">{svc.title}</div>
                      <div className="text-[11px] text-muted-text">
                        {svc.durationMinutes} mins &bull; {svc.availableDays.join(", ")}
                      </div>
                    </div>
                    <span className="text-xs font-bold text-deep-forest">
                      {formatINR(svc.feeInINR)}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200/60 flex items-center gap-3 text-xs text-status-success">
              <Calendar className="w-4 h-4 shrink-0" />
              <div>
                <strong>Next Available:</strong> {therapist.nextAvailableSlot}
              </div>
            </div>

            <div className="space-y-2">
              <Button
                variant="primary"
                size="lg"
                onClick={openQuickBookingModal}
                className="w-full rounded-2xl shadow-soft-sm font-semibold text-sm"
              >
                Quick Slot Preview
              </Button>
              <Link
                href={`/book/${therapist.slug}?mode=${selectedService.mode}`}
                className="block"
              >
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full rounded-2xl font-semibold text-sm bg-soft-sage/40"
                >
                  Open Step-by-Step Booking Flow
                </Button>
              </Link>
              <p className="text-[11px] text-center text-muted-text">
                Free cancellation or reschedule up to 24 hours before session.
              </p>
            </div>

            <div className="pt-4 border-t border-border-subtle/80 space-y-2.5 text-xs text-muted-text">
              <div className="flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-deep-forest" />
                <span>Confidential, Zero Recording Platform</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-status-success" />
                <span>Verified Credentials Guarantee</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-border-subtle px-4 py-3 flex items-center justify-between gap-4 z-40 shadow-soft-xl">
        <div>
          <div className="text-xs text-muted-text">Starting at</div>
          <div className="text-base font-serif font-bold text-deep-forest">
            {formatINR(therapist.startingFee)}
          </div>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={openQuickBookingModal}
          className="rounded-xl px-6 text-xs font-semibold"
        >
          Book Slot
        </Button>
      </div>

      {/* Live Booking Modal */}
      <Modal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        title={`Schedule with ${therapist.fullName}`}
        description={`${selectedService.title} • ${formatINR(selectedService.feeInINR)} (${selectedService.durationMinutes} mins)`}
        size="md"
      >
        {bookingSuccessRef ? (
          <div className="space-y-4 text-center py-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-status-success flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="font-serif text-2xl text-deep-forest">
              Appointment Confirmed
            </h3>
            <p className="text-xs text-muted-text">
              Booking Reference:{" "}
              <strong className="text-deep-forest">{bookingSuccessRef}</strong>
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <Link href="/dashboard/appointments">
                <Button variant="primary" size="sm" className="rounded-xl text-xs">
                  View in My Dashboard
                </Button>
              </Link>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setBookingModalOpen(false)}
                className="rounded-xl text-xs"
              >
                Close
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleConfirmBooking} className="space-y-4 text-xs">
            {bookingError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-status-danger flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{bookingError}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="font-semibold uppercase tracking-wide text-ink/75 block">
                Select Date
              </label>
              <input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                required
                className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-soft-sage/30 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold uppercase tracking-wide text-ink/75 block">
                Available Time Slots (Live Calendar)
              </label>
              {slotsLoading ? (
                <p className="text-xs text-muted-text py-2">Loading live slots...</p>
              ) : availableSlots.length === 0 ? (
                <p className="text-xs text-muted-text py-2">
                  No open slots available for this date. Try another date.
                </p>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {availableSlots.map((time) => (
                    <button
                      key={time}
                      type="button"
                      onClick={() => setScheduledTime(time)}
                      className={`py-2 px-2.5 rounded-xl border font-semibold transition-colors ${
                        scheduledTime === time
                          ? "bg-deep-forest text-warm-ivory border-deep-forest"
                          : "bg-white text-ink border-border-subtle hover:bg-soft-sage"
                      }`}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold uppercase tracking-wide text-ink/75 block">
                Optional Session Note
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any preference you'd like the therapist to know..."
                className="w-full px-3 py-2 rounded-xl border border-border-subtle text-xs"
              />
            </div>

            <p className="text-[11px] text-muted-text">
              Note: You must be signed in as a Client (via OTP) to confirm a slot.
            </p>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setBookingModalOpen(false)}
                className="rounded-xl"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={isBooking}
                className="rounded-xl"
              >
                Confirm Appointment
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </main>
  );
}
