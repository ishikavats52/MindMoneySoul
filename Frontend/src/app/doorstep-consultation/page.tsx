"use client";

import * as React from "react";
import Link from "next/link";
import {
  Home,
  ShieldCheck,
  Clock,
  ArrowRight,
} from "lucide-react";

import { EmergencyBanner } from "@/components/shared/EmergencyBanner";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { OrganicContainer } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { MOCK_PROFESSIONALS } from "@/data/mock";
import { formatINR } from "@/lib/utils";

export default function DoorstepConsultationPage() {
  const doorstepTherapists = MOCK_PROFESSIONALS.filter((t) =>
    t.services.some((s) => s.mode === "DOORSTEP")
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
                <Home className="w-3.5 h-3.5 text-terracotta" />
                Compassionate In-Home Care &bull; Select Cities
              </div>

              <h1 className="font-serif text-3xl sm:text-5xl text-deep-forest font-normal tracking-tight leading-[1.18]">
                Doorstep Consultation —{" "}
                <span className="font-semibold text-[#3F6355]">Therapy in Your Safe Haven</span>
              </h1>

              <p className="text-base sm:text-lg text-muted-text leading-relaxed">
                When travel is difficult due to mobility constraints, chronic pain,
                elderly care requirements, or intense agoraphobia, our verified
                psychologists visit you in the comfort and familiarity of your own home.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link href="/find-a-therapist?mode=DOORSTEP">
                  <Button variant="primary" size="lg" className="rounded-2xl gap-2">
                    <span>Find Doorstep Therapists</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <div className="text-xs text-muted-text font-medium">
                  Currently active in Chennai, Bengaluru, & Kochi zones
                </div>
              </div>
            </div>
          </OrganicContainer>
        </section>

        {/* Why Doorstep Consultations */}
        <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <span className="text-xs font-semibold uppercase tracking-widest text-deep-forest bg-pale-sage px-3.5 py-1 rounded-full">
              Dignity & Accessibility
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-deep-forest tracking-tight">
              Designed for unique life situations
            </h2>
            <p className="text-sm text-muted-text">
              Bringing professional psychological support directly to individuals who cannot travel to a clinic.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border-subtle space-y-4 shadow-soft-xs">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-800 flex items-center justify-center">
                <Home className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl text-deep-forest">
                Elderly & Geriatric Wellness
              </h3>
              <p className="text-xs text-muted-text leading-relaxed">
                Gentle cognitive support, memory care assistance, and emotional presence for senior family members in their familiar environment.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border-subtle space-y-4 shadow-soft-xs">
              <div className="w-12 h-12 rounded-2xl bg-soft-sage text-deep-forest flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl text-deep-forest">
                Police-Verified Practitioners
              </h3>
              <p className="text-xs text-muted-text leading-relaxed">
                Therapists offering doorstep services submit mandatory government address verification, background vetting, and signed platform safety agreements.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border-subtle space-y-4 shadow-soft-xs">
              <div className="w-12 h-12 rounded-2xl bg-pale-sage text-deep-forest flex items-center justify-center">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl text-deep-forest">
                Unrushed 60-Minute Sessions
              </h3>
              <p className="text-xs text-muted-text leading-relaxed">
                Doorstep appointments include buffer windows and deliberate 60-minute session blocks ensuring patient care is unhurried.
              </p>
            </div>
          </div>
        </section>

        {/* Available Doorstep Practitioners */}
        <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-serif text-3xl text-deep-forest tracking-tight">
                Doorstep Practitioners
              </h2>
              <p className="text-xs text-muted-text mt-1">
                Verified professionals offering in-home psychological care
              </p>
            </div>
            <Link href="/find-a-therapist?mode=DOORSTEP">
              <Button variant="outline" size="sm" className="rounded-full text-xs">
                View All In Directory
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {doorstepTherapists.map((t) => (
              <div
                key={t.id}
                className="bg-white rounded-3xl p-6 sm:p-8 border border-border-subtle shadow-soft-xs flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h4 className="font-serif text-2xl text-deep-forest">{t.fullName}</h4>
                    <span className="text-xs font-semibold text-deep-forest bg-soft-sage px-3 py-1 rounded-full">
                      {t.city}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#3F6355] mt-1">
                    {t.title} &bull; {t.qualificationSummary}
                  </p>
                  <p className="text-xs text-muted-text mt-3 leading-relaxed">
                    {t.bio}
                  </p>

                  {t.doorstepCoverage && (
                    <div className="mt-4 p-3 rounded-xl bg-amber-50/50 border border-amber-200/60 text-xs text-amber-900">
                      <strong>Coverage Neighborhoods:</strong> {t.doorstepCoverage.join(", ")}
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-border-subtle flex items-center justify-between">
                  <div>
                    <span className="text-xs text-muted-text">Starting at </span>
                    <strong className="text-base text-deep-forest">
                      {formatINR(t.services.find((s) => s.mode === "DOORSTEP")?.feeInINR || 2200)}
                    </strong>
                    <span className="text-xs text-muted-text"> / 60 mins</span>
                  </div>
                  <Link href={`/therapists/${t.slug}`}>
                    <Button variant="primary" size="sm" className="rounded-xl text-xs">
                      View Profile & Book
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
