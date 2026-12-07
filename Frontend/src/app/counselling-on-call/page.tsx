"use client";

import * as React from "react";
import Link from "next/link";
import {
  PhoneCall,
  EyeOff,
  Clock,
  Lock,
  ArrowRight,
} from "lucide-react";

import { EmergencyBanner } from "@/components/shared/EmergencyBanner";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { OrganicContainer } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { MOCK_PROFESSIONALS } from "@/data/mock";

export default function CounsellingOnCallPage() {
  const onCallPractitioners = MOCK_PROFESSIONALS.filter((t) =>
    t.services.some((s) => s.mode === "CALL")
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
                <PhoneCall className="w-3.5 h-3.5 text-deep-forest" />
                Audio-Only &bull; Zero Camera Pressure
              </div>

              <h1 className="font-serif text-3xl sm:text-5xl text-deep-forest font-normal tracking-tight leading-[1.18]">
                Counselling on Call —{" "}
                <span className="font-semibold text-[#3F6355]">Discreet, Empathetic Support</span>
              </h1>

              <p className="text-base sm:text-lg text-muted-text leading-relaxed">
                Therapy shouldn&apos;t require perfect lighting, video anxiety, or private room
                prep. Speak directly with certified counselling psychologists over an
                encrypted voice call. Gentle on your bandwidth, gentle on your nervous system.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link href="/find-a-therapist?mode=CALL">
                  <Button variant="primary" size="lg" className="rounded-2xl gap-2">
                    <span>Browse On-Call Counsellors</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <div className="text-xs text-muted-text font-medium">
                  Sessions from ₹900 &bull; Same-day slots available
                </div>
              </div>
            </div>
          </OrganicContainer>
        </section>

        {/* Why Choose Audio-Only Sessions */}
        <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <span className="text-xs font-semibold uppercase tracking-widest text-deep-forest bg-pale-sage px-3.5 py-1 rounded-full">
              Voice-Centric Care
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-deep-forest tracking-tight">
              Why clients prefer Counselling on Call
            </h2>
            <p className="text-sm text-muted-text">
              Eliminating video removes self-consciousness, allowing you to tune directly into your feelings.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border-subtle space-y-4 shadow-soft-xs">
              <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-800 flex items-center justify-center">
                <EyeOff className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl text-deep-forest">
                Complete Visual Discretion
              </h3>
              <p className="text-xs text-muted-text leading-relaxed">
                No need to worry about being seen on camera, tidying your room, or managing facial reactions. You can take the call during a walk or from a private balcony.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border-subtle space-y-4 shadow-soft-xs">
              <div className="w-12 h-12 rounded-2xl bg-soft-sage text-deep-forest flex items-center justify-center">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl text-deep-forest">
                Faster Same-Day Availability
              </h3>
              <p className="text-xs text-muted-text leading-relaxed">
                Because voice sessions have fewer logistical requirements, counsellors often have flexible same-day slots available when you need timely clarity.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border-subtle space-y-4 shadow-soft-xs">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-status-success flex items-center justify-center">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl text-deep-forest">
                Encrypted & Never Recorded
              </h3>
              <p className="text-xs text-muted-text leading-relaxed">
                MindMoneySoul operates under a strict zero-recording protocol. Audio sessions are direct, private connections that are never stored on platform servers.
              </p>
            </div>
          </div>
        </section>

        {/* Available On-Call Counsellors */}
        <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-serif text-3xl text-deep-forest tracking-tight">
                Available On-Call Practitioners
              </h2>
              <p className="text-xs text-muted-text mt-1">
                Verified psychologists offering telephone audio consultations
              </p>
            </div>
            <Link href="/find-a-therapist?mode=CALL">
              <Button variant="outline" size="sm" className="rounded-full text-xs">
                View All In Directory
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {onCallPractitioners.map((t) => (
              <div
                key={t.id}
                className="bg-white rounded-3xl p-6 border border-border-subtle shadow-soft-xs flex flex-col justify-between space-y-4"
              >
                <div>
                  <h4 className="font-serif text-xl text-deep-forest">{t.fullName}</h4>
                  <p className="text-xs font-semibold text-[#3F6355]">
                    {t.title} &bull; {t.experienceYears}+ yrs
                  </p>
                  <p className="text-xs text-muted-text mt-2 line-clamp-2">
                    {t.bio}
                  </p>
                </div>
                <div className="pt-4 border-t border-border-subtle flex items-center justify-between">
                  <span className="text-xs font-bold text-deep-forest">
                    From ₹900 / 45 mins
                  </span>
                  <Link href={`/therapists/${t.slug}`}>
                    <Button variant="primary" size="sm" className="rounded-xl text-xs">
                      Book Audio Slot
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
