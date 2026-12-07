"use client";

import * as React from "react";
import Link from "next/link";
import {
  Sparkles,
  ChevronRight,
  ShieldAlert,
  Wind,
  Briefcase,
  HeartHandshake,
  SunMedium,
  Feather,
} from "lucide-react";

import { EmergencyBanner } from "@/components/shared/EmergencyBanner";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { OrganicContainer } from "@/components/ui/Card";
import { MOCK_CONCERN_CATEGORIES } from "@/data/mock";

export default function ConcernsDirectoryPage() {
  const getIcon = (name: string) => {
    switch (name) {
      case "Wind":
        return <Wind className="w-5 h-5" />;
      case "Briefcase":
        return <Briefcase className="w-5 h-5" />;
      case "HeartHandshake":
        return <HeartHandshake className="w-5 h-5" />;
      case "SunMedium":
        return <SunMedium className="w-5 h-5" />;
      case "Feather":
        return <Feather className="w-5 h-5" />;
      default:
        return <Sparkles className="w-5 h-5" />;
    }
  };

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
                Empathetic Psychoeducation
              </div>

              <h1 className="font-serif text-3xl sm:text-5xl text-deep-forest font-normal tracking-tight leading-[1.18]">
                Explore Mental Wellness Themes —{" "}
                <span className="font-semibold text-[#3F6355]">Without Clinical Labels</span>
              </h1>

              <p className="text-base sm:text-lg text-muted-text leading-relaxed">
                We believe that seeking emotional clarity begins with non-judgmental language.
                Explore evidence-based perspectives on workplace burnout, relationship fatigue,
                panic sensations, and life transitions.
              </p>

              <div className="pt-2">
                <div className="p-3.5 rounded-2xl bg-white/80 border border-border-subtle text-xs text-muted-text flex items-start gap-2.5 max-w-xl">
                  <ShieldAlert className="w-4 h-4 text-terracotta shrink-0 mt-0.5" />
                  <span>
                    <strong>Non-Diagnostic Policy:</strong> MindMoneySoul does not diagnose or categorize users into clinical disorders. These guides serve as supportive psychoeducation.
                  </span>
                </div>
              </div>
            </div>
          </OrganicContainer>
        </section>

        {/* Categories Grid */}
        <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {MOCK_CONCERN_CATEGORIES.map((concern) => (
              <div
                key={concern.id}
                className="bg-white rounded-3xl p-6 sm:p-8 border border-border-subtle flex flex-col justify-between shadow-soft-xs hover:shadow-soft-md transition-all group space-y-6"
              >
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-pale-sage text-deep-forest flex items-center justify-center group-hover:bg-deep-forest group-hover:text-warm-ivory transition-colors">
                    {getIcon(concern.iconName)}
                  </div>
                  <h3 className="font-serif text-2xl text-deep-forest group-hover:text-[#3F6355] transition-colors">
                    {concern.name}
                  </h3>
                  <p className="text-xs text-muted-text leading-relaxed">
                    {concern.shortDescription}
                  </p>
                </div>

                <div className="pt-4 border-t border-border-subtle flex items-center justify-between">
                  <Link
                    href={`/concerns/${concern.slug}`}
                    className="text-xs font-semibold text-deep-forest hover:text-[#3F6355] flex items-center gap-1 group-hover:translate-x-0.5 transition-transform"
                  >
                    <span>Read Care Guide</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>

                  <Link
                    href={`/find-a-therapist?concern=${encodeURIComponent(concern.name)}`}
                    className="text-xs text-muted-text hover:text-deep-forest font-medium"
                  >
                    View Specialists &rarr;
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
