"use client";

import * as React from "react";
import {
  PhoneCall,
  AlertTriangle,
  Wind,
} from "lucide-react";

import { EmergencyBanner } from "@/components/shared/EmergencyBanner";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { OrganicContainer } from "@/components/ui/Card";

export default function SafetyAndCrisisPage() {
  return (
    <div className="min-h-screen flex flex-col bg-warm-ivory text-ink">
      <EmergencyBanner />
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="pt-8 sm:pt-12 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <OrganicContainer className="relative">
            <div className="max-w-3xl space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-terracotta-light text-terracotta-dark border border-terracotta/30 text-xs font-semibold shadow-soft-xs">
                <AlertTriangle className="w-3.5 h-3.5 text-terracotta" />
                Emergency & Safety Protocol
              </div>

              <h1 className="font-serif text-3xl sm:text-5xl text-deep-forest font-normal tracking-tight leading-[1.18]">
                Crisis Support & Safety Resources —{" "}
                <span className="font-semibold text-[#3F6355]">You Are Not Alone</span>
              </h1>

              <p className="text-base sm:text-lg text-muted-text leading-relaxed">
                If you are experiencing acute emotional distress, thoughts of self-harm,
                or a medical emergency, immediate compassionate support is available right now
                through India&apos;s verified national helplines.
              </p>
            </div>
          </OrganicContainer>
        </section>

        {/* 24/7 National Emergency Helplines Grid */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-10">
            <span className="text-xs font-semibold uppercase tracking-widest text-terracotta-dark bg-terracotta-light px-3.5 py-1 rounded-full">
              Free & Confidential &bull; 24 Hours
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-deep-forest tracking-tight">
              India&apos;s 24/7 Verified Crisis Lines
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Helpline 1: Tele-MANAS */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-terracotta/30 shadow-soft-md space-y-5 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-terracotta-dark uppercase tracking-wider">
                    Ministry of Health, Govt. of India
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] bg-emerald-50 text-status-success font-semibold border border-emerald-200">
                    Toll-Free 24/7
                  </span>
                </div>
                <h3 className="font-serif text-2xl text-deep-forest">
                  Tele-MANAS Helpline
                </h3>
                <p className="text-xs text-muted-text leading-relaxed">
                  National mental health program connecting callers with certified clinical psychologists and counsellors in 20+ regional Indian languages.
                </p>
              </div>

              <div className="pt-4 border-t border-border-subtle">
                <a
                  href="tel:14416"
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl bg-terracotta text-white font-bold text-sm hover:bg-terracotta-dark transition-colors shadow-soft-sm"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Call 14416 (or 1800-891-4416)</span>
                </a>
              </div>
            </div>

            {/* Helpline 2: KIRAN */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border-subtle shadow-soft-xs space-y-5 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-deep-forest uppercase tracking-wider">
                    Dept. of Empowerment of PwDs
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] bg-soft-sage text-deep-forest font-semibold">
                    Govt. Official
                  </span>
                </div>
                <h3 className="font-serif text-2xl text-deep-forest">
                  KIRAN Mental Health Helpline
                </h3>
                <p className="text-xs text-muted-text leading-relaxed">
                  24x7 toll-free helpline dedicated to early screening, first-aid, psychological support, distress management, and mental well-being.
                </p>
              </div>

              <div className="pt-4 border-t border-border-subtle">
                <a
                  href="tel:18005990019"
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl bg-deep-forest text-warm-ivory font-bold text-sm hover:bg-deep-forest-dark transition-colors shadow-soft-sm"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Call 1800-599-0019</span>
                </a>
              </div>
            </div>

            {/* Helpline 3: Vandrevala Foundation */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border-subtle shadow-soft-xs space-y-5 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-deep-forest uppercase tracking-wider">
                    Non-Profit Trust
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] bg-pale-sage text-deep-forest font-semibold">
                    Multi-Lingual
                  </span>
                </div>
                <h3 className="font-serif text-2xl text-deep-forest">
                  Vandrevala Foundation
                </h3>
                <p className="text-xs text-muted-text leading-relaxed">
                  Free 24x7 crisis counselling helpline staffed by trained clinical counsellors providing active listening, crisis intervention, and emotional de-escalation.
                </p>
              </div>

              <div className="pt-4 border-t border-border-subtle">
                <a
                  href="tel:+919999666555"
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl bg-soft-sage text-deep-forest font-bold text-sm hover:bg-sage-light transition-colors border border-border-subtle"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Call +91 9999 666 555</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Immediate Grounding Technique */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-20">
          <div className="bg-white rounded-3xl p-6 sm:p-10 border border-border-subtle space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-soft-sage flex items-center justify-center text-deep-forest">
                <Wind className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-2xl text-deep-forest">
                Immediate Somatic Grounding (5-4-3-2-1 Technique)
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-muted-text leading-relaxed">
              If your heart is racing or you feel overwhelmed right now, take a slow breath through your nose and gently look around your room:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-2xl bg-stone-50 border border-border-subtle space-y-1">
                <strong className="text-deep-forest block">5 Things You Can See</strong>
                <span className="text-muted-text">A pattern on the wall, light through a window, a pen.</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-stone-50 border border-border-subtle space-y-1">
                <strong className="text-deep-forest block">4 Things You Can Touch</strong>
                <span className="text-muted-text">The fabric of your sleeve, cool tabletop, feet on the floor.</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-stone-50 border border-border-subtle space-y-1">
                <strong className="text-deep-forest block">3 Things You Can Hear</strong>
                <span className="text-muted-text">Distant traffic, hum of a fan, birds outside.</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-stone-50 border border-border-subtle space-y-1">
                <strong className="text-deep-forest block">2 Things You Can Smell / Taste</strong>
                <span className="text-muted-text">Fresh air, tea, a mint, or simply take a sip of cool water.</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
