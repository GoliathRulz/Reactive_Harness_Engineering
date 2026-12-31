#!/usr/bin/env node
// run-log.mjs - WRAPS THE CHECK COMMAND YOU ALREADY HAVE, SO green-receipt.mjs CAN JUDGE IT (rule P-11).
// Node 18 or newer, no packages, any OS. Your command, its output and its exit code are unchanged.
//
//   node rhe/run-log.mjs -- npm test                 run it, and log the run to .harness/runs.jsonl
//   node rhe/run-log.mjs -- "npm run lint && npm test"   one quoted string goes through the shell
//   ... --name <suite>                               the name in the log (default: the command)
//   ... --named                                      this is only part of your checks: it can never make a receipt GREEN
//   ... --place <local|cloud|ci>                     where it ran (default: ci when CI is set, else local)
//   ... --log <file>                                 another log file, from the top of the repository
//
// Wrap the command that runs EVERY check you need before a merge. With no --named the log says "all", and the receipt
// believes it. The log folder .harness/ ignores itself in git, so logging never makes the tree dirty.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

/** The usage at the top of this file, for --help. */
function usage() {
  const lines = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split(/\r?\n/).slice(1);
  return lines.slice(0, lines.findIndex((l) => !l.startsWith('//'))).map((l) => l.replace(/^\/\/ ?/, '')).join('\n');
}

const argv = process.argv.slice(2);
const cut = argv.indexOf('--');
const cmd = cut < 0 ? [] : argv.slice(cut + 1);
const o = { name: null, place: process.env.CI ? 'ci' : 'local', log: null, named: false };
const opts = cut < 0 ? argv : argv.slice(0, cut);
if (opts.includes('--help') || opts.includes('-h')) { console.log(usage()); process.exit(0); }
for (let i = 0; i < opts.length; i++) {
  const a = opts[i];
  if (a === '--named') o.named = true;
  else if (['--name', '--place', '--log'].includes(a) && opts[i + 1] !== undefined) o[a.slice(2)] = opts[++i];
  else { console.error('run-log: unknown or incomplete argument ' + a); process.exit(2); }
}
if (!cmd.length) { console.error('run-log: give your check command after --, for example: node rhe/run-log.mjs -- npm test'); process.exit(2); }

const git = (...a) => execFileSync('git', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
let root;
try { root = git('rev-parse', '--show-toplevel'); git('rev-parse', 'HEAD'); } catch { console.error('run-log: run it in a git repository with at least one commit'); process.exit(2); }
const file = path.resolve(root, o.log || path.join('.harness', 'runs.jsonl'));
fs.mkdirSync(path.dirname(file), { recursive: true });
if (!o.log && !fs.existsSync(path.join(root, '.harness', '.gitignore'))) fs.writeFileSync(path.join(root, '.harness', '.gitignore'), '*\n');

const state = () => ({ commit: git('rev-parse', 'HEAD'), tree: git('rev-parse', 'HEAD^{tree}'), dirty: git('status', '--porcelain', '--untracked-files=normal') !== '' });
const before = state();
const started = new Date().toISOString();
const run = { kind: 'precheck', ref: started.replace(/\D/g, '').slice(0, 17) + '-' + process.pid, place: o.place, started, stress: 0, git: before, scope: { mode: o.named ? 'named' : 'all' } };
const write = (r) => fs.appendFileSync(file, JSON.stringify(r) + '\n');
write({ ...run, result: 'running', suites: [] });

// Ctrl-C reaches the command too; this process stays to log the end of the run.
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => {});
const shell = cmd.length === 1 || process.platform === 'win32';
// Windows needs a shell to find npm.cmd and the like, so each word with a space or a shell sign in it is quoted.
const quote = (a) => (/^[\w@%+=:,./\\-]+$/.test(a) ? a : `"${a.replace(/(\\*)"/g, '$1$1\\"').replace(/(\\+)$/, '$1$1')}"`);
const r = shell ? spawnSync(cmd.length === 1 ? cmd[0] : cmd.map(quote).join(' '), { stdio: 'inherit', shell: true }) : spawnSync(cmd[0], cmd.slice(1), { stdio: 'inherit' });
if (r.error) console.error('run-log: cannot run the command: ' + r.error.message);
const stopped = Boolean(r.signal) || r.status === 130 || r.status === 143;
const ok = !r.error && r.status === 0;
const after = state();
// A run proves the commit it started on only if nothing changed under it.
const dirty = before.dirty || after.dirty || after.tree !== before.tree;
write({ ...run, git: { ...before, dirty }, ended: new Date().toISOString(), result: stopped ? 'cancelled' : ok ? 'pass' : 'fail', suites: [{ s: o.name || cmd.join(' '), r: ok ? 'pass' : stopped ? 'skip' : 'fail' }] });
if (ok && dirty) console.error('run-log: passed, but the tree has (or gained) uncommitted changes, so this run proves no commit. Commit, then run it again.');
process.exitCode = r.error ? 127 : r.status === null ? 1 : r.status;
