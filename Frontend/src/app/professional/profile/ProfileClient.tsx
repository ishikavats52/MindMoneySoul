"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { UserCheck, CheckCircle2, AlertCircle, Save } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface ProfileProps {
  initial: {
    bio: string;
    therapeuticApproach: string;
    languages: string[];
    specialties: string[];
    city: string;
    gender: string;
    officeAddress: string;
    doorstepCoverage: string[];
  };
}

export function ProfileClient({ initial }: ProfileProps) {
  const router = useRouter();
  const [bio, setBio] = React.useState(initial.bio);
  const [therapeuticApproach, setTherapeuticApproach] = React.useState(
    initial.therapeuticApproach
  );
  const [languagesText, setLanguagesText] = React.useState(initial.languages.join(", "));
  const [specialtiesText, setSpecialtiesText] = React.useState(initial.specialties.join(", "));
  const [city, setCity] = React.useState(initial.city);
  const [gender, setGender] = React.useState(initial.gender);
  const [officeAddress, setOfficeAddress] = React.useState(initial.officeAddress);
  const [doorstepText, setDoorstepText] = React.useState(initial.doorstepCoverage.join(", "));

  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [saved, setSaved] = React.useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaved(false);
    setSaving(true);

    const splitList = (raw: string) =>
      raw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

    try {
      const res = await fetch("/api/professional/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bio,
          therapeuticApproach,
          languages: splitList(languagesText),
          specialties: splitList(specialtiesText),
          city,
          gender: gender || undefined,
          officeAddress: officeAddress || undefined,
          doorstepCoverage: splitList(doorstepText),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to update practitioner profile.");
        return;
      }
      setSaved(true);
      router.refresh();
    } catch {
      setError("Network error while saving profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="max-w-3xl bg-white rounded-3xl border border-border-subtle p-6 sm:p-8 shadow-soft-xs space-y-5 text-xs"
    >
      <div className="flex items-center gap-2 font-serif text-2xl text-deep-forest">
        <UserCheck className="w-5 h-5" />
        <h1>Public Practice Profile</h1>
      </div>
      <p className="text-muted-text">
        Updates appear immediately on your public therapist profile and preference matching signals.
      </p>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-status-danger flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {saved && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-status-success flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Public practitioner profile updated successfully.</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="font-semibold uppercase text-ink/75 block">Primary City</label>
          <input
            type="text"
            required
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-soft-sage/20"
          />
        </div>
        <div className="space-y-1.5">
          <label className="font-semibold uppercase text-ink/75 block">Gender Identity</label>
          <select
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-white"
          >
            <option value="">Prefer not to display</option>
            <option value="Woman">Woman</option>
            <option value="Man">Man</option>
            <option value="Non-binary">Non-binary</option>
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="font-semibold uppercase text-ink/75 block">
          Languages Spoken (comma-separated)
        </label>
        <input
          type="text"
          required
          value={languagesText}
          onChange={(e) => setLanguagesText(e.target.value)}
          className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-soft-sage/20"
        />
      </div>

      <div className="space-y-1.5">
        <label className="font-semibold uppercase text-ink/75 block">
          Specialties & Focus Areas (comma-separated)
        </label>
        <input
          type="text"
          required
          value={specialtiesText}
          onChange={(e) => setSpecialtiesText(e.target.value)}
          className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-soft-sage/20"
        />
      </div>

      <div className="space-y-1.5">
        <label className="font-semibold uppercase text-ink/75 block">Bio</label>
        <textarea
          rows={4}
          required
          minLength={30}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className="w-full p-3 rounded-xl border border-border-subtle bg-soft-sage/20"
        />
      </div>

      <div className="space-y-1.5">
        <label className="font-semibold uppercase text-ink/75 block">
          Therapeutic Approach & Style
        </label>
        <textarea
          rows={3}
          required
          minLength={15}
          value={therapeuticApproach}
          onChange={(e) => setTherapeuticApproach(e.target.value)}
          className="w-full p-3 rounded-xl border border-border-subtle bg-soft-sage/20"
        />
      </div>

      <div className="space-y-1.5">
        <label className="font-semibold uppercase text-ink/75 block">
          In-Office Clinic Address (Optional)
        </label>
        <input
          type="text"
          value={officeAddress}
          onChange={(e) => setOfficeAddress(e.target.value)}
          className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-soft-sage/20"
        />
      </div>

      <div className="space-y-1.5">
        <label className="font-semibold uppercase text-ink/75 block">
          Doorstep Coverage Areas (comma-separated, Optional)
        </label>
        <input
          type="text"
          value={doorstepText}
          onChange={(e) => setDoorstepText(e.target.value)}
          className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-soft-sage/20"
        />
      </div>

      <Button type="submit" isLoading={saving} className="rounded-xl text-xs gap-1.5">
        <Save className="w-3.5 h-3.5" />
        <span>Save Profile Changes</span>
      </Button>
    </form>
  );
}
