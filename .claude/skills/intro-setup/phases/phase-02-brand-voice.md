# Phase 02 — Brand Voice

## Purpose
Capture how the brand should *sound*. This fills `brand.json.voice` and is the material behind the
`brand-voice` skill.

## Inputs
- The user's answers. Nothing else required.

## Process
Explain in one sentence why voice matters (it's what makes copy feel like *them*), then ask, **one
screen at a time**, with `AskUserQuestion`. Offer example-based options plus room for their own words.

1. **Adjectives (is):** "Pick 3 words your brand *is*." Offer sample chips (e.g. warm, bold, precise,
   playful, expert, calm) and let them type their own. → `voice.adjectives`
2. **Adjectives (is-not):** "And 2–3 words it's *not*?" (e.g. corporate, hype-y, stuffy). The contrast
   sharpens the voice. → `voice.is_not`
3. **Personality axes:** Ask the five 1–5 sliders. You can batch these as one screen with five quick
   picks, or ask the two or three that matter most and default the rest (flag the defaults):
   `serious_playful`, `classic_modern`, `quiet_loud`, `premium_accessible`, `literal_abstract`.
   → `voice.personality_axes`
4. **Words to use / avoid:** "Any words you love?" and "Any words to ban?" → `voice.words_use`,
   `voice.words_avoid`. (These power a real QA check later — words-to-avoid must not appear in copy.)
5. **Sample sentence:** Offer to draft one sentence *in* their voice from what they've said, and one
   that is deliberately *off* voice, for contrast. Confirm the in-voice one sounds right.
   → `voice.sample_in_voice`, `voice.sample_not_voice`

Write everything into `intro-output/brand.json` under `voice` (create the file if needed; preserve any
existing blocks). Use `config/brand.example.json` for the exact shape.

## Defaults (when the user is unsure)
- Personality axes default to `3` (neutral) and note it.
- If they can't name words to avoid, leave `words_avoid` an empty list — the guardian simply has less
  to check. Never invent banned words.

## Outputs
- `intro-output/brand.json` with a populated `voice` block.

## User Checkpoint
Blocks only long enough to gather the answers. Recap the voice in one line ("So: warm, candid, unfussy
— never corporate or hype-y. Sound right?") and move on. Apply defaults rather than stalling.
