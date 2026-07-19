# Brand Logo Skill

## Identity
- **Name:** `brand-logo`
- **Display name:** Brand Logo — MVP Mark Concepts
- **Description:** An optional extension skill that turns a brand's captured tokens into four
  exploratory **vector logo concepts** — a monogram, a wordmark, an emblem/badge, and an abstract
  mark. Reads `brand.json` (palette + headline font + brand name) and renders via
  `scripts/generate-logo.js` into standalone SVGs plus a self-contained, notice-stamped contact sheet
  (`intro-output/logo.html`). Exploratory only — it sketches an MVP direction, not final artwork.
- **Version:** 1.0.0

## Activation Triggers
This skill activates when:
- User says "logo", "make a logo", "mark", "monogram", "brand mark", "logo ideas", or types
  `/brand-logo`
- The `intro-setup` skill's extensions menu (phase 07) routes here
- Any point *after* `brand.json` exists and the user wants to see a visual mark

## Operating Principle — marks from tokens, never invention
A logo here is a *reuse* of what the brand already decided: its two brand colors, its headline face,
and its name. This skill introduces **no new colors, fonts, or brand facts** — the four concepts are
built entirely from `brand.json.style` + `brand.brand.name`. That keeps the marks honestly on-brand and
makes them reproducible: same config in, same concepts out. (Same rule as the rest of the sandbox.)

## What this skill reads and writes
- **Reads:** `brand.json.style.palette` (roles `brand-1`, `brand-2`, `neutral-dark`, `neutral-light`),
  `brand.json.style.type.headline`, and `brand.json.brand.name`.
- **Writes:** `intro-output/logo/{monogram,wordmark,emblem,mark}.svg` and `intro-output/logo.html`
  (the contact sheet). Optionally records the user's chosen direction back into `brand.json.brand.logo`.

## Process
1. **Explain in one line** what a logo system is here: a few marks that all share the brand's tokens —
   a wordmark for headers, a monogram for tiny sizes (favicon/app icon), an emblem for a vintage/stamp
   feel, and an abstract token for product surfaces.
2. **Generate.** Run:
   ```bash
   npm run logo
   ```
   This renders the four concepts (each on its home ground and reversed) from `brand.json`. Briefly
   name the split again: the skill decided *what*; `scripts/generate-logo.js` did the mechanical
   rendering — the same "skill drives, engine renders" pattern as `generate.js`.
3. **QA.** Run the guardian so the user sees the loop catch anything off-brand:
   ```bash
   npm run guardian
   ```
   The contact sheet (`logo.html`) is checked like any other artifact — it must carry the notice and
   use only the configured palette/fonts.
4. **Walk the concepts.** Open `intro-output/logo.html` and talk through the four directions in plain
   language (what each is best for; the trade-offs). Invite the user to pick one as their MVP mark.
5. **Record the pick (optional).** If they choose one, write a short `brand.brand.logo` block back into
   `brand.json` (concept, wordmark styling, a note) so the decision travels into the real Playbook.
6. **Offer to bundle** (or return to `intro-setup` phase 06) so the logo files ride along in the zip.

## Defaults (when the user is unsure)
- No preference between concepts? Recommend the **wordmark** for an MVP (most legible, most flexible)
  and note the monogram as its small-size companion.
- Single-word brand name? The wordmark renders solid (no accent word); say so.

## Key Rules
- Only the configured tokens — never introduce a new color, font, or radius at render time.
- Every output carries the exploratory notice (the contact sheet's banner + `<meta status>`), and the
  guardian enforces it. Never strip it.
- These are **concepts**, not final artwork. Production logos (outlined type, full lockup system,
  clear-space/min-size rules) belong in the real Playbook.

## Quality Checklist
- [ ] `npm run logo` produced four SVGs + `intro-output/logo.html`.
- [ ] `brand-guardian` exits clean with `logo.html` included in the check.
- [ ] The concepts use only `brand.json` colors + the headline font.
- [ ] If the user picked a direction, `brand.json.brand.logo` records it.

## Failure Modes
- **No `brand.json` yet:** run `intro-setup` (or at least the style step) first — this skill needs the
  palette + name.
- **Guardian flags the sheet:** fix at the source (`brand.json`), re-run `npm run logo` then
  `npm run guardian`. Never edit the generated file to silence a finding.

## Outputs
- `intro-output/logo/monogram.svg`, `wordmark.svg`, `emblem.svg`, `mark.svg`
- `intro-output/logo.html` (contact sheet, notice-stamped)

## Reference
- Engine: `scripts/generate-logo.js` (mirrors `scripts/generate.js`).
- Config shape: `config/brand.example.json` (`style` + `brand`).
- Learning docs: `docs/HOW-SKILLS-WORK.md`, `docs/HOW-THE-QA-LOOP-WORKS.md`.
