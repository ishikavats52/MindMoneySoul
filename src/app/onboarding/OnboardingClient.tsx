"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  Info,
} from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { MOCK_CONCERN_CATEGORIES } from "@/data/mock";

interface OnboardingClientProps {
  initialName: string;
  initialLanguage?: string;
  initialCity?: string | null;
}

export function OnboardingClient({
  initialName,
  initialLanguage = "English",
  initialCity = "",
}: OnboardingClientProps) {
  const router = useRouter();
  const [step, setStep] = React.useState(1);
  const [name, setName] = React.useState(initialName);
  const [ageConfirmed, setAgeConfirmed] = React.useState(true);
  const [preferredLanguage, setPreferredLanguage] = React.useState(initialLanguage);
  const [city, setCity] = React.useState(initialCity || "");
  const [timezone] = React.useState("Asia/Kolkata");

  // Step 2: Optional Comfort Preferences
  const [preferredGender, setPreferredGender] = React.useState("No preference");
  const [preferredMode, setPreferredMode] = React.useState<
    "CALL" | "ONLINE_VIDEO" | "IN_OFFICE" | "DOORSTEP" | "ANY"
  >("ANY");
  const [budgetMaxInINR, setBudgetMaxInINR] = React.useState<number>(1800);
  const [communicationStyle, setCommunicationStyle] = React.useState(
    "Gentle & conversational"
  );

  // Step 3: Concerns (non-diagnostic filtering only)
  const [concernCategories, setConcernCategories] = React.useState<string[]>([]);
  const [concernSummaryPrivate, setConcernSummaryPrivate] = React.useState("");

  const [isSaving, setIsSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const toggleConcern = (concernName: string) => {
    setConcernCategories((prev) =>
      prev.includes(concernName)
        ? prev.filter((c) => c !== concernName)
        : prev.length < 6
        ? [...prev, concernName]
        : prev
    );
  };

  const handleFinish = async (skipOptional = false) => {
    setError(null);
    setIsSaving(true);
    try {
      const res = await fetch("/api/customer/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          ageConfirmed,
          preferredLanguage,
          city: city || undefined,
          timezone,
          preferredGender: skipOptional ? undefined : preferredGender,
          preferredMode: skipOptional ? "ANY" : preferredMode,
          budgetMaxInINR: skipOptional ? undefined : budgetMaxInINR,
          communicationStyle: skipOptional ? undefined : communicationStyle,
          concernCategories: skipOptional ? [] : concernCategories,
          concernSummaryPrivate: skipOptional ? undefined : concernSummaryPrivate,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to save preferences.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error saving preferences.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-warm-ivory text-ink flex flex-col">
      {/* Top Bar */}
      <header className="px-6 py-4 border-b border-border-subtle bg-white/80 backdrop-blur-sm flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-deep-forest">
          <div className="w-8 h-8 rounded-xl bg-deep-forest text-warm-ivory flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-sage" />
          </div>
          <span className="font-serif text-lg font-bold">MindMoneySoul</span>
        </Link>

        <button
          type="button"
          onClick={() => handleFinish(true)}
          disabled={isSaving}
          className="text-xs font-semibold text-muted-text hover:text-deep-forest"
        >
          Skip to Dashboard &rarr;
        </button>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
        {/* Progress Indicator */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-deep-forest">
            <span>Personalizing Your Comfort Preferences</span>
            <span>Step {step} of 3</span>
          </div>
          <div className="h-2 w-full rounded-full bg-pale-sage overflow-hidden">
            <div
              className="h-full bg-deep-forest rounded-full transition-all duration-300"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        </div>

        {/* Non-Diagnostic Transparency Banner */}
        <div className="p-4 rounded-2xl bg-soft-sage border border-border-subtle flex items-start gap-3 text-xs text-muted-text">
          <Info className="w-4 h-4 text-deep-forest shrink-0 mt-0.5" />
          <span>
            <strong>Strictly for Filtering — Never Diagnosis:</strong> These answers simply help filter psychologists by language, session format, and focus. You can skip any step or edit them later.
          </span>
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-status-danger">
            {error}
          </div>
        )}

        <div className="bg-white rounded-[2rem] border border-border-subtle shadow-soft-md p-6 sm:p-10 space-y-6">
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h1 className="font-serif text-3xl text-deep-forest">
                  Let&apos;s start with the basics
                </h1>
                <p className="text-xs sm:text-sm text-muted-text mt-1">
                  Share only what feels comfortable.
                </p>
              </div>

              <Input
                label="Your Preferred Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  label="Preferred Session Language"
                  value={preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value)}
                  options={[
                    { value: "English", label: "English" },
                    { value: "Hindi", label: "Hindi (हिंदी)" },
                    { value: "Bengali", label: "Bengali (বাংলা)" },
                    { value: "Tamil", label: "Tamil (தமிழ்)" },
                    { value: "Marathi", label: "Marathi (मराठी)" },
                    { value: "Malayalam", label: "Malayalam (മലയാളം)" },
                    { value: "Punjabi", label: "Punjabi (ਪੰਜਾਬੀ)" },
                  ]}
                />

                <Input
                  label="City (Optional, for in-person)"
                  placeholder="e.g. Bengaluru, Delhi, Mumbai"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>

              <label className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-soft-sage/40 border border-border-subtle text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={ageConfirmed}
                  onChange={(e) => setAgeConfirmed(e.target.checked)}
                  className="rounded accent-deep-forest w-4 h-4"
                />
                <span>I confirm I am 18 years or older (or booking with guardian consent).</span>
              </label>

              <div className="flex justify-end pt-2">
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={() => setStep(2)}
                  className="rounded-2xl gap-2"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h1 className="font-serif text-3xl text-deep-forest">
                  How would you like to connect?
                </h1>
                <p className="text-xs sm:text-sm text-muted-text mt-1">
                  All preferences below are optional and adjustable anytime.
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wide text-ink/75">
                  Preferred Consultation Format
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                  {[
                    { value: "ANY", label: "Open to Any" },
                    { value: "ONLINE_VIDEO", label: "Online Video" },
                    { value: "CALL", label: "Counselling on Call" },
                    { value: "IN_OFFICE", label: "In-Office Clinic" },
                    { value: "DOORSTEP", label: "Doorstep Visit" },
                  ].map((m) => (
                    <button
                      key={m.value}
                      type="button"
                      onClick={() =>
                        setPreferredMode(
                          m.value as "CALL" | "ONLINE_VIDEO" | "IN_OFFICE" | "DOORSTEP" | "ANY"
                        )
                      }
                      className={`p-3 rounded-2xl border text-left font-medium transition-all ${
                        preferredMode === m.value
                          ? "bg-deep-forest text-warm-ivory border-deep-forest"
                          : "bg-soft-sage/30 text-ink border-border-subtle hover:bg-soft-sage"
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  label="Therapist Gender Preference (Optional)"
                  value={preferredGender}
                  onChange={(e) => setPreferredGender(e.target.value)}
                  options={[
                    { value: "No preference", label: "No preference" },
                    { value: "Female", label: "Female practitioner" },
                    { value: "Male", label: "Male practitioner" },
                  ]}
                />

                <Select
                  label="Preferred Style"
                  value={communicationStyle}
                  onChange={(e) => setCommunicationStyle(e.target.value)}
                  options={[
                    { value: "Gentle & conversational", label: "Gentle & conversational" },
                    { value: "Structured & practical", label: "Structured & practical (CBT-style)" },
                    { value: "Reflective & unhurried", label: "Reflective & unhurried" },
                  ]}
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold uppercase tracking-wide text-ink/75">
                    Comfortable Budget per Session
                  </span>
                  <strong className="text-deep-forest text-sm">
                    Up to ₹{budgetMaxInINR.toLocaleString("en-IN")}
                  </strong>
                </div>
                <input
                  type="range"
                  min="700"
                  max="3500"
                  step="100"
                  value={budgetMaxInINR}
                  onChange={(e) => setBudgetMaxInINR(Number(e.target.value))}
                  className="w-full accent-deep-forest cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setStep(1)}
                  className="gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  onClick={() => setStep(3)}
                  className="rounded-2xl gap-2"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h1 className="font-serif text-3xl text-deep-forest">
                  What brings you here today?
                </h1>
                <p className="text-xs sm:text-sm text-muted-text mt-1">
                  Select any themes you&apos;d like support with (optional).
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {MOCK_CONCERN_CATEGORIES.map((c) => {
                  const selected = concernCategories.includes(c.name);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => toggleConcern(c.name)}
                      className={`p-3.5 rounded-2xl border text-left transition-all flex items-start gap-2.5 ${
                        selected
                          ? "bg-pale-sage border-deep-forest text-deep-forest shadow-soft-xs"
                          : "bg-white border-border-subtle text-ink hover:bg-soft-sage/40"
                      }`}
                    >
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          selected ? "text-deep-forest" : "text-stone-300"
                        }`}
                      />
                      <div>
                        <div className="text-xs font-semibold">{c.name}</div>
                        <div className="text-[11px] text-muted-text line-clamp-1">
                          {c.shortDescription}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wide text-ink/75">
                  Optional Private Note (Encrypted & Hidden from Dashboards)
                </label>
                <textarea
                  rows={3}
                  value={concernSummaryPrivate}
                  onChange={(e) => setConcernSummaryPrivate(e.target.value)}
                  placeholder="Share only if you wish — e.g. looking for support around work transitions..."
                  className="w-full px-4 py-3 rounded-2xl bg-white border border-border-subtle text-sm focus:outline-none focus:border-deep-forest"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setStep(2)}
                  className="gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  isLoading={isSaving}
                  onClick={() => handleFinish(false)}
                  className="rounded-2xl gap-2"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Save & Enter Dashboard</span>
                </Button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
