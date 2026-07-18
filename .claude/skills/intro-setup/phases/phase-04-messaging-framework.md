# Phase 04 — Messaging Framework

## Purpose
Capture what the brand *says* — positioning, three ranked pillars, audience, and guardrails. This
fills `brand.json.brand` (positioning/one-liner) and `brand.json.messaging`, and is the material
behind the `brand-messaging-framework` skill.

## Inputs
- The user's answers, plus the voice captured in phase 02 (to keep tone consistent).

## Process
Explain in one sentence that messaging is what every headline should ladder up to, then ask **one
screen at a time**.

1. **Name & one-liner:** Confirm the brand `name` (and a short `slug`), and ask for the everyday
   one-sentence description. → `brand.name`, `brand.slug`, `brand.one_liner`.
2. **Positioning mad-lib:** Walk them through *"[Brand] is the **___** that **___** for **___**."*
   (category / differentiator / audience). Draft it back to them. → `brand.positioning`.
3. **Three pillars:** Ask for the three most important things the brand wants people to believe,
   ranked. For each, get a one-sentence rationale. If they give more than three, help them cut to
   three. → `messaging.pillars` (array of `{ title, rationale }`).
4. **Audience:** "Who is this most for?" and, importantly, "who is it *not* for?" →
   `messaging.audience` (`primary`, `not_for`).
5. **Guardrails:** "Any do's and don'ts for how you talk?" (e.g. "never talk down to the reader"). →
   `messaging.guardrails`.

Write everything into `intro-output/brand.json` under `brand` and `messaging` (preserve other blocks).
Match the shape in `config/brand.example.json`.

## Defaults (when the user is unsure)
- Struggling with positioning? Draft a candidate from their one-liner + audience and mark it as a
  starting point.
- Fewer than three pillars? Propose candidates drawn from what they've said and confirm — don't invent
  claims or numbers they didn't give.

## Key Rules
- Exactly three pillars, ranked most-important first.
- No invented positioning, audiences, metrics, or client names.

## Outputs
- `intro-output/brand.json` with populated `brand` and `messaging` blocks.

## User Checkpoint
Recap positioning + the three pillar titles in one line and confirm. Apply flagged defaults instead of
blocking. After this phase, `brand.json` should be complete.
