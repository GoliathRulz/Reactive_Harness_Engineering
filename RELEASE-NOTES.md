# Release notes

For people and for AI agents. Newest first. Each version lists its improvements, each with an id, so an agent can
offer them one by one and record the answer (`rules-package/UPDATES.md`). The current version is in [`VERSION`](./VERSION).

Every entry says, per improvement: **What** changes, **Why**, **Apply** (what to copy or change), **Rollback** (how to
undo it), and **Owner decides** (what needs a person). An improvement never removes a check, a rule or a review
(RHE is additive).

## 1.33.0, 2026-12-31

From an effectiveness run: the same ticket (a password reset and a flaky test) given to AI agents in identical small
projects, scored by a script, and two agents following `EXISTING-HARNESS.md` on a project with two roles. Agents without
RHE met 8 of 12 checks; with 1.32.2 and with this version, all 12. Two runs each, one model, so a signal and not a
benchmark; the checks were drawn from these rules. Nothing here removes a rule or a check.

### I-1.33.0-1. A script run through a link no longer passes in silence (`green-receipt.mjs` and five more)

- **What:** `green-receipt.mjs`, `reactor.mjs`, `bounded-run.mjs`, `scope-skip.mjs`, `housekeep.mjs` and the signing
  pack's `hybrid-sig.mjs` now run when their path goes through a symbolic link or junction.
- **Why:** started by such a path, they did nothing and exited 0. A label step that trusts the receipt's exit code read
  that as GREEN with no run at all, and `bounded-run.mjs` never started the command it was given.
- **Apply:** replace the scripts. If your checkout or runner folder is a link, check the labels you gave by receipt.
- **Rollback:** put back the 1.32.2 files.
- **Owner decides:** nothing new.

### I-1.33.0-2. The Reactor sees the changes that matter (`reactor.mjs`, `reactor-seed.json`)

- **What:** the seed gains rows for live-looking keys (S-1), environment files (S-1), public routes (A-1, S-8), skipped
  tests (P-7), fixed sleeps in tests (T-2), dependencies (W-17, S-5) and stored data (B-1), and knows sign-in code by
  its words as well as its folder. An `added` condition may take `in`, the files whose lines count. The Reactor reads
  files git does not track yet, ends with the one command that prints the rules it named, says when there was no change
  to read, and ignores the person's own git diff settings. With no `--hard`, tables or facts it cannot read are said and
  no longer fail the run. A heading underlined with seven `=` is no longer taken for a conflict marker.
- **Why:** of ten ordinary risky changes in a sample project, the old seed named one and missed nine, and it
  refused a plain Markdown heading. The new one names all ten.
- **Apply:** replace both files. If you have your own `reactor.json`, copy in the rows you want from the seed.
- **Rollback:** put back the 1.32.2 files, or delete a row.
- **Owner decides:** which rows to keep. All of them advise until you name one in `--hard`.

### I-1.33.0-3. Find the right rules for fewer tokens (`rules-check.mjs --find`, `--done`, `--show S`; W-13)

- **What:** `--find password reset` names the few rules that answer, `--show S` prints a whole area, and `--done` prints
  the closing checklist. The quick start brings the Reactor along (seven files, not five). The line for your entry file
  now names the Reactor and the list, and tells agents not to read the scripts' code.
- **Why:** W-13 asked for a search the package did not ship, the Reactor said "read sections A, M, C and S" with no way
  to print them, and the closing checklist was in no line an agent reads. In the run, agents with the new line used
  about 55,000 tokens, against 58,000 with 1.32.2. An earlier draft without "do not read their code" cost 69,000.
- **Apply:** replace `rules-check.mjs`, then put the line from `START-HERE.md` (or `EXISTING-HARNESS.md`, Step 4) in
  your entry file.
- **Rollback:** put back the 1.32.2 file and your old line.
- **Owner decides:** the wording of your entry file.

### I-1.33.0-4. The guide for an existing harness, corrected by agents that followed it (W-18)

- **What:** adopting a gap means the rule holds from the next change on, and existing code is changed only with its own
  yes; the check command stays as it is, with a new one beside it; postponed gaps have a place in the map; roles that
  cannot run commands are covered. `harness-scan.mjs --since` also watches the commands in `package.json`, `Makefile`
  and `justfile`: one that is dropped or cut is NOT KEPT, one that is wrapped is fine. Beside a map, the Reactor writes
  `RHE:S-1`, so it is never taken for your own S-1.
- **Why:** the first agent to follow the guide rewrote product code to close gaps, changed the project's test command,
  and was told KEPT, because the scan did not look there. After the changes, a second agent left the product code alone and used
  79,000 tokens, against 113,000.
- **Apply:** replace `EXISTING-HARNESS.md`, `harness-scan.mjs` and `reactor.mjs`. A finished onboarding needs nothing.
- **Rollback:** put back the 1.32.2 files.
- **Owner decides:** nothing new.

### I-1.33.0-5. The scripts hold on macOS and Windows (`bounded-run.mjs`, `run-log.mjs`, `rules-check.mjs`)

- **What:** on macOS a time-limited call ends the helpers its command started (T-3). On Windows `run-log.mjs` keeps an
  argument with a space whole, and an `INDEX.md` checked out with Windows line endings is no longer called out of date.
  This package's own tests now run on Linux, Windows and macOS on every pull request.
- **Why:** the first test runs on those systems found all three. On a Mac the process table could not be read, so
  helpers were left running (the script said so).
- **Apply:** replace the three scripts.
- **Rollback:** put back the 1.32.2 files.
- **Owner decides:** nothing new.

## 1.32.2, 2026-12-29

A fix to `clean-code.mjs` for a big repository. Nothing here removes a rule or a check.

### I-1.32.2-1. The clean-code check reads a long file list (`clean-code.mjs`)

- **What:** the check's `git ls-files` call takes up to 256 MB of output instead of Node's default of 1 MB.
- **Why:** in a repository whose file list passed 1 MB (1,082,413 bytes, after a large batch of model files), the
  call stopped with `spawnSync git ENOBUFS` and the check could not run at all.
- **Apply:** replace `clean-code.mjs`. Nothing else changes.
- **Rollback:** put back 1.32.1's file.
- **Owner decides:** nothing new.

## 1.32.1, 2026-12-26

A fix to 1.32.0's `bounded-run.mjs`, found by running it on a real Windows machine. Nothing here removes a rule or a
check.

### I-1.32.1-1. The time-limited call watches its tree as it runs (`bounded-run.mjs`)

- **What:** the call now runs under a guard (`runGuarded`) that looks at the child's process tree 2.5 s in and then at
  doubling gaps. At the limit it reads the table while the child still runs, ends the whole tree, and checks again,
  up to three rounds. A process counts only if it began after the call started and before the limit. A table that
  cannot be read is retried, then reported (`reapError`), never taken for "nothing to end". `runBoundedSync` keeps its
  shape: on Windows it runs the guard as a small Node process, and a timeout reads as spawnSync's (error code
  ETIMEDOUT).
- **Why:** in 1.32.0 the table was read once, after the child had been ended. A helper started by a program that had
  already exited was missed (two of two runs on a real machine), and a freed process id taken again in that second
  could have been ended.
- **Apply:** replace `bounded-run.mjs`. Callers need no change.
- **Rollback:** put back 1.32.0's file.
- **Owner decides:** nothing new.

## 1.32.0, 2026-12-26

For any project whose checks or jobs start other programs with a time limit, on Windows above all. Nothing here removes
a rule or a check.

### I-1.32.0-1. A call with a time limit leaves nothing behind (`bounded-run.mjs`, T-3 grows)

- **What:** **T-3** grows: when a call's time limit is hit, everything the call started is ended, not only the child
  the limit was set on. `bounded-run.mjs` does it: `runBoundedSync(cmd, args, { timeoutMs })` starts the child hidden,
  and on a timeout on Windows reads the process table once and ends the child and every process it started since it
  began, found by parent id and start time (so a process that took a reused id is left alone). From a shell script:
  `node rules/bounded-run.mjs --timeout-s 30 -- <command>`, exit 124 on a timeout. Elsewhere it behaves as `spawnSync`.
- **Why:** on Windows a forced end, which is what Node does for every signal there, ends only the one process. A
  console program started by something with no console has a console host (conhost.exe) of its own, and it stays
  running with no parent. A job that retried a console call every few seconds while the program it called did not
  answer left thousands of them, about 8 GB of memory, on one machine. A time limit set inside the program that hangs
  (a Linux-side `timeout`, say) never reaches the Windows end, so the limit runs where the call starts.
- **Apply:** copy `bounded-run.mjs` beside the other scripts and send each call that has a time limit through it,
  from Node or from a script. A check that no bare spawn of the program is left keeps it that way.
- **Rollback:** call the program directly again and delete the file.
- **Owner decides:** whether to adopt it.

### I-1.32.0-2. Leftover helpers are watched like disk space (`housekeep.mjs` `orphanConsoles`, R-3 grows)

- **What:** **R-3** grows: the machine's watcher counts console hosts with no parent that are older than a few
  minutes (`orphanConsoles(rows, { minAgeMs })` over `bounded-run.mjs` `readProcessTable()`), and over its threshold
  writes the count down, alarms the owner once and ends them (`endProcesses`), with a switch that turns the ending off.
- **Why:** a wrapper keeps new ones from forming, but a wrapper that was itself killed, or a program that started
  outside it, can still leave them; a watcher catches the pile before it costs the machine its memory.
- **Apply:** in your host watcher, every few minutes: read the table, find the orphans, and at your threshold log,
  alarm and end them unless your switch is off.
- **Rollback:** turn the switch off (it still counts and alarms), or take the call out.
- **Owner decides:** the threshold and the age, and whether ending is on. A console host whose first program ended
  while another program still uses its window would be ended too; the age and the threshold keep that to a pile,
  never one or two.

## 1.31.0, 2026-12-23

For any project whose code AI agents write and read. A check that keeps source files readable to the next agent, and
the rule it holds. Nothing here removes a rule or a check.

### I-1.31.0-1. Code that explains itself, held by a check (`clean-code.mjs`, new D-6)

- **What:** new rule **D-6**: every source file opens with what it is for, a `Flow:` line and a `Works with:` line;
  every function and named constant has a comment of five words or more; no person's name or ask history in code; no
  file over 1,500 lines and no comment line over 120 characters. `clean-code.mjs` holds it: it lists the faults by
  file and line and fails on any. Settings (files left out, names to keep out, limits, the parser) live in the
  project's `code-standard.json`. A repository with old code starts from a baseline of today's faults per file
  (`--write-baseline`), which only shrinks: a file may keep at most its listed faults, and a new file must be clean.
- **Why:** an agent that opens a file with no header, or a function with no comment, guesses what it is for, and a
  comment that names who asked and when goes stale the day it is written. The history belongs in the lessons, the
  docs and the pull requests.
- **Apply:** copy `clean-code.mjs` beside the other scripts, add a `code-standard.json` (it can be `{}`), run
  `node rules/clean-code.mjs --write-baseline --first` once on old code, then add `node rules/clean-code.mjs` to your
  precheck.
- **Rollback:** take it out of the precheck and delete it, `code-standard.json` and the baseline.
- **Owner decides:** whether to adopt it, which names to keep out of code, and when to write the baseline.

## 1.30.0, 2026-12-23

Easier to install and to use every day. Found by following the guides on empty sample projects. Nothing here removes a
rule or a check.

### I-1.30.0-1. One command to install (`setup.mjs`), and a quick start that passes its own check

- **What:** `setup.mjs`, run from inside your project, copies the package into a folder of its own (`rhe/` when it finds a
  harness, else `rules/`), writes the index for what was installed and prints the line to paste to your agent. `--quick`
  takes the five quick-start files, `--packs` adds packs, `--dry-run` copies nothing. It refuses a folder that holds
  your files.
- **Why:** setup meant copying up to 16 named files by hand. The quick start copied an index that also lists the packs it
  does not copy, so its own `rules-check.mjs --check` failed at once.
- **Apply:** nothing to do if you are set up. If your check says the index is out of date, run
  `node rules/rules-check.mjs --write`.
- **Rollback:** delete the folder it made.
- **Owner decides:** nothing new.

### I-1.30.0-2. Read one rule, not the whole file (`rules-check.mjs --show`, W-9 and W-13)

- **What:** `node rules/rules-check.mjs --show P-11 T-4` prints the full text of those rules and nothing else.
- **Why:** the guides say to read only the rules a task touches, but gave no way to do it short of searching the file.
- **Apply:** replace `rules-check.mjs`. In your entry file, name the command beside the index.
- **Rollback:** put back the 1.29.0 file.
- **Owner decides:** nothing new.

### I-1.30.0-3. The scripts explain themselves

- **What:** `--help` prints the usage of `setup.mjs`, `harness-scan.mjs`, `rules-check.mjs`, `run-log.mjs`,
  `green-receipt.mjs` and `reactor.mjs`. `scope-skip.mjs` and `housekeep.mjs`, which are functions to import, say so when
  run. Outside a git repository the Reactor says that in one line.
- **Why:** `--help` was an unknown argument, two scripts ended in silence, and outside git the Reactor printed pages of
  git's own help and then "No row matched", as if it had read a change.
- **Apply:** replace those files.
- **Rollback:** put back the 1.29.0 files.
- **Owner decides:** nothing new.

## 1.29.0, 2026-12-23

Checks for what a project saves, what its screens show and how much memory it uses, before each release. Nothing here
removes a rule or a check.

### I-1.29.0-1. Prove storage, screen consistency and memory recovery on every release (new B-1 to B-4)

- **What:** a new section B in `GENERIC-RULES.md` with four release rules, and item 10 of **Before you call it done**.
  A project with no saved data, no screen or no running process marks the matching rule Not applicable, with the reason.
- **Why:** a late reply can put a different conversation on screen. Replaying an entire event history to send one small
  batch wastes memory. An interrupted append can hide the next valid event.
- **Apply:** replace `GENERIC-RULES.md` and run `node rules/rules-check.mjs --write`. Map every writer and consumer to a
  test, register those tests in the release pipeline and require a monitored run on the exact revision. Keep raw samples
  on the test system. Record any gaps as blockers.
- **Rollback:** put back the 1.28.0 rules file and index together. Keep the regression tests you added.
- **Owner decides:** adoption, the device limits and who reviews exceptions. An agent cannot waive a failed check or
  approve its own change.

## 1.28.0, 2026-12-22

For anyone who already has a harness. Setup was written for a project starting from nothing: it never looked for agent
roles, and trying it on a repository with its own harness broke in five places. Now RHE goes beside what is there, every
agent role stays, and a script proves it. Nothing here removes a rule or a check.

### I-1.28.0-1. A way in for a project that already has a harness (`EXISTING-HARNESS.md`, new W-18)

- **What:** five steps and three questions instead of sixteen. The package goes in a folder of its own (`rhe/`); the
  agent maps each role to the few rules that bear on the job it already does; a rule the project already holds its own
  way counts as held; only gaps are offered. New rule **W-18**: what the project already has stays, and new rules
  supplement it. No role is added, removed, renamed, merged or rewritten. START-HERE and the README send a project with
  a harness there first, and `UPDATES.md` stops offering what the project's own rules already cover.
- **Why:** the take-stock step did not list agent roles, and the plan laid out a new entry file, rules file and index as
  if there were none.
- **Apply:** replace `GENERIC-RULES.md`, `START-HERE.md`, `UPDATES.md`, `RULE-ORGANIZER.md` and `RHE-DEEP-DIVE.md`, add
  `EXISTING-HARNESS.md`, and run `node rules/rules-check.mjs --write`. Already set up? Nothing moves.
- **Rollback:** put back the 1.27.0 files.
- **Owner decides:** which gaps to adopt, and whose rule stands where two conflict (the project's own, by default).

### I-1.28.0-2. A scan of what is there, and proof it was kept (`harness-scan.mjs`)

- **What:** lists the agent roles, instructions, rules, skills, hooks and gate of a repository, where Claude Code, Codex,
  Cursor, GitHub Copilot, Gemini CLI, OpenCode and Antigravity keep them, and drafts `HARNESS-MAP.md`. With
  `--since <commit>` it fails when a role was removed, renamed, added or rewritten, or when a harness file lost a line or
  a setting it had. `--approved` passes a file the owner approved. It reads only. It cannot see that an added line
  contradicts an old one; a reviewer does.
- **Why:** "your roles stay" is a promise; a rule held by a check is better than one held by a document.
- **Apply:** copy `harness-scan.mjs`.
- **Rollback:** delete it.
- **Owner decides:** any change to a role.

### I-1.28.0-3. The green receipt works with the check command you already have (`run-log.mjs`, P-11)

- **What:** `node rules/run-log.mjs -- <your check command>` runs it unchanged, with its own output and exit code, and
  writes the run log that `green-receipt.mjs` reads. The quick start uses it.
- **Why:** the receipt needs a log no existing precheck writes, so following the quick start left it RED for good.
- **Apply:** copy `run-log.mjs`, and put it in front of the command that runs every check. Skip it if your precheck
  already writes the log.
- **Rollback:** take it off the command.
- **Owner decides:** when a label starts to wait for GREEN.

### I-1.28.0-4. The scripts work on repositories that are not shaped like ours

- **What:** `reactor.mjs` and `green-receipt.mjs` find the default branch (origin/HEAD, then `main` or `master`), and the
  Reactor says so when it finds none. `rules-check.mjs` never overwrites an `INDEX.md` it did not make, and says when a
  `RULES.md` is not in its shape. The seed's gate row also knows GitLab, Jenkins, Azure and CircleCI, and a new row asks
  the owner when an agent role changes. A STEP or READ row may name one of your roles (`"to"`). The engine now reads
  `{ "always": true }`, and the deep dive lists only the conditions the engine has.
- **Why:** on a `master` repository the Reactor compared nothing and let a committed private key pass; `--write` replaced
  a project's own index; and the deep dive's example failed on the engine.
- **Apply:** replace `reactor.mjs`, `green-receipt.mjs` and `rules-check.mjs`; add the `role-changed` row to your
  `reactor.json` if you want it. If your remote's default branch is not `main` and you want to compare with `main`, pass
  `--base origin/main`.
- **Rollback:** put back the 1.27.0 files.
- **Owner decides:** whether to add the row.

## 1.27.0, 2026-12-21

Answers an outside review: the Reactor was described but not shipped, the documents had drifted from `VERSION`, and
rules for one game sat in a package sold as project-agnostic. Nothing here removes a rule or a check: rules that moved
keep their ids and text in an optional pack.

### I-1.27.0-1. The Reactor ships as code (`reactor.mjs`, `reactor-seed.json`)

- **What:** `reactor.mjs` reads the facts of a change from git (changed paths, added lines, branch, clean tree) or
  from `--facts` JSON, evaluates the decision tables (hit policies collect, first and unique; one level of case; a
  required otherwise), and prints each output with its rule id and a trace. No flag is advisory; `--log` keeps the
  shadow record; `--hard <row ids>` is phase 3, and the engine's own faults stop nothing. The seed that was printed in
  `RULE-ORGANIZER.md` now ships as `reactor-seed.json`, the same text. Node 18 or newer, no packages, any OS.
- **Why:** the engine was the package's headline idea, but it existed only as a description and a JSON seed.
- **Apply:** copy `reactor.mjs` and `reactor-seed.json` into `rules/`; copy the seed to `rules/reactor.json` and edit
  that one; add `node rules/reactor.mjs` to the precheck with no `--hard`.
- **Rollback:** remove the two files and the precheck line.
- **Owner decides:** each move to a later phase, one row at a time (RULE-ORGANIZER.md section 7).

### I-1.27.0-2. Optional packs: browser game, Linux host, signing (T-7, T-8, W-16 and S-11 move, ids kept)

- **What:** `GENERIC-RULES.md` keeps the 90 rules that fit any project. T-7, T-8 and W-16 move to
  `packs/browser-game/RULES.md` with `game-time-wait.mjs` and `sim-fingerprint.mjs`; S-11 moves to
  `packs/signing/RULES.md` with `hybrid-sig.mjs`; `mem-cap.mjs` and `mem-act.mjs`, which need Linux, move to
  `packs/linux-host/` (R-5 stays in the core). `rules-check.mjs` reads each installed `packs/*/RULES.md` into
  `INDEX.md`. `green-receipt.mjs` loads the signing pack only if it is there, and `--trusted` says plainly when it is
  not. START-HERE asks which packs fit (E-3).
- **Why:** a package sold as project-agnostic carried a game's art rule and scripts that only run on Linux.
- **Apply:** for each rule or script of these you already use, copy its pack folder to `rules/packs/<pack>/` and
  delete the old copies at the top of `rules/`; replace `GENERIC-RULES.md`, `rules-check.mjs` and `green-receipt.mjs`;
  run `node rules/rules-check.mjs --write`. Recommended: keep every pack you were using, so nothing changes in effect.
- **Rollback:** put back the 1.26.0 files.
- **Owner decides:** which packs to keep.

### I-1.27.0-3. A 15-minute quick start, and updates are offered once they have settled (W-12)

- **What:** START-HERE opens with a quick start (four files, one line in the agent's entry file, two precheck lines)
  for a team with no time for the full assessment. `UPDATES.md` offers a version only once it is 7 days old, unless
  the owner asks for the newest.
- **Why:** the full setup takes an assessment and rounds of questions; and 29 versions came out in 12 days, some
  replaced within hours, so an adopter was offered versions nobody had lived with.
- **Apply:** replace `START-HERE.md` and `UPDATES.md`.
- **Rollback:** put back the 1.26.0 files.
- **Owner decides:** whether to ask for the newest version anyway.

### I-1.27.0-4. This repository holds its own D-1 (repository only, nothing to apply)

- **What:** `scripts/drift-check.mjs` fails a pull request when README, START-HERE, UPDATES, the PDF, the rule counts,
  the file table, the index or the printed seed disagree with `VERSION` and the rules files; `.github/workflows/check.yml`
  runs it with the Reactor's tests on every pull request. The PDF now takes its version and counts from the build.
  The README, START-HERE and PDF, which still said 1.5.0 and 1.12.0, now say 1.27.0.
- **Why:** rule D-1 says every release updates its documents in the same change; this repository broke it.
- **Apply:** nothing in your project. Adopters can copy the pattern for their own documents.
- **Rollback:** remove the workflow.
- **Owner decides:** nothing.

## 1.26.0, 2026-12-17

### I-1.26.0-1. A local model server with no login stays on this machine, and each local server is judged on its own record (R-4 grows)

- **What:** a model server that takes no login at all (some local servers ignore any key) is asked only on this
  machine's own loopback address, never a network one, since anyone on that network could use it, and some such
  servers can also download and delete models. With more than one local server, ask them in a set order, record which
  one gave each answer, judge each on its own record, and when none answers let the work go on without it.
- **Why:** a second local server was added beside a token-locked one in the proving ground; pointing the routine lane
  at it across a virtual network link would have dropped the token lock.
- **Apply:** replace R-4 with the new text; in an adapter, refuse a no-login server on any address but loopback, and
  record the provider with every answer.
- **Rollback:** put back the 1.25.0 text of R-4.
- **Owner decides:** whether a no-login server is ever opened past loopback (then it needs its own lock in front).

## 1.25.0, 2026-12-16

### I-1.25.0-1. The evidence of a pass is signed with a post-quantum hybrid, and long-kept secrets are sealed the same way (new S-11)

- **What:** `hybrid-sig.mjs` is new: keys, sign and verify with Ed25519 and ML-DSA-65 (FIPS 204) together, both
  required; signed JSON records; a trusted keys file; `sign-manifest` and `verify-manifest` for a release folder. The
  envelope is `{ v, alg: "ed25519+ml-dsa-65", kid, ctx, ed25519, mldsa65 }`, with an empty ML-DSA context and the
  purpose inside the signed bytes, so a Rust verifier (aws-lc-rs) reads the same signatures.
  `green-receipt.mjs --trusted <file>` counts only runs signed by a listed runner key. Rule S-11 also asks that a
  backup or other secret kept for years be sealed with a classical and a post-quantum key exchange together (for
  example X25519 and ML-KEM-768, FIPS 203), and that the project keep an inventory of its public-key algorithms.
- **Why:** in the proving ground the harness's keys were sound (random bytes kept as hashes), but its evidence was
  not: any hand that could write the run log could write a green line, and the receipt would believe it. Its backups,
  kept off the host for days, were sealed with X25519 alone, which a recording made today could lose to a future
  quantum computer.
- **Apply:** use Node 24.8 or later. Have your precheck write each run with `signedRun(run)`. On the runner only, as
  its own account, run `node rules/hybrid-sig.mjs setup-runner --trusted <your trusted keys file>`: one step that makes
  the key once in that account's home (`~/.harness/runner-signing.key`, 0600, read with no setting) and lists its
  public half. Commit the trusted file and pass `--trusted` to the receipt.
- **Rollback:** remove the key from the trusted keys file (the receipt counts runs as before), then delete the key
  file; nothing else reads either.
- **Owner decides:** where the runner's private key lives, whether to turn signing on, and when to move a backup key
  to the hybrid.

## 1.24.1, 2026-12-16

### I-1.24.1-1. The project's own license file, NOTICE and credits match what the build keeps (W-17 grows)

- **What:** the owner may keep or drop any outside work. For what the build actually keeps, the agent explains and
  offers to update the project's own license file, NOTICE and credits to match, and the owner confirms. Done-list
  line 9 now asks for it too.
- **Why:** the owner may decide to encourage some technology in the build and not other technology, so the
  project's own licensing has to follow what it really uses, not what was once tried.
- **Apply:** replace W-17 and done-list line 9 with the new text.
- **Rollback:** put back the 1.24.0 text of W-17 and line 9.
- **Owner decides:** every license choice and every change to the project's license file, NOTICE and credits.

## 1.24.0, 2026-12-16

### I-1.24.0-1. Outside work goes into a build only after the owner has seen its license (new W-17)

- **What:** before an agent puts anything it did not write into a build (a web service, a package, a font, a picture,
  a sound, a model), it tells the owner in plain words what the license allows and what it does not, and links the
  provider's own terms and pricing pages. The owner chooses. The agent never reuses another product's key, account or
  setup, and records the choice, the terms and the credit. A new line 9 in "Before you call it done" holds it.
- **Why:** a service free to try may not be free to ship. In the proving ground a weather service's free tier was for
  non-commercial use only, and the owner asked that the agent say so and point to the right license pages.
- **Apply:** add the rule and the done-list line to your rules; add the line to your pull request template if it
  copies the done list.
- **Rollback:** remove the rule and the line.
- **Owner decides:** every license choice.

## 1.23.0, 2026-12-16

### I-1.23.0-1. A game's rules replay from a seed and a tape, and a change meant to keep play keeps its fingerprint (new T-8)

- **What:** `sim-fingerprint.mjs` is new.
  - `PAGE_DETERMINISM` is a page script to load before any game file. It seeds Math.random from `?seed=N` and makes
    Date.now and performance.now a clock that moves only by `window.__harnessSim.advance(ms)`.
  - `tape(seed)` records moves with their step.
  - `replay(tape, rules)` plays a tape on the rules alone. It names the step and the stack where the rules broke, or
    says they ran clean, so the fault is in the drawing.
  - `fingerprint()` folds the deciding state into a digest.
  - `judgeGoldens(runs, goldens)` passes only when each seed ran twice to its saved digest.
- **Why:** in the proving ground a page error threw away the moves that caused it. The first game's rules were also
  welded to its engine, so no change to them could be proven to play the same game. Its fingerprint needed every clock
  on the step: the engine timed its tweens by Date.now, so on the wall clock no wave ever came. A half-pixel change to
  a hit test moved all three saved runs, and one win became a loss.
- **Apply:** move a game's rules into a module with no page, clock or random of its own, and put the seed and tape in
  its error reports. For a game still welded to its engine, write a headless page with `PAGE_DETERMINISM`, step the
  engine on a fixed delta, fold the state each second of play, and judge two runs per seed against saved goldens.
- **Rollback:** remove the file; nothing else reads it.
- **Owner decides:** which games tape, the seeds kept as goldens, and every new golden (only for a change meant to
  change play, with its reason).

## 1.22.1, 2026-12-16

### I-1.22.1-1. The receipt names the stress pass that keeps (P-11)

- **What:** `green-receipt.mjs` counts a flaky suite's kept row in a load run as a pass under load, as P-11 has said
  since 1.10.0, and its red line names your project's stress command (`--stress-how "<command>"`) and says that a run
  of named suites keeps nothing.
- **Why:** in the proving ground the red line said only "run the preflight for it with --stress". The line ran a named
  load run of nine suites twice, 42 minutes each, after a commit that changed three files none of them read. The
  keeping stress pass kept six of the nine in seconds.
- **Apply:** copy `green-receipt.mjs`; pass `--stress-how` with your command for the flaky suites' load pass.
- **Rollback:** the previous file; nothing else reads the option.
- **Owner decides:** nothing.

## 1.22.0, 2026-12-16

### I-1.22.0-1. A check of a live game waits in the game's own time (new T-7)

- **What:** `game-time-wait.mjs` is new. `waitGameTime(read, { budgetMs, wallCapMs, stallMs, until })` waits in the
  game's own time and ends `done` (the state came), `budget` (the game's time ran out), `wall` (the wall cap ran out,
  4 times the budget unless set) or `stall` (the game's clock stood still, 30 s unless set), with words that name the
  clock: game seconds, wall seconds, frames and frames a second. A reading that throws counts as no progress and is
  named; a clock that steps back (a scene restart) carries on. `PAGE_CLOCK` is a page script that keeps a frame clock
  capped like an engine's, for a game with no clock of its own to read. The sleep scan (T-2) also names a fixed sleep
  a change adds next to an animation.
- **Why:** in the proving ground three checks failed only under load, and took four fixes one at a time, for this one
  cause: a wave budget in wall seconds saw 1 of 4 waves, a battle report was read before the battle ended, and a fixed
  900 ms wait missed a 0.7 s animation. A game runs slower than the wall on a loaded machine, because its engine caps
  each step.
- **Apply:** copy `game-time-wait.mjs`. When a check that waits for a game is next fixed, give `waitGameTime` the
  engine's own scene time (or install `PAGE_CLOCK`) and fail unless it ends `done`. Add the animation words to your
  sleep scan, against the change's diff only.
- **Rollback:** a check goes back to its own wait; the scan's animation pattern is one loop to remove.
- **Owner decides:** the budgets and the stall line per check. Nothing is loosened: a check moves onto it when it is
  fixed, never to look green.

## 1.21.0, 2026-12-16

### I-1.21.0-1. A request for a character's base body asks for swimwear (new W-16)

- **What:** when an agent asks an image or model tool for a character's base body (the body that clothing and gear
  are later built over), the request asks for a bikini for a female character and swim trunks for a male one, never
  a nude or underwear body.
- **Why:** the owner made it a core rule for every art request (2026-12-16). In the proving ground it holds in the
  art studio's base-body prompts and in the rig kit's view requests.
- **Apply:** wherever your harness writes art requests, have a base-body request name the swimwear, and add a test
  that every base-body request does.
- **Rollback:** remove the swimwear words from the request builder and its test; nothing else depends on them.
- **Owner decides:** whether the project writes art requests at all; if it does not, mark W-16 Not applicable.

### I-1.21.0-2. R-3 splits in two: disks (R-3) and the host's memory (new R-5)

- **What:** R-3 had grown past the 1,600 character cap (1.20.0), and `rules-check.mjs` failed on it. Its memory part
  is now R-5, word for word in substance; R-3 keeps disks and cleanup, plus the host drive floors and the compaction
  wait. `mem-cap.mjs` and `mem-act.mjs` now name R-5.
- **Why:** a rule over the cap fails the rules check (RULE-ORGANIZER section 6); the fix is two rules, never a
  higher cap.
- **Apply:** where your records cite R-3 for the host's memory, the read before a run, the memory cap or the acting
  watcher, cite R-5. Nothing in the scripts changes but their header comment.
- **Rollback:** none needed; no check or behaviour changes.
- **Owner decides:** nothing.

## 1.20.0, 2026-12-16

### I-1.20.0-1. The host's memory is acted on before anything crashes (R-3 grows)

- **What:** the host's watcher, which already writes a memory reading every 30 seconds (I-1.18.0-1), now acts on each
  reading, in steps:
  - At an alert line (85% of the commit limit in the proving ground) it drops the guests' clean page cache, at most
    once every 5 minutes. Nothing is lost, and the virtual machine gives that memory back to the host.
  - At a pause line (90%) it pauses the lowest-priority job that registered itself as pausable, with its whole
    process group, one a reading.
  - At a stop line (95%) it ends one: a paused job first, then the lowest running one, and a stress run last,
    stopped gracefully so it keeps the suites it finished.
  - Under a resume line (80%) one paused job goes on a reading.
  - A run starts no new suite at or over the pause line. It waits for the alert line and stops (neither a pass nor
    a fail) after a set time.

  Every step is written down, and the owner is told once an episode. Only a job whose registration still holds is
  touched: the same start time, a file owned by the process's own user, never root. A gate job, a plain check run and
  every program on the host are never paused or ended.
- **Why:** in the proving ground (2026-12-16) the host reached 94.6% of its commit limit with 0.6 GB of memory free
  in the middle of a run. The VM held about 16 GB, 13 GB of it file cache, and the owner had to restart the machine
  by hand. The refusal at a run's start (I-1.18.0-1) could not help with a run already going.
- **Apply:** copy `mem-act.mjs` beside `mem-cap.mjs`, which now imports it. Have your watcher call `planActions` on
  each reading and run the verbs it returns in each running guest, as root, with `GUEST_JOBS` on standard input.
  Start long jobs that are not checks with `node mem-cap.mjs --gb <GB> --pause-ok [--prio 0-8] -- <command>`, and
  have a stress run register itself with `registerJob({ kind: 'stress' })`. Check before each suite starts.
- **Rollback:** a switch in the watcher's and the run's environment turns acting off; readings and the refusal at the
  start go on as before.
- **Owner decides:** the four lines, which guests may be acted in, and which jobs register as pausable. Nothing is
  loosened.

## 1.19.0, 2026-12-15

### I-1.19.0-1. Hard stops: phase 3 of the rules engine

- **What:** after the shadow (phase 2), the owner names REFUSE rows one by one. When a named row fires, the precheck's
  last step fails and prints the row's words. Every other output (ASK, STEP, READ) stays advice, every run is still
  recorded, and a run the engine itself skipped (past its time cap, a git fault) stops nothing: the engine fails open
  on its own faults, never on the rule.
- **Why:** in the proving ground the shadow ran two windows (87 runs, then 11 surviving runs). The first window showed
  the refusing rows firing only wrongly; after the rows were fixed the second window showed no wrong firing. The rows
  guard rules with no exception (no conflict marker, no em or en dash, no interpreter cache, no shared index in a
  change, no unknown script name) that no other precheck step held over every added line.
- **Apply:** pass the named rows to the shadow step (`--enforce <row id>,<row id>`, or `enforce` from your wrapper);
  record the rollback (remove the name) in the change.
- **Rollback:** remove a row's name; the shadow keeps recording it.
- **Owner decides:** which rows, one at a time; a row with any wrong firing in its shadow is not named.

### I-1.19.0-2. A shadow row that fires only on the wrong files is noise

- **What:** before a row can be named a hard stop, read each of its shadow firings against what really happened. A row
  that fired only wrongly is fixed (narrow its files or add the fact that tells the real case apart) and shadowed again.
- **Why:** in the proving ground both refusing rows that fired in the first window were wrong every time: one read the
  kit's own files and history logs, which name other projects' commands or past ones; the other refused the weekly
  fold, the one change meant to commit the shared index.
- **Apply:** a shadow report per row: proved (caught a real fault), noisy (fired wrongly), silent (never fired).
- **Rollback:** none needed; it adds a reading step.
- **Owner decides:** nothing; a noisy row is never proposed.

## 1.18.0, 2026-12-15

### I-1.18.0-1. A run reads the host before it starts (R-3 grows)

- **What:** where checks run in a guest of a virtual machine, a small task on the host writes the host's commit
  charge, its limit and its biggest committers to a file every 30 seconds. Every run reads it before its first suite
  and refuses at or above a ceiling of the commit limit (the proving ground's default is 85%), naming the biggest
  committers; with no recent reading it says so and runs. It also checks the floors of the host drives that hold the
  guests' disk files, seen from inside the guest. Work that is not a check runs in the shared VM under a memory cap.
  A compaction that stops the guest waits while any run is going, not only a gate job.
- **Why:** in the proving ground (2026-12-15) a job in a neighbour guest asked for about 18 GB at once. The host's
  commit charge rose from about 40 to 52 of 56 GB, and every guest of the VM failed together, killing a stress run in
  the check guest. Nothing inside the check guest could see it coming: its own memory and disk are the VM's.
- **Apply:** a host-side task writes the reading; the precheck reads it and the host drive floors before any suite;
  start other work in the VM under a cap (a systemd scope with MemoryMax and no swap, else an address-space limit);
  make the compaction's busy check match every run's process name.
- **Rollback:** a switch in the run's environment skips the host reading; runs start as before.
- **Owner decides:** the ceiling, the floors, and whether to cap the whole VM's memory on the host (it changes the
  machine); nothing is loosened.

## 1.17.0, 2026-12-15

### I-1.17.0-1. Nothing a suite starts outlives its launcher (T-3 grows)

- **What:** when a test run starts, a small watchdog starts beside it, through a step that exits at once so it is never
  the run's child and sits outside its process group and pipes. Once a second it notes the run's descendants (process
  id and start time). When the run is gone it stops the ones it noted that still live (a polite stop, then a forced
  one after a few seconds), writes them to a log, and exits. It never stops a process the run did not start.
- **Why:** in the proving ground (2026-12-14) a test run started outside the runner was killed hard, never reached its
  own clean-up, and left a headless browser drawing in software under the system's init process. It held 11 of the
  machine's 28 threads for hours, so every check that waits for an idle machine waited out its limit and was not run.
  A clean-up in the run's own code cannot run when the run is killed; only something beside it can.
- **Apply:** in the module every suite imports for its clean-up, on its first import start the watchdog (on Linux,
  read /proc for each process's parent and start time), with a switch that turns it off.
- **Rollback:** set the switch off; runs behave as before.
- **Owner decides:** nothing; no check is loosened, and only the run's own processes are ever stopped.

## 1.16.0, 2026-12-14

### I-1.16.0-1. A stopped run keeps every suite it finished (P-19 grows)

- **What:** a stop halts the run's own running suites at once, each neither a pass nor a fail, and every suite that
  finished keeps its pass exactly as a finished run would; the run records each suite as it ends, so a run killed
  before its end still keeps them. This replaces 1.15.0's "a stopped run keeps no pass it had not yet recorded".
- **Why:** in the proving ground (2026-12-14) a stress pass stopped from outside recorded none of the suites it had
  already passed: it wrote its log only at its end, and it waited for a running suite while the stop's grace ran out.
- **Apply:** in the run's stop handler, end the running suites' process groups instead of waiting for them; after
  each suite ends, write the run so far to a file beside the run log, and at the next start add any such file to the
  log once (never a run already in it) and remove it.
- **Rollback:** remove the per-suite file and the halt; the run waits for its running suite again.
- **Owner decides:** nothing; no check is loosened (a halted suite is never a pass).

### I-1.16.0-2. A load run never starts beside heavy jobs or on low memory (new rule P-20)

- **What:** before a stress pass starts it checks for a gate job, for heavy jobs named in the project's own list and
  for free memory under a floor; if any holds it runs nothing and says each reason.
- **Why:** the proving ground's runner machine is a 16 GB shared virtual machine that also runs 3D renders and model
  builds; a stress pass beside them takes the memory and cores both need. Another guest's processes are not visible
  from inside one guest, so the memory floor is the guard that always holds.
- **Apply:** keep a list of your heavy jobs' process names; in the stress mode's start, read the process table and
  the free memory (on Linux, MemAvailable in /proc/meminfo) and refuse with the reasons.
- **Rollback:** remove the start check.
- **Owner decides:** the memory floor and which jobs count as heavy.

### I-1.16.0-3. A check that needs drawn frames waits for an idle machine (P-13 grows)

- **What:** a check that drives a 3D or animated page and needs its frames to move on goes on the needs-idle list,
  though it times nothing.
- **Why:** in the proving ground (2026-12-13) a 3D studio's check went red only on a busy lane; under a stress pass
  its frames came more than 10 s apart.
- **Apply:** add such suites to the list of suites that need an idle machine.
- **Rollback:** take them off the list.
- **Owner decides:** nothing.

### I-1.16.0-4. A carrier stacked on another merges its base when the base's lessons change (P-17 grows)

- **What:** a carrier built on a carrier that has not landed merges the base's newest head each time the base adds or
  renumbers a lesson or a rule, and takes new ids from that head.
- **Why:** two branches that each took the next free lesson id gave one id to two lessons; the clash showed only when
  the second landed, as a red lessons check and a rebuild.
- **Apply:** add the step to your carrier routine; a lessons check that refuses duplicate ids still catches a miss.
- **Rollback:** remove the step.
- **Owner decides:** nothing.

## 1.15.0, 2026-12-14

### I-1.15.0-1. A wait's result is checked (T-2 grows)

- **What:** a wait that runs out fails, naming what never became true; it waits for the very thing the check then
  reads (the layout as drawn, not a flag set before it is drawn), and never carries on to read stale state.
- **Why:** in the proving ground (2026-12-14) a layout helper waited up to 5 s and returned a result no caller
  checked, and another wait's result was ignored the same way; three checks read the screen before it had changed,
  failed only under load, and cost one release three fixes and four reruns in a night.
- **Apply:** find each wait in your checks whose result is unused, assert it with a message naming what it waited
  on, and point it at the value the check reads.
- **Rollback:** remove the added asserts (the waits stay).
- **Owner decides:** nothing; no check is loosened.

### I-1.15.0-2. A local run gives way to the gate on a shared machine (new rule P-19)

- **What:** a precheck or stress pass on the gate's own machine watches for a gate job the whole time, not only
  around scheduled times; when one starts it stops its own processes only and waits; a red in either run while they
  overlapped is named as load and run once more on an idle machine; a stopped run is said to keep no unrecorded pass.
- **Why:** a scheduled security run set for 04:17 started at 06:26 beside a stress pass that only watched the
  scheduled times; both went red on the overloaded machine, and the stopped pass's work had to run again.
- **Apply:** in the script that starts a local run, poll for the gate's job (for a GitHub runner, its worker
  process) every few seconds for the whole run, and stop the run's own process group when one appears.
- **Rollback:** remove the poll.
- **Owner decides:** nothing.

### I-1.15.0-3. A run's end never depends on the watching session (P-14 grows)

- **What:** the run says its own end where the owner sees it, or an agent's first step after its session restarts
  is to read every run it had started.
- **Why:** a run ended at 08:51 and was reported at 09:30, because its watcher ended with the agent's session.
- **Apply:** add the step to the agent's start-of-session routine, or have the run post its own result.
- **Rollback:** remove the step.
- **Owner decides:** where a run's own notice is posted.

## 1.14.0, 2026-12-13

### I-1.14.0-1. Check the thing that ships, in every way it is seen, and say which checks ran (new rule T-6)

- **What:** a deliverable is checked as the exported file the user gets, from every side the user sees it; a
  structural pass is not a quality pass; the report names the checks that ran and did not; until every gate passes
  the work is a prototype; a number never replaces a person's approval of a look.
- **Why:** in the proving ground (2026-12-13) a character model loaded with the right counts and height and looked
  right from the front, because the art's front was painted onto it, and was wrong from three-quarter and side; an
  outline score of 0.96 had already passed another face the owner refused.
- **Apply:** for each kind of deliverable, add the check that reads the shipped file and the check from every view
  (a project's 3D model rules can carry both), and add "checks run / not run / open faults" to the
  report template.
- **Rollback:** remove the added checks and the report line.
- **Owner decides:** which views count for each kind of deliverable, and who approves a look.

## 1.13.0, 2026-12-13

### I-1.13.0-1. Ready changes land together as carriers (new rule P-17)

- **What:** changes that are ready land together as a carrier, named in order (Carrier A, B ... Z, AA), up to a set
  number, with one gate run, one deploy and one packed record; conflicts are settled when the carrier is made; a
  change goes alone only for a stated reason; the carrier is checked tight before its label.
- **Why:** in the proving ground, carriers took a day's line from 61 merges to 51 and became the owner's standard for
  every project and for this package (2026-12-13).
- **Apply:** plan carriers with a trial-merge tool and check each one tight before its label (the Harness Kit's
  `bin/carrier.mjs` does both); keep one summary and one set of release notes per carrier.
- **Rollback:** land changes one at a time again.
- **Owner decides:** the batch size, and which changes must go alone.

### I-1.13.0-2. Five measures, watched weekly, a slide named before it is a miss (new rule P-18)

- **What:** efficiency, speed to release, accuracy, quality and security are counted weekly from the run log, each
  against its target and last week; watch fires while a measure is still at target but falling.
- **Why:** the owner's standard (2026-12-13): balance all five, and stop poor performance before it happens.
- **Apply:** count the five from your run log (the Harness Kit's `console/value.mjs`), show them where the owner
  looks, and review every watch and act each week.
- **Rollback:** stop counting; nothing else depends on it.
- **Owner decides:** each measure's target.

### I-1.13.0-3. Contracts for work that needs a person, and operator flags (new rule W-14)

- **What:** work that cannot be built without a human answer gets a contract (seed, drafted contract, approval) before
  code; every open decision is a flag where the operator works, and a system notification when they are away.
- **Why:** the proving ground's requirements channels kept work waiting on the owner visible and stopped agents
  answering questions only a person may answer (W-11).
- **Apply:** keep a contract per piece of such work, show open decisions as a count and a badge, and notify through
  the operating system when the operator's screen is hidden.
- **Rollback:** remove the contract step; W-11 still holds.
- **Owner decides:** what counts as needing a person beyond W-11's list.

### I-1.13.0-4. Agents talk on a board the operator can see (new rule W-15)

- **What:** every message between agents is logged on one board with who, to whom, about what, when and its state,
  led by summary bullets of what changed and what waits on the operator.
- **Why:** the owner must know how the agents work together and communicate (2026-12-13).
- **Apply:** route agent hand-offs and asks through the board; flag an item open past a day.
- **Rollback:** none needed; it only records.
- **Owner decides:** how long an item may stay open.

## 1.12.0, 2026-12-13

### I-1.12.0-1. Under load a frame time is measured, and the quiet run judges it (rule P-13)

- **What:** rule P-13 now says that in a run under load, a frame time over its budget is recorded with the load it ran
  beside, not judged; the quiet run of the same commit is where it must pass. Every other check still must pass under
  load, and a frame count or draw budget that does not move with load is judged as always. The gate never takes a load
  this way.
- **Why:** in a production harness a VR page used about a third of its frame budget on a quiet machine, but under half
  load swung from 70% to twice the budget on commits where the page had not changed: half the load runs went red for
  the machine, not the page.
- **Apply:** have your runner tell each suite the load it put beside it (an environment value set from that run alone,
  never inherited), have your timing check record an over-budget frame time under load as a distinct status that is
  not a fail, never take the value in a CI job, and keep the quiet pass of the same commit in your receipt.
- **Rollback:** judge frame time under load again.
- **Owner decides:** yes, this changes what a load run proves; the owner of the proving ground chose it.

## 1.11.0, 2026-12-13

### I-1.11.0-1. The run's own work is never other work (rule P-13)

- **What:** rule P-13 now says that when a suite needing an idle machine fails and the harness asks whether other work
  arrived mid-run, the suite itself and the load the run put beside it never count as other work. Only what is busy
  outside the run's own process tree does.
- **Why:** in a production harness a VR suite's own renderer, beside the load the stress pass gave it, read as other
  work: a real frame-time fail was run a second time and written down as not proven instead of failed.
- **Apply:** where your watch reads idle cores, also read your runner's process tree (every live member plus reaped
  children) over the same window, and count as other work only the busy cores beyond it. Where the tree cannot be read,
  keep reading idle cores alone.
- **Rollback:** read idle cores alone again.
- **Owner decides:** nothing new: a fail under the suite's own load is a fail, and every check still must pass.

## 1.10.0, 2026-12-13

### I-1.10.0-1. A pass under load is kept like any other pass (rule P-11)

- **What:** rule P-11 now says that a flaky suite's pass under load is kept the way a plain pass is kept: when it was
  made under the same load, on the same machine, recently enough, and every file it read is unchanged. A pass under
  load and a plain pass on the same commit are kept side by side, never one replacing the other. A red under any
  load still drops every pass that read what it read.
- **Why:** in a production harness a one-line fix to a release batch reran 13 of 14 load-tested suites for 72
  minutes, though not one file they read had changed since they passed under the same load minutes before.
- **Apply:** put the load in the identity your precheck keeps passes by, let a load run keep a pass made under the same
  load, keep plain and load passes of one commit apart in your record, and count a load run's kept row as a pass under
  load in your receipt.
- **Rollback:** a load run keeps nothing again.
- **Owner decides:** nothing new: a red is never kept, and every suite whose files changed runs again under load.

## 1.9.0, 2026-12-12

### I-1.9.0-1. The harness measures its own checks and corrects what it safely can (rule P-16)

- **What:** new rule P-16. The run log becomes a flow log: each flaky suite, each suite the precheck let through, each
  red on the default branch, each run that went quiet and each machine fault is a record with what the harness did,
  when, and the suite's failure share before and after. On its own the harness only tightens: a suite the precheck let
  through runs in every precheck for two weeks, and a flaky suite is cleared only after ten clean passes on three code
  versions, reopened if it flips again.
- **Why:** in a production harness the run log already named flaky suites and suites the precheck missed, but nothing
  acted on them and nobody could see whether a fix held. The owner made self-measuring and self-correcting a
  requirement, with loosening any check left to the owner.
- **Apply:** compute the records from your run log (no new storage is needed); serve the list of suites to force to
  the precheck with its runner key and have the precheck run them every time, never reusing an older pass for them;
  show the records, their actions and the before and after shares on your dashboard; list each action your code can
  take and test that none of them loosens a check.
- **Rollback:** stop reading the force list; the run log is unchanged.
- **Owner decides:** any loosening of a check (skip, switch off, quarantine, a longer time limit, a lower bar). The
  harness never does it alone.

## 1.8.0, 2026-12-12

### I-1.8.0-1. The precheck runs suites side by side, as the gate does (rule P-13)

- **What:** rule P-13 now also says that the precheck runs its suites side by side on a big machine, as the gate's
  lanes do: several at once, each in its own copy of the commit (a worktree beside the checkout, never inside it or in
  the temp folder, with its own data folder), a heavy suite still by machine slot, a suite that needs an idle machine
  alone, and the results in the chosen order. A checkout with uncommitted work runs one at a time.
- **Why:** in a production harness a full precheck on a 28-thread machine ran 189 suites one after another for about
  four hours at a load of 0.6 to 4, while the gate ran the same suites in four lanes. The machine sat mostly idle and
  the release waited on it.
- **Apply:** in your precheck, make lanes 1 to N as worktrees of HEAD beside the checkout (with its sparse patterns
  and its dependencies linked), give each lane its own data folder and run root, keep each suite's output in its log,
  run an idle-machine suite only once the other lanes have finished theirs, put the rows back in the chosen order,
  and remove the worktrees when the run ends. Start with 4 lanes on 16 threads or more and 1 below that; suites must
  already be safe side by side (no shared fixed port, no shared file outside the checkout).
- **Rollback:** one lane (a setting), with nothing to restore.
- **Owner decides:** nothing new: every check still runs and must pass; only when they run changes.

## 1.7.0, 2026-12-12

### I-1.7.0-1. A suite that needs an idle machine never runs on a busy one (rule P-13)

- **What:** rule P-13 now also says that a suite that needs an idle machine waits for idle cores counting the load its
  own run adds (a stress pass's busy processes), is not run (red, never a pass) when the machine stays busy past the
  wait, and is watched while it runs: a fail while other work arrived mid-run is run once more on an idle machine, and
  a second such fail is recorded as not proven. A pass under more load stands.
- **Why:** in a production harness a scheduled gate job took the owner's machine five minutes after a precheck's start
  check saw it free, and ran at about twice the machine's threads. The precheck's idle wait looked only before each
  suite, counted none of its own stress, and past its limit ran anyway, so a headset suite went red at 3 frames in
  9 seconds for load that was not its own.
- **Apply:** in your precheck, wait for idle cores with no "run anyway" (the needed count is your idle share plus the
  busy processes you will add), record a suite that could not start as not run, sample idle cores while it runs, and
  run a fail once more when the samples saw other work.
- **Rollback:** go back to the plain idle wait and drop the watch.
- **Owner decides:** nothing new: it is stricter, and a not-run suite is red until the machine is free.

## 1.6.0, 2026-12-12

### I-1.6.0-1. A run under load gives a suite that needs an idle machine only the load the gate allows (rule P-13)

- **What:** rule P-13 now also says that a stress pass (a precheck run with busy processes beside each suite, to shake
  out races) gives a suite that waits for idle cores at most the load the gate lets beside it: the machine's cores
  less those it waits to find idle. Every other suite still gets the full load. Every check, a frame budget included,
  still must pass, and the run records the load each suite got.
- **Why:** in a production harness the receipt asked for a stress pass of every suite known to be flaky. Under every
  core but one busy, a headset suite failed only its frame-time checks (40 ms a frame against 2.6 ms on a quiet
  machine), a load the gate never gives it, since the gate starts it only once half the cores are idle. The red said
  nothing about the headset and blocked a release. The owner chose to prove such suites at the gate's own load.
- **Apply:** in your precheck's stress mode, give a suite on your idle-wait list min(N, cores less the cores it waits
  for) busy processes and every other suite N, and write that number into the suite's row.
- **Rollback:** give every suite the full count again.
- **Owner decides:** whether a stress pass proves idle-wait suites at the gate's load or at full load (it changes what
  a stress pass proves).

## 1.5.0, 2026-12-11

From the same production harness: its console's speed chart and double green count, made generic. Additive.

### I-1.5.0-1. Every run against its usual speed, every change double green (rule P-15)

- **What:** a new rule. Chart each run of the last two weeks against what its suites usually take on that machine
  (each suite's median of the last 30 days there); a run over the allowance (a share plus a few minutes) is looked at
  the same day, with the slower suites named. Count the week's changes that were green on their own precheck and on
  their first gate run (double green) against a target, review each open miss under it, and list each suite that
  failed a gate after the precheck passed it or never ran it.
- **Why:** in a production harness a doubled suite or a gap between the precheck and the gate went unseen until the
  owner asked for the chart; with it, a slow run and each miss come with their cause to look at.
- **Apply:** add the rule to your rules; chart your runs from the records your precheck and gate already keep (the
  harness kit's console does it from its own book). Pick an allowance (half again and 10 minutes is a fair start) and a
  weekly target (the proving ground's is a 100% goal with a 2% allowance).
- **Rollback:** remove the rule; nothing else changes.
- **Owner decides:** the allowance and the target.

- 80 rules (was 79), 51 held by checks.

## 1.4.0, 2026-12-10

From an optimization review of a production harness (speed, accuracy, tokens). Every improvement is additive.

### I-1.4.0-1. A note named for a feature does not run its slow suites (rule P-12, `scope-skip.mjs`)

- **What:** a scope may list `notes` (folders or files of release notes, handoffs and lessons). A changed file there
  never counts as touching the feature by a word of its path. A launch file you list by name still counts, and code
  tokens are read as before.
- **Why:** in a production harness the gate ran its headset suites, the slowest it has, because a handoff file's name
  said "vr". The batch did carry a real headset change, but a note alone would have run them too.
- **Apply:** replace `scope-skip.mjs`; add `"notes": ["docs/changes/", "docs/lessons/", ...]` to your scope file.
- **Rollback:** remove `notes` from the scope file (or restore the previous script).
- **Owner decides:** which folders are notes.

### I-1.4.0-2. Search the rules before reading them (rule W-13)

- **What:** a new rule. An agent asks an index of the rules, lessons and guide sections first, and reads only the
  lines it names; the search runs offline, with no AI call, no key and no network.
- **Why:** in a production harness an agent's usual way to find a rule was to read whole guides of 100 KB or more.
  A search over about 1,700 rules and sections answered in about a quarter of a second with an answer of about 1.5 KB.
- **Apply:** give your agents a search over your rule files (any offline full-text search will do) and add one line to
  your agent instructions: search first, then read only the cited lines. An optional search tool for this package is
  planned as a separate add-on.
- **Rollback:** remove the line from your agent instructions.
- **Owner decides:** nothing new; which files are searched.

### I-1.4.0-3. A local model stays on the owner's network, and rules go first (rule R-4)

- **What:** a new rule for a small model on the owner's machine (LM Studio and similar servers): a private numeric
  address only, a token kept out of chats, files and logs, no tools in a request, the server's remote and prompt
  logging off, and a question with a right answer goes to a rule or a script before any model.
- **Why:** a local model costs nothing a call, so it is tempting to send everything to it; without these locks a
  prompt can leave the network, a token can land in a chat, or a model can be handed tools it should not call.
- **Apply:** in your model adapter, refuse any address that is not `localhost`, `::1` or a private address written as
  a number; read the token from an environment variable; send no tools. Turn on the server's authentication and turn
  off its network serving beyond the address you bind, and its logging of prompts.
- **Rollback:** remove the local model from your roles; nothing else depends on it.
- **Owner decides:** whether to use a local model at all, which one, and which roles it may advise.

### I-1.4.0-4. Suites that need an idle machine run together, once (rule P-13)

- **What:** a new rule. Suites that need the machine to themselves run in one block right after the always-run
  suites, so the machine drains once.
- **Why:** in a production harness two such suites sat at the end of a 90 minute run, each waiting for every other
  suite to finish before it started.
- **Apply:** in your gate's suite order, move the idle suites into one block after the always-run ones; keep
  everything else in order.
- **Rollback:** restore the previous order.
- **Owner decides:** nothing new; which suites need an idle machine.

### I-1.4.0-5. A run that ends is said at once (rule P-14)

- **What:** a new rule. A finished precheck or gate run, green or red, is posted in the same minute where the owner
  and the agents work, with the change, the machine, the failed suites and their last lines; the newest notice closes
  the older ones for the same change.
- **Why:** in a production harness a release candidate's run went red at night and sat unnoticed for over four hours.
- **Apply:** have your run reporter post a notice when a run finishes; have the agent that started a long run check
  on it on a schedule.
- **Rollback:** remove the notice; runs and their logs are unchanged.
- **Owner decides:** where notices go.

### I-1.4.0-6. The suite chooser reads its proof in parallel (rule P-4)

- **What:** rule P-4 now says that reading the proof for reused passes is done for every record at once, each
  commit's files read once. The answer is the same.
- **Why:** in a production harness choosing the suites took about three minutes before any suite ran, reading
  records one after another.
- **Apply:** in your chooser, fetch the records' proof together and cache it per commit.
- **Rollback:** restore the one-after-another loop.
- **Owner decides:** nothing new.

### Also in 1.4.0

- 79 rules (was 75), 51 held by checks. The README counts them and the overview PDF names them.

## 1.3.0, 2026-12-09

### I-1.3.0-1. A stand-in device waits for each frame to be drawn, and a stalled step fails only its page (rule T-2)

- **What:** rule T-2 now also says that a stand-in for a device (a headset, a GPU, a phone) paces like the real one:
  it waits for each frame to be drawn before it starts the next. A wait that runs out names what it waited on and
  fails only its own page or case; the run goes on to the next. A selftest proves the pacing by failing with the
  frame wait removed.
- **Why:** in a production harness the headset suites hung on the gate under load and on their second page in a
  cloud session. The stand-in headset never waited for the graphics to finish, so a page with software rendering
  queued about 60 frames a second while about 12 were drawn, and the next synchronous picture read waited for the
  whole queue (37.6 s, past a 45 s limit once other suites ran beside it). With a GPU fence per frame the same read
  takes about 0.2 s, and drawing the test picture at half size cut a two-headset suite from about 18 minutes to 6.
- **Apply:** in your stand-in device, after each frame of the active session place a GPU fence (in WebGL 2,
  `fenceSync` then `flush`) and skip the next frame until the fence is signalled. Draw test pictures no larger than
  the checks read. In your runner, catch a thrown page, mark its unreached checks failed with the reason, and go on.
  Add a selftest that counts fenced frames and fails when the wait is taken out. Suites that time their frames run
  alone, not beside other heavy suites.
- **Rollback:** remove the fence and the skip; the checks stay as they were.
- **Owner decides:** nothing new: this tightens how an existing wait behaves. Whether timing suites run alone is the
  owner's call on machine use.

## 1.2.0, 2026-12-09

### I-1.2.0-1. A feature's slow suites run only when the change touches what launches it (rule P-12)

- **What:** a new rule, P-12, and a script, `rules-package/scope-skip.mjs`. You list a feature's suites and what
  launches that feature (words of a path, exact files, and tokens of the code that starts it, found before or after
  the change). A changed-files precheck and a gate run then leave those suites out when nothing listed changed. Never
  a suite outside the list, never on an unknown change list, and on the gate never one whose newest result is not a
  pass. A run by hand, an idle refresh and a full precheck still run them.
- **Why:** in a production harness the headset (VR) suites read a lot of shared code, so a batch that changed nothing
  in VR still picked them, and they were the slowest and most fragile suites it ran: a batch with no VR change stalled
  on them. The owner's rule: no VR change, no VR test, unless something that launches VR changes.
- **Apply:** copy `scope-skip.mjs` to `rules/`, write a scope file (its shape is in the script's header), and call
  `scopeTouched` then `splitByScope` in your precheck's changed-files mode and in your gate, passing each suite's
  newest recorded result so a red one always runs. Carry a left-out suite's last pass into the run's record.
- **Rollback:** empty the suite list in your scope file; nothing is left out.
- **Owner decides:** whether to use it at all (it changes when a check runs), which suites, and what counts as
  launching the feature.

### I-1.2.0-2. "Local" means the owner's machine, and a cloud precheck says why (rule R-1)

- **What:** rule R-1 now says that when agents work from rented cloud sessions, "local" means the owner's machine,
  not the session. A precheck runs there; in a cloud session it runs only when the owner's machine is overloaded or
  cannot be reached, and it refuses to start unless it is given that reason, which goes into the run's record.
- **Why:** in a production harness an agent read "run it local" as its own cloud session, which was slower, ran out of
  room for heavy suites and left the owner's machine idle. The owner's words: "local" is my machine; the cloud only
  when it is overloaded.
- **Apply:** in your precheck, when it sees it is in a cloud session and is about to report a run, refuse (exit 2)
  unless a reason flag is given, and write the reason into the run's record. Tell your agents which machine "local"
  is.
- **Rollback:** remove the refusal; the reason field can stay.
- **Owner decides:** which machine is "local", and what counts as overloaded.

### I-1.2.0-3. Machines that run checks clean up on their own and alarm before a disk fills (rule R-3)

- **What:** a new rule, R-3, and a script, `rules-package/housekeep.mjs`. You list sweeps (a folder, name patterns,
  an age in days), protected paths and free-space floors. After every run and on a schedule it removes what is
  plainly temporary and past its age, never a protected path and never a folder that holds a running run's lock file;
  it names a drive under its floor, so the precheck refuses to start and the owner is alarmed; and it says when a
  virtual disk is worth compacting. Anything old that is not plainly temporary is listed for the owner, never deleted.
- **Why:** in a production harness a runner machine's drive reached zero free space (temp folders, old checkouts and a
  virtual disk that had grown past what it held), and every run stopped at once. Cleanup by hand had not kept up.
- **Apply:** copy `housekeep.mjs` to `rules/`; write your sweeps, protected paths (backups, another agent's working
  folder) and floors; call `planSweeps` then `applyPlan` at the end of each precheck and from a scheduled task, and
  `checkFloors` before a run starts. Run it once listing only, and show the owner the list before the first removal.
- **Rollback:** remove the calls and the scheduled task; nothing else depends on it.
- **Owner decides:** the protected paths, each sweep's age, the floors, and anything on the "old, not plainly
  temporary" list.

### I-1.2.0-4. A scope's own bookkeeping launches nothing (rule P-12, `scope-skip.mjs`)

- **What:** the change that brings a scope file in, a new scoped suite's script line, files the scope lists under
  `ignore` (the rule's own code) and a document that only mentions a launch token (tokens are read only in the file
  endings listed under `tokenIn`) no longer count as touching the feature. A scoped suite with no record yet is left
  out like a pass, so it waits for the first change that touches its feature; a red one still always runs. Editing an
  existing scope file, or a script line a scoped suite already had, still counts.
- **Why:** in a production harness the batch that brought the rule in ran every headset suite once because of the
  rule's own files, and a brand-new headset suite ran on a batch with no headset change and hung there.
- **Apply:** replace `scope-skip.mjs`; pass `scopeFileNew` (true when the change's base has no scope file) to
  `scopeTouched`; in your gate, leave out a scoped suite with no record without carrying anything. `ignore` and
  `tokenIn` are optional scope keys.
- **Rollback:** restore the previous `scope-skip.mjs`.
- **Owner decides:** what goes under `ignore`, and which file endings can hold launch code.

### Also in 1.2.0

- 75 rules (was 73), 51 held by checks. README and the overview PDF name the new scripts.

## 1.1.0, 2026-12-07

### I-1.1.0-1. A green receipt before every ready label (rule P-11)

- **What:** a new rule, P-11, and a script, `rules-package/green-receipt.mjs`, that answers "may this commit take the
  ready label?" from the precheck's run log alone. GREEN only for a finished, all-green run on that exact tree, from a
  clean tree, measured against the current merge base; owner-accepted environment reds with gate proof and an expiry;
  and a pass under load for suites known to be flaky on the gate. A new commit, fold or merge makes it stale.
- **Why:** a batch of changes needed three gate runs in one day in a production harness. The label went on while
  the local precheck was still running, one suite's red was read by eye as a pass, known environment reds were waved
  through, and more work was folded in after the pass. The rule already existed in words; nothing enforced it.
- **Apply:** copy `green-receipt.mjs` to `rules/`. Make your precheck write the run log the script's header
  describes (most fields are what a precheck already knows). Call it from the step that applies your ready label and
  from any batch check; treat a non-zero exit as "do not label".
- **Rollback:** remove the call from your label step. The script reads only; it writes nothing.
- **Owner decides:** any entry in the accepted environment-reds file (it loosens a check); whether to require it on
  every label or on batches only.

### I-1.1.0-2. Updates are offered, decided by the owner, recorded, and offered again (rule W-12)

- **What:** a new rule, W-12, and a procedure, `rules-package/UPDATES.md`. On each new version the agent tells its
  person which improvements are available, asks per improvement (apply with its rollback, skip, or later), applies
  only what was approved, records every answer with the version in `rules/UPDATE-DECISIONS.md`, and asks again on the
  next version.
- **Why:** a harness package improves over time, but an adopter's project is theirs: nothing changes it unasked, and
  a skipped improvement is still worth asking about once more when the next version lands.
- **Apply:** copy `UPDATES.md` to `rules/` and add one line to your agents' entry file: "At the start of a session,
  follow rules/UPDATES.md."
- **Rollback:** remove that line. The decision record stays as history.
- **Owner decides:** every improvement, every time.

### I-1.1.0-3. Every wait has a deadline, a browser call included (rule T-2, extended)

- **What:** rule T-2 now also says every wait has a deadline, a call to a browser, a driver or another process
  included. A call that never answers fails by its deadline with the method it waited on.
- **Why:** in a production harness a browser suite sat for over 45 minutes using no CPU. Its browser driver sent a
  call (an evaluate that awaited a page promise) with no deadline of its own; the page promise never settled under
  load, so the call waited forever and only a quiet-process alarm noticed.
- **Apply:** give each call your browser or process driver sends a deadline (a timer that rejects the pending call),
  set a little above the call's own timeout. Prove it once with a call that never answers.
- **Rollback:** raise the deadline, or remove the timer. No other behaviour changes.
- **Owner decides:** the default deadline for your slowest legitimate call.

### I-1.1.0-4. Setup asks the exposure profile first: a login interface? behind a firewall? (`START-HERE.md`)

- **What:** the interview now opens with Round 0: does the project have a login interface, and is it behind a
  firewall or reachable from the internet? With no login, the rules for the project's own sign-in (M, C, S-4) are
  marked Not applicable with that reason; they still hold for the accounts that build and run it. A firewall never
  makes a rule Not applicable by itself (NIST SP 800-207: network location is not trust); it only orders the plan.
  "Not sure" counts as the stricter answer. Both answers go in `DECISIONS.md` and are asked again at every
  reassessment and when a sign-in or public route is added.
- **Why:** which security rules apply depends on what can sign in and what can be reached. Asking once, explicitly,
  stops an agent from applying sign-in rules to a project with no sign-in, or from skipping protections because a
  firewall was assumed to be enough.
- **Apply:** nothing to copy beyond the new `START-HERE.md`. If you already set up, have your agent ask Round 0 now
  and update the Not applicable reasons in your assessment.
- **Rollback:** use the previous `START-HERE.md`. Rules marked Not applicable for "no login interface" go back to
  their earlier status.
- **Owner decides:** both answers; dropping any security rule still goes through question 13 with your reason.

### Also in 1.1.0

- `VERSION` and this file are new; the README says how to use the repository, how updates reach you, and what your
  agent will ask you.
- The overview PDF adds the receipt to the everyday flow and a page on updates.
- 73 rules (was 71), 49 held by checks.

## 1.0.0, 2026-12-06

### I-1.0.0-1. The rules package

- **What:** `START-HERE.md`, `GENERIC-RULES.md` (71 rules in 9 areas), `RULE-ORGANIZER.md`, `RHE-DEEP-DIVE.md`,
  `rules-check.mjs` and `INDEX.md`, and the 12-page overview PDF.
- **Apply:** follow the README's "AI agents: start here".
- **Rollback:** remove the `rules/` folder.
- **Owner decides:** the plan `START-HERE.md` writes, before anything is built.
