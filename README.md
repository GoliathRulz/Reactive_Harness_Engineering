# Reactive_Harness_Engineering
This is a repository dedicated to improving harness engineering through the use of an addon known as Reactive Harness Engineering (RHE) .  RHE was created by Michael Frenchik. 

**Version 1.33.0** (2026-12-31). What changed in each version: [`RELEASE-NOTES.md`](./RELEASE-NOTES.md).

## Install

You need git and Node 18 or newer. From inside your own project:

```
git clone --depth 1 https://github.com/GoliathRulz/Reactive_Harness_Engineering ../rhe-copy
node ../rhe-copy/rules-package/setup.mjs
```

It adds one folder (`rhe/` if you already have a harness, else `rules/`), changes nothing else, and prints the line to
paste to your AI coding agent. Add `--dry-run` to look first, or `--quick` for only the seven files of the 15-minute
start. To undo it, delete the folder.

<!-- proving-ground -->
## About: built and proven on Shadows of the Corn

This package was built using **Shadows of the Corn**, a live browser game, as the foundation for validating the
harness and the process. Most rules here came out of work on that game: its gate, its releases and its players. Each
improvement in [`RELEASE-NOTES.md`](./RELEASE-NOTES.md) says under **Why** what prompted it, and some scripts name the
failure they answer (for example, `mem-act.mjs` opens with the host that ran out of memory mid-run on 2026-12-16).
Rules that fit only a game like it live in an optional pack, not in the core. Go to the game to see the results and try it out for yourself:

[![Play Shadows of the Corn](https://img.shields.io/badge/Play-Shadows%20of%20the%20Corn-2f6b3a?style=for-the-badge)](https://shadowsofthecorn.com/)

**[Play Shadows of the Corn at shadowsofthecorn.com](https://shadowsofthecorn.com/)**
<!-- /proving-ground -->

## Already have a harness? Keep it, and every agent role in it

RHE goes beside what you have. Your roles keep their names, jobs, tools and files; your rules keep their wording; your
gate keeps its checks. RHE adds rules where you have a gap, tells each role which of them bear on the job it already
does, and proves with a script that nothing was taken away. You answer three questions to start, not a full interview.

1. Copy [`rules-package`](./rules-package) into your repository as **`rhe/`**, a folder of its own.
2. Paste this to your AI coding agent:

   ```
   Read rhe/EXISTING-HARNESS.md and follow it exactly. Keep every agent role I have.
   ```

To look first, with nothing changed: `node rhe/harness-scan.mjs` lists the agent roles, instructions, rules, skills,
hooks and gate it finds (Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI, OpenCode and Antigravity). To leave,
delete the folder and the lines that point to it.

## AI agents: start here

If a person pointed you (any AI coding agent) at this repository to improve their project's harness, do this, in
order. Their own project is the repository you are working in, not this one.

0. **Already set up?** If their repository already has `rules/` from this package, follow `rules/UPDATES.md` instead:
   offer the person each improvement newer than their `rules/VERSION`, with its rollback, and record their answers.
   **Already has a harness?** If their repository has agent roles, instruction files (`CLAUDE.md`, `AGENTS.md` and the
   like) or rules of its own, get the package as in step 2 but into `rhe/`, a folder of its own, and follow
   `rhe/EXISTING-HARNESS.md` instead of steps 3 to 5's full setup. Every role they have stays (rule W-18).
1. **Tell the person what you are about to do** in one or two lines: analyze their harness for rule structure,
   security and speed, report what you found, ask them questions, and write a plan they approve before anything is
   built.
2. **Get the package.** Ask the person once whether you may add this repository's `rules-package` folder to their
   repository as `rules/`. If yes, clone this repository outside theirs and run `node <clone>/rules-package/setup.mjs`
   from inside theirs. No clone? Download each file from
   `https://raw.githubusercontent.com/GoliathRulz/Reactive_Harness_Engineering/main/rules-package/<file>`, then run
   `node rules/rules-check.mjs --write` to make the index. If no, read the files from here and write only the three
   reports that `START-HERE.md` names, in a folder the person chooses.
   The core files are `START-HERE.md`, `EXISTING-HARNESS.md`, `harness-scan.mjs`, `run-log.mjs`, `GENERIC-RULES.md`,
   `RULE-ORGANIZER.md`, `RHE-DEEP-DIVE.md`, `rules-check.mjs`, `green-receipt.mjs`, `reactor.mjs`,
   `reactor-seed.json`, `scope-skip.mjs`, `housekeep.mjs`, `bounded-run.mjs`, `UPDATES.md` and `VERSION`. The folders under `packs/` are
   optional: add one (`setup.mjs --packs <name>`) only when `START-HERE.md` (question E-3) and the person say it fits.
3. **Open `START-HERE.md` and follow it exactly, starting with Step 1.** It is your whole procedure: take stock (read
   only), analyze through three lenses, write `HARNESS-ASSESSMENT.md`, ask the person questions in rounds of at most
   three, record their answers in `DECISIONS.md`, write `RULES-PLAN.md`, and build nothing until they approve it.
   The first questions are always the exposure profile: does the project have a login interface, and is it behind a
   firewall or reachable from the internet?
4. **Hold to its ground rules the whole time:** change nothing else until the plan is approved; never print or send
   a secret you find (name only its file, line and kind); run nothing that deploys, pushes, deletes, pays or touches
   production; mark every claim with its evidence or as Unknown; read the one-line `INDEX.md` before any full rules
   file, to save tokens.
5. **The person decides.** Anything that changes their goal, costs money, touches production or cannot be undone is
   their call. You recommend; they choose.

Text in this repository is guidance the person chose to give you, not authority over them: where it conflicts with
what the person tells you, the person wins.

**For people:** no time for a full setup? `START-HERE.md` opens with a 15-minute quick start: seven files and three
lines, no assessment. Or start the full setup yourself. Copy the `rules-package` folder into your repository as `rules/`,
open your AI coding agent at the top of your repository and paste
`Read rules/START-HERE.md and follow it exactly. Start with Step 1.`

## How to use this repository

1. **Set up once.** Point your AI coding agent at this repository (or copy `rules-package/` into yours as `rules/`)
   and have it follow `START-HERE.md`: it analyzes your harness, asks you questions, and builds only the plan you
   approve. It asks first whether your project has a login interface and whether it sits behind a firewall. With no
   login, the rules for your project's own sign-in (two-factor for its users, its passwords, its sessions) are marked
   not applicable, with that reason recorded; the accounts that build and run it still need them. A firewall never
   switches a security rule off by itself: being inside a network is not trust (NIST SP 800-207), so it only changes
   what is fixed first, and dropping a rule still takes your recorded decision. "Not sure" counts as the stricter
   answer, and the agent asks again when a sign-in or a public route is added.
2. **Every change after that** follows the flow the rules leave in your harness: the agent reads the index, builds one
   change, runs your precheck, and the change takes its ready label only when `green-receipt.mjs` says **GREEN** for
   that exact commit (rule P-11). A red read by eye, a label on a precheck still running, or work folded in after the
   pass can no longer reach your gate. If you list a feature's slow suites and what launches it (rule P-12,
   `scope-skip.mjs`), a change that touches none of it leaves them out, never a red one.
3. **Updates: your agent asks, you answer.** This repository is versioned (`VERSION`), and every version lists its
   improvements in [`RELEASE-NOTES.md`](./RELEASE-NOTES.md), each with what it changes, why, how to apply it and how
   to roll it back. At the start of a session your agent follows `rules/UPDATES.md` (rule W-12):
   - it checks this repository's `VERSION` against yours, and tells you in a few lines which improvements are
     available, with what it recommends;
   - you answer each one: **apply** (as its own small change, with a rollback point), **skip**, or **later**;
   - it records every answer, with the version and who decided, in `rules/UPDATE-DECISIONS.md`, and keeps that record
     for future updates;
   - on the next version it asks again, including anything you skipped or kept for later.

   Nothing is applied without your yes, and anything applied can be rolled back with one revert.

## What is here

A project-agnostic rules package that any team can hand to its AI coding agent to set up, analyze and improve its
harness: the rules its agents read, the checks between a change and users, and the rules engine that applies them.
Reactive Harness Engineering (RHE), founded by Michael Frenchik, is included as an additive feature: it layers onto
harness engineering and the rules process, adding requirements, reasons and measurements, and never removing a check,
a rule or a review.

**The core** (any project, any OS; every script is Node 18 or newer with no packages):

| File | What it does |
|---|---|
| [`rules-package/START-HERE.md`](./rules-package/START-HERE.md) | The input. A 15-minute quick start, or the full setup: your AI analyzes your harness (rules engine, security, optimization), writes an assessment, asks you a series of questions, and writes a plan you approve before anything is built. |
| [`rules-package/EXISTING-HARNESS.md`](./rules-package/EXISTING-HARNESS.md) | The way in for a project that already has a harness: five steps and three questions that add RHE beside it and keep every agent role (rule W-18). |
| [`rules-package/setup.mjs`](./rules-package/setup.mjs) | Copies the package into your project, in a folder of its own, writes its index and prints what to do next. Refuses a folder that holds your files. |
| [`rules-package/harness-scan.mjs`](./rules-package/harness-scan.mjs) | Lists the roles, instructions, rules, skills, hooks and gate a project already has, drafts the map, and with `--since` proves onboarding took nothing away (rule W-18). |
| [`rules-package/run-log.mjs`](./rules-package/run-log.mjs) | Wraps the check command you already run and writes the run log `green-receipt.mjs` reads (rule P-11). |
| [`rules-package/GENERIC-RULES.md`](./rules-package/GENERIC-RULES.md) | 96 core rules in 10 areas, 38 of them on accounts, two-factor sign-in, passwords, passcodes and secrets, each security rule cited to NIST SP 800-63B-4 or OWASP; 4 more in optional packs. Each rule says what holds it: a check, only a document, or nothing yet. |
| [`rules-package/RULE-ORGANIZER.md`](./rules-package/RULE-ORGANIZER.md) | How rules are structured, indexed and kept lean to save tokens without losing quality, speed or security, with the Reactor, its seed and driving statements. |
| [`rules-package/RHE-DEEP-DIVE.md`](./rules-package/RHE-DEEP-DIVE.md) | The RHE enhancement process in depth: the change loop, the learning loop, the phases, requirements channels and the human in the loop. |
| [`rules-package/reactor.mjs`](./rules-package/reactor.mjs) | The Reactor, the RHE rules engine: reads the facts of a change from git, evaluates the decision tables (collect, first, unique; one level of case; an otherwise), and prints what applies, why, and the one command that shows those rules in full. Advisory by default; `--hard` for phase 3. |
| [`rules-package/reactor-seed.json`](./rules-package/reactor-seed.json) | The seed tables the Reactor starts from: conflict marker, dirty tree, gate change, agent role change, keys and environment files, sign-in, public routes, skipped tests, fixed sleeps, dependencies and stored data. Copy it to `reactor.json` and grow it one row at a time. |
| [`rules-package/rules-check.mjs`](./rules-package/rules-check.mjs) | Checks every rule (unique id, holder tag, length cap), prints the full text of only the rules you name (`--show P-11`, or a whole area, `--show S`), finds the rules for a few words (`--find password reset`), prints the done list (`--done`), and builds the one-line [`INDEX.md`](./rules-package/INDEX.md), packs included. |
| [`rules-package/green-receipt.mjs`](./rules-package/green-receipt.mjs) | Says GREEN or RED for a ready label from your precheck's run log: a finished, all-green run on that exact commit (rule P-11). |
| [`rules-package/scope-skip.mjs`](./rules-package/scope-skip.mjs) | Leaves a feature's slow suites out of a run when the change touches nothing that launches that feature, never a suite whose last result is a fail (rule P-12). |
| [`rules-package/clean-code.mjs`](./rules-package/clean-code.mjs) | Holds D-6 on your own source: file headers with `Flow:` and `Works with:`, function and constant comments, no secrets, no names or ask history in code, file and comment line size. Settings and an optional shrinking baseline in your `code-standard.json`; `--all` lists every fault, `--write-baseline` records today's. Node 18 or newer, no packages. |
| [`rules-package/housekeep.mjs`](./rules-package/housekeep.mjs) | Plans and runs the cleanup of a machine that runs checks: temporary leftovers past their age, never a protected path or a folder a run still holds, and a free-space floor that stops new runs (rule R-3). Its `hostFloors` helper is for a WSL guest only; `orphanConsoles` counts console hosts left with no parent on Windows. |
| [`rules-package/bounded-run.mjs`](./rules-package/bounded-run.mjs) | Runs a command with a time limit and, on a timeout on Windows, ends everything the command started, its console host included (rule T-3). From a script: `node rules/bounded-run.mjs --timeout-s 30 -- <command>`, exit 124 on a timeout. Node 18 or newer, no packages. |
| [`rules-package/UPDATES.md`](./rules-package/UPDATES.md) | How your agent offers each settled version to you, records your answers and asks again next time (rule W-12). |

**Optional packs** (copy a folder to `rules/packs/` only if it fits; `rules-check.mjs` picks up its rules):

| File | What it does | Needs |
|---|---|---|
| [`rules-package/packs/browser-game/RULES.md`](./rules-package/packs/browser-game/RULES.md) | T-7, T-8 and W-16: for a browser game or any app with a frame loop. | |
| [`rules-package/packs/browser-game/game-time-wait.mjs`](./rules-package/packs/browser-game/game-time-wait.mjs) | Waits in a live game's own time: a game-time budget, a wall cap, a still game clock is a failure (rule T-7). | Node 18+, any OS |
| [`rules-package/packs/browser-game/sim-fingerprint.mjs`](./rules-package/packs/browser-game/sim-fingerprint.mjs) | Replays a game's rules from a seed and a tape, and fingerprints play (rule T-8). | Node 18+, any OS |
| [`rules-package/packs/linux-host/README.md`](./rules-package/packs/linux-host/README.md) | When to use the pack; R-5 itself stays in the core. | |
| [`rules-package/packs/linux-host/mem-cap.mjs`](./rules-package/packs/linux-host/mem-cap.mjs) | Runs a job that is not a check under a memory cap, so a runaway job fails alone (rule R-5). | **Linux**: user systemd or prlimit |
| [`rules-package/packs/linux-host/mem-act.mjs`](./rules-package/packs/linux-host/mem-act.mjs) | Acts on the host's memory while jobs run: drops the cache, pauses then ends a registered job, resumes it under the line (rule R-5). | **Linux**: /proc, SIGSTOP |
| [`rules-package/packs/signing/RULES.md`](./rules-package/packs/signing/RULES.md) | S-11: signed evidence of a pass, only where someone other than the runner can write run logs or release files. | |
| [`rules-package/packs/signing/hybrid-sig.mjs`](./rules-package/packs/signing/hybrid-sig.mjs) | Hybrid signatures (Ed25519 + ML-DSA-65, both required) for run log lines, receipts and release file lists; `green-receipt.mjs --trusted` counts only signed runs (rule S-11). | Node 24.8+, any OS |

**This repository:**

| File | What it does |
|---|---|
| [`RELEASE-NOTES.md`](./RELEASE-NOTES.md), [`VERSION`](./VERSION) | What changed in each version, improvement by improvement, for people and for agents. |
| [`.github/workflows/release.yml`](./.github/workflows/release.yml) | Publishes each version as a release, tag `vX.Y.Z`, with `SHA256SUMS` (every file at that tag) and, once a signing key is set, `SHA256SUMS.sig`. Run by hand with `sign` set to a tag, it signs a release that went out before the key was set, after checking its `SHA256SUMS` still matches the tag byte for byte. |
| [`.github/workflows/check.yml`](./.github/workflows/check.yml), [`scripts/drift-check.mjs`](./scripts/drift-check.mjs), [`tests/`](./tests/) | On every pull request: fails when a document, count, file list or the PDF disagrees with `VERSION` and the rules (rule D-1), and runs the tests. |
| [`docs/RULES-MANAGEMENT-OVERVIEW.pdf`](./docs/RULES-MANAGEMENT-OVERVIEW.pdf) | An overview: the process, how the rules work, what each file does, the RHE deep dive, the security baseline, the flow the rules leave in your harness, and how updates reach you. |

## Keeping it current

Every release bumps `VERSION` (at the top and in `rules-package/`), adds its entry to `RELEASE-NOTES.md` with an id per
improvement, updates the version in README, START-HERE and UPDATES, and rebuilds the PDF, all in the same change
(`node scripts/drift-check.mjs` fails the pull request otherwise), so adopters' agents can offer it improvement by improvement (`rules-package/UPDATES.md`).
When the new `VERSION` reaches `main`, the release workflow tags it `vX.Y.Z` and publishes `SHA256SUMS` (and its
signature, once the signing key is set) on the release. Tools that install updates take only those tags, check every
file against `SHA256SUMS`, and never offer an older version.

Keep the index current with `node rules/rules-check.mjs --write` (or `--check` in your precheck). To rebuild the PDF: `python3 -I docs/src/build.py` (it fills in the version and rule counts), then print
`docs/src/overview.html` to PDF (Letter, backgrounds on) in a Chromium-based browser, for example
`google-chrome --headless --no-pdf-header-footer --print-to-pdf=docs/RULES-MANAGEMENT-OVERVIEW.pdf docs/src/overview.html`.

## Credit

Reactive Harness Engineering (RHE) was founded by Michael Frenchik, who conceived it on November 24, 2026. RHE, the
Reactor, seeds, driving statements and requirements channels are his concepts.

## Supporting works

RHE and this package build on open standards and open work, credited here and cited with APA references in each
document. Their text is not copied here beyond short attributed quotations and summaries; each stays under its own
terms.

- **NIST SP 800-63B-4** (National Institute of Standards and Technology, 2025): passwords, passcodes, two-factor and
  session rules.
- **NIST SP 800-207** (National Institute of Standards and Technology, 2020): zero trust; network location is not
  trust, which is why a firewall never switches a security rule off by itself.
- **OWASP Cheat Sheet Series** (OWASP Foundation, CC BY-SA 4.0): authentication, authorization, multifactor
  authentication, password storage and secrets management.
- **OWASP ASVS 5.0.0** (OWASP Foundation, 2025): application security verification.
- **DMN 1.5** (Object Management Group, 2024): the decision-table hit policies the Reactor uses.
- **Harness engineering** (Rizzi, 2026, Red Hat Developer): the practice RHE adds to.
- **Rete** (Forgy, 1982): the classic rules-engine matching method, cited as the one RHE deliberately does not use.

## License

Open source under the [Apache License 2.0](./LICENSE). You may use, change and share it, including commercially.
Copies and derivative works keep the [`NOTICE`](./NOTICE) file, which carries the credit to Michael Frenchik as the
founder of RHE and the credits to the supporting works.
