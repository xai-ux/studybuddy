# StudyPilot

StudyPilot is a free-to-students study-planning workspace for Indian exam preparation. Its seeded demo works without third-party credentials; demo activity is stored in browser local storage and is not represented as a cloud account. Supabase-backed authentication and persistence are activated only when credentials are configured.

## Run locally

Requirements: Node.js 20.9 or later and pnpm 10.

```bash
pnpm install --frozen-lockfile
cp .env.example .env.local
pnpm dev
```

Open http://localhost:3000 and choose **Explore the free demo**. The dashboard is at `/dashboard`. Use `pnpm typecheck`, `pnpm test`, `pnpm test:schema`, and `pnpm build` for verification. `pnpm test:schema` validates the SQL migration and regenerates the idempotent seed file.

## CBSE syllabus coverage

The supported CBSE pathways use the official 2026–27 curriculum. Class 10 includes the complete catalog for Mathematics, Science, Social Science and English Language and Literature. Class 12 is explicitly a PCM pathway and includes every listed Physics, Chemistry and Mathematics chapter, including Chemistry topics CBSE identifies as formative-only. Onboarding exposes a reviewable subject-by-subject chapter list, and the study library starts with all subjects so every chapter is selectable. If the chosen target date is shorter than the syllabus, the roadmap compresses chapter coverage across the available days so every listed chapter is still assigned a study task. See [the official source index and syllabus documents](./docs/cbse-syllabus-sources.md).

When live YouTube results are configured, the study library can filter by video versus playlist, video duration, title/channel text, and sort order. When the YouTube API is not configured, the page offers a direct search handoff instead of sample or fabricated video results.

## Permanent hosting

The project includes a multi-stage `Dockerfile` for the managed container deployment. It pins pnpm 10.18.0, installs with the committed lockfile, builds Next.js standalone output, runs as an unprivileged user, listens on `PORT` (default 3000), and exposes the unauthenticated `/api/health` endpoint for deployment readiness. The public website can run in seeded demo mode without provider keys. Configure Supabase/YouTube secrets only in the hosting platform runtime when those integrations are desired.

## Optional integrations

Set `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in protected server environment settings for authenticated accounts and durable account data. Never put the service-role key in a `NEXT_PUBLIC_*` variable. Apply `supabase/migrations/202611150001_init.sql` to the Supabase project. `YOUTUBE_API_KEY` enables live YouTube search. `MANUS_API_URL` and `MANUS_API_KEY` enable managed AI requests where the runtime is configured for them. Without these providers, the app should communicate that the result is unavailable and use curated/demo content where appropriate.

Browser notifications require an explicit user permission and are best-effort; they are not guaranteed to arrive while the site is closed.

## Architecture

```text
Browser (Next.js App Router, React, TypeScript)
  ├── seeded demo + localStorage (no account claim)
  └── same-origin /api/* route handlers
        ├── Supabase Auth token verification → account-scoped PostgreSQL/RLS
        ├── server-only YouTube Data API
        └── managed LLM adapter

lib/catalog + seed fixtures → deterministic tests and roadmap scheduler
supabase/migrations → normalized tables, owner policies, curated reference data
```

## API surface

- `GET /api/health`: readiness response.
- `GET /api/public-config`: safe browser configuration and provider availability flags; never returns service secrets.
- `GET /api/exams`, `GET /api/topics?examId=...`: public seeded catalog.
- `GET /api/bootstrap`: authenticated account state; requires a Supabase Bearer token.
- `GET /api/resources/videos?examId=...&topicId=...`: live YouTube results when configured; otherwise returns an honest YouTube search handoff.
- `/resources`: complete supported CBSE chapter selectors, YouTube video/playlist filters for type and duration, text narrowing and relevance/views/newest/trusted sorting, curated free practice links, vetted public channels, and a practical study loop.

The repository also contains scoring, roadmap, persistence, AI, YouTube, Telegram moderation and test-series domain modules. Additional route handlers for the full planned product surface are not yet implemented; see [TODO.md](./TODO.md) and [docs/API.md](./docs/API.md). The deployment includes only routes implemented in the source; incomplete sign-in, roadmap, testing, and analytics screens are not linked from the published user interface.

## Two-minute demo script

1. Open the landing page and point out that the demo works without sign-up and explicitly labels local data.
2. Select **Explore the free demo**, then review the current day's suggested tasks and progress summary.
3. Mark a task complete and show the progress update; reload the page to demonstrate local persistence.
4. Review the weak-topic summary and open the study library to see topic explanations and curated practice sources.
5. Explain that accounts, cross-device persistence, live YouTube and AI responses require their respective protected provider configuration; do not present sample data as a real student's results.

## Project contents

- `app/`, `components/`: Next.js app shell, public landing page, provider, demo dashboard, and topic-specific study library.
- `lib/`: full supported CBSE chapter catalog, video filtering, deterministic learning logic, fixtures and server integration modules.
- `supabase/`: SQL schema, row-level security, and demo seed.
- `docs/`: verified resources, official CBSE syllabus sources and API inventory.

## Study hub

Open `/study` for streaks, a focus timer, revision reminders and a weak topic report. Data stays in your browser.

The hub also uses your test scores, charts weekly focus time and exports it as CSV.
