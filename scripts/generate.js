#!/usr/bin/env node
/* =============================================================================
   generate.js — fill the HTML templates from a brand.json
   -----------------------------------------------------------------------------
   The intro-setup skill captures the user's answers into a brand.json, then runs
   this to produce the three exploratory artifacts. Keeping generation in a small,
   deterministic script (rather than free-hand) is the same "skill drives, engine
   does the mechanical work" split the real Playbook uses.

   Usage:
     node scripts/generate.js [--config <path>] [--out <dir>]
   Defaults: --config intro-output/brand.json (falls back to config/brand.example.json)
             --out intro-output
   ============================================================================= */

'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const TEMPLATE_DIR = path.join(ROOT, 'templates');

const ARTIFACTS = [
  { template: 'style-tile.template.html', out: 'style-tile.html' },
  { template: 'style-guide.template.html', out: 'style-guide.html' },
  { template: 'messaging-framework.template.html', out: 'messaging-framework.html' },
];

function parseArgs(argv) {
  const args = { config: null, out: null };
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

/* --- tiny template engine: {{> partial}}, {{# each path}}..{{/each}}, {{ path }} */

function getPath(ctx, expr) {
  expr = expr.trim();
  if (expr === '.') return ctx.__self !== undefined ? ctx.__self : ctx;
  if (expr === 'index1') return ctx.__index1 !== undefined ? ctx.__index1 : '';
  // "item.foo.bar" resolves against ctx; leading "item" is the loop element alias
  const parts = expr.split('.');
  let cur = ctx;
  for (const p of parts) {
    if (p === 'item') { cur = ctx.__self !== undefined ? ctx.__self : ctx; continue; }
    if (cur == null) return '';
    cur = cur[p];
  }
  return cur == null ? '' : cur;
}

function renderPartials(tpl) {
  return tpl.replace(/\{\{>\s*([a-zA-Z0-9_\-]+)\s*\}\}/g, (_, name) => {
    const file = path.join(TEMPLATE_DIR, name.endsWith('.html') ? name : name + '.html');
    if (!fs.existsSync(file)) throw new Error(`Partial not found: ${name} (${file})`);
    return fs.readFileSync(file, 'utf8');
  });
}

function renderEach(tpl, ctx) {
  const re = /\{\{#\s*each\s+([^\}]+?)\s*\}\}([\s\S]*?)\{\{\/each\}\}/g;
  return tpl.replace(re, (_, listExpr, inner) => {
    const list = getPath(ctx, listExpr);
    if (!Array.isArray(list)) return '';
    return list.map((el, i) => {
      const childCtx = Object.assign(Object.create(ctx), {
        __self: el, __index1: i + 1, __index0: i,
      });
      // render nested eaches then scalars for each element
      return renderScalars(renderEach(inner, childCtx), childCtx);
    }).join('');
  });
}

function renderScalars(tpl, ctx) {
  return tpl.replace(/\{\{\s*([^#\/>][^\}]*?)\s*\}\}/g, (_, expr) => {
    const v = getPath(ctx, expr);
    return v == null ? '' : String(v);
  });
}

function render(tpl, ctx) {
  let out = renderPartials(tpl);
  // partials may themselves contain scalars/eaches; process after inlining
  out = renderEach(out, ctx);
  out = renderScalars(out, ctx);
  return out;
}

/* --- computed values injected as ctx.computed ------------------------------ */

function buildComputed(brand) {
  const s = brand.style || {};
  const pal = s.palette || [];
  const byRole = {};
  for (const c of pal) byRole[c.role] = c.hex;
  const type = s.type || {};

  const cssVars = [
    `    --brand-1: ${byRole['brand-1'] || (pal[0] && pal[0].hex) || '#334155'};`,
    `    --brand-2: ${byRole['brand-2'] || (pal[1] && pal[1].hex) || '#64748b'};`,
    `    --neutral-dark: ${byRole['neutral-dark'] || '#14181d'};`,
    `    --neutral-light: ${byRole['neutral-light'] || '#f7f7f5'};`,
    `    --color-brand-1: var(--brand-1);`,
    `    --color-brand-2: var(--brand-2);`,
    `    --color-ink: var(--neutral-dark);`,
    `    --color-cream: var(--neutral-light);`,
    `    --font-headline: "${type.headline || 'Georgia'}", Georgia, serif;`,
    `    --font-body: "${type.body || 'system-ui'}", system-ui, -apple-system, "Segoe UI", sans-serif;`,
    `    --font-mono: "${type.mono || 'JetBrains Mono'}", ui-monospace, SFMono-Regular, monospace;`,
    `    --radius: ${s.radius || '8px'};`,
    `    --radius-full: 999px;`,
    `    --text-sm: clamp(0.85rem, 0.82rem + 0.15vw, 0.95rem);`,
    `    --text-base: clamp(1rem, 0.96rem + 0.2vw, 1.125rem);`,
    `    --text-lg: clamp(1.15rem, 1.05rem + 0.5vw, 1.4rem);`,
    `    --text-xl: clamp(1.4rem, 1.2rem + 1vw, 2rem);`,
    `    --text-display: clamp(2rem, 1.5rem + 2.5vw, 3.5rem);`,
    `    --leading-normal: 1.55;`,
    `    --shadow-sm: 0 1px 2px rgba(0,0,0,.1);`,
  ].join('\n');

  const fams = [type.headline, type.body, type.mono]
    .filter(Boolean)
    .map((f) => f.trim().replace(/\s+/g, '+'))
    .map((f) => `family=${f}:wght@400;600;700`);
  const fontLinks = fams.length
    ? `<link rel="preconnect" href="https://fonts.googleapis.com">\n` +
      `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n` +
      `<link href="https://fonts.googleapis.com/css2?${fams.join('&')}&display=swap" rel="stylesheet">`
    : '';

  return {
    css_vars: cssVars,
    font_links: fontLinks,
    generated_at: new Date().toISOString().slice(0, 10),
  };
}

function main() {
  const args = parseArgs(process.argv);
  if (args.help) {
    console.log('Usage: node scripts/generate.js [--config <path>] [--out <dir>]');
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

  fs.mkdirSync(outDir, { recursive: true });
  const ctx = Object.assign(Object.create(null), brand, { computed: buildComputed(brand) });

  for (const a of ARTIFACTS) {
    const tpl = fs.readFileSync(path.join(TEMPLATE_DIR, a.template), 'utf8');
    const html = render(tpl, ctx);
    fs.writeFileSync(path.join(outDir, a.out), html);
    console.log(`✓ ${path.relative(ROOT, path.join(outDir, a.out))}`);
  }

  // Copy the brand.json into the output dir so the whole deliverable travels together.
  const outConfig = path.join(outDir, 'brand.json');
  if (path.resolve(configPath) !== outConfig) {
    fs.writeFileSync(outConfig, JSON.stringify(brand, null, 2) + '\n');
    console.log(`✓ ${path.relative(ROOT, outConfig)}`);
  }

  console.log(`\nGenerated 3 exploratory artifacts from ${path.relative(ROOT, configPath)}.`);
  console.log('Next: npm run guardian   (QA them)   then   npm run bundle   (zip for download)');
}

main();
