# MindMoneySoul — Data Architecture & AWS Storage Guide

MindMoneySoul uses **Amazon DynamoDB** (single-table design with `GSI1` and `GSI2`) for structured application data and **Amazon S3** for private practitioner credential uploads and public media assets.

## Live Persistence & Service Layers
- **DynamoDB Client & Types:**
  - `Frontend/src/lib/db.ts`, `Frontend/src/lib/db-types.ts`, `Frontend/src/lib/ddb-queries.ts`
  - `AdminPanel/src/lib/db.ts`, `AdminPanel/src/lib/db-types.ts`, `AdminPanel/src/lib/ddb-queries.ts`
- **Amazon S3 Private Credential & Media Storage:**
  - `Frontend/src/lib/storage.ts` & `AdminPanel/src/lib/storage.ts`
- **Domain Services & API Route Handlers:**
  - `Frontend/src/services/*` (`auth-service.ts`, `booking-service.ts`, `customer-service.ts`, `matching-service.ts`, `professional-service.ts`)
  - `AdminPanel/src/services/admin-service.ts`
  - `Frontend/src/app/api/*` and `AdminPanel/src/app/api/*`

## One-Time AWS DynamoDB + S3 Setup & Seed
From `D:\MindMoneySoul\Frontend` (after setting `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `DYNAMODB_TABLE_NAME`, and `AWS_S3_BUCKET` in `.env`):

```powershell
npm run db:setup
npm run db:seed
```
