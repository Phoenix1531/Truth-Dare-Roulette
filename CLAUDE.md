# Truth or Dare Roulette — Spin. Choose. Play.

Mobile-first party game web app: one phone, one group, one roulette wheel, a great question library.
Full product spec: [Truth or Dare Roulette.md](Truth%20or%20Dare%20Roulette.md) — read it before making product decisions.

## Stack (decided — differs from the spec's suggested stack)

| Layer | Choice |
|---|---|
| App | Next.js (App Router) + TypeScript — one monolith: UI + Route Handlers |
| Package manager | **pnpm only** — never npm/yarn |
| Database | MongoDB (official `mongodb` driver), `MONGODB_URI`, `MONGODB_DB`, `MONGODB_COLLECTION` in `.env.local` (user-provided hosted DB) |
| Styling | Custom design system in plain CSS (tokens in `src/styles/tokens.css`) — no Tailwind, no shadcn |
| Motion | GSAP (wheel spin, timelines) + Framer Motion (screen transitions, card reveals) |
| Validation | Zod |
| Wheel | SVG |
| Local persistence | localStorage (game state, question history) |

## Architecture

- `src/lib/game/` — **Game engine** (client): players, weighted fair selection, turn + question history.
- `src/lib/questions/` — **Question engine**: filtering by type/environment/difficulty/rating, exclusion of seen/skipped, exhaustion fallback. Pure functions, shared by client and API.
- `src/lib/db/` — Mongo client singleton, question repository, and `schema.ts` (the `$jsonSchema` validator + indexes — the source of truth for the stored shape; keep it in sync with `src/lib/questions/types.ts`).
- `src/data/seed-questions.ts` — curated seed library. Also the offline fallback when Mongo is unreachable.
- `src/app/api/questions` — GET approved questions (filtered), POST community submission (status `pending`).
- `src/app/play/` — the game flow (setup → environment → prefs → wheel → reveal → choice → question).
- `src/components/` — UI; `src/styles/` — design tokens + globals.
- `src/app/admin` + `src/app/api/admin/*` — admin panel (insights, question library, review queue). Hidden route: 15 taps on the home crown → `/api/admin/unlock` sets a 2-min signed pass; without it `/admin` and every admin endpoint are 404 (title included). Password (`ADMIN_PASSWORD` or `ADMIN_TOKEN`, 10+ chars; quote values starting with `#`) → fixed 10-min HMAC session. Login limits: 5/15 min per visitor, 30 failures/hour global lockout. Online-only: the service worker skips `/admin`, `/api/admin`, `/api/metrics`.
- `src/app/api/metrics/install` — install counter (`<collection>_metrics`), fed by `InstallTracker` once per device.

## Product rules to preserve

- No accounts for players. Single device. Must work with no network once questions are cached.
- No question repeats within a session (incl. skipped) unless the user disables uniqueness; notify on pool exhaustion.
- Environment mainly filters **dares**; truths are shared across environments.
- Community submissions are always `pending` until approved by an admin.
- Visual direction "Midnight Carnival": deep purple bg, electric violet, coral/pink, bright yellow, rounded type.

## Plan

One-day MVP. Priority: P0 gameplay (Phase 1) → Mongo question API (Phase 2) → submissions + admin moderation (Phase 3) → PWA/sound/haptics polish (Phase 4).

## Commands

```bash
pnpm dev        # dev server on :3000
pnpm build      # production build (also type-checks)
pnpm db:setup   # apply validator + indexes to the collection (idempotent)
pnpm seed       # db:setup + upsert src/data/seed-questions.ts (idempotent, keyed by seedId)
pnpm import:questions [dir]  # validate + add data/questions/*.json as APPROVED (skips existing by contentHash)
```
