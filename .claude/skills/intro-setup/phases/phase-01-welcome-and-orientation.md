# Phase 01 — Welcome & Orientation

## Purpose
Set the scene, teach the two core ideas (what a skill is, what a QA loop is), and make clear that
everything here is exploratory. Get the user oriented and ready — without any forms.

## Inputs
- None. This is the entry point.

## Process
1. Greet the user warmly and briefly. Explain, in plain language:
   - **What this is:** a free sandbox to learn how the YohDev Playbook build system works, and to
     sketch an early direction for their brand. Nothing here is final; it's for learning.
   - **What a "skill" is:** a packaged set of instructions that drives Claude Code through a task —
     like the very session they're in now. This session *is* a skill (`intro-setup`) running.
   - **What they'll leave with:** an understanding of skills + a QA loop, three exploratory artifacts
     (a style tile, a style-guide outline, a messaging outline), a reusable `brand.json`, and a
     downloadable zip.
2. Set expectations: ~20 minutes, one question at a time, no wrong answers, and if they're unsure on
   anything you'll fill in a sensible default they can change later.
3. Confirm they'd like to begin. Keep this to a short message plus one simple confirm — do not
   interrogate.

Optional: point curious users to `docs/HOW-SKILLS-WORK.md`.

## Teaching note
Name what's happening as it happens: "Right now you're running a skill — later I'll run a QA skill
that checks the work automatically. That audit-and-fix loop is the same pattern the real Playbook uses
to keep pages accessible." Concrete beats abstract.

## Outputs
- No files yet. Create the `intro-output/` directory when phase 02 first writes to it.

## User Checkpoint
Does **not** block on data. Ask only whether they're ready to start, then proceed to phase 02.
