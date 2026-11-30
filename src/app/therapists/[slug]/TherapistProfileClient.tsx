"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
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
} from "lucide-react";

import { DemoActionModal } from "@/components/shared/DemoActionModal";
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
  const [selectedServiceIndex, setSelectedServiceIndex] = React.useState(0);
  const [demoModalOpen, setDemoModalOpen] = React.useState(false);

  const selectedService =
    therapist.services[selectedServiceIndex] || therapist.services[0];

  return (
    <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Back Link & Mock Notice */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <Link
          href="/find-a-therapist"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-deep-forest hover:text-[#3F6355] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Therapists</span>
        </Link>

        <span className="text-[11px] text-terracotta bg-terracotta-light/40 px-3 py-1 rounded-xl border border-terracotta/20 font-medium">
          {disclaimer}
        </span>
      </div>

      {/* Profile Grid: Main Information (8 Cols) + Sticky Booking Card (4 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: BIOGRAPHY, CREDENTIALS, APPROACH */}
        <div className="lg:col-span-8 space-y-8">
          {/* Header Card */}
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

          {/* About & Philosophy */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border-subtle space-y-4">
            <h2 className="font-serif text-2xl text-deep-forest">
              About & Clinical Background
            </h2>
            <p className="text-sm text-ink/80 leading-relaxed">
              {therapist.bio}
            </p>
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

          {/* Credentials */}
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
                    <p className="text-[11px] text-muted-text mt-1">
                      Legally authorized to conduct formal psycho-diagnostics and clinical psychotherapy under the Mental Healthcare Act 2017.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Focus Areas */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border-subtle space-y-4">
            <h2 className="font-serif text-2xl text-deep-forest">
              Areas of Focus
            </h2>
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

          {/* In-Person / Doorstep */}
          {(therapist.officeAddress || therapist.doorstepCoverage) && (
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

              {therapist.doorstepCoverage && (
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

        {/* RIGHT COLUMN: STICKY BOOKING CARD */}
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

            {/* Service Tabs */}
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
                      <div className="text-xs font-semibold flex items-center gap-1.5">
                        {svc.title}
                      </div>
                      <div className="text-[11px] text-muted-text">
                        {svc.durationMinutes} mins &bull; Available: {svc.availableDays.join(", ")}
                      </div>
                    </div>
                    <span className="text-xs font-bold text-deep-forest">
                      {formatINR(svc.feeInINR)}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Next Available */}
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200/60 flex items-center gap-3 text-xs text-status-success">
              <Calendar className="w-4 h-4 shrink-0" />
              <div>
                <strong>Next Available:</strong> {therapist.nextAvailableSlot}
              </div>
            </div>

            {/* CTA */}
            <div className="space-y-2">
              <Button
                variant="primary"
                size="lg"
                onClick={() => setDemoModalOpen(true)}
                className="w-full rounded-2xl shadow-soft-sm font-semibold text-sm"
              >
                Schedule Appointment
              </Button>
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

      {/* Sticky Mobile Bar */}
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
          onClick={() => setDemoModalOpen(true)}
          className="rounded-xl px-6 text-xs font-semibold"
        >
          Book Slot
        </Button>
      </div>

      <DemoActionModal
        isOpen={demoModalOpen}
        onClose={() => setDemoModalOpen(false)}
        therapistName={therapist.fullName}
      />
    </main>
  );
}
