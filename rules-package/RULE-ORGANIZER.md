# Generic Rule Organizer: how a harness keeps its rules structured, indexed and lean

Version 1.0.0, 2026-12-06. Project-agnostic. The rules engine in section 7 is Reactive Harness Engineering (RHE),
founded by Michael Frenchik, added here as a feature layered onto the rules process; the full account is
[`RHE-DEEP-DIVE.md`](./RHE-DEEP-DIVE.md).

A rule nobody reads holds nothing, and a rule everybody must re-read for every task burns tokens and time. This file
says how to file rules so that an AI agent reads only the rules a task needs, applies the mechanical ones the same way
every time, and never trades away quality, speed or security to save tokens. The baseline rules themselves are in
[`GENERIC-RULES.md`](./GENERIC-RULES.md); a new project starts at [`START-HERE.md`](./START-HERE.md).

**The four goals, in priority order when they pull apart:** (1) security is never reduced; (2) quality: every rule
still applies when it should; (3) speed: the line moves without waiting on rule-reading; (4) tokens: the fewest words
read per task. A saving on (4) that costs (1), (2) or (3) is refused (rule W-8).

---

## 1. The files

A project that already has rules keeps its own files and folders; this layout is for one that has none
([`EXISTING-HARNESS.md`](./EXISTING-HARNESS.md), rule W-18).

```
CLAUDE.md / AGENTS.md          the entry file: short, points to everything else (under ~150 lines)
rules/RULES.md                 every rule, by area, each with an id (start it as a copy of GENERIC-RULES.md)
rules/INDEX.md                 one line per rule, made by the script, never edited by hand
rules/new/<ID>.md              a rule added by a change, one file each, folded in on a schedule
rules/DECISIONS.md             the owner's decisions, in their words, with dates
rules/reactor.json             (optional) the rules engine's tables, section 7
rules/rules-check.mjs          the lint and index script
```

| File | What it does | Who writes it |
|---|---|---|
| Entry file | Tells every agent the reading order, the handful of rules that hold everywhere, and where the rest live. It holds pointers, not rule text. | The owner, rarely |
| `RULES.md` | The full text of every rule. The only place a rule's wording lives. | A change that pays for a lesson; the weekly fold |
| `INDEX.md` | One line a rule: id, holder tag, title. What an agent reads first. | The script only |
| `new/<ID>.md` | A new rule from one change, so two changes never edit the same lines (no merge conflicts). | Each change |
| `DECISIONS.md` | What the owner settled, so no session asks again. | The agent, recording the owner's words |
| `reactor.json` | The mechanical rules as small decision tables the engine applies. | A reviewed change; the owner approves |

## 2. The shape of a rule

```
- **S-4. Session secrets are random, scoped and short-lived.** At least 64 random bits; cookies Secure,
  HttpOnly and SameSite ... [NIST 800-63B-4 sec. 5] *Holds it:* [check].
```

1. **An id**: an area letter (or short prefix) and a number. Ids are never reused; a merged rule keeps its id with
   "Merged into X-n".
2. **A title that is the rule**, in one sentence, bold. The index shows only this, so it must stand alone.
3. **The body**: what to do, why when it is not obvious, and the limits. No story.
4. **The source**, in brackets, for any rule that rests on a standard. The standard wins when it changes.
5. ***Holds it:* and a tag**: **[check]** a script or test enforces it; **[doc]** only documents and reviewers;
   **[none]** nothing yet.
6. **A cap of 1,600 characters.** A longer rule is two rules, or its detail moves to a linked document.
7. **Optional *Seen again* lines**: when a rule already covers a new failure, add a dated line, not a new rule.

## 3. Areas and ids

Start with the areas in `GENERIC-RULES.md` (W, P, T, A, M, C, S, D, R, B). Add an area only when ten or more rules would
fill it. A project's own rules take their own prefix (for example `PRJ-` or a short area name) so an upgrade of the
baseline never collides with them.

## 4. The reading order (where the tokens are saved)

```
entry file  ->  INDEX.md lines for the areas the task touches  ->  full text of only the rules needed
            ->  do the work  ->  "Before you call it done"
```

The index is the saving. On one large real project we measured the one-line index at 156 KB against 1.53 MB for the
full rules text: an agent that reads its areas' index lines instead of the whole file reads about a tenth of the words
before it starts (measured 2026-12-06 on that project's files; your ratio will differ). With the rules engine
(section 7), the agent reads even less: the engine names the rules that apply to this change and why.

What an agent never does to save tokens: skip the security area when a change touches sign-in, accounts, sessions,
secrets or the gate; skip the done-checklist; or rely on memory of a rule instead of its current text.

## 5. Sort every rule by how it can be held

| Kind | When it applies | Whether it was met | Held by |
|---|---|---|---|
| **Mechanical** | readable from facts (a path, an added line, a label) | readable | a check or an engine row that REFUSES |
| **Trigger** | readable from facts | needs a person, a reviewer or a run | an engine row that says STEP or ASK |
| **Judgement** | always on; no fact says when | a reviewer | the document and the review |
| **Not the engine's** | product behaviour | a product test | the test suite |

Move rules up this table over time: each [doc] rule that becomes [check] is one less rule an agent must remember. The
share of rules held by checks is a weekly number (section 10).

## 6. Adding, merging and retiring rules

- **Adding.** A change that hits a new failure, or fixes one, adds `rules/new/<ID>.md` in the same change (rule W-7):
  what happened, the cause, the fix, what holds it now. A scheduled fold (weekly is the default) moves new files into
  `RULES.md` and rebuilds the index. Changes never edit the top of a shared log.
- **Before adding, search.** If a rule already covers it, add a *Seen again* line and sharpen the rule or give it a
  check instead.
- **Merging.** Two rules that say the same thing become one; the other id says "Merged into X-n".
- **Retiring.** A rule that no longer applies (the thing it guarded is gone) is retired by a reviewed change, with
  the reason. Security rules are retired only by the owner.
- **One copy.** If a rule must be mentioned elsewhere, link its id; never paste its text. Where copies drift, the
  home in `RULES.md` wins (rule D-2).

## 7. The rules engine: Reactive Harness Engineering

*Reactive Harness Engineering (RHE) was founded by Michael Frenchik; the Reactor, seeds, driving statements and
requirements channels are his concepts. RHE is additive: it adds requirements to this rules process and never
removes a check, a rule or a review. The deep dive, with the full enhancement process, is
[`RHE-DEEP-DIVE.md`](./RHE-DEEP-DIVE.md).*

The rules with a right answer are written as small decision tables. A rules engine (the Reactor) reads facts about a
change (changed files, added lines, the branch, whether the tree is clean) and says which rules apply and why, in
milliseconds, the same way every time. People decide everything else.

**Words.** A **table** answers one question ("before a push"). A **row** is one when/then rule naming the rule id it
carries out; rows only add requirements. The **hit policy** says how many rows may match: `collect` (all), `first`
(the top one) or `unique` (two matches is an error) [DMN 1.5]. Every table has an **otherwise**. Outputs are **STEP**
(do this), **READ** (read this rule now), **ASK** (a person decides) and **REFUSE** (stop).

**The engine.** `reactor.mjs` is the Reactor: Node 18 or newer, no packages, any OS. It reads the facts of a change
from git (or `--facts` JSON), evaluates the tables in `reactor.json` (the seed, `reactor-seed.json`, until you copy
it), and prints each output with the rule it carries out and a trace of why it fired. It changes nothing. The phases
below are its flags: no flag is advisory (phases 1 and 2, add `--log` for the shadow record), `--hard <row ids>` is
phase 3, and the engine's own faults never stop a run.

```
node rules/reactor.mjs --trace                   facts from HEAD against origin/main
node rules/reactor.mjs --staged                  in a pre-commit hook
node rules/reactor.mjs --hard conflict-marker    phase 3: that REFUSE row fails the precheck
```

**The seed.** Start small and grow one row at a time. This seed (`reactor-seed.json`, the same text) carries the
rows any line needs (conflict marker, dirty tree, gate change, agent role change), the security rows (keys, environment
files, sign-in, public routes), four on the work itself (a skipped test, a fixed sleep in a test, a dependency, stored
data), and one driving statement for the owner to rewrite in
their words:

```json
{
  "drive": [
    { "id": "lean-and-safe", "says": "Apply every mechanical rule the same way every time and read fewer rule documents, never at the cost of security.",
      "by": "the project owner, with the date", "measure": "rules missed per week; rule documents read per change" }
  ],
  "start": ["before-push"],
  "tables": {
    "before-push": {
      "hit": "collect",
      "rows": [
        { "id": "conflict-marker", "rule": "SEED-1", "when": { "added": "^(<<<<<<<|>>>>>>>)( |$)" },
          "then": { "kind": "REFUSE", "text": "A conflict marker is in an added line: finish the merge first." } },
        { "id": "dirty-tree", "rule": "T-4", "when": { "not": { "fact": "clean" } },
          "then": { "kind": "STEP", "text": "Commit first: a check run on a dirty tree proves no commit." } },
        { "id": "gate-change", "rule": "S-6", "when": { "any": [ { "changed": ".github/workflows/**" }, { "changed": ".gitlab-ci.yml" }, { "changed": "Jenkinsfile" }, { "changed": "azure-pipelines.yml" }, { "changed": ".circleci/**" } ] },
          "then": { "kind": "ASK", "text": "The gate's own configuration changed: the owner approves, with a second reviewer and a rollback." } },
        { "id": "role-changed", "rule": "W-18", "when": { "any": [ { "changed": "**/.claude/agents/**" }, { "changed": ".codex/agents/**" }, { "changed": ".cursor/agents/**" }, { "changed": ".github/agents/**" }, { "changed": ".gemini/agents/**" }, { "changed": ".opencode/agents/**" } ] },
          "then": { "kind": "ASK", "text": "An agent role changed: the owner decides what each role is and does." } },
        { "id": "private-key", "rule": "S-1", "when": { "added": "-----BEGIN [A-Z ]*PRIVATE KEY-----" },
          "then": { "kind": "REFUSE", "text": "A private key is in an added line: remove it, and the owner rotates it." } },
        { "id": "secret-value", "rule": "S-1", "when": { "added": "\\b(AKIA|ASIA)[0-9A-Z]{16}\\b|\\bgh[pousr]_[A-Za-z0-9]{36}|\\bgithub_pat_[A-Za-z0-9_]{50}|\\bsk-ant-[A-Za-z0-9_-]{20}|\\bsk_live_[A-Za-z0-9]{20}|\\bxox[abprs]-[A-Za-z0-9-]{20}|\\bAIza[0-9A-Za-z_-]{35}" },
          "then": { "kind": "REFUSE", "text": "An added line holds what looks like a live key: remove it, and the owner rotates it." } },
        { "id": "env-file", "rule": "S-1", "when": { "any": [ { "changed": "**/.env" }, { "changed": "**/.env.local" }, { "changed": "**/.env.production" } ] },
          "then": { "kind": "ASK", "text": "An environment file is in this change: it holds secrets, so keep it out of git. The owner decides if it must stay." } },
        { "id": "auth-touched", "rule": "A, M, C, S", "when": { "any": [ { "changed": "**/auth/**" }, { "changed": "**/auth.*" }, { "changed": "**/*-auth.*" }, { "changed": "**/*session*" }, { "changed": "**/*login*" }, { "changed": "**/*signin*" }, { "changed": "**/*password*" }, { "changed": "**/*oauth*" }, { "added": "[Pp]assword|bcrypt|argon2|scrypt|\\bjwt\\b|[Ss]et-?[Cc]ookie", "in": ["**/*.js", "**/*.mjs", "**/*.cjs", "**/*.jsx", "**/*.ts", "**/*.tsx", "**/*.py", "**/*.go", "**/*.java", "**/*.kt", "**/*.rb", "**/*.rs", "**/*.php", "**/*.cs"] } ] },
          "then": { "kind": "READ", "text": "Sign-in, passwords or sessions changed: read sections A, M, C and S, and run the security suites." } },
        { "id": "public-route", "rule": "A-1, S-8", "when": { "any": [ { "changed": "**/routes/**" }, { "changed": "**/pages/api/**" }, { "changed": "**/app/api/**" }, { "added": "\\b(app|router|fastify)\\.(get|post|put|patch|delete|all|route)\\(|@\\w+\\.(route|get|post|put|patch|delete)\\(|@(Get|Post|Put|Patch|Delete|Request)Mapping\\b|\\breq(uest)?\\.url\\b", "in": ["**/*.js", "**/*.mjs", "**/*.cjs", "**/*.jsx", "**/*.ts", "**/*.tsx", "**/*.py", "**/*.go", "**/*.java", "**/*.kt", "**/*.rb", "**/*.rs", "**/*.php", "**/*.cs"] } ] },
          "then": { "kind": "READ", "text": "A route changed: the server checks access on every request, and what a stranger can reach is bounded." } },
        { "id": "check-skipped", "rule": "P-7", "when": { "added": "\\b(it|test|describe|context|suite)\\.(skip|only|todo)\\(|\\bx(it|describe)\\(|@pytest\\.mark\\.(skip|xfail)|@unittest\\.skip|\\bt\\.Skip\\(|@(Disabled|Ignore)\\b|#\\[ignore", "in": ["**/*.js", "**/*.mjs", "**/*.cjs", "**/*.jsx", "**/*.ts", "**/*.tsx", "**/*.py", "**/*.go", "**/*.java", "**/*.kt", "**/*.rb", "**/*.rs", "**/*.php", "**/*.cs"] },
          "then": { "kind": "ASK", "text": "A test is skipped or narrowed: fix it instead, or the owner agrees, with a second reviewer." } },
        { "id": "fixed-sleep", "rule": "T-2", "when": { "added": "\\bsleep\\(|\\bwaitForTimeout\\(|\\bsetTimeout\\((resolve|res|r|done)\\b", "in": ["**/test/**", "**/tests/**", "**/__tests__/**", "**/e2e/**", "**/*.test.*", "**/*.spec.*", "**/*_test.*", "**/test_*"] },
          "then": { "kind": "READ", "text": "A test waits a fixed time: wait for the condition itself, with a deadline." } },
        { "id": "outside-code", "rule": "W-17, S-5", "when": { "any": [ { "added": "^\\s*\"(?!version\"|node\"|npm\")[@a-z][^\"]*\":\\s*\"([\\^~<>=*]|\\d+\\.|v\\d|latest|npm:|git|https?:|file:|workspace:)", "in": ["**/package.json"] }, { "changed": "**/requirements*.txt" }, { "changed": "**/pyproject.toml" }, { "changed": "**/go.mod" }, { "changed": "**/Cargo.toml" }, { "changed": "**/Gemfile" }, { "changed": "**/pom.xml" }, { "changed": "**/build.gradle*" }, { "changed": "**/composer.json" } ] },
          "then": { "kind": "READ", "text": "A dependency list changed: for anything new, the owner sees its license first, and its version is pinned." } },
        { "id": "stored-data", "rule": "B-1", "when": { "any": [ { "changed": "**/migrations/**" }, { "changed": "**/*.sql" }, { "changed": "**/schema.prisma" } ] },
          "then": { "kind": "READ", "text": "Stored data changed shape: prove an interrupted write, a retry and a rollback lose nothing." } }
      ],
      "otherwise": { "kind": "STEP", "text": "No row matched: read the index lines for the areas this change touches." }
    }
  }
}
```

An `added` condition may take `in`, a list of globs: only those files' lines count. A `rule` may name several ids, or a
whole area by its letter; the engine ends with the one command that prints them all. A condition may also be `branch` (a regex), `fact` (a fact that is true), `equals`, `any` or `all`; a row whose
`then` is `{ "case": "<table>" }` hands over to that table, one level deep (header of `reactor.mjs`). Adjust the
paths to your project. A STEP or READ may carry `"to": "<role>"`, the name of an agent role you already have; the
engine prints it, and refuses it on an ASK or REFUSE, which are a person's.

**Driving statements** are what the people steering the line want the engine to push toward, in their words, with
who set them and what measures them. They rank which new row to write first and which weekly numbers lead the report.
A driving statement never loosens a row and never answers an ASK, and only a person writes one.

**Human in the loop.** The engine reads and tells; people decide.

1. An ASK is answered only by a person, never by the engine or another agent.
2. Rows only add requirements. A row that would skip a check or allow a failure is gate loosening (rule P-7).
3. The engine may draft new rows from misses and new rules; nothing changes a table until a person approves it.
4. Driving statements come only from people.
5. Moving a step from advisory to acting is the owner's decision, one step at a time, after a shadow period in which
   every disagreement was looked at.

**Phases.** 0 Catalog (sort the rules, section 5; the owner approves). 1 Advisory (it prints; nothing depends on it).
2 Shadow (it runs beside the real process and logs disagreements; a person reads each one). 3 Hard stops (the owner
names REFUSE rows the shadow showed never fired wrongly; a named row that fires fails the precheck; the engine's own
faults stop nothing). 4 Promotion (approved rows become the
holders of their rules, one at a time, each approved by the owner).

## 8. What the script checks

`node rules-check.mjs [files...]` (defaults to `GENERIC-RULES.md`, `rules/new/*.md` and each installed `packs/*/RULES.md` next to it):

- every rule has an id, unique across the files, and a *Holds it:* tag of [check], [doc] or [none];
- no rule is over 1,600 characters;
- no em dash or en dash in the files (they render badly in some terminals and diffs, and plain hyphens search
  reliably);
- `--write` rebuilds `INDEX.md`; `--check` fails when `INDEX.md` is out of date;
- it prints the count of rules and the share held by checks.

Run it in the precheck. It reads only the rules files, runs in well under a second, and needs Node 18 or newer and no
packages.

## 9. Guards that keep lean from becoming weak

- The security areas (A, M, C, S) are read in full whenever a change touches what they guard.
- Security suites always run, whatever pass reuse allows (P-5).
- A rule is never shortened by dropping its limit or its source.
- The index line is a pointer, not a substitute: an agent acts on the full rule text.
- Any saving is measured before and after (W-8); a saving that caused a bug becomes a "what not to do" rule.

## 10. The weekly score

| Number | Why it matters |
|---|---|
| Rules missed (found in review or after release) | quality |
| Share of rules held by checks | fewer rules to remember |
| Rule documents read per change (from the agent's log, or an estimate marked as one) | tokens |
| Engine ASKs answered, and how long they waited | human in the loop, speed |
| Security rules held by checks, and any open security gap | security |

## References

Forgy, C. L. (1982). Rete: A fast algorithm for the many pattern/many object pattern match problem. *Artificial
Intelligence, 19*(1), 17-37. https://doi.org/10.1016/0004-3702(82)90020-0

Object Management Group. (2024). *Decision model and notation (DMN)* (Version 1.5). https://www.omg.org/spec/DMN/1.5

Rizzi, M. (2026, April 7). Harness engineering: Structured workflows for AI-assisted development. *Red Hat
Developer*. https://developers.redhat.com/articles/2026/04/07/harness-engineering-structured-workflows-ai-assisted-development

The hit policies come from DMN's decision tables. Rete is cited as the classic matching method the engine deliberately
does not use: at hundreds of rows a plain pass takes microseconds. "Harness engineering" as a term comes from Rizzi
(2026). Reactive Harness Engineering (RHE) was founded by Michael Frenchik.
