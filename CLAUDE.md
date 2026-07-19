# CLAUDE.md

Guidance for Claude Code working in this repository.

## What this repo is

A **free, intro-level sandbox** that teaches clients how the YohDev Playbook build system works. It is
the friendly front door *before* the paid Playbook + streamlined AI web-dev service. A non-technical
user opens it in Claude Code (web / desktop / mobile), runs one interactive setup skill, and comes away
understanding skills + a QA loop while producing a few throwaway brand artifacts and a reusable config.

**This repo is exploratory and wiring-only. It is NOT meant to produce final output.** Everything it
generates is a learning artifact, clearly marked as such.

## The most important rules

1. **Everything produced here is exploratory.** Every generated artifact MUST carry the visible notice
   banner *and* the HTML metadata marker (see `templates/`). Never remove or weaken these notices. The
   `brand-guardian` treats a missing notice as an ERROR.
2. **No branch / PR / deploy workflow.** Unlike the full Playbook, this repo has **no** git branch
   requirements, no pull-request flow, no CI, and no deploy pipeline. Do not add any. The client just
   runs the skill locally and downloads a zip. Do not instruct the user to create branches, open PRs,
   or push anything.
3. **No invented brand facts.** Copy and values come from the user's answers during `/intro-setup`,
   captured in `brand.json`. If something wasn't provided, use a clearly-labeled placeholder and record
   the assumption — never fabricate a positioning line, a real client name, or metrics.
4. **Reuse only configured tokens.** Colors, fonts, and radii in the artifacts come from
   `brand.json.style`. Don't introduce new ones. (Same spirit as the real Playbook.)
5. **Generated output is throwaway.** The `intro-output/` directory and `intro-bundle.zip` are
   git-ignored. Never commit generated artifacts — the committed repo stays a clean set of templates.

## The build (what a session looks like)

| Need | Use |
|---|---|
| Walk a client through the whole intro (front door) | `intro-setup` (routes through everything) |
| Capture & express brand voice | `brand-voice` |
| Render the style-guide outline (HTML) | `brand-style-guide` |
| Render the messaging-framework outline (HTML) | `brand-messaging-framework` |
| Explore MVP logo concepts (optional extension) | `brand-logo` |
| Generate an exploratory pitch deck (optional extension) | `brand-pitch-deck` |
| QA every generated artifact (the agent/loop) | `brand-guardian` |

`intro-setup` is the front door and orchestrates the rest. It captures the user's answers into
`intro-output/brand.json`, generates the three HTML artifacts from `templates/`, runs `brand-guardian`
to QA them, then runs `scripts/bundle.js` to zip the deliverable for download. After that core loop it
offers an **optional extensions menu** (phase 07) for on-brand add-ons built from the same
`brand.json`: `brand-logo` (MVP logo concepts via `scripts/generate-logo.js`) and `brand-pitch-deck`
(an editable `.pptx` via `scripts/generate-deck.js`).

The deck module is the **one exception to "wiring-only, zero-dependency"**: it needs `pptxgenjs` (pure
JS, no native binaries), declared in `package.json`. In Claude Code on the web the `SessionStart` hook
in `.claude/settings.json` runs `scripts/install_pkgs.sh` to install it automatically (cloud-only,
idempotent, never blocks the session), so testers never run anything; when working locally, run
`npm install` before `npm run deck`. Its `.pptx` can't carry the HTML notice the guardian scans, so the
engine bakes the exploratory notice into the deck itself (cover badge + per-slide footer + file
properties) — enforcement at generation time instead of via the guardian.

### Adding an extension module
Extensions all follow the logo module's shape so they stay uniform: a skill at
`.claude/skills/<name>/SKILL.md`, a deterministic engine at `scripts/generate-<name>.js` that reads
`brand.json` and writes notice-stamped output into `intro-output/`, an `npm run <name>` script,
registration in `brand-guardian.js` (`OPTIONAL_ARTIFACTS`) and `bundle.js`, and a line in the
phase-07 menu. Keep everything exploratory and token-driven — the heavyweight, production versions
belong in the real Playbook.

## Conventions

- **Skills** live at `.claude/skills/<skill>/SKILL.md` (+ optional `phases/`). They use a Markdown
  `## Identity` block, not YAML front-matter.
- **Generated artifacts** are written to `intro-output/` (git-ignored): `brand.json` plus
  `style-tile.html`, `style-guide.html`, `messaging-framework.html`. Each HTML file is **self-contained**
  (inline styles) so it opens locally with no broken links.
- **The reusable config** is `brand.json` — the durable thing the exercise produces. Its shape is
  documented in `config/brand.example.json`. It is designed to feed the real Playbook later.
- **The QA loop** is `scripts/brand-guardian.js`: two severities (ERROR gates, WARN advises), JSON +
  human report, exit 0 clean / 1 on ERROR. Run via `npm run guardian`. This mirrors the real
  Playbook's `ada-scan` architecture on purpose — it's the teaching example.

## Teaching intent

This repo is a learning experience. When guiding a user, briefly explain *what* a skill is and *why*
the QA loop exists as you go — the goal is that they leave understanding the machine, not just holding
files. See `docs/HOW-SKILLS-WORK.md` and `docs/HOW-THE-QA-LOOP-WORKS.md`.
