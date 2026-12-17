# Reactive_Harness_Engineering
This is a repository dedicated to improving harness engineering through the use of an addon known as Reactive Harness Engineering (RHE) .  RHE was created by Michael Frenchik. 

**Version 1.5.0** (2026-12-11). What changed in each version: [`RELEASE-NOTES.md`](./RELEASE-NOTES.md).

<!-- proving-ground -->
## About: built and proven on Shadows of the Corn

This package was built using **Shadows of the Corn**, a live browser game, as the foundation for validating the
harness and the process. Every rule here was paid for there first, on its real gate, its real releases and its real
players, before it was written down for anyone else. Go to the game to see the results and try it out for yourself:

[![Play Shadows of the Corn](https://img.shields.io/badge/Play-Shadows%20of%20the%20Corn-2f6b3a?style=for-the-badge)](https://shadowsofthecorn.com/)

**[Play Shadows of the Corn at shadowsofthecorn.com](https://shadowsofthecorn.com/)**
<!-- /proving-ground -->

## AI agents: start here

If a person pointed you (any AI coding agent) at this repository to improve their project's harness, do this, in
order. Their own project is the repository you are working in, not this one.

0. **Already set up?** If their repository already has `rules/` from this package, follow `rules/UPDATES.md` instead:
   offer the person each improvement newer than their `rules/VERSION`, with its rollback, and record their answers.
1. **Tell the person what you are about to do** in one or two lines: analyze their harness for rule structure,
   security and speed, report what you found, ask them questions, and write a plan they approve before anything is
   built.
2. **Get the package.** Ask the person once whether you may add this repository's `rules-package` folder to their
   repository as `rules/`. If yes, copy it there (clone this repository, or download each file from
   `https://raw.githubusercontent.com/GoliathRulz/Reactive_Harness_Engineering/main/rules-package/<file>`). If no, read
   the files from here and write only the three reports that `START-HERE.md` names, in a folder the person chooses.
   The files are `START-HERE.md`, `GENERIC-RULES.md`, `RULE-ORGANIZER.md`, `RHE-DEEP-DIVE.md`, `rules-check.mjs`,
   `INDEX.md`, `green-receipt.mjs`, `scope-skip.mjs`, `housekeep.mjs`, `mem-cap.mjs`, `mem-act.mjs`, `game-time-wait.mjs`, `sim-fingerprint.mjs`, `hybrid-sig.mjs`, `UPDATES.md` and `VERSION`.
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

**For people:** you can also start it yourself. Copy the `rules-package` folder into your repository as `rules/`,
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

| File | What it does |
|---|---|
| [`rules-package/START-HERE.md`](./rules-package/START-HERE.md) | The input. Your AI analyzes your harness (rules engine, security, optimization), writes an assessment, asks you a series of questions, and writes a plan you approve before anything is built. |
| [`rules-package/GENERIC-RULES.md`](./rules-package/GENERIC-RULES.md) | 81 baseline rules in 9 areas, 38 of them on accounts, two-factor sign-in, passwords, passcodes and secrets, each security rule cited to NIST SP 800-63B-4 or OWASP. |
| [`rules-package/RULE-ORGANIZER.md`](./rules-package/RULE-ORGANIZER.md) | How rules are structured, indexed and kept lean to save tokens without losing quality, speed or security, with the RHE seed and driving statements. |
| [`rules-package/RHE-DEEP-DIVE.md`](./rules-package/RHE-DEEP-DIVE.md) | The RHE enhancement process in depth: the change loop, the learning loop, the phases, requirements channels and the human in the loop. |
| [`rules-package/scope-skip.mjs`](./rules-package/scope-skip.mjs) | Leaves a feature's slow suites out of a run when the change touches nothing that launches that feature, never a suite whose last result is a fail (rule P-12). Node 18 or newer, no packages. |
| [`rules-package/housekeep.mjs`](./rules-package/housekeep.mjs) | Plans and runs the cleanup of a machine that runs checks: plainly temporary leftovers past their age, never a protected path or a folder a run still holds, and a free-space floor that stops new runs (rule R-3). Node 18 or newer, no packages. |
| [`rules-package/mem-cap.mjs`](./rules-package/mem-cap.mjs) | Runs a job that is not a check under a memory cap, so a runaway ask in a shared virtual machine fails alone instead of taking the checks down with it (rule R-5). Node 18 or newer, no packages; Linux with a user systemd or prlimit. |
| [`rules-package/mem-act.mjs`](./rules-package/mem-act.mjs) | Acts on the host's memory while jobs run: drops the guests' cache, pauses then ends a registered job (a stress run last), and resumes it under the line (R-5) |
| [`rules-package/game-time-wait.mjs`](./rules-package/game-time-wait.mjs) | Waits in a live game's own time: a game-time budget, a wall cap, a still game clock is a failure; a page clock capped like an engine's for a game with no clock to read (rule T-7). Node 18 or newer, no packages. |
| [`rules-package/hybrid-sig.mjs`](./rules-package/hybrid-sig.mjs) | Post-quantum hybrid signatures (Ed25519 + ML-DSA-65, both required) for run log lines, receipts and release file lists, with a trusted keys file; `green-receipt.mjs --trusted` counts only signed runs (rule S-11). Node 24.8 or newer, no packages. |
| [`rules-package/sim-fingerprint.mjs`](./rules-package/sim-fingerprint.mjs) | Replays a game's rules from a seed and a tape, and fingerprints play: a seeded random and a step clock for the page, a digest each seed must keep, twice (rule T-8). Node 18 or newer, no packages. |
| [`rules-package/green-receipt.mjs`](./rules-package/green-receipt.mjs) | Says GREEN or RED for a ready label from your precheck's run log: a finished, all-green run on that exact commit (rule P-11). Node 18 or newer, no packages. |
| [`rules-package/UPDATES.md`](./rules-package/UPDATES.md) | How your agent offers each new version to you, records your answers and asks again next time (rule W-12). |
| [`RELEASE-NOTES.md`](./RELEASE-NOTES.md), [`VERSION`](./VERSION) | What changed in each version, improvement by improvement, for people and for agents. |
| [`.github/workflows/release.yml`](./.github/workflows/release.yml) | Publishes each version as a release, tag `vX.Y.Z`, with `SHA256SUMS` (every file at that tag) and, once a signing key is set, `SHA256SUMS.sig`, so tools that install updates can check every file. Run by hand with `sign` set to a tag, it signs a release that went out before the key was set, after checking its `SHA256SUMS` still matches the tag byte for byte. |
| [`rules-package/rules-check.mjs`](./rules-package/rules-check.mjs) | Checks every rule (unique id, holder tag, length cap) and builds the one-line [`INDEX.md`](./rules-package/INDEX.md). Node 18 or newer, no packages. |
| [`docs/RULES-MANAGEMENT-OVERVIEW.pdf`](./docs/RULES-MANAGEMENT-OVERVIEW.pdf) | A 13-page overview: the process, how the rules work, what each file does, the RHE deep dive, the security baseline, the flow the rules leave in your harness, and how updates reach you. |

## Keeping it current

Every release bumps `VERSION` (at the top and in `rules-package/`), adds its entry to `RELEASE-NOTES.md` with an id per
improvement, and rebuilds the PDF, so adopters' agents can offer it improvement by improvement (`rules-package/UPDATES.md`).
When the new `VERSION` reaches `main`, the release workflow tags it `vX.Y.Z` and publishes `SHA256SUMS` (and its
signature, once the signing key is set) on the release. Tools that install updates take only those tags, check every
file against `SHA256SUMS`, and never offer an older version.

Keep the index current with `node rules/rules-check.mjs --write` (or `--check` in your precheck). To rebuild the PDF: `python3 -I docs/src/build.py`, then print `docs/src/overview.html` to PDF (Letter, backgrounds on)
in a Chromium-based browser.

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
