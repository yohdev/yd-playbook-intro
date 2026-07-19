# Phase 07 — Extensions (optional add-ons)

## Purpose
After the core deliverable is done (brand.json + the three artifacts, QA'd and bundled), offer the user
optional, on-brand extras built from the same `brand.json`. This is where the sandbox shows what the
tokens can *power* beyond the base artifacts — starting with an MVP logo. Everything here is still
exploratory, still token-driven, still guardian-checked.

## When this runs
Immediately after phase 06 (package & download). It is **entirely optional** — the user already has a
complete deliverable. Present it as a friendly menu, not a requirement.

## Inputs
- A complete `intro-output/brand.json` and a first bundle from phases 05–06.

## Process
1. **Offer the menu.** In one short screen (`AskUserQuestion`), ask which extras they'd like — they can
   pick more than one, or none:
   - **MVP logo concepts** → routes to the `brand-logo` skill.
   - **Pitch deck (.pptx)** → routes to the `brand-pitch-deck` skill.
   - **I'm done** → go straight to the close.
2. **Run the chosen module(s).**
   - **Logo:** explain in one line (four marks from your tokens — wordmark, monogram, emblem,
     abstract). Route through `brand-logo` (`npm run logo`, then `npm run guardian`). Walk the four
     concepts in `intro-output/logo.html`; invite a pick; record it to `brand.json.brand.logo` if they
     choose one.
   - **Pitch deck:** explain in one line (an editable `.pptx` in a proven pitch order, on-brand from
     your tokens, with placeholders where only the founder has the numbers). Route through
     `brand-pitch-deck` (just `npm run deck` — the dependency auto-installs via the `SessionStart` hook
     in cloud sessions; locally, `npm install` first). Walk which slides came from `brand.json`
     (positioning, pillars, audience, voice) vs. the labeled placeholders.
3. **Refresh the bundle.** After any module runs, re-run the packager so the new outputs ride along:
   ```bash
   npm run bundle
   ```
   `bundle.js` includes `logo.html` + `logo/` automatically when they exist. Re-surface
   `intro-bundle.zip` for download (via `SendUserFile` when available).
4. **Close.** Recap what they made and learned; remind them everything is exploratory; point them to
   the full Playbook for the polished, production versions (outlined logo system, editable deck, real
   guidelines).

## Key Rules
- Never block. The core deliverable is already complete; extras are opt-in.
- Every extension reuses only `brand.json` tokens and carries the exploratory notice — the guardian
  gates each new artifact exactly like the base three.
- No new git/PR/deploy workflow. Extras just add files to the same `intro-output/` and the same zip.

## Adding a new extension later (for maintainers)
Each extension follows the same shape as the logo module, so the menu stays uniform:
1. A skill at `.claude/skills/<name>/SKILL.md` (with an `## Identity` block).
2. A deterministic engine at `scripts/generate-<name>.js` that reads `brand.json` and writes into
   `intro-output/`, stamping the notice (banner + `<meta status>` + comment marker).
3. An `npm run <name>` script in `package.json`.
4. Register the output for QA in `scripts/brand-guardian.js` (`OPTIONAL_ARTIFACTS`, and `PALETTE_FILES`
   if it uses the palette) and for packaging in `scripts/bundle.js`.
5. Add it to this menu.

## Outputs
- Whatever the chosen module produced (e.g. `intro-output/logo.html` + `logo/*.svg`), plus a refreshed
  `intro-bundle.zip`.

## User Checkpoint
Blocks only long enough to run the chosen extras. If the user picks nothing, proceed straight to the
close.
