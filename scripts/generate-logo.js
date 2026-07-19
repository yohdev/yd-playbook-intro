#!/usr/bin/env node
/* =============================================================================
   generate-logo.js — render exploratory MVP logo concepts from a brand.json
   -----------------------------------------------------------------------------
   Part of the yd-playbook-intro sandbox. Like generate.js, this is a small,
   deterministic engine: the brand-logo skill decides *what* the user wants, this
   script does the mechanical rendering. It reads ONLY the tokens already captured
   in brand.json (palette + headline font + brand name) and emits four
   brand-agnostic mark directions plus a self-contained, notice-stamped contact
   sheet. No invented brand facts, no new colors or fonts, zero dependencies.

   Outputs (into --out, default intro-output/):
     logo/monogram.svg    initials on a brand-1 tile
     logo/wordmark.svg    the name, last word accented in brand-1 italic
     logo/emblem.svg      a vintage badge: name arced around a simple center
     logo/mark.svg        an abstract two-tone token (app-icon friendly)
     logo.html            a contact sheet (light + reversed), guardian-checkable

   Usage: node scripts/generate-logo.js [--config <path>] [--out <dir>]
   ============================================================================= */

'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const TEMPLATE_DIR = path.join(ROOT, 'templates');

function parseArgs(argv) {
  const args = { config: null, out: null, help: false };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--config') args.config = argv[++i];
    else if (argv[i] === '--out') args.out = argv[++i];
    else if (argv[i] === '--help' || argv[i] === '-h') args.help = true;
  }
  return args;
}

function resolveConfigPath(explicit) {
  if (explicit) return path.resolve(explicit);
  const generated = path.join(ROOT, 'intro-output', 'brand.json');
  if (fs.existsSync(generated)) return generated;
  return path.join(ROOT, 'config', 'brand.example.json');
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/* --- derive the token set we need (roles → hex, fonts, name, initials) ----- */
function tokens(brand) {
  const s = brand.style || {};
  const pal = s.palette || [];
  const byRole = {};
  for (const c of pal) byRole[c.role] = c.hex;
  const type = s.type || {};
  const name = ((brand.brand && brand.brand.name) || 'Your Brand').trim();
  const words = name.split(/\s+/).filter(Boolean);
  const initials = (words.length > 1
    ? words.slice(0, 2).map((w) => w[0]).join('')
    : name.slice(0, 2)
  ).toUpperCase();
  return {
    brand1: byRole['brand-1'] || (pal[0] && pal[0].hex) || '#334155',
    brand2: byRole['brand-2'] || (pal[1] && pal[1].hex) || '#64748b',
    ink: byRole['neutral-dark'] || '#14181d',
    cream: byRole['neutral-light'] || '#f7f7f5',
    headline: type.headline || 'Georgia',
    body: type.body || 'system-ui',
    radius: s.radius || '10px',
    name,
    words,
    initials,
  };
}

function fontLinks(t) {
  const fams = [t.headline, t.body]
    .filter(Boolean)
    .map((f) => f.trim().replace(/\s+/g, '+'))
    .map((f) => `family=${f}:ital,wght@0,400;0,600;0,700;1,400;1,600`);
  if (!fams.length) return '';
  return (
    '<link rel="preconnect" href="https://fonts.googleapis.com">\n' +
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
    `<link href="https://fonts.googleapis.com/css2?${fams.join('&')}&display=swap" rel="stylesheet">`
  );
}

/* --- the four marks, as SVG strings (colors passed in so we can reverse) ---- */
// Each returns a self-contained <svg>. `c` = { m1, m2, ink, paper, headline }.

function svgMonogram(t, c) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="${esc(t.name)} monogram">
  <rect x="2" y="2" width="60" height="60" rx="15" fill="${c.m1}"/>
  <text x="32" y="44" text-anchor="middle" font-family="${esc(t.headline)}, Georgia, serif" font-weight="800" font-size="30" fill="${c.paper}">${esc(t.initials)}</text>
</svg>`;
}

function svgWordmark(t, c) {
  // all-but-last word in ink, last word italic in brand-1 (the "signature" accent)
  const last = t.words.length > 1 ? t.words[t.words.length - 1] : '';
  const head = t.words.length > 1 ? t.words.slice(0, -1).join(' ') : t.name;
  const headTsp = `<tspan fill="${c.ink}">${esc(head)}${last ? '' : ''}</tspan>`;
  const lastTsp = last ? `<tspan fill="${c.m1}" font-style="italic">${esc(last)}</tspan>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 84" role="img" aria-label="${esc(t.name)} wordmark">
  <text x="18" y="56" font-family="${esc(t.headline)}, Georgia, serif" font-weight="700" font-size="46" letter-spacing="-0.5">${headTsp}${lastTsp}</text>
</svg>`;
}

function svgEmblem(t, c) {
  const arc = t.name.toUpperCase();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" role="img" aria-label="${esc(t.name)} emblem">
  <defs><path id="arc" d="M22 60 A38 38 0 0 1 98 60" fill="none"/></defs>
  <circle cx="60" cy="60" r="55" fill="none" stroke="${c.m1}" stroke-width="2.4"/>
  <circle cx="60" cy="60" r="49" fill="none" stroke="${c.m1}" stroke-width="1.1"/>
  <text font-family="${esc(t.headline)}, Georgia, serif" font-weight="700" font-size="12" letter-spacing="2.2" fill="${c.ink}"><textPath href="#arc" startOffset="50%" text-anchor="middle">${esc(arc)}</textPath></text>
  <text x="60" y="72" text-anchor="middle" font-family="${esc(t.headline)}, Georgia, serif" font-weight="800" font-size="26" fill="${c.m1}">${esc(t.initials)}</text>
  <rect x="16.5" y="57" width="5" height="5" rx="1" fill="${c.m2}" transform="rotate(45 19 59.5)"/>
  <rect x="98.5" y="57" width="5" height="5" rx="1" fill="${c.m2}" transform="rotate(45 101 59.5)"/>
  <line x1="46" y1="86" x2="74" y2="86" stroke="${c.m2}" stroke-width="2" stroke-linecap="round"/>
</svg>`;
}

function svgMark(t, c) {
  // abstract two-tone token — two overlapping rounded chips; app-icon friendly
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="${esc(t.name)} mark">
  <rect x="10" y="10" width="34" height="34" rx="11" fill="${c.m2}"/>
  <rect x="20" y="20" width="34" height="34" rx="11" fill="${c.m1}"/>
  <circle cx="37" cy="37" r="6.5" fill="${c.paper}"/>
</svg>`;
}

const MARKS = [
  { key: 'monogram', title: 'Monogram', build: svgMonogram, why: 'Initials in the brand face — scales to a favicon.' },
  { key: 'wordmark', title: 'Wordmark', build: svgWordmark, why: 'The name itself, with a signature accent on the last word.', wide: true },
  { key: 'emblem', title: 'Emblem', build: svgEmblem, why: 'A stamp/badge — leans vintage and trustworthy.' },
  { key: 'mark', title: 'Abstract mark', build: svgMark, why: 'A flexible two-tone token for product surfaces.' },
];

// color sets for the two grounds
function colorsOnLight(t) { return { m1: t.brand1, m2: t.brand2, ink: t.ink, paper: t.cream, headline: t.headline }; }
function colorsOnDark(t) { return { m1: t.cream, m2: t.cream, ink: t.cream, paper: t.ink, headline: t.headline }; }

function buildContactSheet(brand, t) {
  const notice = fs.readFileSync(path.join(TEMPLATE_DIR, '_notice.html'), 'utf8');
  const cl = colorsOnLight(t);
  const cd = colorsOnDark(t);

  const cards = MARKS.map((m) => {
    const light = m.build(t, cl);
    const dark = m.build(t, cd);
    const wideCls = m.wide ? ' board--wide' : '';
    return `      <section class="concept">
        <div class="concept__head"><h3>${esc(m.title)}</h3><p>${esc(m.why)}</p></div>
        <div class="boards">
          <div class="board board--light${wideCls}">${light}<span class="board__tag">on ${esc(t.name && t.words ? 'cream' : 'light')}</span></div>
          <div class="board board--dark${wideCls}">${dark}<span class="board__tag">reversed</span></div>
        </div>
      </section>`;
  }).join('\n');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.name)} — Logo Concepts (Intro / Exploratory)</title>
<meta name="description" content="Exploratory MVP logo concepts for ${esc(t.name)}. Generated by yd-playbook-intro.">
<meta name="status" content="intro-exploratory">
<meta name="generator" content="yd-playbook-intro">
${fontLinks(t)}
<style>
  :root{
    --brand-1:${t.brand1}; --brand-2:${t.brand2}; --ink:${t.ink}; --cream:${t.cream};
    --font-headline:"${esc(t.headline)}",Georgia,serif;
    --font-body:"${esc(t.body)}",system-ui,-apple-system,"Segoe UI",sans-serif;
    --radius:${t.radius};
  }
  *{box-sizing:border-box}
  body{margin:0;background:var(--cream);color:var(--ink);font-family:var(--font-body);line-height:1.55}
  .wrap{max-width:960px;margin:0 auto;padding:0 1.25rem 4rem}
  .intro-notice{display:flex;flex-wrap:wrap;align-items:center;gap:.6rem;background:#2b2118;color:#fdf6ec;
    border-bottom:3px solid #e0a458;padding:.7rem 1.25rem;font-size:.9rem;position:sticky;top:0;z-index:10}
  .intro-notice__badge{background:#e0a458;color:#2b2118;font-weight:700;padding:.15rem .5rem;border-radius:4px;white-space:nowrap}
  header.hero{padding:2.4rem 0 1rem}
  .eyebrow{font-family:var(--font-body);text-transform:uppercase;letter-spacing:.16em;font-size:.72rem;
    font-weight:700;color:var(--brand-1);margin:0 0 .5rem}
  h1{font-family:var(--font-headline);font-size:clamp(2rem,5vw,3rem);margin:0;line-height:1.05}
  h1 .accent{color:var(--brand-1);font-style:italic}
  .lead{color:rgba(0,0,0,.6);max-width:60ch;margin:.6rem 0 0}
  .concept{margin-top:2.2rem;border-top:1px solid rgba(0,0,0,.1);padding-top:1.2rem}
  .concept__head h3{font-family:var(--font-headline);font-size:1.4rem;margin:0}
  .concept__head p{margin:.2rem 0 0;color:rgba(0,0,0,.6);font-size:.95rem}
  .boards{display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-top:1rem}
  @media (max-width:640px){.boards{grid-template-columns:1fr}}
  .board{position:relative;display:flex;align-items:center;justify-content:center;min-height:150px;
    padding:1.6rem;border-radius:var(--radius);border:1px solid rgba(0,0,0,.08)}
  .board svg{max-width:78%;max-height:120px;height:auto}
  .board--wide svg{max-width:92%}
  .board--light{background:var(--cream)}
  .board--dark{background:var(--ink)}
  .board__tag{position:absolute;left:.7rem;bottom:.55rem;font-family:var(--font-body);font-size:.62rem;
    letter-spacing:.14em;text-transform:uppercase;opacity:.55;font-weight:700}
  .board--dark .board__tag{color:var(--cream)}
  footer.doc-foot{margin-top:3rem;padding-top:1.5rem;border-top:1px solid rgba(0,0,0,.1);
    color:rgba(0,0,0,.55);font-size:.85rem}
</style>
</head>
<body>
${notice}
<div class="wrap">
  <header class="hero">
    <p class="eyebrow">Logo Concepts · MVP directions</p>
    <h1>${esc(t.words.slice(0, -1).join(' ') || t.name)}${t.words.length > 1 ? ' <span class="accent">' + esc(t.words[t.words.length - 1]) + '</span>' : ''}</h1>
    <p class="lead">Four exploratory marks, drawn only from your <code>brand.json</code> tokens —
    ${esc(t.name)}'s palette and headline face. Pick a direction to refine in the real Playbook.</p>
  </header>
${cards}
  <footer class="doc-foot">
    Exploratory logo concepts for ${esc(t.name)} · generated ${new Date().toISOString().slice(0, 10)} by
    yd-playbook-intro · <strong>not final artwork.</strong>
  </footer>
</div>
</body>
</html>
`;
}

function main() {
  const args = parseArgs(process.argv);
  if (args.help) {
    console.log('Usage: node scripts/generate-logo.js [--config <path>] [--out <dir>]');
    return;
  }
  const configPath = resolveConfigPath(args.config);
  const outDir = path.resolve(args.out || path.join(ROOT, 'intro-output'));
  if (!fs.existsSync(configPath)) {
    console.error(`✖ No brand config found at ${configPath}`);
    process.exit(1);
  }
  let brand;
  try {
    brand = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  } catch (e) {
    console.error(`✖ Could not parse ${configPath}: ${e.message}`);
    process.exit(1);
  }

  const t = tokens(brand);
  const logoDir = path.join(outDir, 'logo');
  fs.mkdirSync(logoDir, { recursive: true });

  // standalone SVGs (in brand colors, on transparent/tile grounds)
  const cl = colorsOnLight(t);
  for (const m of MARKS) {
    const file = path.join(logoDir, `${m.key}.svg`);
    fs.writeFileSync(file, m.build(t, cl) + '\n');
    console.log(`✓ ${path.relative(ROOT, file)}`);
  }

  // contact sheet
  const sheetPath = path.join(outDir, 'logo.html');
  fs.writeFileSync(sheetPath, buildContactSheet(brand, t));
  console.log(`✓ ${path.relative(ROOT, sheetPath)}`);

  console.log(`\nGenerated ${MARKS.length} exploratory logo concepts for ${t.name}.`);
  console.log('Next: npm run guardian   (QA them)   then   npm run bundle   (zip for download)');
}

main();
