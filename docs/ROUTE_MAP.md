# MindMoneySoul — Comprehensive Route Map & Access Plan

This document outlines the URL routing structure and authorization levels across the application lifecycle.

## 1. Public Routes (Phase 1)
| Route | Purpose | Access |
|---|---|---|
| `/` | Landing page (Hero, Services, How It Works, Verified Experts, FAQs) | Public |
| `/about` | Mission, editorial standards, clinical advisory principles | Public |
| `/find-a-therapist` | Searchable directory with multi-facet filters | Public |
| `/clinical-psychologists` | Specialized landing page for RCI-licensed clinical psychology | Public |
| `/counselling-on-call` | Immediate / scheduled telephone & audio counselling | Public |
| `/doorstep-consultation` | In-home consultation information (selected cities) | Public |
| `/in-office-consultation` | Clinic / private practice visits | Public |
| `/concerns` | Mental wellness concern taxonomy directory | Public |
| `/concerns/[slug]` | Deep-dive guide on specific concerns (e.g. anxiety, grief) | Public |
| `/therapists/[slug]` | Public profile, verified credentials, fee schedule, reviews | Public |
| `/blog` | Psychoeducation and wellness articles | Public |
| `/blog/[slug]` | Individual article reader | Public |
| `/faq` | Frequently asked questions | Public |
| `/contact` | Support, inquiries, professional partnership queries | Public |
| `/privacy` | Privacy policy & data governance standards | Public |
| `/terms` | Terms of service and platform intermediary agreement | Public |
| `/safety` | Crisis hotlines (Tele-MANAS 14416), non-emergency guidelines | Public |

---

## 2. Customer Portal Routes (Phase 2 & Phase 4)
| Route | Purpose | Access |
|---|---|---|
| `/auth/sign-in` | OTP / credential login for clients | Guest |
| `/auth/sign-up` | Customer registration with consent capture | Guest |
| `/auth/verify` | OTP confirmation screen | Guest |
| `/onboarding` | Preference questionnaire (mode, language, concern category) | Customer |
| `/dashboard` | Customer overview (upcoming sessions, wellness shortcuts) | Customer |
| `/dashboard/appointments` | Appointment history and active bookings | Customer |
| `/dashboard/appointments/[id]` | Booking details, meeting access, rescheduling, cancellation | Customer |
| `/dashboard/profile` | Personal details and safety contact | Customer |
| `/dashboard/preferences` | Filtering preferences and communication style | Customer |
| `/dashboard/payments` | Invoices, payment history, refund status | Customer |
| `/book/[therapistSlug]` | 7-step booking journey (mode, slot, intake, checkout) | Customer |

---

## 3. Professional Portal Routes (Phase 5)
| Route | Purpose | Access |
|---|---|---|
| `/professional/register` | Professional onboarding application | Guest / Professional |
| `/professional/login` | Secure login for verified professionals | Guest |
| `/professional/application-status` | Real-time verification queue tracker | Professional |
| `/professional/dashboard` | Daily schedule, upcoming sessions, client requests | Professional |
| `/professional/appointments` | Appointment management & consultation links | Professional |
| `/professional/availability` | Weekly schedule, blockouts, slot durations, modes | Professional |
| `/professional/services` | Fee setting, service modes (online/office/doorstep) | Professional |
| `/professional/credentials` | RCI documentation, degrees, licenses upload | Professional |
| `/professional/profile` | Public biography, approach, spoken languages, photos | Professional |
| `/professional/earnings` | Monthly ledger, settlement history, platform fees | Professional |
| `/professional/settings` | Notification channels, timezone, account security | Professional |

---

## 4. Admin Portal Routes (Phase 6)
| Route | Purpose | Access |
|---|---|---|
| `/admin/login` | MFA-protected administrative login | Guest / Admin |
| `/admin/dashboard` | Marketplace health metrics, active sessions, volume | Admin / Super Admin |
| `/admin/verification-queue` | Document review & credential vetting for practitioners | Admin / Super Admin |
| `/admin/professionals` | Professional directory, status modifications, audits | Admin / Super Admin |
| `/admin/customers` | Account oversight, support tickets, consent logs | Admin / Super Admin |
| `/admin/bookings` | System-wide booking ledger and dispute overrides | Admin / Super Admin |
| `/admin/finance` | Settlement processing, Razorpay reconciliation | Super Admin |
| `/admin/complaints` | Moderation, grievance redressal, dispute resolution | Admin / Super Admin |
| `/admin/content` | Articles, FAQ management, banner controls | Admin |
| `/admin/audit-logs` | Tamper-evident log of all administrative actions | Super Admin |

---

## 5. Design System Showcase (Phase 0)
| Route | Purpose | Access |
|---|---|---|
| `/` | Live interactive showcase of MindMoneySoul design tokens, buttons, inputs, cards, badges, modal, toast, skeleton, empty states, and layout primitives matching the visual aesthetic. | Public |
