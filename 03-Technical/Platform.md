# Platform & Technical Direction

## Decision
iOS + Android from the start — both platforms at launch rather than iOS-only.

## Implications
- Favors a cross-platform framework (e.g. React Native or Flutter) over two separate native codebases, to keep one team/codebase shipping both apps — worth revisiting once you have a technical co-founder/dev team, since native-vs-cross-platform is a real tradeoff (performance/camera-heavy features vs. speed of development).
- The live-story camera feature is the most technically demanding part of the app (real-time camera capture, upload, contextual unlock tied to event check-in/location) — worth prototyping early since it drives a lot of infra decisions (media storage/CDN, push notifications, background location or check-in triggers).
- Needs: backend for auth (.edu verification or otherwise), event data, chat (real-time messaging infra), media storage for stories, friend graph, and moderation/reporting pipeline.

## Not yet decided
- Cross-platform framework choice (React Native vs. Flutter vs. native) — depends on who's building this (in-house dev, agency, technical co-founder).
- Backend/infra provider (Firebase, Supabase, custom backend, etc.).
- Real-time chat infra (build vs. buy — e.g. Stream, Sendbird, or custom).
- .edu email verification approach for identity.
