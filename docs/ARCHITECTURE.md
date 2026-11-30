# MindMoneySoul — System Architecture & Design Philosophy

## 1. Vision & Core Principles
**MindMoneySoul** is a premium, empathetic, and trustworthy mental health services marketplace connecting individuals in India with verified clinical psychologists, counselling psychologists, and certified mental health professionals.

### Foundational Principles
1. **Safety & Calmness First**: The visual language uses soft organic framing, pale sage, deep forest slate, and warm ivory to evoke a tranquil sanctuary rather than a cold clinical portal.
2. **Strict Intermediary Role & Non-Emergency Disclaimer**: MindMoneySoul is an intermediary discovery and booking platform, **not** an emergency medical service. Tele-MANAS (14416) and Kiran (1800-599-0019) emergency resources are always visible and accessible.
3. **No Automated Clinical Diagnosis**: The platform and future AI matching layers do not diagnose conditions, predict clinical outcomes, or guarantee treatment success.
4. **Mandatory Credential Verification**: A professional's profile is never bookable publicly until their identity, degree, and professional registration (e.g. Rehabilitation Council of India — RCI for Clinical Psychologists) are physically or documentarily verified by Platform Administrators.
5. **Privacy by Design**: Sensitive user concern details are never displayed on shared screens or dashboard summaries without explicit action.

---

## 2. Layered Architecture

```
+-------------------------------------------------------------+
|                      Presentation Layer                      |
|   Next.js 16 App Router (React 19, Server & Client Comps)   |
|   Tailwind CSS v4 + Design Tokens + Reusable UI Primitives  |
+-------------------------------------------------------------+
                              |
+-------------------------------------------------------------+
|                       Domain Services                       |
|   - Discovery & Directory Service                           |
|   - Booking & Slot Management Service                       |
|   - Professional Credential & Verification Service          |
|   - Communication & Notification Service                    |
|   - Deterministic Preference Matcher (Phase 9)              |
+-------------------------------------------------------------+
                              |
+-------------------------------------------------------------+
|                      Data Access Layer                      |
|   Prisma ORM (Schema-first, type-safe queries)              |
|   Data segregation: Mock Data Layer vs Production Models     |
+-------------------------------------------------------------+
                              |
+-------------------------------------------------------------+
|                     Infrastructure / DB                     |
|   PostgreSQL (Multi-tenant, role-isolated, encrypted)       |
|   Private S3/Object Storage (Signed URLs for credentials)    |
|   Payment Gateway (Razorpay India - Server Webhooks)        |
+-------------------------------------------------------------+
```

---

## 3. Mock Data Isolation Convention
During frontend and UI prototyping (Phases 0–6), mock data is isolated under `@/data/mock/`.
- Every mock entity includes `isMock: true` and an explicit notice: `"SAMPLE DATA FOR INTERACTION PREVIEW ONLY"`.
- Mock entities use realistic qualifications (e.g., M.Phil in Clinical Psychology, RCI Registration) and authentic Indian regional languages (Hindi, English, Bengali, Marathi, Tamil, Kannada, Telugu, etc.).
- No real individual's personal details or fake reviews are stored or portrayed as genuine endorsements.

---

## 4. Role-Based Access Control (RBAC)
The platform distinguishes four key personas:
1. **Public / Guest**: Explores services, directory, educational resources, and FAQs.
2. **Customer / Client**: Manages bookings, sessions, preferences, and private account details.
3. **Professional (Psychologist/Counsellor)**: Manages services, credential submissions, calendar availability, and client appointments.
4. **Platform Administrator**: Verifies professional credentials, manages disputes, tracks platform metrics, and manages taxonomy.
