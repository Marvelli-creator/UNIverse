# Universe — Concept Overview

## One-liner
A campus events app where students discover what's happening around them, talk about it anonymously or as friends, and capture it live — Posh + Reddit + YikYak + Snapchat, built for college life.

## Core loop
1. **Discover** — feed of events happening on/around campus (parties, mixers, club events, official school events).
2. **Talk** — every event has a group chat tied to it. Anyone interested/attending can chat, meet people, coordinate before and during the event.
3. **Capture** — during the event, users can post photos/video to a live story tied to that event (Snapchat-camera style).
4. **Connect** — chatting in an event group can turn into real friendships; once you're friends, their posts/messages show their name instead of staying anonymous.

## Identity model (revised — single tier)
- Default: **anonymous** — posts and messages show as anonymous to anyone not in your Circle.
- Tapping a name doesn't instantly reveal them — it opens a **profile preview card** first (gender, class year, fun fact, # events attended, still anonymous at this point). Deliberate friction so identity reveal isn't an accident (e.g. a stray tap on a chat message).
- **Circle** is the single tier — there's no separate broader "Friends" list. One button on the profile card: "+ Add to Circle." Adding someone reveals their real name to you (and yours to them) going forward. This was simplified from an earlier two-tier Friends/Circle design because a broad "Friends" list defeated the point of asking "who is this anonymous person" — Circle stays meaningful because it's the only way in.
- Circle also surfaces on the event feed: if someone in your Circle is going to an event, the event card shows "⭐ N from your Circle going: [names]" — a lightweight way to see who you actually know is showing up.
- This lets people be candid/low-pressure by default (YikYak-style) while still building a real social graph over time (Snapchat-style), all scoped to campus/event context.
- **Naming note:** "Circle" is a working name Marvelli is still deciding on — could tie more directly to the Universe brand (e.g. something orbit/constellation-themed) rather than reusing Instagram's "Close Friends" language directly.

## Event story feature (Snapchat-style)
- Camera feature active during an event lets attendees post to a shared story for that event.
- **Visibility: attendees only** — you must have RSVP'd/checked into the event to see or post to its story (not a public map-wide story).
- Gives people a reason to open the app during the event itself, not just before.

## Event chat
- Each event has its own group chat.
- Anyone interested in / attending the event can join and talk.
- Doubles as a way to meet people before you arrive and coordinate logistics ("where are you", "who's driving", etc.).

## Monetization (two directions to develop in parallel)
1. **University licensing** — pitch to universities/student affairs offices: official tool for campus clubs/orgs to post events, track attendance, and get engagement data. University pays for the platform; clubs get verified posting access.
2. **Ticketing fees** — like Posh, take a transaction fee on paid event tickets/RSVPs. Works standalone even without university buy-in, and can run alongside the licensing model.

## Pilot plan (decided)
- **Launch scope:** single campus pilot first, prove it out before expanding.
- **Who posts events at launch:** college promoters and fraternities (targeted for traction), plus Marvelli's own existing events audience as the first test group. General student posting opens up later.
- **Moderation:** community moderation (upvote/downvote + campus moderators) — see `01-Features/Safety-Moderation.md`.
- **Monetization sequencing:** ticketing fees first (Path B) to prove usage on the pilot campus, then pitch university licensing (Path A) using that traction.
- **Platform:** iOS + Android from the start — see `03-Technical/Platform.md`.

## Onboarding & verification
- **Decision:** sign-up comes first, before the feed.
- **.edu email verification:** yes, this is standard practice and not something that requires special permission from a university. Plenty of campus apps (Fizz, Sidechat, and originally Facebook itself) verify students by having the user enter their own `.edu` address and confirming it with a code/link — you're not accessing university systems, just asking users to prove their own affiliation via an email they already have. What *would* need more care: scraping university directories, claiming official university affiliation/endorsement you don't have, or handling anything that counts as an actual student education record (FERPA territory) rather than just a self-entered verification email. Not legal advice — worth a quick pass by an actual lawyer once you're handling real user data at scale, but the basic "verify with school email" pattern itself is common and low-risk.
- **Flow (proposed):** enter .edu email → verification code → light profile setup (name, class year, gender, fun fact — the same fields shown on the profile card) → land in feed.

## Cold-start / empty states
- **Decision:** when an event chat has zero messages (a real risk on day one with few users), show a conversation-starter prompt instead of a dead empty screen — either organizer-seeded (a `starterPrompt` set when the event is created) or an AI/default fallback prompt. Already implemented in the prototype.
- Same idea should extend to Campus Talk and the event feed itself for a campus with no activity yet — not yet designed.

## Notifications (direction, not yet built)
- Style: minimal/clean, matching the overall visual direction — small badge dot on the tab bar icon rather than loud banners, subtle motion rather than aggressive alerts.
- Content types to eventually support: circle add confirmations, "event starting soon," anonymous post got a reply, someone from your Circle RSVP'd to something new.

## Open questions to develop further
- What data universities would actually want/be allowed to receive (FERPA considerations) — relevant once Path A licensing talks start.
- Escalation/backstop policy for moderation beyond community reporting (see Safety-Moderation.md).
- Which specific campus to pilot on.
