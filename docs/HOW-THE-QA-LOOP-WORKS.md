# How the QA loop works

Generating something is easy. Knowing it's *right* is the hard part. That's what a **QA loop** is for —
a small agent that checks the work, reports what's off, and keeps going until it's clean. In this repo
that agent is the **brand guardian**.

## The loop, in four steps

```
        ┌─────────────┐
        │   AUDIT     │  run the checker
        └──────┬──────┘
               │ findings
        ┌──────▼──────┐
        │    READ     │  group + explain them
        └──────┬──────┘
               │
        ┌──────▼──────┐
        │     FIX     │  correct the source (brand.json / templates)
        └──────┬──────┘
               │
        ┌──────▼──────┐
        │  RE-AUDIT   │  run again → clean? done. else loop.
        └─────────────┘
```

You run it with:

```bash
npm run guardian
```

## Two severities: what blocks vs. what advises

The guardian sorts every finding into one of two levels — the same model the real Playbook uses for its
accessibility gate:

| Level | Meaning | Effect |
|---|---|---|
| **ERROR** | Must be fixed | Exit code `1` — the gate blocks |
| **WARN** | Worth knowing | Exit code `0` — advisory only |

That split is the whole trick. The gate blocks **only** on things that truly must be fixed, while still
surfacing everything else so nothing hides.

## What the guardian checks here

| Check | Level | Verifies |
|---|---|---|
| `notice` | ERROR | Each artifact carries the "exploratory — not final" banner + metadata |
| `voice` | ERROR | None of your *words to avoid* appear in your own copy |
| `palette` | WARN | Your configured colors actually show up in the visuals |
| `type` | WARN | Your configured fonts actually show up |
| `pillars` | WARN | All three messaging pillars appear in the messaging outline |

## Fix at the source — not the symptom

When the guardian flags something, the fix goes into `brand.json` (or the templates), and then you
regenerate:

```bash
npm run generate && npm run guardian
```

You never patch a generated file by hand and leave `brand.json` out of sync, and you never delete a
notice just to make a finding disappear. The generated files are outputs; the source of truth is
`brand.json`.

## See it catch something

Want proof it's real? Add one of your banned words into a copy field in `intro-output/brand.json`, then
run `npm run guardian`. You'll see an ERROR and a non-zero exit. Remove it, run again, and it goes
green. That's the loop doing its job.

## Why this matters for you

This is the same audit → fix → re-audit loop the full Playbook runs to keep real pages accessible and
on-brand. Learn it on these throwaway artifacts, and you already understand how quality is enforced on
a real build.
