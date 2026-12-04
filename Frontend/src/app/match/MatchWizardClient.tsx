"use client";

import * as React from "react";
import Link from "next/link";
import {
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  SlidersHorizontal,
  Info,
  RotateCcw,
} from "lucide-react";

import { Button } from "@/components/ui/Button";
import { formatINR } from "@/lib/utils";
import type { RankedMatchResult, MatchingPipelineOutput } from "@/lib/domain/matching";

const CONCERNS = [
  "Anxiety & Stress",
  "Overthinking & Burnout",
  "Relationship Challenges",
  "Low Mood & Depression",
  "Grief & Trauma",
  "Self-Esteem & Personal Growth",
  "Workplace & Career Stress",
  "Teen & Academic Stress",
];

const LANGUAGES = ["English", "Hindi", "Marathi", "Tamil", "Bengali", "Kannada", "Telugu", "Gujarati"];
const MODES = [
  { value: "", label: "Any Format (Flexible)" },
  { value: "ONLINE_VIDEO", label: "Online Video Session" },
  { value: "CALL", label: "Counselling on Call" },
  { value: "IN_OFFICE", label: "In-Office Consultation" },
  { value: "DOORSTEP", label: "Doorstep Home Visit" },
] as const;

export function MatchWizardClient() {
  const [concernCategory, setConcernCategory] = React.useState("");
  const [preferredLanguage, setPreferredLanguage] = React.useState("");
  const [preferredMode, setPreferredMode] = React.useState("");
  const [city, setCity] = React.useState("");
  const [budgetMaxInINR, setBudgetMaxInINR] = React.useState("");
  const [preferredGender, setPreferredGender] = React.useState("");
  const [requireClinical, setRequireClinical] = React.useState(false);
  const [preferredStyle, setPreferredStyle] = React.useState<"any" | "structured" | "conversational">("any");

  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [results, setResults] = React.useState<MatchingPipelineOutput | null>(null);

  const handleFindMatches = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const payload: Record<string, unknown> = {};
      if (concernCategory) payload.concernCategory = concernCategory;
      if (preferredLanguage) payload.preferredLanguage = preferredLanguage;
      if (preferredMode) payload.preferredMode = preferredMode;
      if (city.trim()) payload.city = city.trim();
      if (budgetMaxInINR) payload.budgetMaxInINR = Number(budgetMaxInINR);
      if (preferredGender) payload.preferredGender = preferredGender;
      if (requireClinical) payload.requireClinicalPsychologist = true;
      if (preferredStyle !== "any") payload.preferredStyle = preferredStyle;

      const res = await fetch("/api/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to compute preference matches.");
        return;
      }
      setResults({
        matches: data.matches || [],
        aboveBudgetAlternatives: data.aboveBudgetAlternatives || [],
        relaxationSuggestions: data.relaxationSuggestions || [],
      });
    } catch {
      setError("Network error while matching preferences.");
    } finally {
      setLoading(false);
    }
  };

  const resetAll = () => {
    setConcernCategory("");
    setPreferredLanguage("");
    setPreferredMode("");
    setCity("");
    setBudgetMaxInINR("");
    setPreferredGender("");
    setRequireClinical(false);
    setPreferredStyle("any");
    setResults(null);
    setError(null);
  };

  const renderCard = (item: RankedMatchResult, isAboveBudget = false) => {
    const p = item.professional;
    return (
      <div
        key={p.id}
        className="bg-white rounded-3xl border border-border-subtle p-6 shadow-soft-xs flex flex-col justify-between gap-5"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-pale-sage text-deep-forest border border-border-subtle">
                  Preference match: {item.preferenceMatchPercent}% &bull; {item.fitLabel}
                </span>
                {isAboveBudget && (
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                    Above selected budget ceiling
                  </span>
                )}
              </div>
              <h3 className="font-serif text-2xl text-deep-forest mt-2">{p.fullName}</h3>
              <p className="text-xs font-semibold text-[#3F6355]">
                {p.designation} &bull; {p.experienceYears}+ yrs exp &bull; {p.city}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <div className="text-[11px] text-muted-text">Starting at</div>
              <div className="font-serif text-xl font-bold text-deep-forest">
                {formatINR(p.startingFeeInINR)}
              </div>
            </div>
          </div>

          <p className="text-xs text-muted-text leading-relaxed">
            {p.qualificationSummary} &bull; Languages: {p.languages.join(", ")}
          </p>

          {item.matchedReasons.length > 0 && (
            <div className="p-3.5 rounded-2xl bg-soft-sage/45 border border-border-subtle space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-deep-forest">
                Why this preference match fits
              </div>
              <ul className="space-y-1 text-xs text-ink/85">
                {item.matchedReasons.map((reason, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-status-success shrink-0 mt-0.5" />
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border-subtle">
          <div className="flex items-center gap-1.5 text-[11px] text-muted-text">
            <ShieldCheck className="w-3.5 h-3.5 text-status-success" />
            <span>
              {p.isRciRegistered ? `RCI Verified (${p.rciNumber || "Registered"})` : "Credential Verified"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link href={`/therapists/${p.slug}`}>
              <Button variant="outline" size="sm" className="rounded-xl text-xs">
                View Profile
              </Button>
            </Link>
            <Link href={`/book/${p.slug}${preferredMode ? `?mode=${preferredMode}` : ""}`}>
              <Button variant="primary" size="sm" className="rounded-xl text-xs gap-1">
                <span>Book Session</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-pale-sage text-deep-forest text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-sage-dark" />
          <span>Calm Preference Matching</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl text-deep-forest">
          Find a Psychologist Aligned With Your Comfort
        </h1>
        <p className="text-xs sm:text-sm text-muted-text leading-relaxed">
          Answer only the preferences that matter to you. Every question is optional, and your match score transparently reflects practical compatibility (mode, language, budget, specialties) &mdash; never an automated diagnosis.
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-soft-sage/50 border border-border-subtle text-xs text-ink/80 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-deep-forest shrink-0 mt-0.5" />
        <span>
          <strong>Non-diagnostic commitment:</strong> MindMoneySoul never diagnoses mental health conditions or predicts therapy outcomes. Only manually verified, admin-approved practitioners are matched here.
        </span>
      </div>

      <form
        onSubmit={handleFindMatches}
        className="bg-white rounded-3xl border border-border-subtle p-6 sm:p-8 shadow-soft-xs space-y-6 text-xs"
      >
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-border-subtle">
          <div className="flex items-center gap-2 font-serif text-xl text-deep-forest">
            <SlidersHorizontal className="w-4 h-4" />
            <span>Your Comfort Preferences (All Optional)</span>
          </div>
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1 text-xs font-semibold text-muted-text hover:text-deep-forest"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear All</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <div className="space-y-1.5">
            <label className="font-semibold uppercase tracking-wide text-ink/75 block">
              Focus Area (Optional)
            </label>
            <select
              value={concernCategory}
              onChange={(e) => setConcernCategory(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-border-subtle bg-white"
            >
              <option value="">Any Focus Area</option>
              {CONCERNS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold uppercase tracking-wide text-ink/75 block">
              Preferred Language
            </label>
            <select
              value={preferredLanguage}
              onChange={(e) => setPreferredLanguage(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-border-subtle bg-white"
            >
              <option value="">Any Language</option>
              {LANGUAGES.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold uppercase tracking-wide text-ink/75 block">
              Consultation Mode
            </label>
            <select
              value={preferredMode}
              onChange={(e) => setPreferredMode(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-border-subtle bg-white"
            >
              {MODES.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold uppercase tracking-wide text-ink/75 block">
              City (Required for In-Office / Doorstep)
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g., Bengaluru, Mumbai, New Delhi"
              className="w-full h-11 px-3 rounded-xl border border-border-subtle bg-soft-sage/20"
            />
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold uppercase tracking-wide text-ink/75 block">
              Maximum Session Fee (INR)
            </label>
            <select
              value={budgetMaxInINR}
              onChange={(e) => setBudgetMaxInINR(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-border-subtle bg-white"
            >
              <option value="">No specific budget ceiling</option>
              <option value="1000">Up to ₹1,000</option>
              <option value="1500">Up to ₹1,500</option>
              <option value="2000">Up to ₹2,000</option>
              <option value="3000">Up to ₹3,000</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold uppercase tracking-wide text-ink/75 block">
              Practitioner Gender Comfort
            </label>
            <select
              value={preferredGender}
              onChange={(e) => setPreferredGender(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-border-subtle bg-white"
            >
              <option value="">No Preference</option>
              <option value="Woman">Woman</option>
              <option value="Man">Man</option>
              <option value="Non-binary">Non-binary</option>
            </select>
          </div>

          <div className="space-y-1.5 sm:col-span-2 lg:col-span-2">
            <label className="font-semibold uppercase tracking-wide text-ink/75 block">
              Session Style Comfort
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "any", label: "No Preference" },
                { id: "structured", label: "Structured & Tools" },
                { id: "conversational", label: "Open & Reflective" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    setPreferredStyle(opt.id as "any" | "structured" | "conversational")
                  }
                  className={`h-11 px-3 rounded-xl border font-semibold transition-colors ${
                    preferredStyle === opt.id
                      ? "bg-deep-forest text-warm-ivory border-deep-forest"
                      : "bg-white border-border-subtle text-ink hover:bg-soft-sage/40"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-end pb-1">
            <label className="flex items-center gap-2.5 p-3 rounded-xl bg-soft-sage/35 border border-border-subtle w-full cursor-pointer">
              <input
                type="checkbox"
                checked={requireClinical}
                onChange={(e) => setRequireClinical(e.target.checked)}
                className="rounded border-border-subtle text-deep-forest"
              />
              <span className="font-medium text-deep-forest">
                Require RCI-Registered Clinical Psychologist
              </span>
            </label>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-status-danger">
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Link
            href="/find-a-therapist"
            className="text-xs font-semibold text-deep-forest underline"
          >
            Prefer to browse the full directory instead?
          </Link>
          <Button type="submit" isLoading={loading} size="lg" className="rounded-2xl text-xs gap-2">
            <Sparkles className="w-4 h-4" />
            <span>Show Preference Matches</span>
          </Button>
        </div>
      </form>

      {results && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-2xl text-deep-forest">
              {results.matches.length > 0
                ? `${results.matches.length} Verified Preference Match${
                    results.matches.length === 1 ? "" : "es"
                  }`
                : "No Exact Budget Matches Found"}
            </h2>
          </div>

          {results.relaxationSuggestions.length > 0 && (
            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs text-amber-950 space-y-1">
              <div className="font-semibold">Helpful Ways to Broaden Your Options:</div>
              <ul className="list-disc pl-5 space-y-0.5">
                {results.relaxationSuggestions.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          )}

          {results.matches.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {results.matches.map((m) => renderCard(m, false))}
            </div>
          )}

          {results.aboveBudgetAlternatives.length > 0 && (
            <div className="space-y-4 pt-4">
              <h3 className="font-serif text-xl text-deep-forest">
                Closest Verified Practitioners Slightly Above Budget
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {results.aboveBudgetAlternatives.map((m) => renderCard(m, true))}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
