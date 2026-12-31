#!/usr/bin/env node
// reactor.mjs - THE REACTOR: READS FACTS ABOUT A CHANGE, EVALUATES THE RULES TABLES, SAYS WHAT APPLIES AND WHY.
// Reactive Harness Engineering (RHE), founded by Michael Frenchik. RULE-ORGANIZER.md section 7 and RHE-DEEP-DIVE.md.
// Node 18 or newer, no packages, any OS. It reads git and the tables and writes nothing but its log (--log).
//
//   node rules/reactor.mjs                          facts from this checkout: HEAD against the default branch (origin/HEAD, else main or master)
//   node rules/reactor.mjs --base <rev>             the base the change is measured against
//   node rules/reactor.mjs --staged                 the staged change instead (a pre-commit hook)
//   node rules/reactor.mjs --facts <file.json>      facts given as JSON (shape below), no git read
//   ... --tables <file.json>                        the tables (default: reactor.json, else reactor-seed.json, here)
//   ... --table <name>                              evaluate one table instead of the "start" list
//   ... --hard <row-id,row-id>                      phase 3: a named REFUSE row that fires fails (exit 1)
//   ... --log <file.jsonl>                          append one line per run (shadow and score: RHE-DEEP-DIVE.md 10)
//   ... --json                                      the result as JSON
//
// FACTS: { "changed": ["path", ...], "added": [{ "file": "path", "line": 12, "text": "..." }, ...],
//          "branch": "name", "clean": true, ...any fact the project adds }
//
// TABLES: { "drive": [...], "start": ["table", ...], "tables": { "<name>": { "hit": "collect|first|unique",
//   "rows": [ { "id", "rule", "when": <condition>, "then": { "kind": "STEP|READ|ASK|REFUSE", "text", "to" } |
//   { "case": "<table>" } } ], "otherwise": { "kind", "text" } } } }
// "rule" names one rule, or several ("A-1, S-8"), or whole areas ("A, M"). The last line printed is the one command that
// shows their full text.
// "to" is optional: the agent role YOU already have that does this STEP or READ, by its own name. The engine only prints
// it. An ASK or REFUSE takes no "to": a person answers those.
// A condition is an object; every key in it must hold:
//   "added": "<regex>"    an added line matches       "changed": "<glob>"   a changed path matches (* ** ?)
//   "in": ["<glob>", ...] with "added": only lines of these files count, and never this package's own scripts
//   "branch": "<regex>"   the branch name matches     "fact": "<name>"      that fact is true
//   "equals": { "<fact>": value }                     "not": <condition>
//   "always": true        every change
//   "any": [<condition>, ...]                         "all": [<condition>, ...]
// Hit policies are DMN 1.5's: collect (every match), first (the top match), unique (two matches is an error, never a
// guess). A "case" row hands over to another table, one level deep only. Every table needs an "otherwise".
//
// PHASES (RULE-ORGANIZER.md section 7): with no --hard the engine only advises (exit 0: phases 1 and 2). With --hard,
// only the named REFUSE rows can fail the run. The engine's own faults (a bad table, facts it cannot read) stop nothing:
// they are printed and the exit code stays 0. People decide everything else: an ASK is never answered by the engine.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
/** An untracked file over this many bytes is named as changed, but its lines are not read. */
const MAX_NEW_FILE = 1 << 20;
const KINDS = new Set(['STEP', 'READ', 'ASK', 'REFUSE']);

/** A glob as a RegExp: ** crosses folders, * and ? do not. */
export function globRe(glob) {
  let re = '';
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === '*' && glob[i + 1] === '*') {
      i++;
      if (glob[i + 1] === '/') { i++; re += '(?:.*/)?'; } else re += '.*';
    } else if (c === '*') re += '[^/]*';
    else if (c === '?') re += '[^/]';
    else re += c.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp('^' + re + '$');
}

/** Checks the tables' shape. Returns a list of faults (empty when sound). */
export function lintTables(doc) {
  const faults = [];
  const tables = (doc && doc.tables) || {};
  if (!doc || typeof doc.tables !== 'object') return ['no "tables" object'];
  for (const s of doc.start || []) if (!tables[s]) faults.push(`start names a table that does not exist: ${s}`);
  const ids = new Set();
  for (const [name, t] of Object.entries(tables)) {
    if (!['collect', 'first', 'unique'].includes(t.hit)) faults.push(`${name}: hit must be collect, first or unique`);
    if (!t.otherwise || !KINDS.has(t.otherwise.kind)) faults.push(`${name}: every table needs an "otherwise" with a kind`);
    for (const r of t.rows || []) {
      if (!r.id) { faults.push(`${name}: a row has no id`); continue; }
      if (ids.has(r.id)) faults.push(`${name}/${r.id}: row id used twice`);
      ids.add(r.id);
      if (!r.rule) faults.push(`${name}/${r.id}: the row names no rule id`);
      if (!r.when || typeof r.when !== 'object') faults.push(`${name}/${r.id}: no "when"`);
      const th = r.then || {};
      if (th.case) {
        const sub = tables[th.case];
        if (!sub) faults.push(`${name}/${r.id}: case names a table that does not exist: ${th.case}`);
        else if ((sub.rows || []).some((x) => x.then && x.then.case)) faults.push(`${name}/${r.id}: case goes more than one level deep`);
      } else if (!KINDS.has(th.kind)) faults.push(`${name}/${r.id}: then.kind must be STEP, READ, ASK or REFUSE`);
      else if (th.to !== undefined && (typeof th.to !== 'string' || !th.to.trim())) faults.push(`${name}/${r.id}: then.to must name one of your roles`);
      else if (th.to && !['STEP', 'READ'].includes(th.kind)) faults.push(`${name}/${r.id}: an ${th.kind} is for a person, never a role: drop "to"`);
    }
  }
  return faults;
}

/** Evaluates one condition. Returns { ok, why }: why says in plain words what matched, or what did not. */
export function test(cond, facts) {
  const keys = Object.keys(cond || {});
  if (!keys.length) return { ok: false, why: 'empty condition' };
  const whys = [];
  for (const k of keys) {
    const v = cond[k];
    let r;
    if (k === 'added') {
      const re = new RegExp(v);
      const where = cond.in && [].concat(cond.in).map(globRe);
      const hit = (facts.added || []).find((a) => re.test(a.text) && (!where || (!a.own && where.some((g) => g.test(a.file)))));
      r = hit ? { ok: true, why: `added line at ${hit.file}:${hit.line} matches /${v.length > 40 ? v.slice(0, 40) + '...' : v}/` } : { ok: false, why: `no added line matches /${v}/` };
    } else if (k === 'in') {
      if (cond.added === undefined) throw new Error('"in" needs an "added" beside it');
      continue;
    } else if (k === 'changed') {
      const re = globRe(v);
      const hit = (facts.changed || []).find((f) => re.test(f));
      r = hit ? { ok: true, why: `changed ${hit} matches ${v}` } : { ok: false, why: `no changed path matches ${v}` };
    } else if (k === 'branch') {
      r = new RegExp(v).test(facts.branch || '') ? { ok: true, why: `branch ${facts.branch} matches /${v}/` } : { ok: false, why: `branch ${facts.branch || '(none)'} does not match /${v}/` };
    } else if (k === 'fact') {
      r = facts[v] ? { ok: true, why: `${v} is true` } : { ok: false, why: `${v} is not true` };
    } else if (k === 'equals') {
      const bad = Object.entries(v).find(([f, want]) => facts[f] !== want);
      r = bad ? { ok: false, why: `${bad[0]} is ${JSON.stringify(facts[bad[0]])}, not ${JSON.stringify(bad[1])}` } : { ok: true, why: `${Object.keys(v).join(', ')} as named` };
    } else if (k === 'always') {
      r = v === true ? { ok: true, why: 'always' } : { ok: false, why: 'always is not true' };
    } else if (k === 'not') {
      const s = test(v, facts);
      r = { ok: !s.ok, why: s.ok ? `not wanted: ${s.why}` : `as wanted, ${s.why}` };
    } else if (k === 'any') {
      const subs = v.map((c) => test(c, facts));
      const hit = subs.find((s) => s.ok);
      r = hit ? { ok: true, why: hit.why } : { ok: false, why: subs.map((s) => s.why).join('; ') };
    } else if (k === 'all') {
      const subs = v.map((c) => test(c, facts));
      const miss = subs.find((s) => !s.ok);
      r = miss ? { ok: false, why: miss.why } : { ok: true, why: subs.map((s) => s.why).join('; ') };
    } else throw new Error(`unknown condition key "${k}"`);
    if (!r.ok) return r;
    whys.push(r.why);
  }
  return { ok: true, why: whys.join('; ') };
}

/** Evaluates one table: { outputs: [{ kind, text, rule, row, table, why }], trace: [...], faults: [...] }. */
export function evaluateTable(doc, name, facts, depth = 0) {
  const t = doc.tables[name];
  const out = { outputs: [], trace: [], faults: [] };
  if (!t) { out.faults.push(`no table ${name}`); return out; }
  const hits = [];
  for (const r of t.rows || []) {
    let s;
    try { s = test(r.when, facts); } catch (err) { out.faults.push(`${name}/${r.id}: ${err.message}`); continue; }
    out.trace.push({ table: name, row: r.id, rule: r.rule, fired: s.ok, why: s.why });
    if (s.ok) { hits.push(r); if (t.hit === 'first') break; }
  }
  if (t.hit === 'unique' && hits.length > 1) {
    out.faults.push(`${name}: hit policy unique, but ${hits.length} rows matched (${hits.map((h) => h.id).join(', ')}): fix the table, never guess`);
    return out;
  }
  for (const r of hits) {
    if (r.then.case) {
      if (depth > 0) { out.faults.push(`${name}/${r.id}: case goes more than one level deep`); continue; }
      const sub = evaluateTable(doc, r.then.case, facts, depth + 1);
      out.outputs.push(...sub.outputs); out.trace.push(...sub.trace); out.faults.push(...sub.faults);
    } else {
      out.outputs.push({ kind: r.then.kind, text: r.then.text, ...(r.then.to ? { to: r.then.to } : {}), rule: r.rule, row: r.id, table: name, why: out.trace.find((x) => x.row === r.id).why });
    }
  }
  if (!hits.length) out.outputs.push({ kind: t.otherwise.kind, text: t.otherwise.text, rule: null, row: 'otherwise', table: name, why: 'no row matched' });
  return out;
}

/** Evaluates the start tables (or the named ones) against the facts. Never throws: faults are returned. */
export function react(doc, facts, tables) {
  const res = { outputs: [], trace: [], faults: lintTables(doc) };
  if (res.faults.length) return res;
  for (const name of tables && tables.length ? tables : doc.start || Object.keys(doc.tables)) {
    const r = evaluateTable(doc, name, facts);
    res.outputs.push(...r.outputs); res.trace.push(...r.trace); res.faults.push(...r.faults);
  }
  return res;
}

/** Facts about the change in a git checkout: changed paths, added lines, branch, clean. */
export function gitFacts(root, { base = null, staged = false } = {}) {
  const git = (...a) => execFileSync('git', ['-c', 'core.quotepath=false', ...a], { cwd: root, encoding: 'utf8', maxBuffer: 256 << 20, stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  const opt = (...a) => { try { return git(...a); } catch { return ''; } };
  // Paths in a diff are from the top of the repository, so everything is read from there.
  const top = opt('rev-parse', '--show-toplevel');
  if (!top) throw new Error('not in a git repository: run it inside your project, or pass --facts');
  root = top;
  const mine = path.relative(fs.realpathSync(top), fs.realpathSync(here)).replace(/\\/g, '/');
  // This package's own scripts name the patterns they look for; a row with "in" does not read them.
  const own = (f) => Boolean(mine) && !mine.startsWith('..') && f.startsWith(mine + '/') && f.endsWith('.mjs');
  let range, note = null;
  if (staged) range = ['--cached'];
  else {
    const b = base || ['origin/HEAD', 'origin/main', 'origin/master', 'main', 'master'].find((r) => opt('rev-parse', '--verify', '-q', r)) || null;
    const mb = b ? opt('merge-base', b, 'HEAD') : '';
    range = [mb || 'HEAD'];
    if (!mb) note = (b ? `no common commit with ${b}` : 'no default branch found') + ': only uncommitted changes were read. Pass --base <rev> (in CI, fetch the full history).';
  }
  // The person's own diff settings (an external diff, other prefixes) must not change what is read.
  const changed = opt('diff', '--no-ext-diff', '--name-only', '-z', ...range).split('\0').filter(Boolean);
  const added = [];
  let file = null, line = 0;
  for (const l of opt('diff', '--no-ext-diff', '--src-prefix=a/', '--dst-prefix=b/', '-U0', '--no-color', ...range).split('\n')) {
    if (l.startsWith('+++ ')) { file = l.slice(4).replace(/\t$/, '').replace(/^b\//, ''); continue; }
    const h = l.match(/^@@ -\S+ \+(\d+)/);
    if (h) { line = Number(h[1]); continue; }
    if (l.startsWith('+')) { added.push({ file, line, text: l.slice(1), ...(own(file) ? { own: true } : {}) }); line++; }
  }
  // A new file git does not track yet is part of the change too: a key in it is found before it is ever committed.
  if (!staged) {
    for (const f of opt('ls-files', '-z', '--others', '--exclude-standard').split('\0').filter(Boolean)) {
      changed.push(f);
      let text = '';
      try { const st = fs.lstatSync(path.join(root, f)); if (st.isFile() && st.size <= MAX_NEW_FILE) text = fs.readFileSync(path.join(root, f), 'utf8'); } catch { /* gone since it was listed */ }
      if (text.includes('\0')) continue;
      text.split(/\r?\n/).forEach((t, i) => added.push({ file: f, line: i + 1, text: t, ...(own(f) ? { own: true } : {}) }));
    }
  }
  if (!changed.length && !note) note = staged ? 'nothing is staged, so there was no change to read.' : 'no change to read: HEAD is the base itself. Pass --base <rev> (the commit before your work) to read commits already on it.';
  return { changed, added, branch: opt('rev-parse', '--abbrev-ref', 'HEAD'), clean: !opt('status', '--porcelain'), ...(note ? { note } : {}) };
}

/** The verdict in plain words. prefix: 'RHE:' beside a harness that has rule ids of its own (EXISTING-HARNESS.md). */
export function say(res, hard = [], prefix = '') {
  const lines = [];
  for (const o of res.outputs) lines.push(`${o.kind.padEnd(6)} ${o.to ? '-> ' + o.to + ': ' : ''}${o.rule ? '[' + prefix + o.rule + '] ' : ''}${o.text}  (${o.table}/${o.row}: ${o.why})`);
  for (const f of res.faults) lines.push(`FAULT  ${f} (the engine's own fault: it stops nothing)`);
  const stops = res.outputs.filter((o) => o.kind === 'REFUSE' && hard.includes(o.row));
  if (hard.length) lines.push(stops.length ? `STOPPED by hard row ${stops.map((s) => s.row).join(', ')}` : 'No hard row fired.');
  return lines.join('\n');
}

/** The one command that prints the full text of every rule the outputs send you to (a STEP says it all itself), or '' when there is none to print. */
export function readCommand(res, script) {
  const ids = [...new Set(res.outputs.filter((o) => o.kind !== 'STEP').flatMap((o) => String(o.rule || '').split(/[\s,]+/)))].filter((i) => /^[A-Z][A-Z0-9]*(-\d+)?$/.test(i) && !i.startsWith('SEED-'));
  const need = ids.filter((i) => !i.includes('-') || !ids.includes(i.split('-')[0]));
  return need.length ? `Read them in full: node ${script} --show ${need.join(' ')}` : '';
}

/** The usage at the top of this file, for --help. */
function usage() {
  const lines = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split(/\r?\n/).slice(1);
  return lines.slice(0, lines.findIndex((l) => !l.startsWith('//'))).map((l) => l.replace(/^\/\/ ?/, '')).join('\n');
}

export function main(argv) {
  if (argv.includes('--help') || argv.includes('-h')) { console.log(usage()); return 0; }
  const o = { base: null, staged: false, facts: null, tables: null, table: [], hard: [], log: null, json: false, trace: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--base') o.base = argv[++i];
    else if (a === '--staged') o.staged = true;
    else if (a === '--facts') o.facts = argv[++i];
    else if (a === '--tables') o.tables = argv[++i];
    else if (a === '--table') o.table.push(argv[++i]);
    else if (a === '--hard') o.hard = argv[++i].split(',').map((s) => s.trim()).filter(Boolean);
    else if (a === '--log') o.log = argv[++i];
    else if (a === '--json') o.json = true;
    else if (a === '--trace') o.trace = true;
    else { console.error('reactor: unknown argument ' + a); return 2; }
  }
  const tablesFile = o.tables || ['reactor.json', 'reactor-seed.json'].map((f) => path.join(here, f)).find((f) => fs.existsSync(f));
  let doc, facts;
  try { doc = JSON.parse(fs.readFileSync(tablesFile, 'utf8')); } catch (err) { console.error('reactor: cannot read the tables, so nothing was checked: ' + err.message); return 0; }
  try { facts = o.facts ? JSON.parse(fs.readFileSync(o.facts, 'utf8')) : gitFacts(process.cwd(), o); } catch (err) { console.error('reactor: cannot read the facts, so nothing was checked: ' + err.message); return 0; }
  const res = react(doc, facts, o.table);
  const stopped = res.outputs.some((x) => x.kind === 'REFUSE' && o.hard.includes(x.row));
  if (o.log) fs.appendFileSync(o.log, JSON.stringify({ at: new Date().toISOString(), branch: facts.branch, changed: (facts.changed || []).length, outputs: res.outputs.map(({ kind, rule, row, table }) => ({ kind, rule, row, table })), faults: res.faults, hard: o.hard, stopped }) + '\n');
  if (o.json) console.log(JSON.stringify({ ...res, stopped, ...(facts.note ? { note: facts.note } : {}) }, null, 2));
  else {
    if (facts.note) console.log('NOTE   ' + facts.note);
    console.log(say(res, o.hard, fs.existsSync(path.join(here, 'HARNESS-MAP.md')) ? 'RHE:' : ''));
    const script = path.join(here, 'rules-check.mjs');
    const cmd = fs.existsSync(script) ? readCommand(res, (path.relative(fs.realpathSync(process.cwd()), fs.realpathSync(script)) || script).replace(/\\/g, '/')) : '';
    if (cmd) console.log(cmd);
    if (o.trace) for (const t of res.trace) console.log(`  ${t.fired ? 'fired' : 'no   '} ${t.table}/${t.row} [${t.rule}]: ${t.why}`);
  }
  return stopped ? 1 : 0;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) process.exit(main(process.argv.slice(2)));
