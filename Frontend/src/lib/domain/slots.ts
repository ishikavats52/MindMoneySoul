/**
 * Deterministic Slot Generator respecting weekly AvailabilityRules,
 * date-specific AvailabilityOverrides, consultation modes, and existing bookings.
 */

export interface AvailabilityRuleInput {
  dayOfWeek: string;
  startTime: string; // "10:00"
  endTime: string;   // "19:00"
  slotDurationMinutes: number;
  bufferMinutes: number;
  modes: string[];
  isActive: boolean;
}

export interface AvailabilityOverrideInput {
  date: string; // "YYYY-MM-DD"
  isAvailable: boolean;
}

export interface ExistingBookingSlot {
  scheduledDate: string;
  scheduledTime: string;
  status: string;
}

const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

function format12Hour(totalMinutes: number): string {
  const hours24 = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  const period = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${String(mins).padStart(2, "0")} ${period}`;
}

export function getWeekdayName(dateStr: string): string | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;
  const dt = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return WEEKDAYS[dt.getUTCDay()] ?? null;
}

export function generateAvailableSlotsForDate(params: {
  rules: AvailabilityRuleInput[];
  overrides: AvailabilityOverrideInput[];
  existingBookings: ExistingBookingSlot[];
  dateStr: string;
  mode: string;
}): string[] {
  const { rules, overrides, existingBookings, dateStr, mode } = params;

  const override = overrides.find((o) => o.date === dateStr);
  if (override && !override.isAvailable) {
    return [];
  }

  const weekday = getWeekdayName(dateStr);
  if (!weekday) return [];

  const matchingRules = rules.filter(
    (r) =>
      r.isActive &&
      r.dayOfWeek.toLowerCase() === weekday.toLowerCase() &&
      (r.modes.length === 0 || r.modes.includes(mode))
  );

  // Fallback default slots if practitioner has not configured custom rules yet
  const activeRules: AvailabilityRuleInput[] =
    matchingRules.length > 0
      ? matchingRules
      : rules.length === 0
      ? [
          {
            dayOfWeek: weekday,
            startTime: "10:00",
            endTime: "18:00",
            slotDurationMinutes: 50,
            bufferMinutes: 10,
            modes: [mode],
            isActive: true,
          },
        ]
      : [];

  if (activeRules.length === 0) return [];

  const blockedTimes = new Set(
    existingBookings
      .filter(
        (b) =>
          b.scheduledDate === dateStr &&
          ["PENDING_CONFIRMATION", "CONFIRMED", "RESCHEDULED"].includes(b.status)
      )
      .map((b) => b.scheduledTime.trim().toUpperCase())
  );

  const slots: string[] = [];
  const seen = new Set<string>();

  for (const rule of activeRules) {
    const startMins = toMinutes(rule.startTime);
    const endMins = toMinutes(rule.endTime);
    const step = Math.max(15, rule.slotDurationMinutes + rule.bufferMinutes);

    for (
      let cursor = startMins;
      cursor + rule.slotDurationMinutes <= endMins;
      cursor += step
    ) {
      const formatted = format12Hour(cursor);
      const norm = formatted.toUpperCase();
      if (!blockedTimes.has(norm) && !seen.has(norm)) {
        seen.add(norm);
        slots.push(formatted);
      }
    }
  }

  return slots;
}
