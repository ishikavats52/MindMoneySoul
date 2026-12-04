"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Clock, Trash2, CalendarOff, Plus, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;
const MODES = ["ONLINE_VIDEO", "CALL", "IN_OFFICE", "DOORSTEP"] as const;

interface RuleRow {
  id: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  slotDurationMinutes: number;
  bufferMinutes: number;
  modes: string[];
}

interface OverrideRow {
  id: string;
  date: string;
  isAvailable: boolean;
  reason: string | null;
}

export function AvailabilityClient({
  initialRules,
  initialOverrides,
}: {
  initialRules: RuleRow[];
  initialOverrides: OverrideRow[];
}) {
  const router = useRouter();
  const [rules, setRules] = React.useState(initialRules);
  const [overrides, setOverrides] = React.useState(initialOverrides);

  const [dayOfWeek, setDayOfWeek] = React.useState<(typeof DAYS)[number]>("Monday");
  const [startTime, setStartTime] = React.useState("10:00");
  const [endTime, setEndTime] = React.useState("18:00");
  const [slotDurationMinutes, setSlotDurationMinutes] = React.useState(50);
  const [bufferMinutes, setBufferMinutes] = React.useState(10);
  const [modes, setModes] = React.useState<string[]>(["ONLINE_VIDEO", "CALL"]);

  const [overrideDate, setOverrideDate] = React.useState("");
  const [overrideReason, setOverrideReason] = React.useState("");

  const [savingRule, setSavingRule] = React.useState(false);
  const [savingOverride, setSavingOverride] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);

  const toggleMode = (mode: string) => {
    setModes((prev) =>
      prev.includes(mode) ? prev.filter((m) => m !== mode) : [...prev, mode]
    );
  };

  const handleAddRule = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (modes.length === 0) {
      setError("Select at least one consultation mode for this schedule block.");
      return;
    }
    setSavingRule(true);
    try {
      const res = await fetch("/api/professional/availability", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "RULE",
          dayOfWeek,
          startTime,
          endTime,
          slotDurationMinutes,
          bufferMinutes,
          modes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to save rule.");
        return;
      }
      setRules((prev) => [
        ...prev,
        {
          id: data.rule.id,
          dayOfWeek,
          startTime,
          endTime,
          slotDurationMinutes,
          bufferMinutes,
          modes,
        },
      ]);
      setNotice(`Added ${dayOfWeek} availability window.`);
      router.refresh();
    } catch {
      setError("Network error while adding schedule rule.");
    } finally {
      setSavingRule(false);
    }
  };

  const handleDeleteRule = async (ruleId: string) => {
    setError(null);
    const res = await fetch(`/api/professional/availability?ruleId=${encodeURIComponent(ruleId)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setRules((prev) => prev.filter((r) => r.id !== ruleId));
      router.refresh();
    }
  };

  const handleAddOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (!overrideDate) return;
    setSavingOverride(true);
    try {
      const res = await fetch("/api/professional/availability", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "OVERRIDE",
          date: overrideDate,
          isAvailable: false,
          reason: overrideReason || "Unavailable / Leave",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to save date block.");
        return;
      }
      setOverrides((prev) => [
        ...prev.filter((o) => o.date !== overrideDate),
        {
          id: data.override.id,
          date: overrideDate,
          isAvailable: false,
          reason: overrideReason || "Unavailable / Leave",
        },
      ]);
      setOverrideDate("");
      setOverrideReason("");
      setNotice("Blocked selected date on your booking calendar.");
      router.refresh();
    } catch {
      setError("Network error saving date override.");
    } finally {
      setSavingOverride(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-deep-forest">Availability & Calendar</h1>
        <p className="text-xs text-muted-text mt-1">
          Configure weekly consultation windows and block out holidays or leave dates. Live customer booking slots are generated directly from these rules.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-xs text-status-danger flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {notice && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-status-success flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleAddRule}
          className="lg:col-span-5 bg-white rounded-3xl border border-border-subtle p-6 shadow-soft-xs space-y-4 text-xs"
        >
          <div className="flex items-center gap-2 font-serif text-xl text-deep-forest">
            <Clock className="w-5 h-5" />
            <span>Add Weekly Window</span>
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold uppercase text-ink/75 block">Day of Week</label>
            <select
              value={dayOfWeek}
              onChange={(e) => setDayOfWeek(e.target.value as (typeof DAYS)[number])}
              className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-white"
            >
              {DAYS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="font-semibold uppercase text-ink/75 block">Start (24h)</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
                className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-soft-sage/20"
              />
            </div>
            <div className="space-y-1.5">
              <label className="font-semibold uppercase text-ink/75 block">End (24h)</label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
                className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-soft-sage/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="font-semibold uppercase text-ink/75 block">Slot Duration (min)</label>
              <input
                type="number"
                min={20}
                max={120}
                value={slotDurationMinutes}
                onChange={(e) => setSlotDurationMinutes(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-soft-sage/20"
              />
            </div>
            <div className="space-y-1.5">
              <label className="font-semibold uppercase text-ink/75 block">Buffer (min)</label>
              <input
                type="number"
                min={0}
                max={60}
                value={bufferMinutes}
                onChange={(e) => setBufferMinutes(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-xl border border-border-subtle bg-soft-sage/20"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="font-semibold uppercase text-ink/75 block">Supported Modes</label>
            <div className="grid grid-cols-2 gap-2">
              {MODES.map((m) => (
                <label
                  key={m}
                  className={`flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer ${
                    modes.includes(m)
                      ? "bg-pale-sage border-deep-forest/40 text-deep-forest font-semibold"
                      : "bg-white border-border-subtle text-muted-text"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={modes.includes(m)}
                    onChange={() => toggleMode(m)}
                    className="rounded text-deep-forest"
                  />
                  <span>{m}</span>
                </label>
              ))}
            </div>
          </div>

          <Button type="submit" isLoading={savingRule} className="w-full rounded-xl text-xs gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            <span>Add Availability Rule</span>
          </Button>
        </form>

        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-3xl border border-border-subtle p-6 shadow-soft-xs space-y-4">
            <h2 className="font-serif text-xl text-deep-forest">Current Weekly Rules</h2>
            {rules.length === 0 ? (
              <p className="text-xs text-muted-text">No recurring weekly rules configured yet.</p>
            ) : (
              <div className="space-y-2.5">
                {rules.map((rule) => (
                  <div
                    key={rule.id}
                    className="p-4 rounded-2xl bg-soft-sage/40 border border-border-subtle flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-deep-forest">
                        {rule.dayOfWeek}: {rule.startTime} &ndash; {rule.endTime}
                      </div>
                      <div className="text-muted-text">
                        {rule.slotDurationMinutes} min slots (+{rule.bufferMinutes} min buffer) &bull;{" "}
                        {rule.modes.join(", ")}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteRule(rule.id)}
                      className="p-2 rounded-xl text-status-danger hover:bg-red-50"
                      title="Delete rule"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={handleAddOverride}
            className="bg-white rounded-3xl border border-border-subtle p-6 shadow-soft-xs space-y-4 text-xs"
          >
            <div className="flex items-center gap-2 font-serif text-xl text-deep-forest">
              <CalendarOff className="w-5 h-5 text-terracotta" />
              <span>Block a Leave / Holiday Date</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="date"
                required
                value={overrideDate}
                onChange={(e) => setOverrideDate(e.target.value)}
                className="h-10 px-3 rounded-xl border border-border-subtle bg-soft-sage/20"
              />
              <input
                type="text"
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                placeholder="Reason (e.g., Public Holiday)"
                className="h-10 px-3 rounded-xl border border-border-subtle bg-soft-sage/20"
              />
            </div>
            <Button type="submit" variant="outline" isLoading={savingOverride} className="rounded-xl text-xs">
              Block Date
            </Button>

            {overrides.length > 0 && (
              <div className="pt-2 space-y-2">
                <div className="font-semibold text-muted-text">Blocked Dates:</div>
                <div className="flex flex-wrap gap-2">
                  {overrides.map((o) => (
                    <span
                      key={o.id}
                      className="px-3 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-[11px] font-medium"
                    >
                      {o.date} {o.reason ? `(${o.reason})` : ""}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
