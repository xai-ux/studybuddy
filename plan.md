# StudyPilot — Product and implementation plan

## Product scope

StudyPilot is a free-to-students AI study mentor and learning simulator for Indian learners preparing for school boards, JEE/NEET, UPSC, SSC, or learning coding. The demo must be immediately usable through seeded content; real student accounts, durable data, AI question generation/explanations, and YouTube search are provided through real service integrations when configured. Do not represent demo-only activity as a cloud-saved account or live provider result.

## Implementation and serving

- **Frontend:** Next.js App Router, TypeScript, Tailwind CSS, accessible components and responsive layouts. Next.js route handlers provide the Node backend and same-origin `/api/*` interface; no second framework is needed.
- **Authentication and data:** Supabase Auth and PostgreSQL. Browser clients use only the public anon key; the service-role key is used server-side only. RLS binds each student-owned row to `auth.uid()`. SQL migrations define the normalized model and idempotent seed for two fully seeded exams, three core shared subjects, five topics per subject, and five mixed-difficulty questions per exam/subject/topic. Demo mode uses the same types, deterministic seeded fixtures, and browser local persistence until real Supabase credentials are configured.
- **AI:** Use the managed Manus OpenAI-compatible chat-completions service from server routes for validated MCQ generation and simple explanations of doubts/wrong answers. Keep generation bounded, parse/validate outputs, retain the curated seeded bank for offline demo topics, and never claim generated content was provider-produced if the service is unavailable. Correct answers stay server-side and are not granted to browser roles.
- **Video search:** Server-only YouTube Data API v3 search, ranked by query relevance, view count and curated trusted-channel matches. The study library adds client-side filters for video/playlist type, video duration (<10, 10–20, >20 minutes), text search, and sort order (relevance, views, newest, trusted channel), using only metadata returned by the API. If no API key is configured, show a clearly labeled YouTube search handoff rather than pretending a live API result was fetched. A validated public Telegram-link submission enters a pending-review queue and is not shown in the verified directory until reviewed.
- **CBSE syllabi:** Keep the catalog as the shared source of truth for the onboarding syllabus overview, class/subject/topic selectors, roadmap generation and topic APIs. Replace the abbreviated sample lists for supported CBSE board pathways with the complete 2026–27 official curriculum chapter set: Class 10 core subjects Mathematics, Science, Social Science and English Language and Literature; Class 12 PCM pathway Physics, Chemistry and Mathematics. Include CBSE topics that are formative-only and identify their assessment status in syllabus details. Preserve the separately seeded demo-question bank and its existing topic IDs so the syllabus expansion does not imply every chapter has offline quiz questions.
- **Roadmap and reminders:** Deterministic scheduler weights weaker topics first, balances available hours against the target date, inserts revision and mock days, marks daily checklist activities and schedules missed work into the next available day. Local reminders use browser notifications only after permission; no unrequested email/SMS dependency.
- **Tests and adjustments:** Curated free-test directory filtered by exam and subject, built-in timed quizzes, manual score entry, score/accuracy/time metrics and automatic roadmap recalculation after a test.
- **Deployment:** The app serves on port 3000 and has an honest unauthenticated health endpoint. The production container uses a pinned pnpm toolchain and lockfile, builds Next.js standalone output, runs as a non-root user, honors PORT (default 3000), and serves `/api/health` for readiness. Preview/demo and the public deployment remain useful without secrets. Production account persistence and live YouTube search require protected Supabase and YouTube runtime configuration. Do not embed server secrets in client bundles.

## API surface

- `GET /api/health`, `GET /api/exams`, `GET /api/topics?examId=...`, `POST /api/onboarding`.
- `GET /api/diagnostics?examId=...`, `POST /api/diagnostics/submit`, `POST /api/diagnostics/generate`.
- `GET /api/roadmap`, `POST /api/roadmap/recalculate`, `PATCH /api/tasks/:id`, `POST /api/reminders`.
- `GET /api/resources/videos?topicId=...`, `GET /api/resources/telegram`, `POST /api/resources/telegram-submissions`.
- `GET /api/test-series?exam=...&subject=...`, `POST /api/mock-tests`, `POST /api/mock-tests/:id/submit`, `POST /api/mock-scores`.
- `GET /api/analytics`, `POST /api/mentor/chat`, `GET/PATCH /api/profile`.

All student routes validate payloads and ownership, return clear errors, and degrade to seeded demo behavior where the feature is safe to demo locally. Sensitive operations, generated content and API keys remain server-side.

## Data model

Core tables: `profiles`, `profile_subjects`, `exams`, `subjects`, `topics`, `exam_topics`, `questions`, `diagnostic_attempts`, `diagnostic_answers`, `topic_scores`, `roadmap_days`, `study_tasks`, `resources`, `telegram_submissions`, `free_test_series`, `mock_attempts`, `mock_answers`, `mentor_messages`, and `reminder_preferences`. Each student-owned table includes an owner foreign key and RLS policies; reference/curated records are read-only to ordinary students. Generated question records include owner, source, difficulty and review status; browser roles receive no correct-answer or explanation columns.

## Project structure

- `app/` — landing, auth, onboarding, dashboard, diagnostic, roadmap, resources, tests, analytics, profile and API route handlers.
- `components/` — shared navigation, cards, charts, forms, test runner and AI mentor UI.
- `lib/` — Supabase clients, validation, seed fixtures, full CBSE syllabus catalog, video filter logic, scoring, scheduling, YouTube and LLM adapters.
- `supabase/migrations/` — Postgres schema, RLS, indexes, seed catalogue, question bank, curated materials and test-series rows.
- `docs/` — API reference, architecture diagram and two-minute judge demo script.
- `.env.example`, `README.md`, `TODO.md`, and `plan.md` — local setup, delivery scope and decisions.

## Design

Three distinct styles considered: warm editorial learning journal (<0.10 probability); precise mission-control dashboard (<0.10); playful notebook workspace (<0.10). **Chosen: precise mission-control dashboard.**

- **Design Movement:** Contemporary data-viz mission control softened with the clarity of an Indian exam-prep workbook.
- **Core Principles:** Show the next useful action immediately; connect every recommendation to evidence; keep dense analytics calm and scannable; make mobile tasks thumb-friendly.
- **Color Philosophy:** Deep ink navy provides focus, cool mist surfaces maintain legibility, and a vivid teal marks momentum; amber signals review needs, not failure. Dark mode preserves the same contrast and semantic meanings.
- **Layout Paradigm:** A narrow desktop navigation rail anchors an expansive asymmetric work area; daily priorities occupy the main column and progress/context live in a slim secondary column. Mobile uses a compact bottom navigation and stacked task cards.
- **Signature Elements:** Small exam/subject index tabs; circular focus-time rings; thin timeline rails that connect roadmap days.
- **Interaction Philosophy:** One prominent next-step action per view; immediate checklist feedback; undo or transparent confirmation for destructive edits; timer and test progress remain visible.
- **Animation:** 140–200 ms transitions for navigation, score fills and drawer states; no attention-seeking loops; obey `prefers-reduced-motion`.
- **Typography System:** Manrope for headings and interface labels, Inter/system sans for long-form explanations; large tabular numerals for score and time; never shrink body text below readable mobile sizes.
- **Brand Essence:** A dependable study co-pilot that turns exam goals into practical daily effort; focused, encouraging, honest.
- **Brand Voice:** Clear, student-first, specific without scolding. Examples: “One focused hour. One topic made easier.” “Your score is a snapshot; your next step is the plan.”
- **Wordmark & Logo:** A compact teal waypoint mark formed by a rising route crossing two study checkpoints, paired with the StudyPilot wordmark.
- **Signature Brand Color:** Pilot Teal `#21B6A8`.

## Constraints

- Keep the student experience free of paywalls and do not require an LLM/YouTube response for the seeded demo.
- Real authentication and cross-device persistence need the Supabase URL, public anon key and server-only service-role key; each belongs in protected configuration, not source or browser output. Dynamic YouTube results need a YouTube Data API key; official external test-series links and channel links must be vetted and labeled. Platform AI calls use the managed project service and its availability/credit limits.
- Do not claim reminders are automatically sent while the app is closed; browser notifications are best-effort and permission-based. Do not display unverified Telegram submissions publicly.
- A live deployment URL is supplied only after a successful publication. Publishing is separate from checkpointing.
