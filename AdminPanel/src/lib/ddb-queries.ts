import "server-only";
import { ddbGet, ddbQuery } from "@/lib/db";
import type {
  UserItem,
  ProfessionalProfileItem,
  ServiceOfferingItem,
  CredentialItem,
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

export async function getProfessionalBundle(profId: string) {
  const items = await ddbQuery<Record<string, unknown>>({
    pkValue: `PROF#${profId}`,
  });

  let profile: ProfessionalProfileItem | null = null;
  const services: ServiceOfferingItem[] = [];
  const credentials: CredentialItem[] = [];

  for (const item of items) {
    const sk = String(item.SK || "");
    if (sk === "META") profile = item as unknown as ProfessionalProfileItem;
    else if (sk.startsWith("SERVICE#")) services.push(item as unknown as ServiceOfferingItem);
    else if (sk.startsWith("CRED#")) credentials.push(item as unknown as CredentialItem);
  }

  services.sort((a, b) => a.feeInINR - b.feeInINR);
  credentials.sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  return { profile, services, credentials };
}

export async function getCredentialById(credentialId: string): Promise<CredentialItem | null> {
  const hits = await ddbQuery<CredentialItem>({
    indexName: "GSI1",
    pkValue: `CRED#${credentialId}`,
    limit: 1,
  });
  if (hits[0]) return hits[0];
  return null;
}

export async function getUserById(userId: string): Promise<UserItem | null> {
  return ddbGet<UserItem>(`USER#${userId}`, "META");
}
