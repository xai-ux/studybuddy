# API reference and delivery status

All endpoints are same-origin Next.js route handlers. JSON errors use `{ "error": "..." }`. Protected endpoints must verify the caller's Supabase access token and scope reads and writes to that user. Do not expose service-role keys, correct-answer fields, private Telegram submissions, or generated content without validation.

## Implemented

| Method | Path | Access | Response |
| --- | --- | --- | --- |
| GET | `/api/health` | Public | `{ status, service, timestamp }` |
| GET | `/api/public-config` | Public | Runtime availability flags and public Supabase browser credentials only |
| GET | `/api/exams` | Public | `{ exams }` from the seed catalog |
| GET | `/api/topics?examId=...` | Public | `{ topics }` for the requested exam; CBSE Class 10 and Class 12 PCM return the full 2026–27 supported syllabus catalog |
| GET | `/api/bootstrap` | Supabase account | `{ state }`; returns 401 when no valid Bearer token is present |
| GET | `/api/resources/videos?examId=...&topicId=...` | Public | Live YouTube video/playlist metadata when configured; otherwise a YouTube search handoff. Invalid exam/topic returns 400. Provider/quota errors return a clear 503. The `/resources` client filters real results by type, duration and text and sorts by relevance, views, date or trusted-channel status; filters are not query parameters on this API.

## Planned, not yet exposed as route handlers

The domain modules and SQL model are groundwork, not evidence that these APIs are complete. Remaining routes include onboarding/profile, diagnostics and validated question generation, roadmap recalculation/task status, reminders, Telegram directory/submissions/moderation, test-series filtering, mock attempts/scores, analytics, and mentor chat. The `/resources` page uses the seeded free-resource and verified public-channel catalog directly. Do not use or advertise these endpoints as implemented until handlers, input validation, ownership checks, and tests are added.
