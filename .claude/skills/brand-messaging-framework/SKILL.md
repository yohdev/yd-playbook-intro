# Brand Messaging Framework Skill

## Identity
- **Name:** `brand-messaging-framework`
- **Display name:** Brand Messaging Framework
- **Description:** A template skill that turns positioning, three ranked messaging pillars, audience,
  and guardrails into an exploratory **messaging-framework outline** (HTML). Reads the `brand` and
  `messaging` blocks of `brand.json` (and pulls voice cues from `voice`) and renders via `templates/`
  + `scripts/generate.js`. Exploratory and reusable.
- **Version:** 1.0.0

## Activation Triggers
This skill activates when:
- User says "messaging", "messaging framework", "positioning", "value props", "pillars", or types
  `/brand-messaging-framework`
- The `intro-setup` skill routes here to capture the messaging inputs
- Any task that needs the brand's positioning or pillars

## Operating Principle — everything ladders to a pillar
Good messaging is disciplined: a short positioning bet, exactly three ranked pillars, and clear
guardrails so every headline traces back to one of them. Capture these from the user; never invent a
positioning line, a metric, or an audience.

## What this skill reads and writes
Reads/writes `brand.json.messaging` (+ `brand.positioning` / `brand.one_liner`):
- `brand.positioning` — the mad-lib: *"the ___ that ___ for ___."*
- `brand.one_liner` — the everyday one-sentence description.
- `messaging.pillars` — exactly three `{ title, rationale }`, ranked most-important first.
- `messaging.audience` — `{ primary, not_for }` (naming the anti-audience sharpens the primary one).
- `messaging.guardrails` — do/don't rules for how the brand talks.

## Process
1. Capture or refine positioning + `brand.json.messaging` (the `intro-setup` skill drives this in
   phase 04).
2. Run `npm run generate` to render `messaging-framework.html`.
3. The artifact carries the exploratory notice and reflects the pillars, audience, guardrails, and
   voice cues.
4. Hand off to `brand-guardian` to confirm all three pillars are reflected and no `words_avoid` appear
   in the copy.

## Key Rules
- Exactly three pillars, ranked. If the user offers more, help them prioritize to three.
- No invented positioning, audiences, or numbers.
- This is an **outline** — the full messaging system (proof points, page-level copy) is built for real
  in the client Playbook.

## Quality Checklist
- [ ] `brand.positioning` filled with the full "the ___ that ___ for ___" shape.
- [ ] Exactly three `messaging.pillars`, each with a rationale.
- [ ] `messaging.audience.primary` and `not_for` both set.
- [ ] `brand-guardian` reports no `pillars` or `voice` findings.

## Outputs
- Updated `intro-output/brand.json` (`brand` + `messaging` blocks).
- `intro-output/messaging-framework.html`.

## Reuse
Drops into a real Playbook repo under `.claude/skills/brand-messaging-framework/`. There it drives the
copy for live pages, using the same `brand.json.messaging` shape.
