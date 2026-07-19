#!/usr/bin/env node
/* =============================================================================
   brand-guardian.js — the QA engine behind the brand-guardian skill
   -----------------------------------------------------------------------------
   A small, zero-dependency checker that reads the generated artifacts in
   intro-output/ and the captured brand.json, then reports anything off-brand.
   It is deliberately modeled on the real Playbook's ADA scanner: ONE engine,
   TWO severities (ERROR gates, WARN advises), a machine-readable summary and a
   human report, and an exit code you can loop on.

   This is the teaching example of "a basic agent/loop for QA": run it, read the
   findings, fix at the source, run it again — until it's clean.

   Checks
     [ERROR] notice     Every artifact carries the exploratory banner + metadata.
     [ERROR] voice      No "words to avoid" appear in the brand's own copy.
     [WARN ] palette    The configured colors actually show up in the visuals.
     [WARN ] type       The configured fonts actually show up.
     [WARN ] pillars    All three messaging pillars appear in the messaging outline.

   Usage
     node scripts/brand-guardian.js [--dir <dir>] [--config <path>]
                                    [--json] [--report <path>]
   Exit code: 0 = clean (no ERROR findings), 1 = at least one ERROR.
   ============================================================================= */

'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

const ARTIFACTS = ['style-tile.html', 'style-guide.html', 'messaging-framework.html'];
// Optional module outputs: QA'd when present, but never warned-about when absent
// (the logo + any future extension modules are opt-in).
const OPTIONAL_ARTIFACTS = ['logo.html'];
const PALETTE_FILES = new Set(['style-tile.html', 'style-guide.html', 'logo.html']);

function parseArgs(argv) {
  const a = { dir: null, config: null, json: false, report: null, help: false };
  for (let i = 2; i < argv.length; i++) {
    const t = argv[i];
    if (t === '--dir') a.dir = argv[++i];
    else if (t === '--config') a.config = argv[++i];
    else if (t === '--json') a.json = true;
    else if (t === '--report') a.report = argv[++i];
    else if (t === '--help' || t === '-h') a.help = true;
  }
  return a;
}

function resolveConfig(explicit, dir) {
  if (explicit) return path.resolve(explicit);
  const inDir = path.join(dir, 'brand.json');
  if (fs.existsSync(inDir)) return inDir;
  return path.join(ROOT, 'config', 'brand.example.json');
}

function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

// Strip regions that intentionally contain off-brand content (the "is not" and
// "avoid" lists, the "not our voice" example) plus tags/comments — used nowhere
// for voice (voice scans brand.json copy) but handy for keeping checks honest.
function visibleText(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

function collectBrandCopy(brand) {
  const out = [];
  const b = brand.brand || {};
  const v = brand.voice || {};
  const m = brand.messaging || {};
  const push = (field, val) => { if (val) out.push({ field, text: String(val) }); };
  push('brand.one_liner', b.one_liner);
  push('brand.positioning', b.positioning);
  push('voice.sample_in_voice', v.sample_in_voice);
  (m.pillars || []).forEach((p, i) => {
    push(`messaging.pillars[${i}].title`, p.title);
    push(`messaging.pillars[${i}].rationale`, p.rationale);
  });
  if (m.audience) { push('messaging.audience.primary', m.audience.primary); push('messaging.audience.not_for', m.audience.not_for); }
  (m.guardrails || []).forEach((g, i) => push(`messaging.guardrails[${i}]`, g));
  return out;
}

function run(args) {
  const dir = path.resolve(args.dir || path.join(ROOT, 'intro-output'));
  const configPath = resolveConfig(args.config, dir);
  const findings = [];
  const add = (level, check, file, message) => findings.push({ level, check, file, message });

  if (!fs.existsSync(configPath)) {
    return { findings: [{ level: 'ERROR', check: 'config', file: '-', message: `No brand.json found at ${configPath}` }], dir, configPath, files: [] };
  }
  const brand = JSON.parse(fs.readFileSync(configPath, 'utf8'));

  const requiredPresent = ARTIFACTS.filter((f) => fs.existsSync(path.join(dir, f)));
  if (requiredPresent.length === 0) {
    add('ERROR', 'artifacts', '-', `No artifacts found in ${path.relative(ROOT, dir)}/ — run "npm run generate" first.`);
    return { findings, dir, configPath, files: [] };
  }
  for (const f of ARTIFACTS) {
    if (!requiredPresent.includes(f)) add('WARN', 'artifacts', f, 'Expected artifact is missing.');
  }
  // Optional module outputs are checked only when they exist.
  const present = requiredPresent.concat(OPTIONAL_ARTIFACTS.filter((f) => fs.existsSync(path.join(dir, f))));

  const palette = (brand.style && brand.style.palette) || [];
  const type = (brand.style && brand.style.type) || {};
  const pillars = (brand.messaging && brand.messaging.pillars) || [];

  for (const file of present) {
    const html = fs.readFileSync(path.join(dir, file), 'utf8');
    const lower = html.toLowerCase();

    // [ERROR] notice — banner + metadata + comment marker
    const hasBanner = /class="intro-notice"/.test(html);
    const hasMeta = /name="status"\s+content="intro-exploratory"/.test(html);
    const hasComment = /intro \/ exploratory artifact/i.test(html);
    if (!hasBanner || !hasMeta || !hasComment) {
      const missing = [!hasBanner && 'banner', !hasMeta && 'meta status', !hasComment && 'comment marker'].filter(Boolean).join(', ');
      add('ERROR', 'notice', file, `Missing exploratory notice (${missing}). Every intro artifact must be clearly marked.`);
    }

    // [WARN] palette — configured colors should appear in the visuals
    if (PALETTE_FILES.has(file)) {
      for (const c of palette) {
        if (c.hex && !lower.includes(String(c.hex).toLowerCase())) {
          add('WARN', 'palette', file, `Palette color ${c.name} (${c.hex}) does not appear in this artifact.`);
        }
      }
    }

    // [WARN] type — configured fonts should appear
    for (const role of ['headline', 'body']) {
      const fam = type[role];
      if (fam && !lower.includes(String(fam).toLowerCase())) {
        add('WARN', 'type', file, `${role} font "${fam}" does not appear in this artifact.`);
      }
    }

    // [WARN] pillars — messaging outline should reflect all pillars
    if (file === 'messaging-framework.html') {
      for (const p of pillars) {
        if (p.title && !lower.includes(String(p.title).toLowerCase())) {
          add('WARN', 'pillars', file, `Messaging pillar "${p.title}" is not reflected in the outline.`);
        }
      }
    }
  }

  // [ERROR] voice — brand copy must not contain the words-to-avoid
  const avoid = ((brand.voice && brand.voice.words_avoid) || []).filter(Boolean);
  if (avoid.length) {
    const copy = collectBrandCopy(brand);
    for (const { field, text } of copy) {
      const hay = ' ' + text.toLowerCase() + ' ';
      for (const w of avoid) {
        const re = new RegExp(`(^|[^a-z0-9])${esc(String(w).toLowerCase())}([^a-z0-9]|$)`);
        if (re.test(hay)) {
          add('ERROR', 'voice', 'brand.json', `Word to avoid "${w}" appears in ${field}. Rewrite the copy in the brand's own voice.`);
        }
      }
    }
  }

  return { findings, dir, configPath, files: present };
}

/* --- reporting ------------------------------------------------------------- */

function printHuman(res) {
  const errors = res.findings.filter((f) => f.level === 'ERROR');
  const warns = res.findings.filter((f) => f.level === 'WARN');
  console.log('\n🛡  Brand Guardian — QA report');
  console.log(`   artifacts: ${path.relative(ROOT, res.dir)}/   config: ${path.relative(ROOT, res.configPath)}`);
  console.log(`   checked ${res.files.length} artifact(s)\n`);

  if (res.findings.length === 0) {
    console.log('   ✓ Clean — no findings. Everything is on-brand and clearly marked.\n');
    return;
  }
  const byFile = {};
  for (const f of res.findings) (byFile[f.file] = byFile[f.file] || []).push(f);
  for (const file of Object.keys(byFile)) {
    console.log(`   ${file}`);
    for (const f of byFile[file]) {
      const tag = f.level === 'ERROR' ? '✖ ERROR' : '! WARN ';
      console.log(`     ${tag} [${f.check}] ${f.message}`);
    }
    console.log('');
  }
  console.log(`   ${errors.length} error(s), ${warns.length} warning(s).`);
  if (errors.length) console.log('   → Fix the errors at the source, then run the guardian again.\n');
  else console.log('   → No blocking errors. Warnings are advisory.\n');
}

function writeReport(res, out) {
  const rows = res.findings.map((f) => `
    <tr class="lvl-${f.level.toLowerCase()}">
      <td>${f.level}</td><td>${f.check}</td><td>${f.file}</td><td>${f.message.replace(/</g, '&lt;')}</td>
    </tr>`).join('');
  const errs = res.findings.filter((f) => f.level === 'ERROR').length;
  const warns = res.findings.filter((f) => f.level === 'WARN').length;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>Brand Guardian report</title>
<style>
  body{font-family:system-ui,sans-serif;max-width:900px;margin:2rem auto;padding:0 1rem;color:#1c1712}
  h1{font-size:1.5rem} .sum{margin:.5rem 0 1.5rem;color:#555}
  table{border-collapse:collapse;width:100%;font-size:.92rem}
  th,td{text-align:left;padding:.5rem .6rem;border-bottom:1px solid #eee;vertical-align:top}
  .lvl-error td:first-child{color:#b23b3b;font-weight:700}
  .lvl-warn td:first-child{color:#a86a00;font-weight:700}
  .clean{padding:1rem;background:#e8f5e9;border-radius:8px}
</style></head><body>
<h1>🛡 Brand Guardian — QA report</h1>
<p class="sum">Artifacts: ${path.relative(ROOT, res.dir)}/ · Config: ${path.relative(ROOT, res.configPath)} · ${errs} error(s), ${warns} warning(s)</p>
${res.findings.length ? `<table><thead><tr><th>Level</th><th>Check</th><th>File</th><th>Finding</th></tr></thead><tbody>${rows}</tbody></table>` : '<p class="clean">✓ Clean — no findings.</p>'}
</body></html>`;
  fs.writeFileSync(path.resolve(out), html);
  console.log(`   report written: ${out}`);
}

function main() {
  const args = parseArgs(process.argv);
  if (args.help) {
    console.log(`Brand Guardian — QA the generated intro artifacts.

Usage: node scripts/brand-guardian.js [--dir <dir>] [--config <path>] [--json] [--report <path>]

  --dir      directory of generated artifacts (default: intro-output)
  --config   brand.json to check against (default: <dir>/brand.json, else config/brand.example.json)
  --json     print machine-readable JSON summary
  --report   write a self-contained HTML report to <path>

Exit code: 0 clean, 1 if any ERROR finding.`);
    return;
  }
  const res = run(args);
  const errors = res.findings.filter((f) => f.level === 'ERROR');

  if (args.json) {
    console.log(JSON.stringify({
      dir: path.relative(ROOT, res.dir),
      config: path.relative(ROOT, res.configPath),
      files: res.files,
      errors: errors.length,
      warnings: res.findings.length - errors.length,
      findings: res.findings,
    }, null, 2));
  } else {
    printHuman(res);
  }
  if (args.report) writeReport(res, args.report);

  process.exit(errors.length ? 1 : 0);
}

main();
