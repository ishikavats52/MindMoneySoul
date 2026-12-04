import "server-only";
import { ddbQuery } from "@/lib/db";
import { getProfessionalBundle } from "@/lib/ddb-queries";
import {
  rankProfessionalsByPreference,
  type MatchingPreferencesInput,
  type MatchableProfessional,
} from "@/lib/domain/matching";
import type { ProfessionalProfileItem } from "@/lib/db-types";

function safeJsonArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export async function runPreferenceMatchingPipeline(
  prefs: MatchingPreferencesInput
) {
  const approvedProfiles = await ddbQuery<ProfessionalProfileItem>({
    indexName: "GSI2",
    pkValue: "PROF_STATUS#APPROVED",
    scanIndexForward: false,
  });

  const activeApproved = approvedProfiles.filter((p) => p.isUserActive !== false);

  const candidates: MatchableProfessional[] = await Promise.all(
    activeApproved.map(async (p) => {
      const { services } = await getProfessionalBundle(p.id);
      const activeServices = services.filter((s) => s.isActive);
      return {
        id: p.id,
        slug: p.slug,
        fullName: p.fullName,
        designation: p.designation,
        gender: p.gender,
        avatarUrl:
          p.avatarUrl ||
          "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=600&q=80",
        experienceYears: p.experienceYears,
        qualificationSummary: p.qualificationSummary,
        languages: safeJsonArray(p.languages),
        specialties: safeJsonArray(p.specialties),
        city: p.city,
        isRciRegistered: p.isRciRegistered,
        rciNumber: p.rciNumber,
        therapeuticApproach: p.therapeuticApproach,
        startingFeeInINR: p.startingFeeInINR,
        nextAvailableSlot: p.nextAvailableSlot,
        verificationStatus: p.verificationStatus,
        services: activeServices.map((s) => ({
          mode: s.mode,
          feeInINR: s.feeInINR,
          durationMinutes: s.durationMinutes,
        })),
      };
    })
  );

  return rankProfessionalsByPreference(candidates, prefs);
}
