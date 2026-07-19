# YohDev Playbook — Intro

A free, hands-on **intro to how the YohDev Playbook works**. Spend ~20 minutes here and you'll walk
away understanding how our AI build system is wired — *and* with a starter set of brand artifacts you
can reuse when you're ready for the real thing.

This repo is a **sandbox**. Everything it produces is **exploratory** — a way to learn the moves and
sketch a direction, not to ship a finished brand. When you engage the full
[Playbook](https://yohdev.com) and our streamlined AI web-dev service, we stand up a
*client-specific* repo and the artifacts get built for real.

---

## What you'll do

Run one interactive setup session. By the end you will have:

1. **Learned how a "skill" works** — the packaged instructions that drive Claude Code through a task.
2. **Seen a "brand guardian" QA loop in action** — a small agent/loop that checks the work and fixes
   what's off, the same pattern the real Playbook uses.
3. **Produced three exploratory artifacts:**
   - a **style tile** — the mood and design direction of your brand,
   - a **style-guide outline** (HTML),
   - a **messaging-framework outline** (HTML).
4. **Captured a reusable `brand.json`** — the base requirements the real Playbook picks up later.
5. **Downloaded a zip** of all of the above, with directions for viewing it locally.

After the core session, an **optional extensions menu** offers on-brand add-ons built from the same
`brand.json`: **MVP logo concepts** (`brand-logo`) and an **editable pitch deck** (`brand-pitch-deck`,
a `.pptx`). Both are opt-in — the base deliverable is already complete without them.

## Quickstart (3 steps)

1. **Open this repo in Claude Code** — web (claude.ai/code), desktop, or mobile. No install needed.
2. **Run the setup skill.** Type `/intro-setup` (or just say *"set up my brand intro"*). Claude walks
   you through a short interactive session, one question at a time.
3. **Download your zip.** At the end you get `intro-bundle.zip` — unzip it and open the `.html` files
   in any browser. Keep it; you'll reuse it in the real Playbook.

That's it. There's nothing to configure first and nothing you can break.

## What's in here

| Path | What it is |
|---|---|
| `.claude/skills/intro-setup/` | The one-time interactive setup skill — **start here** |
| `.claude/skills/brand-voice/` | Template skill: captures & expresses brand voice |
| `.claude/skills/brand-style-guide/` | Template skill: renders the style-guide outline |
| `.claude/skills/brand-messaging-framework/` | Template skill: renders the messaging outline |
| `.claude/skills/brand-logo/` | Optional extension: MVP logo concepts |
| `.claude/skills/brand-pitch-deck/` | Optional extension: an editable `.pptx` pitch deck |
| `.claude/skills/brand-guardian/` | The QA agent/loop that checks every artifact |
| `scripts/generate.js` · `generate-logo.js` · `generate-deck.js` | The deterministic engines that render the artifacts |
| `scripts/brand-guardian.js` | The zero-dependency QA engine the guardian runs |
| `scripts/bundle.js` | Assembles + zips your deliverable |
| `templates/` | The HTML templates the artifacts are built from |
| `config/brand.example.json` | Example of the reusable brand config you'll produce |
| `docs/` | Short reads: *How skills work* and *How the QA loop works* |

## A note on the output

Every artifact this repo generates is stamped **"Intro / Exploratory — not final output."** That's on
purpose. This is a learning tool. The value you keep is the *understanding* and the reusable
`brand.json` + skills — all of which drop straight into a real client Playbook repo when you're ready.

## Optional: run the pieces yourself

You don't need to, but if you're curious:

```bash
npm run generate   # build the 3 artifacts from intro-output/brand.json
npm run guardian   # QA the generated artifacts in intro-output/
npm run bundle     # assemble + zip the deliverable
npm run serve      # preview generated HTML at http://localhost:8000 (needs python3)

# optional extensions (built from the same brand.json)
npm run logo       # MVP logo concepts → intro-output/logo/ + logo.html
npm run deck       # editable pitch deck → intro-output/pitch-deck.pptx
                   # (cloud sessions auto-install its one dependency; locally run `npm install` first)
```

---

Made by [YohDev](https://yohdev.com). Questions? This is the friendly front porch — the real work
happens in the Playbook.
