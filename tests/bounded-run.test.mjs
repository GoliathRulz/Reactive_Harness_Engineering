// bounded-run.test.mjs - the time-limited call leaves nothing behind (T-3) and the watcher finds what got away (R-3).
//
// Flow: feeds bounded-run.mjs and housekeep.mjs a made-up Windows process table and a fake spawn, then runs the command
// line for real on this machine with a short limit.
// Works with: rules-package/bounded-run.mjs, rules-package/housekeep.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { treeOf, runBoundedSync, parseArgs, TIMED_OUT } from '../rules-package/bounded-run.mjs';
import { orphanConsoles } from '../rules-package/housekeep.mjs';

/** The package's folder, for running the command line. */
const PKG = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'rules-package');
/** One minute in milliseconds, and a fixed clock time the table is laid out around. */
const M = 60000, T0 = 1000 * M;
/** A made-up process table: a runner, the timed child, its console host and a helper with its own, and an older host. */
const ROWS = [
  { id: 10, parent: 1, name: 'node.exe', at: T0 - 60 * M },
  { id: 20, parent: 10, name: 'wsl.exe', at: T0 },
  { id: 21, parent: 20, name: 'conhost.exe', at: T0 + 5 },
  { id: 22, parent: 20, name: 'wslhost.exe', at: T0 + 9 },
  { id: 23, parent: 22, name: 'conhost.exe', at: T0 + 12 },
  { id: 24, parent: 20, name: 'conhost.exe', at: T0 - 90 * M },
];

test('a timed-out child\'s tree is it and what it started since, at any depth, and not a process that reused an id', () => {
  assert.deepEqual(treeOf(ROWS, 20, T0).map((r) => r.id).sort(), [20, 21, 22, 23]);
  assert.deepEqual(treeOf(ROWS.filter((r) => r.id !== 20), 20, T0).map((r) => r.id).sort(), [21, 22, 23], 'found after the child itself has gone');
});

test('on a Windows timeout the whole tree is ended; a call that finishes in time reads no table', () => {
  const ended = [];
  const r = runBoundedSync('wsl.exe', [], { timeoutMs: 5 }, { platform: 'win32', now: () => T0, spawn: () => ({ pid: 20, error: Object.assign(new Error('t'), { code: 'ETIMEDOUT' }) }), table: () => ROWS, end: (ids) => { ended.push(...ids); return ids; } });
  assert.ok(r.timedOut);
  assert.deepEqual(ended.sort(), [20, 21, 22, 23]);
  const ok = runBoundedSync('wsl.exe', [], { timeoutMs: 5 }, { platform: 'win32', spawn: () => ({ pid: 20, status: 0 }), table: () => { throw new Error('read'); } });
  assert.ok(!ok.timedOut && ok.reaped.length === 0);
  assert.throws(() => runBoundedSync('x', [], {}), /timeoutMs/);
});

test('orphaned console hosts: parent gone or newer, and old enough', () => {
  const rows = [{ id: 5, parent: 0, name: 'svchost.exe', at: 1 }, { id: 6, parent: 99, name: 'conhost.exe', at: T0 - 40 * M }, { id: 7, parent: 99, name: 'conhost.exe', at: T0 - 5 * M },
    { id: 8, parent: 5, name: 'conhost.exe', at: T0 - 40 * M }, { id: 9, parent: 30, name: 'ConHost.exe', at: T0 - 40 * M }, { id: 30, parent: 5, name: 'cmd.exe', at: T0 - 2 * M }];
  assert.deepEqual(orphanConsoles(rows, { now: T0, minAgeMs: 10 * M }).map((r) => r.id).sort(), [6, 9]);
});

test('the command line: exit 124 on a timeout, the child\'s code otherwise, 2 on a bad call', () => {
  const cli = (...a) => spawnSync(process.execPath, [path.join(PKG, 'bounded-run.mjs'), ...a], { encoding: 'utf8' }).status;
  assert.equal(parseArgs(['--timeout-s', '30', '--', 'a', 'b']).timeoutMs, 30000);
  assert.equal(cli('--timeout-s', '1', '--', process.execPath, '-e', 'setTimeout(() => {}, 10000)'), TIMED_OUT);
  assert.equal(cli('--timeout-s', '20', '--', process.execPath, '-e', 'process.exit(3)'), 3);
  assert.equal(cli('--', process.execPath), 2);
});
