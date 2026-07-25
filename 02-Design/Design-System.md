# Design System (v0 — extracted from the working prototype)

This documents the visual language already implemented in the app, so it stays consistent as more screens get built.

## Color palette
- **Ink / primary text & buttons:** `#111827` (near-black slate, not pure black — used for headers, primary buttons, active states)
- **Background:** `#F9FAFB` (soft off-white, not pure white — reduces glare, feels calmer than stark white)
- **Card surface:** `#FFFFFF`
- **Secondary text:** `#6B7280`
- **Muted/placeholder text:** `#9CA3AF`
- **Borders/dividers:** `#E5E7EB`
- **Success / "going" state:** `#DCFCE7` bg, `#166534` text
- **Upvote green:** `#16A34A` · **Downvote red:** `#DC2626`

### Category tag colors (event types)
- Greek Life: `#8B5CF6` (violet)
- Club: `#3B82F6` (blue)
- Official: `#10B981` (green)
- Party: `#F43F5E` (rose)

## Typography
- No custom font loaded yet — using system font.
- Headers: 28px / 700 weight (screen titles like "Universe", "Campus Talk")
- Card titles: 18px / 700 weight
- Body text: 14px / 400
- Meta/secondary text: 12–13px, `#6B7280` or `#9CA3AF`

## Components
- **Cards:** 14–16px border radius, soft shadow (`shadowOpacity: 0.05–0.06`), white background
- **Pills/tags:** fully rounded (`borderRadius: 999`), white text, colored background
- **Primary button:** dark fill (`#111827`), white text, 10px radius
- **Secondary/outline button:** white fill, dark border, dark text
- **Chat bubbles:** light gray for others (`#F3F4F6`), dark fill for self (`#111827` bg / white text) — standard messaging pattern
- **Tab bar:** icon + label, active = dark ink, inactive = muted gray, using Ionicons (bundled with Expo, no extra install needed)

## Interaction patterns already built
- Tapping a name (anonymous label) opens a profile preview card; "Add to Circle" is the explicit action that reveals real name going forward. Same pattern used in Event Chat, Campus Talk, and the event feed's Circle-attendee badge.
- RSVP button flips state and color (dark → light green "going" state) rather than just changing text, for a stronger visual confirmation.
- Reddit-style up/down arrows for Campus Talk, colored only when active.
- Empty-state conversation starters in event chat (organizer-set or default fallback prompt) instead of a dead screen.

## Brand personality (decided)
Clean, not loud — but playful in the details rather than the color palette. Direction: keep the current neutral/minimal base (dark ink + soft off-white, no bright primary colors dominating the UI), and put the "Gen Z playful" energy into small interactive micro-moments instead of big visual noise — think: the RSVP button's color flip, the vote arrows lighting up, a subtle bounce/pop animation when adding someone to your Circle, playful copy in empty states. Explicitly **not** going for a loud/bold nightlife look or a mascot-heavy illustrated style. Consistency matters more than maximizing personality per screen.

Concrete follow-ups once you're ready:
- Micro-interaction pass: small scale/bounce animations on RSVP, vote, Circle-add actions (currently instant state changes, no animation yet).
- A more distinct accent color beyond the category tags, used sparingly for delight moments (e.g. the amber/gold already used for Circle could become the one "fun" accent color across the app).

## Logo (direction, not designed yet)
Working idea: something orbit/circle-of-the-universe themed — ties naturally to both the app name "Universe" and the "Circle" feature. Not finalized; could be a simple ringed-planet mark, an orbit path, or an abstract circular mark rather than anything literal/illustrated, to stay consistent with the clean-but-playful direction above.

## Dark mode — auto by sunrise/sunset (decided, not wired in yet)
Direction: light theme during the day, dark theme at night, switching automatically based on the user's actual location's sunrise/sunset time (not just a fixed clock time) — fits a social/nightlife app used heavily after dark.
Implementation needs two new packages Marvelli has to install himself (can't be installed through the current session — see engineering note below): `expo-location` (to get coordinates, with permission) and `suncalc` (pure JS sunrise/sunset math, no native code, so no extra native install needed beyond that). A `useDayNightTheme` hook has been written (`app/hooks/useDayNightTheme.ts`) but is **not wired into App.tsx yet** — same reasoning as the camera feature: don't risk breaking the running app by referencing an uninstalled package.
Dark palette itself hasn't been designed yet — needs a dark equivalent of every color above (background, card surface, borders, etc.) once wiring happens.

## Onboarding (decided)
Sign-up first, before the feed: .edu email → verification code → light profile setup (name, class year, gender, fun fact) → feed. See `00-Overview/Concept.md` for the .edu verification legality note.

## Notifications (decided direction)
Minimal style — small badge dot on tab bar icons, no loud banners, subtle motion rather than aggressive alerts. Matches the "clean but playful in small moments" brand call above.

## Open questions still remaining
1. **Empty states for zero-activity feed/Campus Talk** on a brand-new pilot campus — conversation-starter pattern is solved for event chat, not yet for the feed/board themselves.
2. **Circle naming** — still a working name; open to something more tied to the Universe/orbit theme (flagged in Concept.md).
3. **Dark palette** — needs actual color values once dark mode gets wired in.
4. **Accessibility** — minimum font sizes, contrast ratios (current light palette should mostly pass WCAG AA, not formally checked; dark palette will need its own pass).

## Status
Core visual language is consistent across Feed, Chat, Campus Talk, and Profile. Brand personality, logo direction, dark mode approach, onboarding, and notification style are now decided (this pass) — remaining work is execution (dark palette values, micro-interaction animations, actual logo design, npm installs for location/dark-mode).
