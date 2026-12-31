# START HERE: analyze this harness, then ask the owner what to fix

Version 1.33.0, 2026-12-31. Project-agnostic.

**Already have agent roles, instructions or rules?** Use [`EXISTING-HARNESS.md`](./EXISTING-HARNESS.md) instead of this
file. It adds RHE beside what you have, keeps every role, and starts with three questions, not sixteen. Not sure? Run
`node rules/harness-scan.mjs`: it says which file to follow.

**No time for the full setup?** Take the **quick start** instead (about 15 minutes, no assessment, no interview):

1. From inside your project, run `node <copy>/rules-package/setup.mjs --quick`, where `<copy>` is a clone of this
   repository. By hand instead: copy `GENERIC-RULES.md`, `rules-check.mjs`, `run-log.mjs`, `green-receipt.mjs`,
   `reactor.mjs`, `reactor-seed.json` and `VERSION` into `rules/`, then run `node rules/rules-check.mjs --write` to make the index.
2. Add one line to the file your agents read first (`CLAUDE.md`, `AGENTS.md` or similar): "Read `rules/INDEX.md`
   before a task; print the rules it touches with `node rules/rules-check.mjs --show <id> <id>`. Before you call it
   done, run `node rules/reactor.mjs` and read any rule it names that you have not read, then
   `node rules/rules-check.mjs --done`. The scripts have `--help`: do not read their code or the setup guides."
3. Add `node rules/rules-check.mjs --check` to your precheck, and run your checks through
   `node rules/run-log.mjs -- <your check command>`. `node rules/green-receipt.mjs` then says GREEN or RED for the
   commit (P-11). Once it has shown GREEN, have your ready label wait for it.

Mark any rule that does not fit your project as Not applicable in your copy, with the reason. Come back to the full
setup below when you have an hour; nothing in the quick start has to be undone for it.

**For the person (full setup):** run `node <copy>/rules-package/setup.mjs` from inside your project; it copies the
package in and prints the line to paste. Or put this folder (`START-HERE.md`, `GENERIC-RULES.md`, `INDEX.md`,
`EXISTING-HARNESS.md`, `harness-scan.mjs`, `RULE-ORGANIZER.md`, `rules-check.mjs`, `run-log.mjs`, `green-receipt.mjs`,
`reactor.mjs`, `reactor-seed.json`, `scope-skip.mjs`, `housekeep.mjs`, `bounded-run.mjs`, `UPDATES.md`, `VERSION`, and `RHE-DEEP-DIVE.md` as reference reading for the rules engine) in your
repository, for example under `rules/`. Add a folder from `packs/` only if it fits your project (the agent asks in
Round 0). Then open your AI coding agent at the top of the repository and paste:

```
Read rules/START-HERE.md and follow it exactly. Start with Step 1.
```

**For the AI agent:** this file is your instructions. You will (1) take stock of this project's harness, (2) analyze
it against `GENERIC-RULES.md` and `RULE-ORGANIZER.md` through three lenses: the rules engine, security, and
optimization (tokens, speed, cost), (3) write a short assessment, (4) ask the owner a series of questions about what
they want to bring up to spec, and (5) turn their answers into a plan they approve before anything is built.

---

## Ground rules for this whole session

1. **Read only until the owner approves the plan.** Change no file except the three you write (`HARNESS-ASSESSMENT.md`,
   `DECISIONS.md`, `RULES-PLAN.md`, all in the folder that holds this file). Run nothing that deploys, pushes,
   installs, deletes, sends a message, calls a paid service or touches production.
2. **Never print a secret.** If you find a key, password, token or private key in a file, a log or history, record
   only its file, line and kind ("a key-shaped value in `config/x.yml`, line 12"), never the value, and put it first in
   the report. Never ask the owner to paste a secret into the chat.
3. **Don't make stuff up (W-1).** Every finding names its evidence: the file and line, or the command and its output.
   Grade it (W-10): *asserted*, *pointed at the line*, *showed it cannot happen*, *ran it*. What you could not check is
   **Unknown**, never a guess.
4. **Spend tokens like money (W-9).** Read the index lines of the rules, not the whole files, until a rule matters.
   List folders before opening files; search instead of reading; read only the part of a file you need; never read a
   file twice. No helper agents or fan-outs unless the owner asks.
5. **A human stays in the loop (W-11).** Questions that change the goal, cost money, touch production or cannot be
   undone are the owner's. You recommend; they decide.

---

## Step 1. Take stock (about 10 minutes of reading, no more)

First run `node rules/harness-scan.mjs` (it only reads). If it finds agent roles, instructions or rules, **stop here and
follow `EXISTING-HARNESS.md`**; come back to these steps only if the owner wants the full assessment, and then every
role and rule they have still stays (W-18).

Find and list, with paths. Write "none found" where there is none.

| What | Where to look (examples) |
|---|---|
| Agent roles | `.claude/agents/`, `.codex/agents/`, `.cursor/agents/`, `.github/agents/`, or described in an instruction file |
| Agent instruction files | `CLAUDE.md`, `AGENTS.md`, `.cursorrules`, `.github/copilot-instructions.md`, `CONTRIBUTING.md` |
| Rules or lessons files | `RULES.md`, `LESSONS*.md`, `docs/` with "rule", "lesson", "standard", "policy" in the name |
| The gate (CI) | `.github/workflows/`, `.gitlab-ci.yml`, `Jenkinsfile`, `azure-pipelines.yml`, `.circleci/` |
| Local checks | `package.json` scripts, `Makefile`, `justfile`, `tox.ini`, pre-commit config, `scripts/`, `tools/` |
| Test suites | test folders, their count, and how they are run |
| Deploy | `Dockerfile`, host config files (`render.yaml`, `fly.toml`, `vercel.json`, `Procfile`, Terraform) |
| Accounts and sign-in | code for sign-in, sessions, roles, password hashing, two-factor, recovery, admin routes |
| Secrets | `.env.example`, `.gitignore` entries for env files, how the app reads keys, a secret manager in use |
| Third-party code | lock files, pinned versions, scripts loaded from a CDN |
| Run records | where CI results, timings and costs are kept, if anywhere |

Also note: the languages and frameworks, the size of the repository (file count), and whether the git tree is clean.

## Step 2. Analyze through three lenses

For each rule in `GENERIC-RULES.md`, give one status: **Met** (also when the project's own rule,
check or role does it another way: cite that, and change nothing), **Partly**, **Missing**, **Not applicable** (say why)
or **Unknown** (say what would settle it). Cite the evidence. Keep each line short.

**Lens A: the rules engine** (sections W, D of the rules, and `RULE-ORGANIZER.md`). Look for:

- Is there one entry file every agent reads, and is it short (the organizer's target: under 150 lines)?
- Do rules have ids, one home each, and one line each in an index? Are any rules copied in several files, and do the
  copies disagree?
- Does each rule say what holds it (a check or only a document)? Roughly what share is held by checks?
- Is there a done-checklist? Is there a habit of writing a rule for each failure and fix?
- How many words must an agent read before a typical task? Estimate from file sizes, and say it is an estimate.

**Lens B: security** (sections A, M, C, S). Look for, and treat as the highest priority:

- Secrets in tracked files or history (`git log -p` only on suspicious paths; never print values).
- Exposure: does anything sign people in (users, staff, admins, API keys), and what can be reached from the
  internet at all? Note what you see; the owner confirms it in Round 0 of Step 4.
- Sign-in: password length and storage (the hash and its settings), throttling, generic error messages, recovery.
- Two-factor: who must use it, every sign-in path covered, TOTP reuse refused, phishing-resistant option offered.
- Sessions: cookie flags, idle and overall timeouts, sign-out that ends the session.
- Access: deny by default, checks on every request, separate credentials for people, agents and runners.
- The gate's own configuration: pinned steps, a read-only token, who may change it.

**Lens C: optimization** (sections P, T, R, B). Look for:

- Does a precheck run on a local machine before paid CI? Does paid CI run on every push or only when ready?
- Are passes reused only with proof that nothing they read changed? Do security suites always run?
- Slow or wasteful patterns: fixed sleeps in tests, suites that never finish, duplicate runs, full reruns after a
  small fix, the live server running checks.
- Does anyone measure minutes, reruns, reds caught early and tokens spent? If not, say "not measured".

## Step 3. Write `HARNESS-ASSESSMENT.md`

Keep it under about 3 pages. Use this shape:

```
# Harness assessment: <date>
## Summary (5 lines): overall state, the three biggest risks, the three quickest wins
## Secrets found (location and kind only), or "none found"
## Scorecard: one table per area (W P T A M C S D R B): rule id | status | evidence | rung
## Lens A: rules engine findings
## Lens B: security findings, most severe first
## Lens C: optimization findings, with any numbers you measured
## Unknowns: what you could not check, and what would settle each
```

Order every list by risk: security first, then anything that can lose data or money, then speed and cost, then
tidiness. Then tell the owner the assessment is ready, give the summary in the chat, and go to Step 4.

## Step 4. Ask the owner what they want

Ask in rounds of **at most 3 questions**, most important first. Each question has numbered options, your
recommendation and why, and the default you will use if they say "your call". Skip a question the assessment already
answers. Write every answer, in the owner's words with the date, into `DECISIONS.md` as you go.

**Round 0: exposure (always asked first, even when the assessment seems to answer it).**

- E-1. Does the project have a login interface: any way a person or a program signs in to it (users, staff, an admin
  panel, API keys or tokens)? (Yes / No / Not sure.)
- E-2. Is it reachable only from behind a firewall or private network (VPN, office network, internal only), or can
  any part of it be reached from the internet (a site, an API, a webhook, an admin page, a VPN portal)? (Behind a
  firewall / Public / Partly / Not sure.)

What the answers change, and what they never change:

- **No login interface:** the rules about the project's own sign-in (two-factor for its users, M; its passwords and
  passcodes, C; its sessions, S-4) are marked **Not applicable to the project**, with "no login interface" and the
  date as the reason. They still apply in full to the accounts that build and run it (the code host, CI, cloud,
  deploy and secret store): M-1 for the owner, admins and anyone who can deploy or read secrets stays. The A and S
  rules about secrets, pipelines, supply chain and tests always apply.
- **Behind a firewall:** this never makes a rule Not applicable on its own. Being inside a network is not trust: NIST
  SP 800-207 (Zero Trust Architecture, section 2.1) secures every connection regardless of network location, because
  insiders, a stolen VPN login or one exposed port reach what the firewall hides. It may change the order of the plan
  (what the internet reaches is fixed first) and the owner may then choose to drop a rule, but only through question
  13, recorded with their reason. Anything reachable from the internet counts as public for S-8.
- **Not sure:** use the stricter answer (a login exists; it is public) until it is settled, and list it under
  Unknowns.
- Record both answers in `DECISIONS.md` as the **exposure profile**, in the owner's words with the date. Ask again at
  every rerun of Steps 1 to 3, and at once when a sign-in or a public route is added; a rule marked Not applicable
  for "no login interface" comes back the day a login does.

- E-3. **Optional packs.** Recommend each pack from what Step 1 found, and ask once: the **browser game** pack
  (`packs/browser-game/`, T-7, T-8, W-16) for a game or other app with a frame loop; the **Linux host** pack
  (`packs/linux-host/`, scripts for R-5) where checks share a Linux machine or WSL guest with other heavy jobs; the
  **signing** pack (`packs/signing/`, S-11) only where someone other than the runner can write run logs or release
  files. Record each answer in `DECISIONS.md`. A pack not installed adds no rule, no script and no question.

**Round 1: goals and limits.**

1. What should this harness push toward most? (Fewer tokens, faster merges, lower CI cost, stronger security, fewer
   bugs reaching users.) Their answer, in their words, becomes the first **driving statement** (organizer, section 6).
2. What is the monthly limit on CI and AI spend, if any?
3. Who decides what: who owns the project, who approves a production change, who is the second reviewer for changes
   to the gate?

**Round 2: security scope.** (Ask only what the assessment and Round 0 left open. With no login interface, ask 4 and
5 for the accounts that build and run the project, and skip 6 unless one of those uses a password you set.)

4. Which accounts must use two-factor? Recommend: owner, admins, anyone who can deploy, read secrets, move money or
   see personal data (M-1), and offered to everyone else.
5. Which second factors? Recommend: an authenticator app (TOTP) now, plus a passkey or security key as the
   phishing-resistant option (M-4); SMS only as a fallback with its risk stated (M-6).
6. Password policy: confirm length over complexity (15 or more alone, 8 or more with two-factor), a blocklist, no
   forced rotation, and the hash (C-1 to C-6). Any rule from their industry or customers that is stricter?
7. Where do secrets live today, and may the plan move them to environment settings or a secret manager (S-1 to S-3)?
8. Any found secret: rotate it now? (Recommend yes; only the owner can rotate it, and the plan lists the exact steps.)

**Round 3: optimization.**

9. Where should checks run: their own machine, a spare server, hosted CI, or a mix (R-1)?
10. May paid CI run only when a change is ready (a label), with the precheck first (P-2, P-3)?
11. Which measurements do they want weekly (P-9)?

**Round 4: adopting the rules.**

12. Adopt all of `GENERIC-RULES.md`, or only some areas first? Recommend: S, A, M, C first (security), then P and T, and B before a release.
13. Any rule they want changed or dropped? (A dropped security rule is recorded with their reason, never silently.)
14. Start the rules engine as advisory only (it tells, a person decides), as the organizer recommends? (Yes is the
    default; switching any step to acting is a later, separate decision.)

When they answer "your call", use your recommendation and record it as a default (W-4).

## Step 5. Write `RULES-PLAN.md` and wait for approval

Turn the assessment and the decisions into an ordered plan of small changes, each one a single pull request:

```
| # | Change | Rules it meets | Risk if skipped | Size (S/M/L) | Needs the owner for |
```

In item 3, the entry file's line is the one the quick start gives.

Order: (1) rotate and remove any exposed secret, (2) security gaps (A, M, C, S), what the internet reaches first, (3) the rules layout (entry file,
rules file, index, `rules-check.mjs` in the precheck), (4) the precheck and the gate (P, T), (5) measurement (P-9),
(6) the rules engine: `reactor-seed.json` copied to `reactor.json` and `node rules/reactor.mjs` added to the
precheck with no `--hard`, so it only advises (organizer, section 7).

Show the owner the plan and ask: **"Approve the plan as written, change it, or approve only the first N items?"**
Build nothing until they answer. After approval, build one item at a time, each with its evidence, and update
`DECISIONS.md` and the plan as items land.

## Step 6. Keep it up to spec

- Every failure and fix becomes a rule file in the same change (W-7); `node rules-check.mjs --write` refreshes the
  index.
- Once a quarter (or on the owner's schedule), rerun Steps 1 to 3 and compare with the last assessment.
- Before every ready label, the receipt says GREEN for that exact commit (P-11): `node rules/green-receipt.mjs --runs
  <your precheck's run log>`. If your precheck writes no run log yet, wrap it: `node rules/run-log.mjs -- <your check command>`.
- At the start of a session, follow `UPDATES.md` (W-12): offer each new version of this package to the owner,
  improvement by improvement, with its rollback; record every answer; ask again on the next version.
- Recheck the security rules against their sources (NIST SP 800-63B-4, the OWASP cheat sheets) when either is
  revised; the source wins.
