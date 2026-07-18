# Phase 03 — Style Direction

## Purpose
Capture the brand's visual direction — colors, type, shape, and mood. This fills `brand.json.style`,
feeds the **style tile**, and is the material behind the `brand-style-guide` skill.

## Inputs
- The user's answers. If they already have brand colors/fonts, use those.

## Process
Explain in one sentence that a few tokens (colors + two fonts) define the whole look, then ask **one
screen at a time**.

1. **Two brand colors:** Ask for a primary and a secondary/accent color (hex if they have it; a named
   color is fine — convert to a reasonable hex and flag it). → `style.palette` roles `brand-1`,
   `brand-2`.
2. **Neutrals:** Ask whether they lean dark or light for backgrounds/text; pick sensible
   `neutral-dark` and `neutral-light` hexes and confirm. → `style.palette` roles `neutral-dark`,
   `neutral-light`.
3. **Type pairing:** Offer 2–3 tasteful Google-Font pairings (e.g. Fraunces + Inter, Poppins + Roboto,
   Playfair Display + Source Sans) or let them name their own. Set `headline`, `body`, and a `mono`
   default (JetBrains Mono). → `style.type`.
4. **Corner radius:** "Sharp, soft, or round corners?" → map to a `radius` token (e.g. `4px` / `10px`
   / `20px`). → `style.radius`.
5. **Mood references:** "A couple of sites/brands you admire?" and "any you want to avoid feeling
   like?" plus an optional analogue ("we're the ___ of ___"). → `style.mood_refs`
   (`admire`, `avoid`, `analogue`).

Write everything into `intro-output/brand.json` under `style` (preserve other blocks). Match the exact
shape in `config/brand.example.json`. Every palette entry needs a `role`, `name`, and `hex`.

## Defaults (when the user is unsure)
- No colors? Use a neutral, professional default palette and clearly flag it as a placeholder to change.
- No font opinion? Default to Inter (body) + a tasteful display face and say so.
- `mood_refs` may be sparse — that's fine.

## Key Rules
- Only the tokens captured here — don't introduce extra colors/fonts at render time.
- Keep the palette to the four roles; the generator maps them to CSS variables.

## Outputs
- `intro-output/brand.json` with a populated `style` block.

## User Checkpoint
Recap the direction in one line ("Roast + Copper on a cream background, Fraunces over Inter, soft
corners — good?") and proceed. Apply flagged defaults instead of blocking.
