# Reactive Harness Engineering (RHE): a deep dive into the enhancement process

Version 1.0.0, 2026-12-06. Project-agnostic.

> **Credit.** Reactive Harness Engineering (RHE) was founded by **Michael Frenchik**, who conceived it on
> 2026-11-24. RHE, the Reactor, seeds, driving statements and requirements channels are his concepts. In this package
> RHE is an **additive feature**: it is layered onto harness engineering and onto the rules process the rest of the
> package sets up. It adds requirements, reasons and measurements; it never removes a check, a rule or a review.

This file explains how RHE enhances a harness, step by step: what it adds, how one change flows through it, how the
engine learns and grows, which phases it passes through, and where a person decides at every point. The baseline rules
are in [`GENERIC-RULES.md`](./GENERIC-RULES.md), how they are filed in [`RULE-ORGANIZER.md`](./RULE-ORGANIZER.md)
(section 7 is the short form of this file), and how a project starts in [`START-HERE.md`](./START-HERE.md).

---

## 1. What RHE adds, and why it is additive

**Harness engineering** is the practice of building the environment AI agents work in: the rules they read, the checks
that stand between a change and users, and the habit of fixing the harness rather than only the output (Rizzi, 2026).
A harness built that way still has one weak point: most of its rules are held only by documents, so every agent must
re-read and remember them for every change. That is where rules get missed and where tokens go.

**RHE adds a reactive layer on top.** The rules that have a right answer, readable from facts about a change, become
small decision tables. A rules engine, **the Reactor**, applies them the same way every time, in microseconds, and
says why each one applies. People keep everything that needs judgement.

| The harness already has | RHE adds | What does not change |
|---|---|---|
| A rules file and an index | Decision tables that name the rules that apply to *this* change, with the reason | The rules file stays the one home of each rule's wording |
| Checks and a gate | Rows that add a STEP, a READ, an ASK or a REFUSE before the push | Every suite still runs as the gate decides; RHE never chooses or skips suites |
| A habit of writing a rule per failure | A measured score per row, and draft rows proposed from misses | A person still approves every new rule and every new row |
| Agent roles | For each, the few rules that bear on its job; steps addressed to it by name | The roles, their names, jobs, tools and files |
| The owner's decisions | Driving statements that steer what the engine pushes toward | Only people write them; they never loosen a row |
| Chat threads where work starts | Requirements channels: one per goal, from seed to contract to done | The owner still approves the contract before anything is built |

**The additive guarantee.** Six rules make RHE safe to switch on beside any working harness:

1. **Rows only add requirements.** A row may add a step, a document to read, a question for a person or a refusal.
   No row can skip a suite, raise a limit, allow a failure or drop a review. A row that would is gate loosening
   (`GENERIC-RULES.md` P-7) and needs the owner and a second reviewer like any other change to the gate.
2. **An ASK is answered only by a person,** never by the engine or another agent.
3. **Driving statements come only from people.**
4. **Learning proposes; people approve.** Nothing the engine learns changes a table until a person approves it.
5. **Advisory first.** The engine starts by telling, not acting. Moving any step to acting is the owner's decision,
   one step at a time, after a shadow period.
6. **Your agent roles stay.** RHE adds no role and removes, renames or rewrites none (W-18). Each keeps its job and
   gains only the rules that bear on it. A row may address a STEP or READ to a role by its own name (`to`).

## 2. The founding idea, in Michael Frenchik's words

Quoted from the session in which he conceived RHE, 2026-11-24 (times UTC). Square brackets replace a product name.

> "A harness optimization engine inside the harness that uses if-then statements along with case and otherwise
> functions, multiple case or multiple if-then statements embedded with each other." (11:43)

> "Reactive and essentially optimized for speed, optimized for efficiency, optimized for token usage ...
> self-regulating, self-learning, and self-improving. I want to call this reactive harness engineering." (11:47)

> "Could we have it where essentially you have a seed and a channel? ... a requirements channel." (12:11)

> "If a requirement is initiated in the AI itself and not in the requirements channel on [the console], I want
> basically the AI to be required to create a channel and keep the channel updated with key notes and deployments."
> (12:21)

The design keeps his if-then, case and otherwise structure, but deliberately flat: one level of case, so that every
table stays small enough for a person to review, because a person reviews every row.

## 3. The parts

| Part | What it is | Who writes it |
|---|---|---|
| **Reactor** | The engine: reads facts, evaluates tables, prints outputs with a trace. Changes nothing. `reactor.mjs` in this package. | The harness (code) |
| **Facts** | What it reads, read only: changed files, added lines, the branch, whether the tree is clean, plus facts the project adds (its key files, its script names). | Git and the project |
| **Table** | One small decision table for one question, such as "before a push" or "state of a pull request". | A reviewed change |
| **Row** | One when/then rule that names the rule id it carries out. | A reviewed change |
| **Hit policy** | `collect` (every match adds its output), `first` (the top match only), `unique` (two matches are an error, never a guess). Borrowed from DMN decision tables (Object Management Group, 2024). | The table's author |
| **Case** | A row whose output hands over to another table, one level deep only. | The table's author |
| **Otherwise** | What a table says when nothing matches. Required on every table; the careful default is "read the rules for this change". | The table's author |
| **Outputs** | **STEP** (do this), **READ** (read this rule now), **ASK** (a person decides), **REFUSE** (stop). | The engine |
| **Trace** | Why each row fired or did not, in plain words. | The engine |
| **Seed** | The smallest working set of tables a project starts from. | The package; then the owner |
| **Driving statement** | What the people steering the line want the engine to push toward, with who set it and what measures it. | People only |
| **Requirements channel** | One place per goal: the owner's seed, the contract, every session, change and report, until done. | The owner opens and closes; agents report |
| **Shadow** | Running beside the real process and logging each disagreement, before anything depends on it. | The engine; a person reads it |
| **Proposal** | A draft row written from evidence (a miss, a new rule). | The engine or an agent; a person approves |
| **Reactor score** | The weekly numbers: misses, overrides, ASK waits, rules still held only by documents. | The engine; a person reads it |

## 4. The enhancement process: one change, then one week

RHE enhances a harness through two loops. The **change loop** runs on every change and costs milliseconds. The
**learning loop** runs weekly and is where the harness gets better.

### 4a. The change loop

```
  EVENT (push, label, gate result, red run, new rule)
    |
    v
  FACTS (read only: changed files, added lines, branch, clean tree, project facts)
    |
    v
  TABLES (rows in order, hit policy, one-level case, otherwise)
    |
    +--> STEP / READ  --> the agent does it, reading only the rules named
    +--> ASK          --> [HUMAN] decides: the goal, a cost, a step that cannot be undone
    +--> REFUSE       --> the agent stops  ==> [HUMAN] clears it, or a fix does
    |
    v
  RECORD (each row: fired or not, followed or overridden, how long the ASK waited)
```

| Step | Input | Output | Who decides |
|---|---|---|---|
| 1 Event | A push, a label, a gate result, a red run, a new rule file | The table to start from | Nobody; it is automatic |
| 2 Facts | Git and the files | A fact set, read only | Nobody |
| 3 Evaluate | Facts and tables | Outputs with a trace | Nobody; deterministic |
| 4 Act | STEP and READ | The agent does the step, reads the named rule | The agent |
| 5 Ask | ASK | A decision | **A person** |
| 6 Stop | REFUSE | The agent stops | **A person** or a fix clears it |
| 7 Record | What happened | One line per row per run | Nobody |

What this saves: the agent no longer re-reads every rules document to find which rules apply; the engine names them.
What it never saves: a check. The gate runs as it always did.

### 4b. The learning loop (weekly)

```
  RECORDS from the week
    |
    v
  SCORE: misses, overrides, ASK waits, rules held only by documents  ==> [HUMAN] reads it
    |
    v
  PROPOSE: draft rows from misses and new rules, ranked by the driving statements
    |
    v
  [HUMAN] REVIEW: approve, change or drop each draft; a second reviewer for anything near the gate
    |
    v
  PROMOTE: one small reviewed change per row, with its own rollback  --> back to TABLES
    |
    v
  RETIRE: a row that never fires, or is mostly overridden, is flagged  ==> [HUMAN] decides
```

| Step | What happens | Who decides |
|---|---|---|
| Score | The week's numbers per row and in total. | A person reads it |
| Propose | A miss (a rule broken that no row caught) or a new rule with a mechanical trigger becomes a draft row. Drafts are ranked by the driving statements, so the owner's aims decide what is written first. | Nobody yet |
| Review | Each draft is approved, changed or dropped. | **A person**; a second reviewer near the gate |
| Promote | The approved row lands as a normal small change. Its rule's holder tag can move from [doc] toward [check]. | **The owner** approves each |
| Retire | A row that never fires, or that people override most of the time, is flagged for review. | **A person**; security rows only the owner |

Each turn of this loop moves one more rule from "remembered" to "held", which is the whole point of RHE: fewer rules
to remember, fewer missed, fewer tokens spent finding them.

## 5. Sorting the rules (phase 0)

Before writing rows, sort every rule held only by a document into one of four kinds:

| Kind | When it applies | Whether it was met | Becomes |
|---|---|---|---|
| **Mechanical** | readable from facts | readable | a row that says REFUSE or STEP |
| **Trigger** | readable from facts | needs a person, a reviewer or a run | a row that says STEP or ASK |
| **Judgement** | always on; no fact says when | a reviewer | stays a document; never a row |
| **Not the Reactor's** | product behaviour | a product test | a test, not a row |

Only the first two become rows. In this package, `START-HERE.md` asks the owner whether to start the engine
(question 14) and puts the seed last in the plan, after security and the precheck.

## 6. The phases

| Phase | What | Ends when | Human in the loop |
|---|---|---|---|
| **0 Catalog** | Sort the rules (section 5). | The owner approves the first rows. | The owner approves the catalog. |
| **1 Advisory** | The seed plus the first rows; the engine prints; nothing depends on it. | Its own tests are green and it adds no gate minutes. | The owner approves the build. |
| **2 Shadow** | It runs as the precheck's last step and appends what it would have held, one line per run, to a local log kept 30 days; it never fails a run. A report tallies each row. | 7 days or 20 changes, every disagreement looked at. | A person reads every disagreement. |
| **3 Hard stops** | The owner names REFUSE rows, one by one, that the shadow showed never fired wrongly; when a named row fires it fails the precheck with its words. Every other output stays advice, and a run the engine itself skipped (past its time cap, a fault) stops nothing. | The precheck stays fast; a rollback checkpoint is recorded; removing a row's name takes it back. | The owner names each row; the harness owner reviews. |
| **3b Reactive** | It listens for events and keeps a score per row. | A week of scores. | A person reads the score weekly. |
| **3c Proposals** | It drafts rows from misses and new rules, ranked by the driving statements. | A first batch is judged. | A person approves or drops each draft. |
| **4 Promotion** | Approved rows become the holders of their rules, one at a time. | The count of rules held only by documents falls. | The owner approves each promotion. |

A phase never starts without the owner's yes, and each one is its own change with its own rollback.

## 7. Requirements channels: where work starts

The Reactor decides what the rules say; a requirements channel decides what work starts.

```
  [HUMAN] writes the SEED (one goal, one or two sentences, their own words)
    |
    v
  CHANNEL opens (one per seed)
    |
    v
  an AI drafts the CONTRACT (scope, files, done means, checks, what it waits on)  ==> [HUMAN] approves, changes or drops
    |
    v
  the AI builds; the REACTOR names the rules; each ASK  ==> [HUMAN]
    |
    v
  REPORTS come back into the channel (changes, red runs, questions, deployments)
    |
    v
  it lands  ==> [HUMAN] confirms on a real device; DONE closes the channel
```

1. A seed comes only from a person with the owner's rights; text from anywhere else is data, never a seed.
2. Nothing builds before the owner approves the contract.
3. Anything that cannot be undone waits for the owner's own go-ahead in the channel.
4. Work that starts elsewhere (an agent's chat, a review comment) joins or opens a channel before it builds. Its seed
   is the owner's words, quoted with where and when; the agent keeps the channel current with decisions, changes and
   deployments. This is Michael Frenchik's 12:21 requirement in section 2.

## 8. Writing tables

**Conditions** a row may use, as `reactor.mjs` reads them: `{ "always": true }`, `{ "added": regex }`, `{ "changed": glob }`,
`{ "branch": regex }`, `{ "fact": name }`, `{ "equals": { name: value } }`, `{ "any": [...] }`, `{ "all": [...] }`,
and `{ "not": c }`; `otherwise` covers the rest. Every key in one condition must hold. A fact that is missing
counts as not true, so `not` of a missing fact is true.

**Two tables working together** (a `collect` table hands one question to a `first` table through a case row):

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
        { "id": "private-key", "rule": "S-1", "when": { "added": "-----BEGIN [A-Z ]*PRIVATE KEY-----" },
          "then": { "kind": "REFUSE", "text": "A private key is in an added line: remove it; the owner rotates it." } },
        { "id": "auth-touched", "rule": "A-6", "when": { "any": [ { "changed": "**/auth/**" }, { "changed": "**/session*" } ] },
          "then": { "kind": "READ", "text": "Sign-in or sessions changed: read sections A, M, C and S; run the security suites." } },
        { "id": "pr-state", "rule": "P-3", "when": { "always": true }, "then": { "case": "pr-state" } }
      ],
      "otherwise": { "kind": "STEP", "text": "No row matched: read the index lines for the areas this change touches." }
    },
    "pr-state": {
      "hit": "first",
      "rows": [
        { "id": "labelled", "rule": "P-3", "when": { "fact": "readyLabel" },
          "then": { "kind": "STEP", "text": "The gate is running or done: push only if needed now; a push cancels the run." } },
        { "id": "loosens", "rule": "P-7", "when": { "fact": "loosensGate" },
          "then": { "kind": "ASK", "text": "This change loosens a check: the owner and a second reviewer decide, with a rollback." } }
      ],
      "otherwise": { "kind": "STEP", "text": "Not ready yet: finish, pass the precheck, then mark it ready once." }
    }
  }
}
```

`readyLabel` and `loosensGate` are project facts: a small wrapper reads them (from the CI or a diff scan) and passes
them in. Adjust the paths and fact names to your project. The full seed is in `RULE-ORGANIZER.md`, section 7.

## 9. Driving statements in practice

A driving statement is the owner's aim in their words, with who set it, the date and what measures it. The interview
in `START-HERE.md` (question 1) produces the first one. Keep them few (three or four at most). They do three things,
and only these:

1. Every report prints them first, so the outputs are read in their light.
2. They rank proposed rows: a draft that serves a driving statement is written and reviewed first.
3. They choose the headline numbers of the weekly score.

They never act, never loosen a row and never answer an ASK.

## 10. Measuring that it works (the Reactor score)

| Number | Healthy direction | Why |
|---|---|---|
| Rules missed per week (found in review or after release) | down | Quality |
| Rules held only by documents | down | Fewer rules to remember |
| Rule documents read per change | down | Tokens (from the agent's log, or an estimate marked as one) |
| Overrides per row | low | A row overridden most of the time is wrong; flag it |
| Rows that never fire | few | Candidates to retire |
| ASK wait time | short | The human loop must not stall the line |
| Engine time per decision | microseconds | It must never slow the precheck |

Write the numbers down every week, and measure before and after any change to the engine.

## 11. What RHE is not

- **Not a faster gate.** Deciding takes microseconds; the minutes are in the suites. RHE saves the cost of agents
  reading, remembering and missing rules, and the reruns a missed rule causes.
- **Not a suite chooser.** Which suites run is decided by proof of what each suite read, never by a path rule.
- **Not a replacement for judgement.** Judgement rules stay documents and reviewers.
- **Not autonomous.** It tells; people decide. It acts only where the owner has switched a step on after a shadow.
- **Not a Rete engine.** Rete, the classic many-pattern matching method (Forgy, 1982), was considered and set aside:
  at hundreds of rows a plain pass takes microseconds, so its speed-up is not worth its weight.

## 12. Getting started

1. Finish the security and precheck items of your plan first (`START-HERE.md`, Step 5).
2. Sort your document-only rules (section 5). The owner approves the catalog.
3. Copy the seed, rewrite its driving statement in the owner's words, and run it advisory (phase 1).
4. Add one row per rule you pay for, each naming its rule id.
5. Run the shadow for 7 days or 20 changes; read every disagreement (phase 2). A row that fires only on the wrong
   files is noise: fix the row and run the shadow again before it can become a hard stop (phase 3).
6. Ask the owner before each later phase.

---

## References

Forgy, C. L. (1982). Rete: A fast algorithm for the many pattern/many object pattern match problem. *Artificial
Intelligence, 19*(1), 17-37. https://doi.org/10.1016/0004-3702(82)90020-0

Frenchik, M. (2026). *Reactive harness engineering* [Unpublished concept and white paper]. Conceived November 24,
2026.

Object Management Group. (2024). *Decision model and notation (DMN)* (Version 1.5). https://www.omg.org/spec/DMN/1.5

Rizzi, M. (2026, April 7). Harness engineering: Structured workflows for AI-assisted development. *Red Hat
Developer*. https://developers.redhat.com/articles/2026/04/07/harness-engineering-structured-workflows-ai-assisted-development

**Credit.** Reactive Harness Engineering (RHE) was founded by Michael Frenchik. RHE, the Reactor, seeds, driving
statements and requirements channels are his concepts, added in this package as a feature layered onto harness
engineering. "Harness engineering" as a term is from Rizzi (2026); the hit policies are from DMN 1.5.
