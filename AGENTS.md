# SkillSwap — Project Rules (AGENTS.md)

Permanent rules governing Phase 1 and Phase 2 of SkillSwap. Preserve and follow these rules on every change.

---

## A. Language and Content

Use **ASD-STE100 Technical Simplified English** for all user-facing text.

- Use the minimum number of words.
- Prefer titles over descriptions.
- Avoid unnecessary explanatory paragraphs.
- Do not repeat information.
- Use icons, symbols, numbers, and graphical elements wherever practical.
- Rarely combine an icon with explanatory text.
- Prefer a clear graphical representation over unnecessary text.
- Use descriptions only when required for understanding.
- Keep buttons, labels, navigation, and notifications short.
- Never use filler text or generic marketing paragraphs.

### Accessibility (Mandatory)

- Every icon-only control must have an accessible name (`aria-label` or visually hidden text).
- All interactive controls must support full keyboard navigation and visible focus rings.
- Maintain WCAG AA contrast (`>= 4.5:1` for body text, `>= 3:1` for large text and UI boundaries).
- Respect `prefers-reduced-motion` across all GSAP and CSS animations.

---

## B. Design and Development

- Follow the **Sculpted Campus Studio Claymorphism** visual direction (warm alabaster studio canvas, matte porcelain raised clay vessels, recessed clay input wells, flat porcelain data tables, consistent top-left key light, terracotta primary CTA, cobalt focus accents, `Bricolage Grotesque` display, `Plus Jakarta Sans` UI, `IBM Plex Mono` tabular numerals, and cohesive pre-rendered isometric clay miniatures).
- Keep visual styles strictly separate from business logic (avoid React inline `style={{ ... }}` for layout and theming).
- Build reusable, independent components with explicit props.
- Use centralized CSS design tokens (`src/styles/tokens.css` and `src/styles/clay-surfaces.css`) for colours, typography, spacing, radii, borders, shadows, and motion.
- Avoid hardcoded styling scattered across components.
- Keep the theme replaceable without rebuilding feature components.
- Keep layouts independent of individual feature components (e.g., `OfferCard` supports multiple layout variants without changing its data contract).
- Ensure mobile and desktop compatibility across all routes.
- Avoid unnecessary dependencies and abstractions.
- Never introduce non-functional controls or buttons that appear active while doing nothing.
- Do not create vertical flowcharts made of 1–3 word nodes.

---

## C. Architecture and Data Integrity

- Stack: React + TypeScript + Vite + React Router (frontend), Hono on Cloudflare Workers (backend), Cloudflare Workers Static Assets, Cloudflare D1 + Drizzle ORM, Zod validation, GSAP + CSS animations.
- Do not introduce Express, a separate Node.js server, or MongoDB.
- Do not use `localStorage` as the primary database. Only store temporary UI preferences and the selected demo member ID in `localStorage`.
- Never put business-critical validation only in the frontend; validate all inputs with Zod on the Worker API and enforce invariants with D1 constraints.
- Cloudflare D1 does not support interactive Worker-side `BEGIN` / `COMMIT` transactions. Design Phase 2 state mutations around atomic `DB.batch(...)`, conditional SQL updates, `UNIQUE` constraints, and `CHECK` constraints.
- Generate Worker binding types via `wrangler types` rather than hand-writing `Env`.

---

## D. Project Execution

- This project has exactly **TWO** development phases.
- Complete only the scope assigned to the current phase.
- Maintain `PROJECT_STATUS.md` with completed features, remaining work, known issues, and verification results.
- Update project documentation whenever architecture changes.
- Inspect existing files before creating replacements.
- Never silently remove existing features.
