"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { BookOpen, Clock, ChevronRight } from "lucide-react";

import { EmergencyBanner } from "@/components/shared/EmergencyBanner";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { OrganicContainer } from "@/components/ui/Card";
import { MOCK_ARTICLES } from "@/data/mock";

export default function BlogLibraryPage() {
  const [selectedTag, setSelectedTag] = React.useState<string>("ALL");

  const allTags = ["ALL", "Burnout", "RCI", "Clinical Psychology", "On-Call", "Privacy", "Self-Care"];

  const filteredArticles = React.useMemo(() => {
    if (selectedTag === "ALL") return MOCK_ARTICLES;
    return MOCK_ARTICLES.filter((a) => a.tags.includes(selectedTag));
  }, [selectedTag]);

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
                <BookOpen className="w-3.5 h-3.5 text-sage" />
                Psychoeducation & Evidence Care
              </div>

              <h1 className="font-serif text-3xl sm:text-5xl text-deep-forest font-normal tracking-tight leading-[1.18]">
                Mental Wellness Library —{" "}
                <span className="font-semibold text-[#3F6355]">Clinician-Authored Guides</span>
              </h1>

              <p className="text-base sm:text-lg text-muted-text leading-relaxed">
                Clear, transparent, and non-stigmatizing articles to help you understand
                nervous system grounding, burnout recovery, clinical licensing in India, and evidence-based psychotherapy.
              </p>
            </div>
          </OrganicContainer>
        </section>

        {/* Filter Pills */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-muted-text font-semibold mr-2">Filter topic:</span>
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors border ${
                  selectedTag === tag
                    ? "bg-deep-forest text-warm-ivory border-deep-forest"
                    : "bg-white text-ink border-border-subtle hover:bg-stone-50"
                }`}
              >
                {tag === "ALL" ? "All Articles" : tag}
              </button>
            ))}
          </div>
        </section>

        {/* Articles Grid */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredArticles.map((article) => (
              <Link
                key={article.id}
                href={`/blog/${article.slug}`}
                className="group block"
              >
                <div className="bg-white rounded-3xl overflow-hidden border border-border-subtle hover:border-deep-forest/40 transition-all duration-200 shadow-soft-xs hover:shadow-soft-md h-full flex flex-col justify-between">
                  <div>
                    <div className="relative aspect-[16/10] w-full overflow-hidden">
                      <Image
                        src={article.coverImage}
                        alt={article.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                        unoptimized
                      />
                      <div className="absolute top-3 left-3">
                        <span className="px-3 py-1 rounded-full text-[10px] font-semibold bg-white/90 backdrop-blur-sm text-deep-forest shadow-soft-xs">
                          {article.category}
                        </span>
                      </div>
                    </div>

                    <div className="p-6 space-y-3">
                      <div className="flex items-center gap-3 text-[11px] text-muted-text">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {article.readTimeMinutes} min read
                        </span>
                        <span>&bull;</span>
                        <span>{article.publishedDate}</span>
                      </div>

                      <h3 className="font-serif text-xl text-deep-forest group-hover:text-[#3F6355] transition-colors leading-snug">
                        {article.title}
                      </h3>

                      <p className="text-xs text-muted-text line-clamp-2 leading-relaxed">
                        {article.excerpt}
                      </p>

                      <div className="flex items-center gap-3 pt-3 border-t border-border-subtle/50 text-xs">
                        <div className="relative w-7 h-7 rounded-full overflow-hidden shrink-0">
                          <Image
                            src={article.authorAvatar}
                            alt={article.authorName}
                            fill
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                        <div>
                          <div className="font-semibold text-deep-forest text-xs">
                            {article.authorName}
                          </div>
                          <div className="text-[10px] text-muted-text">
                            {article.authorRole}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 pt-0 border-t border-border-subtle/50 mt-4 flex items-center justify-between text-xs font-semibold text-deep-forest">
                    <span>Read Full Guide</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
