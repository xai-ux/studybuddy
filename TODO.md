# StudyPilot project outcomes

## Previously delivered product

- [x] Retain onboarding for students preparing for school boards, JEE/NEET, UPSC, SSC, or coding study paths; keep a dashboard with daily study plans, progress tracking, and topic scores.
- [x] Maintain seeded demo content and browser-local persistence so the core experience works without accounts or paid-provider credentials, and clearly distinguish local sample data from authenticated account-saved data.
- [x] Preserve the study library with topic-based YouTube search, curated free practice resources, and verified public educator-channel links.
- [x] Retain the server API routes for public configuration, health checks, catalog/topics, account bootstrap, and topic-scoped YouTube results. Keep Supabase and YouTube integrations restricted to protected runtime configuration with safe fallback behavior; never claim an integration is live unless configured.
- [x] Publish the existing StudyPilot website at https://studypilot-nymepurr.manus.space.

## Current update request

- [ ] Add video filters to the YouTube-video results in the study library. Students must be able to filter results by item type (video or playlist) and video length (under 10 minutes, 10–20 minutes, over 20 minutes), continue narrowing results by title/channel text, and sort results by relevance, views, newest, or trusted channel. Filters apply only to real results returned by the configured YouTube API; when that API is unavailable, keep the honest direct-search handoff instead of inventing videos.
- [ ] When a student selects a CBSE class syllabus, make every chapter in each supported core subject for that pathway available in the syllabus selector and included in the generated study plan; selecting a class must not silently omit chapters. Expand the current abbreviated CBSE Class 10 syllabus to cover Mathematics, Science, Social Science and English Language and Literature, and expand the CBSE Class 12 PCM pathway to its complete Physics, Chemistry and Mathematics chapter lists, including syllabus topics identified by CBSE as formative-only with their assessment status made clear. Use the current 2026–27 CBSE curriculum; keep the chapter data in the shared catalog so onboarding, the study-library selectors, plans and APIs agree.

## Release state

Implementation, checks, canonical checkpoint and any live publication of this update remain pending until the corresponding work and user authorization are complete.
