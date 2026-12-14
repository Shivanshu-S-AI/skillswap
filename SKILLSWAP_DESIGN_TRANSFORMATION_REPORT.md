# SkillSwap — Complete Product, Design & Architecture Transformation Audit

**Document Status:** Phase 0 Audit & Transformation Strategy (Planning Only — Zero Application Files Modified)
**Audited Repository:** `/Users/shiv/SkillSwap`
**Audited Live Deployment:** `https://skillswap.alphatrendz99.workers.dev` (Cloudflare Workers + D1 `skillswap-db`)
**Audit Date:** 2026-12-14

> **Important Labelling Convention:** Throughout this report, **Existing Implementation** facts cite verified files, routes, tables, and measurements from the current codebase. All proposed tokens, colours, surfaces, visual assets, IA updates, and component structures are explicitly labelled as **Recommendations** and have not been implemented.

---

## 1. Executive Summary

SkillSwap is a functionally complete, production-deployed peer-to-peer campus skill exchange platform built on React 19, TypeScript, Vite 7, Hono 4, Cloudflare Workers Static Assets, and Cloudflare D1. Its backend engineering is unusually rigorous: it enforces isolated per-visitor demo workspaces via an `HttpOnly` cookie (`skillswap_ws`), executes all financial and slot mutations through atomic D1 `DB.batch(...)` transactions backed by partial unique indexes, and passes an 11-suite automated Vitest + Wrangler D1 test suite covering 18 business rules and 5-way concurrency races.

Its current visual identity — **Time Exchange × Campus Dispatch** (warm ivory paper, archival serif headings, perforated railway tickets, ink rules) — is cohesive and disciplined, but it projects a formal financial-document tone rather than a warm, inviting peer-learning community. Transforming SkillSwap to a **Sculpted Campus Studio Claymorphism** visual language — anchored by tactile matte clay surfaces and selective isometric miniature skill environments — will make skill discovery feel tangible and approachable **if and only if** the redesign preserves SkillSwap's transactional clarity, WCAG AA contrast, concise ASD-STE100 copy discipline, and backend invariants.

### Key Audit Findings (Summary)
1. **Strong Backend, Zero Breaking Changes Required:** Every proposed UX, IA, and Claymorphism transformation can run on the existing 19 Hono API routes and 8 D1 tables with **zero required schema or API contract changes**.
2. **Real UX & IA Friction Identified:** Member selection is split across `/select-member` and a drawer; first-time visitors entering `/app/marketplace` are silently signed in as Ananya Rao without onboarding context; `WalletBalance` omits `totalRefunded` even though `/api/wallet` already returns it (making `Granted - Spent` appear inconsistent with `Balance` after a refund); `MentorDeskPage`'s `Offer Management` tab is a dead-end read-only table; and on mobile `OfferDetailPage`, the booking panel sits below the reviews fold.
3. **Technical Debt to Clean During Transformation:** `src/shared/schemas.ts` pulls the entire Zod v4 runtime into the monolithic `547 KiB` client JS bundle solely to share 4 string/number arrays; 44+ inline `style={{ ... }}` attributes leak layout/colour rules into TSX components; Drizzle ORM (`drizzle-orm`) is installed and modeled in `src/worker/db/schema.ts` but unused by any service; `Dialog`, `Drawer`, and `Tabs` need focus trapping and roving-tabindex keyboard upgrades; and `body::before`'s fixed full-viewport SVG turbulence noise layer should be retired before adding Claymorphism elevation shadows.
4. **Governance Prerequisite:** `AGENTS.md` currently mandates *"Preserve the Time Exchange × Campus Dispatch visual direction."* Approving this report requires an explicit owner decision to amend Section B of `AGENTS.md` before Phase 1 of implementation starts.

---

## 2. Existing Product and Feature Inventory

Total audited source footprint: **82 tracked application/migration/test files (~12,083 lines)** across `src/`, `migrations/`, `db/`, and `tests/`.

| Feature / Module | Primary Files | Users | Backend API & D1 Tables | Status | Current UX Assessment |
|---|---|---|---|---|---|
| **Public Landing Page (`/`)** | `src/client/pages/LandingPage.tsx`, `src/client/lib/config.ts` | Prospective visitors, evaluators | `GET /api/offers?featured=true` (`offers`, `members`, `slots`, `ratings`) | **Complete** (minor issue: hero metrics `10 CR / 14 / 6` are hardcoded JSX rather than live counts) | High editorial craft; roll number clearly exposed via `VITE_STUDENT_ROLL_NUMBER`; dual CTAs split onboarding intent |
| **Isolated Demo Workspaces & Member Switcher** | `src/client/pages/MemberSelectionPage.tsx`, `src/client/components/navigation/MemberSwitcher.tsx`, `src/client/context/MemberContext.tsx` | All visitors (no auth) | `GET /api/workspace`, `POST /api/workspace/member`, `POST /api/workspace/reset` (`workspaces`, all tables via `workspace_id`) | **Complete** | Reliable `HttpOnly` cookie isolation + 2-click reset; duplicated across `/select-member` and header drawer |
| **Skill Marketplace (`/app/marketplace`)** | `src/client/pages/MarketplacePage.tsx`, `src/client/components/marketplace/*` (9 files) | Learners, browsers | `GET /api/offers`, `GET /api/offers/recommended` (`offers`, `members`, `slots`, `ratings`, `bookings`) | **Complete** | Combined search, category, level, sort, editorial/ledger toggle, and recommendations work smoothly; category chips are text-only |
| **Offer Detail & Slot Booking (`/app/offers/:offerId`)** | `src/client/pages/OfferDetailPage.tsx`, `src/client/components/offer-detail/*` (4 files) | Learners, mentors inspecting own offers | `GET /api/offers/:id`, `POST /api/bookings` (`offers`, `members`, `slots`, `slot_reservations`, `bookings`, `wallet_entries`, `ratings`) | **Complete** | Clear slot selection, stamped confirmation ticket, explicit 409 error alerts; on mobile (`<= 960px`) schedule drops beneath reviews |
| **Credit Wallet & Ledger (`/app/wallet`)** | `src/client/pages/WalletPage.tsx`, `src/client/components/wallet/*` (3 files) | Learners & mentors | `GET /api/wallet`, `GET /api/wallet/export.csv` (`wallet_entries`, `bookings`, `offers`) | **Complete** (UX gap: `totalRefunded` omitted from summary cards) | Accurate `SUM(amount_credits)` accounting, linked booking codes, working CSV download; refund arithmetic looks confusing when `Refunded` is hidden |
| **My Sessions (`/app/sessions`)** | `src/client/pages/SessionsPage.tsx`, `src/client/components/sessions/*` (5 files) | Learners | `GET /api/sessions`, `POST /api/bookings/:id/cancel`, `POST /api/bookings/:id/rating` (`bookings`, `slots`, `slot_reservations`, `wallet_entries`, `ratings`) | **Complete** | Clean `Booked / Completed / Cancelled` tabs, refund preview modal, inline 1–5 star rating, 7-day calendar strip |
| **Mentor Desk (`/app/mentor`)** | `src/client/pages/MentorDeskPage.tsx`, `src/client/components/mentor/*` (3 files) | Mentors | `GET /api/mentor`, `POST /api/offers`, `POST /api/bookings/:id/complete` (`offers`, `slots`, `bookings`, `wallet_entries`, `ratings`) | **Mostly Complete** (`Offer Management` tab is read-only; no edit/pause/add-slot APIs exist) | Offer creation + slot builder and incoming completion work reliably; `Offer Management` tab adds navigation noise without actions |
| **Health & Observability** | `src/worker/routes/health.routes.ts`, `src/worker/index.ts`, `wrangler.jsonc` | Operators, tests | `GET /api/health` (`SELECT 1`) | **Complete** | Structured JSON request/error logs + Workers Logs & Traces enabled |

### Core End-to-End User Journeys (Horizontal Mapping)

| Journey | Step 1 | Step 2 | Step 3 | Step 4 | Step 5 | Current Friction Points |
|---|---|---|---|---|---|---|
| **First-Time Discovery & Booking** | Land on `/` → click `Explore Skills` | Arrive at `/app/marketplace` (auto-assigned Ananya Rao, 10 CR) | Search/filter offers → open `/app/offers/:id` | Select open slot → click `Book Session` → stamped ticket | Inspect `/app/sessions` or `/app/wallet` | Visitor may not realize active persona was auto-selected; mobile users must scroll past reviews to find slots |
| **Learner Cancellation & Refund** | Open `/app/sessions` (`Booked` tab) | Click `Cancel Booking` → confirm refund policy modal (`100%` or `50%`) | `POST /api/bookings/:id/cancel` releases slot + credits refund | Header pill updates → visit `/app/wallet` | Ledger shows debit + refund rows | `WalletBalance` omits `totalRefunded`, so `Granted (+10)` & `Spent (-3)` visually clash with `Balance (10 CR)` |
| **Mentor Teach → Complete → Earn** | Switch persona in header drawer → open `/app/mentor` | Publish offer (`Create Offer` tab) or inspect `Incoming Bookings` | Wait until `slot.starts_at <= server now` | Click `Mark Completed (+N CR)` | Mentor balance increases; learner can now rate | Mentor must manually switch tabs between `My Offers` and read-only `Offer Management`; no edit/pause endpoint yet |
| **Learner Post-Session Rating** | Switch to learner → `/app/sessions` (`Completed` tab) | Click `Rate Session` → pick 1–5 stars + optional comment | `POST /api/bookings/:id/rating` stores single rating | Card updates to `★ X.0 Rated` | Marketplace & Offer Detail show recalculated average | Rating form is hidden behind an extra button click inside an already-expanded card |
| **Demo Reset** | Open header drawer (`Demo Workspace`) or `/select-member` | Click `Reset Demo Workspace` → `Confirm Reset` | `POST /api/workspace/reset` atomically wipes & reseeds `workspace_id` | `workspaceVersion` bumps across React context | Active page refetches clean 10-CR state | Smooth and reliable; reset button on `/select-member` executes without confirmation while drawer asks confirmation (inconsistent) |

---

## 3. Existing Frontend Architecture

- **Core Stack:** React `19.2`, TypeScript `5.9` (strict mode with `noUnusedLocals`, `noUnusedParameters`, `erasableSyntaxOnly`), Vite `7.3.8`, React Router `7.9` (`BrowserRouter` declarative routes in `src/client/App.tsx`).
- **Routing (`src/client/App.tsx`):**
  - `/` → `LandingPage` (standalone header & footer)
  - `/select-member` → `MemberSelectionPage` (standalone header)
  - `/app/*` → `AppShell` (`MainNavigation` sticky header + `MobileNavigation` fixed bottom tab bar)
    - `/app/marketplace` → `MarketplacePage` (URL query synced: `q`, `category`, `level`, `sort`)
    - `/app/offers/:offerId` → `OfferDetailPage`
    - `/app/wallet` → `WalletPage`
    - `/app/sessions` → `SessionsPage`
    - `/app/mentor` → `MentorDeskPage`
- **State Management:**
  - `MemberContext` (`src/client/context/MemberContext.tsx`): fetches `GET /api/workspace`, exposes `activeMember`, `members`, `workspaceVersion`, `selectMember`, `refreshWorkspace`, `resetDemo`. Mirrors `activeMember.id` to `localStorage` (`skillswap.selectedMemberId`).
  - `ToastContext` (`src/client/context/ToastContext.tsx`): ephemeral notification stack (max 3 toasts, 3.2s auto-dismiss).
  - Page-local `useState` + `useEffect` with `AbortController` and `workspaceVersion` dependency for data fetching (no Redux/React Query; clean and minimal, though pages refetch from scratch on every route switch).
- **Styling System (`src/styles/`):** 5 pure CSS stylesheets imported globally in `src/client/main.tsx` (`tokens.css` 105 lines, `base.css` 161 lines, `primitives.css` 543 lines, `layout.css` 244 lines, `features.css` 1,210 lines — total **2,263 lines / 38 KiB minified, 6.9 KiB gzip**).
- **Motion (`src/client/motion/gsap.ts`):** GSAP `3.13` + `ScrollTrigger`, wrapped in `useGsapScope` (`gsap.context()` cleanup on unmount) and guarded by `prefersReducedMotion()`.
- **Icons & Fonts:** `lucide-react` (`0.545`) for UI icons; Google Fonts stylesheet in `index.html` (`Fraunces`, `IBM Plex Sans`, `IBM Plex Mono`).
- **Identified Frontend Architectural Issues:**
  1. **Zero code splitting:** `App.tsx` imports all 7 pages eagerly, creating a single `547 KiB` JS bundle (`177 KiB` gzip).
  2. **Accidental Zod client bundling:** `MarketplacePage.tsx`, `CategorySelector.tsx`, `LevelSelector.tsx`, and `OfferForm.tsx` import constant arrays (`OFFER_CATEGORIES`, etc.) from `src/shared/schemas.ts`, dragging the entire `zod` v4 runtime into the browser bundle even though the client never calls Zod parsers.
  3. **Inline style leakage:** Audited 44 inline `[style]` attributes on `/` alone, plus heavy inline styling in `MemberSwitcher.tsx`, `SessionCard.tsx`, `OfferDetailPage.tsx`, `OfferForm.tsx`, and `WalletBalance.tsx`. This fights token-only theming.
  4. **Unused frontend exports:** `Tooltip.tsx` is unused; `FeaturedOffer.tsx` is a redundant 11-line alias for `<OfferCard variant="featured" />`.
  5. **ESLint warnings:** 2 `react-refresh/only-export-components` warnings in `MemberContext.tsx` and `ToastContext.tsx`.

---

## 4. Existing Backend Capabilities and Dependencies

- **Runtime & Deployment:** Hono `4.10` running in Cloudflare Workers (`src/worker/index.ts`) alongside Workers Static Assets (`not_found_handling: "single-page-application"`, `run_worker_first: ["/api/*"]`). Worker startup measured at `17–19 ms`; bundle `311 KiB` (`65.94 KiB` gzip).
- **Database:** Cloudflare D1 (`skillswap-db`, binding `env.DB`, types generated via `wrangler types` into `worker-configuration.d.ts`). Schema managed by `migrations/0001_init.sql` and `migrations/0002_phase2_workspaces.sql`.
- **Workspace & Security Model:**
  - `workspaceMiddleware` reads/issues `skillswap_ws` cookie (`HttpOnly`, `SameSite=Lax`, `Secure` on HTTPS, 30-day `Max-Age`).
  - First visit auto-seeds 5 fictional members (`mem_ananya`, `mem_dev`, `mem_meera`, `mem_rohan`, `mem_kabir`), 5 × 10 CR `initial_grant` ledger rows, 14 offers across 6 categories, 39 next-7-day slots (36 open + 3 booked across 2 `Fully Booked` offers), and 30 historical ratings inside one atomic `db.batch(...)`.
  - Acting member is ALWAYS derived from `workspaces.active_member_id` in D1.
- **Complete API Surface (19 Routes):**
  - `GET /api/health`
  - `GET /api/workspace`, `POST /api/workspace/member`, `POST /api/workspace/reset`
  - `GET /api/members`, `GET /api/members/:id`, plus authorized compatibility routes `GET /api/members/:id/{wallet,sessions,mentor}` (enforcing `:id === ws.activeMemberId`)
  - `GET /api/offers` (`q`, `category`, `level`, `sort`, `featured`, `mentorId`), `GET /api/offers/recommended`, `POST /api/offers`, `GET /api/offers/:id`, `GET /api/offers/:id/slots`
  - `GET /api/wallet` (`category`), `GET /api/wallet/export.csv`, `GET /api/sessions` (`status`), `GET /api/mentor`
  - `POST /api/bookings`, `POST /api/bookings/:id/cancel`, `POST /api/bookings/:id/complete`, `POST /api/bookings/:id/rating`
- **Backend Architectural Observations:**
  - **Unused Drizzle ORM Dependency:** `drizzle-orm` is in `package.json` dependencies, and `src/worker/db/client.ts` + `schema.ts` exist, yet all 6 service files use raw `D1Database` prepared statements (a sound choice for complex conditional `DB.batch(...)` SQL, but leaving `drizzle-orm` and `phase2-contracts.ts` dead weight).
  - **What the Backend Explicitly Does NOT Support (Must Remain Future Scope):**
    - Real user authentication / OAuth / custom user registration.
    - Editing, pausing, archiving, or deleting existing offers (`PATCH/DELETE /api/offers/:id`).
    - Adding or removing slots on an existing offer after creation (`POST/DELETE /api/offers/:id/slots`).
    - Direct learner–mentor chat / messaging beyond the single optional `booking.note` string.
    - Mentor leaderboard endpoint, achievement/badge persistence table, or custom user avatar uploads.

---

## 5. Current Information Architecture Assessment

| Route / Entry | Current Role | Strengths | Weaknesses / IA Friction |
|---|---|---|---|
| `/` (`LandingPage`) | Marketing + roll number + entry | Fast visual storytelling; live featured offers | Hardcoded hero counts; clicking `Explore Skills` silently drops visitor into Ananya Rao's account without explanation |
| `/select-member` (`MemberSelectionPage`) | Standalone demo persona chooser | Clear 5-card directory with bios and balances | Outside `AppShell`; duplicates the exact roster in `MemberSwitcher` drawer; unguarded 1-click Reset Demo |
| `/app/marketplace` | Primary skill discovery | Strong combined search/filter/sort + recommendations | Text-only category chips miss the playful "world of skills" mental model; no quick visual cue for active member's remaining credit affordability (`Can afford` vs `Need more CR`) |
| `/app/offers/:offerId` | Offer inspection + booking | Clear terms strip, reviews, interactive slots | On mobile, booking panel sits at the bottom after reviews; no visual studio anchor differentiating categories |
| `/app/wallet` | Credit balance + ledger + CSV | Clean accounting table with session links | Hides `totalRefunded` from summary boxes; disconnected from `My Sessions` action context |
| `/app/sessions` | Learner bookings + calendar + rating | Clear status tabs + 7-day calendar toggle | `Completed` rating requires extra click to expand; no quick link to Mentor incoming bookings when acting as a mentor |
| `/app/mentor` | Mentor offers + incoming + creation | Full offer creation + completion workflow | `Offer Management` tab duplicates `My Offers` in a non-interactive read-only table |

---

## 6. Identified UX and Structural Problems

1. **Silent Persona Assignment on Entry:** Clicking `Explore Skills` on `/` drops visitors straight into `/app/marketplace` as `Ananya Rao (10 CR)` without a clear onboarding cue that they are inside an isolated sandbox with 5 switchable demo characters.
2. **Wallet Summary Arithmetic Mismatch After Refunds:** `/api/wallet` returns `{ balanceCredits, totalGranted, totalEarned, totalSpent, totalRefunded }`, yet `WalletBalance.tsx` displays only `Granted`, `Earned`, and `Spent`. After a 3-CR booking and full 3-CR refund, the card displays `10 CR` balance alongside `+10 Granted`, `0 Earned`, and `-3 Spent`, visually looking like a bug (`10 - 3 ≠ 10`).
3. **Dead-End Tab in Mentor Desk:** `MentorDeskPage.tsx` exposes an `Offer Management` tab that renders a static read-only table of the exact same offers already displayed in `My Offers`, with zero interactive controls.
4. **Mobile Booking Buried Below Reviews:** On viewports `<= 960px`, `.ss-detail-grid` stacks column 1 (`OfferMetadata`, `MentorIdentity`, `Peer Reviews`) above column 2 (`AvailableSlots`), forcing mobile learners to scroll past all peer reviews to reach the primary slot booking action.
5. **Dual Member-Selection Surfaces & Inconsistent Reset Guard:** `/select-member` resets the demo immediately on a single click without confirmation, whereas `MemberSwitcher` drawer requires a 2-step confirmation.
6. **Hardcoded Landing Page Statistics:** `LandingPage.tsx` hardcodes `10 CR`, `14 Active Offers`, and `6 Disciplines`, drifting out of sync when a user creates a 15th offer in their workspace.
7. **Accessibility Gaps in Custom Overlays & Tabs:** `Dialog.tsx` and `Drawer.tsx` lack focus trapping, initial focus placement, focus restoration, and body scroll lock; `Tabs.tsx` lacks arrow-key navigation and `aria-controls`/`role="tabpanel"` associations.
8. **Style Coupling via Inline React Styles:** 44+ inline `style={{ ... }}` blocks across components prevent pure CSS-token theme replacement and complicate responsive overrides.
9. **Monolithic Client JS Bundle:** Static page imports + `zod` runtime pulled in via `src/shared/schemas.ts` bloat the single client chunk to `547 KiB`.

---

## 7. Recommended Product Architecture (Recommendation)

Keep the proven **single-Worker Hono + Static Assets + D1** runtime untouched while reorganizing the frontend around three clean architectural pillars:

1. **Strict Separation of Constants vs. Schemas (`src/shared/`):**
   - Split pure domain constants (`OFFER_CATEGORIES`, `OFFER_LEVELS`, `OFFER_DURATIONS`, `OFFER_SORT_OPTIONS`, `SESSION_STATUSES`) into `src/shared/constants.ts` (zero runtime dependencies) so client components never pull `zod` into the browser bundle. Keep Zod validators exclusively in `src/shared/schemas.ts` for Worker routes (and optional lazy validation).
2. **Route-Level Code Splitting & Lightweight Asset Registry:**
   - Lazy-load `/app/wallet`, `/app/sessions`, `/app/mentor`, `/app/offers/:offerId`, and `/select-member` via `React.lazy` + `Suspense` using a tactile clay `LoadingState` fallback.
   - Introduce a centralized `src/client/assets/registry.ts` mapping each `OfferCategory` (`Systems`, `Design`, `Data`, `Languages`, `Music`, `Craft`) and seeded demo member ID (`mem_ananya`..`mem_kabir`) to its pre-rendered WebP/AVIF clay miniature asset, alt text, and semantic accent token — ensuring zero hardcoded image paths across components.
3. **Zero-Inline-Style Clay Component Layer:**
   - Eliminate all inline `style={{ ... }}` layout/surface overrides in TSX components in favor of composable CSS classes powered strictly by centralized clay elevation, surface, and colour tokens (`src/styles/tokens.css`, `src/styles/clay-surfaces.css`).

---

## 8. Recommended Navigation and Experience Organisation (Recommendation)

Preserve all existing URLs (`/`, `/select-member`, `/app/marketplace`, `/app/offers/:offerId`, `/app/wallet`, `/app/sessions`, `/app/mentor`) for 100% link compatibility, while streamlining mental models and contextual connections:

| Navigation Slot | Route | Recommended Label | Core Responsibility & IA Upgrade |
|---|---|---|---|
| **Brand Home** | `/` | `SkillSwap` | Playful Claymorphism hero with Campus Skill-World diorama, live-fetched offer count, roll number chip, 3 miniature step vignettes (`Discover → Exchange → Earn`), Featured Skills, compact Rules tiles, and direct entry |
| **Primary Tab 1** | `/app/marketplace` | `Explore` | **Miniature Studio Shelf** (6 visual clay category tiles filtering the catalog on click) + tactile search/level/sort bar + `Recommended` strip + affordability cue (`In budget` vs `Need +N CR`) + asymmetric clay Offer Cards |
| **Primary Tab 2** | `/app/sessions` | `Sessions` | Unified learner schedule with `Booked / Completed / Cancelled` clay pill tabs, List ↔ 7-Day Calendar toggle, inline refund preview, and direct 1-click star rating strip on `Completed` cards |
| **Primary Tab 3** | `/app/wallet` | `Wallet` | Sculpted Credit Vault card displaying **all 4 real totals (`Granted`, `Earned`, `Refunded`, `Spent`)** + Export CSV + crisp flat-clay transaction ledger linking directly to sessions/offers |
| **Primary Tab 4** | `/app/mentor` | `Teach` (Mentor Desk) | **3 actionable tabs** (eliminating the read-only `Offer Management` tab by integrating slot-fill meters directly onto `My Offers` cards): `My Offers`, `Incoming Bookings` (with `Mark Completed`), and `Publish Offer` |
| **Persistent Utility** | Header Right + `/select-member` | `Balance Pill` + `Character Passport` | Raised clay credit coin badge (`10 CR` → `/app/wallet`) + sculpted clay character avatar chip opening the **Demo Workspace Drawer** (switch among 5 characters + consistent 2-step `Reset Demo`). First-visit dismissible subtle banner on `/app/marketplace` announces active demo member (`Acting as Ananya Rao · Switch`). |
| **Detail Surface** | `/app/offers/:offerId` | `Offer Studio` | Category miniature diorama header + Mentor clay passport + **Mobile-first Booking Dock** (places slot picker immediately after offer terms on mobile, above peer reviews, so booking is never buried!) |

---

## 9. Complete Claymorphism Visual Identity (Recommendation)

### Theme Name: **Sculpted Campus Studio**
Rather than generic "pastel rounded boxes with heavy drop shadows," SkillSwap's Claymorphism language draws from **matte polymer clay miniatures, kiln-fired stoneware tiles, tactile wooden desk trays, and embossed wax/ceramic tokens**:

- **Tactile Hierarchy of 3 Physical States:**
  1. **Sculpted / Raised Clay** (cards, primary buttons, category miniatures, credit coin pill, confirmation tickets): inflated beveled form with a soft warm top-left inner highlight, subtle bottom-right inner occlusion, and soft directional contact shadow on the studio desk.
  2. **Pressed / Recessed Clay Well** (search input, form fields, inactive slot cavities, tab troughs, ledger container): inverted inner shadow creating a physical indentation into the porcelain desk surface — visually distinguishing *interactive raised controls* from *fillable or archival containers*.
  3. **Flat Porcelain Archival Surface** (dense Wallet transaction table rows, long review text blocks): soft matte fill with delicate hairline separation — deliberately resisting puffy inflation where dense scannable text/numbers need visual calm.
- **No Style Contamination:**
  - **Zero glassmorphism** (`backdrop-filter: blur` limited only to subtle sticky header separation if needed, never frosted cards floating over clay).
  - **Zero neon gradients or rainbow card backgrounds** — surfaces remain warm porcelain/putty so the colourful miniature 3D clay dioramas and semantic ceramic badges act as the controlled focal points.
  - **Zero mixed pixel-art or flat-vector cartoons** — one unified matte clay 3D aesthetic + crisp rounded-stroke Lucide UI icons.

---

## 10. Proposed Colour and Typography System (Recommendation)

### A. Core Clay Palette (WCAG AA+ Verified Against `#FFFDF9` & `#F6F2EC`)

| Token (Proposed) | Hex Value | Role | Contrast Notes |
|---|---|---|---|
| `--clay-canvas` | `#F6F2EC` | Main studio desk background | Warm alabaster clay base |
| `--clay-surface` | `#FFFDF9` | Primary raised clay card / vessel | Soft porcelain highlight surface |
| `--clay-surface-alt` | `#EFE8DD` | Secondary tray / sidebar / stub surface | Warm matte stoneware putty |
| `--clay-well` | `#E6DDD0` | Recessed input cavities, tab tracks | Inset ceramic trough |
| `--clay-ink` | `#1E1B24` | Primary headings & body text | `14.8:1` on `#FFFDF9`, `13.5:1` on `#F6F2EC` |
| `--clay-ink-secondary` | `#4C4556` | Supporting copy, mentor bios | `8.2:1` on `#FFFDF9` |
| `--clay-ink-muted` | `#665E72` | Metadata, timestamps, placeholders | `5.6:1` on `#FFFDF9`, `5.1:1` on `#F6F2EC` (WCAG AA+) |
| `--clay-primary` | `#C84728` | Primary CTA button fill (Terracotta Clay) | `5.0:1` with `#FFFDF9` white text |
| `--clay-primary-bright` | `#E05A3A` | Hover highlight / decorative clay coral | Large graphics & highlights only |
| `--clay-primary-deep` | `#9E331A` | Primary button inner bottom bevel / active | Deep kiln terracotta |
| `--clay-secondary` | `#3D4DB7` | Institutional / active focus / cobalt clay | `6.7:1` with `#FFFDF9` white text |
| `--clay-secondary-soft` | `#E6EAFA` | Soft cobalt badge / selected tint | Paired with `#2B388F` text (`8.8:1`) |
| `--clay-border` | `rgba(30, 27, 36, 0.08)` | Subtle rim separation on clay edges | Reinforces boundaries for WCAG 1.4.11 |
| `--clay-focus` | `#3D4DB7` | 3px outer focus halo + 2px white offset | High visibility across light clay surfaces |

### B. Semantic Glazed-Clay Colours

| Semantic Role | Text / Solid Fill | Soft Clay Tint | Used For |
|---|---|---|---|
| **Success / Available / Earned** | `#1B6650` (`6.4:1`) | `#DFF3EC` | Open slot badges, `+CR` earnings, booking confirmed banner |
| **Warning / Rating / Half-Refund** | `#8E590B` (`5.4:1`) | `#FBF0D9` | Star ratings, `< 2h` 50% refund warning, proficiency level chip |
| **Danger / Fully Booked / Debit** | `#B42E25` (`6.0:1`) | `#FCE4E1` | `Fully Booked` pill, `-CR` booking debits, validation errors, reset confirm |
| **Info / Own Offer / Booked** | `#51387D` (`8.9:1`) | `#ECE6F8` | `Your Offer` badge, `Booked` status pill, workspace notices |

### C. Category Miniature Palettes (Mapped 1:1 to `OFFER_CATEGORIES`)

| Backend Category | Primary Clay Accent | Diorama Pedestal Tint | Miniature Environment Subject |
|---|---|---|---|
| `Systems` | `#3D4DB7` (Cobalt) | `#E3E9FA` | Miniature terminal desk, stacked clay server rack, glowing mint prompt |
| `Design` | `#C84728` (Terracotta) | `#FCE6DF` | Miniature drafting board, sculpted colour wheel, brass ruler & clay pencil cup |
| `Data` | `#1B6D75` (Teal Ceramic) | `#DFF2F3` | Miniature 3D rising bar-chart pedestal, magnifying lens, abacus beads |
| `Languages` | `#7A3C78` (Berry Plum) | `#F3E3F3` | Miniature open clay lexicon, twin rounded speech bubbles, study lamp |
| `Music` | `#4A439B` (Indigo) | `#E7E5FA` | Miniature wooden acoustic guitar + compact tactile modular synth console |
| `Craft` | `#476838` (Sage Olive) | `#E6F0DF` | Miniature hand-stitched notebook press, clay caliper & birch workbench |

### D. Typography System (Recommendation)

| Role | Recommended Typeface | Weights | Sizing & Rules |
|---|---|---|---|
| **Display & Page Headings** | **`Bricolage Grotesque`** | `600`, `700` | Hero `clamp(2.6rem, 5.8vw, 4.5rem)`, Section `clamp(1.75rem, 3vw, 2.35rem)`, tight `-0.025em` tracking, `text-wrap: balance`. Playful sculptural curves without childish cartoon proportions. |
| **Body & UI Controls** | **`Plus Jakarta Sans`** | `400`, `500`, `600`, `700` | Base `15px–16px` (`1.55` line-height), body measure `60–72ch`, crisp legibility at `12px–14px` button/form labels. |
| **Credits, Serials & Times** | **`IBM Plex Mono`** (retained) | `500`, `600` | Strictly reserved for `tabular-nums` credit balances (`10 CR`), serial codes (`EX-101`, `BK-167955`, `TX-0001`), and slot time ranges (`14:00–15:00`). |

---

## 11. Surface, Lighting, Geometry and Background Specifications (Recommendation)

### Consistent Light Rig
- **Key Light:** Top-left (`-35°` azimuth, `55°` elevation), warm daylight tint `rgba(255, 253, 248, 0.88)`.
- **Shadow Cast:** Bottom-right directional contact shadow tinted warm plum-umber `rgba(42, 34, 52, ...)` — never muddy grey or pure `#000000`.

### Proposed CSS Elevation & Cavity Tokens

```css
/* Recommended Claymorphism Surface Tokens (NOT YET APPLIED) */
--clay-radius-sm: 12px;   /* inputs, chips, compact badges */
--clay-radius-md: 18px;   /* secondary cards, slot buttons, drawers */
--clay-radius-lg: 26px;   /* primary offer cards, wallet vault, hero vessels */
--clay-radius-pill: 999px; /* credit pill, category filter chips, status pills */

/* Level 1: Resting Raised Clay Card */
--clay-shadow-1:
  0 10px 24px -10px rgba(42, 34, 52, 0.14),
  0 3px 8px -2px rgba(42, 34, 52, 0.06),
  inset 2px 3px 6px rgba(255, 255, 255, 0.85),
  inset -3px -4px 8px rgba(42, 34, 52, 0.06);

/* Level 2: Elevated Interactive Card Hover / Confirmation Ticket */
--clay-shadow-2:
  0 18px 34px -12px rgba(42, 34, 52, 0.20),
  0 6px 14px -4px rgba(42, 34, 52, 0.08),
  inset 2px 4px 8px rgba(255, 255, 255, 0.92),
  inset -4px -5px 10px rgba(42, 34, 52, 0.08);

/* Level 3: Tactile Coloured CTA Button (e.g. Terracotta Primary) */
--clay-shadow-cta:
  0 8px 18px -6px rgba(158, 51, 26, 0.42),
  inset 2px 3px 5px rgba(255, 232, 224, 0.45),
  inset -2px -4px 7px rgba(112, 28, 10, 0.35);

/* Cavity: Recessed Clay Input / Tab Trough */
--clay-inset:
  inset 3px 4px 8px rgba(42, 34, 52, 0.10),
  inset -2px -2px 6px rgba(255, 255, 255, 0.82);
```

### Background Treatment
- Replace the existing full-viewport `body::before` SVG `feTurbulence` noise layer (which forces full-screen GPU compositing) with a static, zero-cost warm alabaster canvas (`#F6F2EC`) accented by **two soft radial ambient pools** (`rgba(224, 90, 58, 0.06)` top-right, `rgba(61, 77, 183, 0.05)` bottom-left) visible only on the Landing Page and Marketplace header — keeping Wallet, Sessions, and Mentor Desk visually calm.

---

## 12. Miniature Skill-World Creative Direction (Recommendation)

### Core Metaphor: *"Every Skill Is a Miniature Studio on Campus"*
Students step into a friendly campus diorama where each discipline lives in a small sculpted clay studio, and time credits are physical embossed ceramic coins traded between studios.

### Intentional Placement vs. Restraint Matrix

| Surface | Miniature World Usage | Rationale |
|---|---|---|
| **Landing Page Hero** | **YES** — Single centerpiece isometric Campus Skill-World island (6 clustered mini-studios + floating embossed `CR` coin tokens) | Immediately communicates peer skill diversity and warmth in < 2 seconds without marketing paragraphs |
| **Landing Page "How It Works"** | **YES** — 3 small floating clay vignettes (`Compass Pedestal` → `Twin Exchange Coins` → `Graduation Star Token`) | Reinforces `Discover → Exchange → Earn` graphically under ASD-STE100 copy rules |
| **Marketplace Category Shelf** | **YES** — 6 interactive clay studio tiles (`Systems`, `Design`, `Data`, `Languages`, `Music`, `Craft`) on desktop; compact icon+label clay pills on mobile | Turns filtering into tactile exploration of campus studios |
| **Offer Detail Header** | **YES** — Category studio miniature rendered beside the offer title (`96×96`–`128×128`) | Anchors visual continuity from Marketplace without pushing the booking schedule down |
| **Demo Member Passport / Avatars** | **YES** — 5 distinct sculpted clay character bust medallions (`AR`, `DK`, `MS`, `RV`, `KN`) | Makes switching between the 5 demo personas immediately memorable |
| **Empty States & Booking Stamp** | **YES** — 1 serene miniature empty desk (Sessions/Search empty states) + 1 embossed clay confirmation seal on booked tickets | Adds warmth precisely where users feel stuck or rewarded |
| **Marketplace Offer Cards (Grid)** | **NO full 3D scene per card** — use small `36×36` category clay token emblem only | Prevents visual noise across 14+ cards and saves mobile bandwidth |
| **Wallet Ledger Table & Offer Form** | **NO miniatures** — pure clean porcelain + recessed clay form inputs | Prioritizes accounting precision, number alignment, and form ergonomics |

---

## 13. Illustration and Asset-Generation Strategy (Recommendation)

### Asset Inventory (18 Cohesive Pre-Rendered Assets Total)
1. **1 Hero Campus Island Diorama** (`1200×900` @2x WebP/AVIF, `< 110 KB`, `fetchpriority="high"`, eager loaded).
2. **6 Category Studio Miniatures** (`systems`, `design`, `data`, `languages`, `music`, `craft` — `512×512` transparent WebP, `< 28 KB` each, lazy loaded).
3. **5 Demo Member Clay Character Avatars** (`ananya`, `dev`, `meera`, `rohan`, `kabir` — `256×256` WebP, `< 14 KB` each, circular clay coin frame).
4. **3 How-It-Works Miniature Objects** (`discover`, `exchange`, `earn` — `384×384` transparent WebP, `< 22 KB` each).
5. **2 Empty-State Miniatures** (`empty-calendar-desk`, `empty-search-compass` — `400×300` transparent WebP, `< 24 KB` each).
6. **1 Embossed Credit Coin / Confirmation Seal** (crisp inline SVG or `256×256` WebP `< 10 KB`).

### Mandatory Visual Consistency Specification
- **Camera:** Orthographic isometric 35.264° pitch, 45° yaw across ALL environment miniatures.
- **Material:** Matte polymer clay with subtle micro-roughness (`roughness: 0.72`), soft rounded bevels on every edge (`bevel >= 8%`), zero metallic mirror chrome.
- **Lighting:** Identical warm top-left key light (`5400K`), soft lavender-cream fill, soft baked ambient occlusion onto a transparent alpha ground (contact shadow rendered via CSS drop-shadow so shadows match UI clay elevation seamlessly).
- **Pipeline Choice:** **Pre-rendered static WebP/AVIF assets stored in `public/assets/clay/`** (served from Cloudflare Workers Static Assets CDN edge cache with immutable hashed URLs via Vite imports in `src/client/assets/registry.ts`).
- **Explicitly Rejected:** Three.js / React Three Fiber / Spline embeds (unnecessary `500+ KB` JS + WebGL context cost on mobile with zero gameplay requirement).

---

## 14. Component-by-Component Redesign Matrix (Recommendation)

| Existing Component | File | Current Role & Issues | Action | Proposed Claymorphism Treatment | Backend Dependencies |
|---|---|---|---|---|---|
| `Button` | `ui/Button.tsx` | Crisp 2px print buttons; good variants | **Redesign** | Tactile beveled clay pills (`14px` radius), `--clay-shadow-cta` on primary terracotta, springy `translateY(2px)` + softened shadow on `:active` | None |
| `IconButton` | `ui/IconButton.tsx` | 38×38 square icon buttons | **Redesign** | `40×40` (meets mobile touch target) soft-square clay keycap (`12px` radius) with raised/pressed states | None |
| `Badge` | `ui/Badge.tsx` | Mono archival chips | **Redesign** | Pill-shaped matte glazed ceramic lozenges (`999px`) with high-contrast tinted clay fills | None |
| `Monogram` | `ui/Monogram.tsx` | 2-letter bordered square | **Upgrade** | Clay character medallion: renders sculpted member avatar WebP when `memberId` matches registry, gracefully falling back to embossed 2-letter clay seal | `MemberSummary.id` / `avatarCode` |
| `Tabs` | `ui/Tabs.tsx` | Bottom-border tabs; missing arrow-key nav | **Upgrade** | Recessed clay trough (`--clay-well` + `--clay-inset`) holding a raised porcelain active pill; add WAI-ARIA `ArrowLeft`/`ArrowRight`/`Home`/`End` + `tabpanel` IDs | None |
| `Dialog` / `Drawer` | `ui/Dialog.tsx`, `ui/Drawer.tsx` | Bordered modal/drawer; no focus trap or scroll lock | **Upgrade** | Soft `26px` clay sheet with warm scrim backdrop; add focus trap, initial focus, restore-focus-on-close, and body scroll lock | None |
| `Tooltip` | `ui/Tooltip.tsx` | Unused primitive | **Retain or Prune** | Keep only if wired to affordability/refund policy hints; otherwise remove dead code | None |
| `EmptyState` / `LoadingState` | `ui/EmptyState.tsx`, `ui/LoadingState.tsx` | Dashed box / shimmer bars | **Redesign** | Sculpted clay tray with optional miniature artwork prop; clay-shaped skeleton cards matching offer proportions (zero CLS) | None |
| `ToastContext` | `context/ToastContext.tsx` | Dark rectangle toasts; ESLint refresh warning | **Upgrade** | Floating glazed clay capsule with icon badge; extract `useToast` to `hooks/useToast.ts` to resolve ESLint warning | None |
| `MainNavigation` / `MobileNavigation` | `navigation/*.tsx` | Sticky editorial header + 4-tab mobile bar | **Redesign** | Floating porcelain top bar (`18px` bottom clay shadow) + tactile raised pill bottom dock on mobile (`<= 900px`) with `48px` touch targets | `MemberContext` |
| `MemberSwitcher` | `navigation/MemberSwitcher.tsx` | Heavy inline styles; good 2-step reset | **Refactor & Redesign** | Character Passport clay drawer with sculpted member portraits, live `CR` coin pills, and dedicated CSS classes (zero inline styles) | `GET/POST /api/workspace*` |
| `OfferCard` | `marketplace/OfferCard.tsx` | 4 layout variants (`featured`, `editorial`, `ticket`, `compact`); some inline styles | **Redesign** | Preserve 4 layout variants; elevate into porcelain clay vessels with category clay emblem, tactile credit coin pill, soft recessed divider, and clear `Fully Booked` muted clay state | `OfferSummary` |
| `FeaturedOffer` | `marketplace/FeaturedOffer.tsx` | Redundant 11-line wrapper | **Consolidate** | Remove redundant wrapper and call `<OfferCard variant="featured" />` consistently everywhere | `OfferSummary` |
| `MarketplaceFilters` + Search/Category/Level/Sort | `marketplace/*.tsx` | Clean URL-synced controls; text-only categories | **Redesign** | Recessed clay search bar, interactive **Category Studio Shelf** (6 miniature tiles on desktop, scrollable pills on mobile), tactile level pills, clay select dropdown | `GET /api/offers` |
| `OfferHeader` / `MentorIdentity` / `OfferMetadata` | `offer-detail/*.tsx` | Clean layout; inline styles | **Redesign** | Category miniature header diorama + 4-tile embossed metric strip + clay mentor passport card | `OfferDetail` |
| `AvailableSlots` | `offer-detail/AvailableSlots.tsx` | Strong booking logic; drops below reviews on mobile | **Redesign & Reorder on Mobile** | Tactile raised clay slot tiles (recessed when booked/past, cobalt-ringed when selected), stamped clay Booking Confirmation ticket, elevated above reviews on mobile | `POST /api/bookings` |
| `WalletBalance` | `wallet/WalletBalance.tsx` | Omits `totalRefunded`; inline styles | **Fix & Redesign** | Sculpted Credit Vault card displaying **all 4 real stats** (`Granted`, `Earned`, `Refunded`, `Spent`) so balance math is visually transparent | `WalletSummary` |
| `TransactionLedger` / `TransactionRow` | `wallet/*.tsx` | Clean accounting table | **Retain Structure / Restyle** | Flat porcelain table inside a single softly raised clay frame (avoid puffy rows) with glazed category pills and clickable booking links | `WalletEntryItem[]` |
| `SessionCard` / `SessionCalendar` | `sessions/*.tsx` | Heavy inline styles; rating hidden behind click | **Refactor & Redesign** | Tactile clay session ticket with status badge, quick inline star strip on `Completed` sessions, and softened clay 7-day calendar board | `SessionItem`, cancel & rating endpoints |
| `MentorOverview` / `MentorOfferCard` / `OfferForm` | `mentor/*.tsx` | Good form & stats; redundant read-only tab | **Consolidate & Redesign** | Fold slot utilization bar (`open / total`) into `MentorOfferCard`, remove redundant read-only `Offer Management` tab, style `OfferForm` with recessed clay inputs and pill slot chips | `GET /api/mentor`, `POST /api/offers`, `POST /api/bookings/:id/complete` |

---

## 15. Experience-Level Redesign Recommendations (Recommendation)

1. **Landing Page (`/`):**
   - Replace the railway exchange ticket in the hero with the **Isometric Campus Skill-World Diorama** accompanied by a subtle floating clay `10 CR` coin card and prominent embossed `ROLL NO.` ceramic plaque (`VITE_STUDENT_ROLL_NUMBER`).
   - Replace hardcoded `14 Active Offers` with live count from `GET /api/offers` (keeping graceful skeleton fallback).
   - Keep ASD-STE100 discipline: short bold headline, 1-line subtitle, primary `Explore Skills` clay CTA, secondary `Choose Character` button opening the Character Passport drawer or `/select-member`.
2. **Skill Marketplace (`/app/marketplace`):**
   - Top **Studio Shelf** displays the 6 category clay miniatures (`Systems`, `Design`, `Data`, `Languages`, `Music`, `Craft`) with live active selection state (`All Studios` + 6 categories).
   - Add a subtle dismissible first-visit **Demo Persona Strip** (`Exploring as Ananya Rao · 10 CR · Switch`) so visitors immediately grasp workspace context.
   - Surface subtle budget awareness on each `OfferCard` (`activeMember.creditBalance < offer.creditCost` displays a quiet `Need +N CR` hint without blocking inspection).
3. **Offer Studio (`/app/offers/:offerId`):**
   - Display the category's miniature studio illustration cleanly in the header band.
   - On desktop: 2-column split (info/reviews left, sticky raised `Booking Dock` right). On tablet/mobile (`<= 960px`): render `Booking Dock` **immediately below `OfferMetadata` and above `MentorIdentity` / `Peer Reviews`** via CSS Grid order so learners can book without scrolling past reviews.
4. **Credit Wallet (`/app/wallet`):**
   - Render all 4 ledger aggregates (`Granted`, `Earned`, `Refunded`, `Spent`) inside a 4-column porcelain Vault card alongside the animated numeric balance and `Export CSV` button.
   - Keep the ledger table flat, tabular, and razor-sharp for scannability.
5. **My Sessions (`/app/sessions`):**
   - Keep `Booked / Completed / Cancelled` clay tabs and the 7-day calendar toggle.
   - On `Completed` unrated cards, render a compact inline 5-star quick-select bar directly in the card footer (revealing the optional comment input + `Submit Rating` once a star is tapped) to reduce rating friction by 1 click.
6. **Mentor Desk (`/app/mentor`):**
   - Streamline to 3 high-utility tabs: **My Offers** (each card displays an inline clay progress bar for `openSlotCount / totalSlotCount`), **Incoming Bookings** (chronological cards with tactile `Mark Completed` action once start time passes), and **Publish Offer** (recessed clay form inputs + chip-style future slot builder).

---

## 16. Responsive Strategy (Recommendation)

| Breakpoint | Layout & Navigation | Illustrations & Clay Surfaces | Interactive Controls & Forms |
|---|---|---|---|
| **Desktop (`>= 1024px`)** | Sticky top clay navbar (4 tabs + credit coin + character passport); asymmetric 12-col Marketplace grid; 2-col sticky Offer Detail | Full Hero Campus Island diorama; 6-column Category Studio Shelf; full 3-layer clay elevation shadows | Full inline filter toolbar; 7-column Sessions calendar grid; 2-column `OfferForm` |
| **Tablet (`641px–1023px`)** | Top navbar condenses labels (`<= 900px` switches to bottom clay dock); 2-column Offer grid; Offer Detail stacks with Booking Dock prioritized above reviews | Hero diorama scales to `420px` width; Category Shelf shifts to 3×2 grid | Filter chips wrap cleanly in 2 rows; Sessions calendar switches to vertical agenda |
| **Mobile (`<= 640px`)** | Compact header (`Brand` + `CR pill` + `Avatar`) + fixed bottom 4-tab clay dock (`56px` height + `safe-area-inset-bottom`) | Hide decorative miniatures inside offer cards; show single compact `72×72` studio emblem on Offer Detail; simplify shadow stack to 2 layers for 60fps scrolling | Minimum `44×44px` touch targets on all buttons, slots, star pickers, and tabs; horizontally scrollable single-row category pills (saving ~140px vertical space); single-column `OfferForm` |

---

## 17. Accessibility Requirements (Mandatory)

Claymorphism's soft colours and layered shadows can easily harm readability if unmanaged. Implementation MUST enforce:

1. **Contrast Verification:** All body text, placeholders, and muted timestamps `>= 4.5:1` (`#665E72` on `#FFFDF9` = `5.6:1`); large headings and UI component boundaries `>= 3:1` (assisted by explicit `1px solid rgba(30, 27, 36, 0.08–0.16)` rim borders on clay cards and recessed inputs so low-vision users never rely solely on drop shadows to perceive boundaries).
2. **Keyboard Navigation & Focus Management:**
   - Visible `3px solid #3D4DB7` focus ring with `2px` `#FFFDF9` offset on every interactive control (`:focus-visible`).
   - Full focus trap + initial focus + focus restoration + `body` scroll lock inside `Dialog` and `Drawer`.
   - WAI-ARIA `Tabs` pattern (`ArrowLeft`/`ArrowRight`/`Home`/`End`, roving `tabindex`, `aria-controls`, `role="tabpanel"`).
3. **Touch Targets:** Minimum `44×44px` clickable area on mobile for all icon buttons, star rating buttons, slot cards, and tab items.
4. **Reduced Motion:** Under `@media (prefers-reduced-motion: reduce)`, disable all GSAP animations, hover lift transforms, and floating transitions; keep instant state changes and crisp colour/border feedback.
5. **Screen Readers & Semantics:** Decorative miniature clay renders receive `alt=""` and `aria-hidden="true"`; meaningful character avatars and icon-only controls carry explicit `aria-label`; booking/refund/error updates announce via `role="status"` / `role="alert"` (`aria-live="polite"`).

---

## 18. Technical Feasibility and Performance Assessment

| Dimension | Current Measured Baseline | Risk Under Claymorphism | Concrete Mitigation Plan |
|---|---|---|---|
| **Client JS Bundle** | `547 KiB` raw / `177 KiB` gzip (1 monolithic chunk; includes `zod` runtime) | Adding 3D libs would double bundle | **Zero new runtime dependencies.** Split `src/shared/constants.ts` (removes `zod` from client) + `React.lazy` route chunks → projected initial Landing chunk `< 95 KiB` gzip |
| **CSS Size & Paint Cost** | `38 KiB` raw / `6.9 KiB` gzip + fixed `body::before` SVG turbulence overlay | Multi-layer clay `box-shadow` on 14+ cards + fixed noise overlay can cause mobile paint jank | Remove `body::before` SVG filter; animate only GPU-composited `transform` and `opacity` (never animate `box-shadow` spread directly — use a pseudo-element opacity fade or restrained elevation shift); simplify mobile shadow stack |
| **Image Assets** | `0 KB` currently (pure CSS/SVG) | Unoptimized PNG 3D renders could add 3–5 MB | Pre-render compressed WebP/AVIF (`< 110 KB` hero, `< 28 KB` per studio, `< 14 KB` per avatar; total entire set `< 400 KB`), explicit `width`/`height` attributes (zero CLS), `loading="lazy"` on all below-the-fold images |
| **Web Fonts** | 3 Google Fonts families (`Fraunces`, `IBM Plex Sans`, `IBM Plex Mono`) | Swapping to `Bricolage Grotesque` + `Plus Jakarta Sans` + `IBM Plex Mono` adds similar network cost | Limit font weights strictly to used subsets (`Bricolage Grotesque: 600;700`, `Plus Jakarta Sans: 400;500;600;700`, `IBM Plex Mono: 500;600`), keep `display=swap` + `preconnect`, or self-host WOFF2 in Cloudflare Static Assets |
| **Worker & D1 Latency** | `17 ms` startup; `20–50 ms` API responses | None (UI redesign touches zero D1 queries) | Maintain existing atomic `DB.batch(...)` and indexes untouched |

---

## 19. Existing Functionality That Must Be Preserved (Non-Negotiable Checklist)

Every item below is currently implemented, tested (`11/11` Vitest suites), and verified live — NONE may regress during transformation:

- Isolated per-visitor demo workspaces (`skillswap_ws` `HttpOnly` cookie) and server-derived `workspaces.active_member_id` authorization (`403` on cross-member private fetches).
- Atomic `POST /api/workspace/reset` restoring 5 members, 10 CR each, 14 offers, 39 slots, 0 bookings, 30 ratings.
- Landing Page prominent `VITE_STUDENT_ROLL_NUMBER` readout (never inventing a roll number when unset).
- Marketplace combined search (title + mentor), category filter, level filter, sort (`featured`, `rating_desc`, `cost_asc`, `cost_desc`), editorial vs. ledger layout toggle, `Fully Booked` and `Your Offer` states, and category-based recommendations.
- Atomic D1 booking engine enforcing all 6 rejections (`SELF_BOOKING_FORBIDDEN`, `SLOT_IN_PAST`, `SLOT_OCCUPIED`, `MAX_ACTIVE_BOOKINGS`, `OVERLAPPING_BOOKING`, `INSUFFICIENT_CREDITS`) and 5-way concurrency safety.
- Learner cancellation with exact server-time 2-hour policy (`100%` vs `floor(cost / 2)`), slot release for rebooking, and idempotent `booking_refund` entry.
- Mentor post-start session completion (`SESSION_NOT_STARTED` before start, `+creditCost` `teaching_credit` payout, duplicate-completion rejection).
- Single learner rating (1–5) on completed sessions only, updating Marketplace and Offer Detail averages immediately.
- Validated Mentor offer creation (`title`, `summary`, `category`, `level`, `30/60m`, `1–5 CR`, `>= 1` future slot).
- Wallet balance strictly equal to `SUM(amount_credits)`, session-linked ledger rows, category tabs, and `/api/wallet/export.csv` download.
- 7-day Sessions calendar view toggle.
- ASD-STE100 concise user-facing website copy & `prefers-reduced-motion` support.

---

## 20. Recommended Implementation Architecture (Recommendation)

```text
src/
├── shared/
│   ├── constants.ts               # NEW: Pure runtime-free domain arrays (keeps Zod out of client bundle)
│   ├── schemas.ts                 # Re-exports constants + Zod schemas (Worker + tests only)
│   └── types.ts                   # Unchanged API DTO contracts
├── styles/
│   ├── tokens.css                 # Replaced with Sculpted Campus Studio Claymorphism tokens
│   ├── clay-surfaces.css          # NEW: Composable .clay-card, .clay-well, .clay-pill, .clay-btn utilities
│   ├── base.css                   # Updated typography, focus rings, scrollbars (noise overlay removed)
│   ├── primitives.css             # Clay primitives (buttons, tabs, dialogs, drawers, badges, skeletons)
│   ├── layout.css                 # Floating porcelain nav, mobile clay dock, responsive containers
│   └── features.css               # Feature layouts + mobile-first OfferDetail grid ordering
├── client/
│   ├── assets/
│   │   └── registry.ts            # NEW: Typed map of category studios, member portraits, empty-state art
│   ├── hooks/
│   │   ├── useFocusTrap.ts        # NEW: Accessible modal/drawer focus management & scroll lock
│   │   ├── useMember.ts           # Extracted from MemberContext.tsx (fixes ESLint warning)
│   │   └── useToast.ts            # Extracted from ToastContext.tsx (fixes ESLint warning)
│   ├── components/                # Refactored for zero inline styles + clay visual primitives
│   └── pages/                     # Route-level React.lazy() loaded inside App.tsx
└── public/
    └── assets/clay/               # Pre-rendered optimized WebP miniature studios, avatars, hero island
```

**Backend Impact:** Zero required changes to `src/worker/routes/*`, `src/worker/services/*`, `migrations/*`, or `wrangler.jsonc`. Optional cleanup (non-blocking): remove unused `src/worker/services/phase2-contracts.ts` and evaluate keeping vs. removing unused `drizzle-orm` dependency.

---

## 21. File-Level Implementation Map (Recommendation)

| Change Type | File Path | Exact Scope of Future Change |
|---|---|---|
| **Governance** | `AGENTS.md` | Amend Section B (with owner approval) to authorize Claymorphism visual direction while keeping ASD-STE100 & accessibility rules |
| **Fonts** | `index.html` | Swap Google Fonts link to `Bricolage Grotesque`, `Plus Jakarta Sans`, `IBM Plex Mono` |
| **Shared** | `src/shared/constants.ts`, `src/shared/schemas.ts` | Extract constant arrays out of `schemas.ts` so client bundle drops `zod` runtime |
| **Styles** | `src/styles/tokens.css`, `clay-surfaces.css`, `base.css`, `primitives.css`, `layout.css`, `features.css` | Replace tokens & surfaces with Sculpted Campus Studio Claymorphism; remove `body::before` turbulence filter; eliminate inline TSX styles |
| **Assets** | `public/assets/clay/*.webp`, `src/client/assets/registry.ts` | Add 18 consistent matte polymer clay WebP renders and typed asset lookup |
| **A11y / Hooks** | `src/client/hooks/useFocusTrap.ts`, `useMember.ts`, `useToast.ts` | Add focus trap for `Dialog`/`Drawer` and clean ESLint fast-refresh warnings |
| **UI Primitives** | `src/client/components/ui/{Button,IconButton,Badge,Monogram,Tabs,Dialog,Drawer,EmptyState,LoadingState}.tsx` | Apply clay surfaces, `Monogram` portrait support, WAI-ARIA arrow-key `Tabs`, focus-trapped overlays |
| **Navigation** | `src/client/components/navigation/{MainNavigation,MobileNavigation,MemberSwitcher}.tsx` | Clay top navbar, mobile clay dock, Character Passport drawer (zero inline styles) |
| **Marketplace** | `src/client/components/marketplace/{OfferCard,CategorySelector,MarketplaceFilters,OfferGrid}.tsx`, `src/client/pages/MarketplacePage.tsx` | Add Category Studio Shelf, affordability hint, dismissible active-persona strip; remove redundant `FeaturedOffer.tsx` |
| **Offer Detail** | `src/client/components/offer-detail/*`, `src/client/pages/OfferDetailPage.tsx` | Category studio header miniature + mobile-first Booking Dock grid ordering + tactile slot tiles |
| **Wallet** | `src/client/components/wallet/{WalletBalance,TransactionLedger,TransactionRow}.tsx`, `src/client/pages/WalletPage.tsx` | Surface all 4 stats including `totalRefunded`; sculpted Credit Vault + flat porcelain ledger |
| **Sessions** | `src/client/components/sessions/{SessionCard,SessionCalendar,SessionEmptyState}.tsx`, `src/client/pages/SessionsPage.tsx` | Inline 5-star quick-rating bar on completed cards; clay calendar board; remove inline styles |
| **Mentor Desk** | `src/client/components/mentor/{MentorOfferCard,MentorOverview,OfferForm}.tsx`, `src/client/pages/MentorDeskPage.tsx` | Merge slot utilization bar into `My Offers`, remove read-only `Offer Management` tab, clay-styled `OfferForm` |
| **Landing & Member** | `src/client/pages/{LandingPage,MemberSelectionPage}.tsx`, `src/client/App.tsx` | Hero Campus Island diorama, dynamic offer count, consistent 2-step reset confirmation on `/select-member`, `React.lazy` code splitting |
| **Motion** | `src/client/motion/gsap.ts` | Adapt hero entrance for diorama + coin float settle; keep `prefers-reduced-motion` and `gsap.context()` cleanup |

---

## 22. Phased Implementation Roadmap (Recommendation — Do Not Execute Yet)

### Phase A — Governance, Shared Split & Clay Design System Foundation
- **Objective:** Establish tokens, typography, clay surface utilities, accessibility hooks, and bundle optimization without altering business logic.
- **Scope:** Amend `AGENTS.md` (pending approval), extract `src/shared/constants.ts`, update `index.html` fonts, author `tokens.css` + `clay-surfaces.css` + `base.css`, add `useFocusTrap.ts`, extract context hooks, implement `React.lazy` routing in `App.tsx`.
- **Relevant Files:** `AGENTS.md`, `index.html`, `src/shared/constants.ts`, `src/shared/schemas.ts`, `src/styles/*`, `src/client/hooks/*`, `src/client/App.tsx`.
- **Dependencies:** Owner approval of this transformation report and `AGENTS.md` amendment.
- **Expected Results:** Clean compiling base theme, zero Zod runtime in client bundle, zero ESLint warnings.
- **Acceptance Criteria & Tests:** `npm run typecheck`, `npm run lint` (0 errors, 0 warnings), `npm test` (11/11 pass), client initial chunk verified smaller via `npm run build`.

### Phase B — Shared Clay UI Primitives & Navigation Shell
- **Objective:** Transform reusable UI primitives and the application shell with full keyboard accessibility.
- **Scope:** Redesign `Button`, `IconButton`, `Badge`, `Monogram`, `Tabs` (arrow-key nav), `Dialog` & `Drawer` (focus trap + scroll lock), `EmptyState`, `LoadingState`, `MainNavigation`, `MobileNavigation`, and `MemberSwitcher` (removing all inline styles).
- **Relevant Files:** `src/client/components/ui/*`, `src/client/components/navigation/*`, `src/styles/primitives.css`, `src/styles/layout.css`.
- **Dependencies:** Phase A.
- **Acceptance Criteria & Tests:** Keyboard-only walkthrough (Tab, Shift+Tab, Escape, Arrow keys) passes across navbar, tabs, dialog, and member drawer; WCAG AA contrast verified on all badge/button tones.

### Phase C — Clay Miniature Asset Pipeline & Registry
- **Objective:** Produce, optimize, and register the 18 cohesive matte-clay WebP visual assets.
- **Scope:** Generate/render 1 Hero Campus Island diorama, 6 Category Studio Miniatures, 5 Demo Member Clay Portraits, 3 How-It-Works vignettes, 2 Empty-State miniatures, and 1 Credit Coin/Seal under the exact isometric camera/light spec; compress to WebP/AVIF; wire `src/client/assets/registry.ts`.
- **Relevant Files:** `public/assets/clay/*`, `src/client/assets/registry.ts`.
- **Dependencies:** Phase A colour palette locked.
- **Acceptance Criteria & Tests:** Every asset verified `< 110 KB` (hero) / `< 28 KB` (studios) / `< 14 KB` (avatars), consistent top-left key light and matte clay material inspected side-by-side, explicit `width`/`height` set.

### Phase D — Core Application Experiences & IA Upgrades
- **Objective:** Transform all 7 pages and fix all audited UX defects while preserving 100% of backend integrations.
- **Scope:**
  - `LandingPage`: Hero diorama, live offer count, miniature How-It-Works track, clay Featured Skills, roll number ceramic plaque.
  - `MarketplacePage` & `OfferCard`: Category Studio Shelf, first-visit persona strip, affordability hint, remove redundant `FeaturedOffer.tsx`.
  - `OfferDetailPage` & `AvailableSlots`: Category studio header, mobile-first Booking Dock ordering, tactile slots, stamped confirmation ticket.
  - `WalletPage` & `WalletBalance`: Add `totalRefunded` to 4-stat Credit Vault + flat porcelain ledger + CSV export.
  - `SessionsPage` & `SessionCard`: Inline 5-star quick rating on completed sessions, clay 7-day calendar board.
  - `MentorDeskPage` & `OfferForm`: Consolidate slot meters into `My Offers`, remove read-only `Offer Management` tab, clay-styled `OfferForm`.
  - `MemberSelectionPage`: Sculpted portrait cards + 2-step reset confirmation matching drawer.
- **Relevant Files:** `src/client/pages/*`, `src/client/components/{marketplace,offer-detail,wallet,sessions,mentor}/*`, `src/styles/features.css`.
- **Dependencies:** Phases B & C.
- **Acceptance Criteria & Tests:** Full end-to-end manual walkthrough of `Discover → Book → Cancel → Refund → Create Offer → Complete → Earn → Rate → Reset` with zero visual or API regressions.

### Phase E — Motion Polish, Responsive Audit, Regression Suite & Production Deployment
- **Objective:** Refine GSAP micro-interactions, verify desktop/tablet/mobile rendering, run full automated regression tests, and deploy to Cloudflare Workers.
- **Scope:** Tune GSAP choreography for clay surfaces (hero diorama settle, booking seal press, numeric balance roll, card staggers) with `prefers-reduced-motion` verification; capture and inspect screenshots at `1440×900`, `768×1024`, and `390×844`; run `typecheck`, `lint`, `test`, `build`, `wrangler deploy`, and incognito live-URL QA; update `PROJECT_STATUS.md` and `README.md`.
- **Dependencies:** Phase D.
- **Acceptance Criteria & Tests:** `11/11` Vitest tests pass; zero console/network errors; zero horizontal overflow across all breakpoints; Lighthouse Accessibility `>= 95` and Performance `>= 90`; live Cloudflare production URL verified in incognito.

---

## 23. Risks, Dependencies and Unresolved Decisions

| Item | Severity | Details & Required Decision |
|---|---|---|
| **1. `AGENTS.md` Visual Direction Conflict** | **High (Blocker before Phase A)** | `AGENTS.md` Section B currently mandates *"Preserve the Time Exchange × Campus Dispatch visual direction."* Owner must confirm amending Section B to **Sculpted Campus Studio Claymorphism** before implementation starts. |
| **2. Consistent 3D Miniature Asset Production** | **High** | Generating 18 clay renders with mismatched lighting, camera angle, or glossiness will instantly look like an AI collage. **Decision needed:** Approve generating all 18 assets via a single strict isometric prompt/seed + Blender/color-grading pass (or Blender procedural clay scenes via `blender-mcp`) before UI wiring. |
| **3. Claymorphism Contrast & Boundary Discipline** | **Medium** | Soft clay-on-clay surfaces can fail WCAG 1.4.11 non-text contrast (`3:1`) if shadow-only edges are used. Mitigated by enforcing subtle `1px` warm-ink rim borders (`rgba(30,27,36,0.10–0.16)`) and `#C84728` terracotta button fills (`5.0:1`). |
| **4. Future Backend Scope (Explicitly Excluded from Redesign)** | **Info** | Editing/pausing existing offers, adding slots to existing offers, direct learner–mentor chat, and persistent achievement badges are **not supported by the current backend** and are kept out of scope unless approved as a separate Phase 3 backend milestone. |
| **5. Dead Dependency Cleanup (`drizzle-orm`)** | **Low** | `drizzle-orm` is installed but unused at runtime because services use atomic raw `D1Database` batches. **Decision needed:** Retain `src/worker/db/schema.ts` as typed documentation or remove `drizzle-orm` during Phase A cleanup. |
| **6. Student Roll Number (`VITE_STUDENT_ROLL_NUMBER`)** | **Low** | Remains configurable via environment variable; ensure roll number badge remains unmistakably legible in the new Claymorphism hero. |

---

## 24. Final Quality Acceptance Criteria

Before the eventual Claymorphism implementation can be declared complete, it must satisfy every gate below:

1. **Zero Functional Regressions:** All `11/11` Vitest business-rule and concurrency tests pass unmodified against local D1 (`npm test`), and all 19 API endpoints preserve their exact contracts.
2. **Complete Visual Cohesion:** All 7 pages, overlays, empty states, and 18 miniature clay assets share one unified light direction (top-left), matte polymer clay material, and ceramic colour hierarchy — with zero glassmorphism, zero neon rainbow gradients, and zero mixed pixel/flat illustration styles.
3. **Resolved UX Defects:** `WalletBalance` displays all 4 totals including `totalRefunded`; mobile `OfferDetailPage` places slot booking above peer reviews; `MentorDeskPage` eliminates the dead-end read-only tab; first-visit persona banner clearly indicates active demo member; `/select-member` uses consistent 2-step reset confirmation.
4. **Strict Accessibility:** WCAG AA contrast (`>= 4.5:1` text, `>= 3:1` boundaries), `>= 44×44px` mobile touch targets, focus-trapped `Dialog`/`Drawer`, arrow-key `Tabs`, and verified `prefers-reduced-motion: reduce` compliance.
5. **Performance Budget:** Initial client JS chunk reduced via `React.lazy` + `constants.ts` Zod extraction; total miniature WebP asset payload `< 400 KB`; zero layout shift (`CLS ≈ 0`) with explicit image dimensions; zero full-viewport SVG noise overdraw.
6. **Responsive Proof:** Inspected real screenshots across `1440×900`, `768×1024`, and `390×844` with zero horizontal overflow on every route.
7. **Live Production Proof:** Redeployed cleanly to Cloudflare Workers and verified end-to-end in an incognito browser session.
