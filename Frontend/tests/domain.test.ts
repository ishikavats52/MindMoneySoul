import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  calculateCommissionSplit,
  isEligibleForFullRefund,
} from "../src/lib/domain/commission.ts";
import {
  generateAvailableSlotsForDate,
  getWeekdayName,
} from "../src/lib/domain/slots.ts";
import {
  rankProfessionalsByPreference,
  type MatchableProfessional,
} from "../src/lib/domain/matching.ts";

describe("commission and 24-hour refund helpers", () => {
  it("calculates exact ₹1,000 @ 20% commission split", () => {
    const split = calculateCommissionSplit(1000, 20);
    assert.equal(split.grossAmountInINR, 1000);
    assert.equal(split.commissionPercent, 20);
    assert.equal(split.platformShareInINR, 200);
    assert.equal(split.professionalShareInINR, 800);
  });

  it("enforces 24-hour refund eligibility threshold in IST", () => {
    const now = new Date("2026-12-03T10:00:00+05:30");
    assert.equal(isEligibleForFullRefund("2026-12-05", "10:00 AM", now), true);
    assert.equal(isEligibleForFullRefund("2026-12-04", "10:00 AM", now), true);
    assert.equal(isEligibleForFullRefund("2026-12-03", "6:00 PM", now), false);
  });
});

describe("deterministic availability slot generator", () => {
  it("resolves weekday names accurately", () => {
    assert.equal(getWeekdayName("2026-12-07"), "Monday");
  });

  it("blocks dates marked unavailable and excludes booked active slots", () => {
    const rules = [
      {
        dayOfWeek: "Monday",
        startTime: "10:00",
        endTime: "13:00",
        slotDurationMinutes: 50,
        bufferMinutes: 10,
        modes: ["ONLINE_VIDEO"],
        isActive: true,
      },
    ];

    const available = generateAvailableSlotsForDate({
      rules,
      overrides: [],
      existingBookings: [
        { scheduledDate: "2026-12-07", scheduledTime: "10:00 AM", status: "CONFIRMED" },
        { scheduledDate: "2026-12-07", scheduledTime: "11:00 AM", status: "CANCELLED" },
      ],
      dateStr: "2026-12-07",
      mode: "ONLINE_VIDEO",
    });

    assert.deepEqual(available, ["11:00 AM", "12:00 PM"]);

    const holidaySlots = generateAvailableSlotsForDate({
      rules,
      overrides: [{ date: "2026-12-07", isAvailable: false }],
      existingBookings: [],
      dateStr: "2026-12-07",
      mode: "ONLINE_VIDEO",
    });

    assert.deepEqual(holidaySlots, []);
  });
});

describe("Phase 9 deterministic preference-fit matching engine", () => {
  const sampleProfessionals: MatchableProfessional[] = [
    {
      id: "prof-1",
      slug: "dr-ananya",
      fullName: "Dr. Ananya Rao",
      designation: "Clinical Psychologist",
      gender: "Woman",
      avatarUrl: "/images/a.png",
      experienceYears: 10,
      qualificationSummary: "M.Phil Clinical Psychology",
      languages: ["English", "Hindi"],
      specialties: ["Anxiety & Stress", "Relationship Challenges"],
      city: "Bengaluru",
      isRciRegistered: true,
      rciNumber: "CRR-11111",
      therapeuticApproach: "Structured CBT & ACT",
      startingFeeInINR: 1500,
      nextAvailableSlot: "Tomorrow 3:30 PM",
      verificationStatus: "APPROVED",
      services: [{ mode: "ONLINE_VIDEO", feeInINR: 1500, durationMinutes: 50 }],
    },
    {
      id: "prof-2",
      slug: "kabir-sen",
      fullName: "Kabir Sen",
      designation: "Counselling Psychologist",
      gender: "Man",
      avatarUrl: "/images/b.png",
      experienceYears: 5,
      qualificationSummary: "M.Sc Counselling Psychology",
      languages: ["English", "Bengali"],
      specialties: ["Career Stress"],
      city: "Kolkata",
      isRciRegistered: false,
      rciNumber: null,
      therapeuticApproach: "Reflective conversational therapy",
      startingFeeInINR: 2200,
      nextAvailableSlot: "Tomorrow 5:00 PM",
      verificationStatus: "APPROVED",
      services: [{ mode: "CALL", feeInINR: 2200, durationMinutes: 50 }],
    },
    {
      id: "prof-unapproved",
      slug: "pending-doc",
      fullName: "Pending Practitioner",
      designation: "Clinical Psychologist",
      gender: "Woman",
      avatarUrl: "/images/c.png",
      experienceYears: 10,
      qualificationSummary: "PhD",
      languages: ["English", "Hindi"],
      specialties: ["Anxiety & Stress"],
      city: "Bengaluru",
      isRciRegistered: true,
      rciNumber: "CRR-99999",
      therapeuticApproach: "Structured CBT",
      startingFeeInINR: 900,
      nextAvailableSlot: "Today",
      verificationStatus: "SUBMITTED",
      services: [{ mode: "ONLINE_VIDEO", feeInINR: 900, durationMinutes: 50 }],
    },
  ];

  it("never exposes unapproved practitioners and ranks deterministic fits", () => {
    const output = rankProfessionalsByPreference(sampleProfessionals, {
      concernCategory: "Anxiety & Stress",
      preferredLanguage: "Hindi",
      preferredMode: "ONLINE_VIDEO",
      budgetMaxInINR: 1800,
      requireClinicalPsychologist: true,
    });

    assert.equal(output.matches.length, 1);
    assert.equal(output.matches[0].professional.id, "prof-1");
    assert.equal(output.matches[0].preferenceMatchPercent, 100);
    assert.equal(output.matches[0].fitLabel, "Strong preference fit");
  });

  it("separates above-budget practitioners cleanly and gives relaxation suggestions", () => {
    const output = rankProfessionalsByPreference(sampleProfessionals, {
      preferredMode: "CALL",
      budgetMaxInINR: 1200,
    });

    assert.equal(output.matches.length, 0);
    assert.equal(output.aboveBudgetAlternatives.length, 1);
    assert.equal(output.aboveBudgetAlternatives[0].professional.id, "prof-2");
    assert.ok(output.relaxationSuggestions.length > 0);
  });
});
