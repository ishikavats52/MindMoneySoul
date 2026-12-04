import "server-only";
import { z } from "zod";
import {
  ddbGet,
  ddbPut,
  ddbQuery,
  ddbTransact,
  newId,
  nowIso,
  TABLE_NAME,
} from "@/lib/db";
import { findUserByEmail, getProfessionalBundle, getUserById } from "@/lib/ddb-queries";
import { verifyPassword } from "@/lib/crypto";
import { checkRateLimit } from "@/lib/rate-limit";
import { setAdminSessionCookie } from "@/lib/session";
import type {
  AdminAuditLogItem,
  BookingItem,
  CommissionRuleItem,
  ComplaintItem,
  CustomerProfileItem,
  LedgerEntryItem,
  PaymentItem,
  ProfessionalProfileItem,
  RefundItem,
  SettlementItem,
  UserItem,
  VerificationStatus,
} from "@/lib/db-types";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

const adminDecisionSchema = z.object({
  verificationStatus: z.enum([
    "UNDER_REVIEW",
    "APPROVED",
    "NEEDS_MORE_INFO",
    "REJECTED",
    "SUSPENDED",
  ]),
  reviewNote: z.string().max(800).optional(),
  verifyAllCredentials: z.boolean().optional(),
});

const ALL_VERIFICATION_STATUSES: VerificationStatus[] = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "NEEDS_MORE_INFO",
  "APPROVED",
  "REJECTED",
  "SUSPENDED",
  "DRAFT",
];

async function queryAllProfessionals(statusFilter?: string) {
  const statuses =
    statusFilter && statusFilter !== "ALL"
      ? [statusFilter as VerificationStatus]
      : ALL_VERIFICATION_STATUSES;

  const groups = await Promise.all(
    statuses.map((st) =>
      ddbQuery<ProfessionalProfileItem>({
        indexName: "GSI2",
        pkValue: `PROF_STATUS#${st}`,
        scanIndexForward: false,
      })
    )
  );

  const flat = groups.flat();
  flat.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return flat;
}

export async function loginAdminWithPassword(rawInput: unknown) {
  const parsed = loginSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false as const,
      status: 400,
      error: parsed.error.issues[0]?.message || "Invalid credentials",
    };
  }

  const email = parsed.data.email.trim().toLowerCase();
  const rl = checkRateLimit(`admin:login:${email}`, 6, 15 * 60 * 1000);
  if (!rl.allowed) {
    return {
      ok: false as const,
      status: 429,
      error: `Too many admin login attempts. Wait ${rl.retryAfterSeconds}s.`,
    };
  }

  const user = await findUserByEmail(email);
  if (
    !user ||
    !user.passwordHash ||
    (user.role !== "ADMIN" && user.role !== "SUPER_ADMIN")
  ) {
    return {
      ok: false as const,
      status: 401,
      error: "Invalid administrator credentials.",
    };
  }

  if (!verifyPassword(parsed.data.password, user.passwordHash)) {
    return {
      ok: false as const,
      status: 401,
      error: "Invalid administrator credentials.",
    };
  }

  if (!user.isActive) {
    return {
      ok: false as const,
      status: 403,
      error: "Administrator account is inactive.",
    };
  }

  await setAdminSessionCookie({
    userId: user.id,
    role: user.role,
    name: user.name,
  });

  const now = nowIso();
  const logId = newId();
  await ddbPut({
    PK: "AUDIT",
    SK: `${now}#${logId}`,
    id: logId,
    actorUserId: user.id,
    actorEmail: user.email || email,
    action: "ADMIN_LOGIN",
    targetType: "ADMIN_SESSION",
    targetId: user.id,
    summary: "Administrator signed into the standalone verification portal.",
    metadata: null,
    createdAt: now,
  });

  return { ok: true as const, redirectTo: "/dashboard" };
}

export async function getAdminOverviewData() {
  const [
    customers,
    allProfessionals,
    payments,
    ledgerEntries,
    complaints,
    recentLogs,
  ] = await Promise.all([
    ddbQuery<UserItem>({ indexName: "GSI2", pkValue: "ROLE#CUSTOMER" }),
    queryAllProfessionals("ALL"),
    ddbQuery<PaymentItem>({ indexName: "GSI2", pkValue: "TYPE#PAYMENT" }),
    ddbQuery<LedgerEntryItem>({ indexName: "GSI2", pkValue: "TYPE#LEDGER" }),
    ddbQuery<ComplaintItem>({ indexName: "GSI2", pkValue: "TYPE#COMPLAINT" }),
    ddbQuery<AdminAuditLogItem>({
      pkValue: "AUDIT",
      scanIndexForward: false,
      limit: 12,
    }),
  ]);

  const pendingQueueCount = allProfessionals.filter(
    (p) =>
      p.verificationStatus === "SUBMITTED" ||
      p.verificationStatus === "UNDER_REVIEW"
  ).length;
  const approvedProfessionalsCount = allProfessionals.filter(
    (p) => p.verificationStatus === "APPROVED"
  ).length;
  const needsMoreInfoCount = allProfessionals.filter(
    (p) => p.verificationStatus === "NEEDS_MORE_INFO"
  ).length;

  const grossBookingValue = payments
    .filter((p) => p.status === "CAPTURED")
    .reduce((acc, p) => acc + p.amountInINR, 0);

  const platformRevenue = ledgerEntries
    .filter((l) => l.entryType === "SESSION_EARNING")
    .reduce((acc, l) => acc + l.platformShareInINR, 0);

  const openComplaintsCount = complaints.filter(
    (c) => c.status === "OPEN" || c.status === "IN_REVIEW"
  ).length;

  // Compute total bookings safely across professionals
  const bookingCounts = await Promise.all(
    allProfessionals.map((p) =>
      ddbQuery<BookingItem>({
        indexName: "GSI2",
        pkValue: `PROF_BOOKINGS#${p.id}`,
      })
    )
  );
  const totalBookings = bookingCounts.flat().length;

  const recentProfessionals = await Promise.all(
    allProfessionals.slice(0, 10).map(async (prof) => {
      const [{ credentials }, user] = await Promise.all([
        getProfessionalBundle(prof.id),
        getUserById(prof.userId),
      ]);
      return {
        ...prof,
        user: {
          email: user?.email || null,
          phone: user?.phone || null,
          createdAt: user?.createdAt || prof.createdAt,
        },
        credentials: credentials.map((c) => ({
          id: c.id,
          type: c.type,
          status: c.status,
        })),
      };
    })
  );

  return {
    metrics: {
      totalCustomers: customers.length,
      totalProfessionals: allProfessionals.length,
      pendingQueueCount,
      approvedProfessionalsCount,
      needsMoreInfoCount,
      totalBookings,
      openComplaintsCount,
      grossBookingValue,
      platformRevenue,
    },
    recentProfessionals,
    recentLogs,
  };
}

export async function getAdminProfessionalsList(statusFilter?: string) {
  const list = await queryAllProfessionals(statusFilter);
  return Promise.all(
    list.map(async (prof) => {
      const [{ credentials, services }, user] = await Promise.all([
        getProfessionalBundle(prof.id),
        getUserById(prof.userId),
      ]);
      return {
        ...prof,
        user: {
          email: user?.email || null,
          phone: user?.phone || null,
          isActive: user?.isActive ?? true,
          createdAt: user?.createdAt || prof.createdAt,
        },
        credentials: credentials.map((c) => ({
          id: c.id,
          type: c.type,
          status: c.status,
          fileName: c.fileName,
        })),
        services: services.map((s) => ({
          mode: s.mode,
          feeInINR: s.feeInINR,
        })),
      };
    })
  );
}

export async function getAdminProfessionalDetail(profileId: string) {
  const { profile, services, credentials } = await getProfessionalBundle(
    profileId
  );
  if (!profile) return null;

  const user = await getUserById(profile.userId);
  return {
    ...profile,
    user: {
      id: user?.id || profile.userId,
      email: user?.email || null,
      phone: user?.phone || null,
      isActive: user?.isActive ?? true,
      createdAt: user?.createdAt || profile.createdAt,
    },
    credentials,
    services,
  };
}

export async function applyAdminVerificationDecision(
  profileId: string,
  adminUser: { id: string; email: string | null },
  rawInput: unknown
) {
  const parsed = adminDecisionSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false as const,
      status: 400,
      error: parsed.error.issues[0]?.message || "Invalid verification decision",
    };
  }

  const { verificationStatus, reviewNote, verifyAllCredentials } = parsed.data;

  if (
    (verificationStatus === "NEEDS_MORE_INFO" ||
      verificationStatus === "REJECTED" ||
      verificationStatus === "SUSPENDED") &&
    (!reviewNote || reviewNote.trim().length < 5)
  ) {
    return {
      ok: false as const,
      status: 400,
      error: "Please include a clear review note explaining this decision.",
    };
  }

  const { profile: existing, credentials } = await getProfessionalBundle(
    profileId
  );
  if (!existing) {
    return {
      ok: false as const,
      status: 404,
      error: "Professional application not found.",
    };
  }

  const now = nowIso();
  const logId = newId();
  const cleanNote = reviewNote?.trim() || null;

  await ddbTransact([
    {
      Update: {
        TableName: TABLE_NAME,
        Key: { PK: existing.PK, SK: existing.SK },
        UpdateExpression:
          "SET verificationStatus = :vs, GSI2PK = :gsi2pk, adminReviewNote = :note, verifiedAt = :vat, verifiedByAdminId = :vby, nextAvailableSlot = :nas, updatedAt = :now",
        ExpressionAttributeValues: {
          ":vs": verificationStatus,
          ":gsi2pk": `PROF_STATUS#${verificationStatus}`,
          ":note": cleanNote,
          ":vat": verificationStatus === "APPROVED" ? now : null,
          ":vby": verificationStatus === "APPROVED" ? adminUser.id : null,
          ":nas":
            verificationStatus === "APPROVED"
              ? "Next Slot Tomorrow"
              : "Pending Verification",
          ":now": now,
        },
      },
    },
    ...(verificationStatus === "APPROVED" && verifyAllCredentials !== false
      ? credentials.map((c) => ({
          Update: {
            TableName: TABLE_NAME,
            Key: { PK: c.PK, SK: c.SK },
            UpdateExpression: "SET #s = :st, updatedAt = :now",
            ExpressionAttributeNames: { "#s": "status" },
            ExpressionAttributeValues: { ":st": "VERIFIED", ":now": now },
          },
        }))
      : verificationStatus === "REJECTED"
      ? credentials.map((c) => ({
          Update: {
            TableName: TABLE_NAME,
            Key: { PK: c.PK, SK: c.SK },
            UpdateExpression: "SET #s = :st, reviewNote = :rn, updatedAt = :now",
            ExpressionAttributeNames: { "#s": "status" },
            ExpressionAttributeValues: {
              ":st": "REJECTED",
              ":rn": cleanNote,
              ":now": now,
            },
          },
        }))
      : []),
    {
      Put: {
        TableName: TABLE_NAME,
        Item: {
          PK: "AUDIT",
          SK: `${now}#${logId}`,
          id: logId,
          actorUserId: adminUser.id,
          actorEmail: adminUser.email || "admin@mindmoneysoul.in",
          action: `PROFESSIONAL_${verificationStatus}`,
          targetType: "PROFESSIONAL_PROFILE",
          targetId: profileId,
          summary: `Changed ${existing.fullName} status from ${existing.verificationStatus} to ${verificationStatus}.`,
          metadata: JSON.stringify({
            previousStatus: existing.verificationStatus,
            newStatus: verificationStatus,
            reviewNote: cleanNote,
          }),
          createdAt: now,
        },
      },
    },
  ]);

  return {
    ok: true as const,
    profile: {
      ...existing,
      verificationStatus,
      adminReviewNote: cleanNote,
      verifiedAt: verificationStatus === "APPROVED" ? now : null,
    },
  };
}

export async function getAdminCustomersList() {
  const customers = await ddbQuery<UserItem>({
    indexName: "GSI2",
    pkValue: "ROLE#CUSTOMER",
    scanIndexForward: false,
  });

  return Promise.all(
    customers.map(async (c) => {
      const [customerProfile, bookings] = await Promise.all([
        ddbGet<CustomerProfileItem>(`USER#${c.id}`, "CUSTOMER_PROFILE"),
        ddbQuery<BookingItem>({
          indexName: "GSI1",
          pkValue: `CUST_BOOKINGS#${c.id}`,
        }),
      ]);

      return {
        id: c.id,
        name: c.name,
        email: c.email,
        phone: c.phone,
        isActive: c.isActive,
        createdAt: c.createdAt,
        customerProfile: customerProfile
          ? {
              preferredLanguage: customerProfile.preferredLanguage,
              city: customerProfile.city,
              onboardingCompleted: customerProfile.onboardingCompleted,
            }
          : null,
        _count: { customerBookings: bookings.length },
      };
    })
  );
}

export async function getAdminAuditLogs() {
  return ddbQuery<AdminAuditLogItem>({
    pkValue: "AUDIT",
    scanIndexForward: false,
    limit: 100,
  });
}

export async function getAdminBookings() {
  const profs = await queryAllProfessionals("ALL");
  const bookingLists = await Promise.all(
    profs.map((p) =>
      ddbQuery<BookingItem>({
        indexName: "GSI2",
        pkValue: `PROF_BOOKINGS#${p.id}`,
      })
    )
  );
  const all = bookingLists.flat();
  all.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return all.slice(0, 100).map((b) => ({
    ...b,
    customer: { name: b.customerName, email: b.customerEmail },
    professional: {
      fullName: b.professionalName,
      designation: b.professionalDesignation,
      city: b.professionalCity,
    },
  }));
}

export async function getAdminPaymentsAndCommission() {
  const [payments, refunds, commissionRules, ledgerEntries] = await Promise.all([
    ddbQuery<PaymentItem>({
      indexName: "GSI2",
      pkValue: "TYPE#PAYMENT",
      scanIndexForward: false,
      limit: 50,
    }),
    ddbQuery<RefundItem>({
      indexName: "GSI1",
      pkValue: "TYPE#REFUND",
      scanIndexForward: false,
      limit: 30,
    }),
    ddbQuery<CommissionRuleItem>({ pkValue: "CONFIG#COMMISSION" }),
    ddbQuery<LedgerEntryItem>({
      indexName: "GSI2",
      pkValue: "TYPE#LEDGER",
      scanIndexForward: false,
      limit: 50,
    }),
  ]);

  return {
    payments: payments.map((p) => ({
      ...p,
      booking: {
        bookingRef: p.bookingRef,
        customer: { name: p.customerName },
        professional: { fullName: p.professionalName },
      },
    })),
    refunds: refunds.map((r) => ({
      ...r,
      booking: { bookingRef: r.bookingRef },
    })),
    commissionRules: commissionRules.map((r) => ({
      ...r,
      professional: r.professionalName ? { fullName: r.professionalName } : null,
    })),
    ledgerEntries: ledgerEntries.map((l) => ({
      ...l,
      professional: { fullName: l.professionalName },
      booking: { bookingRef: l.bookingRef },
    })),
  };
}

export async function updateCommissionRule(params: {
  adminUser: { id: string; email: string | null };
  commissionPercent: number;
  professionalId?: string;
}) {
  const { adminUser, commissionPercent, professionalId } = params;
  const now = nowIso();
  const logId = newId();

  let profName: string | null = null;
  if (professionalId) {
    const prof = await ddbGet<ProfessionalProfileItem>(
      `PROF#${professionalId}`,
      "META"
    );
    profName = prof?.fullName || null;
  }

  const sk = professionalId || "DEFAULT";
  const existing = await ddbGet<CommissionRuleItem>("CONFIG#COMMISSION", sk);

  await ddbTransact([
    ...(professionalId
      ? [
          {
            Update: {
              TableName: TABLE_NAME,
              Key: { PK: `PROF#${professionalId}`, SK: "META" },
              UpdateExpression:
                "SET commissionOverridePercent = :pct, updatedAt = :now",
              ExpressionAttributeValues: {
                ":pct": commissionPercent,
                ":now": now,
              },
            },
          },
        ]
      : []),
    {
      Put: {
        TableName: TABLE_NAME,
        Item: {
          PK: "CONFIG#COMMISSION",
          SK: sk,
          id: existing?.id || newId(),
          name: professionalId
            ? "Practitioner Commission Override"
            : "Standard Platform Fee",
          professionalId: professionalId || null,
          professionalName: profName,
          commissionPercent,
          isDefault: !professionalId,
          isActive: true,
          createdAt: existing?.createdAt || now,
          updatedAt: now,
        },
      },
    },
    {
      Put: {
        TableName: TABLE_NAME,
        Item: {
          PK: "AUDIT",
          SK: `${now}#${logId}`,
          id: logId,
          actorUserId: adminUser.id,
          actorEmail: adminUser.email || "admin@mindmoneysoul.in",
          action: "COMMISSION_RULE_UPDATED",
          targetType: professionalId
            ? "PROFESSIONAL_PROFILE"
            : "COMMISSION_RULE",
          targetId: professionalId || "DEFAULT",
          summary: `Updated commission rate to ${commissionPercent}% (${
            professionalId ? "practitioner override" : "platform default"
          }).`,
          metadata: null,
          createdAt: now,
        },
      },
    },
  ]);
}

export async function getAdminSettlementsData() {
  const [settlements, allLedger] = await Promise.all([
    ddbQuery<SettlementItem>({
      indexName: "GSI1",
      pkValue: "TYPE#SETTLEMENT",
      scanIndexForward: false,
    }),
    ddbQuery<LedgerEntryItem>({
      indexName: "GSI2",
      pkValue: "TYPE#LEDGER",
    }),
  ]);

  const unsettledEntries = allLedger.filter(
    (e) => e.settlementId === null && e.entryType === "SESSION_EARNING"
  );

  const pendingByProfessional = new Map<
    string,
    {
      professionalId: string;
      fullName: string;
      designation: string;
      entryCount: number;
      totalGrossInINR: number;
      totalCommissionInINR: number;
      netPayoutInINR: number;
    }
  >();

  for (const entry of unsettledEntries) {
    const cur = pendingByProfessional.get(entry.professionalId) || {
      professionalId: entry.professionalId,
      fullName: entry.professionalName,
      designation: entry.professionalDesignation,
      entryCount: 0,
      totalGrossInINR: 0,
      totalCommissionInINR: 0,
      netPayoutInINR: 0,
    };
    cur.entryCount += 1;
    cur.totalGrossInINR += entry.grossAmountInINR;
    cur.totalCommissionInINR += entry.platformShareInINR;
    cur.netPayoutInINR += entry.professionalShareInINR;
    pendingByProfessional.set(entry.professionalId, cur);
  }

  return {
    settlements: settlements.map((s) => ({
      ...s,
      professional: { fullName: s.professionalName },
      _count: { ledgerEntries: s.entryCount },
    })),
    pendingQueues: Array.from(pendingByProfessional.values()),
  };
}

export async function createSettlementForProfessional(params: {
  adminUser: { id: string; email: string | null };
  professionalId: string;
  referenceNumber?: string;
  periodLabel?: string;
}) {
  const { adminUser, professionalId, referenceNumber, periodLabel } = params;

  const unsettledAll = await ddbQuery<LedgerEntryItem>({
    indexName: "GSI1",
    pkValue: `UNSETTLED#${professionalId}`,
  });
  const unsettled = unsettledAll.filter((e) => e.entryType === "SESSION_EARNING");

  if (unsettled.length === 0) {
    return {
      ok: false as const,
      error: "No unsettled earnings found for this practitioner.",
    };
  }

  const totalGrossInINR = unsettled.reduce((a, b) => a + b.grossAmountInINR, 0);
  const totalCommissionInINR = unsettled.reduce(
    (a, b) => a + b.platformShareInINR,
    0
  );
  const netPayoutInINR = unsettled.reduce(
    (a, b) => a + b.professionalShareInINR,
    0
  );

  const settlementId = newId();
  const now = nowIso();
  const logId = newId();
  const settlement: SettlementItem = {
    PK: `PROF#${professionalId}`,
    SK: `SETTLEMENT#${now}#${settlementId}`,
    GSI1PK: "TYPE#SETTLEMENT",
    GSI1SK: `${now}#${settlementId}`,
    id: settlementId,
    professionalId,
    professionalName: unsettled[0].professionalName,
    periodLabel: periodLabel?.trim() || "Current Payout Cycle",
    totalGrossInINR,
    totalCommissionInINR,
    netPayoutInINR,
    status: "PROCESSED",
    referenceNumber: referenceNumber?.trim() || `UTR-${Date.now()}`,
    entryCount: unsettled.length,
    paidAt: now,
    createdAt: now,
  };

  await ddbTransact([
    {
      Put: {
        TableName: TABLE_NAME,
        Item: settlement as unknown as Record<string, unknown>,
      },
    },
    ...unsettled.map((u) => ({
      Update: {
        TableName: TABLE_NAME,
        Key: { PK: u.PK, SK: u.SK },
        UpdateExpression: "SET settlementId = :sid, GSI1PK = :gsi1",
        ExpressionAttributeValues: {
          ":sid": settlementId,
          ":gsi1": `SETTLED#${settlementId}`,
        },
      },
    })),
    {
      Put: {
        TableName: TABLE_NAME,
        Item: {
          PK: "AUDIT",
          SK: `${now}#${logId}`,
          id: logId,
          actorUserId: adminUser.id,
          actorEmail: adminUser.email || "admin@mindmoneysoul.in",
          action: "SETTLEMENT_COMPLETED",
          targetType: "SETTLEMENT",
          targetId: settlementId,
          summary: `Settled ₹${netPayoutInINR} across ${unsettled.length} session(s).`,
          metadata: null,
          createdAt: now,
        },
      },
    },
  ]);

  return { ok: true as const, settlement };
}

export async function getAdminComplaints() {
  const items = await ddbQuery<ComplaintItem>({
    indexName: "GSI2",
    pkValue: "TYPE#COMPLAINT",
    scanIndexForward: false,
  });

  return items.map((c) => ({
    ...c,
    reporter: { name: c.reporterName, email: c.reporterEmail },
    booking: c.bookingRef ? { bookingRef: c.bookingRef } : null,
  }));
}

export async function resolveAdminComplaint(params: {
  adminUser: { id: string; email: string | null };
  complaintId: string;
  status: "IN_REVIEW" | "RESOLVED";
  resolutionNote: string;
}) {
  const { adminUser, complaintId, status, resolutionNote } = params;
  const existing = await ddbGet<ComplaintItem>(
    `COMPLAINT#${complaintId}`,
    "META"
  );
  if (!existing) throw new Error("Complaint not found");

  const now = nowIso();
  const logId = newId();

  await ddbTransact([
    {
      Update: {
        TableName: TABLE_NAME,
        Key: { PK: existing.PK, SK: existing.SK },
        UpdateExpression:
          "SET #s = :status, resolutionNote = :note, resolvedByAdminId = :aid, updatedAt = :now",
        ExpressionAttributeNames: { "#s": "status" },
        ExpressionAttributeValues: {
          ":status": status,
          ":note": resolutionNote.trim(),
          ":aid": adminUser.id,
          ":now": now,
        },
      },
    },
    {
      Put: {
        TableName: TABLE_NAME,
        Item: {
          PK: "AUDIT",
          SK: `${now}#${logId}`,
          id: logId,
          actorUserId: adminUser.id,
          actorEmail: adminUser.email || "admin@mindmoneysoul.in",
          action: `COMPLAINT_${status}`,
          targetType: "COMPLAINT",
          targetId: complaintId,
          summary: `Updated ticket "${existing.subject}" to ${status}.`,
          metadata: null,
          createdAt: now,
        },
      },
    },
  ]);

  return {
    ...existing,
    status,
    resolutionNote: resolutionNote.trim(),
    updatedAt: now,
  };
}
