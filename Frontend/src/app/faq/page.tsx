"use client";

import * as React from "react";
import Link from "next/link";
import { HelpCircle } from "lucide-react";

import { EmergencyBanner } from "@/components/shared/EmergencyBanner";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { FaqAccordion } from "@/components/shared/FaqAccordion";
import { OrganicContainer } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { MOCK_FAQS } from "@/data/mock";

export default function FAQPage() {
  const [selectedCategory, setSelectedCategory] = React.useState<string>("ALL");

  const categories = ["ALL", "General", "Sessions & Modes", "Verification & Privacy", "Crisis & Safety"];

  const filteredFaqs = React.useMemo(() => {
    if (selectedCategory === "ALL") return MOCK_FAQS;
    return MOCK_FAQS.filter((f) => f.category === selectedCategory);
  }, [selectedCategory]);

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
                <HelpCircle className="w-3.5 h-3.5 text-sage" />
                Frequently Asked Questions
              </div>

              <h1 className="font-serif text-3xl sm:text-5xl text-deep-forest font-normal tracking-tight leading-[1.18]">
                Clear Answers to Help You Begin with{" "}
                <span className="font-semibold text-[#3F6355]">Total Confidence</span>
              </h1>

              <p className="text-base sm:text-lg text-muted-text leading-relaxed">
                Everything you need to know about practitioner verification, consultation modes,
                payment policies, and emergency safety guidelines in India.
              </p>
            </div>
          </OrganicContainer>
        </section>

        {/* Category Filter Pills */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-6">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors border ${
                  selectedCategory === cat
                    ? "bg-deep-forest text-warm-ivory border-deep-forest"
                    : "bg-white text-ink border-border-subtle hover:bg-stone-50"
                }`}
              >
                {cat === "ALL" ? "All Questions" : cat}
              </button>
            ))}
          </div>
        </section>

        {/* FAQ Accordion List */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-20">
          <FaqAccordion items={filteredFaqs} />

          {/* Contact Support Card */}
          <div className="mt-16 p-8 rounded-3xl bg-soft-sage/60 border border-border-subtle flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
            <div className="space-y-1">
              <h3 className="font-serif text-2xl text-deep-forest">
                Have a specific question we haven&apos;t covered?
              </h3>
              <p className="text-xs text-muted-text">
                Our team is happy to assist you with booking or verification inquiries.
              </p>
            </div>
            <Link href="/contact" className="shrink-0">
              <Button variant="primary" size="md" className="rounded-full px-6 text-xs">
                Contact Support
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
