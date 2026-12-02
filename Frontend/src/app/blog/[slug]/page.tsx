import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { EmergencyBanner } from "@/components/shared/EmergencyBanner";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { Button } from "@/components/ui/Button";
import { MOCK_ARTICLES } from "@/data/mock";

export function generateStaticParams() {
  return MOCK_ARTICLES.map((article) => ({
    slug: article.slug,
  }));
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = MOCK_ARTICLES.find((a) => a.slug === slug);

  if (!article) {
    return (
      <div className="min-h-screen flex flex-col bg-warm-ivory text-ink">
        <EmergencyBanner />
        <Header />
        <main className="flex-1 max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
          <h1 className="font-serif text-3xl text-deep-forest">
            Article Not Found
          </h1>
          <p className="text-sm text-muted-text">
            The article you requested could not be located in our library.
          </p>
          <div className="pt-4">
            <Link href="/blog">
              <Button variant="primary">Return to Library</Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-warm-ivory text-ink">
      <EmergencyBanner />
      <Header />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Breadcrumb Back Link */}
        <div className="mb-6">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-deep-forest hover:text-[#3F6355] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Articles</span>
          </Link>
        </div>

        {/* Article Header Card */}
        <article className="bg-white rounded-3xl p-6 sm:p-10 border border-border-subtle shadow-soft-xs space-y-8">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3.5 py-1 rounded-full text-xs font-semibold bg-pale-sage text-deep-forest">
                {article.category}
              </span>
              <span className="text-xs text-muted-text">
                &bull; {article.readTimeMinutes} min read
              </span>
              <span className="text-xs text-muted-text">
                &bull; Published {article.publishedDate}
              </span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl text-deep-forest tracking-tight leading-tight">
              {article.title}
            </h1>

            <p className="text-base sm:text-lg text-muted-text leading-relaxed font-normal">
              {article.excerpt}
            </p>

            {/* Author Attribution Card */}
            <div className="flex items-center gap-4 pt-4 border-t border-border-subtle/80">
              <div className="relative w-12 h-12 rounded-full overflow-hidden shrink-0 border-2 border-soft-sage">
                <Image
                  src={article.authorAvatar}
                  alt={article.authorName}
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
              <div>
                <h4 className="font-serif text-base text-deep-forest font-semibold">
                  {article.authorName}
                </h4>
                <p className="text-xs text-muted-text">
                  {article.authorRole}
                </p>
              </div>
            </div>
          </div>

          {/* Cover Image */}
          <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden shadow-soft-sm">
            <Image
              src={article.coverImage}
              alt={article.title}
              fill
              className="object-cover"
              priority
              unoptimized
            />
          </div>

          {/* Article Markdown-like Content Body */}
          <div className="space-y-6 text-sm sm:text-base text-ink/85 leading-relaxed pt-4 border-t border-border-subtle/60">
            {article.content.split("\n\n").map((para, idx) => {
              if (para.startsWith("### ")) {
                return (
                  <h3
                    key={idx}
                    className="font-serif text-2xl text-deep-forest tracking-tight pt-4"
                  >
                    {para.replace("### ", "")}
                  </h3>
                );
              }
              if (para.startsWith("- ") || para.startsWith("1. ")) {
                return (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-soft-sage/40 border border-border-subtle space-y-1.5 text-xs sm:text-sm text-ink/80"
                  >
                    {para.split("\n").map((line, lIdx) => (
                      <p key={lIdx} className="leading-relaxed">
                        {line}
                      </p>
                    ))}
                  </div>
                );
              }
              return (
                <p key={idx} className="leading-relaxed">
                  {para}
                </p>
              );
            })}
          </div>

          {/* Tags & Explore Callout */}
          <div className="pt-8 border-t border-border-subtle/80 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-muted-text font-semibold mr-1">Tags:</span>
              {article.tags.map((tag, i) => (
                <span
                  key={i}
                  className="px-3 py-1 rounded-full text-[11px] bg-soft-sage text-deep-forest border border-border-subtle"
                >
                  #{tag}
                </span>
              ))}
            </div>

            <Link href="/find-a-therapist">
              <Button variant="primary" size="sm" className="rounded-xl text-xs gap-1.5">
                <span>Connect With A Therapist</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
