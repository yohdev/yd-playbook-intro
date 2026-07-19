# Brand Pitch Deck Skill

## Identity
- **Name:** `brand-pitch-deck`
- **Display name:** Brand Pitch Deck — Exploratory Concept
- **Description:** An optional extension skill that turns a brand's captured tokens into an editable
  **PowerPoint pitch deck** (`.pptx`) in an accelerator-style sequence. Reads `brand.json` (name,
  one-liner, positioning, the three messaging pillars, audience, voice, palette, fonts) and renders via
  `scripts/generate-deck.js`. Slides that have real data are filled from `brand.json`; founder-specific
  numbers (market, traction, team, the ask) are left as clearly-labeled placeholders. Exploratory
  concept only — a real editable deck, but not a finished, data-backed pitch.
- **Version:** 1.0.0

## Activation Triggers
This skill activates when:
- User says "pitch deck", "deck", "investor deck", "accelerator deck", "pptx", or types
  `/brand-pitch-deck`
- The `intro-setup` skill's extensions menu (phase 07) routes here
- Any point *after* `brand.json` exists and the user wants a deck to pitch from

## Operating Principle — real slides from real tokens, honest placeholders elsewhere
The deck reuses what the brand already decided — its name, positioning, pillars, audience, and voice —
and renders those into finished slides. It **never invents** market sizes, traction, team, or funding
figures: those are bracketed placeholders the founder fills in. Same rule as the rest of the sandbox:
no fabricated facts, only configured tokens.

## Dependency note
This is the one module with a package dependency: **`pptxgenjs`** (pure JS — no native binaries). In
Claude Code on the web it installs itself: the repo's `SessionStart` hook (`.claude/settings.json` →
`scripts/install_pkgs.sh`) runs `npm install` automatically at session start (cloud-only, idempotent,
never blocks). When working locally, run `npm install` once from the repo root before the first
`npm run deck`. The core intro flow stays dependency-free; only this module needs it.

## What this skill reads and writes
- **Reads:** `brand.json.brand` (name, one_liner, positioning), `brand.json.messaging`
  (pillars, audience), `brand.json.voice` (adjectives, sample), `brand.json.style` (palette + fonts).
- **Writes:** `intro-output/pitch-deck.pptx` (~12 slides).

## Process
1. **Explain in one line** what this produces: a real, editable `.pptx` in a proven pitch order
   (cover → problem → solution → pillars → audience → voice → market → model → traction → team → ask →
   close), on-brand from your tokens, with placeholders where only you have the numbers.
2. **Generate:**
   ```bash
   npm run deck
   ```
   In Claude Code on the web the dependency is already installed by the `SessionStart` hook, so this
   just works. If you're running locally and `pptxgenjs` isn't installed yet, run `npm install` first.
   Name the split again: the skill decided *what*; `scripts/generate-deck.js` did the rendering — the
   same "skill drives, engine renders" pattern as `generate.js`.
3. **Walk the deck.** Point out which slides came straight from `brand.json` (positioning, the three
   pillars, audience, voice) and which are placeholders to fill (market, traction, team, ask).
4. **Bundle.** Return to `intro-setup` phase 06 or run `npm run bundle` so the `.pptx` rides along in
   the download.

## Notice & QA
- Unlike the HTML artifacts, a `.pptx` can't carry the HTML notice banner the guardian scans for.
  Instead, `generate-deck.js` **bakes the exploratory notice into the deck itself** — a cover badge, a
  per-slide footer, and the file's document properties (`subject = intro-exploratory`). Because the
  engine always stamps these, the deck cannot be generated without them. The guardian remains the QA
  loop for the HTML artifacts; the deck's honesty is enforced at generation time.

## Defaults (when data is missing)
- Fewer than three pillars in `brand.json`? Render what exists; pad with labeled placeholders.
- No voice captured? The "How we sound" slide is skipped automatically.

## Key Rules
- Only configured tokens for colors/fonts; only real `brand.json` copy for the data slides.
- Never fill market/traction/team/ask with invented numbers — keep them bracketed placeholders.
- This is an **exploratory concept**. The polished, data-backed, custom-designed deck is paid Playbook
  work.

## Quality Checklist
- [ ] `npm run deck` produced `intro-output/pitch-deck.pptx`.
- [ ] The pillars / positioning / audience / voice slides reflect `brand.json`.
- [ ] Placeholder slides are clearly bracketed, not invented.
- [ ] The exploratory notice appears on the cover, every footer, and file properties.

## Failure Modes
- **`pptxgenjs` not installed:** the engine prints a friendly "run npm install" and exits — do that,
  then re-run.
- **No `brand.json` yet:** run `intro-setup` first — this skill needs the messaging + brand blocks.

## Outputs
- `intro-output/pitch-deck.pptx`

## Reference
- Engine: `scripts/generate-deck.js`.
- Config shape: `config/brand.example.json` (`brand` + `messaging` + `voice` + `style`).
- Learning docs: `docs/HOW-SKILLS-WORK.md`, `docs/HOW-THE-QA-LOOP-WORKS.md`.
