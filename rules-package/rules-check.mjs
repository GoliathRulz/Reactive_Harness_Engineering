#!/usr/bin/env node
// rules-check.mjs: lint a harness's rules files and build their one-line index. No packages; Node 18+.
// Usage: node rules-check.mjs [--write | --check] [files...]
//        node rules-check.mjs --show <id> [<id>...]   print the full text of those rules, and nothing else; an area
//                                                     letter (--show S) prints every rule of that area
//        node rules-check.mjs --find <word> [<word>...]   the few rules that answer, one line each (W-13)
//        node rules-check.mjs --done                  print the "Before you call it done" list, and nothing else
//   files default to RULES.md (or GENERIC-RULES.md), then new/*.md, then packs/*/RULES.md (the optional packs you
//   installed), in this script's folder.
//   --write rebuilds INDEX.md; --check fails when INDEX.md is out of date. Exit 1 on any problem.
// Rule shape: a line starting "- **ID. Title.**" (ID like W-7 or PRJ-12), continued by indented lines,
// containing "*Holds it:* [check|doc|none]". Rules package 1.0.0, see RULE-ORGANIZER.md.
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
/** The usage at the top of this file, for --help. */
function usage() {
  const lines = readFileSync(fileURLToPath(import.meta.url), 'utf8').split(/\r?\n/).slice(1);
  return lines.slice(0, lines.findIndex((l) => !l.startsWith('//'))).map((l) => l.replace(/^\/\/ ?/, '')).join('\n');
}
const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) { console.log(usage()); process.exit(0); }
// --show: everything after it is a rule id, so an agent reads the rules it needs and not the whole file (W-9, W-13).
const showAt = args.indexOf('--show');
const show = showAt < 0 ? null : args.splice(showAt).slice(1).flatMap((a) => a.split(',')).map((s) => s.trim().replace(/^RHE:/i, '').toUpperCase()).filter(Boolean);
if (show && !show.length) { console.error('rules-check: --show needs a rule id, for example --show P-11'); process.exit(2); }
// --find: a word search over the rules, offline, best match first, so an agent need not read the index either (W-13).
const findAt = args.indexOf('--find');
const find = findAt < 0 ? null : args.splice(findAt).slice(1).join(' ').toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2);
if (find && !find.length) { console.error('rules-check: --find needs a word of three letters or more, for example --find password reset'); process.exit(2); }
const done = args.includes('--done');
const mode = args.includes('--write') ? 'write' : args.includes('--check') ? 'check' : 'lint';
let files = args.filter((a) => !a.startsWith('--'));
if (!files.length) {
  const main = ['RULES.md', 'GENERIC-RULES.md'].map((f) => join(here, f)).find(existsSync);
  if (main) files.push(main);
  const nd = join(here, 'new');
  if (existsSync(nd)) files.push(...readdirSync(nd).filter((f) => f.endsWith('.md')).sort().map((f) => join(nd, f)));
  const pd = join(here, 'packs');
  if (existsSync(pd)) files.push(...readdirSync(pd).sort().map((f) => join(pd, f, 'RULES.md')).filter(existsSync));
}
if (!files.length) { console.error('rules-check: no rules file found'); process.exit(1); }

const CAP = 1600;
const DASHES = /[\u2013\u2014]/;
const START = /^- \*\*([A-Z][A-Z0-9]*-\d+)\. /;
const TITLE = /^- \*\*[A-Z][A-Z0-9]*-\d+\. ([\s\S]+?)\*\*/;
const problems = [];
const rules = [];
const seen = new Map();

for (const file of files) {
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  let area = '';
  let cur = null;
  const close = () => {
    if (!cur) return;
    const t = cur.text.match(TITLE);
    cur.title = t ? t[1].replace(/\s+/g, ' ').trim().replace(/[.,:;]$/, '') : '(no bold title)';
    rules.push(cur); cur = null;
  };
  lines.forEach((line, i) => {
    if (DASHES.test(line)) problems.push(`${basename(file)}:${i + 1}: em or en dash`);
    const h = line.match(/^## (.+)/);
    if (h) { close(); area = h[1].trim(); return; }
    const m = line.match(START);
    if (m) {
      close();
      cur = { id: m[1], title: '', text: line, file: basename(file), path: file, line: i + 1, area };
      return;
    }
    if (cur && /^\s{2,}\S/.test(line)) { cur.text += '\n' + line; return; }
    close();
  });
  close();
}

if (done) {
  const text = files.map((f) => readFileSync(f, 'utf8').replace(/\r\n/g, '\n').match(/^## Before you call it done\n[\s\S]*?(?=^## |(?![\s\S]))/m)).find(Boolean);
  if (!text) { console.error('rules-check: no "Before you call it done" section in the rules files'); process.exit(1); }
  console.log(text[0].trim());
  process.exit(0);
}

if (find) {
  // A word matches from its start, without a common ending, so "sleeps" finds "sleep" and "hashed" finds "hash".
  const stems = [...new Set(find.map((w) => (w.length > 5 ? w.replace(/(ing|ed|es|s)$/, '') : w.length > 3 ? w.replace(/s$/, '') : w)))];
  const res = stems.map((s) => new RegExp('\\b' + s, 'gi'));
  const scored = rules.map((r) => {
    let words = 0, score = 0;
    for (const re of res) {
      const title = (r.title.match(re) || []).length, body = (r.text.match(re) || []).length;
      // Three points for a word in the title, one in the text; a long rule gains nothing by repeating a word.
      if (body) { words++; score += (title ? 3 : 0) + 1; }
    }
    return { r, words, score };
  }).filter((x) => x.words).sort((a, b) => b.words - a.words || b.score - a.score);
  if (!scored.length) { console.error('rules-check: no rule mentions that; read the areas in INDEX.md'); process.exit(1); }
  for (const { r } of scored.slice(0, 6)) console.log(`${r.id}  ${r.title}  (${r.file}:${r.line})`);
  if (scored.length > 6) console.log(`... and ${scored.length - 6} weaker matches: add a word to narrow it`);
  process.exit(0);
}

if (show) {
  const wanted = (id) => show.includes(id) || show.includes(id.split('-')[0]);
  const missing = show.filter((id) => !rules.some((r) => r.id === id || r.id.split('-')[0] === id));
  console.log(rules.filter((r) => wanted(r.id)).map((r) => r.text).join('\n\n'));
  if (missing.length) console.error(`rules-check: no rule ${missing.join(', ')} here (INDEX.md lists them)`);
  process.exit(missing.length ? 1 : 0);
}

for (const r of rules) {
  const where = `${r.file}:${r.line} ${r.id}`;
  if (seen.has(r.id)) problems.push(`${where}: id also used at ${seen.get(r.id)}`);
  else seen.set(r.id, `${r.file}:${r.line}`);
  const tag = r.text.match(/\*Holds it:\*\s*\[(check|doc|none)\]/);
  if (!tag) problems.push(`${where}: no "*Holds it:* [check|doc|none]" tag`);
  r.holder = tag ? tag[1] : '?';
  if (r.text.length > CAP) problems.push(`${where}: ${r.text.length} characters, over ${CAP}`);
}

const out = ['# Rules: the index', '',
  'Made by `node rules-check.mjs --write`; do not edit by hand. One line a rule: its id, what holds it',
  '([check] a check enforces it, [doc] only a document or a reviewer, [none] nothing yet) and its rule.', ''];
let last = null;
for (const r of rules) {
  if (r.area !== last) { out.push('', `## ${r.area}`, ''); last = r.area; }
  out.push(`- ${r.id} [${r.holder}] ${r.title}`);
}
const index = out.join('\n').replace(/\n{3,}/g, '\n\n') + '\n';
const indexPath = join(here, 'INDEX.md');
// An INDEX.md this script did not make belongs to the project: never overwrite it.
const foreign = mode !== 'lint' && existsSync(indexPath) && !readFileSync(indexPath, 'utf8').includes('Made by `node rules-check.mjs --write`');
if (foreign) problems.push('INDEX.md here was not made by this script, so it was left alone: keep this package in a folder of its own (EXISTING-HARNESS.md)');
if (mode === 'write' && !foreign) writeFileSync(indexPath, index);
if (mode === 'check' && !foreign && (!existsSync(indexPath) || readFileSync(indexPath, 'utf8').replace(/\r\n/g, '\n') !== index)) {
  problems.push('INDEX.md is out of date: run node rules-check.mjs --write');
}

const base = files.find((f) => dirname(f) === here && ['RULES.md', 'GENERIC-RULES.md'].includes(basename(f)));
if (base && !rules.some((r) => r.path === base)) {
  problems.push(`${basename(base)} holds no rule in this package's shape: if it is your project's own, keep this package in a folder of its own (EXISTING-HARNESS.md)`);
}

const checks = rules.filter((r) => r.holder === 'check').length;
console.log(`rules-check: ${rules.length} rules in ${files.length} file(s); ` +
  `${checks} held by checks (${rules.length ? Math.round((100 * checks) / rules.length) : 0}%)` +
  (mode === 'write' && !foreign ? '; INDEX.md written' : ''));
for (const p of problems) console.error('  ' + p);
process.exit(problems.length ? 1 : 0);
