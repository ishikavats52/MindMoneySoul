"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Briefcase, Plus, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { formatINR } from "@/lib/utils";

interface ServiceItem {
  id: string;
  mode: string;
  title: string;
  durationMinutes: number;
  feeInINR: number;
  description: string;
  availableDays: string[];
  isActive: boolean;
}

const MODES = ["ONLINE_VIDEO", "CALL", "IN_OFFICE", "DOORSTEP"] as const;

export function ServicesClient({ initialServices }: { initialServices: ServiceItem[] }) {
  const router = useRouter();
  const [services, setServices] = React.useState(initialServices);

  const [editingId, setEditingId] = React.useState<string | undefined>(undefined);
  const [mode, setMode] = React.useState<(typeof MODES)[number]>("ONLINE_VIDEO");
  const [title, setTitle] = React.useState("");
  const [durationMinutes, setDurationMinutes] = React.useState(50);
  const [feeInINR, setFeeInINR] = React.useState(1500);
  const [description, setDescription] = React.useState("");
  const [isActive, setIsActive] = React.useState(true);

  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [saved, setSaved] = React.useState(false);

  const startEdit = (svc: ServiceItem) => {
    setEditingId(svc.id);
    setMode(svc.mode as (typeof MODES)[number]);
    setTitle(svc.title);
    setDurationMinutes(svc.durationMinutes);
    setFeeInINR(svc.feeInINR);
    setDescription(svc.description);
    setIsActive(svc.isActive);
    setSaved(false);
    setError(null);
  };

  const resetForm = () => {
    setEditingId(undefined);
    setMode("ONLINE_VIDEO");
    setTitle("");
    setDurationMinutes(50);
    setFeeInINR(1500);
    setDescription("");
    setIsActive(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaved(false);
    setSaving(true);
    try {
      const res = await fetch("/api/professional/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId,
          mode,
          title,
          durationMinutes,
          feeInINR,
          description,
          availableDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
          isActive,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to save service.");
        return;
      }
      setSaved(true);
      if (editingId) {
        setServices((prev) =>
          prev.map((s) =>
            s.id === editingId
              ? { ...s, mode, title, durationMinutes, feeInINR, description, isActive }
              : s
          )
        );
      } else {
        setServices((prev) => [
          ...prev,
          {
            id: `temp-${Date.now()}`,
            mode,
            title,
            durationMinutes,
            feeInINR,
            description,
            availableDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
            isActive,
          },
        ]);
      }
      resetForm();
      router.refresh();
    } catch {
      setError("Network error while saving service offering.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-deep-forest">Services & Session Fees</h1>
        <p className="text-xs text-muted-text mt-1">
          Configure transparent INR pricing across Online Video, Call, In-Office, and Doorstep formats.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSave}
          className="lg:col-span-5 bg-white rounded-3xl border border-border-subtle p-6 shadow-soft-xs space-y-4 text-xs"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl text-deep-forest flex items-center gap-2">
              <Briefcase className="w-4 h-4" />
              <span>{editingId ? "Edit Service Offering" : "Add Service Offering"}</span>
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs text-muted-text underline"
              >
                New
              </button>
            )}
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-status-danger flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {saved && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-status-success flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Service updated cleanly.</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="font-semibold uppercase text-ink/75 block">Consultation Mode</label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as (typeof MODES)[number])}
              className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-white"
            >
              {MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold uppercase text-ink/75 block">Service Title</label>
            <input
              type="text"
              required
              minLength={3}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Individual Therapy (Video)"
              className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-soft-sage/20"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="font-semibold uppercase text-ink/75 block">Fee (INR)</label>
              <input
                type="number"
                min={400}
                max={15000}
                value={feeInINR}
                onChange={(e) => setFeeInINR(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-soft-sage/20"
              />
            </div>
            <div className="space-y-1.5">
              <label className="font-semibold uppercase text-ink/75 block">Duration (min)</label>
              <input
                type="number"
                min={20}
                max={120}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-soft-sage/20"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold uppercase text-ink/75 block">Description</label>
            <textarea
              required
              minLength={10}
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What clients can expect in this session format..."
              className="w-full p-3 rounded-xl border border-border-subtle bg-soft-sage/20"
            />
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="rounded text-deep-forest"
            />
            <span>Active and bookable by clients</span>
          </label>

          <Button type="submit" isLoading={saving} className="w-full rounded-xl text-xs gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            <span>{editingId ? "Update Service" : "Save Service Offering"}</span>
          </Button>
        </form>

        <div className="lg:col-span-7 space-y-3">
          {services.map((svc) => (
            <div
              key={svc.id}
              className="bg-white rounded-3xl border border-border-subtle p-5 shadow-soft-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-serif text-lg font-semibold text-deep-forest">
                    {svc.title}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-pale-sage text-deep-forest">
                    {svc.mode}
                  </span>
                  {!svc.isActive && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-stone-100 text-muted-text">
                      Paused
                    </span>
                  )}
                </div>
                <p className="text-muted-text">{svc.description}</p>
                <div className="text-stone-500">Duration: {svc.durationMinutes} mins</div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                <div className="font-serif text-xl font-bold text-deep-forest">
                  {formatINR(svc.feeInINR)}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => startEdit(svc)}
                  className="rounded-xl text-xs"
                >
                  Edit
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
