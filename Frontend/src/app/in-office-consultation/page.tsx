"use client";

import * as React from "react";
import Link from "next/link";
import {
  Building,
  MapPin,
  ArrowRight,
  Sparkles,
  VolumeX,
} from "lucide-react";

import { EmergencyBanner } from "@/components/shared/EmergencyBanner";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { OrganicContainer } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { MOCK_PROFESSIONALS } from "@/data/mock";
import { formatINR } from "@/lib/utils";

export default function InOfficeConsultationPage() {
  const inOfficeTherapists = MOCK_PROFESSIONALS.filter((t) =>
    t.services.some((s) => s.mode === "IN_OFFICE")
  );

  return (
    <div className="min-h-screen flex flex-col bg-warm-ivory text-ink">
      <EmergencyBanner />
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="pt-8 sm:pt-12 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <OrganicContainer className="relative">
            <div className="max-w-3xl space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-border-subtle text-xs font-semibold text-deep-forest shadow-soft-xs">
                <Building className="w-3.5 h-3.5 text-deep-forest" />
                Quiet, Soundproof Clinical Spaces
              </div>

              <h1 className="font-serif text-3xl sm:text-5xl text-deep-forest font-normal tracking-tight leading-[1.18]">
                In-Office Consultations —{" "}
                <span className="font-semibold text-[#3F6355]">Sanctuary in the City</span>
              </h1>

              <p className="text-base sm:text-lg text-muted-text leading-relaxed">
                Experience the grounding focus of face-to-face dialogue in calm,
                soundproof private practices across Bengaluru, Delhi, Mumbai, and Chennai.
                Zero domestic interruptions, total confidentiality, and supportive body presence.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link href="/find-a-therapist?mode=IN_OFFICE">
                  <Button variant="primary" size="lg" className="rounded-2xl gap-2">
                    <span>Find In-Clinic Therapists</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <div className="text-xs text-muted-text font-medium">
                  Clinics in Indiranagar, GK1, Bandra, Adyar & more
                </div>
              </div>
            </div>
          </OrganicContainer>
        </section>

        {/* Why Choose In-Office */}
        <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <span className="text-xs font-semibold uppercase tracking-widest text-deep-forest bg-pale-sage px-3.5 py-1 rounded-full">
              Grounding Presence
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-deep-forest tracking-tight">
              Why clients choose in-person sessions
            </h2>
            <p className="text-sm text-muted-text">
              Stepping away from screens into a dedicated psychological environment accelerates emotional processing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border-subtle space-y-4 shadow-soft-xs">
              <div className="w-12 h-12 rounded-2xl bg-soft-sage text-deep-forest flex items-center justify-center">
                <VolumeX className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl text-deep-forest">
                Soundproof Private Rooms
              </h3>
              <p className="text-xs text-muted-text leading-relaxed">
                Quiet acoustic environments ensure that you can speak without lowering your voice or worrying about family members overhearing.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border-subtle space-y-4 shadow-soft-xs">
              <div className="w-12 h-12 rounded-2xl bg-pale-sage text-deep-forest flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl text-deep-forest">
                Complete Somatic & Non-Verbal Attunement
              </h3>
              <p className="text-xs text-muted-text leading-relaxed">
                Therapists can observe subtle micro-expressions, posture shifts, and breathing patterns that might be missed across video screens.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border-subtle space-y-4 shadow-soft-xs">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-status-success flex items-center justify-center">
                <MapPin className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl text-deep-forest">
                A Tangible Transition Ritual
              </h3>
              <p className="text-xs text-muted-text leading-relaxed">
                The commute to and from the clinic creates a psychological decompression buffer between therapy and your daily routine.
              </p>
            </div>
          </div>
        </section>

        {/* Available In-Office Clinics */}
        <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-serif text-3xl text-deep-forest tracking-tight">
                In-Clinic Practitioners
              </h2>
              <p className="text-xs text-muted-text mt-1">
                Verified psychologists offering in-office appointments
              </p>
            </div>
            <Link href="/find-a-therapist?mode=IN_OFFICE">
              <Button variant="outline" size="sm" className="rounded-full text-xs">
                View All In Directory
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {inOfficeTherapists.map((t) => (
              <div
                key={t.id}
                className="bg-white rounded-3xl p-6 border border-border-subtle shadow-soft-xs flex flex-col justify-between space-y-4"
              >
                <div>
                  <h4 className="font-serif text-xl text-deep-forest">{t.fullName}</h4>
                  <p className="text-xs font-semibold text-[#3F6355]">
                    {t.title} &bull; {t.city}
                  </p>
                  <p className="text-xs text-muted-text mt-2 line-clamp-2">
                    {t.bio}
                  </p>

                  {t.officeAddress && (
                    <div className="mt-3 p-2.5 rounded-xl bg-stone-50 border border-border-subtle text-[11px] text-muted-text flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 text-deep-forest shrink-0 mt-0.5" />
                      <span>{t.officeAddress}</span>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-border-subtle flex items-center justify-between">
                  <span className="text-xs font-bold text-deep-forest">
                    {formatINR(t.services.find((s) => s.mode === "IN_OFFICE")?.feeInINR || 1800)} / session
                  </span>
                  <Link href={`/therapists/${t.slug}`}>
                    <Button variant="primary" size="sm" className="rounded-xl text-xs">
                      Book Clinic Slot
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
