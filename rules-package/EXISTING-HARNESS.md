# EXISTING HARNESS: add RHE beside what you have, and keep every agent role

Project-agnostic. For a project that already has agent roles, instructions, rules or a gate. No harness yet? Use
[`START-HERE.md`](./START-HERE.md) alone.

**The promise (rule W-18).** Your roles, their names, their jobs, their tools and their files stay as they are. Your
rules keep their wording and their ids. RHE supplements them: it adds rules where you have a gap, evidence where you
have a claim, and the Reactor to say which rules a change needs. A script proves it after every onboarding change.

| You have | RHE adds beside it | RHE never does |
|---|---|---|
| Agent roles | A short list of rules each role now also reads; the Reactor can address a step to a role by its own name | Add, remove, rename, merge or rewrite a role, or change its tools or model |
| An entry file (`CLAUDE.md`, `AGENTS.md`) | One pointer line at the end | Restructure or shorten it |
| Rules and lessons | Only the rules that fill a gap, in RHE's own folder | Reword, renumber, move or copy yours |
| Checks and a gate | A log around the check command you already run; advisory output | Replace a check, or make a new one block, without your yes |
| Ways of working (labels, boards, approvals) | Nothing where yours already does the job | Ask you to switch |

---

## For the person: paste this

```
Read rhe/EXISTING-HARNESS.md and follow it exactly. Keep every agent role I have.
```

First run `node <copy>/rules-package/setup.mjs` from inside your project (`<copy>` is a clone of this repository), or copy
the `rules-package` folder into your repository as `rhe/`, or ask your agent to. You will be asked at most
three questions to start (two more, on exposure, only if a security gap needs them), and nothing but the copied folder changes until you say yes.

## For the AI agent: five steps

The ground rules in `START-HERE.md` hold throughout: change nothing of the project's until the owner approves (this
package's own folder, and the records in it, are yours to write), never print a secret, evidence for every claim, a
person decides. Where these steps differ from `START-HERE.md`, these win.

### Step 1. Install beside, never on top

- Put the package in a folder of its own: **`rhe/`**, or another name if `rhe/` is taken. Never copy it into a folder
  that already holds the project's files. Wherever this package's documents say `rules/`, read your folder's name; the
  scripts work from any folder.
- Leave the `RELEASE-NOTES.md`, `VERSION`, `DECISIONS.md` and `INDEX.md` the project already has alone. This package's
  own records all live in `rhe/`.
- **Rule ids.** The project may already have its own `S-1` or `P-3`. Theirs keep their ids. Where both exist, write
  this package's as `RHE:S-1` in the project's documents. Never renumber either.

### Step 2. Scan, and write the map

```
node rhe/harness-scan.mjs                          what is here
node rhe/harness-scan.mjs --map > rhe/HARNESS-MAP.md     the same, as a map to fill in
```

It knows where Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI, OpenCode and Antigravity keep agent roles. Roles
kept elsewhere (`docs/agents/`, a prompts folder): add `--roles "docs/agents/*.md"`, now and in Step 5. Roles described
only in prose are listed as headings to confirm. Read each role's file once, then fill in the map:

- **Roles.** For each role, the few RHE rules that bear on the job it *already* does, from the table below. Three to
  eight is plenty; a role that needs none gets none.
- **Rules.** Read `INDEX.md` (one line a rule) against what the project has, and shortlist: the rules the project
  clearly holds already, those it differs from, and the gaps that matter most. No need to judge all of them. Statuses:
  - **Yours**: a rule, check or role of theirs already does this. Cite the file and line. Nothing is added, and theirs
    is the one that counts, even if this package words it differently. Covered in part? Write **Yours (partly)** and
    what is missing.
  - **Gap**: nothing holds it. A candidate to offer.
  - **Conflict**: theirs and this package's say different things. Theirs stands until the owner decides. Say which is
    stricter, and list security conflicts first.
  - **Not applicable**: say why.

  Write a row for each rule you shortlisted, and for each gap the owner's answer (adopted, skipped or later).

**Matching rules to roles.** By what the role does, never by its title:

| If a role of theirs already... | It may gain | If no role does this |
|---|---|---|
| plans or splits up work | W-3, W-4, W-6, W-14 | the person who asks for the work holds them |
| writes code | W-1, W-2, W-7, T-1, T-2 | every agent, through the entry file's line |
| reviews changes | W-10, T-1, P-7, D-2 | the person who merges |
| tests or runs checks | T-2 to T-6, P-6, P-11, B-1 to B-3 | the check command itself |
| handles security or sign-in | the A, M, C and S lines | the owner, on any change that touches them |
| releases or runs the pipeline | P-2, P-3, P-11, S-6, D-1, B-4 | the person who deploys |
| writes documents or keeps the rules | D-1 to D-5, W-7 | whoever makes the change |

Leave out of the rows any rule the owner has put off or skipped. A duty nobody holds is a question for the owner, never a reason to create a role. RHE asks for no "RHE agent".

### Step 3. Show the owner the map, and ask three things

Lead with what they already do well: how many rules are **Yours**. Then the gaps, ranked by risk, five at most. Ask:

1. **Roles:** "These are your N agent roles. All of them stay. Did I miss one, or list one that is not a role?"
   Show the rules you matched to each, so that the same yes covers them.
2. **Gaps:** "These are the gaps I recommend closing first. All, some, or none?"
3. **Conflicts** (only if there are any): "Here yours and RHE differ. Keep yours (the default), or take the RHE one?"

Do not ask what the project's files already answer (who owns it, where checks run, which accounts need two-factor):
quote the answer with its file and line in `rhe/DECISIONS.md` and let the owner correct it. Ask the two exposure
questions (`START-HERE.md`, Round 0) only when a security gap is offered and the files do not settle them; with no answer, take the stricter one (there is a
sign-in; it is public) and record it as assumed. The full
assessment and interview in `START-HERE.md` stay available whenever the owner wants to go deeper.

### Step 4. Add, one small change at a time

Each is its own change with its own rollback, in this order. Stop after any of them and everything still works.

1. **The folder and one line.** Commit `rhe/`, and add one line at the end of the entry file the agents read: "Also
   read `rhe/HARNESS-MAP.md`: which RHE rules your role reads, by id; `node rhe/rules-check.mjs --show <id>` prints one.
   Before you call a change done, run `node rhe/reactor.mjs` and read any rule it names that you have not read; fix what
   your own change broke, and report the rest. Your role and this project's own rules come first. The scripts have
   `--help`: do not read their code." Where two tools read two entry files, add it to each, unless one is a link or an
   import of the other. **Leave the role files alone**; if a tool does not show its agents the entry file, ask the owner before adding
   that same line at the end of the role's body. A role that cannot run commands (only read and search) looks its ids up
   in `rhe/GENERIC-RULES.md` by searching for `**S-1.`, and whoever hands it the change passes on what the Reactor said.
2. **The adopted gaps,** one at a time, security first. Adopting a gap means the rule holds from the next change on:
   record it in the map, and add its id to the row of each role it bears on. It does not mean rewriting code that is
   already there: list what falls short today, and fix it only as a change of its own that the owner said yes to. A new
   check that can fail the project's check command needs that yes too.
3. **The Reactor and the receipt, advisory, when the owner wants them (P-11).** Leave the project's check command as it
   is and add a new one beside it, for example in `package.json`:
   `"check": "node rhe/reactor.mjs && node rhe/run-log.mjs -- npm test"`. The Reactor speaks first and blocks nothing;
   the tests run as before, their exit code unchanged, and the run is logged. Then `node rhe/green-receipt.mjs` says
   GREEN or RED for that commit. A RED from a fault that was already there is news for the owner, not a failed
   onboarding. Making a label or merge wait for GREEN is the owner's decision, after a run has shown GREEN.
4. **The Reactor's own tables, later.** It works from its seed as it ships. When the project wants its own rows, copy
   `rhe/reactor-seed.json` to `rhe/reactor.json`, add the project's paths to `auth-touched`, `public-route` and
   `stored-data`, and let the owner write the driving statement. To hand a step to a role the project has, name it:
   `"then": { "kind": "READ", "to": "security-reviewer", "text": "..." }`. A rule the Reactor names that the owner has
   not adopted is advice: say what it shows, and leave the decision to them.

### Step 5. Prove that everything is still there

Before each of those changes is offered for review, and once at the end:

```
node rhe/harness-scan.mjs --since <the commit in HARNESS-MAP.md>
```

**KEPT** means every role, instruction, rule, skill, hook and gate file that was there still is, and lost nothing, and
every command in `package.json` scripts, a `Makefile` or a `justfile` is still there, whole (it may be wrapped).
**NOT KEPT** names the file and the line: put it back. If the owner asked for that change, record it in
`rhe/DECISIONS.md` and pass the file in `--approved`. Paste the verdict in the change's description or commit message. The script proves nothing was
taken away; the reviewer checks that no added line contradicts what was there.

**Done** when the verdict is KEPT, every role has a row the owner agreed to, and the owner has answered every gap
(adopted, skipped or later).

## After onboarding

- **Your roles are still yours to change.** The proof covers what onboarding does, not your own later edits.
- **Updates** follow [`UPDATES.md`](./UPDATES.md). An improvement you already cover is reported as covered, not offered.
- **To leave:** delete `rhe/`, the line in the entry file, and the lines in the check command. Nothing else was touched.
