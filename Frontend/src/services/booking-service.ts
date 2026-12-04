import "server-only";
import crypto from "node:crypto";
import {
  ddbGet,
  ddbQuery,
  ddbTransact,
  newId,
  nowIso,
  TABLE_NAME,
} from "@/lib/db";
import { getBookingBundle, getProfessionalBundle } from "@/lib/ddb-queries";
import {
  calculateCommissionSplit,
  isEligibleForFullRefund,
} from "@/lib/domain/commission";
import { generateAvailableSlotsForDate } from "@/lib/domain/slots";
import { createBookingSchema } from "@/lib/validators";
import type {
  BookingItem,
  CommissionRuleItem,
  ConsultationMode,
  UserItem,
} from "@/lib/db-types";

function safeJsonArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export async function getAvailableSlotsForProfessional(
  professionalId: string,
  dateStr: string,
  mode: string
): Promise<string[]> {
  const [{ availabilityRules, availabilityOverrides }, existingBookings] =
    await Promise.all([
      getProfessionalBundle(professionalId),
      ddbQuery<BookingItem>({
        indexName: "GSI2",
        pkValue: `PROF_BOOKINGS#${professionalId}`,
        skPrefix: dateStr,
      }),
    ]);

  const dateOverrides = availabilityOverrides.filter((o) => o.date === dateStr);

  return generateAvailableSlotsForDate({
    rules: availabilityRules.map((r) => ({
      dayOfWeek: r.dayOfWeek,
      startTime: r.startTime,
      endTime: r.endTime,
      slotDurationMinutes: r.slotDurationMinutes,
      bufferMinutes: r.bufferMinutes,
      modes: safeJsonArray(r.modes),
      isActive: r.isActive,
    })),
    overrides: dateOverrides,
    existingBookings: existingBookings.map((b) => ({
      scheduledDate: b.scheduledDate,
      scheduledTime: b.scheduledTime,
      status: b.status,
    })),
    dateStr,
    mode,
  });
}

export async function resolveCommissionPercent(
  professionalId: string,
  overridePercent: number | null
): Promise<number> {
  if (typeof overridePercent === "number" && overridePercent >= 0) {
    return overridePercent;
  }

  const profRule = await ddbGet<CommissionRuleItem>(
    "CONFIG#COMMISSION",
    professionalId
  );
  if (profRule && profRule.isActive) return profRule.commissionPercent;

  const defaultRule = await ddbGet<CommissionRuleItem>(
    "CONFIG#COMMISSION",
    "DEFAULT"
  );
  return defaultRule?.isActive ? defaultRule.commissionPercent : 20;
}

export async function createBookingWithPayment(
  customerId: string,
  rawInput: unknown
) {
  const parsed = createBookingSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false as const,
      status: 400,
      error: parsed.error.issues[0]?.message || "Invalid booking payload",
    };
  }

  const {
    professionalId,
    mode,
    scheduledDate,
    scheduledTime,
    concernCategory,
    notes,
  } = parsed.data;

  const [{ profile: prof, services }, customer] = await Promise.all([
    getProfessionalBundle(professionalId),
    ddbGet<UserItem>(`USER#${customerId}`, "META"),
  ]);

  if (!prof || prof.verificationStatus !== "APPROVED" || !prof.isUserActive) {
    return {
      ok: false as const,
      status: 404,
      error: "This professional is currently unavailable for booking.",
    };
  }

  const activeServices = services.filter((s) => s.isActive);
  const service =
    activeServices.find((s) => s.mode === mode) || activeServices[0];
  if (!service) {
    return {
      ok: false as const,
      status: 400,
      error: "Selected consultation mode is not offered by this practitioner.",
    };
  }

  const availableSlots = await getAvailableSlotsForProfessional(
    prof.id,
    scheduledDate,
    service.mode
  );

  const existingBookings = await ddbQuery<BookingItem>({
    indexName: "GSI2",
    pkValue: `PROF_BOOKINGS#${prof.id}`,
    skPrefix: scheduledDate,
  });

  const existingConflict = existingBookings.find(
    (b) =>
      b.scheduledTime === scheduledTime &&
      ["PENDING_CONFIRMATION", "CONFIRMED", "RESCHEDULED"].includes(b.status)
  );

  if (existingConflict) {
    return {
      ok: false as const,
      status: 409,
      error:
        "That time slot was just reserved. Please pick another available slot.",
    };
  }

  if (availableSlots.length > 0 && !availableSlots.includes(scheduledTime)) {
    return {
      ok: false as const,
      status: 409,
      error: "Selected slot is no longer available. Please pick another time.",
    };
  }

  const commissionPercent = await resolveCommissionPercent(
    prof.id,
    prof.commissionOverridePercent
  );
  const split = calculateCommissionSplit(service.feeInINR, commissionPercent);
  const bookingId = newId();
  const bookingRef = `MMS-${new Date().getFullYear()}-${crypto.randomInt(1000, 9999)}`;
  const now = nowIso();
  const idempotencyKey = `pay-${customerId}-${prof.id}-${scheduledDate}-${scheduledTime}-${Date.now()}`;
  const isOnline = service.mode === "ONLINE_VIDEO";
  const meetingLink = isOnline
    ? `https://meet.mindmoneysoul.in/session/${bookingRef.toLowerCase()}`
    : null;
  const gateway = process.env.RAZORPAY_KEY_ID ? "RAZORPAY" : "SANDBOX";

  const paymentId = newId();
  const historyId = newId();
  const ledgerId = newId();
  const custNotifId = newId();
  const profNotifId = newId();

  const bookingItem: BookingItem = {
    PK: `BOOKING#${bookingId}`,
    SK: "META",
    GSI1PK: `CUST_BOOKINGS#${customerId}`,
    GSI1SK: `${now}#${bookingId}`,
    GSI2PK: `PROF_BOOKINGS#${prof.id}`,
    GSI2SK: `${scheduledDate}#${bookingId}`,
    id: bookingId,
    bookingRef,
    customerId,
    customerName: customer?.name || "Client",
    customerEmail: customer?.email || null,
    professionalId: prof.id,
    professionalUserId: prof.userId,
    professionalName: prof.fullName,
    professionalSlug: prof.slug,
    professionalDesignation: prof.designation,
    professionalAvatarUrl: prof.avatarUrl,
    professionalCity: prof.city,
    mode: service.mode as ConsultationMode,
    scheduledDate,
    scheduledTime,
    durationMinutes: service.durationMinutes,
    feeInINR: service.feeInINR,
    concernCategory: concernCategory || null,
    meetingLink,
    notes: notes || null,
    status: "CONFIRMED",
    cancelReason: null,
    createdAt: now,
    updatedAt: now,
  };

  const paymentItem = {
    PK: `BOOKING#${bookingId}`,
    SK: "PAYMENT",
    GSI1PK: `ORDER#order_${bookingRef.toLowerCase()}`,
    GSI1SK: `BOOKING#${bookingId}`,
    GSI2PK: "TYPE#PAYMENT",
    GSI2SK: `${now}#${paymentId}`,
    id: paymentId,
    bookingId,
    bookingRef,
    customerName: customer?.name || "Client",
    professionalName: prof.fullName,
    gateway,
    gatewayOrderId: `order_${bookingRef.toLowerCase()}`,
    gatewayPaymentId: `pay_${crypto.randomBytes(6).toString("hex")}`,
    idempotencyKey,
    amountInINR: split.grossAmountInINR,
    currency: "INR",
    status: "CAPTURED",
    webhookVerified: gateway === "SANDBOX",
    createdAt: now,
    updatedAt: now,
  };

  try {
    await ddbTransact([
      {
        Put: {
          TableName: TABLE_NAME,
          Item: {
            PK: `SLOT#${prof.id}#${scheduledDate}#${scheduledTime}`,
            SK: "LOCK",
            bookingId,
            createdAt: now,
          },
          ConditionExpression: "attribute_not_exists(PK)",
        },
      },
      {
        Put: {
          TableName: TABLE_NAME,
          Item: bookingItem as unknown as Record<string, unknown>,
        },
      },
      {
        Put: {
          TableName: TABLE_NAME,
          Item: {
            PK: `BOOKING#${bookingId}`,
            SK: `HISTORY#${now}#${historyId}`,
            id: historyId,
            bookingId,
            fromStatus: null,
            toStatus: "CONFIRMED",
            changedBy: customerId,
            reason: "Booked and confirmed via MindMoneySoul.",
            createdAt: now,
          },
        },
      },
      {
        Put: {
          TableName: TABLE_NAME,
          Item: paymentItem,
        },
      },
      {
        Put: {
          TableName: TABLE_NAME,
          Item: {
            PK: `PROF#${prof.id}`,
            SK: `LEDGER#${now}#${ledgerId}`,
            GSI1PK: `UNSETTLED#${prof.id}`,
            GSI1SK: `${now}#${ledgerId}`,
            GSI2PK: "TYPE#LEDGER",
            GSI2SK: `${now}#${ledgerId}`,
            id: ledgerId,
            professionalId: prof.id,
            professionalName: prof.fullName,
            professionalDesignation: prof.designation,
            bookingId,
            bookingRef,
            scheduledDate,
            mode: service.mode,
            settlementId: null,
            entryType: "SESSION_EARNING",
            grossAmountInINR: split.grossAmountInINR,
            commissionPercent: split.commissionPercent,
            platformShareInINR: split.platformShareInINR,
            professionalShareInINR: split.professionalShareInINR,
            createdAt: now,
          },
        },
      },
      {
        Put: {
          TableName: TABLE_NAME,
          Item: {
            PK: `USER#${customerId}`,
            SK: `NOTIF#${now}#${custNotifId}`,
            id: custNotifId,
            userId: customerId,
            channel: "IN_APP",
            title: "Appointment Confirmed",
            body: `Session ${bookingRef} with ${prof.fullName} scheduled for ${scheduledDate} at ${scheduledTime}.`,
            category: "BOOKING",
            isRead: false,
            deliveryStatus: "DELIVERED",
            createdAt: now,
          },
        },
      },
      {
        Put: {
          TableName: TABLE_NAME,
          Item: {
            PK: `USER#${prof.userId}`,
            SK: `NOTIF#${now}#${profNotifId}`,
            id: profNotifId,
            userId: prof.userId,
            channel: "IN_APP",
            title: "New Session Scheduled",
            body: `New ${service.mode.replace("_", " ")} booking (${bookingRef}) on ${scheduledDate} at ${scheduledTime}.`,
            category: "BOOKING",
            isRead: false,
            deliveryStatus: "DELIVERED",
            createdAt: now,
          },
        },
      },
    ]);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "";
    if (msg.includes("ConditionalCheckFailed")) {
      return {
        ok: false as const,
        status: 409,
        error:
          "That time slot was just reserved. Please pick another available slot.",
      };
    }
    throw err;
  }

  return {
    ok: true as const,
    booking: {
      ...bookingItem,
      payment: paymentItem,
      professional: {
        fullName: prof.fullName,
        slug: prof.slug,
        userId: prof.userId,
      },
    },
    commissionSplit: split,
  };
}

export async function customerUpdateBooking(params: {
  bookingId: string;
  customerId: string;
  action: "CANCEL" | "RESCHEDULE";
  scheduledDate?: string;
  scheduledTime?: string;
  reason?: string;
}) {
  const { bookingId, customerId, action, scheduledDate, scheduledTime, reason } =
    params;

  const { booking: existing, payment } = await getBookingBundle(bookingId);
  if (!existing || existing.customerId !== customerId) {
    return { ok: false as const, status: 404, error: "Appointment not found." };
  }

  if (existing.status === "CANCELLED" || existing.status === "COMPLETED") {
    return {
      ok: false as const,
      status: 400,
      error: `Cannot ${action.toLowerCase()} an appointment that is already ${existing.status.toLowerCase()}.`,
    };
  }

  const now = nowIso();

  if (action === "RESCHEDULE") {
    if (!scheduledDate || !scheduledTime) {
      return {
        ok: false as const,
        status: 400,
        error: "New date and time slot are required to reschedule.",
      };
    }

    const historyId = newId();
    const custNotifId = newId();
    const profNotifId = newId();

    const slotChanged =
      scheduledDate !== existing.scheduledDate ||
      scheduledTime !== existing.scheduledTime;

    try {
      await ddbTransact([
        ...(slotChanged
          ? [
              {
                Delete: {
                  TableName: TABLE_NAME,
                  Key: {
                    PK: `SLOT#${existing.professionalId}#${existing.scheduledDate}#${existing.scheduledTime}`,
                    SK: "LOCK",
                  },
                },
              },
              {
                Put: {
                  TableName: TABLE_NAME,
                  Item: {
                    PK: `SLOT#${existing.professionalId}#${scheduledDate}#${scheduledTime}`,
                    SK: "LOCK",
                    bookingId: existing.id,
                    createdAt: now,
                  },
                  ConditionExpression: "attribute_not_exists(PK)",
                },
              },
            ]
          : []),
        {
          Update: {
            TableName: TABLE_NAME,
            Key: { PK: existing.PK, SK: existing.SK },
            UpdateExpression:
              "SET scheduledDate = :sd, scheduledTime = :st, #s = :status, GSI2SK = :gsi2sk, updatedAt = :now",
            ExpressionAttributeNames: { "#s": "status" },
            ExpressionAttributeValues: {
              ":sd": scheduledDate,
              ":st": scheduledTime,
              ":status": "RESCHEDULED",
              ":gsi2sk": `${scheduledDate}#${existing.id}`,
              ":now": now,
            },
          },
        },
        {
          Put: {
            TableName: TABLE_NAME,
            Item: {
              PK: `BOOKING#${existing.id}`,
              SK: `HISTORY#${now}#${historyId}`,
              id: historyId,
              bookingId: existing.id,
              fromStatus: existing.status,
              toStatus: "RESCHEDULED",
              changedBy: customerId,
              reason:
                reason || `Rescheduled to ${scheduledDate} at ${scheduledTime}`,
              createdAt: now,
            },
          },
        },
        {
          Put: {
            TableName: TABLE_NAME,
            Item: {
              PK: `USER#${customerId}`,
              SK: `NOTIF#${now}#${custNotifId}`,
              id: custNotifId,
              userId: customerId,
              channel: "IN_APP",
              title: "Appointment Rescheduled",
              body: `${existing.bookingRef} moved to ${scheduledDate} at ${scheduledTime}.`,
              category: "BOOKING",
              isRead: false,
              deliveryStatus: "DELIVERED",
              createdAt: now,
            },
          },
        },
        {
          Put: {
            TableName: TABLE_NAME,
            Item: {
              PK: `USER#${existing.professionalUserId}`,
              SK: `NOTIF#${now}#${profNotifId}`,
              id: profNotifId,
              userId: existing.professionalUserId,
              channel: "IN_APP",
              title: "Client Rescheduled Session",
              body: `${existing.bookingRef} moved to ${scheduledDate} at ${scheduledTime}.`,
              category: "BOOKING",
              isRead: false,
              deliveryStatus: "DELIVERED",
              createdAt: now,
            },
          },
        },
      ]);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      if (msg.includes("ConditionalCheckFailed")) {
        return {
          ok: false as const,
          status: 409,
          error:
            "That slot is already reserved. Please select another time.",
        };
      }
      throw err;
    }

    return {
      ok: true as const,
      booking: {
        ...existing,
        scheduledDate,
        scheduledTime,
        status: "RESCHEDULED",
        updatedAt: now,
      },
    };
  }

  // CANCEL flow with 24h refund check
  const refundEligible = isEligibleForFullRefund(
    existing.scheduledDate,
    existing.scheduledTime
  );
  const targetStatus =
    refundEligible && payment ? "REFUND_PENDING" : "CANCELLED";

  const historyId = newId();
  const refundId = newId();
  const ledgerId = newId();
  const custNotifId = newId();
  const profNotifId = newId();
  const split = calculateCommissionSplit(existing.feeInINR, 20);

  await ddbTransact([
    {
      Delete: {
        TableName: TABLE_NAME,
        Key: {
          PK: `SLOT#${existing.professionalId}#${existing.scheduledDate}#${existing.scheduledTime}`,
          SK: "LOCK",
        },
      },
    },
    {
      Update: {
        TableName: TABLE_NAME,
        Key: { PK: existing.PK, SK: existing.SK },
        UpdateExpression:
          "SET #s = :status, cancelReason = :cr, updatedAt = :now",
        ExpressionAttributeNames: { "#s": "status" },
        ExpressionAttributeValues: {
          ":status": targetStatus,
          ":cr": reason || "Cancelled by client",
          ":now": now,
        },
      },
    },
    {
      Put: {
        TableName: TABLE_NAME,
        Item: {
          PK: `BOOKING#${existing.id}`,
          SK: `HISTORY#${now}#${historyId}`,
          id: historyId,
          bookingId: existing.id,
          fromStatus: existing.status,
          toStatus: targetStatus,
          changedBy: customerId,
          reason: reason || "Cancelled by client",
          createdAt: now,
        },
      },
    },
    ...(refundEligible && payment
      ? [
          {
            Update: {
              TableName: TABLE_NAME,
              Key: { PK: payment.PK, SK: payment.SK },
              UpdateExpression: "SET #s = :ps, updatedAt = :now",
              ExpressionAttributeNames: { "#s": "status" },
              ExpressionAttributeValues: {
                ":ps": "REFUND_PENDING",
                ":now": now,
              },
            },
          },
          {
            Put: {
              TableName: TABLE_NAME,
              Item: {
                PK: `BOOKING#${existing.id}`,
                SK: `REFUND#${now}#${refundId}`,
                GSI1PK: "TYPE#REFUND",
                GSI1SK: `${now}#${refundId}`,
                id: refundId,
                bookingId: existing.id,
                bookingRef: existing.bookingRef,
                paymentId: payment.id,
                amountInINR: existing.feeInINR,
                reason:
                  "Cancelled >= 24 hours before session (Full refund policy)",
                status: "PENDING",
                processedAt: null,
                createdAt: now,
              },
            },
          },
          {
            Put: {
              TableName: TABLE_NAME,
              Item: {
                PK: `PROF#${existing.professionalId}`,
                SK: `LEDGER#${now}#${ledgerId}`,
                GSI1PK: `UNSETTLED#${existing.professionalId}`,
                GSI1SK: `${now}#${ledgerId}`,
                GSI2PK: "TYPE#LEDGER",
                GSI2SK: `${now}#${ledgerId}`,
                id: ledgerId,
                professionalId: existing.professionalId,
                professionalName: existing.professionalName,
                professionalDesignation: existing.professionalDesignation,
                bookingId: existing.id,
                bookingRef: existing.bookingRef,
                scheduledDate: existing.scheduledDate,
                mode: existing.mode,
                settlementId: null,
                entryType: "REFUND_REVERSAL",
                grossAmountInINR: -split.grossAmountInINR,
                commissionPercent: split.commissionPercent,
                platformShareInINR: -split.platformShareInINR,
                professionalShareInINR: -split.professionalShareInINR,
                createdAt: now,
              },
            },
          },
        ]
      : []),
    {
      Put: {
        TableName: TABLE_NAME,
        Item: {
          PK: `USER#${customerId}`,
          SK: `NOTIF#${now}#${custNotifId}`,
          id: custNotifId,
          userId: customerId,
          channel: "IN_APP",
          title: "Appointment Cancelled",
          body: refundEligible
            ? `${existing.bookingRef} cancelled. Full refund of ₹${existing.feeInINR} initiated.`
            : `${existing.bookingRef} cancelled within 24 hours of session start.`,
          category: "BOOKING",
          isRead: false,
          deliveryStatus: "DELIVERED",
          createdAt: now,
        },
      },
    },
    {
      Put: {
        TableName: TABLE_NAME,
        Item: {
          PK: `USER#${existing.professionalUserId}`,
          SK: `NOTIF#${now}#${profNotifId}`,
          id: profNotifId,
          userId: existing.professionalUserId,
          channel: "IN_APP",
          title: "Session Cancelled by Client",
          body: `Booking ${existing.bookingRef} (${existing.scheduledDate} ${existing.scheduledTime}) was cancelled.`,
          category: "BOOKING",
          isRead: false,
          deliveryStatus: "DELIVERED",
          createdAt: now,
        },
      },
    },
  ]);

  return {
    ok: true as const,
    booking: { ...existing, status: targetStatus, updatedAt: now },
    refundInitiated: refundEligible,
  };
}

export async function professionalUpdateBooking(params: {
  bookingId: string;
  professionalUserId: string;
  action: "CONFIRM" | "COMPLETE" | "CANCEL";
  reason?: string;
}) {
  const { bookingId, professionalUserId, action, reason } = params;

  const { booking, payment } = await getBookingBundle(bookingId);
  if (!booking || booking.professionalUserId !== professionalUserId) {
    return { ok: false as const, status: 404, error: "Booking not found" };
  }

  const nextStatus =
    action === "CONFIRM"
      ? "CONFIRMED"
      : action === "COMPLETE"
      ? "COMPLETED"
      : payment
      ? "REFUND_PENDING"
      : "CANCELLED";

  const now = nowIso();
  const historyId = newId();
  const refundId = newId();
  const notifId = newId();

  await ddbTransact([
    ...(action === "CANCEL"
      ? [
          {
            Delete: {
              TableName: TABLE_NAME,
              Key: {
                PK: `SLOT#${booking.professionalId}#${booking.scheduledDate}#${booking.scheduledTime}`,
                SK: "LOCK",
              },
            },
          },
        ]
      : []),
    {
      Update: {
        TableName: TABLE_NAME,
        Key: { PK: booking.PK, SK: booking.SK },
        UpdateExpression:
          action === "CANCEL"
            ? "SET #s = :status, cancelReason = :cr, updatedAt = :now"
            : "SET #s = :status, updatedAt = :now",
        ExpressionAttributeNames: { "#s": "status" },
        ExpressionAttributeValues: {
          ":status": nextStatus,
          ...(action === "CANCEL"
            ? { ":cr": reason || "Cancelled by practitioner" }
            : {}),
          ":now": now,
        },
      },
    },
    {
      Put: {
        TableName: TABLE_NAME,
        Item: {
          PK: `BOOKING#${booking.id}`,
          SK: `HISTORY#${now}#${historyId}`,
          id: historyId,
          bookingId: booking.id,
          fromStatus: booking.status,
          toStatus: nextStatus,
          changedBy: professionalUserId,
          reason:
            reason || `Updated to ${nextStatus} by ${booking.professionalName}`,
          createdAt: now,
        },
      },
    },
    ...(action === "CANCEL" && payment
      ? [
          {
            Put: {
              TableName: TABLE_NAME,
              Item: {
                PK: `BOOKING#${booking.id}`,
                SK: `REFUND#${now}#${refundId}`,
                GSI1PK: "TYPE#REFUND",
                GSI1SK: `${now}#${refundId}`,
                id: refundId,
                bookingId: booking.id,
                bookingRef: booking.bookingRef,
                paymentId: payment.id,
                amountInINR: booking.feeInINR,
                reason:
                  reason ||
                  "Practitioner unavailable — automatic full refund",
                status: "PENDING",
                processedAt: null,
                createdAt: now,
              },
            },
          },
        ]
      : []),
    {
      Put: {
        TableName: TABLE_NAME,
        Item: {
          PK: `USER#${booking.customerId}`,
          SK: `NOTIF#${now}#${notifId}`,
          id: notifId,
          userId: booking.customerId,
          channel: "IN_APP",
          title: `Session ${
            nextStatus === "COMPLETED"
              ? "Completed"
              : nextStatus === "CONFIRMED"
              ? "Confirmed"
              : "Cancelled"
          }`,
          body: `Your appointment ${booking.bookingRef} with ${booking.professionalName} is now ${nextStatus
            .replace("_", " ")
            .toLowerCase()}.`,
          category: "BOOKING",
          isRead: false,
          deliveryStatus: "DELIVERED",
          createdAt: now,
        },
      },
    },
  ]);

  return {
    ok: true as const,
    booking: { ...booking, status: nextStatus, updatedAt: now },
  };
}
