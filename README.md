# MindMoneySoul — Online Psychology & Counselling Services Platform

MindMoneySoul connects individuals seeking emotional and psychological support with verified psychologists, clinical psychologists, and certified counsellors across India.

The design evokes a calm, grounded, private, and trustworthy sanctuary inspired by organic curved containers, pale sage, warm ivory, deep forest slate, and restrained terracotta accents.

---

## Current Status: Phase 0 — Project Foundation & Design System

### Deliverables in Phase 0:
- **Repository Architecture**: Strict TypeScript configuration, Next.js 16 App Router, React 19, and Tailwind CSS v4.
- **Design Token System**: Custom colors (`warm-ivory`, `deep-forest`, `sage`, `pale-sage`, `soft-sage`, `terracotta`), typography (`DM Serif Display` + `Plus Jakarta Sans`), organic rounded radii (`rounded-3xl`, `rounded-[2.75rem]`), and calm shadows.
- **Organic Visual Framing**: UI structure inspired by modern calm mental health aesthetics with floating statistic badges and pill action buttons.
- **Reusable Component Library**:
  - `Button`: Primary, secondary, outline, ghost, terracotta, and pill-action with avatar thumbnail and loading states.
  - `Input` & `Select`: Form controls with accessible focus rings, icons, helper text, and error states.
  - `Badge`: Data-backed verification badges (RCI Licensed, Verified Professional) and consultation mode badges.
  - `Card`: Standard Card, Organic Framing Container, and Floating Trust Statistic Badges.
  - `Modal`: Accessible dialog with backdrop blur, keyboard ESC handling, and focus lock.
  - `Toast`: Reassuring non-intrusive floating notifications.
  - `Skeleton`: Smooth placeholder pulse components.
  - `EmptyState`: Reassuring empty result states.
  - `EmergencyBanner` & `Footer`: Visible non-emergency platform disclaimer with India's Tele-MANAS (14416) and KIRAN (1800-599-0019) crisis lines.
- **Documentation**:
  - `docs/ARCHITECTURE.md`
  - `docs/ROUTE_MAP.md`
  - `.env.example`
- **Data Isolation**:
  - `@/data/mock/`: Structured mock data layer with realistic Indian qualifications and explicit mock labels.

---

## Development Scripts

```bash
# Start local development server
npm run dev

# Run TypeScript strict type-checking
npm run typecheck

# Run ESLint validation
npm run lint

# Build production bundle
npm run build
```

---

## Emergency Helpline Reference (India)
MindMoneySoul is an intermediary discovery and booking platform, not an acute emergency crisis response center.
- **Tele-MANAS**: `14416` (24x7 National Toll-Free Mental Health Helpline)
- **KIRAN**: `1800-599-0019` (Govt. of India 24x7 Helpline)
