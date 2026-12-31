// Tests for rules-package/reactor.mjs. Run: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { globRe, gitFacts, lintTables, react, readCommand } from '../rules-package/reactor.mjs';

const seed = JSON.parse(fs.readFileSync(new URL('../rules-package/reactor-seed.json', import.meta.url), 'utf8'));
const facts = (over = {}) => ({ changed: ['src/app.js'], added: [{ file: 'src/app.js', line: 3, text: 'const a = 1;' }], branch: 'feature', clean: true, ...over });
const rows = (res) => res.outputs.map((o) => o.row);

test('the seed is a sound table set', () => assert.deepEqual(lintTables(seed), []));

test('a quiet change gets only the otherwise', () => {
  const r = react(seed, facts());
  assert.deepEqual(rows(r), ['otherwise']);
  assert.deepEqual(r.faults, []);
});

test('a conflict marker is refused, with where it is', () => {
  const r = react(seed, facts({ added: [{ file: 'a.md', line: 9, text: '<<<<<<< HEAD' }] }));
  const o = r.outputs.find((x) => x.row === 'conflict-marker');
  assert.equal(o.kind, 'REFUSE');
  assert.match(o.why, /a\.md:9/);
});

test('collect gathers every match: dirty tree, workflow change, auth', () => {
  const r = react(seed, facts({ clean: false, changed: ['.github/workflows/ci.yml', 'server/auth/login.js'] }));
  assert.deepEqual(rows(r).sort(), ['auth-touched', 'dirty-tree', 'gate-change']);
});

test('a private key is refused', () => {
  const r = react(seed, facts({ added: [{ file: 'k', line: 1, text: '-----BEGIN RSA PRIVATE KEY-----' }] }));
  assert.ok(rows(r).includes('private-key'));
});

const tbl = (hit, rowsIn, extra = {}) => ({ start: ['t'], tables: { t: { hit, rows: rowsIn, otherwise: { kind: 'STEP', text: 'none' } }, ...extra } });
const row = (id, when, then = { kind: 'STEP', text: id }) => ({ id, rule: 'X-1', when, then });

test('first takes only the top match', () => {
  const r = react(tbl('first', [row('a', { fact: 'clean' }), row('b', { fact: 'clean' })]), facts());
  assert.deepEqual(rows(r), ['a']);
});

test('unique with two matches is a fault, never a guess', () => {
  const r = react(tbl('unique', [row('a', { fact: 'clean' }), row('b', { fact: 'clean' })]), facts());
  assert.equal(r.outputs.length, 0);
  assert.match(r.faults[0], /unique/);
});

test('case hands over one level deep', () => {
  const doc = tbl('collect', [row('go', { branch: '^release/' }, { case: 'rel' })], {
    rel: { hit: 'collect', rows: [row('tag', { changed: 'VERSION' }, { kind: 'ASK', text: 'tag it?' })], otherwise: { kind: 'STEP', text: 'no version' } },
  });
  assert.deepEqual(lintTables(doc), []);
  assert.deepEqual(rows(react(doc, facts({ branch: 'release/2', changed: ['VERSION'] }))), ['tag']);
  assert.deepEqual(rows(react(doc, facts())), ['otherwise']);
});

test('a case two levels deep is refused by the lint', () => {
  const doc = tbl('collect', [row('a', { fact: 'clean' }, { case: 'b' })], {
    b: { hit: 'collect', rows: [row('b1', { fact: 'clean' }, { case: 't' })], otherwise: { kind: 'STEP', text: 'x' } },
  });
  assert.ok(lintTables(doc).some((f) => /more than one level/.test(f)));
});

test('a table without otherwise is a fault', () => {
  const doc = { start: ['t'], tables: { t: { hit: 'collect', rows: [] } } };
  assert.ok(react(doc, facts()).faults.length);
});

test('not, any, all and equals', () => {
  const doc = tbl('collect', [
    row('n', { not: { fact: 'clean' } }),
    row('y', { any: [{ changed: 'docs/**' }, { changed: '**/*.js' }] }),
    row('l', { all: [{ fact: 'clean' }, { equals: { branch: 'feature' } }] }),
  ]);
  assert.deepEqual(rows(react(doc, facts())).sort(), ['l', 'y']);
});

test('globs: ** crosses folders, * does not', () => {
  assert.ok(globRe('**/auth/**').test('a/b/auth/c.js'));
  assert.ok(globRe('**/auth/**').test('auth/c.js'));
  assert.ok(globRe('src/*.js').test('src/a.js'));
  assert.ok(!globRe('src/*.js').test('src/x/a.js'));
  assert.ok(globRe('**/session*').test('lib/session-store.ts'));
});

test('the seed in RULE-ORGANIZER.md is the shipped reactor-seed.json', () => {
  const md = fs.readFileSync(new URL('../rules-package/RULE-ORGANIZER.md', import.meta.url), 'utf8');
  const block = md.match(/```json\n([\s\S]*?)\n```/)[1];
  assert.deepEqual(JSON.parse(block), seed);
});

const one = (file, text) => rows(react(seed, facts({ changed: [file], added: [{ file, line: 1, text }] })));

test('the seed knows ordinary risky changes', () => {
  for (const [file, text, want] of [
    ['test/a.test.js', "it.skip('pays', () => {})", 'check-skipped'],
    ['test_a.py', '@pytest.mark.skip', 'check-skipped'],
    ['test/a.test.js', 'await sleep(5000)', 'fixed-sleep'],
    ['src/k.js', 'const k = "AKIA' + 'ABCDEFGHIJKLMNOP"', 'secret-value'],
    ['.env', 'A=1', 'env-file'],
    ['package.json', '    "left-pad": "^1.3.0"', 'outside-code'],
    ['src/login.js', 'x', 'auth-touched'],
    ['src/users.js', 'const password = b.password;', 'auth-touched'],
    ['src/app.js', "app.post('/pay', pay)", 'public-route'],
    ['db/migrations/1.sql', 'x', 'stored-data'],
  ]) assert.deepEqual(one(file, text), [want], file + ': ' + text);
});

test('the seed stays quiet on harmless ones', () => {
  for (const [file, text] of [['README.md', '======='], ['docs/a.md', 'We never use it.skip( here'], ['src/authors.js', 'const authors = []'],
    ['package.json', '  "version": "1.2.3",'], ['package.json', '    "check": "node rhe/reactor.mjs"'], ['.env.example', 'A='], ['src/a.js', 'await sleep(5)']]) {
    assert.deepEqual(one(file, text), ['otherwise'], file + ': ' + text);
  }
});

test('"in" needs an "added", and never reads the package\'s own scripts', () => {
  const r = react(seed, facts({ added: [{ file: 'rhe/x.mjs', line: 1, text: 'it.skip(1)', own: true }] }));
  assert.deepEqual(rows(r), ['otherwise']);
  assert.match(react(tbl('collect', [row('a', { in: ['**'] })]), facts()).faults[0], /needs an "added"/);
});

test('the reading command names each rule once, and a whole area instead of its rules', () => {
  const r = { outputs: [{ kind: 'READ', rule: 'A, M' }, { kind: 'READ', rule: 'A-1, S-8' }, { kind: 'STEP', rule: 'T-4' }, { kind: 'REFUSE', rule: 'SEED-1' }] };
  assert.match(readCommand(r, 'x.mjs'), /--show A M S-8$/);
  assert.equal(readCommand({ outputs: [{ kind: 'STEP', rule: null }] }, 'x.mjs'), '');
});

test('git facts: new files, odd names, a subfolder and the person\'s diff settings', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rhe-facts-'));
  const g = (...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...a], { cwd: dir, encoding: 'utf8' });
  fs.mkdirSync(path.join(dir, 'src'));
  fs.writeFileSync(path.join(dir, 'src/\u00e9.js'), 'a\n');
  g('init', '-q', '-b', 'main'); g('add', '-A'); g('commit', '-qm', 'x'); g('config', 'diff.mnemonicPrefix', 'true');
  assert.match(gitFacts(dir).note, /no change to read/);
  fs.appendFileSync(path.join(dir, 'src/\u00e9.js'), 'b\n');
  fs.writeFileSync(path.join(dir, 'new.txt'), 'one\ntwo');
  const f = gitFacts(path.join(dir, 'src'));
  assert.deepEqual(f.changed.sort(), ['new.txt', 'src/\u00e9.js']);
  assert.deepEqual(f.added.map((a) => `${a.file}:${a.line}:${a.text}`).sort(), ['new.txt:1:one', 'new.txt:2:two', 'src/\u00e9.js:2:b']);
});

test('scripts reached through a link still run: no silent pass', () => {
  const pkg = fileURLToPath(new URL('../rules-package', import.meta.url));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rhe-link-'));
  const link = path.join(dir, 'rhe');
  fs.symlinkSync(pkg, link, 'junction');
  execFileSync('git', ['init', '-q'], { cwd: dir });
  const run = (...a) => spawnSync(process.execPath, a, { cwd: dir, encoding: 'utf8' });
  assert.notEqual(run(path.join(link, 'green-receipt.mjs')).status, 0);
  assert.equal(run(path.join(link, 'bounded-run.mjs'), '--timeout-s', '20', '--', process.execPath, '-e', 'process.exit(3)').status, 3);
  assert.match(run(path.join(link, 'reactor.mjs'), '--help').stdout, /reactor\.mjs/);
  for (const s of ['scope-skip.mjs', 'housekeep.mjs']) assert.match(run(path.join(link, s)).stdout + run(path.join(link, s)).stderr, /not a command/);
});
