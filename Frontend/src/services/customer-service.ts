import "server-only";
import { ddbGet, ddbPut, ddbQuery, ddbUpdate, newId, nowIso } from "@/lib/db";
import { getBookingBundle, getCustomerProfileByUserId } from "@/lib/ddb-queries";
import { customerOnboardingSchema } from "@/lib/validators";
import type {
  UserItem,
  BookingItem,
  NotificationItem,
  ComplaintItem,
  CustomerProfileItem,
} from "@/lib/db-types";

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
  const now = nowIso();

  await ddbUpdate({
    pk: `USER#${userId}`,
    sk: "META",
    updates: { name: data.name.trim(), updatedAt: now },
  });

  const existing = await getCustomerProfileByUserId(userId);
  const profile: CustomerProfileItem = {
    PK: `USER#${userId}`,
    SK: "CUSTOMER_PROFILE",
    id: existing?.id || newId(),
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
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };

  await ddbPut(profile as unknown as Record<string, unknown>);
  return { ok: true as const, profile };
}

export async function getCustomerDashboardData(userId: string) {
  const [userItem, customerProfile, bookingItems, notificationItems] = await Promise.all([
    ddbGet<UserItem>(`USER#${userId}`, "META"),
    getCustomerProfileByUserId(userId),
    ddbQuery<BookingItem>({
      indexName: "GSI1",
      pkValue: `CUST_BOOKINGS#${userId}`,
      scanIndexForward: false,
    }),
    ddbQuery<NotificationItem>({
      pkValue: `USER#${userId}`,
      skPrefix: "NOTIF#",
      scanIndexForward: false,
      limit: 10,
    }),
  ]);

  const user = userItem
    ? {
        id: userItem.id,
        name: userItem.name,
        email: userItem.email,
        phone: userItem.phone,
        customerProfile: customerProfile
          ? {
              preferredLanguage: customerProfile.preferredLanguage,
              city: customerProfile.city,
              timezone: customerProfile.timezone,
              preferredGender: customerProfile.preferredGender,
              preferredMode: customerProfile.preferredMode,
              budgetMaxInINR: customerProfile.budgetMaxInINR,
              communicationStyle: customerProfile.communicationStyle,
              concernCategories: customerProfile.concernCategories,
              onboardingCompleted: customerProfile.onboardingCompleted,
            }
          : null,
      }
    : null;

  const bookings = await Promise.all(
    bookingItems.map(async (b) => {
      const { payment } = await getBookingBundle(b.id);
      return {
        ...b,
        professional: {
          fullName: b.professionalName,
          slug: b.professionalSlug,
          designation: b.professionalDesignation,
          avatarUrl: b.professionalAvatarUrl,
        },
        payment,
      };
    })
  );

  return { user, bookings, notifications: notificationItems };
}

export async function getCustomerPaymentsAndRefunds(userId: string) {
  const bookingItems = await ddbQuery<BookingItem>({
    indexName: "GSI1",
    pkValue: `CUST_BOOKINGS#${userId}`,
    scanIndexForward: false,
  });

  return Promise.all(
    bookingItems.map(async (b) => {
      const { payment, refunds } = await getBookingBundle(b.id);
      return {
        ...b,
        professional: {
          fullName: b.professionalName,
          designation: b.professionalDesignation,
        },
        payment,
        refunds,
      };
    })
  );
}

export async function createCustomerComplaint(params: {
  userId: string;
  bookingId?: string;
  subject: string;
  description: string;
}) {
  const [userItem, booking] = await Promise.all([
    ddbGet<UserItem>(`USER#${params.userId}`, "META"),
    params.bookingId ? ddbGet<BookingItem>(`BOOKING#${params.bookingId}`, "META") : Promise.resolve(null),
  ]);

  const id = newId();
  const now = nowIso();

  const item: ComplaintItem = {
    PK: `COMPLAINT#${id}`,
    SK: "META",
    GSI1PK: `USER_COMPLAINTS#${params.userId}`,
    GSI1SK: `${now}#${id}`,
    GSI2PK: "TYPE#COMPLAINT",
    GSI2SK: `${now}#${id}`,
    id,
    bookingId: params.bookingId || null,
    bookingRef: booking?.bookingRef || null,
    reporterUserId: params.userId,
    reporterName: userItem?.name || "Client",
    reporterEmail: userItem?.email || null,
    subject: params.subject.trim(),
    description: params.description.trim(),
    status: "OPEN",
    resolutionNote: null,
    resolvedByAdminId: null,
    createdAt: now,
    updatedAt: now,
  };

  await ddbPut(item as unknown as Record<string, unknown>);
  return item;
}

export async function getCustomerComplaints(userId: string) {
  const list = await ddbQuery<ComplaintItem>({
    indexName: "GSI1",
    pkValue: `USER_COMPLAINTS#${userId}`,
    scanIndexForward: false,
  });

  return list.map((c) => ({
    ...c,
    booking: c.bookingRef ? { bookingRef: c.bookingRef } : null,
  }));
}
