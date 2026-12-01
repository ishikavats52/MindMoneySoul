# MindMoneySoul — Data Model & Migration Plan

## 1. Entity Relationship Diagram

```mermaid
erDiagram
  User ||--o| CustomerProfile : has
  User ||--o| ProfessionalProfile : has
  User ||--o{ ConsentRecord : accepts
  User ||--o{ Booking : books
  User ||--o{ AdminAuditLog : records

  ProfessionalProfile ||--o{ ServiceOffering : offers
  ProfessionalProfile ||--o{ Credential : submits
  ProfessionalProfile ||--o{ AvailabilityRule : configures
  ProfessionalProfile ||--o{ Booking : receives
```

## 2. Security & Privacy Design
1. **Plaintext OTP Prohibition:** `OtpChallenge` stores `codeHash` (HMAC-SHA256 keyed by `AUTH_SECRET`) with `expiresAt` and `maxAttempts = 5`.
2. **Password Hashing:** `User.passwordHash` uses Node `crypto.scryptSync` with a random 16-byte per-user salt (`salt:hash`) and constant-time `timingSafeEqual` verification.
3. **Private Credential Storage:** Uploaded credential files (`DEGREE`, `RCI_CERTIFICATE`, `IDENTITY_PROOF`, `CLINIC_PROOF`) are written outside `public/` under `storage/credentials/` and served strictly via `/api/credentials/[id]`, which validates either `ADMIN`/`SUPER_ADMIN` role or owning `PROFESSIONAL` identity.
4. **Public Directory Gate:** Public directory queries strictly filter `verificationStatus = "APPROVED"` and `user.isActive = true`. Private home addresses (`privateHomeAddress`) and customer private concern notes (`concernSummaryPrivate`) are never returned in public or shared-screen endpoints.
5. **Audit Trail:** All administrative status transitions (`APPROVED`, `NEEDS_MORE_INFO`, `REJECTED`, `SUSPENDED`, credential verification) write immutable rows to `AdminAuditLog`.

## 3. Migration Plan
- **Local Development:** SQLite (`file:./dev.db`) pushed via `npx prisma db push` and seeded via `npx tsx` / `node` seed script (`prisma/seed.mjs`).
- **Production PostgreSQL Transition:** Update `datasource db { provider = "postgresql" }` in `prisma/schema.prisma`, point `DATABASE_URL` to PostgreSQL, and run `npx prisma migrate deploy`.
