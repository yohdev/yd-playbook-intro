# How skills work

A **skill** is a packaged set of instructions that tells Claude Code how to do a particular kind of
task — reliably, the same way, every time. When you run `/intro-setup`, you're running a skill. This
page explains what's under the hood, in plain terms.

## The shape of a skill

Each skill lives in its own folder:

```
.claude/skills/<name>/
├── SKILL.md            # the instructions + metadata
└── phases/             # (optional) step-by-step breakdown for longer skills
    ├── phase-01-....md
    └── phase-02-....md
```

`SKILL.md` opens with an **Identity** block (name, a description, a version) and **Activation
Triggers** (the phrases — and the `/slash` command — that start it). The rest is the actual playbook:
its operating principle, its process, its rules, and what it outputs.

There's no magic syntax. A skill is mostly well-organized instructions written for Claude to follow.
That's the point: anyone can read it and know exactly what the skill will do.

## Skills that talk to you vs. skills that just run

Two styles show up in this repo:

- **Interactive / front-door skills** (like `intro-setup`) ask you one question at a time and adapt to
  your answers. They're how a non-technical person drives a complex build without needing to know the
  internals.
- **Focused skills** (like `brand-style-guide` or `brand-guardian`) do one job well and are often
  called *by* a front-door skill.

`intro-setup` is a front door: it captures your answers, then routes through `brand-voice`,
`brand-style-guide`, `brand-messaging-framework`, and `brand-guardian` to do the specialized work.

## Skill drives, engine does the mechanical work

Notice the split in this repo:

- The **skill** decides *what* should happen and talks to you.
- A small **script** (`scripts/generate.js`, `scripts/brand-guardian.js`, `scripts/bundle.js`) does the
  deterministic, mechanical part — filling templates, running checks, zipping files.

This is deliberate, and it's exactly how the real YohDev Playbook is built. Keeping the mechanical work
in scripts makes it repeatable and testable; keeping the judgment in the skill makes it flexible.

## Why this matters for you

Once you've seen a skill run, the real Playbook stops feeling like a black box. The `brand.json` you
produce here and the skill templates in your download are the *same shape* the full Playbook uses — so
what you learn here transfers directly to a real client build.

Next: read [HOW-THE-QA-LOOP-WORKS.md](HOW-THE-QA-LOOP-WORKS.md) to see how a skill checks its own work.
