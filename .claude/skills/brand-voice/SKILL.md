# Brand Voice Skill

## Identity
- **Name:** `brand-voice`
- **Display name:** Brand Voice
- **Description:** A template skill that captures and expresses a brand's voice — the adjectives it
  is and is not, its personality settings, the words it leans on and avoids, and short "in-voice vs.
  not-our-voice" samples. In this intro repo it reads/writes the `voice` block of `brand.json` and
  feeds the messaging-framework artifact. It is exploratory and reusable: drop it into a real YohDev
  Playbook repo to drive voice on live copy.
- **Version:** 1.0.0

## Activation Triggers
This skill activates when:
- User says "brand voice", "tone of voice", "how should we sound", or types `/brand-voice`
- The `intro-setup` skill routes here to capture the voice inputs
- Any task that needs to check or apply the brand's voice to copy

## Operating Principle — capture, don't invent
Voice is the client's, not ours. Gather it from the user; never fabricate adjectives or sample
sentences. When something isn't provided, use a clearly-labeled placeholder and record the assumption
rather than blocking. One idea per question when asking interactively.

## What this skill reads and writes
Reads/writes `brand.json.voice`:
- `adjectives` — 3–5 words the brand **is**
- `is_not` — words the brand is **not** (the contrast that sharpens the first list)
- `personality_axes` — five 1–5 sliders: `serious_playful`, `classic_modern`, `quiet_loud`,
  `premium_accessible`, `literal_abstract`
- `words_use` / `words_avoid` — vocabulary to lean on / steer clear of
- `sample_in_voice` / `sample_not_voice` — one sentence each, the fastest way to feel the voice

## Process
1. If `brand.json` already has a `voice` block, summarize it and offer to refine; otherwise capture it
   (the `intro-setup` skill drives this interactively — see its phase 02).
2. Write the values into `brand.json.voice`.
3. When artifacts are generated, the voice shows up in `messaging-framework.html` (adjectives, samples,
   words). Regenerate with `npm run generate` after changes.
4. Hand off to `brand-guardian` to confirm no `words_avoid` slipped into the brand's own copy.

## Key Rules
- No invented voice — every value traces to the user.
- `words_avoid` must not appear in brand-authored copy (the guardian enforces this).
- Keep `adjectives` to 3–5; more than that isn't a voice, it's a wish list.

## Quality Checklist
- [ ] `adjectives` and `is_not` are both filled and genuinely contrast.
- [ ] All five personality axes have a 1–5 value.
- [ ] `sample_in_voice` sounds like the brand; `sample_not_voice` clearly doesn't.
- [ ] `brand-guardian` reports no `voice` errors.

## Outputs
- Updated `intro-output/brand.json` (`voice` block).
- Voice reflected in `intro-output/messaging-framework.html`.

## Reuse
This template drops into a real Playbook repo under `.claude/skills/brand-voice/`. There it graduates
from "sketch the voice" to "apply and enforce the voice on live page copy," using the same
`brand.json.voice` shape.
