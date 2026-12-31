// Installing the package and using it by hand: setup.mjs, rules-check --show, --help. Run: node --test tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const PKG = fileURLToPath(new URL('../rules-package', import.meta.url));
const env = { ...process.env }; delete env.CI;

function project(files = {}, git = true) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rhe-setup-'));
  for (const [f, t] of Object.entries({ 'app.js': '1\n', ...files })) { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t); }
  const g = (...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...a], { cwd: dir, encoding: 'utf8' });
  const commit = () => { g('add', '-A'); g('commit', '-qm', 'x'); };
  if (git) { g('init', '-q', '-b', 'main'); commit(); }
  const node = (...a) => { const r = spawnSync(process.execPath, a, { cwd: dir, encoding: 'utf8', env }); return { code: r.status, out: r.stdout + r.stderr }; };
  return { dir, node, commit, git: g, setup: (...a) => node(path.join(PKG, 'setup.mjs'), ...a), has: (f) => fs.existsSync(path.join(dir, f)) };
}

test('a new project gets rules/, a current index without packs, and the line to paste', () => {
  const p = project();
  const r = p.setup();
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /Read rules\/START-HERE\.md and follow it exactly/);
  assert.ok(p.has('rules/reactor.mjs') && !p.has('rules/packs') && !p.has('rules/setup.mjs'));
  assert.equal(p.node('rules/rules-check.mjs', '--check').code, 0);
});

test('a project with a harness gets rhe/, and its harness is KEPT', () => {
  const p = project({ 'CLAUDE.md': '# Ours\n', '.claude/agents/dev.md': '---\nname: dev\n---\nBuild.\n', 'rules/RULES.md': '# Ours\n' });
  const before = p.git('rev-parse', 'HEAD').trim();
  const r = p.setup();
  assert.match(r.out, /Read rhe\/EXISTING-HARNESS\.md .*Keep every agent role/);
  assert.equal(p.git('status', '--porcelain').trim(), '?? rhe/');
  const k = p.node('rhe/harness-scan.mjs', '--since', before);
  assert.equal(k.code, 0, k.out);
});

test('the quick start, followed as written, ends GREEN', () => {
  const p = project();
  assert.equal(p.setup('--quick').code, 0);
  assert.equal(fs.readdirSync(path.join(p.dir, 'rules')).length, 8);
  assert.equal(p.node('rules/rules-check.mjs', '--check').code, 0);
  p.commit();
  assert.equal(p.node('rules/run-log.mjs', '--', 'node', 'app.js').code, 0);
  const g = p.node('rules/green-receipt.mjs');
  assert.equal(g.code, 0, g.out);
});

test('packs: named ones are copied, one can be added later, an unknown one is refused', () => {
  const p = project();
  assert.equal(p.setup('--packs', 'nope').code, 2);
  assert.ok(!p.has('rules'));
  p.setup('--packs', 'signing');
  assert.ok(p.has('rules/packs/signing/RULES.md') && !p.has('rules/packs/browser-game'));
  fs.appendFileSync(path.join(p.dir, 'rules/UPDATES.md'), 'my note\n');
  assert.equal(p.setup('--packs', 'browser-game').code, 0);
  assert.ok(p.has('rules/packs/browser-game/RULES.md'));
  assert.match(fs.readFileSync(path.join(p.dir, 'rules/UPDATES.md'), 'utf8'), /my note/);
  assert.equal(p.node('rules/rules-check.mjs', '--check').code, 0);
});

test('it never writes over files, never twice, never outside, and never on a dry run', () => {
  const p = project({ 'mine/a.txt': 'a\n' });
  assert.match(p.setup('--dry-run').out, /Would copy into rules\//);
  assert.equal(p.setup('--to', 'mine').code, 1);
  assert.equal(p.setup('--to', '../x').code, 2);
  assert.equal(p.setup('--to', '.').code, 2);
  assert.equal(p.git('status', '--porcelain').trim(), '');
  p.setup();
  const again = p.setup();
  assert.equal(again.code, 0);
  assert.match(again.out, /already in rules\//);
});

test('outside git, setup and the Reactor say so in one line', () => {
  const p = project({}, false);
  assert.match(p.setup().out, /git repository/);
  const r = p.node(path.join(PKG, 'reactor.mjs'));
  // Advisory: the engine's own faults stop nothing, but it says that nothing was checked.
  assert.equal(r.code, 0);
  assert.match(r.out, /nothing was checked/);
  assert.equal(r.out.trim().split('\n').length, 1, r.out);
});

test('--show prints only the named rules, and names one that is not there', () => {
  const p = project();
  const r = p.node(path.join(PKG, 'rules-check.mjs'), '--show', 'p-11', 'RHE:T-4');
  assert.equal(r.code, 0);
  assert.deepEqual([...r.out.matchAll(/^- \*\*([A-Z]+-\d+)\./gm)].map((m) => m[1]).sort(), ['P-11', 'T-4']);
  const bad = p.node(path.join(PKG, 'rules-check.mjs'), '--show', 'Z-99');
  assert.equal(bad.code, 1);
  assert.match(bad.out, /no rule Z-99/);
});

test('--help works on every command, and a file of functions says it is one', () => {
  const p = project();
  for (const s of ['setup', 'harness-scan', 'rules-check', 'run-log', 'green-receipt', 'reactor', 'bounded-run']) {
    const r = p.node(path.join(PKG, s + '.mjs'), '--help');
    assert.equal(r.code, 0, s + r.out);
    assert.match(r.out, new RegExp(`node .*${s}\\.mjs`), s);
  }
  for (const s of ['scope-skip', 'housekeep']) assert.match(p.node(path.join(PKG, s + '.mjs')).out, /not a command/);
});

test('--find names the rules that answer, --show takes an area, --done prints the closing list', () => {
  const p = project();
  const rc = (...a) => p.node(path.join(PKG, 'rules-check.mjs'), ...a);
  assert.match(rc('--find', 'fixed', 'sleeps').out, /^T-2 /);
  assert.match(rc('--find', 'dependency', 'license').out, /^W-17 /);
  assert.equal(rc('--find', 'zzzzqq').code, 1);
  assert.equal([...rc('--show', 'C').out.matchAll(/^- \*\*C-\d+\./gm)].length, 9);
  assert.match(rc('--done').out, /^## Before you call it done\n[\s\S]*10\. /);
  assert.doesNotMatch(rc('--done').out, /## References/);
});

test('an index checked out with Windows line endings is still current', () => {
  const p = project();
  p.setup('--quick');
  const f = path.join(p.dir, 'rules/INDEX.md');
  fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/\n/g, '\r\n'));
  assert.equal(p.node('rules/rules-check.mjs', '--check').code, 0);
});
