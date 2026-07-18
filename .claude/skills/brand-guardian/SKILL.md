# Brand Guardian Skill

## Identity
- **Name:** `brand-guardian`
- **Display name:** Brand Guardian
- **Description:** The QA agent/loop for this repo. It checks every generated artifact against the
  brand's own `brand.json` — the exploratory notice is present, no words-to-avoid slipped into the
  copy, the configured colors and fonts actually show up, and all three messaging pillars are
  reflected — then drives an audit → fix → re-audit loop until clean. Backed by the zero-dependency
  engine `scripts/brand-guardian.js`. This is the teaching example of how a basic QA loop works.
- **Version:** 1.0.0

## Activation Triggers
This skill activates when:
- User says "QA this", "check the artifacts", "run the guardian", "is this on-brand", or types
  `/brand-guardian`
- The `intro-setup` skill routes here in phase 05, right after generating the artifacts
- Any time generated artifacts change and need re-checking

## Operating Principle — the gate is the source of truth
An artifact isn't "done" because it was generated; it's done when the guardian passes it. The loop is
small and legible on purpose so the client can see exactly how a QA agent works: run a check, read the
findings, fix at the source, run it again.

## How the checks map to severity
The engine uses the same two-level model as the real Playbook's ADA scanner:

| Check | Level | What it verifies |
|---|---|---|
| `notice` | **ERROR** | Each artifact carries the exploratory banner + `<meta status>` + comment marker |
| `voice` | **ERROR** | No `words_avoid` appear in the brand's own copy |
| `palette` | WARN | Configured colors actually appear in the visuals |
| `type` | WARN | Configured fonts actually appear |
| `pillars` | WARN | All three messaging pillars are reflected in the outline |

**ERROR** findings block (exit code 1). **WARN** findings are advisory (exit code 0). This is the key
idea: a gate blocks only on what must be fixed, while still surfacing everything else.

## The loop (what this skill does)
1. **Audit** — run the engine:
   ```bash
   npm run guardian                 # human-readable report
   node scripts/brand-guardian.js --json                 # machine-readable
   node scripts/brand-guardian.js --report guardian.html # self-contained HTML report
   ```
2. **Read** — group findings by file. Explain each to the user in plain language (this is a teaching
   moment — name the check and why it matters).
3. **Fix at the source** — for `notice`, restore the banner/metadata (never strip it). For `voice`,
   rewrite the offending copy in `brand.json` in the brand's own voice, then `npm run generate`. For
   `palette`/`type`/`pillars` warnings, correct `brand.json` and regenerate.
4. **Re-audit** — run the guardian again. Repeat until there are no ERROR findings.
5. **Report** — tell the user it's clean (or which warnings they chose to accept and why).

## Key Rules
- Fix at the source (`brand.json` / templates), never by hand-editing generated files then leaving
  `brand.json` out of sync.
- Never remove or weaken an exploratory notice to make a finding go away — that defeats the purpose.
- Don't invent copy to satisfy the voice check — rewrite the real copy.

## Quality Checklist
- [ ] `npm run guardian` exits 0 (no ERROR findings).
- [ ] Any remaining WARN findings are intentional and explained to the user.
- [ ] `brand.json` and the generated artifacts are in sync (regenerated after fixes).

## Outputs
- Console report and/or `guardian.html` report.
- A clean set of artifacts in `intro-output/` ready to bundle.

## Reuse
Drops into a real Playbook repo under `.claude/skills/brand-guardian/`. The same loop shape — audit,
fix, re-audit, gate on ERROR — is exactly how the Playbook runs its accessibility (ADA/WCAG) gate on
live pages. Learn it here; it transfers directly.
