# Phase 06 — Package & Download

## Purpose
Bundle everything worth keeping into a single zip, hand it to the user for download, and give clear
directions to view it locally and reuse it in the real Playbook.

## Inputs
- QA-clean artifacts + `intro-output/brand.json` from phase 05.

## Process
1. **Bundle.** Run:
   ```bash
   npm run bundle
   ```
   This assembles `intro-bundle/` (the 3 artifacts, `brand.json`, the 4 configured skills, and a
   how-to README) and zips it to `intro-bundle.zip` (falling back to `.tgz` only if `zip` is missing).

2. **Surface the download.** Give the user the file. When the `SendUserFile` tool is available, send
   `intro-bundle.zip` with a short caption so it appears as a download. Otherwise, tell them the exact
   path (`intro-bundle.zip` in the repo root) and how to download it from their Claude Code surface
   (web: the Files panel / download control; desktop/mobile: the file listing).

3. **Directions — view locally.** Tell them plainly:
   - Unzip `intro-bundle.zip`.
   - Open the `artifacts/` folder and double-click any `.html` file — it opens in their browser. No
     server needed (the files are self-contained). An internet connection lets the brand fonts load;
     without one, it falls back to system fonts.

4. **Directions — reuse in the real Playbook.** Explain the payoff:
   - `brand.json` is the reusable base configuration — the full Playbook picks it up so the real build
     starts from their thinking, not a blank page.
   - The `skills/` folder drops into a real Playbook repo under `.claude/skills/`.
   - Hand the whole bundle to their YohDev contact or bring it to kickoff.

5. **Recap & close.** In a couple of sentences, recap what they learned (what a skill is; how the QA
   loop works) and remind them everything they made is exploratory — the value they keep is the
   understanding + the reusable bundle. Invite them to explore the paid Playbook + streamlined AI
   web-dev service when ready.

## Key Rules
- No git branches, PRs, or deploys — the deliverable is a downloadable zip, nothing more.
- The bundle's README already carries the exploratory notice; don't imply the artifacts are final.

## Outputs
- `intro-bundle.zip` (or `.tgz`), surfaced to the user for download.

## Then: offer the extensions menu
Before the final close, hand off to **phase 07 (Extensions)** — offer optional on-brand add-ons built
from the same `brand.json` (starting with MVP logo concepts). If the user takes one, the bundle is
refreshed there. If they decline, proceed straight to the close. Extras are always opt-in.

## User Checkpoint
Confirm the user has the file and knows how to open it. Then offer phase 07 extras; the session
completes when they're done (with or without add-ons).
