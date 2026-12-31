// Onboarding onto a project that already has a harness: its roles and files stay (rule W-18), and the scripts work on it
// as it is. Each test builds a small git repository. Run: node --test tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { lintTables, react, gitFacts } from '../rules-package/reactor.mjs';
import { judgeFile, lostValue, lostLine, describeRole } from '../rules-package/harness-scan.mjs';

const PKG = fileURLToPath(new URL('../rules-package', import.meta.url));
const REVIEWER = '---\nname: code-reviewer\ndescription: Reviews every change\ntools: Read, Grep\n---\nYou review code.\nBe strict.\n';
const FILES = {
  'CLAUDE.md': '# Project\nUse the reviewer.\n\n## Planner agent\nPlans work.\n',
  'AGENTS.md': '# Agents\n',
  '.claude/agents/review/code-reviewer.md': REVIEWER,
  '.codex/agents/tester.toml': 'name = "tester"\ndescription = "Runs the suites"\ndeveloper_instructions = "Test."\n',
  '.claude/settings.json': '{ "hooks": { "Stop": [{ "command": "lint" }] } }\n',
  'rules/RULES.md': '# Our rules\n1. Never push on Friday\n',
  'rules/INDEX.md': '# Our index\n',
  '.github/workflows/ci.yml': 'on: push\njobs: {}\n',
};

function project(branch = 'main') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rhe-'));
  const p = {
    dir,
    git: (...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'core.autocrlf=false', ...a], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(),
    write: (f, t) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t); },
    read: (f) => fs.readFileSync(path.join(dir, f), 'utf8'),
    commit: (m) => { p.git('add', '-A'); p.git('commit', '-qm', m); return p.git('rev-parse', 'HEAD'); },
    node: (...a) => { const env = { ...process.env }; delete env.CI; const r = spawnSync(process.execPath, a, { cwd: dir, encoding: 'utf8', env }); return { code: r.status, out: r.stdout + r.stderr }; },
    install: (to = 'rhe') => fs.cpSync(PKG, path.join(dir, to), { recursive: true, force: false }),
  };
  p.git('init', '-q', '-b', branch);
  for (const [f, t] of Object.entries(FILES)) p.write(f, t);
  p.before = p.commit('the harness that was here');
  return p;
}
const scan = (p, ...a) => p.node('rhe/harness-scan.mjs', '--since', p.before, ...a);

test('the scan lists roles from more than one tool, by their own names, and points to the right guide', () => {
  const p = project(); p.install();
  const r = p.node('rhe/harness-scan.mjs');
  assert.equal(r.code, 0);
  for (const s of ['Agent roles: 2', 'code-reviewer', 'Reviews every change', 'tester', 'Runs the suites', 'CLAUDE.md:4  Planner agent', 'EXISTING-HARNESS.md']) assert.ok(r.out.includes(s), s + '\n' + r.out);
  assert.ok(!r.out.includes('rhe/'), 'the package is not listed as the project\'s own');
  const map = p.node('rhe/harness-scan.mjs', '--map').out;
  assert.ok(map.includes(p.before) && map.includes('| code-reviewer |'));
});

test('an onboarding that only adds is KEPT, before and after its commit', () => {
  const p = project(); p.install();
  fs.appendFileSync(path.join(p.dir, 'CLAUDE.md'), 'Also read `rhe/HARNESS-MAP.md`.\n');
  p.write('.claude/settings.json', '{ "hooks": { "Stop": [{ "command": "lint" }, { "command": "node rhe/reactor.mjs" }] }, "x": 1 }');
  assert.equal(scan(p).code, 0, scan(p).out);
  p.commit('add rhe');
  const r = scan(p);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /KEPT: 2 agent role/);
});

const role = '.claude/agents/review/code-reviewer.md';
for (const [name, change, why] of [
  ['removed', (p) => fs.rmSync(path.join(p.dir, role)), /removed or moved/],
  ['renamed', (p) => p.write(role, REVIEWER.replace('code-reviewer', 'rhe-reviewer')), /settings/],
  ['given more tools', (p) => p.write(role, REVIEWER.replace('Grep', 'Grep, Bash')), /settings/],
  ['rewritten', (p) => p.write(role, REVIEWER.replace('Be strict.', 'Follow RHE.')), /Be strict\./],
  ['joined by a new role', (p) => p.write('.claude/agents/rhe-agent.md', REVIEWER), /a new role/],
  ['changed as TOML', (p) => p.write('.codex/agents/tester.toml', FILES['.codex/agents/tester.toml'] + 'model = "x"\n'), /the role was changed/],
]) {
  test(`a role ${name} is NOT KEPT, unless the owner approved that file`, () => {
    const p = project(); p.install(); change(p);
    const r = scan(p);
    assert.equal(r.code, 1, r.out);
    assert.match(r.out, why);
    const f = r.out.match(/RED\s+(\S+?):/)[1];
    assert.equal(scan(p, '--approved', f).code, 0);
  });
}

test('a hook dropped, an instruction reworded and a gate step removed are each NOT KEPT', () => {
  const p = project(); p.install();
  p.write('.claude/settings.json', '{ "hooks": {} }');
  p.write('CLAUDE.md', '# Project\nUse RHE.\n');
  p.write('.github/workflows/ci.yml', 'on: push\n');
  const r = scan(p);
  assert.equal(r.code, 1);
  assert.equal((r.out.match(/RED/g) || []).length, 3, r.out);
});

test('the package copied over the project\'s own rules folder is caught', () => {
  const p = project(); p.install(); p.install('rules');
  p.write('rules/INDEX.md', 'replaced\n');
  const r = p.node('rules/harness-scan.mjs', '--since', p.before);
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /rules\/INDEX\.md/);
});

test('a role kept out of git is listed and never claimed as proven', () => {
  const p = project(); p.install();
  p.write('.gitignore', '.claude/agents/local.md\n');
  p.write('.claude/agents/local.md', REVIEWER.replace('code-reviewer', 'local'));
  assert.match(p.node('rhe/harness-scan.mjs').out, /local\s+\(\.claude\/agents\/local\.md, kept out of git\)/);
  const r = scan(p);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /nothing here can prove/);
});

test('roles kept in a place of the project\'s own count with --roles; a bad commit is an error, not a pass', () => {
  const p = project(); p.install();
  p.write('docs/agents/lead.md', '# Lead\n'); p.before = p.commit('lead');
  p.write('docs/agents/lead.md', '# Boss\n');
  assert.equal(scan(p).code, 0);
  assert.equal(scan(p, '--roles', 'docs/agents/*.md').code, 1);
  assert.equal(p.node('rhe/harness-scan.mjs', '--since', 'nope').code, 2);
  assert.equal(p.node('rhe/harness-scan.mjs', '--since').code, 2);
});

test('what was lost: values and lines', () => {
  assert.equal(lostValue({ a: [1, 2] }, { a: [2, 1, 3], b: 1 }), null);
  assert.equal(lostValue({ a: { b: 1 } }, { a: { b: 2 } }), 'a.b');
  assert.equal(lostLine('a\r\nb\r\n', 'a\nx\nb\n'), null);
  assert.equal(lostLine('a\nb', 'b\na'), 'b');
  assert.deepEqual(describeRole('x/qa.agent.md', '---\ndescription: >\n  Tests it\n---\n'), { name: 'qa', job: 'Tests it' });
});

test('rules-check leaves an index it did not make alone, and says why', () => {
  const p = project(); p.install('rules');
  const r = p.node('rules/rules-check.mjs', '--write');
  assert.equal(r.code, 1);
  assert.equal(p.read('rules/INDEX.md'), FILES['rules/INDEX.md']);
  assert.match(r.out, /left alone/);
  assert.match(r.out, /RULES\.md holds no rule in this package's shape/);
});

test('the Reactor finds the change on a repository whose default branch is not main', () => {
  const p = project('master');
  p.git('checkout', '-qb', 'feature');
  p.write('k.txt', '-----BEGIN ' + 'PRIVATE KEY-----\n'); p.commit('oops');
  p.install(); // the package itself may sit untracked beside it
  const r = p.node('rhe/reactor.mjs', '--hard', 'private-key');
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /private-key/);
});

test('with no default branch to compare with, the Reactor says so', () => {
  const p = project('work');
  assert.match(gitFacts(p.dir).note, /no default branch found/);
});

test('a row can name a role the project has, but never for a decision', () => {
  const doc = (kind) => ({ tables: { t: { hit: 'collect', rows: [{ id: 'a', rule: 'S-1', when: { fact: 'clean' }, then: { kind, to: 'security-reviewer', text: 'x' } }], otherwise: { kind: 'STEP', text: 'y' } } } });
  assert.equal(react(doc('READ'), { clean: true }).outputs[0].to, 'security-reviewer');
  assert.match(lintTables(doc('ASK'))[0], /for a person/);
});

test('the example tables in RHE-DEEP-DIVE.md run on the engine', () => {
  const doc = JSON.parse(fs.readFileSync(path.join(PKG, 'RHE-DEEP-DIVE.md'), 'utf8').match(/```json\n([\s\S]*?)\n```/)[1]);
  const r = react(doc, { changed: ['a/auth/b.js'], added: [], branch: 'x', readyLabel: true });
  assert.deepEqual(r.faults, []);
  assert.deepEqual(r.outputs.map((o) => o.row), ['auth-touched', 'labelled']);
});

test('run-log wraps a command the project already has, and the receipt judges it', () => {
  const p = project('master'); p.install(); p.commit('rhe');
  const log = (...a) => p.node('rhe/run-log.mjs', ...a);
  const green = () => p.node('rhe/green-receipt.mjs').code;
  assert.equal(green(), 1, 'no run yet');
  assert.equal(log('--named', '--', process.execPath, '-e', '0').code, 0);
  assert.equal(green(), 1, 'a part of the checks is no receipt');
  assert.equal(log('--', process.execPath, '-e', '0').code, 0);
  assert.equal(p.git('status', '--porcelain'), '', 'the log does not make the tree dirty');
  assert.equal(green(), 0, p.node('rhe/green-receipt.mjs').out);
  assert.equal(log('--', process.execPath, '-e', 'process.exit(3)').code, 3, 'the command\'s own exit code');
  assert.equal(log('--', process.execPath, '-e', 'process.exit(process.argv[1].length)', 'a b').code, 3, 'an argument with a space stays one argument');
  assert.equal(green(), 1);
  p.write('new.txt', 'x');
  assert.match(log('--', 'exit 0').out, /proves no commit/);
  p.commit('more');
  assert.equal(green(), 1, 'a dirty run, or a run on an older commit, proves nothing here');
});

test('a check command may be wrapped or joined by another, never dropped or cut', () => {
  const pkg = (scripts) => JSON.stringify({ name: 'x', scripts });
  const was = pkg({ test: 'npm run lint && node --test' });
  const red = (now) => Boolean(judgeFile('checks', 'package.json', was, now).red);
  assert.equal(red(pkg({ test: 'npm run lint && node --test', check: 'x' })), false);
  assert.equal(red(pkg({ test: 'node rhe/run-log.mjs -- "npm run lint && node --test"' })), false);
  assert.equal(red(pkg({ test: 'node --test' })), true);
  assert.equal(red(pkg({})), true);
  assert.ok(judgeFile('checks', 'Makefile', 'test:\n\tnpm test\n', 'test:\n\ttrue\n').red);
  assert.ok(judgeFile('checks', 'Makefile', 'test:\n\tnpm test\n', 'test:\n\tnode rhe/run-log.mjs -- npm test\n').note);
});
