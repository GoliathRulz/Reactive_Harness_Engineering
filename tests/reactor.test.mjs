// Tests for rules-package/reactor.mjs. Run: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { globRe, lintTables, react } from '../rules-package/reactor.mjs';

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
