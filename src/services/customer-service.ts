import "server-only";
import { prisma } from "@/lib/db";
import { customerOnboardingSchema } from "@/lib/validators";

export async function updateCustomerOnboarding(userId: string, rawInput: unknown) {
  const parsed = customerOnboardingSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false as const,
      status: 400,
      error: parsed.error.issues[0]?.message || "Invalid onboarding data",
    };
  }

  const data = parsed.data;

  const updated = await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: userId },
      data: { name: data.name.trim() },
    });

    return tx.customerProfile.upsert({
      where: { userId },
      update: {
        ageConfirmed: data.ageConfirmed,
        preferredLanguage: data.preferredLanguage,
        city: data.city?.trim() || null,
        timezone: data.timezone,
        preferredGender: data.preferredGender || null,
        preferredMode: data.preferredMode || null,
        budgetMaxInINR: data.budgetMaxInINR ?? null,
        communicationStyle: data.communicationStyle || null,
        concernCategories: JSON.stringify(data.concernCategories),
        concernSummaryPrivate: data.concernSummaryPrivate?.trim() || null,
        onboardingCompleted: true,
      },
      create: {
        userId,
        ageConfirmed: data.ageConfirmed,
        preferredLanguage: data.preferredLanguage,
        city: data.city?.trim() || null,
        timezone: data.timezone,
        preferredGender: data.preferredGender || null,
        preferredMode: data.preferredMode || null,
        budgetMaxInINR: data.budgetMaxInINR ?? null,
        communicationStyle: data.communicationStyle || null,
        concernCategories: JSON.stringify(data.concernCategories),
        concernSummaryPrivate: data.concernSummaryPrivate?.trim() || null,
        onboardingCompleted: true,
      },
    });
  });

  return { ok: true as const, profile: updated };
}

export async function getCustomerDashboardData(userId: string) {
  const [user, bookings] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        customerProfile: {
          select: {
            preferredLanguage: true,
            city: true,
            timezone: true,
            preferredGender: true,
            preferredMode: true,
            budgetMaxInINR: true,
            communicationStyle: true,
            concernCategories: true,
            onboardingCompleted: true,
            // Privacy-aware: concernSummaryPrivate is omitted from shared dashboard overview
          },
        },
      },
    }),
    prisma.booking.findMany({
      where: { customerId: userId },
      include: {
        professional: {
          select: {
            fullName: true,
            slug: true,
            designation: true,
            avatarUrl: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return { user, bookings };
}
