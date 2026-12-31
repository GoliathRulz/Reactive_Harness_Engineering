#!/usr/bin/env node
// setup.mjs - PUTS THIS PACKAGE INTO YOUR PROJECT, IN A FOLDER OF ITS OWN, AND SAYS WHAT TO DO NEXT.
// Node 18 or newer, no packages, any OS. Run it from inside your project, by its path in a copy of this repository:
//
//   node <copy>/rules-package/setup.mjs                 the core, in rhe/ if you already have a harness, else in rules/
//   node <copy>/rules-package/setup.mjs --quick         only the seven files of the quick start (START-HERE.md)
//   ... --packs browser-game,linux-host,signing         optional packs too; run again later to add one to an install
//   ... --to <folder>                                   another folder, from the top of your repository
//   ... --dry-run                                       say what would be copied, and copy nothing
//
// It adds that one folder and nothing else: no file you have is changed, and a folder that already holds files is
// refused. It sends nothing, installs nothing and commits nothing. To undo it, delete the folder.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { proseRoles, readTree, sorter } from './harness-scan.mjs';

const pkg = path.dirname(fileURLToPath(import.meta.url));
const QUICK = ['GENERIC-RULES.md', 'rules-check.mjs', 'run-log.mjs', 'green-receipt.mjs', 'reactor.mjs', 'reactor-seed.json', 'VERSION'];
// INDEX.md is written for what was installed, so it is never copied; this script stays with the copy it came from.
const NOT_COPIED = new Set(['INDEX.md', 'setup.mjs', 'packs']);
const packNames = () => fs.readdirSync(path.join(pkg, 'packs')).sort();

function main(argv) {
  if (argv.includes('--help') || argv.includes('-h')) {
    const lines = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split(/\r?\n/).slice(1);
    console.log(lines.slice(0, lines.findIndex((l) => !l.startsWith('//'))).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
    return 0;
  }
  const o = { quick: false, dry: false, to: null, packs: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--quick') o.quick = true;
    else if (a === '--dry-run') o.dry = true;
    else if ((a === '--to' || a === '--packs') && argv[i + 1] !== undefined && !argv[i + 1].startsWith('--')) {
      if (a === '--to') o.to = argv[++i]; else o.packs = argv[++i].split(',').map((s) => s.trim()).filter(Boolean);
    } else { console.error('setup: unknown or incomplete argument ' + a + ' (--help lists them)'); return 2; }
  }
  const unknown = o.packs.filter((p) => !packNames().includes(p));
  if (unknown.length) { console.error(`setup: no pack named ${unknown.join(', ')}. The packs are: ${packNames().join(', ')}`); return 2; }

  let root;
  try { root = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch {
    console.error('setup: run it inside your project, in a git repository (git init makes one)'); return 2;
  }
  root = fs.realpathSync(root);
  const inside = (p, dir) => { const r = path.relative(dir, p); return r === '' || (!r.startsWith('..') && !path.isAbsolute(r)); };
  if (inside(fs.realpathSync(pkg), root) && fs.existsSync(path.join(root, 'rules-package', 'setup.mjs'))) {
    console.error('setup: this is the package\'s own repository. Go to your project first, then run this script by its path.'); return 2;
  }

  // An install that is already there is found before the harness is looked at: its own files are not the project's.
  const installed = (d) => ['VERSION', 'rules-check.mjs', 'GENERIC-RULES.md'].every((f) => fs.existsSync(path.join(root, d, f)));
  const have = (o.to ? [o.to] : ['rhe', 'rules']).find(installed);
  let to = have, harness = false;
  if (!have) {
    const tree = readTree(root, sorter());
    harness = proseRoles(tree).length > 0 || [...tree.values()].some((h) => ['role', 'instructions', 'rules'].includes(h.kind));
    to = o.to || (harness ? 'rhe' : 'rules');
  }
  const dest = path.resolve(root, to);
  if (dest === root || !inside(dest, root)) { console.error('setup: --to must be a folder inside your repository'); return 2; }
  to = path.relative(root, dest).replace(/\\/g, '/');

  const files = [];
  if (have) {
    const fresh = o.packs.filter((p) => !fs.existsSync(path.join(dest, 'packs', p)));
    if (!fresh.length) { console.log(`This package is already in ${to}/. Nothing was changed. To update it, have your agent follow UPDATES.md; to add a pack, use --packs.`); return 0; }
    const v = (d) => fs.readFileSync(path.join(d, 'VERSION'), 'utf8').trim();
    if (v(dest) !== v(pkg)) { console.error(`setup: ${to}/ holds version ${v(dest)} and this copy is ${v(pkg)}. Update first (UPDATES.md), or take the pack from the tag v${v(dest)}.`); return 1; }
    o.packs = fresh;
  } else {
    if (fs.existsSync(dest) && (!fs.statSync(dest).isDirectory() || fs.readdirSync(dest).length)) {
      console.error(`setup: ${to}/ already holds files of yours, so nothing was copied. Pick another folder: --to <folder>`); return 1;
    }
    files.push(...(o.quick ? QUICK : fs.readdirSync(pkg).filter((f) => !NOT_COPIED.has(f)).sort()));
  }
  files.push(...o.packs.map((p) => 'packs/' + p));

  if (o.dry) { console.log(`Would copy into ${to}/, and write its INDEX.md:\n  ${files.join('\n  ')}`); return 0; }
  for (const f of files) fs.cpSync(path.join(pkg, f), path.join(dest, f), { recursive: true });
  const check = spawnSync(process.execPath, [path.join(dest, 'rules-check.mjs'), '--write'], { encoding: 'utf8' });
  if (check.status !== 0) { console.error(`setup: copied into ${to}/, but its rules check failed:\n${check.stderr}`); return 1; }

  console.log(`${have ? 'Added' : 'Copied'} ${files.length} item(s) into ${to}/ and wrote its INDEX.md. Nothing else in your project was changed.`);
  if (have) return 0;
  if (o.quick) {
    console.log(`\nNext:\n  1. Add this line to the file your agents read first (CLAUDE.md, AGENTS.md or similar):\n     Read \`${to}/INDEX.md\` before a task; print the rules it touches with \`node ${to}/rules-check.mjs --show <id> <id>\`. Before you call it done, run \`node ${to}/reactor.mjs\` and read any rule it names that you have not read, then \`node ${to}/rules-check.mjs --done\`. The scripts have \`--help\`: do not read their code or the setup guides.` +
      `\n  2. Run your checks through: node ${to}/run-log.mjs -- <your check command>\n  3. Commit, run step 2 again, then: node ${to}/green-receipt.mjs`);
  } else {
    console.log('\nNext, paste this to your AI coding agent:\n' + (harness
      ? `  Read ${to}/EXISTING-HARNESS.md and follow it exactly. Keep every agent role I have.`
      : `  Read ${to}/START-HERE.md and follow it exactly. Start with Step 1.`));
  }
  return 0;
}

process.exitCode = main(process.argv.slice(2));
