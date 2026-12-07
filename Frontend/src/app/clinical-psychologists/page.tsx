"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ShieldCheck,
  FileCheck2,
  ArrowRight,
  BookOpen,
} from "lucide-react";

import { EmergencyBanner } from "@/components/shared/EmergencyBanner";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { OrganicContainer, Card, CardHeader, CardFooter } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { VerificationBadge } from "@/components/ui/Badge";
import { MOCK_PROFESSIONALS, MOCK_DATA_DISCLAIMER } from "@/data/mock";
import { formatINR } from "@/lib/utils";

export default function ClinicalPsychologyPage() {
  const clinicalPsychologists = MOCK_PROFESSIONALS.filter(
    (t) => t.isRciRegistered || t.title === "Clinical Psychologist"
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
                <ShieldCheck className="w-3.5 h-3.5 text-status-success" />
                RCI Licensed Clinical Practice
              </div>

              <h1 className="font-serif text-3xl sm:text-5xl text-deep-forest font-normal tracking-tight leading-[1.18]">
                Clinical Psychologists in India —{" "}
                <span className="font-semibold text-[#3F6355]">Verified & Regulated</span>
              </h1>

              <p className="text-base sm:text-lg text-muted-text leading-relaxed">
                Receive evidence-based clinical psychotherapy, formal psycho-diagnostics,
                and psychiatric co-care with licensed practitioners holding accredited hospital
                M.Phil degrees and official Rehabilitation Council of India (RCI) licensure.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link href="/find-a-therapist?mode=ONLINE_VIDEO">
                  <Button variant="primary" size="lg" className="rounded-2xl gap-2">
                    <span>Browse Licensed Psychologists</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link href="/about">
                  <Button variant="outline" size="md" className="rounded-2xl bg-white/80">
                    How We Verify Licensure
                  </Button>
                </Link>
              </div>
            </div>
          </OrganicContainer>
        </section>

        {/* Why Clinical Psychology Matters */}
        <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <span className="text-xs font-semibold uppercase tracking-widest text-deep-forest bg-pale-sage px-3.5 py-1 rounded-full">
              Legal & Clinical Distinctions
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl text-deep-forest tracking-tight">
              What sets Clinical Psychologists apart?
            </h2>
            <p className="text-sm text-muted-text">
              In India, clinical psychology is a legally regulated medical-allied discipline governed by the Mental Healthcare Act 2017.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border-subtle space-y-4 shadow-soft-xs">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-status-success flex items-center justify-center">
                <FileCheck2 className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl text-deep-forest">
                2-Year Intensive Hospital M.Phil
              </h3>
              <p className="text-xs text-muted-text leading-relaxed">
                Practitioners complete rigorous full-time clinical residency at institutions like NIMHANS, CIP Ranchi, or IBHAS treating complex clinical conditions under supervision.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border-subtle space-y-4 shadow-soft-xs">
              <div className="w-12 h-12 rounded-2xl bg-soft-sage text-deep-forest flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl text-deep-forest">
                Central Rehabilitation Register (CRR)
              </h3>
              <p className="text-xs text-muted-text leading-relaxed">
                Every verified clinical psychologist on our platform has their unique CRR number verified against the official Indian government registry before publishing.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border-subtle space-y-4 shadow-soft-xs">
              <div className="w-12 h-12 rounded-2xl bg-pale-sage text-deep-forest flex items-center justify-center">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl text-deep-forest">
                Formal Diagnostics & Evidence Psychotherapy
              </h3>
              <p className="text-xs text-muted-text leading-relaxed">
                Qualified to conduct formal psychometric assessments and structured therapies such as CBT, DBT, ACT, and Exposure Therapy for OCD, depression, and trauma.
              </p>
            </div>
          </div>
        </section>

        {/* Verified Clinical Psychologists List */}
        <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-serif text-3xl text-deep-forest tracking-tight">
                Verified Clinical Psychologists
              </h2>
              <p className="text-xs text-muted-text mt-1">
                {MOCK_DATA_DISCLAIMER}
              </p>
            </div>
            <Link href="/find-a-therapist">
              <Button variant="outline" size="sm" className="rounded-full text-xs">
                View All Directory Filters
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {clinicalPsychologists.map((therapist) => (
              <Card
                key={therapist.id}
                hoverEffect
                className="bg-white border-border-subtle flex flex-col justify-between"
              >
                <CardHeader className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="relative w-16 h-16 rounded-2xl overflow-hidden shrink-0 border border-border-subtle shadow-soft-xs">
                      <Image
                        src={therapist.avatarUrl}
                        alt={therapist.fullName}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-serif text-xl font-normal text-deep-forest truncate">
                        {therapist.fullName}
                      </h4>
                      <p className="text-xs font-semibold text-[#3F6355]">
                        {therapist.title} &bull; {therapist.experienceYears}+ yrs
                      </p>
                      <div className="mt-1">
                        <VerificationBadge
                          status={therapist.verificationStatus}
                          isRci={therapist.isRciRegistered}
                          rciNumber={therapist.rciNumber}
                        />
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-muted-text line-clamp-2 leading-relaxed">
                    {therapist.bio}
                  </p>

                  <div className="space-y-1 text-xs">
                    <div className="text-[11px] text-stone-500">
                      Languages:{" "}
                      <strong className="text-deep-forest font-medium">
                        {therapist.languages.join(", ")}
                      </strong>
                    </div>
                  </div>
                </CardHeader>

                <CardFooter className="flex-col items-stretch pt-4 border-t border-border-subtle/50 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <span className="text-muted-text">Starting fee: </span>
                      <strong className="text-deep-forest text-sm">
                        {formatINR(therapist.startingFee)}
                      </strong>
                    </div>
                    <span className="text-[11px] text-muted-text">
                      {therapist.nextAvailableSlot}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Link href={`/therapists/${therapist.slug}`}>
                      <Button
                        variant="secondary"
                        size="sm"
                        className="w-full rounded-xl text-xs"
                      >
                        Profile
                      </Button>
                    </Link>
                    <Link href={`/therapists/${therapist.slug}`}>
                      <Button
                        variant="primary"
                        size="sm"
                        className="w-full rounded-xl text-xs"
                      >
                        Book Slot
                      </Button>
                    </Link>
                  </div>
                </CardFooter>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
