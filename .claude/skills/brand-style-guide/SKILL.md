# Brand Style Guide Skill

## Identity
- **Name:** `brand-style-guide`
- **Display name:** Brand Style Guide
- **Description:** A template skill that turns a brand's design direction — palette, type pairing,
  corner radius, and mood references — into two exploratory HTML artifacts: a **style tile** (mood &
  direction) and a **style-guide outline** (the design system's structure). Reads the `style` block of
  `brand.json` and renders via `templates/` + `scripts/generate.js`. Exploratory and reusable.
- **Version:** 1.0.0

## Activation Triggers
This skill activates when:
- User says "style guide", "style tile", "design direction", "brand colors and fonts", or types
  `/brand-style-guide`
- The `intro-setup` skill routes here to capture the style inputs and render the visuals
- Any task that needs the brand's visual tokens

## Operating Principle — one token set, reused everywhere
A design system's power is consistency: define a color's *role* and a couple of fonts once, and every
component follows. Capture the tokens from the user; don't introduce colors, fonts, or radii that
weren't provided.

## What this skill reads and writes
Reads/writes `brand.json.style`:
- `palette` — array of `{ role, name, hex }`. Roles: `brand-1`, `brand-2`, `neutral-dark`,
  `neutral-light` (the generator maps these to CSS variables).
- `type` — `{ headline, body, mono }` font families (Google Fonts names work out of the box).
- `radius` — corner radius token (e.g. `10px`).
- `mood_refs` — `{ admire: [], avoid: [], analogue }` — the "feels like ___, not like ___" direction.

## Process
1. Capture or refine `brand.json.style` (the `intro-setup` skill drives this in phase 03).
2. Run `npm run generate` to render `style-tile.html` and `style-guide.html` from `templates/`.
3. The artifacts are **self-contained** (tokens inlined into `:root`) so they open locally with no
   broken links, and each carries the exploratory notice.
4. Hand off to `brand-guardian` to confirm the configured colors and fonts actually appear.

## Key Rules
- Only configured tokens — no new colors/fonts/radii invented at render time.
- Every palette color carries a role, not just a hex; roles drive the CSS variables.
- The style guide is an **outline** here, on purpose — the full system (states, spacing scale,
  accessibility, `theme.json` export) is built for real in the client Playbook.

## Quality Checklist
- [ ] `palette` has the four roles filled with valid hex values.
- [ ] `type.headline` and `type.body` are set.
- [ ] `style-tile.html` and `style-guide.html` regenerated after any change.
- [ ] `brand-guardian` reports no missing-palette or missing-font warnings.

## Outputs
- Updated `intro-output/brand.json` (`style` block).
- `intro-output/style-tile.html` and `intro-output/style-guide.html`.

## Reuse
Drops into a real Playbook repo under `.claude/skills/brand-style-guide/`. There it feeds the full
design-system build (the Playbook's `yohdev-website-refresh` flow), using the same
`brand.json.style` shape.
