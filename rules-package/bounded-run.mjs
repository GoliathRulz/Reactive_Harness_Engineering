#!/usr/bin/env node
// bounded-run.mjs - A CHILD WITH A TIME LIMIT LEAVES NOTHING BEHIND WHEN THE LIMIT IS HIT (rule T-3).
//
// On Windows a time limit ends only the process it was set on. A console program started from a process with no
// console (a scheduled task, a service, a watcher) gets a console host of its own, conhost.exe, and programs it starts
// in turn; ending the child forcefully, which is what Node does for every signal there, leaves them running with no
// parent. A job that retried `wsl.exe` every few seconds while the Linux guest did not answer left 6,737 of them, about
// 7.8 GB, on one machine. So every call with a time limit goes through here: on a timeout the child and everything it
// started since it began (found by parent process id and start time, never by name alone) are ended too.
//
// Flow: runBoundedSync starts the child (windowsHide, so no window and no needless console), waits up to timeoutMs,
// and on a timeout on Windows reads the process table once and ends the child's tree; elsewhere it returns as spawnSync
// does. Run as a command it does the same for a shell script and exits with the child's code, or 124 on a timeout.
// Works with: housekeep.mjs (orphanConsoles, the watch that counts what got away anyway), the project's housekeeping.
//
//   node rules/bounded-run.mjs --timeout-s 30 -- wsl.exe -d Ubuntu --exec true
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

/** The exit code a timed-out command reports, the same as coreutils `timeout`. */
export const TIMED_OUT = 124;

/** The PowerShell that prints the process table as JSON: id, parent id, name and start time in ms since 1970 (UTC). */
export const PROCESS_TABLE_PS = "Get-CimInstance Win32_Process | ForEach-Object { [pscustomobject]@{ id = [int]$_.ProcessId; "
  + "parent = [int]$_.ParentProcessId; name = [string]$_.Name; at = if ($_.CreationDate) { [int64](($_.CreationDate.ToUniversalTime() "
  + "- [datetime]'1970-01-01').TotalMilliseconds) } else { 0 } } } | ConvertTo-Json -Compress";

/** Reads the Windows process table (rows of { id, parent, name, at }); [] when it cannot be read. */
export function readProcessTable(run = (cmd) => spawnSync('powershell', ['-NoProfile', '-NonInteractive', '-Command', cmd], { encoding: 'utf8', timeout: 30000, windowsHide: true })) {
  const r = run(PROCESS_TABLE_PS);
  if (!r || r.error || r.status !== 0) return [];
  try {
    const j = JSON.parse(String(r.stdout || '').trim() || '[]');
    return (Array.isArray(j) ? j : [j]).filter((x) => x && Number.isFinite(x.id));
  } catch { return []; }
}

/**
 * The process `rootPid` and every process it started, at any depth, that began at or after `sinceMs` (less a second
 * for clock rounding). The start time is what keeps a reused process id out: a process that began before the child
 * cannot be one the child started.
 */
export function treeOf(rows, rootPid, sinceMs) {
  const from = sinceMs - 1000;
  const kids = new Map();
  for (const r of rows) { if (!kids.has(r.parent)) kids.set(r.parent, []); kids.get(r.parent).push(r); }
  const out = [], seen = new Set();
  const root = rows.find((r) => r.id === rootPid && r.at >= from);
  if (root) { out.push(root); seen.add(root.id); }
  const stack = [rootPid];
  while (stack.length) {
    for (const r of kids.get(stack.pop()) || []) {
      if (seen.has(r.id) || r.at < from) continue;
      seen.add(r.id); out.push(r); stack.push(r.id);
    }
  }
  return out;
}

/** Ends processes by id on Windows, forcefully; returns the ids it was asked to end. */
export function endProcesses(ids, run = (args) => spawnSync('taskkill', args, { stdio: 'ignore', timeout: 30000, windowsHide: true })) {
  for (let i = 0; i < ids.length; i += 50) run(ids.slice(i, i + 50).flatMap((id) => ['/PID', String(id)]).concat(['/F']));
  return ids;
}

/**
 * spawnSync with a time limit that leaves nothing behind. Returns spawnSync's result, plus `timedOut` and `reaped`
 * (the ids ended after a timeout, on Windows). Options as spawnSync's, with timeoutMs required.
 */
export function runBoundedSync(cmd, args, opts = {}, deps = {}) {
  const { timeoutMs, ...rest } = opts;
  if (!(timeoutMs > 0)) throw new Error('runBoundedSync needs a timeoutMs above 0');
  const platform = deps.platform || process.platform;
  const spawn = deps.spawn || spawnSync;
  const startedAt = (deps.now || Date.now)();
  const r = spawn(cmd, args, { ...rest, timeout: timeoutMs, windowsHide: true });
  const timedOut = !!(r && r.error && r.error.code === 'ETIMEDOUT');
  let reaped = [];
  if (timedOut && platform === 'win32' && r.pid) {
    const tree = treeOf((deps.table || readProcessTable)(), r.pid, startedAt);
    reaped = (deps.end || endProcesses)(tree.map((t) => t.id));
  }
  return Object.assign(r || {}, { timedOut, reaped });
}

/** The command line: --timeout-s N -- command args... */
export function parseArgs(argv) {
  const sep = argv.indexOf('--');
  const head = sep < 0 ? argv : argv.slice(0, sep), cmd = sep < 0 ? [] : argv.slice(sep + 1);
  const i = head.indexOf('--timeout-s');
  const s = i < 0 ? NaN : Number(head[i + 1]);
  return { timeoutMs: Number.isFinite(s) && s > 0 ? s * 1000 : NaN, cmd };
}

/** Runs the command line and exits with the child's code, 124 on a timeout, 2 on a bad call. */
function main(argv) {
  const a = parseArgs(argv);
  const usage = 'usage: node rules/bounded-run.mjs --timeout-s <seconds> -- <command> [args...]';
  const sep = argv.indexOf('--');
  if ((sep < 0 ? argv : argv.slice(0, sep)).some((x) => x === '--help' || x === '-h')) { console.log(usage); process.exit(0); }
  if (!a.cmd.length || !Number.isFinite(a.timeoutMs)) {
    console.error(usage);
    process.exit(2);
  }
  const r = runBoundedSync(a.cmd[0], a.cmd.slice(1), { timeoutMs: a.timeoutMs, stdio: 'inherit' });
  if (r.timedOut) {
    console.error(`bounded-run: ${a.cmd[0]} passed ${a.timeoutMs / 1000} s and was ended${r.reaped.length ? `, with ${r.reaped.length} process(es) it started` : ''}`);
    process.exit(TIMED_OUT);
  }
  process.exit(r.error ? 1 : (r.status ?? 1));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main(process.argv.slice(2));
