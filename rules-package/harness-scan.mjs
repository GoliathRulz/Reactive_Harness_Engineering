#!/usr/bin/env node
// harness-scan.mjs - WHAT THIS PROJECT'S HARNESS ALREADY HAS, AND PROOF THAT ONBOARDING LEFT IT STANDING (rule W-18).
// Node 18 or newer, no packages, any OS. It reads git and the files, prints, and writes nothing.
//
//   node rhe/harness-scan.mjs                       list the agent roles, instructions, rules, skills, hooks and gate found
//   node rhe/harness-scan.mjs --map                 the same, as a HARNESS-MAP.md to fill in (redirect it to a file)
//   node rhe/harness-scan.mjs --since <rev>         compare with <rev>: exit 1 if a role was removed, renamed, added or
//                                                   rewritten, or a harness file lost a line it had
//   ... --roles "<glob>"                            another place this project keeps agent roles (may be repeated)
//   ... --approved "<path>,<path>"                  files whose change the owner approved: reported, never red
//   ... --json                                      the result as JSON
//
// WHAT --since HOLDS. <rev> is the commit before onboarding began (its rollback point). The working tree is compared
// with it, so it works before and after a commit.
//   role files          the same set, the same names, the same settings (front matter); the body may only gain lines.
//                       A role kept as TOML or JSON holds its settings and words together, so any change to it is red.
//   check commands      every script in package.json, and every line of a Makefile or justfile, is still there whole; it
//                       may be wrapped ("npm test" inside "node rhe/run-log.mjs -- npm test"), never dropped or cut.
//   other harness files Markdown, YAML and the like may only gain lines; JSON may only gain keys and list entries.
// It proves that nothing was taken away. It cannot judge whether an added line contradicts an old one: a reviewer does.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// Where the common tools keep each part, as globs from the top of the repository (** crosses folders).
export const PLACES = {
  role: ['**/.claude/agents/**/*.md', '.codex/agents/**/*.toml', '.cursor/agents/**/*.md', '.github/agents/**/*.md',
    '.gemini/agents/**/*.md', '.opencode/agents/**/*.md', '.opencode/agent/**/*.md', '.agents/agents/**/*'],
  instructions: ['**/CLAUDE.md', '**/AGENTS.md', '**/AGENTS.override.md', '**/GEMINI.md', '.cursorrules', '.windsurfrules',
    '.github/copilot-instructions.md', '.github/instructions/**/*.md', 'CONVENTIONS.md'],
  rules: ['**/.claude/rules/**/*.md', '.cursor/rules/**/*', 'rules/**/*.md', 'RULES.md', 'docs/RULES.md', '**/LESSONS*.md'],
  skills: ['**/.claude/skills/**/SKILL.md', '.agents/skills/**/SKILL.md', '.cursor/skills/**/SKILL.md',
    '.github/skills/**/SKILL.md', '**/.claude/commands/**/*.md', '.github/prompts/**/*.md'],
  hooks: ['**/.claude/settings.json', '.codex/config.toml', '.codex/hooks.json', '.cursor/hooks.json', '.github/hooks/*.json',
    '.gemini/settings.json', 'opencode.json', '.mcp.json', '.cursor/mcp.json', '.pre-commit-config.yaml', '.husky/*'],
  gate: ['.github/workflows/*', '.gitlab-ci.yml', 'Jenkinsfile', 'azure-pipelines.yml', '.circleci/**/*', 'bitbucket-pipelines.yml'],
  checks: ['**/package.json', '**/Makefile', '**/justfile'],
};
const TITLES = { role: 'Agent roles', instructions: 'Instruction files', rules: 'Rules and lessons', skills: 'Skills and commands',
  hooks: 'Hooks, tools and settings', gate: 'The gate (CI)', checks: 'Files that hold check commands' };

function globRe(glob) {
  let re = '';
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === '*' && glob[i + 1] === '*') { i++; if (glob[i + 1] === '/') { i++; re += '(?:.*/)?'; } else re += '.*'; }
    else if (c === '*') re += '[^/]*';
    else if (c === '?') re += '[^/]';
    else re += c.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp('^' + re + '$');
}

/** A function from a path to its kind (role first), or null. skip: the folder this package sits in, never the project's. */
export function sorter(extraRoles = [], skip = '') {
  const table = Object.entries({ ...PLACES, role: [...PLACES.role, ...extraRoles] }).map(([k, gs]) => [k, gs.map(globRe)]);
  return (f) => {
    if (skip && f.startsWith(skip + '/')) return null;
    if (/(^|\/)node_modules\//.test(f)) return null;
    const hit = table.find(([, res]) => res.some((r) => r.test(f)));
    return hit ? hit[0] : null;
  };
}

/** Splits Markdown into its front matter (settings) and body. */
export function split(text) {
  const t = String(text).replace(/\r\n/g, '\n').replace(/^\uFEFF/, '');
  const m = t.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  return m ? { front: m[1], body: t.slice(m[0].length) } : { front: '', body: t };
}

/** The name and one-line job a role file states for itself. */
export function describeRole(file, text) {
  const toml = file.endsWith('.toml');
  const src = toml ? String(text) : split(text).front;
  const get = (k) => {
    const m = src.match(new RegExp(`^${k}\\s*${toml ? '=' : ':'}\\s*(.*)$`, 'm'));
    if (!m) return '';
    const v = m[1].trim();
    if (/^[|>][+-]?$/.test(v)) return (src.slice(m.index + m[0].length).match(/^\n[ \t]+(.+)/) || [])[1] || '';
    return v.replace(/^(["'])([\s\S]*)\1$/, '$2');
  };
  const base = path.posix.basename(file).replace(/(\.agent)?\.[^.]+$/, '');
  return { name: get('name') || base, job: get('description') };
}

/** The first line of `was` that `now` no longer holds in order, or null when `now` only gained lines. */
export function lostLine(was, now) {
  const lines = (t) => String(t).replace(/\r\n/g, '\n').split('\n').map((l) => l.trimEnd()).filter(Boolean);
  const b = lines(now);
  let i = 0;
  for (const l of lines(was)) {
    while (i < b.length && b[i] !== l) i++;
    if (i === b.length) return l;
    i++;
  }
  return null;
}

/** The path of the first value in `was` that `now` lost or changed, or null when `now` only gained keys and entries. */
export function lostValue(was, now, at = '') {
  if (Array.isArray(was)) {
    if (!Array.isArray(now)) return at || '(top)';
    const left = [...now];
    for (const [i, v] of was.entries()) {
      const j = left.findIndex((x) => lostValue(v, x) === null);
      if (j < 0) return `${at}[${i}]`;
      left.splice(j, 1);
    }
    return null;
  }
  if (was && typeof was === 'object') {
    if (!now || typeof now !== 'object' || Array.isArray(now)) return at || '(top)';
    for (const k of Object.keys(was)) {
      const p = at ? `${at}.${k}` : k;
      if (!(k in now)) return p;
      const l = lostValue(was[k], now[k], p);
      if (l) return l;
    }
    return null;
  }
  return was === now ? null : at || '(top)';
}

/** The first check command `was` held that no command in `now` still contains whole, or null when all are there. */
export function lostCommand(file, was, now) {
  if (file.endsWith('package.json')) {
    let a, b;
    try { a = JSON.parse(was).scripts || {}; } catch { return null; }
    try { b = JSON.parse(now).scripts || {}; } catch { return 'package.json no longer parses'; }
    const gone = Object.keys(a).find((k) => !String(b[k] ?? '').includes(String(a[k])));
    return gone === undefined ? null : `${gone}: ${a[gone]}`;
  }
  const lines = (t) => String(t).split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
  const b = lines(now);
  const gone = lines(was).find((l) => !b.some((x) => x.includes(l)));
  return gone === undefined ? null : gone;
}

/** What changed in one file: { red: "why" } or { note: "what" } or null when it is the same. */
export function judgeFile(kind, file, was, now) {
  if (was === now) return null;
  if (kind === 'role') {
    if (!/\.mdc?$/.test(file)) return { red: 'the role was changed (its settings and words are one file: the owner approves any change)' };
    const a = split(was), b = split(now);
    if (a.front.trim() !== b.front.trim()) return { red: 'the role\'s settings (name, description, tools, model) were changed' };
    const l = lostLine(a.body, b.body);
    return l === null ? { note: 'gained lines; its settings and every line it had are still there' } : { red: `the role lost or reworded a line: "${l.trim().slice(0, 90)}"` };
  }
  if (kind === 'checks') {
    const l = lostCommand(file, was, now);
    return l === null ? { note: 'changed; every check command it had is still there' } : { red: `lost or changed a check command: "${l.slice(0, 90)}"` };
  }
  if (file.endsWith('.json')) {
    try {
      const l = lostValue(JSON.parse(was), JSON.parse(now));
      return l === null ? { note: 'gained settings; every one it had is still there' } : { red: `lost or changed the setting ${l}` };
    } catch { /* not plain JSON (comments): judged by its lines */ }
  }
  const l = lostLine(was, now);
  return l === null ? { note: 'gained lines; every line it had is still there' } : { red: `lost or reworded a line: "${l.trim().slice(0, 90)}"` };
}

/** Compares two harnesses: maps of path to { kind, text }. approved: a set of paths the owner approved. */
export function compare(was, now, approved = new Set()) {
  const reds = [], notes = [];
  const red = (f, why) => (approved.has(f) ? notes.push(`${f}: ${why} (approved by the owner)`) : reds.push(`${f}: ${why}`));
  for (const [f, a] of was) {
    const b = now.get(f);
    if (!b) { red(f, a.kind === 'role' ? 'the role was removed or moved' : 'removed or moved'); continue; }
    const j = judgeFile(a.kind, f, a.text, b.text);
    if (j && j.red) red(f, j.red);
    else if (j) notes.push(`${f}: ${j.note}`);
  }
  for (const [f, b] of now) if (b.kind === 'role' && !was.has(f)) red(f, 'a new role: this package supplements the roles you have and adds none');
  return { ok: reds.length === 0, reds, notes };
}

const git = (root, ...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8', maxBuffer: 256 << 20, stdio: ['ignore', 'pipe', 'pipe'] });
const list = (s) => s.split('\0').filter(Boolean);

/** The harness on disk: a map of path to { kind, text, ignored }. A link is read as its target path, as git keeps it. */
export function readTree(root, sort) {
  const out = new Map();
  const add = (f, ignored) => {
    const kind = sort(f);
    if (!kind || out.has(f)) return;
    const full = path.join(root, f);
    let st; try { st = fs.lstatSync(full); } catch { return; }
    if (st.isSymbolicLink()) out.set(f, { kind, text: fs.readlinkSync(full).replace(/\\/g, '/'), link: true, ignored });
    else if (st.isFile()) out.set(f, { kind, text: fs.readFileSync(full, 'utf8'), ignored });
  };
  for (const f of list(git(root, 'ls-files', '-z', '-co', '--exclude-standard'))) add(f, false);
  // Roles kept out of git still count: they are listed, and said to be beyond what --since can prove.
  for (const f of list(git(root, 'ls-files', '-z', '-oi', '--exclude-standard', '--', '.claude', '.codex', '.cursor', '.gemini', '.opencode', '.agents'))) add(f, true);
  return out;
}

/** The harness at a commit, in the same shape. */
export function readRev(root, rev, sort) {
  const out = new Map();
  for (const row of list(git(root, 'ls-tree', '-r', '-z', rev))) {
    const m = row.match(/^(\d+) (\w+) (\w+)\t([\s\S]+)$/);
    if (!m || m[2] !== 'blob') continue;
    const kind = sort(m[4]);
    if (kind) out.set(m[4], { kind, text: git(root, 'cat-file', 'blob', m[3]), link: m[1] === '120000' });
  }
  return out;
}

/** Headings in instruction files that read like a role: only a person can say whether they are one. */
export function proseRoles(harness) {
  const out = [];
  for (const [f, h] of harness) {
    if (h.kind !== 'instructions' || h.link) continue;
    h.text.split(/\r?\n/).forEach((l, i) => {
      const m = l.match(/^#{2,4}\s+(.+)/);
      if (m && /\b(agents?|roles?|reviewer|planner|orchestrator|coordinator|architect|builder|tester)\b/i.test(m[1])) out.push({ at: `${f}:${i + 1}`, text: m[1].trim() });
    });
  }
  return out;
}

/** The usage at the top of this file, for --help. */
function usage() {
  const lines = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split(/\r?\n/).slice(1);
  return lines.slice(0, lines.findIndex((l) => !l.startsWith('//'))).map((l) => l.replace(/^\/\/ ?/, '')).join('\n');
}

function main(argv) {
  if (argv.includes('--help') || argv.includes('-h')) { console.log(usage()); return 0; }
  const o = { roles: [], approved: new Set(), since: null, map: false, json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (['--roles', '--since', '--approved'].includes(a) && (argv[i + 1] === undefined || argv[i + 1].startsWith('--'))) { console.error(`harness-scan: ${a} needs a value`); return 2; }
    if (a === '--roles') o.roles.push(argv[++i]);
    else if (a === '--since') o.since = argv[++i];
    else if (a === '--approved') for (const f of argv[++i].split(',')) o.approved.add(f.trim());
    else if (a === '--map') o.map = true;
    else if (a === '--json') o.json = true;
    else { console.error('harness-scan: unknown argument ' + a); return 2; }
  }
  let root;
  try { root = git(process.cwd(), 'rev-parse', '--show-toplevel').trim(); } catch { console.error('harness-scan: run it inside the project\'s git repository'); return 2; }
  const here = path.relative(fs.realpathSync(root), path.dirname(fs.realpathSync(fileURLToPath(import.meta.url)))).replace(/\\/g, '/');
  // The package's own folder is not the project's harness.
  const skip = here && !here.startsWith('..') ? here : '';
  const sort = sorter(o.roles, skip);
  let now = readTree(root, sort);

  if (o.since) {
    let was;
    try {
      const rev = git(root, 'rev-parse', '--verify', '-q', o.since + '^{commit}').trim();
      // A folder that did not hold this package at <rev> was the project's own: what it held then is watched too.
      const ours = skip && git(root, 'ls-tree', '--name-only', rev, '--', `${skip}/harness-scan.mjs`).trim();
      const all = sorter(o.roles);
      was = readRev(root, rev, ours ? sort : all);
      if (!ours) now = readTree(root, (f) => sort(f) || (was.has(f) ? all(f) : null));
    } catch { console.error(`harness-scan: cannot read the commit ${o.since} (a shallow clone may not hold it: git fetch --unshallow)`); return 2; }
    const tracked = new Map([...now].filter(([f, h]) => !h.ignored || was.has(f)));
    const v = compare(was, tracked, o.approved);
    for (const [f, h] of now) if (h.ignored && h.kind === 'role' && !was.has(f)) v.notes.push(`${f}: kept out of git, so nothing here can prove it is unchanged`);
    if (o.json) console.log(JSON.stringify(v, null, 2));
    else {
      const n = [...was.values()].filter((h) => h.kind === 'role').length;
      for (const r of v.reds) console.log('  RED   ' + r);
      for (const r of v.notes) console.log('  note  ' + r);
      console.log(v.ok ? `KEPT: ${n} agent role(s) and ${was.size - n} other harness file(s) from ${o.since} are all still in place.`
        : `NOT KEPT: ${v.reds.length} change(s) took something from the harness that was here. Put it back, or ask the owner and pass --approved.`);
    }
    return v.ok ? 0 : 1;
  }

  const roles = [...now].filter(([, h]) => h.kind === 'role').map(([file, h]) => ({ file, ...describeRole(file, h.link ? '' : h.text), ignored: h.ignored }));
  const maybe = proseRoles(now);
  if (o.json) { console.log(JSON.stringify({ roles, maybe, files: [...now].map(([file, h]) => ({ file, kind: h.kind })) }, null, 2)); return 0; }
  const cell = (s) => String(s).replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
  if (o.map) {
    const head = (() => { try { return git(root, 'rev-parse', 'HEAD').trim(); } catch { return '(no commit yet)'; } })();
    console.log(['# Harness map: what this project already has, and what RHE adds beside it', '',
      `Before onboarding: ${head} (the rollback point, and the commit \`harness-scan.mjs --since\` compares with).`, '',
      '## Roles (every role stays as it is; RHE adds rules to read, never a role)', '',
      '| Role | File | Its job today | RHE rules it now also reads | Owner agreed (who, date) |', '|---|---|---|---|---|',
      ...roles.map((r) => `| ${cell(r.name)} | \`${r.file}\` | ${cell(r.job).slice(0, 160)} | | |`),
      ...maybe.map((m) => `| ${cell(m.text)} (is this a role?) | \`${m.at}\` | | | |`), '',
      '## Rules (one row for each rule you shortlisted, and for each gap the owner answered)', '',
      '| RHE rule | Held already by (your file, check or role) | Status (Yours / Yours, partly / Gap: adopted, skipped or later / Conflict / Not applicable) | Decision (who, date) |', '|---|---|---|---|', ''].join('\n'));
    return 0;
  }
  for (const k of Object.keys(PLACES)) {
    const fs_ = [...now].filter(([, h]) => h.kind === k);
    console.log(`${TITLES[k]}: ${fs_.length || 'none found'}`);
    if (k === 'role') for (const r of roles) console.log(`  ${r.name}  (${r.file}${r.ignored ? ', kept out of git' : ''})${r.job ? '  ' + cell(r.job).slice(0, 100) : ''}`);
    else for (const [f] of fs_.slice(0, 12)) console.log('  ' + f);
    if (k !== 'role' && fs_.length > 12) console.log(`  ... and ${fs_.length - 12} more (--json lists all)`);
  }
  if (maybe.length) { console.log(`Headings that may describe a role (ask the owner): ${maybe.length}`); for (const m of maybe) console.log(`  ${m.at}  ${m.text}`); }
  console.log(roles.length || maybe.length || [...now.values()].some((h) => h.kind === 'instructions' || h.kind === 'rules')
    ? '\nThis project already has a harness: follow EXISTING-HARNESS.md. Everything listed above stays.'
    : '\nNo agent roles, instructions or rules found: follow START-HERE.md as written.');
  return 0;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) process.exitCode = main(process.argv.slice(2));
