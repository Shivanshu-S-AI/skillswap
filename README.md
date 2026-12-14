# SkillSwap — Campus Peer-to-Peer Time Exchange Platform

**Live Deployment:** [https://skillswap.alphatrendz99.workers.dev](https://skillswap.alphatrendz99.workers.dev)  
**Repository:** [https://github.com/Shivanshu-S-AI/skillswap](https://github.com/Shivanshu-S-AI/skillswap)  
**Design & Architecture Audit:** [`SKILLSWAP_DESIGN_TRANSFORMATION_REPORT.md`](./SKILLSWAP_DESIGN_TRANSFORMATION_REPORT.md)

> Peer-to-peer campus skill exchange backed by integer time credits, atomic Cloudflare D1 slot reservations, isolated per-visitor demo sandboxes, and a **Sculpted Campus Studio Claymorphism** UI powered by GSAP 3.

---

## 1. Project Overview

SkillSwap is a peer-to-peer skill exchange platform built for university campuses where students teach skills, learn from peers, and settle teaching time exclusively through integer time credits rather than money.

### Problem Solved
Campus students possess complementary technical, creative, language, and craft skills, yet ad-hoc peer tutoring frequently breaks down due to scheduling ambiguity, no-show cancellations, payment friction, or unequal reciprocity. SkillSwap solves this with an auditable credit ledger, bounded session costs, deterministic cancellation refunds, and concurrency-safe slot reservations.

### How Time-Credit Exchange Works
1. **Initial Allocation:** Every student member starts with **10 credits**, recorded as an immutable `initial_grant` entry in the wallet ledger.
2. **Discover & Book:** Learners browse peer offers (30- or 60-minute blocks priced between 1 and 5 credits) and reserve an open future slot. Credits are deducted atomically at booking time via a `booking_debit` ledger entry.
3. **Teach, Complete & Earn:** Once a session's scheduled start time has passed, the mentor marks the session completed, transferring the session's credit value into the mentor's ledger via a `teaching_credit` entry.
4. **Cancel & Refund:** If a learner cancels at least 2 hours before start, 100% of credits are refunded and the slot reopens; cancellations within 2 hours refund `floor(cost / 2)`.
5. **Review:** Learners submit a single 1–5 rating on completed sessions, immediately updating the offer's average rating across the marketplace.

---

## 2. Features

### Core Modules
1. **Skill Marketplace (`/app/marketplace`)**
   - Combined live search (offer title and mentor name), category filtering (`Systems`, `Design`, `Data`, `Languages`, `Music`, `Craft`), proficiency filtering (`Beginner`, `Intermediate`, `Advanced`), and sorting (`Dispatch Order`, `Rating: High to Low`, `Cost: Low to High`, `Cost: High to Low`).
   - Layout-independent `OfferCard` supporting asymmetric editorial grid and compact ticket ledger views.
   - Explicit `Fully Booked` and `Your Offer` indicators backed by server-enforced booking guards.
2. **Credit Wallet & Ledger (`/app/wallet`)**
   - Ledger-derived credit balance (`SUM(amount_credits)`) inside a 4-counter Credit Vault displaying **Granted**, **Earned**, **Refunded**, and **Spent** totals (`Granted + Earned + Refunded - Spent === Balance`).
   - Filterable transaction history (`Initial Grant`, `Booking Debit`, `Booking Refund`, `Teaching Credit`) where booking-related entries link directly to their booking code and offer.
   - Append-only ledger integrity backed by partial unique indexes preventing duplicate grants, debits, refunds, or earnings.
3. **Session Booking Engine (`/app/offers/:offerId`)**
   - Full skill, mentor, rating, and peer review view with a category studio miniature header and an interactive future-slot picker (ordered above reviews on mobile viewports).
   - Atomic Cloudflare D1 `DB.batch(...)` booking enforcing all six booking restrictions server-side.
   - Stamped booking confirmation ticket showing unique `BK-XXXXXX` code, deducted cost, updated balance, and link to My Sessions.
4. **My Sessions (`/app/sessions`)**
   - Dedicated `Booked`, `Completed`, and `Cancelled` status tabs with real database counts and clay empty-studio artwork.
   - Learner cancellation dialog previewing the exact server refund policy (`100%` vs `50%` rounded down) before confirming.
   - Inline 1–5 star quick-rating bar directly on completed session cards, locking after a single submission.
5. **Teaching Studio / Mentor Desk (`/app/mentor`)**
   - Overview metrics (active offers, open slots, incoming bookings, weighted average rating).
   - Consolidated into three actionable tabs: **My Offers** (with inline clay `OPEN SLOTS` utilization meters), **Incoming Bookings** (sorted chronologically by session start time with mentor **Mark Completed** controls), and **Publish Offer** (a validated form with a multi-slot future date/time builder).
6. **Demo Workspace & Member Management (`/select-member` + Header Drawer)**
   - Publicly accessible without sign-in.
   - Server-managed `HttpOnly` cookie (`skillswap_ws`) provisions an isolated demo workspace per browser visitor so one visitor cannot mutate another visitor's data.
   - Active member switching persists server-side in `workspaces.active_member_id`, and **Reset Demo Workspace** atomically restores the initial 5 members, 10 credits each, 14 offers, 39 slots, 0 bookings, and 30 ratings.

### Implemented Optional Enhancements
- **7-Day Calendar View (`/app/sessions`):** Toggle between list view and a 7-day dispatch calendar strip for booked sessions.
- **Category-Based Recommendations (`/app/marketplace`):** Displays a `Recommended for You` strip of open, non-owned offers matching categories the active member has previously booked.
- **Wallet Ledger CSV Export (`/api/wallet/export.csv`):** One-click RFC 4180 CSV download of the active member's complete wallet ledger.

---

## 3. Technology Stack

| Layer | Technology | Role |
|---|---|---|
| Frontend UI | **React 19** | Component-driven interface and state management |
| Language | **TypeScript 5.9 (strict)** | End-to-end static typing across shared schemas, client, and worker |
| Build & Dev | **Vite 7 + `@cloudflare/vite-plugin`** | Fast HMR client builds and local `workerd` Worker runtime emulation |
| Routing | **React Router 7** | Declarative client-side routing and URL-synced marketplace filters |
| Backend API | **Hono 4** | Lightweight edge HTTP router and middleware running inside Cloudflare Workers |
| Edge Runtime | **Cloudflare Workers + Static Assets** | Single deployment serving `/api/*` via Worker and SPA via edge static assets |
| Database | **Cloudflare D1 (SQLite)** | Serverless relational database with SQL migrations and atomic `DB.batch(...)` |
| Schema Modeling | **Drizzle ORM** | Typed relational schema mirror (`src/worker/db/schema.ts`) alongside SQL migrations |
| Validation | **Zod 4** | Shared strict validation schemas for API queries, params, and mutation payloads |
| Animation | **GSAP 3 + CSS** | Scoped hero, ticket stamp, scroll reveal, and balance transitions respecting reduced motion |
| Testing | **Vitest + Wrangler `getPlatformProxy`** | Automated integration and concurrency tests against local `workerd` D1 |

---

## 4. Architecture

SkillSwap runs as a single Cloudflare Worker deployment using `@cloudflare/vite-plugin` and Workers Static Assets (`not_found_handling: "single-page-application"`, `run_worker_first: ["/api/*"]`).

```mermaid
flowchart LR
  Browser["Browser (React SPA + GSAP)"]
  Assets["Cloudflare Workers Static Assets"]
  Worker["Hono Worker (/api/*)"]
  Middleware["Workspace Cookie Middleware (skillswap_ws)"]
  Zod["Zod Request Validation"]
  Services["Domain Rules & Services"]
  D1["Cloudflare D1 (SQLite Primary)"]

  Browser -->|"Static Routes (/, /app/*)"| Assets
  Browser -->|"JSON API (/api/* + HttpOnly Cookie)"| Worker
  Worker --> Middleware
  Middleware --> Zod
  Zod --> Services
  Services -->|"Atomic DB.batch(...) + Constraints"| D1
```

### Key Architectural Boundaries
- **Frontend separation:** Pages (`src/client/pages/`) compose independent feature components (`src/client/components/<domain>/`) and shared UI primitives (`src/client/components/ui/`). Visual styles live strictly in `src/styles/`.
- **Backend layering:** Routes (`src/worker/routes/`) handle HTTP parsing and Zod validation; domain rules (`src/worker/domain/rules.ts`) compute refunds, time checks, and IDs; services (`src/worker/services/`) execute workspace-scoped SQL and atomic `DB.batch(...)` transactions.
- **Workspace isolation & authorization:** `workspaceMiddleware` reads or creates an `HttpOnly`, `SameSite=Lax` `skillswap_ws` cookie tied to a UUID row in `workspaces`. Every member-scoped read and mutation derives the acting member from `workspaces.active_member_id` in D1 rather than trusting client-supplied member IDs.

---

## 5. Database Design

All tables live in Cloudflare D1 via sequential migrations (`migrations/0001_init.sql` and `migrations/0002_phase2_workspaces.sql`) and are scoped by `workspace_id` with `ON DELETE CASCADE` from `workspaces(id)`.

| Table | Purpose | Key Columns & Constraints |
|---|---|---|
| `workspaces` | Isolated per-visitor demo state | `id` (PK UUID), `active_member_id`, `created_at`, `updated_at` |
| `members` | Demo campus student identities | PK `(workspace_id, id)`, UNIQUE `(workspace_id, handle)`, `name`, `department`, `year_label`, `avatar_code`, `accent_color` |
| `offers` | Published peer teaching offers | PK `(workspace_id, id)`, UNIQUE `(workspace_id, serial_code)`, `mentor_id` FK, `category` CHECK, `level` CHECK, `duration_minutes IN (30, 60)`, `credit_cost BETWEEN 1 AND 5` |
| `slots` | Time blocks belonging to an offer | PK `(workspace_id, id)`, UNIQUE `(workspace_id, offer_id, starts_at)`, CHECK `(ends_at > starts_at)`, `status IN ('open','reserved','booked','cancelled')` |
| `bookings` | Learner-mentor session contracts | PK `(workspace_id, id)`, UNIQUE `(workspace_id, booking_code)`, CHECK `(mentor_id <> learner_id)`, partial UNIQUE `uq_bookings_active_slot` on `(workspace_id, slot_id) WHERE status IN ('booked','completed')` |
| `slot_reservations` | Active concurrency lock per slot | PK `(workspace_id, id)`, UNIQUE `(workspace_id, slot_id)`, `booking_id` FK — deleted atomically on cancellation so slots reopen cleanly |
| `wallet_entries` | Immutable double-checkable credit ledger | PK `(workspace_id, id)`, UNIQUE `(workspace_id, entry_code)`, `category`, `amount_credits`, partial UNIQUE indexes preventing duplicate `initial_grant` or duplicate `(booking_id, category, member_id)` entries |
| `ratings` | Peer reviews (seeded + post-session) | PK `(workspace_id, id)`, `score BETWEEN 1 AND 5`, partial UNIQUE `uq_ratings_booking` on `(workspace_id, booking_id) WHERE booking_id IS NOT NULL` |

---

## 6. Business Rules

All business rules are enforced server-side in the Worker services and reinforced with D1 database constraints:

1. **Initial Credits:** Every demo member receives exactly **10 credits** via a single `initial_grant` wallet ledger entry.
2. **Bounded Session Cost:** Offers must cost an integer between **1 and 5 credits** and last **30 or 60 minutes**.
3. **Active Booking Cap:** A learner may hold at most **3 active (`booked`) bookings** simultaneously.
4. **One Learner per Slot:** Only one active booking can hold a given slot (`UNIQUE` on `slot_reservations` + partial `UNIQUE` on `bookings`).
5. **No Overlapping Sessions:** A learner cannot book a slot whose `[starts_at, ends_at)` interval overlaps any of their existing `booked` sessions.
6. **No Self-Booking:** Mentors cannot book their own offers (`mentor_id <> learner_id` enforced in both service logic and SQL `CHECK`).
7. **Future Slots Only:** Past slots cannot be booked, and newly created offers must contain at least one valid future slot.
8. **Two-Hour Cancellation Refund Policy:** Using server time, cancelling at least 2 hours before session start refunds **100%** of the booking cost; cancelling less than 2 hours before start refunds **`floor(bookingCost / 2)`**. Cancelling releases the slot back to `'open'`.
9. **Post-Start Mentor Payout:** Mentors can mark a `booked` session `completed` only after its scheduled start time has passed, crediting `+bookingCost` to the mentor's ledger. Cancelled or already-completed sessions cannot be completed.
10. **Single Post-Completion Rating:** Learners may submit exactly **one rating (1–5)** per `completed` booking; ratings on `booked` or `cancelled` bookings and duplicate ratings are rejected.

---

## 7. Installation and Setup

### Prerequisites
- Node.js `>= 20` (tested on Node `v26.8.2`)
- npm `>= 10`
- Cloudflare account (only required for remote deployment; local development runs offline via Wrangler's local D1 simulator)

### Quick Launch (macOS One-Click)

Double-click `run.command` in Finder (or run `./run.command` in Terminal). It automatically verifies Node/npm, installs dependencies if needed, applies local D1 migrations and idempotent seed data, launches the Vite + Cloudflare Workers dev server on `http://localhost:5173`, and opens your browser once `/api/health` responds.

### Manual Local Setup Steps

```bash
# 1. Install dependencies
npm install

# 2. Configure optional student roll number for the landing page hero
cp .env.example .env.local
# Edit .env.local and set VITE_STUDENT_ROLL_NUMBER=<your-roll-number>

# 3. Apply D1 SQL migrations and idempotent reference seed locally
CI=true npm run db:setup:local

# 4. Start Vite + Cloudflare Workers local runtime (workerd + local D1)
npm run dev
```

Open `http://localhost:5173`. Each browser session automatically receives an isolated seeded workspace via the `skillswap_ws` cookie.

### Verified Package Scripts
- `npm run dev` — Run Vite + Cloudflare Workers dev server locally
- `npm run typecheck` — Run strict TypeScript check (`tsc -b --noEmit`)
- `npm run lint` — Run ESLint across all TypeScript/TSX files
- `npm test` — Run the Vitest integration and concurrency test suite
- `npm run build` — Typecheck and build production Worker + client static assets
- `npm run cf-typegen` — Regenerate `worker-configuration.d.ts` from `wrangler.jsonc`
- `npm run db:migrate:local` / `npm run db:migrate:remote` — Apply D1 migrations
- `npm run db:seed:local` / `npm run db:seed:remote` — Execute idempotent `db/seed.sql`
- `npm run deploy:dry-run` — Validate production Worker bundle locally
- `npm run deploy` — Build and deploy to Cloudflare Workers

---

## 8. Cloudflare Deployment

1. **Authenticate Wrangler:**
   ```bash
   npx wrangler login
   ```
2. **Create a remote D1 database** (already provisioned for this deployment as `skillswap-db`, ID `1d56b84c-f146-4511-91c9-798e9cedb6d5`):
   ```bash
   npx wrangler d1 create skillswap-db
   ```
3. **Bind the database** in `wrangler.jsonc` under `d1_databases[0].database_id` (binding name `DB`) and regenerate Worker types:
   ```bash
   npm run cf-typegen
   ```
4. **Apply remote migrations and seed:**
   ```bash
   CI=true npm run db:migrate:remote
   npm run db:seed:remote
   ```
5. **Build and deploy** (optionally passing `VITE_STUDENT_ROLL_NUMBER` at build time):
   ```bash
   VITE_STUDENT_ROLL_NUMBER=<your-roll-number> npm run deploy
   ```
6. **Verify live deployment:** Open the deployed `workers.dev` URL in an incognito window, confirm `/api/health` returns `{"ok":true,"data":{"status":"ok","phase":2,"database":"connected"}}`, test booking a slot, reload to verify persistence, and test cancelling/resetting the workspace.

---

## 9. Project Structure

```text
SkillSwap/
├── AGENTS.md                         # Permanent engineering, copy (ASD-STE100), and Claymorphism rules
├── PROJECT_STATUS.md                 # Completed phases, transformation summary, tests, deployment log
├── README.md                         # Developer technical documentation
├── SKILLSWAP_DESIGN_TRANSFORMATION_REPORT.md # Complete 24-section Claymorphism architecture & audit report
├── run.command                       # One-click macOS local launcher (migrate, seed, start server, open browser)
├── public/
│   ├── favicon.svg                   # Sculpted terracotta clay vector favicon + PNG / Apple Touch variants
│   └── assets/clay/                  # 15 pre-rendered matte polymer clay isometric WebP miniatures (118 KB total)
├── wrangler.jsonc                    # Cloudflare Workers, Static Assets, Observability, D1 config
├── worker-configuration.d.ts         # Auto-generated Cloudflare Env types (`wrangler types`)
├── vite.config.ts                    # Vite + React + @cloudflare/vite-plugin config
├── vitest.config.ts                  # Vitest test configuration
├── migrations/
│   ├── 0001_init.sql                 # Phase 1 base relational schema
│   └── 0002_phase2_workspaces.sql    # Phase 2 workspace isolation & concurrency indexes
├── db/
│   └── seed.sql                      # Idempotent reference dataset for local/remote D1
├── tests/
│   └── skillswap.test.ts             # Automated business-rule, ledger, isolation & concurrency tests
└── src/
    ├── shared/
    │   ├── constants.ts              # Zero-runtime-dependency domain constants & enums (client-safe)
    │   ├── schemas.ts                # Shared Zod schemas (worker API validation)
    │   └── types.ts                  # Shared API and DTO TypeScript interfaces
    ├── styles/
    │   ├── tokens.css                # Replaceable Claymorphism design tokens
    │   ├── clay-surfaces.css         # Raised clay, recessed wells, flat porcelain table & dock utilities
    │   ├── base.css                  # Typography, warm alabaster canvas, reduced motion
    │   ├── primitives.css            # Tactile buttons, badges, tabs, dialogs, drawers, clay inputs
    │   ├── layout.css                # Shell, floating segmented desktop nav, floating mobile clay dock
    │   └── features.css              # Hero diorama, category studio shelf, offer variants, vault, calendar
    ├── worker/
    │   ├── index.ts                  # Hono entrypoint, structured logging, error mapping
    │   ├── db/
    │   │   ├── client.ts             # Drizzle D1 client helper
    │   │   ├── schema.ts             # Drizzle schema definitions
    │   │   └── seed-data.ts          # Canonical workspace seed dataset & relative slot generator
    │   ├── domain/rules.ts           # Refund math, time checks, crypto codes, ServiceError
    │   ├── lib/http.ts               # Standardized ApiSuccess / ApiError helpers
    │   ├── middleware/
    │   │   └── workspace.middleware.ts # HttpOnly workspace cookie & automatic isolated seeding
    │   ├── routes/
    │   │   ├── health.routes.ts
    │   │   ├── workspace.routes.ts
    │   │   ├── members.routes.ts
    │   │   ├── offers.routes.ts
    │   │   ├── bookings.routes.ts
    │   │   └── account.routes.ts
    │   └── services/
    │       ├── workspace.service.ts
    │       ├── members.service.ts
    │       ├── offers.service.ts
    │       ├── wallet.service.ts
    │       ├── sessions.service.ts
    │       └── bookings.service.ts
    └── client/
        ├── main.tsx & App.tsx        # App bootstrap and React.lazy code-split route table
        ├── assets/registry.ts        # Typed mapping for clay hero, steps, categories & member portraits
        ├── api/client.ts             # Typed fetch client (`credentials: "same-origin"`)
        ├── context/                  # MemberContext & ToastContext providers
        ├── hooks/                    # useMember, useToast, useFocusTrap, useMagneticClay
        ├── lib/                      # Roll number config & date/label formatters
        ├── motion/gsap.ts            # Scoped GSAP timelines, ScrollTrigger, count-up, stamps, fine-pointer guards
        ├── components/               # ui/, motion/ (ClayStage3D, ClayTiltCard, MagneticLink, StudioClayCursor), navigation/, marketplace/, offer-detail/, wallet/, sessions/, mentor/
        └── pages/                    # LandingPage, MemberSelectionPage, MarketplacePage, OfferDetailPage, WalletPage, SessionsPage, MentorDeskPage
```

---

## 10. API Documentation

All JSON endpoints return `{ ok: true, data, meta? }` on success and `{ ok: false, error: { code, message, details? } }` on error. All application routes operate within the visitor's server-managed `skillswap_ws` cookie workspace.

| Method | Route | Purpose | Parameters / Body | Key Validation & Status Codes |
|---|---|---|---|---|
| `GET` | `/api/health` | Worker & D1 health check | — | `200` connected, `503` DB error |
| `GET` | `/api/workspace` | Fetch active workspace, active member, and member list | — | `200`; sets `skillswap_ws` cookie on first visit |
| `POST` | `/api/workspace/member` | Switch active demo member | `{ memberId }` | `200`; `400` invalid ID, `404` unknown member |
| `POST` | `/api/workspace/reset` | Atomically restore workspace to initial seed state | — | `200` with reset `WorkspaceState` |
| `GET` | `/api/members` | List demo members with live balances & offer counts | — | `200` |
| `GET` | `/api/members/:id` | Fetch single member profile | `:id` | `200`, `404` |
| `GET` | `/api/offers` | List, search, filter, and sort active offers | `?q=&category=&level=&sort=&featured=&mentorId=` | `200`, `400` invalid filter enum |
| `GET` | `/api/offers/recommended` | Fetch recommended open offers from booked categories | — | `200` |
| `POST` | `/api/offers` | Publish a new skill offer with future slots as active member | `{ title, summary, category, level, durationMinutes, creditCost, slots[] }` | `201`; `400` empty title, invalid enum, cost not 1–5, duration not 30/60, empty/past/duplicate slots |
| `GET` | `/api/offers/:id` | Fetch offer detail, mentor profile, slots, and peer reviews | `:id` | `200`, `404` |
| `GET` | `/api/offers/:id/slots` | Fetch slots for a specific offer | `:id` | `200`, `404` |
| `GET` | `/api/wallet` | Fetch active member's balance, totals, and ledger entries | `?category=` | `200`, `400` invalid category |
| `GET` | `/api/wallet/export.csv` | Download active member's wallet ledger as CSV | — | `200` (`text/csv`) |
| `GET` | `/api/sessions` | Fetch active learner's sessions and status counts | `?status=booked\|completed\|cancelled` | `200`, `400` |
| `GET` | `/api/mentor` | Fetch active mentor's offers, incoming bookings (by start time), and stats | — | `200` |
| `POST` | `/api/bookings` | Atomically reserve a slot and deduct credits | `{ offerId, slotId, note? }` | `201`; `404` missing slot; `409` `SELF_BOOKING_FORBIDDEN`, `SLOT_IN_PAST`, `SLOT_OCCUPIED`, `MAX_ACTIVE_BOOKINGS`, `OVERLAPPING_BOOKING`, `INSUFFICIENT_CREDITS` |
| `POST` | `/api/bookings/:id/cancel` | Cancel learner's booked session, release slot, issue refund | `:id` | `200`; `403` not learner; `409` `BOOKING_COMPLETED`, `BOOKING_ALREADY_CANCELLED` |
| `POST` | `/api/bookings/:id/complete` | Mark mentor's passed session completed and credit mentor | `:id` | `200`; `403` not mentor; `409` `SESSION_NOT_STARTED`, `BOOKING_CANCELLED`, `BOOKING_ALREADY_COMPLETED` |
| `POST` | `/api/bookings/:id/rating` | Submit single 1–5 rating for learner's completed session | `{ score, comment? }` | `201`; `403` not learner; `409` `RATING_NOT_ALLOWED`, `ALREADY_RATED` |

*(Authorized compatibility routes `/api/members/:id/wallet`, `/api/members/:id/sessions`, and `/api/members/:id/mentor` also exist and return `403 FORBIDDEN` if `:id` does not match the server-side active member.)*

---

## 11. Testing

Run the full automated test suite with:

```bash
npm test
```

The test suite (`tests/skillswap.test.ts`) boots a real isolated local Cloudflare D1 database via Wrangler's `getPlatformProxy`, applies both SQL migrations, and exercises the actual Hono HTTP application end-to-end across:

- **All 18 business-rule scenarios:** 3-credit booking balance check (`10 → 7`), insufficient credits rejection (`4 < 5`), self-booking rejection, occupied & past slot rejection, 4th active booking rejection, overlapping booking rejection, 5-hour full refund + slot release & rebooking, 1-hour 50% refund (`floor(3/2) = 1`), completed-session cancel rejection, pre-start completion rejection, post-start mentor completion payout (`10 → 13`), duplicate completion rejection, completed-session rating + marketplace average recalculation, duplicate rating rejection, invalid/no-slot offer rejection + valid offer creation, refresh persistence, member switching & `403` isolation, cross-visitor workspace isolation, CSV export, and atomic workspace reset.
- **All 4 concurrency race tests:** 5 simultaneous parallel requests each for booking the same slot, cancelling the same booking, completing the same session, and rating the same booking — asserting exactly 1 success, 4 `409` rejections, zero duplicate ledger entries, and exact wallet reconciliation (`SUM(amount_credits) === balanceCredits`).

---

## 12. Demo Instructions

1. **Enter the app:** Open `/` and click **Explore Skills** or **Enter SkillSwap** (no sign-in required).
2. **Select or switch demo members:** Use `/select-member` or click the active member chip in the top-right header to open the **Demo Workspace** drawer and switch between Ananya Rao, Dev Kulkarni, Meera Sen, Rohan Verma, and Kabir Nair.
3. **Test the learner workflow:**
   - Browse `/app/marketplace`, filter by category/level/sort, and open an offer owned by another member (e.g., `Swiss Editorial Grid Systems`).
   - Select an open future slot, add an optional note, and click **Book Session**. Observe the stamped booking ticket and updated header balance.
   - Visit `/app/wallet` to inspect the `Booking Debit` row linked to the booking code or export CSV.
   - Visit `/app/sessions` to toggle the 7-day calendar view or test **Cancel Booking** with the refund preview dialog.
4. **Test the mentor workflow:**
   - Open `/app/mentor`, switch to **Create Offer**, add future slots, and click **Publish Offer**.
   - Switch to another demo member to book your newly published offer, then switch back to inspect **Incoming Bookings** sorted by start time.
5. **Reset the demo:** Open the **Demo Workspace** drawer (or `/select-member`) and click **Reset Demo Workspace → Confirm Reset** to atomically restore all 5 members to 10 credits, initial 14 offers, 39 slots, and empty booking history.

---

## 13. Design System

SkillSwap uses the **Sculpted Campus Studio Claymorphism** visual language — combining tactile matte porcelain clay surfaces, disciplined top-left studio lighting, and pre-rendered isometric clay skill miniatures while keeping data tables and ledger forms crisp and flat for high readability:

- **Palette (`src/styles/tokens.css` & `src/styles/clay-surfaces.css`):** Warm alabaster studio canvas (`#FBF8F3`), matte porcelain raised clay vessels (`#FFFFFF` / `#FAF5EC`), recessed clay input wells (`#F0EAE0`), deep studio charcoal ink (`#1F1C18`), terracotta primary action (`#C84728`), studio cobalt focus/active accent (`#3D4DB7`), sage credit highlights (`#246A4D`), and warm ochre ratings (`#A16207`).
- **Typography:** `Bricolage Grotesque` for expressive display headings, `Plus Jakarta Sans` for UI copy, and `IBM Plex Mono` (`tabular-nums`) for serial numbers, slot times, and credit amounts.
- **Miniature Clay Assets (`public/assets/clay/`):** 15 cohesive pre-rendered WebP assets (118 KB total) covering the isometric Campus Island hero diorama, Discover/Exchange/Earn step vignettes, all 6 Category Studio tiles (`Systems`, `Design`, `Data`, `Languages`, `Music`, `Craft`), member portraits, and the calm empty-studio study table.
- **Website copy:** Written in **ASD-STE100 Technical Simplified English** (minimal words, titles over paragraphs, graphical indicators).
- **Motion & Tactile Pointer Physics (`src/client/motion/gsap.ts` & `src/client/components/motion/`):**
  - Scoped GSAP timelines (`gsap.context()` with automatic unmount cleanup) for hero reveals, diorama settlement, confirmation stamps, restrained numeric balance transitions, and card staggers.
  - **`ClayStage3D`:** Multi-plane `preserve-3d` pointer tilt (`gsap.quickTo()`) on the Landing hero island diorama with elevated `translateZ(26px)` floating plaques and warm matte studio light tracking.
  - **`ClayTiltCard`:** Subtle `±3.5°` 3D tilt, counter-shifted miniature depth (`[data-clay-depth]`), warm surface sheen, and elastic squash-press feedback across `OfferCard`, character cards, and How-It-Works step cards.
  - **`useMagneticClay` / `MagneticLink`:** Soft clay magnetic pull (`6px` outer / `3px` inner depth) and thumb-press rebound on primary CTAs.
  - **`StudioClayCursor`:** Desktop fine-pointer-only warm clay light-ring follower preserving the native OS cursor while morphing into compact `Inspect ↗` / `Select` pills and magnetic halos.
  - All motion automatically disables on touch devices (`pointer: coarse`) and when `prefers-reduced-motion: reduce` is active.

---

## 14. Evaluation and Limitations

### Implemented Functionality
- Complete Phase 1 and Phase 2 core requirements across Marketplace, Wallet, Atomic Booking Engine, My Sessions (Cancel + Rate), Mentor Desk (Create Offer + Incoming Bookings + Complete Session), Isolated Visitor Workspaces, Reset Demo, Automated + Concurrency Test Suite, and live Cloudflare Workers production deployment.
- Three optional enhancements: 7-day session calendar view, category-based marketplace recommendations, and wallet CSV export.

### Optional Enhancements Not Implemented
- Mentor leaderboard based on completed sessions.
- Dark mode theme toggle.

### Known Limitations & Future Improvements
- **Student Roll Number configuration:** `VITE_STUDENT_ROLL_NUMBER` is left intentionally unset in `.env.example` so no personal roll number is fabricated; set it before building to display a specific roll number on the landing page hero and footer.
- **Workspace retention cleanup:** Isolated visitor workspaces persist indefinitely in D1; a scheduled Cloudflare Workers Cron Trigger could prune stale inactive demo workspaces older than 30 days.

---

## 15. Credits and Project Information

- **Project:** SkillSwap — Campus Peer-to-Peer Time Exchange
- **Student Roll Number Configuration:** Controlled via the `VITE_STUDENT_ROLL_NUMBER` environment variable (see `.env.example`); no personal roll number or student details have been invented.
- **Demo Data:** All 5 campus members, 14 offers, and 30 historical ratings are strictly fictional.
