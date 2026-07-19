#!/usr/bin/env node
/* =============================================================================
   generate-deck.js — render an exploratory pitch deck (.pptx) from a brand.json
   -----------------------------------------------------------------------------
   Optional extension module for the yd-playbook-intro sandbox. Like the other
   engines, the skill decides *what*; this script does the mechanical rendering.
   It reads ONLY what brand.json already holds (name, one-liner, positioning,
   the three messaging pillars, audience, voice, palette, fonts) and fills a
   ~12-slide accelerator-style deck. Founder-specific numbers (market, traction,
   team, ask) are left as clearly-labeled PLACEHOLDERS — no invented facts.

   Dependency: pptxgenjs only (pure JS — no native binaries, no network). Every
   slide is drawn with native shapes + text, so it opens in any PowerPoint and
   runs in any sandbox. The exploratory notice is baked in by this engine (cover
   badge + per-slide footer + file properties), so the deck cannot be generated
   without it.

   Usage: node scripts/generate-deck.js [--config <path>] [--out <dir>]
   ============================================================================= */

'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

let pptxgen;
try {
  pptxgen = require('pptxgenjs');
} catch (e) {
  console.error('✖ This module needs the "pptxgenjs" package.');
  console.error('  Run:  npm install   (from the repo root), then re-run "npm run deck".');
  process.exit(1);
}

function parseArgs(argv) {
  const a = { config: null, out: null, help: false };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--config') a.config = argv[++i];
    else if (argv[i] === '--out') a.out = argv[++i];
    else if (argv[i] === '--help' || argv[i] === '-h') a.help = true;
  }
  return a;
}
function resolveConfigPath(explicit) {
  if (explicit) return path.resolve(explicit);
  const gen = path.join(ROOT, 'intro-output', 'brand.json');
  if (fs.existsSync(gen)) return gen;
  return path.join(ROOT, 'config', 'brand.example.json');
}
const hx = (h) => String(h || '').replace('#', '') || '000000';

function tokens(brand) {
  const s = brand.style || {};
  const pal = s.palette || [];
  const byRole = {};
  for (const c of pal) byRole[c.role] = c.hex;
  const type = s.type || {};
  const b = brand.brand || {};
  const m = brand.messaging || {};
  const v = brand.voice || {};
  const name = (b.name || 'Your Brand').trim();
  const words = name.split(/\s+/).filter(Boolean);
  const initials = (words.length > 1 ? words.slice(0, 2).map((w) => w[0]).join('') : name.slice(0, 2)).toUpperCase();
  return {
    brand1: hx(byRole['brand-1'] || (pal[0] && pal[0].hex) || '#334155'),
    brand2: hx(byRole['brand-2'] || (pal[1] && pal[1].hex) || '#64748b'),
    ink: hx(byRole['neutral-dark'] || '#1b1b1b'),
    cream: hx(byRole['neutral-light'] || '#f6f2ea'),
    headline: type.headline || 'Georgia',
    body: type.body || 'Calibri',
    name, words, initials,
    oneLiner: b.one_liner || '[One-line description of what you do]',
    positioning: b.positioning || '[Your positioning — the ___ that ___ for ___]',
    pillars: (m.pillars || []).slice(0, 3),
    audience: m.audience || {},
    guardrails: m.guardrails || [],
    adjectives: v.adjectives || [],
    sample: v.sample_in_voice || '',
  };
}

(async () => {
  const args = parseArgs(process.argv);
  if (args.help) { console.log('Usage: node scripts/generate-deck.js [--config <path>] [--out <dir>]'); return; }
  const configPath = resolveConfigPath(args.config);
  const outDir = path.resolve(args.out || path.join(ROOT, 'intro-output'));
  if (!fs.existsSync(configPath)) { console.error(`✖ No brand config found at ${configPath}`); process.exit(1); }
  let brand;
  try { brand = JSON.parse(fs.readFileSync(configPath, 'utf8')); }
  catch (e) { console.error(`✖ Could not parse ${configPath}: ${e.message}`); process.exit(1); }

  const t = tokens(brand);
  const W = 13.333, H = 7.5, M = 0.62;
  const MUTED = '8A7B69', HAIR = 'E4D9C7', PAPER = 'FBF7EF';
  const HEAD = t.headline, BODY = t.body;

  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE';
  pres.title = `${t.name} — Pitch Deck (Exploratory)`;
  pres.subject = 'intro-exploratory';
  pres.company = 'yd-playbook-intro';
  pres.author = 'yd-playbook-intro';

  const shadow = () => ({ type: 'outer', color: '000000', opacity: 0.14, blur: 8, offset: 3, angle: 90 });
  const card = (s, x, y, w, h, fill) => s.addShape(pres.ShapeType.roundRect, { x, y, w, h, rectRadius: 0.09, fill: { color: fill || 'FFFFFF' }, line: { color: HAIR, width: 1 }, shadow: shadow() });
  const eyebrow = (s, txt, color) => s.addText(String(txt).toUpperCase(), { x: M, y: M, w: 9, h: 0.3, fontFace: BODY, fontSize: 11, bold: true, color, charSpacing: 3, margin: 0 });
  const title = (s, txt, color, w, size) => s.addText(txt, { x: M, y: M + 0.42, w: w || W - 2 * M, h: 1.1, fontFace: HEAD, fontSize: size || 32, bold: true, color, valign: 'top', margin: 0, lineSpacingMultiple: 1.0 });
  const wordmark = (words, color, accent) => {
    const last = words.length > 1 ? words[words.length - 1] : '';
    const head = words.length > 1 ? words.slice(0, -1).join(' ') : words.join(' ');
    const runs = [{ text: head + (last ? '' : ''), options: { color } }];
    if (last) runs.push({ text: last, options: { color: accent, italic: true } });
    return runs;
  };
  const mark = (s, x, y, d) => {
    s.addShape(pres.ShapeType.roundRect, { x, y, w: d, h: d, rectRadius: d * 0.28, fill: { color: t.brand1 }, line: { type: 'none' } });
    s.addText(t.initials, { x, y, w: d, h: d, fontFace: HEAD, bold: true, fontSize: d * 34, color: t.cream, align: 'center', valign: 'middle', margin: 0 });
  };
  const footerNote = (s, n, dark) => {
    s.addText('⚠ Exploratory concept — generated by yd-playbook-intro · not final', { x: M, y: H - 0.46, w: 9.5, h: 0.28, fontFace: BODY, italic: true, fontSize: 9, color: dark ? '8A7A66' : MUTED, margin: 0, valign: 'middle' });
    s.addText(String(n), { x: W - M - 0.5, y: H - 0.46, w: 0.5, h: 0.28, fontFace: BODY, fontSize: 9, color: dark ? '8A7A66' : MUTED, align: 'right', margin: 0, valign: 'middle' });
  };

  // 1 — COVER
  {
    const s = pres.addSlide(); s.background = { color: t.ink };
    mark(s, M, 1.4, 1.5);
    s.addText(wordmark(t.words, t.cream, t.brand1), { x: M - 0.03, y: 3.05, w: 11, h: 1.4, fontFace: HEAD, bold: true, fontSize: 62, margin: 0 });
    s.addText(t.oneLiner, { x: M, y: 4.5, w: 9.2, h: 0.9, fontFace: BODY, fontSize: 16, color: 'D8CDBB', margin: 0, lineSpacingMultiple: 1.15 });
    s.addShape(pres.ShapeType.roundRect, { x: M, y: 5.7, w: 3.1, h: 0.42, rectRadius: 0.21, fill: { color: '34291F' }, line: { type: 'none' } });
    s.addText('EXPLORATORY CONCEPT', { x: M, y: 5.7, w: 3.1, h: 0.42, fontFace: BODY, bold: true, fontSize: 10, color: 'E0A458', align: 'center', valign: 'middle', charSpacing: 2, margin: 0 });
    s.addText('hello@yourbrand.com  ·  yourbrand.com  ·  [your name]', { x: M, y: H - 0.8, w: 11, h: 0.3, fontFace: BODY, fontSize: 11, color: '9A8B78', margin: 0, charSpacing: 1 });
  }

  // 2 — PROBLEM
  {
    const s = pres.addSlide(); s.background = { color: PAPER };
    eyebrow(s, 'The problem', t.brand1);
    title(s, 'The problem worth solving', t.ink, 9);
    s.addText([{ text: 'For ', options: { color: MUTED } }, { text: t.audience.primary || '[your primary audience]', options: { color: t.ink, bold: true } }, { text: ' — the everyday pain is real and unmet.', options: { color: MUTED } }],
      { x: M, y: 2.35, w: W - 2 * M, h: 0.6, fontFace: BODY, fontSize: 15, margin: 0, lineSpacingMultiple: 1.15 });
    const pains = ['[Pain #1 — what breaks today, in one sentence.]', '[Pain #2 — the cost of the status quo.]', '[Pain #3 — why existing tools fall short.]'];
    const cw = (W - 2 * M - 2 * 0.4) / 3; let x = M;
    for (const p of pains) {
      card(s, x, 3.2, cw, 2.7, 'FFFFFF');
      s.addText(p, { x: x + 0.3, y: 3.5, w: cw - 0.6, h: 2.1, fontFace: HEAD, fontSize: 16, color: t.ink, margin: 0, valign: 'top', lineSpacingMultiple: 1.15 });
      x += cw + 0.4;
    }
    s.addText('Replace the brackets with the specific pains your audience feels.', { x: M, y: 6.1, w: 11, h: 0.3, fontFace: BODY, italic: true, fontSize: 10.5, color: t.brand1, margin: 0 });
    footerNote(s, 2, false);
  }

  // 3 — SOLUTION
  {
    const s = pres.addSlide(); s.background = { color: PAPER };
    eyebrow(s, 'The solution', t.brand1);
    title(s, `Meet ${t.name}`, t.ink, 11);
    s.addText(t.positioning.charAt(0).toUpperCase() + t.positioning.slice(1) + '.', { x: M, y: 2.6, w: W - 2 * M, h: 2.2, fontFace: HEAD, fontSize: 30, color: t.ink, margin: 0, lineSpacingMultiple: 1.1, valign: 'top' });
    s.addText(t.oneLiner, { x: M, y: 5.4, w: 9.5, h: 0.7, fontFace: BODY, fontSize: 15, color: MUTED, margin: 0, lineSpacingMultiple: 1.15 });
    footerNote(s, 3, false);
  }

  // 4 — PILLARS (token-driven)
  {
    const s = pres.addSlide(); s.background = { color: PAPER };
    eyebrow(s, 'Why it works', t.brand1);
    title(s, 'What we want people to believe', t.ink, 11);
    const pillars = t.pillars.length ? t.pillars : [{ title: '[Pillar 1]', rationale: '[Why it matters]' }, { title: '[Pillar 2]', rationale: '[Why it matters]' }, { title: '[Pillar 3]', rationale: '[Why it matters]' }];
    const cw = (W - 2 * M - (pillars.length - 1) * 0.4) / pillars.length; let x = M; const y = 2.7, ch = 3.7;
    let i = 1;
    for (const p of pillars) {
      card(s, x, y, cw, ch, 'FFFFFF');
      s.addText(String(i).padStart(2, '0'), { x: x + 0.32, y: y + 0.3, w: cw - 0.6, h: 0.6, fontFace: HEAD, italic: true, bold: true, fontSize: 24, color: t.brand2, margin: 0 });
      s.addText(p.title, { x: x + 0.32, y: y + 1.0, w: cw - 0.64, h: 1.1, fontFace: HEAD, bold: true, fontSize: 19, color: t.ink, margin: 0, valign: 'top', lineSpacingMultiple: 1.0 });
      s.addText(p.rationale, { x: x + 0.32, y: y + 2.15, w: cw - 0.64, h: 1.4, fontFace: BODY, fontSize: 13.5, color: MUTED, margin: 0, valign: 'top', lineSpacingMultiple: 1.2 });
      x += cw + 0.4; i++;
    }
    footerNote(s, 4, false);
  }

  // 5 — WHO IT'S FOR
  {
    const s = pres.addSlide(); s.background = { color: PAPER };
    eyebrow(s, 'Audience', t.brand1);
    title(s, "Who it's for — and who it isn't", t.ink, 11);
    const colW = (W - 2 * M - 0.5) / 2;
    card(s, M, 2.7, colW, 3.4, 'FFFFFF');
    s.addText('FOR', { x: M + 0.35, y: 3.0, w: colW - 0.7, h: 0.4, fontFace: BODY, bold: true, fontSize: 12, color: t.brand2, charSpacing: 2, margin: 0 });
    s.addText(t.audience.primary || '[Your primary audience]', { x: M + 0.35, y: 3.45, w: colW - 0.7, h: 2.3, fontFace: HEAD, fontSize: 19, color: t.ink, margin: 0, valign: 'top', lineSpacingMultiple: 1.15 });
    const x2 = M + colW + 0.5;
    card(s, x2, 2.7, colW, 3.4, 'F5EEE1');
    s.addText('NOT FOR', { x: x2 + 0.35, y: 3.0, w: colW - 0.7, h: 0.4, fontFace: BODY, bold: true, fontSize: 12, color: MUTED, charSpacing: 2, margin: 0 });
    s.addText(t.audience.not_for || '[Who this is deliberately not for]', { x: x2 + 0.35, y: 3.45, w: colW - 0.7, h: 2.3, fontFace: HEAD, fontSize: 19, color: t.ink, margin: 0, valign: 'top', lineSpacingMultiple: 1.15 });
    footerNote(s, 5, false);
  }

  // 6 — HOW WE SOUND (voice; only if present)
  if (t.adjectives.length || t.sample) {
    const s = pres.addSlide(); s.background = { color: PAPER };
    eyebrow(s, 'Brand voice', t.brand1);
    title(s, 'How we sound', t.ink, 11);
    let cx = M; const cy = 2.6;
    for (const adj of t.adjectives.slice(0, 5)) {
      const wpx = 0.4 + adj.length * 0.13;
      s.addShape(pres.ShapeType.roundRect, { x: cx, y: cy, w: wpx, h: 0.5, rectRadius: 0.25, fill: { color: 'F1E7D6' }, line: { type: 'none' } });
      s.addText(adj, { x: cx, y: cy, w: wpx, h: 0.5, fontFace: BODY, bold: true, fontSize: 13, color: t.brand1, align: 'center', valign: 'middle', margin: 0 });
      cx += wpx + 0.25;
    }
    if (t.sample) {
      card(s, M, 3.6, W - 2 * M, 2.3, 'FFFFFF');
      s.addText('IN OUR VOICE', { x: M + 0.4, y: 3.85, w: 6, h: 0.35, fontFace: BODY, bold: true, fontSize: 11, color: MUTED, charSpacing: 2, margin: 0 });
      s.addText('“' + t.sample + '”', { x: M + 0.4, y: 4.25, w: W - 2 * M - 0.8, h: 1.4, fontFace: HEAD, italic: true, fontSize: 20, color: t.ink, margin: 0, valign: 'top', lineSpacingMultiple: 1.15 });
    }
    footerNote(s, 6, false);
  }

  // helper for placeholder "stat" slides
  const placeholderSlide = (n, eb, ttl, cards) => {
    const s = pres.addSlide(); s.background = { color: PAPER };
    eyebrow(s, eb, t.brand1);
    title(s, ttl, t.ink, 11);
    s.addText('Placeholders — drop in your real numbers before you send this.', { x: M, y: M + 1.18, w: 10, h: 0.4, fontFace: BODY, italic: true, fontSize: 12.5, color: t.brand1, margin: 0 });
    const cw = (W - 2 * M - (cards.length - 1) * 0.4) / cards.length; let x = M; const y = 2.7, ch = 3.4;
    for (const c of cards) {
      card(s, x, y, cw, ch, 'FFFFFF');
      s.addText(c.big, { x: x + 0.25, y: y + 0.4, w: cw - 0.5, h: 1.0, fontFace: HEAD, bold: true, fontSize: 30, color: t.brand1, align: 'center', margin: 0 });
      s.addText(c.label, { x: x + 0.25, y: y + 1.5, w: cw - 0.5, h: 0.5, fontFace: BODY, bold: true, fontSize: 14, color: t.ink, align: 'center', margin: 0 });
      s.addText(c.sub, { x: x + 0.3, y: y + 2.1, w: cw - 0.6, h: 1.1, fontFace: BODY, fontSize: 12, color: MUTED, align: 'center', margin: 0, lineSpacingMultiple: 1.15 });
      x += cw + 0.4;
    }
    footerNote(s, n, false);
    return s;
  };

  // 7 — MARKET
  placeholderSlide(7, 'Market', 'A market worth chasing', [
    { big: '[ TAM ]', label: 'Total market', sub: 'Everyone who could ever use this.' },
    { big: '[ SAM ]', label: 'Serviceable', sub: 'The slice you can realistically reach.' },
    { big: '[ SOM ]', label: 'Obtainable', sub: 'Your beachhead in the next 2–3 years.' },
  ]);

  // 8 — BUSINESS MODEL
  placeholderSlide(8, 'Business model', 'How we make money', [
    { big: '[ $ /mo ]', label: 'Subscription', sub: 'Your core recurring plan.' },
    { big: '[ % ]', label: 'Partnerships', sub: 'Affiliate / revenue-share upside.' },
    { big: '[ ? ]', label: 'Expansion', sub: 'The next revenue line as you grow.' },
  ]);

  // 9 — TRACTION
  placeholderSlide(9, 'Traction', 'Early signal', [
    { big: '[ 0,000 ]', label: 'Users / waitlist', sub: 'Your headline growth number.' },
    { big: '[ 00% ]', label: 'Retention', sub: 'Proof people come back.' },
    { big: '[ 00% ]', label: 'MoM growth', sub: 'The slope that matters.' },
  ]);

  // 10 — TEAM
  {
    const s = pres.addSlide(); s.background = { color: PAPER };
    eyebrow(s, 'Team', t.brand1);
    title(s, "Who's building it", t.ink, 11);
    s.addText('Replace with your founders — why you are unfairly suited to win this.', { x: M, y: M + 1.18, w: 11, h: 0.4, fontFace: BODY, italic: true, fontSize: 12.5, color: MUTED, margin: 0 });
    const initials = ['A', 'B', 'C']; const cw = (W - 2 * M - 2 * 0.4) / 3; let x = M; const y = 2.75, ch = 3.4;
    for (const ini of initials) {
      card(s, x, y, cw, ch, 'FFFFFF');
      const d = 1.2, ox = x + (cw - d) / 2;
      s.addShape(pres.ShapeType.ellipse, { x: ox, y: y + 0.4, w: d, h: d, fill: { color: 'F1E4D5' }, line: { type: 'none' } });
      s.addText(ini, { x: ox, y: y + 0.4, w: d, h: d, fontFace: HEAD, bold: true, fontSize: 32, color: t.brand1, align: 'center', valign: 'middle', margin: 0 });
      s.addText('[Founder Name]', { x: x + 0.25, y: y + 1.75, w: cw - 0.5, h: 0.4, fontFace: HEAD, bold: true, fontSize: 16, color: t.ink, align: 'center', margin: 0 });
      s.addText('[Role]', { x: x + 0.25, y: y + 2.15, w: cw - 0.5, h: 0.35, fontFace: BODY, bold: true, fontSize: 12, color: t.brand2, align: 'center', charSpacing: 1, margin: 0 });
      s.addText('[One line on the edge they bring.]', { x: x + 0.3, y: y + 2.55, w: cw - 0.6, h: 0.8, fontFace: BODY, fontSize: 12, color: MUTED, align: 'center', margin: 0, lineSpacingMultiple: 1.15 });
      x += cw + 0.4;
    }
    footerNote(s, 10, false);
  }

  // 11 — THE ASK
  {
    const s = pres.addSlide(); s.background = { color: t.ink };
    eyebrow(s, 'The ask', t.brand1);
    s.addText('What we’re raising', { x: M, y: M + 0.42, w: 11, h: 1.0, fontFace: HEAD, bold: true, fontSize: 32, color: t.cream, valign: 'top', margin: 0 });
    s.addText('$[ amount ]', { x: M, y: 2.1, w: 7, h: 1.2, fontFace: HEAD, bold: true, fontSize: 58, color: t.brand1, margin: 0 });
    s.addText('to reach [ milestone ] in [ timeframe ].', { x: M, y: 3.35, w: 7, h: 0.8, fontFace: HEAD, italic: true, fontSize: 18, color: t.cream, margin: 0, lineSpacingMultiple: 1.15 });
    const uses = [['Product', '[ % ]'], ['Growth', '[ % ]'], ['Team', '[ % ]']];
    let y = 2.0; const cx = 8.2, cwid = W - M - 8.2, ch = 1.15;
    for (const [labl, pct] of uses) {
      s.addShape(pres.ShapeType.roundRect, { x: cx, y, w: cwid, h: ch, rectRadius: 0.08, fill: { color: '34291F' }, line: { type: 'none' } });
      s.addText(labl, { x: cx + 0.3, y, w: cwid - 1.6, h: ch, fontFace: HEAD, bold: true, fontSize: 18, color: t.cream, valign: 'middle', margin: 0 });
      s.addText(pct, { x: cx + cwid - 1.5, y, w: 1.2, h: ch, fontFace: HEAD, bold: true, fontSize: 22, color: t.brand2 === t.brand2 ? '9FB36B' : t.brand2, align: 'right', valign: 'middle', margin: 0 });
      y += ch + 0.2;
    }
    footerNote(s, 11, true);
  }

  // 12 — CLOSE
  {
    const s = pres.addSlide(); s.background = { color: t.ink };
    mark(s, (W - 1.5) / 2, 1.5, 1.5);
    s.addText(wordmark(t.words, t.cream, t.brand1), { x: 0, y: 3.25, w: W, h: 1.1, fontFace: HEAD, bold: true, fontSize: 48, align: 'center', margin: 0 });
    s.addText(t.oneLiner, { x: 1, y: 4.4, w: W - 2, h: 0.8, fontFace: HEAD, italic: true, fontSize: 18, color: t.brand1, align: 'center', margin: 0, lineSpacingMultiple: 1.1 });
    s.addText('hello@yourbrand.com  ·  yourbrand.com  ·  [your name]', { x: 0, y: 5.7, w: W, h: 0.4, fontFace: BODY, fontSize: 13, color: '9A8B78', align: 'center', charSpacing: 1, margin: 0 });
    s.addText('Exploratory concept — generated by yd-playbook-intro · not final', { x: 0, y: H - 0.6, w: W, h: 0.3, fontFace: BODY, italic: true, fontSize: 10, color: '6E5F4C', align: 'center', margin: 0 });
  }

  const outFile = path.join(outDir, 'pitch-deck.pptx');
  fs.mkdirSync(outDir, { recursive: true });
  await pres.writeFile({ fileName: outFile });
  console.log(`✓ ${path.relative(ROOT, outFile)}`);
  console.log(`\nGenerated an exploratory pitch deck for ${t.name}.`);
  console.log('Slides pull your positioning, pillars, audience & voice from brand.json;');
  console.log('market / traction / team / ask are labeled placeholders to fill in.');
  console.log('Next: npm run bundle   (zip for download)');
})().catch((e) => { console.error('✖ Deck generation failed:', e.message); process.exit(1); });
