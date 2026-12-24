#!/usr/bin/env node
// scripts/drift-check.mjs - THIS REPOSITORY HOLDS ITS OWN RULE D-1: EVERY RELEASE UPDATES ITS DOCUMENTS IN THE SAME
// CHANGE. Run by .github/workflows/check.yml on every pull request and push, and before any release by hand:
//   node scripts/drift-check.mjs            all checks, the PDF included (needs pdftotext, from poppler-utils)
//   node scripts/drift-check.mjs --no-pdf   everything but the built PDF
// Fails (exit 1) when anything that names the version, the rule counts or the shipped files disagrees with the
// source of truth: VERSION, the rules files and the files in rules-package/. Node 18 or newer, no packages.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const problems = [];
const want = (ok, msg) => { if (!ok) problems.push(msg); };
const noPdf = process.argv.includes('--no-pdf');

// 1. One version everywhere.
const V = read('VERSION').split('\n')[0].trim();
want(/^\d+\.\d+\.\d+$/.test(V), `VERSION is not X.Y.Z: ${V}`);
want(read('rules-package/VERSION').split('\n')[0].trim() === V, 'rules-package/VERSION does not match VERSION');
const top = read('RELEASE-NOTES.md').match(/^## (\d+\.\d+\.\d+), (\d{4}-\d{2}-\d{2})/m);
want(top && top[1] === V, `RELEASE-NOTES.md's newest entry is ${top && top[1]}, not ${V}`);
const date = top && top[2];
want(read('README.md').includes(`**Version ${V}** (${date})`), `README.md does not say "**Version ${V}** (${date})"`);
want(read('rules-package/START-HERE.md').includes(`Version ${V}, ${date}.`), `START-HERE.md does not say "Version ${V}, ${date}."`);
want(read('rules-package/UPDATES.md').includes(`Rules package ${V}.`), `UPDATES.md does not say "Rules package ${V}."`);
const tpl = read('docs/src/overview.tpl.html');
want(tpl.includes('{{VERSION}}') && !/\bversion \d+\.\d+\.\d+/.test(tpl.replace(/<!--[\s\S]*?-->/g, '')),
  'docs/src/overview.tpl.html must take its version from {{VERSION}} (build.py fills it), not name one');

// 2. Rule counts said in the README match the rules files.
const START = /^- \*\*([A-Z][A-Z0-9]*-\d+)\. /;
const count = (file) => {
  let area = '', n = 0, sec = 0;
  const areas = new Set();
  for (const line of read(file).split('\n')) {
    const h = line.match(/^## ([A-Z])\. /);
    if (/^## /.test(line)) area = h ? h[1] : '';
    if (START.test(line)) { n++; areas.add(area); if ('AMCS'.includes(area) && area) sec++; }
  }
  return { n, sec, areas: areas.size };
};
const core = count('rules-package/GENERIC-RULES.md');
const packDir = path.join(root, 'rules-package/packs');
const packs = fs.readdirSync(packDir).filter((p) => fs.existsSync(path.join(packDir, p, 'RULES.md')));
const packRules = packs.reduce((s, p) => s + count(`rules-package/packs/${p}/RULES.md`).n, 0);
const readme = read('README.md');
const phrase = `${core.n} core rules in ${core.areas} areas, ${core.sec} of them on accounts`;
want(readme.includes(phrase), `README.md does not say "${phrase}"`);
want(readme.includes(`${packRules} more in optional packs`), `README.md does not say "${packRules} more in optional packs"`);

// 3. Every shipped file is in the README's file table, and every file the README links exists.
const shipped = execFileSync('git', ['ls-files', 'rules-package'], { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean)
  .concat(execFileSync('git', ['ls-files', '--others', '--exclude-standard', 'rules-package'], { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean));
for (const f of new Set(shipped)) {
  if (f.endsWith('/INDEX.md') || f.endsWith('/VERSION')) continue;
  want(readme.includes(`./${f}`), `README.md's file table does not list ${f}`);
}
for (const m of readme.matchAll(/\]\(\.\/([^)#]+)\)/g)) want(fs.existsSync(path.join(root, m[1])), `README.md links ${m[1]}, which does not exist`);

// 4. The index is current, and the seed printed in the docs is the one that ships.
const rc = spawnSync(process.execPath, [path.join(root, 'rules-package/rules-check.mjs'), '--check'], { encoding: 'utf8' });
want(rc.status === 0, `rules-check --check failed:\n${rc.stderr || rc.stdout}`);
const seedMd = read('rules-package/RULE-ORGANIZER.md').match(/```json\n([\s\S]*?)\n```/);
want(seedMd && JSON.stringify(JSON.parse(seedMd[1])) === JSON.stringify(JSON.parse(read('rules-package/reactor-seed.json'))),
  'the seed in RULE-ORGANIZER.md differs from rules-package/reactor-seed.json');

// 5. The built PDF says this version.
if (!noPdf) {
  const t = spawnSync('pdftotext', [path.join(root, 'docs/RULES-MANAGEMENT-OVERVIEW.pdf'), '-'], { encoding: 'utf8' });
  if (t.error) problems.push('pdftotext is not installed (apt install poppler-utils), or pass --no-pdf');
  else want(new RegExp(`version ${V.replace(/\./g, '\\.')}\\b`).test(t.stdout), `docs/RULES-MANAGEMENT-OVERVIEW.pdf does not say version ${V}: rebuild it (README, Keeping it current)`);
}

console.log(`drift-check: version ${V}; ${core.n} core rules (${core.sec} security), ${packRules} in ${packs.length} pack(s)` + (noPdf ? '; PDF not checked' : ''));
for (const p of problems) console.error('  ' + p);
process.exit(problems.length ? 1 : 0);
