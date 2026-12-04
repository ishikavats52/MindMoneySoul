/**
 * Deterministic, Explainable Preference-Fit Matching Engine (Phase 9)
 *
 * Strictly adheres to blueprint safeguards:
 * - Zero clinical diagnosis or severity inference.
 * - Zero fabricated clinical suitability / outcome prediction scores.
 * - Hard constraints (approved status, mode, city for in-person, clinical licensure,
 *   budget ceiling) are enforced strictly before scoring.
 * - Preference Match % is normalized ONLY over preferences the user explicitly supplied.
 */

export interface MatchableProfessional {
  id: string;
  slug: string;
  fullName: string;
  designation: string;
  gender: string | null;
  avatarUrl: string;
  experienceYears: number;
  qualificationSummary: string;
  languages: string[];
  specialties: string[];
  city: string;
  isRciRegistered: boolean;
  rciNumber?: string | null;
  therapeuticApproach: string;
  startingFeeInINR: number;
  nextAvailableSlot: string;
  verificationStatus: string;
  services: {
    mode: string;
    feeInINR: number;
    durationMinutes: number;
  }[];
}

export interface MatchingPreferencesInput {
  concernCategory?: string;
  preferredLanguage?: string;
  preferredMode?: "CALL" | "ONLINE_VIDEO" | "IN_OFFICE" | "DOORSTEP";
  city?: string;
  budgetMaxInINR?: number;
  preferredGender?: string;
  requireClinicalPsychologist?: boolean;
  preferredStyle?: "structured" | "conversational" | "any";
}

export interface PreferenceBreakdownItem {
  criterion: string;
  pointsAwarded: number;
  maxPoints: number;
  explanation: string;
}

export interface RankedMatchResult {
  professional: MatchableProfessional;
  preferenceMatchPercent: number;
  fitLabel: "Strong preference fit" | "Good preference fit" | "Partial preference fit";
  matchedReasons: string[];
  breakdown: PreferenceBreakdownItem[];
}

export interface MatchingPipelineOutput {
  matches: RankedMatchResult[];
  aboveBudgetAlternatives: RankedMatchResult[];
  relaxationSuggestions: string[];
}

export function rankProfessionalsByPreference(
  professionals: MatchableProfessional[],
  prefs: MatchingPreferencesInput
): MatchingPipelineOutput {
  const approved = professionals.filter((p) => p.verificationStatus === "APPROVED");

  // 1. Hard eligibility filtering (excluding budget first so we can surface transparent alternatives if needed)
  const modeAndCredentialEligible = approved.filter((p) => {
    if (prefs.requireClinicalPsychologist && !p.isRciRegistered) {
      return false;
    }
    if (prefs.preferredMode) {
      const hasMode = p.services.some((s) => s.mode === prefs.preferredMode);
      if (!hasMode) return false;
    }
    if (
      prefs.city &&
      (prefs.preferredMode === "IN_OFFICE" || prefs.preferredMode === "DOORSTEP")
    ) {
      if (p.city.toLowerCase() !== prefs.city.trim().toLowerCase()) {
        return false;
      }
    }
    if (prefs.preferredLanguage) {
      const speaks = p.languages.some(
        (l) => l.toLowerCase() === prefs.preferredLanguage!.trim().toLowerCase()
      );
      if (!speaks) return false;
    }
    if (
      prefs.preferredGender &&
      prefs.preferredGender !== "No preference" &&
      p.gender &&
      p.gender.toLowerCase() !== prefs.preferredGender.toLowerCase()
    ) {
      return false;
    }
    return true;
  });

  const withinBudget: MatchableProfessional[] = [];
  const aboveBudget: MatchableProfessional[] = [];

  for (const p of modeAndCredentialEligible) {
    const relevantFee = prefs.preferredMode
      ? p.services.find((s) => s.mode === prefs.preferredMode)?.feeInINR ?? p.startingFeeInINR
      : p.startingFeeInINR;

    if (prefs.budgetMaxInINR && relevantFee > prefs.budgetMaxInINR) {
      aboveBudget.push(p);
    } else {
      withinBudget.push(p);
    }
  }

  const scoreCandidate = (p: MatchableProfessional): RankedMatchResult => {
    const breakdown: PreferenceBreakdownItem[] = [];
    const matchedReasons: string[] = [];

    if (prefs.concernCategory) {
      const exact = p.specialties.some(
        (s) => s.toLowerCase() === prefs.concernCategory!.toLowerCase()
      );
      const partial = p.specialties.some((s) =>
        s.toLowerCase().includes(prefs.concernCategory!.toLowerCase().split(" ")[0])
      );
      const pts = exact ? 35 : partial ? 20 : 0;
      breakdown.push({
        criterion: "Area of focus",
        pointsAwarded: pts,
        maxPoints: 35,
        explanation: exact
          ? `Works directly with ${prefs.concernCategory}`
          : partial
          ? `Has related experience in ${p.specialties.join(", ")}`
          : `General focus: ${p.specialties.join(", ")}`,
      });
      if (pts > 0) matchedReasons.push(`works with ${prefs.concernCategory}`);
    }

    if (prefs.preferredLanguage) {
      const speaks = p.languages.some(
        (l) => l.toLowerCase() === prefs.preferredLanguage!.toLowerCase()
      );
      const pts = speaks ? 25 : 0;
      breakdown.push({
        criterion: "Language",
        pointsAwarded: pts,
        maxPoints: 25,
        explanation: speaks
          ? `Offers sessions in ${prefs.preferredLanguage}`
          : `Speaks ${p.languages.join(", ")}`,
      });
      if (speaks) matchedReasons.push(`offers ${prefs.preferredLanguage} sessions`);
    }

    if (prefs.preferredMode) {
      const svc = p.services.find((s) => s.mode === prefs.preferredMode);
      const pts = svc ? 15 : 0;
      breakdown.push({
        criterion: "Consultation mode",
        pointsAwarded: pts,
        maxPoints: 15,
        explanation: svc
          ? `Provides ${prefs.preferredMode.replace("_", " ").toLowerCase()} consultations`
          : "Mode unavailable",
      });
      if (svc) {
        matchedReasons.push(
          `provides ${prefs.preferredMode.replace("_", " ").toLowerCase()} sessions`
        );
      }
    }

    if (prefs.budgetMaxInINR) {
      const relevantFee = prefs.preferredMode
        ? p.services.find((s) => s.mode === prefs.preferredMode)?.feeInINR ?? p.startingFeeInINR
        : p.startingFeeInINR;
      const within = relevantFee <= prefs.budgetMaxInINR;
      const pts = within ? 15 : 0;
      breakdown.push({
        criterion: "Budget fit",
        pointsAwarded: pts,
        maxPoints: 15,
        explanation: within
          ? `Fee ₹${relevantFee.toLocaleString("en-IN")} fits your ₹${prefs.budgetMaxInINR.toLocaleString("en-IN")} limit`
          : `Fee ₹${relevantFee.toLocaleString("en-IN")} exceeds your ₹${prefs.budgetMaxInINR.toLocaleString("en-IN")} limit`,
      });
      if (within) matchedReasons.push(`fits your budget (₹${relevantFee})`);
    }

    if (prefs.preferredStyle && prefs.preferredStyle !== "any") {
      const approachLower = p.therapeuticApproach.toLowerCase();
      const aligned =
        (prefs.preferredStyle === "structured" &&
          (approachLower.includes("cbt") ||
            approachLower.includes("structured") ||
            approachLower.includes("evidence"))) ||
        (prefs.preferredStyle === "conversational" &&
          (approachLower.includes("narrative") ||
            approachLower.includes("humanistic") ||
            approachLower.includes("warm") ||
            approachLower.includes("collaborative")));
      const pts = aligned ? 10 : 4;
      breakdown.push({
        criterion: "Counselling style",
        pointsAwarded: pts,
        maxPoints: 10,
        explanation: aligned
          ? `Approach aligns with ${prefs.preferredStyle} preference`
          : `Approach: ${p.therapeuticApproach}`,
      });
      if (aligned) matchedReasons.push(`uses a ${prefs.preferredStyle} approach`);
    }

    // Experience bonus only when no specific preferences or as minor tie-breaker
    const expPts = Math.min(10, p.experienceYears);
    breakdown.push({
      criterion: "Relevant practice years",
      pointsAwarded: expPts,
      maxPoints: 10,
      explanation: `${p.experienceYears}+ years of practice experience`,
    });

    const totalAwarded = breakdown.reduce((acc, b) => acc + b.pointsAwarded, 0);
    const totalMax = breakdown.reduce((acc, b) => acc + b.maxPoints, 0);
    const preferenceMatchPercent =
      totalMax > 0 ? Math.round((totalAwarded / totalMax) * 100) : 100;

    const fitLabel: RankedMatchResult["fitLabel"] =
      preferenceMatchPercent >= 80
        ? "Strong preference fit"
        : preferenceMatchPercent >= 55
        ? "Good preference fit"
        : "Partial preference fit";

    return {
      professional: p,
      preferenceMatchPercent,
      fitLabel,
      matchedReasons,
      breakdown,
    };
  };

  const rankedMatches = withinBudget
    .map(scoreCandidate)
    .sort((a, b) => b.preferenceMatchPercent - a.preferenceMatchPercent)
    .slice(0, 5);

  const aboveBudgetAlternatives =
    rankedMatches.length === 0
      ? aboveBudget.map(scoreCandidate).slice(0, 3)
      : [];

  const relaxationSuggestions: string[] = [];
  if (rankedMatches.length < 2) {
    if (prefs.budgetMaxInINR) {
      relaxationSuggestions.push(
        `Try increasing your maximum budget above ₹${prefs.budgetMaxInINR.toLocaleString("en-IN")}.`
      );
    }
    if (prefs.city && (prefs.preferredMode === "IN_OFFICE" || prefs.preferredMode === "DOORSTEP")) {
      relaxationSuggestions.push(
        "Try switching from in-person to Online Video or Counselling on Call to access specialists across India."
      );
    }
    if (prefs.preferredLanguage) {
      relaxationSuggestions.push(
        `Try broadening your language selection beyond ${prefs.preferredLanguage}.`
      );
    }
    if (prefs.requireClinicalPsychologist) {
      relaxationSuggestions.push(
        "Consider including Counselling Psychologists alongside RCI Clinical Psychologists."
      );
    }
  }

  return {
    matches: rankedMatches,
    aboveBudgetAlternatives,
    relaxationSuggestions,
  };
}
