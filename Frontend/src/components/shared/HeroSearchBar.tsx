"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin, Globe, Video, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { MOCK_CONCERN_CATEGORIES } from "@/data/mock";

export function HeroSearchBar() {
  const router = useRouter();
  const [selectedConcern, setSelectedConcern] = React.useState("");
  const [selectedLanguage, setSelectedLanguage] = React.useState("");
  const [selectedMode, setSelectedMode] = React.useState("");
  const [selectedCity, setSelectedCity] = React.useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (selectedConcern) params.set("concern", selectedConcern);
    if (selectedLanguage) params.set("language", selectedLanguage);
    if (selectedMode) params.set("mode", selectedMode);
    if (selectedCity) params.set("city", selectedCity);

    const queryString = params.toString();
    router.push(`/find-a-therapist${queryString ? `?${queryString}` : ""}`);
  };

  return (
    <form
      onSubmit={handleSearch}
      className="w-full bg-white rounded-3xl p-3 sm:p-4 shadow-soft-lg border border-border-subtle"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 divide-y sm:divide-y-0 sm:divide-x divide-border-subtle/80">
        {/* Field 1: Concern */}
        <div className="px-3 py-1 space-y-1">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-text flex items-center gap-1.5">
            <Search className="w-3.5 h-3.5 text-deep-forest" />
            What is on your mind?
          </label>
          <select
            value={selectedConcern}
            onChange={(e) => setSelectedConcern(e.target.value)}
            className="w-full bg-transparent text-sm text-ink font-medium focus:outline-none cursor-pointer py-1"
          >
            <option value="">All Concerns & Areas</option>
            {MOCK_CONCERN_CATEGORIES.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Field 2: Language */}
        <div className="px-3 py-1 space-y-1 pt-3 sm:pt-1">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-text flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-deep-forest" />
            Language
          </label>
          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="w-full bg-transparent text-sm text-ink font-medium focus:outline-none cursor-pointer py-1"
          >
            <option value="">Any Language</option>
            <option value="English">English</option>
            <option value="Hindi">Hindi (हिंदी)</option>
            <option value="Bengali">Bengali (বাংলা)</option>
            <option value="Tamil">Tamil (தமிழ்)</option>
            <option value="Punjabi">Punjabi (ਪੰਜਾਬੀ)</option>
            <option value="Malayalam">Malayalam (മലയാളം)</option>
          </select>
        </div>

        {/* Field 3: Consultation Mode */}
        <div className="px-3 py-1 space-y-1 pt-3 sm:pt-1">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-text flex items-center gap-1.5">
            <Video className="w-3.5 h-3.5 text-deep-forest" />
            Consultation Mode
          </label>
          <select
            value={selectedMode}
            onChange={(e) => setSelectedMode(e.target.value)}
            className="w-full bg-transparent text-sm text-ink font-medium focus:outline-none cursor-pointer py-1"
          >
            <option value="">Any Mode</option>
            <option value="ONLINE_VIDEO">Online Video</option>
            <option value="CALL">Counselling on Call (Audio)</option>
            <option value="DOORSTEP">Doorstep Consultation</option>
            <option value="IN_OFFICE">In-Office Clinic Visit</option>
          </select>
        </div>

        {/* Field 4: City + Search Button */}
        <div className="px-3 py-1 flex items-center justify-between gap-3 pt-3 sm:pt-1">
          <div className="space-y-1 flex-1">
            <label className="text-[11px] font-semibold uppercase tracking-wider text-muted-text flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-deep-forest" />
              City (Optional)
            </label>
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full bg-transparent text-sm text-ink font-medium focus:outline-none cursor-pointer py-1"
            >
              <option value="">All India</option>
              <option value="Bengaluru">Bengaluru</option>
              <option value="New Delhi">New Delhi</option>
              <option value="Mumbai">Mumbai</option>
              <option value="Chennai">Chennai</option>
              <option value="Kochi">Kochi</option>
            </select>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            className="rounded-2xl shrink-0 px-5 gap-1.5 shadow-soft-sm"
          >
            <span>Search</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </form>
  );
}
