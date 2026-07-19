# Intro Setup Skill

## Identity
- **Name:** `intro-setup`
- **Display name:** Intro Setup — Your Guided Brand Session
- **Description:** The one-time interactive front door for the yd-playbook-intro sandbox. It walks a
  (non-technical) client through a short session that teaches how skills and a QA loop work, captures
  their brand's base requirements into `brand.json`, generates three exploratory artifacts (style tile,
  style-guide outline, messaging-framework outline), QAs them with the brand-guardian loop, then zips
  everything for download with directions to view locally and reuse in the real Playbook. Exploratory
  only — it does not produce final output, and it uses no git branches, PRs, or deploys.
- **Version:** 1.0.0

## Activation Triggers
This skill activates when:
- User says "set up my brand intro", "get started", "run the intro", "onboard me", or types
  `/intro-setup`
- A new client opens this repo and asks how to begin
- The README's quickstart points here

## Operating Principle — teach while you go, never block
This is a learning experience first. Before each step, briefly explain the concept in one or two
plain sentences (what a skill is; what a QA loop does) so the client leaves understanding the machine.
Ask **one decision per screen** with `AskUserQuestion`. **Never block on a blank** — if the user is
unsure, apply a sensible flagged default, tell them you did, and move on (they can refine later). Keep
it friendly and short; the whole session should feel like ~20 minutes, not a form.

## What this skill produces
- `intro-output/brand.json` — the reusable base requirements (the durable output).
- `intro-output/style-tile.html`, `style-guide.html`, `messaging-framework.html` — exploratory
  artifacts, each stamped with the "Intro / Exploratory — not final output" notice.
- `intro-bundle.zip` — everything above + the four configured skills + a how-to README, for download.

## Process Overview
Run the phases in order. Each phase file has the detail.

### Phase 01 — Welcome & orientation → `phases/phase-01-welcome-and-orientation.md`
- Explain what this sandbox is, what a "skill" is, and what they'll walk away with.
- Set the expectation that everything here is exploratory/throwaway.
- Does not block — proceeds when the user is ready.

### Phase 02 — Brand voice → `phases/phase-02-brand-voice.md`
- Capture voice adjectives (is / is-not), five personality sliders, words to use/avoid, and a sample
  in-voice sentence. Routes conceptually through the `brand-voice` skill.
- Writes `brand.json.voice`.

### Phase 03 — Style direction → `phases/phase-03-style-direction.md`
- Capture palette (two brand colors + neutrals), type pairing, radius, and mood references. Routes
  through the `brand-style-guide` skill. Feeds the style tile.
- Writes `brand.json.style`.

### Phase 04 — Messaging framework → `phases/phase-04-messaging-framework.md`
- Capture positioning ("the ___ that ___ for ___"), three ranked pillars, audience, guardrails.
  Routes through the `brand-messaging-framework` skill.
- Writes `brand.json.brand` + `brand.json.messaging`.

### Phase 05 — Generate & QA → `phases/phase-05-generate-and-qa.md`
- Run `npm run generate` to build the three artifacts, then run the `brand-guardian` loop and walk the
  client through the findings so they see a QA agent/loop in action. Fix until clean.

### Phase 06 — Package & download → `phases/phase-06-package-and-download.md`
- Run `npm run bundle`, surface `intro-bundle.zip` for download (via `SendUserFile` when available),
  and give directions to view the HTML locally and reuse the files in the real Playbook.

### Phase 07 — Extensions (optional) → `phases/phase-07-extensions.md`
- After the core deliverable, offer optional on-brand add-ons built from the same `brand.json` —
  starting with **MVP logo concepts** via the `brand-logo` skill — then refresh the bundle. Entirely
  opt-in; the base deliverable is already complete. New extension modules plug in here.

## Key Rules
- Everything produced is exploratory and MUST carry the notice (banner + metadata). Never strip it.
- No invented brand facts — every value comes from the user; label and record any assumed defaults.
- No git branches, PRs, or deploys. The client just runs the skill and downloads the zip.
- Reuse only configured tokens/words in artifacts (the guardian enforces this).
- One decision per screen; never block on a blank.

## Quality Checklist
- [ ] `intro-output/brand.json` has `brand`, `voice`, `style`, and `messaging` filled (defaults flagged).
- [ ] Three artifacts generated, each with the visible notice + `<meta status>` marker.
- [ ] `brand-guardian` exits clean (no ERROR findings).
- [ ] `intro-bundle.zip` built and surfaced to the user with view + reuse directions.
- [ ] The user understands what a skill is and how the QA loop works (ask them / recap).

## Failure Modes
- **User is unsure on a question:** apply the flagged default, say so, continue. Never stall.
- **Scripts not runnable (no Node):** explain the artifacts can still be described; but Node is
  expected in Claude Code environments.
- **Guardian reports errors:** don't bypass — fix at the source (`brand.json`), regenerate, re-run.

## Outputs
- `intro-output/brand.json` + three HTML artifacts + `intro-bundle.zip`.

## Reference
- Learning docs: `docs/HOW-SKILLS-WORK.md`, `docs/HOW-THE-QA-LOOP-WORKS.md`.
- Config shape: `config/brand.example.json`.
- Engines: `scripts/generate.js`, `scripts/brand-guardian.js`, `scripts/bundle.js`.
