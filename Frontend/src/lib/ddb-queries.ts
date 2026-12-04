import "server-only";
import { ddbGet, ddbQuery } from "@/lib/db";
import type {
  UserItem,
  PhoneRefItem,
  ProfRefItem,
  CustomerProfileItem,
  ProfessionalProfileItem,
  ServiceOfferingItem,
  CredentialItem,
  AvailabilityRuleItem,
  AvailabilityOverrideItem,
  LedgerEntryItem,
  SettlementItem,
  BookingItem,
  PaymentItem,
  RefundItem,
} from "@/lib/db-types";

export async function findUserByEmail(email: string): Promise<UserItem | null> {
  const normalized = email.trim().toLowerCase();
  const hits = await ddbQuery<UserItem>({
    indexName: "GSI1",
    pkValue: `EMAIL#${normalized}`,
    limit: 1,
  });
  return hits[0] ?? null;
}

export async function findUserByPhone(phone: string): Promise<UserItem | null> {
  const ref = await ddbGet<PhoneRefItem>(`PHONE#${phone}`, "USER_REF");
  if (!ref) return null;
  return ddbGet<UserItem>(`USER#${ref.userId}`, "META");
}

export async function findUserByContact(
  channel: "EMAIL" | "PHONE",
  identifier: string
): Promise<UserItem | null> {
  return channel === "EMAIL"
    ? findUserByEmail(identifier)
    : findUserByPhone(identifier);
}

export async function getCustomerProfileByUserId(
  userId: string
): Promise<CustomerProfileItem | null> {
  return ddbGet<CustomerProfileItem>(`USER#${userId}`, "CUSTOMER_PROFILE");
}

export async function getProfessionalProfileByUserId(
  userId: string
): Promise<ProfessionalProfileItem | null> {
  const ref = await ddbGet<ProfRefItem>(`USER#${userId}`, "PROF_REF");
  if (!ref) return null;
  return ddbGet<ProfessionalProfileItem>(`PROF#${ref.professionalId}`, "META");
}

export async function getProfessionalBundle(profId: string) {
  const items = await ddbQuery<Record<string, unknown>>({
    pkValue: `PROF#${profId}`,
  });

  let profile: ProfessionalProfileItem | null = null;
  const services: ServiceOfferingItem[] = [];
  const credentials: CredentialItem[] = [];
  const availabilityRules: AvailabilityRuleItem[] = [];
  const availabilityOverrides: AvailabilityOverrideItem[] = [];
  const ledgerEntries: LedgerEntryItem[] = [];
  const settlements: SettlementItem[] = [];

  for (const item of items) {
    const sk = String(item.SK || "");
    if (sk === "META") profile = item as unknown as ProfessionalProfileItem;
    else if (sk.startsWith("SERVICE#")) services.push(item as unknown as ServiceOfferingItem);
    else if (sk.startsWith("CRED#")) credentials.push(item as unknown as CredentialItem);
    else if (sk.startsWith("RULE#")) availabilityRules.push(item as unknown as AvailabilityRuleItem);
    else if (sk.startsWith("OVERRIDE#")) {
      availabilityOverrides.push(item as unknown as AvailabilityOverrideItem);
    } else if (sk.startsWith("LEDGER#")) {
      ledgerEntries.push(item as unknown as LedgerEntryItem);
    } else if (sk.startsWith("SETTLEMENT#")) {
      settlements.push(item as unknown as SettlementItem);
    }
  }

  services.sort((a, b) => a.feeInINR - b.feeInINR);
  ledgerEntries.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  settlements.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  credentials.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return {
    profile,
    services,
    credentials,
    availabilityRules,
    availabilityOverrides,
    ledgerEntries,
    settlements,
  };
}

export async function getBookingBundle(bookingId: string) {
  const items = await ddbQuery<Record<string, unknown>>({
    pkValue: `BOOKING#${bookingId}`,
  });

  let booking: BookingItem | null = null;
  let payment: PaymentItem | null = null;
  const refunds: RefundItem[] = [];

  for (const item of items) {
    const sk = String(item.SK || "");
    if (sk === "META") booking = item as unknown as BookingItem;
    else if (sk === "PAYMENT") payment = item as unknown as PaymentItem;
    else if (sk.startsWith("REFUND#")) refunds.push(item as unknown as RefundItem);
  }

  refunds.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return { booking, payment, refunds };
}
