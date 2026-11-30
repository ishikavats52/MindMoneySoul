import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  CheckCircle2,
  Info,
} from "lucide-react";

import { EmergencyBanner } from "@/components/shared/EmergencyBanner";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { Card, CardHeader, CardFooter } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { VerificationBadge } from "@/components/ui/Badge";
import {
  MOCK_CONCERN_CATEGORIES,
  MOCK_PROFESSIONALS,
  MOCK_DATA_DISCLAIMER,
} from "@/data/mock";
import { formatINR } from "@/lib/utils";

export function generateStaticParams() {
  return MOCK_CONCERN_CATEGORIES.map((concern) => ({
    slug: concern.slug,
  }));
}

export default async function ConcernDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const concern = MOCK_CONCERN_CATEGORIES.find((c) => c.slug === slug);

  if (!concern) {
    return (
      <div className="min-h-screen flex flex-col bg-warm-ivory text-ink">
        <EmergencyBanner />
        <Header />
        <main className="flex-1 max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
          <h1 className="font-serif text-3xl text-deep-forest">
            Concern Guide Not Found
          </h1>
          <p className="text-sm text-muted-text">
            The wellness category you are searching for is not in our current directory.
          </p>
          <div className="pt-4">
            <Link href="/concerns">
              <Button variant="primary">Browse All Concerns</Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Find matching therapists specializing in this concern
  const matchingTherapists = MOCK_PROFESSIONALS.filter((t) =>
    t.specialties.some(
      (s) =>
        s.toLowerCase().includes(concern.name.toLowerCase()) ||
        concern.name.toLowerCase().includes(s.toLowerCase())
    )
  );

  return (
    <div className="min-h-screen flex flex-col bg-warm-ivory text-ink">
      <EmergencyBanner />
      <Header />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-muted-text mb-6">
          <Link
            href="/concerns"
            className="hover:text-deep-forest flex items-center gap-1 font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Concerns
          </Link>
          <span>/</span>
          <span className="text-deep-forest font-semibold">{concern.name}</span>
        </div>

        {/* Hero Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-border-subtle shadow-soft-xs space-y-6 mb-12">
          <div className="max-w-3xl space-y-4">
            <span className="text-xs font-semibold uppercase tracking-widest text-deep-forest bg-pale-sage px-3.5 py-1 rounded-full">
              Mental Wellness Care Guide
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl text-deep-forest tracking-tight">
              Understanding {concern.name}
            </h1>
            <p className="text-base text-muted-text leading-relaxed">
              {concern.longDescription || concern.shortDescription}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-stone-50 border border-border-subtle text-xs text-muted-text flex items-start gap-2.5 max-w-2xl">
            <Info className="w-4 h-4 text-deep-forest shrink-0 mt-0.5" />
            <span>
              <strong>Care Note:</strong> This guide provides evidence-based psychoeducational perspectives. It is not an automated clinical diagnosis, and reading it does not replace a dialogue with a qualified practitioner.
            </span>
          </div>
        </div>

        {/* Signals and Approaches 2-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {/* Column 1: Common Human Experiences */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border-subtle space-y-4">
            <h2 className="font-serif text-2xl text-deep-forest">
              Common Signals & Experiences
            </h2>
            <p className="text-xs text-muted-text">
              Ways this concern commonly expresses itself in thoughts, emotions, and body sensations:
            </p>
            <div className="space-y-3 pt-2">
              {(concern.commonExperiences || [
                "Persistent mental fatigue or difficulty focusing",
                "Physical tension, jaw clenching, or shallow breathing",
                "Emotional withdrawal from personal relationships",
                "Self-criticism or second-guessing everyday decisions",
              ]).map((exp, idx) => (
                <div key={idx} className="flex items-start gap-3 text-xs text-ink/80">
                  <CheckCircle2 className="w-4 h-4 text-deep-forest shrink-0 mt-0.5" />
                  <span>{exp}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Column 2: Evidence-Based Therapeutic Modalities */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-border-subtle space-y-4">
            <h2 className="font-serif text-2xl text-deep-forest">
              Evidence-Informed Approaches
            </h2>
            <p className="text-xs text-muted-text">
              Therapeutic modalities commonly practiced by our verified psychologists for this focus area:
            </p>
            <div className="space-y-3 pt-2">
              {(concern.evidenceApproaches || [
                "Cognitive Behavioral Therapy (CBT)",
                "Mindfulness-Based Stress Reduction (MBSR)",
                "Somatic Grounding & Emotion Regulation",
              ]).map((appr, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-soft-sage/40 border border-border-subtle text-xs space-y-1"
                >
                  <strong className="text-deep-forest font-semibold block text-sm">
                    {appr}
                  </strong>
                  <span className="text-muted-text">
                    Structured exercises designed to help you notice thought loops and restore somatic regulation.
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Verified Specialists in this Concern */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-3xl text-deep-forest tracking-tight">
                Specialists Experienced in {concern.name}
              </h2>
              <p className="text-xs text-muted-text mt-1">
                Verified psychologists who specifically list this area of focus &bull; {MOCK_DATA_DISCLAIMER}
              </p>
            </div>
            <Link
              href={`/find-a-therapist?concern=${encodeURIComponent(concern.name)}`}
            >
              <Button variant="outline" size="sm" className="rounded-full text-xs">
                View All in Directory
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(matchingTherapists.length > 0
              ? matchingTherapists
              : MOCK_PROFESSIONALS.slice(0, 3)
            ).map((therapist) => (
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

                  <div className="text-[11px] text-stone-500 pt-1">
                    Languages:{" "}
                    <strong className="text-deep-forest">
                      {therapist.languages.join(", ")}
                    </strong>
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
