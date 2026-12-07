"use client";

import * as React from "react";
import Link from "next/link";
import {
  Sparkles,
  ShieldCheck,
  Lock,
  AlertCircle,
} from "lucide-react";

import { EmergencyBanner } from "@/components/shared/EmergencyBanner";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { OrganicContainer } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function AboutPage() {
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
                <Sparkles className="w-3.5 h-3.5 text-sage" />
                Our Mission & Principles
              </div>

              <h1 className="font-serif text-3xl sm:text-5xl text-deep-forest font-normal tracking-tight leading-[1.18]">
                Restoring Trust, Dignity & Transparency in{" "}
                <span className="font-semibold text-[#3F6355]">Mental Health Care</span>
              </h1>

              <p className="text-base sm:text-lg text-muted-text leading-relaxed">
                MindMoneySoul was founded to resolve a critical challenge in India:
                finding a genuine, properly licensed clinical psychologist or counsellor
                without predatory marketing, hidden fees, clinical jargon, or algorithmic diagnosis.
              </p>
            </div>
          </OrganicContainer>
        </section>

        {/* Foundational Pillars */}
        <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <span className="text-xs font-semibold uppercase tracking-widest text-deep-forest bg-pale-sage px-3.5 py-1 rounded-full">
              Ethical Code
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-deep-forest tracking-tight">
              Our 4 Inviolable Product Principles
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white rounded-3xl p-8 border border-border-subtle shadow-soft-xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-status-success flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-2xl text-deep-forest">
                1. Mandatory Credential Verification
              </h3>
              <p className="text-xs sm:text-sm text-muted-text leading-relaxed">
                No practitioner is bookable on our platform until our clinical operations team verifies their degree certificates, identity proofs, and Rehabilitation Council of India (RCI) registration numbers against official government registries.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-border-subtle shadow-soft-xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-soft-sage text-deep-forest flex items-center justify-center">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-2xl text-deep-forest">
                2. Privacy Without Compromise
              </h3>
              <p className="text-xs sm:text-sm text-muted-text leading-relaxed">
                We operate under a strict zero-recording policy. Video and on-call audio sessions are never recorded, transcribed, or stored on platform servers. Sensitive customer concerns are never surfaced on shared dashboard screens.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-border-subtle shadow-soft-xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-pale-sage text-deep-forest flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-2xl text-deep-forest">
                3. Zero Algorithmic Diagnosis
              </h3>
              <p className="text-xs sm:text-sm text-muted-text leading-relaxed">
                We believe diagnosis is an empathetic human clinical responsibility, not an algorithm&apos;s output. Our matching tools only evaluate factual preferences (language, mode, fee, availability) and never promise clinical outcomes or treatment success.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-border-subtle shadow-soft-xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-800 flex items-center justify-center">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-2xl text-deep-forest">
                4. Clear Intermediary Boundaries & Crisis Transparency
              </h3>
              <p className="text-xs sm:text-sm text-muted-text leading-relaxed">
                MindMoneySoul is an intermediary discovery and appointment scheduling marketplace under the Information Technology Act, 2000. We are not an emergency hospital, and our platforms always provide visible direct access to India&apos;s 24/7 free helplines (Tele-MANAS: 14416).
              </p>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto text-center space-y-6">
          <div className="p-8 sm:p-12 rounded-3xl bg-soft-sage border border-border-subtle space-y-4">
            <h3 className="font-serif text-2xl sm:text-3xl text-deep-forest">
              Experience the difference of calm, verified care.
            </h3>
            <p className="text-xs sm:text-sm text-muted-text max-w-lg mx-auto">
              Browse transparent profiles, explore evidence-based specializations, and book your session in complete confidentiality.
            </p>
            <div className="pt-2 flex justify-center">
              <Link href="/find-a-therapist">
                <Button variant="primary" size="md" className="rounded-full px-7">
                  Explore Verified Directory
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
