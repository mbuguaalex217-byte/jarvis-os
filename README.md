# Jarvis OS

A personal AI operating system — one assistant that reads PDFs, browses the web, manages your calendar, searches your email, drafts documents, chats with memory, and listens/speaks with voice.

Built with **Next.js 15 · React 19 · TypeScript · Tailwind CSS · Prisma · PostgreSQL · NextAuth v5**.

> ⚠️ **A note on honesty, up front:** this is a real, fully-coded application, not a mockup. Two things are intentionally conservative: the **terminal module** is disabled by default (allowlist-only, admin-only, fully audited — see [Security model](#security-model)), and **email search** runs against a local, seedable store rather than a live inbox (a real Gmail/IMAP sync is on the [roadmap](#roadmap) and needs your own OAuth credentials to enable safely). Everything else — chat, memory, PDFs, browsing, calendar, documents, voice, auth, RBAC, dashboards — is fully implemented and working.

## Table of contents

- [Architecture](#architecture)
- [Feature list](#feature-list)
- [Screenshots](#screenshots)
- [Setup guide](#setup-guide)
- [Security model](#security-model)
- [API documentation](#api-documentation)
- [Testing](#testing)
- [Deployment](#deployment)
- [Roadmap](#roadmap)

## Architecture

```
                         ┌─────────────────────────┐
                         │        Browser           │
                         │  (React 19 / Tailwind)    │
                         └────────────┬─────────────┘
                                      │ HTTPS
                         ┌────────────▼─────────────┐
                         │   Next.js 15 App Router   │
                         │  ┌──────────┬───────────┐ │
                         │  │  Pages   │  Middleware│ │  ← RBAC route guards
                         │  │ (SSR/RSC)│  (auth.ts) │ │
                         │  └──────────┴───────────┘ │
                         │  ┌───────────────────────┐ │
                         │  │   /api/v1/* (REST)     │ │
                         │  └──────────┬────────────┘ │
                         └─────────────┼──────────────┘
                                       │
              ┌────────────────────────┼─────────────────────────┐
              │                        │                          │
      ┌───────▼────────┐   ┌───────────▼───────────┐   ┌──────────▼─────────┐
      │  NextAuth v5     │   │   AI Adapter (lib/ai) │   │  Guarded Terminal    │
      │  (JWT sessions,  │   │  Anthropic API  ──or── │   │  (allowlist, audit,  │
      │  Credentials)    │   │  offline fallback      │   │  OFF by default)     │
      └───────┬──────────┘   └───────────────────────┘   └──────────┬──────────┘
              │                                                      │
              └───────────────────────┬──────────────────────────────┘
                                       │
                             ┌─────────▼──────────┐
                             │   Prisma ORM         │
                             │  (pg driver adapter)  │
                             └─────────┬────────────┘
                                       │
                             ┌─────────▼──────────┐
                             │     PostgreSQL        │
                             └───────────────────────┘
```

**Design principles:**
- **AI-ready, not AI-locked** — `lib/ai.ts` defines a single `AiProvider` interface. Swapping models/providers means writing one new class; nothing else in the app changes. Runs with zero config (offline fallback) or with a real key.
- **RBAC at three layers** — Next.js `middleware.ts` blocks unauthorized page loads, `lib/api-helpers.ts`'s `requireUser`/`requireAdmin` guard every API route, and Prisma queries are always scoped by `userId` so one user's data is never reachable by another.
- **Security by default, not by afterthought** — the terminal is off unless explicitly enabled, allowlisted, and every attempt (allowed or blocked) is written to an audit table. The browse tool blocks requests to localhost/private IP ranges (SSRF guard).

## Feature list

| Category | Features |
| --- | --- |
| **AI modules** | Chat with persistent memory · PDF text extraction · Web page browsing · AI document drafting · Voice input (Web Speech API) & voice output (speech synthesis) |
| **Productivity** | Calendar (create/list/delete events) · Email search over an indexed store · Markdown document generator with history |
| **Auth & access** | Email/password auth (NextAuth v5, JWT sessions) · Role-based access control (USER/ADMIN) · Protected routes via middleware |
| **Dashboards** | User dashboard (overview, per-module pages) · Admin dashboard (platform analytics, user management) · Personal activity analytics with a live bar chart |
| **UX** | Responsive layout with mobile drawer nav · Dark/light theme (persisted, no-flash) · Toast notifications · Loading skeletons · Accessible forms (labels, `aria-live`, focus rings, skip-to-content link) |
| **Engineering** | REST API under `/api/v1` · Zod-validated inputs · Centralized error handling · Unit + integration tests (Vitest) · Dockerfile + docker-compose · GitHub Actions CI (typecheck, test, build, Docker) · SEO (metadata, robots.txt, sitemap.xml) |

## Screenshots

| Landing page | Chat (dark mode) | Admin dashboard |
| --- | --- | --- |
| ![Landing](docs/screenshots/landing.png) | ![Chat](docs/screenshots/chat-dark.png) | ![Admin](docs/screenshots/admin.png) |

> Run the app locally and drop your own screenshots into `docs/screenshots/` under these filenames — they're pre-wired above.

## Setup guide

### Prerequisites
- Node.js 20+
- A PostgreSQL database (local, Docker, or hosted — Supabase/Neon/Railway all work)

### 1. Clone and install
```bash
git clone https://github.com/mbuguaalex217-byte/jarvis-os.git
cd jarvis-os
npm install
```

### 2. Configure environment
```bash
cp .env.example .env.local
```
Fill in:
- `DATABASE_URL` — your Postgres connection string
- `AUTH_SECRET` — generate with `openssl rand -base64 32`
- `ANTHROPIC_API_KEY` *(optional)* — enables real AI chat/document drafting; without it, a deterministic offline generator handles both, so the app always works
- `ENABLE_TERMINAL` — leave `false` unless you specifically want the guarded terminal module active on a machine you control

### 3. Set up the database
```bash
npm run db:push    # applies the Prisma schema to your database
npm run db:seed    # creates an admin + demo user, and sample emails
```
Seeded accounts:
- `admin@jarvis.local` / `admin1234` (ADMIN role)
- `demo@jarvis.local` / `demo1234` (USER role)

### 4. Run it
```bash
npm run dev
# open http://localhost:3000
```

### Quickest path: Docker Compose
```bash
cp .env.example .env
docker compose up --build
# then, in another terminal, seed the database:
docker compose exec app npm run db:seed
```

## Security model

Because "execute terminal commands" is one of the requested capabilities, it deserves its own section:

- **Off by default.** The terminal API refuses every request unless `ENABLE_TERMINAL=true` is set in the server environment.
- **Admin-only.** Enforced server-side via `requireAdmin()`, independent of anything the client sends.
- **Allowlist, not blocklist.** Only `ls`, `pwd`, `date`, `whoami`, `echo`, `node` are permitted — extend deliberately, one command at a time.
- **No shell metacharacters.** Input containing `; & | \` $ ( ) < >` is rejected outright, so command chaining/injection isn't possible even within the allowlist.
- **Fully audited.** Every attempt — allowed or blocked — is written to the `CommandLog` table with the command, output, and exit code.
- **No arbitrary shell access, ever.** This is a design choice, not a missing feature. See `src/lib/terminal.ts` for the full implementation and reasoning.

## API documentation

All endpoints are under `/api/v1` and require an authenticated session (via NextAuth's session cookie) unless noted. Admin-only endpoints are marked 🛡️.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/v1/health` | Liveness check (public) |
| POST | `/api/auth/register` | Create an account (public) |
| GET / POST | `/api/v1/chat` | List conversations / send a message, get an AI reply |
| GET / POST | `/api/v1/calendar` | List / create calendar events |
| DELETE | `/api/v1/calendar/:id` | Delete an event |
| GET / POST | `/api/v1/documents` | List documents / generate one from a brief |
| DELETE | `/api/v1/documents/:id` | Delete a document |
| GET | `/api/v1/emails/search?q=` | Search the indexed email store |
| POST | `/api/v1/browse` | Fetch & extract text from a public URL |
| POST | `/api/v1/pdf` | Upload a PDF (multipart `file` field), get extracted text |
| POST 🛡️ | `/api/v1/terminal` | Run an allowlisted command (see [Security model](#security-model)) |
| GET 🛡️ | `/api/v1/terminal` | View your command audit log |
| GET 🛡️ | `/api/v1/admin/users` | List all users |
| PATCH 🛡️ | `/api/v1/admin/users/:id` | Change a user's role |
| DELETE 🛡️ | `/api/v1/admin/users/:id` | Delete a user |
| GET 🛡️ | `/api/v1/analytics` | Platform-wide usage stats |
| GET / PATCH | `/api/v1/users/me` | View / update your own profile |

**Example — send a chat message:**
```bash
curl -X POST http://localhost:3000/api/v1/chat \
  -H "Content-Type: application/json" \
  -b "next-auth.session-token=<your-session-cookie>" \
  -d '{"message": "Remember that my favorite color is teal"}'
```
```json
{
  "conversationId": "clx...",
  "reply": { "id": "clx...", "role": "assistant", "content": "Got it — I'll remember that.", "createdAt": "..." },
  "source": "local"
}
```
`source` is `"ai"` when the Anthropic API produced the reply, `"local"` when the offline fallback did — the endpoint never fails the user outright; provider errors fall back silently.

## Testing

```bash
npm test          # Vitest: unit tests (terminal guard, browse SSRF guard, AI fallback) + an integration test against the health route
npm run typecheck # strict TypeScript check
```
Tests are intentionally scoped to logic that doesn't require a live database (guard clauses, validation, fallback behavior) plus one integration test that exercises a real route handler — see `src/tests/`.

## Deployment

### Option A — Vercel (app) + managed Postgres
1. Push to GitHub, import the repo on [vercel.com](https://vercel.com)
2. Add environment variables from `.env.example` in Project Settings
3. Provision Postgres (Vercel Postgres, Supabase, Neon, or Railway) and set `DATABASE_URL`
4. Add a one-off build step or run `npm run db:push && npm run db:seed` locally against the production database before first deploy

### Option B — Docker anywhere
```bash
docker compose up --build -d
docker compose exec app npm run db:seed
```
Works on any VPS, Railway, Render, or Fly.io that supports Docker Compose or a Dockerfile deploy.

### CI/CD
`.github/workflows/ci.yml` runs on every push/PR to `main`: spins up a Postgres service container, generates the Prisma client, pushes the schema, type-checks, runs tests, builds the app, and finally builds the Docker image — so a broken build never reaches `main` unnoticed.

## Roadmap

- [ ] Real email sync adapter (Gmail API / IMAP) behind the existing `EmailMessage` model — currently local/seeded by design
- [ ] Streaming chat responses (SSE) instead of single-shot replies
- [ ] File attachments in chat (beyond one-off PDF upload)
- [ ] Team/workspace support (shared calendars and documents)
- [ ] Expand the terminal allowlist with a per-command config file + approval workflow
- [ ] Rate limiting middleware for public-facing API routes
- [ ] E2E tests (Playwright) covering auth → chat → logout

## License

MIT — free to use, learn from, and build upon.
