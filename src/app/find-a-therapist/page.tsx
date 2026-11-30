"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  Calendar,
  X,
  CheckCircle2,
  Sparkles,
  RefreshCw,
} from "lucide-react";

import { EmergencyBanner } from "@/components/shared/EmergencyBanner";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { DemoActionModal } from "@/components/shared/DemoActionModal";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { VerificationBadge, ModeBadge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  MOCK_PROFESSIONALS,
  MOCK_CONCERN_CATEGORIES,
  MOCK_DATA_DISCLAIMER,
} from "@/data/mock";
import { formatINR } from "@/lib/utils";
import { ConsultationMode } from "@/types";

function TherapistDirectoryContent() {
  const searchParams = useSearchParams();

  // Read initial query params from URL
  const initialConcern = searchParams.get("concern") || "";
  const initialLanguage = searchParams.get("language") || "";
  const initialMode = searchParams.get("mode") || "";
  const initialCity = searchParams.get("city") || "";

  // Filter States
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedConcern, setSelectedConcern] = React.useState(initialConcern);
  const [selectedLanguage, setSelectedLanguage] = React.useState(initialLanguage);
  const [selectedMode, setSelectedMode] = React.useState<string>(initialMode);
  const [selectedCity, setSelectedCity] = React.useState(initialCity);
  const [maxFee, setMaxFee] = React.useState<number>(3000);
  const [rciOnly, setRciOnly] = React.useState(false);
  const [sortBy, setSortBy] = React.useState<"recommended" | "fee-asc" | "exp-desc">("recommended");
  const [mobileFilterOpen, setMobileFilterOpen] = React.useState(false);

  // Demo Action Modal State
  const [demoModalOpen, setDemoModalOpen] = React.useState(false);
  const [selectedTherapistName, setSelectedTherapistName] = React.useState<string | undefined>();

  const openBookingDemo = (name: string) => {
    setSelectedTherapistName(name);
    setDemoModalOpen(true);
  };

  const clearAllFilters = () => {
    setSearchQuery("");
    setSelectedConcern("");
    setSelectedLanguage("");
    setSelectedMode("");
    setSelectedCity("");
    setMaxFee(3000);
    setRciOnly(false);
    setSortBy("recommended");
  };

  // Filter Logic
  const filteredTherapists = React.useMemo(() => {
    return MOCK_PROFESSIONALS.filter((t) => {
      // Search query check (name, specialties, bio)
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesName = t.fullName.toLowerCase().includes(query);
        const matchesBio = t.bio.toLowerCase().includes(query);
        const matchesSpecialty = t.specialties.some((s) =>
          s.toLowerCase().includes(query)
        );
        if (!matchesName && !matchesBio && !matchesSpecialty) return false;
      }

      // Concern filter
      if (selectedConcern && !t.specialties.includes(selectedConcern)) {
        return false;
      }

      // Language filter
      if (selectedLanguage && !t.languages.includes(selectedLanguage)) {
        return false;
      }

      // Mode filter
      if (selectedMode) {
        const offersMode = t.services.some(
          (s) => s.mode === (selectedMode as ConsultationMode)
        );
        if (!offersMode) return false;
      }

      // City filter
      if (selectedCity && t.city.toLowerCase() !== selectedCity.toLowerCase()) {
        return false;
      }

      // Fee filter
      if (t.startingFee > maxFee) {
        return false;
      }

      // RCI Only filter
      if (rciOnly && !t.isRciRegistered) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === "fee-asc") return a.startingFee - b.startingFee;
      if (sortBy === "exp-desc") return b.experienceYears - a.experienceYears;
      return 0; // default order
    });
  }, [
    searchQuery,
    selectedConcern,
    selectedLanguage,
    selectedMode,
    selectedCity,
    maxFee,
    rciOnly,
    sortBy,
  ]);

  const activeFilterCount = [
    selectedConcern,
    selectedLanguage,
    selectedMode,
    selectedCity,
    rciOnly,
    maxFee < 3000,
  ].filter(Boolean).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Directory Page Header */}
      <div className="space-y-4 mb-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pale-sage text-xs font-semibold text-deep-forest mb-2">
              <Sparkles className="w-3.5 h-3.5 text-sage" />
              Verified Directory &bull; India
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl text-deep-forest tracking-tight">
              Find the Right Therapist
            </h1>
            <p className="text-xs sm:text-sm text-muted-text mt-1 max-w-xl">
              Discover verified clinical psychologists and certified counsellors.
              Filter transparently by credentials, language, budget, and consultation mode.
            </p>
          </div>

          {/* Quick RCI Filter Pill */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setRciOnly(!rciOnly)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all border ${
                rciOnly
                  ? "bg-emerald-50 text-status-success border-emerald-300 shadow-soft-xs"
                  : "bg-white text-ink border-border-subtle hover:bg-stone-50"
              }`}
            >
              <CheckCircle2
                className={`w-4 h-4 ${
                  rciOnly ? "text-status-success" : "text-stone-300"
                }`}
              />
              RCI Licensed Only
            </button>

            <button
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white border border-border-subtle text-xs font-semibold text-deep-forest shadow-soft-xs"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters ({activeFilterCount})
            </button>
          </div>
        </div>

        {/* Development Notice */}
        <div className="text-[11px] text-terracotta bg-terracotta-light/40 px-3.5 py-1.5 rounded-xl border border-terracotta/20 inline-block font-medium">
          {MOCK_DATA_DISCLAIMER}
        </div>
      </div>

      {/* Main Grid: Sidebar Filters + Result Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* =======================================================
            DESKTOP FILTERS SIDEBAR
        ======================================================= */}
        <aside className="hidden lg:block lg:col-span-4 bg-white rounded-3xl p-6 border border-border-subtle space-y-6 shadow-soft-xs sticky top-28">
          <div className="flex items-center justify-between pb-4 border-b border-border-subtle/80">
            <h3 className="font-serif text-lg text-deep-forest font-semibold flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-sage" />
              Filter Therapists
            </h3>
            {activeFilterCount > 0 && (
              <button
                onClick={clearAllFilters}
                className="text-xs text-muted-text hover:text-deep-forest font-medium flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" />
                Reset all
              </button>
            )}
          </div>

          {/* Search Query */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-text">
              Search by Keyword
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-muted-text absolute left-3 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Name, specialty, therapy style..."
                className="w-full h-10 pl-9 pr-3 rounded-xl bg-soft-sage/40 border border-border-subtle text-xs text-ink placeholder:text-muted-text/60 focus:outline-none focus:ring-1 focus:ring-deep-forest"
              />
            </div>
          </div>

          {/* Concern Dropdown */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-text">
              Primary Concern Area
            </label>
            <select
              value={selectedConcern}
              onChange={(e) => setSelectedConcern(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-soft-sage/40 border border-border-subtle text-xs text-ink focus:outline-none cursor-pointer"
            >
              <option value="">All Concerns & Themes</option>
              {MOCK_CONCERN_CATEGORIES.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Consultation Mode */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-text">
              Consultation Mode
            </label>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { label: "All Modes", value: "" },
                { label: "Online Video", value: "ONLINE_VIDEO" },
                { label: "On-Call Audio", value: "CALL" },
                { label: "Doorstep Visit", value: "DOORSTEP" },
                { label: "In-Clinic Office", value: "IN_OFFICE" },
              ].map((m) => (
                <button
                  key={m.value}
                  onClick={() => setSelectedMode(m.value)}
                  className={`p-2 rounded-xl text-left font-medium border transition-colors ${
                    selectedMode === m.value
                      ? "bg-deep-forest text-warm-ivory border-deep-forest"
                      : "bg-soft-sage/30 text-ink border-border-subtle hover:bg-soft-sage"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Language Selection */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-text">
              Spoken Language
            </label>
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-soft-sage/40 border border-border-subtle text-xs text-ink focus:outline-none cursor-pointer"
            >
              <option value="">All Languages</option>
              <option value="English">English</option>
              <option value="Hindi">Hindi (हिंदी)</option>
              <option value="Bengali">Bengali (বাংলা)</option>
              <option value="Tamil">Tamil (தமிழ்)</option>
              <option value="Punjabi">Punjabi (ਪੰਜਾਬੀ)</option>
              <option value="Malayalam">Malayalam (മലയാളം)</option>
              <option value="Urdu">Urdu (اردو)</option>
            </select>
          </div>

          {/* City Selection */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-text">
              City (For In-Person / Doorstep)
            </label>
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-soft-sage/40 border border-border-subtle text-xs text-ink focus:outline-none cursor-pointer"
            >
              <option value="">All Indian Cities</option>
              <option value="Bengaluru">Bengaluru</option>
              <option value="New Delhi">New Delhi</option>
              <option value="Mumbai">Mumbai</option>
              <option value="Chennai">Chennai</option>
              <option value="Kochi">Kochi</option>
            </select>
          </div>

          {/* Max Fee Slider */}
          <div className="space-y-2 pt-2 border-t border-border-subtle/80">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold uppercase tracking-wider text-muted-text text-[11px]">
                Maximum Starting Fee
              </span>
              <strong className="text-deep-forest text-sm font-semibold">
                {formatINR(maxFee)}
              </strong>
            </div>
            <input
              type="range"
              min="800"
              max="3000"
              step="100"
              value={maxFee}
              onChange={(e) => setMaxFee(Number(e.target.value))}
              className="w-full accent-deep-forest cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-muted-text">
              <span>₹800</span>
              <span>₹3,000+</span>
            </div>
          </div>
        </aside>

        {/* =======================================================
            DIRECTORY RESULTS SECTION
        ======================================================= */}
        <main className="lg:col-span-8 space-y-6">
          {/* Top Results Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white px-5 py-3.5 rounded-2xl border border-border-subtle text-xs">
            <div className="text-muted-text">
              Showing{" "}
              <strong className="text-deep-forest font-semibold">
                {filteredTherapists.length}
              </strong>{" "}
              verified professional{filteredTherapists.length !== 1 ? "s" : ""}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-muted-text text-[11px]">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as "recommended" | "fee-asc" | "exp-desc")
                }
                className="bg-transparent font-semibold text-deep-forest focus:outline-none cursor-pointer"
              >
                <option value="recommended">Recommended</option>
                <option value="fee-asc">Starting Fee: Low to High</option>
                <option value="exp-desc">Experience: High to Low</option>
              </select>
            </div>
          </div>

          {/* Therapist Cards List */}
          {filteredTherapists.length === 0 ? (
            <EmptyState
              title="No Therapists Match This Filter"
              description="Try broadening your filters, adjusting your maximum fee, or clearing the language requirement."
              actionLabel="Reset All Filters"
              onAction={clearAllFilters}
            />
          ) : (
            <div className="space-y-6">
              {filteredTherapists.map((therapist) => (
                <Card
                  key={therapist.id}
                  hoverEffect
                  className="bg-white border-border-subtle p-6"
                >
                  <div className="flex flex-col sm:flex-row items-start gap-6">
                    {/* Avatar */}
                    <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden shrink-0 border-2 border-white shadow-soft-sm">
                      <Image
                        src={therapist.avatarUrl}
                        alt={therapist.fullName}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    </div>

                    {/* Information */}
                    <div className="flex-1 space-y-3 min-w-0">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-serif text-2xl text-deep-forest font-normal">
                              {therapist.fullName}
                            </h3>
                          </div>
                          <p className="text-xs font-semibold text-[#3F6355]">
                            {therapist.title} &bull; {therapist.experienceYears}+ years experience
                          </p>
                          <p className="text-[11px] text-muted-text mt-0.5">
                            {therapist.qualificationSummary}
                          </p>
                        </div>

                        <div>
                          <VerificationBadge
                            status={therapist.verificationStatus}
                            isRci={therapist.isRciRegistered}
                            rciNumber={therapist.rciNumber}
                          />
                        </div>
                      </div>

                      <p className="text-xs text-muted-text leading-relaxed">
                        {therapist.bio}
                      </p>

                      {/* Consultation Modes Offered */}
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <span className="text-[11px] font-medium text-stone-500">
                          Modes:
                        </span>
                        {therapist.services.map((service, idx) => (
                          <ModeBadge key={idx} mode={service.mode} />
                        ))}
                      </div>

                      {/* Languages & City */}
                      <div className="flex flex-wrap items-center gap-4 text-xs text-stone-600 pt-1">
                        <div>
                          Languages:{" "}
                          <strong className="text-deep-forest font-medium">
                            {therapist.languages.join(", ")}
                          </strong>
                        </div>
                        <div>&bull;</div>
                        <div>
                          Based in:{" "}
                          <strong className="text-deep-forest font-medium">
                            {therapist.city}
                          </strong>
                        </div>
                      </div>

                      {/* Bottom Action Bar */}
                      <div className="pt-4 mt-2 border-t border-border-subtle/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-4 text-xs">
                          <div>
                            <span className="text-muted-text">Starting at </span>
                            <strong className="text-base text-deep-forest font-semibold">
                              {formatINR(therapist.startingFee)}
                            </strong>
                            <span className="text-[11px] text-muted-text"> / session</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-stone-500 text-[11px]">
                            <Calendar className="w-3.5 h-3.5 text-status-success" />
                            <span>{therapist.nextAvailableSlot}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 w-full sm:w-auto">
                          <Link
                            href={`/therapists/${therapist.slug}`}
                            className="w-full sm:w-auto"
                          >
                            <Button
                              variant="secondary"
                              size="sm"
                              className="w-full sm:w-auto rounded-xl text-xs"
                            >
                              View Full Profile
                            </Button>
                          </Link>
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => openBookingDemo(therapist.fullName)}
                            className="w-full sm:w-auto rounded-xl text-xs"
                          >
                            Book Slot
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* =======================================================
          MOBILE FILTER DRAWER
      ======================================================= */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-deep-forest/40 backdrop-blur-sm lg:hidden">
          <div className="w-full max-w-xs bg-white h-full p-6 overflow-y-auto space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-border-subtle">
              <h3 className="font-serif text-lg text-deep-forest font-semibold">
                Filter Directory
              </h3>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="p-1 rounded-lg text-muted-text hover:text-ink"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mobile Concern */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase text-muted-text">
                Primary Concern
              </label>
              <select
                value={selectedConcern}
                onChange={(e) => setSelectedConcern(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-soft-sage/40 border border-border-subtle text-xs"
              >
                <option value="">All Concerns</option>
                {MOCK_CONCERN_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Mobile Language */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold uppercase text-muted-text">
                Language
              </label>
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-soft-sage/40 border border-border-subtle text-xs"
              >
                <option value="">All Languages</option>
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
                <option value="Bengali">Bengali</option>
                <option value="Tamil">Tamil</option>
              </select>
            </div>

            {/* Mobile Max Fee */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span>Max Fee</span>
                <strong>{formatINR(maxFee)}</strong>
              </div>
              <input
                type="range"
                min="800"
                max="3000"
                step="100"
                value={maxFee}
                onChange={(e) => setMaxFee(Number(e.target.value))}
                className="w-full accent-deep-forest"
              />
            </div>

            <div className="pt-4 border-t border-border-subtle flex flex-col gap-2">
              <Button
                variant="primary"
                onClick={() => setMobileFilterOpen(false)}
                className="w-full rounded-xl text-xs"
              >
                Apply Filters ({filteredTherapists.length} Results)
              </Button>
              <Button
                variant="outline"
                onClick={clearAllFilters}
                className="w-full rounded-xl text-xs"
              >
                Clear All
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Demo Action Modal */}
      <DemoActionModal
        isOpen={demoModalOpen}
        onClose={() => setDemoModalOpen(false)}
        therapistName={selectedTherapistName}
      />
    </div>
  );
}

export default function FindTherapistPage() {
  return (
    <div className="min-h-screen flex flex-col bg-warm-ivory text-ink">
      <EmergencyBanner />
      <Header />
      <React.Suspense
        fallback={
          <div className="max-w-7xl mx-auto px-4 py-20 text-center text-sm text-muted-text">
            Loading directory filters...
          </div>
        }
      >
        <TherapistDirectoryContent />
      </React.Suspense>
      <Footer />
    </div>
  );
}
