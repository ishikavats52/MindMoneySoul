# MindMoneySoul — Dedicated Backend Workspace (Phase 7+ Extraction Target)

This directory is reserved for the standalone Node.js API / background worker extraction defined in the MindMoneySoul Blueprint:

> *"Backend/API: Next.js server actions/route handlers initially, with a clearly separated service layer. If the app grows, services should be extractable to a dedicated Node.js API."*

## Current Backend Implementation
Right now, the active service layer and API route handlers live cleanly inside:
- **Database Schema & Seed:** `Frontend/prisma/schema.prisma` & `Frontend/prisma/seed.mjs` (mirrored in `AdminPanel/prisma/schema.prisma`)
- **Domain Services:** `Frontend/src/services/` (`auth-service.ts`, `customer-service.ts`, `professional-service.ts`) and `AdminPanel/src/services/admin-service.ts`
- **API Route Handlers:** `Frontend/src/app/api/*` and `AdminPanel/src/app/api/*`

## Future Dedicated Backend Services (Phase 8–9)
When extracting into a standalone API service in this `Backend/` directory:
1. Move `Frontend/src/services/*` and `Frontend/prisma/schema.prisma` into `Backend/`.
2. Host Razorpay signed webhook handlers, background notification retries, and the Phase 9 deterministic + AI preference-matching module here.
