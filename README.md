# MindMoneySoul — Online Psychology & Counselling Platform

MindMoneySoul connects individuals across India seeking emotional and psychological support with verified clinical psychologists, counselling psychologists, and certified mental health professionals.

---

## Repository Structure (Separated for Clean Deployment)

```text
MindMoneySoul/
├── Frontend/       # Public Website, Customer OTP Auth & Onboarding, Psychologist Portal & Live Directory
├── AdminPanel/     # Standalone Admin Verification & Compliance Portal (Separate shareable link & Vercel project)
├── Backend/        # Reserved workspace & architecture docs for standalone API extraction (Phase 7+)
└── docs/           # System Architecture, Data Model ER Diagram & Route Map
```

---

## Deploying Separately on Vercel

You can deploy `Frontend` and `AdminPanel` as **two separate Vercel projects** from this single GitHub repository:

### 1. Frontend Web App (Public + Client + Psychologist)
- **Vercel Root Directory:** `Frontend`
- **Framework Preset:** Next.js
- **Build Command:** `npm run build` (runs `prisma generate && next build`)
- **Environment Variables:**
  - `DATABASE_URL`: Shared PostgreSQL connection string (e.g. Neon / Supabase / Vercel Postgres)
  - `AUTH_SECRET`: 32-byte random hex string
  - `NEXT_PUBLIC_APP_URL`: Your Frontend URL (e.g. `https://mindmoneysoul.vercel.app`)
  - `OTP_DELIVERY_MODE`: `provider` in production

### 2. Standalone Admin Panel (Separate Shareable Link)
- **Vercel Root Directory:** `AdminPanel`
- **Framework Preset:** Next.js
- **Build Command:** `npm run build` (runs `prisma generate && next build`)
- **Environment Variables:**
  - `DATABASE_URL`: **Exact same** PostgreSQL connection string as Frontend
  - `AUTH_SECRET`: Same or dedicated 32-byte random hex string
  - `NEXT_PUBLIC_WEB_URL`: Your Frontend URL (e.g. `https://mindmoneysoul.vercel.app`)

> **Important Note for Production Database:** Local development uses SQLite (`Frontend/prisma/dev.db`) for zero-config instant execution. Before deploying serverless functions to Vercel, switch `provider = "postgresql"` in `Frontend/prisma/schema.prisma` and `AdminPanel/prisma/schema.prisma`, point `DATABASE_URL` to a hosted PostgreSQL database, and run `npx prisma db push` + `npm run db:seed`.

---

## Running Locally (Both Apps Together)

### Terminal 1 — Frontend (`http://localhost:3000`)
```bash
cd Frontend
npm install
npx prisma db push
npm run db:seed
npm run dev      # or `npm run build && npm run start` for instant zero-compile navigation
```

### Terminal 2 — Standalone Admin Panel (`http://localhost:3001`)
```bash
cd AdminPanel
npm install
npm run dev      # runs on http://localhost:3001 (shareable link: http://localhost:3001/login)
```

---

## Emergency Helpline Reference (India)
MindMoneySoul is an intermediary discovery and appointment platform, **not** an emergency response service.
- **Tele-MANAS:** `14416` (24/7 Toll-Free National Mental Health Helpline)
- **KIRAN:** `1800-599-0019`
