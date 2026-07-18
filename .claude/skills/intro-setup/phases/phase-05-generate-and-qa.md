# Phase 05 — Generate & QA

## Purpose
Turn the captured `brand.json` into the three artifacts, then run the **brand-guardian** QA loop so the
user sees a QA agent/loop in action. This is the phase where the two teaching goals land.

## Inputs
- A complete `intro-output/brand.json` from phases 02–04.

## Process
1. **Generate.** Run:
   ```bash
   npm run generate
   ```
   This fills the `templates/` from `brand.json` and writes `intro-output/style-tile.html`,
   `style-guide.html`, and `messaging-framework.html`. Each is self-contained and stamped with the
   exploratory notice. Briefly explain what just happened: a small deterministic engine
   (`scripts/generate.js`) did the mechanical rendering — the skill decided *what*, the script did
   *how*. That split is exactly how the real Playbook works.

2. **QA — run the guardian loop.** This is the heart of the learning experience. Route through the
   `brand-guardian` skill:
   ```bash
   npm run guardian
   ```
   Explain the model before showing results: the guardian checks the output against the brand's own
   `brand.json` and reports **ERRORs** (must fix — e.g. a missing notice, or a banned word in the copy)
   and **WARNs** (advisory — e.g. a configured color not showing up). It exits non-zero if there are
   ERRORs, so a loop can keep going until it's clean.

3. **Walk the findings.** Read any findings aloud in plain language, naming the check and why it
   matters. If clean on the first run, that's a great outcome — say so and explain what it *would* have
   caught. (Optionally, offer to demonstrate: temporarily introduce a banned word into `brand.json` and
   re-run to show the guardian catch it, then revert — a memorable teaching beat.)

4. **Fix at the source and re-audit.** For any ERROR, fix `brand.json` (or restore a notice), then
   `npm run generate && npm run guardian` again. Repeat until there are no ERRORs. Never bypass the
   gate or strip a notice to silence a finding.

5. **Preview (optional).** Offer to preview locally:
   ```bash
   npm run serve      # then open http://localhost:8000
   ```

## Teaching note
This audit → fix → re-audit loop is the same shape the real Playbook uses for its accessibility
(ADA/WCAG) gate. If the user gets this loop, they get the machine.

## Outputs
- Three QA-clean artifacts in `intro-output/`.
- Optionally `guardian.html` (via `node scripts/brand-guardian.js --report guardian.html`).

## User Checkpoint
Blocks until the guardian reports no ERRORs (or the user knowingly accepts remaining WARNs). Then
proceed to phase 06.
