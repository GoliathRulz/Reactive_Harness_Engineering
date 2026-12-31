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
import fs from 'node:fs';
import os from 'node:os';
import { elapsedSeconds, treeOf, endTree, runGuarded, runBoundedSync, parseArgs, TIMED_OUT } from '../rules-package/bounded-run.mjs';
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

test('a freed id taken again is left alone, and a helper whose parent exited is found from an earlier look', () => {
  const freed = [...ROWS.filter((r) => r.id !== 20), { id: 20, parent: 3, name: 'other.exe', at: T0 + 2 * M }, { id: 25, parent: 20, name: 'conhost.exe', at: T0 + 2 * M + 5 }];
  assert.deepEqual(treeOf(freed, 20, T0, T0 + M).map((r) => r.id).sort(), [21, 22, 23]);
  const middle = [{ id: 20, parent: 10, name: 'wsl.exe', at: T0 }, { id: 31, parent: 30, name: 'conhost.exe', at: T0 + 100 }];
  assert.deepEqual(treeOf(middle, 20, T0, T0 + M, new Map([[30, T0 + 50]])).map((r) => r.id).sort(), [20, 31]);
  assert.deepEqual(treeOf(middle, 20, T0, T0 + M).map((r) => r.id), [20]);
});

test('at the limit the tree is ended and checked again; a table that cannot be read is reported', () => {
  const ended = [];
  let reads = 0;
  const r = endTree({ root: 20, startedAt: T0, killedAt: T0 + M, table: () => (++reads === 1 ? null : reads === 2 ? ROWS : []), end: (ids) => { ended.push(...ids); return ids; } });
  assert.equal(r.error, null);
  assert.deepEqual(ended.sort(), [20, 21, 22, 23]);
  assert.match(endTree({ root: 20, startedAt: T0, killedAt: T0 + M, table: () => null, end: () => [] }).error, /could not be read/);
  assert.throws(() => runBoundedSync('x', [], {}), /timeoutMs/);
});

test('for real: a timed-out call and the helper it started are both ended', { skip: process.platform === 'win32' }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bounded-'));
  const pidFile = path.join(dir, 'helper.pid');
  const parent = `const c=require('child_process').spawn(process.execPath,['-e','setTimeout(()=>{},60000)'],{stdio:'ignore'});require('fs').writeFileSync(${JSON.stringify(pidFile)},String(c.pid));setTimeout(()=>{},60000)`;
  const g = await runGuarded(process.execPath, ['-e', parent], { timeoutMs: 4000, stdio: 'ignore' });
  const helper = Number(fs.readFileSync(pidFile, 'utf8'));
  await new Promise((r) => setTimeout(r, 300));
  let alive = false;
  try { alive = !/\) Z /.test(fs.readFileSync(`/proc/${helper}/stat`, 'utf8')); } catch { try { process.kill(helper, 0); alive = true; } catch { alive = false; } }
  fs.rmSync(dir, { recursive: true, force: true });
  assert.ok(g.timedOut && g.reaped.includes(helper) && !g.error, JSON.stringify(g));
  assert.equal(alive, false);
});

test('elapsed time from ps, in each of its shapes', () => {
  assert.deepEqual(['00:07', '02:03', '01:02:03', '2-01:00:00'].map(elapsedSeconds), [7, 123, 3723, 176400]);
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
  assert.equal(cli('--timeout-s', '5', '--', 'no-such-command-here'), 1);
  assert.equal(cli('--timeout-s', '20', '--', process.execPath, '-e', 'process.exit(3)'), 3);
  assert.equal(cli('--', process.execPath), 2);
});
