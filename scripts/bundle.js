#!/usr/bin/env node
/* =============================================================================
   bundle.js — assemble + zip the deliverable for download
   -----------------------------------------------------------------------------
   Gathers everything worth keeping from an intro session into intro-bundle/ and
   zips it to intro-bundle.zip:
     - the 3 exploratory HTML artifacts
     - brand.json (the reusable base requirements)
     - the 4 skills, each stamped with a header for reuse in a real Playbook repo
     - a generated README with local-viewing + reuse directions

   No zip logic exists in the Playbook, so this is built fresh. Uses the `zip`
   CLI, falling back to `tar -czf` (intro-bundle.tgz) if `zip` is unavailable.

   Usage: node scripts/bundle.js [--dir <artifacts>] [--out <bundle-dir>]
   ============================================================================= */

'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const ARTIFACTS = ['style-tile.html', 'style-guide.html', 'messaging-framework.html'];
const SKILLS = ['brand-voice', 'brand-style-guide', 'brand-messaging-framework', 'brand-logo', 'brand-pitch-deck', 'brand-guardian'];

function parseArgs(argv) {
  const a = { dir: null, out: null };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--dir') a.dir = argv[++i];
    else if (argv[i] === '--out') a.out = argv[++i];
    else if (argv[i] === '--help' || argv[i] === '-h') a.help = true;
  }
  return a;
}

function rmrf(p) { if (fs.existsSync(p)) fs.rmSync(p, { recursive: true, force: true }); }

function main() {
  const args = parseArgs(process.argv);
  if (args.help) {
    console.log('Usage: node scripts/bundle.js [--dir <artifacts>] [--out <bundle-dir>]');
    return;
  }
  const srcDir = path.resolve(args.dir || path.join(ROOT, 'intro-output'));
  const bundleDir = path.resolve(args.out || path.join(ROOT, 'intro-bundle'));

  const brandPath = path.join(srcDir, 'brand.json');
  if (!fs.existsSync(brandPath)) {
    console.error(`✖ No ${path.relative(ROOT, brandPath)} — run "npm run generate" first.`);
    process.exit(1);
  }
  const missing = ARTIFACTS.filter((f) => !fs.existsSync(path.join(srcDir, f)));
  if (missing.length) {
    console.error(`✖ Missing artifacts: ${missing.join(', ')} — run "npm run generate" first.`);
    process.exit(1);
  }
  const brand = JSON.parse(fs.readFileSync(brandPath, 'utf8'));
  const brandName = (brand.brand && brand.brand.name) || 'your brand';

  // Fresh bundle dir
  rmrf(bundleDir);
  fs.mkdirSync(path.join(bundleDir, 'artifacts'), { recursive: true });
  fs.mkdirSync(path.join(bundleDir, 'skills'), { recursive: true });

  // 1) artifacts + config
  for (const f of ARTIFACTS) fs.copyFileSync(path.join(srcDir, f), path.join(bundleDir, 'artifacts', f));
  fs.writeFileSync(path.join(bundleDir, 'brand.json'), JSON.stringify(brand, null, 2) + '\n');

  // 1b) optional module outputs (logo, future extensions) — included when present
  let hasLogo = false;
  const logoSheet = path.join(srcDir, 'logo.html');
  if (fs.existsSync(logoSheet)) {
    fs.copyFileSync(logoSheet, path.join(bundleDir, 'artifacts', 'logo.html'));
    hasLogo = true;
  }
  const logoDir = path.join(srcDir, 'logo');
  if (fs.existsSync(logoDir)) {
    const dst = path.join(bundleDir, 'artifacts', 'logo');
    fs.mkdirSync(dst, { recursive: true });
    for (const f of fs.readdirSync(logoDir)) fs.copyFileSync(path.join(logoDir, f), path.join(dst, f));
    hasLogo = true;
  }
  let hasDeck = false;
  const deck = path.join(srcDir, 'pitch-deck.pptx');
  if (fs.existsSync(deck)) {
    fs.copyFileSync(deck, path.join(bundleDir, 'artifacts', 'pitch-deck.pptx'));
    hasDeck = true;
  }

  // 2) the 4 skills, each stamped for reuse
  const stamp = (name) =>
    `<!-- CONFIGURED VIA yd-playbook-intro for "${brandName}".\n` +
    `     This is a reusable skill template. To use it for real, drop this folder into a\n` +
    `     YohDev Playbook repo under .claude/skills/${name}/ and pair it with the brand.json\n` +
    `     in this bundle. Exploratory intro artifact — not final output. -->\n\n`;
  for (const name of SKILLS) {
    const src = path.join(ROOT, '.claude', 'skills', name, 'SKILL.md');
    if (!fs.existsSync(src)) { console.warn(`! skill not found, skipping: ${name}`); continue; }
    const body = fs.readFileSync(src, 'utf8');
    const dest = path.join(bundleDir, 'skills', name);
    fs.mkdirSync(dest, { recursive: true });
    fs.writeFileSync(path.join(dest, 'SKILL.md'), stamp(name) + body);
  }

  // 3) bundle README
  fs.writeFileSync(path.join(bundleDir, 'README.md'), bundleReadme(brandName, { hasLogo, hasDeck }));

  // 4) zip it
  const zipPath = path.join(ROOT, 'intro-bundle.zip');
  const tgzPath = path.join(ROOT, 'intro-bundle.tgz');
  rmrf(zipPath); rmrf(tgzPath);
  let produced;
  try {
    execFileSync('zip', ['-r', '-q', zipPath, 'intro-bundle'], { cwd: ROOT });
    produced = zipPath;
  } catch (e) {
    try {
      execFileSync('tar', ['-czf', tgzPath, '-C', ROOT, 'intro-bundle']);
      produced = tgzPath;
      console.warn('! `zip` unavailable — produced a .tgz instead.');
    } catch (e2) {
      console.error(`✖ Could not create archive: ${e2.message}`);
      process.exit(1);
    }
  }

  const rel = path.relative(ROOT, produced);
  console.log(`\n📦 Bundle ready: ${rel}`);
  console.log('   Contents:');
  console.log(`     artifacts/  → style-tile.html, style-guide.html, messaging-framework.html${hasLogo ? ', logo.html + logo/' : ''}${hasDeck ? ', pitch-deck.pptx' : ''}`);
  console.log('     skills/     → brand-voice, brand-style-guide, brand-messaging-framework, brand-logo, brand-pitch-deck, brand-guardian');
  console.log('     brand.json  → your reusable base requirements');
  console.log('     README.md   → how to view locally + how to reuse');
  console.log('\n   To view: unzip it, then open any file in artifacts/ in your browser.');
  console.log(`\n   Path for download: ${produced}`);
}

function bundleReadme(brandName, opts) {
  const o = opts || {};
  const optionalRows =
    (o.hasLogo
      ? '| `artifacts/logo.html` | Exploratory MVP logo concepts (contact sheet) |\n' +
        '| `artifacts/logo/*.svg` | The individual marks as vector files |\n'
      : '') +
    (o.hasDeck
      ? '| `artifacts/pitch-deck.pptx` | Exploratory pitch deck — editable in PowerPoint / Keynote / Google Slides |\n'
      : '');
  const optionalViewing =
    (o.hasLogo || o.hasDeck)
      ? `

The optional extras open elsewhere:
${o.hasLogo ? '- **Logo** — open `artifacts/logo.html` in your browser; the `logo/*.svg` files drop into any design tool.\n' : ''}${o.hasDeck ? '- **Pitch deck** — open `artifacts/pitch-deck.pptx` in PowerPoint, Keynote, or Google Slides. Slides from your `brand.json` are filled in; bracketed `[ … ]` placeholders are yours to complete.\n' : ''}`
      : '';

  return `# ${brandName} — Intro Brand Bundle

Generated by **yd-playbook-intro**, YohDev's learning sandbox.

> ⚠ **These are exploratory artifacts — not final output.** They exist so you could learn how the
> Playbook build system works and sketch an early direction. Treat them as a starting point, not a
> finished brand.

## What's in here

| Path | What it is |
|---|---|
| \`artifacts/style-tile.html\` | Mood & design direction (colors, type, feel) |
| \`artifacts/style-guide.html\` | Outline of the design system |
| \`artifacts/messaging-framework.html\` | Outline of positioning, pillars, audience, voice |
${optionalRows}| \`brand.json\` | The reusable "base requirements" — the durable output |
| \`skills/\` | The skill templates, configured for your brand |

## View the artifacts locally

No server needed — the core artifacts are self-contained HTML files:

1. Unzip this bundle.
2. Open the \`artifacts/\` folder.
3. Double-click any \`.html\` file — it opens in your default browser.

(If your browser blocks local files, drag the file onto a browser tab instead. An internet
connection lets the brand fonts load; without one, the layout still works with fallback fonts.)${optionalViewing}

## Reuse this in the real Playbook

When you're ready to build for real with YohDev:

1. Keep \`brand.json\` — it's the base configuration the full Playbook picks up.
2. The \`skills/\` folder drops into a Playbook repo under \`.claude/skills/\`.
3. Hand this whole bundle to your YohDev contact, or bring it to kickoff.

Everything here is designed to make the real build faster because the thinking is already captured.

---

Made by [YohDev](https://yohdev.com).
`;
}

main();
