/**
 * Deterministic Commission Split & Cancellation Policy Helpers
 */

export interface CommissionSplit {
  grossAmountInINR: number;
  commissionPercent: number;
  platformShareInINR: number;
  professionalShareInINR: number;
}

export function calculateCommissionSplit(
  grossAmountInINR: number,
  commissionPercent: number
): CommissionSplit {
  const safeGross = Math.max(0, Math.round(grossAmountInINR));
  const safePct = Math.min(100, Math.max(0, Math.round(commissionPercent)));
  const platformShareInINR = Math.round((safeGross * safePct) / 100);
  const professionalShareInINR = safeGross - platformShareInINR;

  return {
    grossAmountInINR: safeGross,
    commissionPercent: safePct,
    platformShareInINR,
    professionalShareInINR,
  };
}

/**
 * Checks whether a scheduled session is at least 24 hours in the future
 * relative to `now` (defaults to current time) for full refund eligibility.
 */
export function isEligibleForFullRefund(
  scheduledDate: string,
  scheduledTime: string,
  now: Date = new Date()
): boolean {
  const parsed = parseIstDateTime(scheduledDate, scheduledTime);
  if (!parsed) return true;
  const diffHours = (parsed.getTime() - now.getTime()) / (1000 * 60 * 60);
  return diffHours >= 24;
}

function parseIstDateTime(dateStr: string, timeStr: string): Date | null {
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  const timeMatch = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(timeStr.trim());
  if (!dateMatch || !timeMatch) return null;

  const [, y, m, d] = dateMatch;
  let hours = Number(timeMatch[1]);
  const minutes = Number(timeMatch[2]);
  const period = timeMatch[3].toUpperCase();

  if (period === "PM" && hours < 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;

  // IST offset +05:30
  const iso = `${y}-${m}-${d}T${String(hours).padStart(2, "0")}:${String(
    minutes
  ).padStart(2, "0")}:00+05:30`;
  const dt = new Date(iso);
  return Number.isNaN(dt.getTime()) ? null : dt;
}
