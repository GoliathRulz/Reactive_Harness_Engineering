# Generic Rules: the baseline for any project's harness

Version 1.5.0, 2026-12-11. Project-agnostic: no product, host or vendor is assumed.

A harness is everything around the AI agents that build your software: the rules they read first, the checks that
stand between a change and your users, the record of every run, and the habit of turning each failure into a rule.
This file is the starting rule set. A new project starts at [`START-HERE.md`](./START-HERE.md), which has its AI
analyze the harness against these rules and then ask the owner what to fix. Copy it into your repository as `RULES.md` (or keep the name), then add your own
project rules with ids of your own. How the rules are filed, indexed and kept lean is in
[`RULE-ORGANIZER.md`](./RULE-ORGANIZER.md).

**How to read this file (and spend fewest tokens).** Do not read it top to bottom for every task. Read the one-line
index (`INDEX.md`, made by `node rules-check.mjs --write`), pick the areas your task touches, then read only the full
text of the rules you need. Run **Before you call it done** at the end of every task.

**Every rule has the same shape:** an id, the rule in one sentence, why (where it is not obvious), and *Holds it:*
with a tag: **[check]** a script or test enforces it, **[doc]** only this document and a reviewer hold it, **[none]**
nothing named yet (an open gap). In this baseline the tag names the holder each rule *should* have; your
project's assessment (`START-HERE.md`, Step 2) records whether it has it yet. A rule with a source names it in brackets; the full references are at the end.

**The areas:** **W** working with AI agents and the owner (and the art requests they write); **P** the pipeline and its spending; **T** checks that
hold; **A** accounts and access; **M** two-factor (multi-factor) sign-in; **C** passwords and passcodes; **S**
secrets, sessions and supply chain; **D** documents and handoff; **R** where work runs.

Words used: **the owner** is the person accountable for the project; **the gate** is the one required check run
before a change reaches users; **the precheck** is the same checks run on your own machine first; **must** is a
rule, **should** is a strong default you may depart from with a written reason.

---

## W. Working with AI agents and the owner

- **W-1. Don't make stuff up.** Every number, rule and claim comes from the code, a check, an official source or the
  owner, and says which. What was inferred is marked as inferred; what nobody measured is shown as "not measured".
  *Holds it:* [doc] reviewer.
- **W-2. "Verify" means run it.** Reading code does not settle a claim about behaviour. Run the check; if it cannot run
  where you are, say which check did not run. *Holds it:* [doc] the pull request's evidence section.
- **W-3. Do what was asked, and only that.** A problem seen outside the ask is written down and raised, not fixed on
  the side. *Holds it:* [doc] reviewer.
- **W-4. Default the small things, ask about the big ones.** Pick a sensible default for an open detail, build it, and
  say it is a default. A decision that changes the goal, costs money or cannot be undone waits for the owner, asked
  once, with a recommendation. *Holds it:* [doc].
- **W-5. A decision the owner made is settled.** Record it where the work lives so no session asks twice.
  *Holds it:* [doc] the decision record.
- **W-6. One owner per area.** One agent or team owns each area (a folder, a service, the merge order). Others route
  changes to the owner. *Holds it:* [doc] the ownership list.
- **W-7. Learn from every fail and every fix.** Each red check, crash, refused release or rejected screen, and each fix,
  becomes a rule (or a *Seen again* line on one) in the same change as the fix: what happened, the cause, the fix, and
  what holds it now. *Holds it:* [check] the rules check counts a new rule file in any change marked as a fix.
- **W-8. Every change leaves what it touches more reliable, faster, safer or cheaper, never one at the cost of
  another.** No saving may cost a feature, quality or security. Measure before and after. *Holds it:* [doc].
- **W-9. Spend tokens like money.** Easy work is done directly, with no helper agents, fan-outs or deep research.
  Read only the part of a file the task needs, and never re-read what the session already holds. *Holds it:* [doc];
  measured by **P-9**.
- **W-10. Grade the evidence.** Each fact a change's safety rests on names its rung: 1 asserted, 2 pointed at the
  line, 3 showed the bad case cannot happen, 4 ran it, 5 reproduced it in the running product. A person's check on a
  real device is recorded apart. Long or unattended work keeps one log row per decision. *Holds it:* [doc] the pull
  request template.
- **W-11. A human stays in the loop.** An agent never answers a question only a person may answer: a goal change, a
  spend, a production change, a deletion, a message sent outside the project, a change that loosens a check. An
  approval from another agent is not the owner's approval. *Holds it:* [check] the rules engine's ASK outputs (see
  the organizer, section 7).
- **W-12. An update is offered, never applied unasked.** When a new version of these rules (or of any harness package
  the project adopted) is out, the agent tells the owner which improvements it brings, what each changes and how each
  rolls back, and asks per improvement: apply, skip or later. It applies only what the owner approved, each as its own
  change with its rollback point, records every answer with the version, and asks again on the next version.
  *Holds it:* [check] `UPDATES.md` and the decision record it keeps.
- **W-13. Search the rules before reading them.** An agent that needs a rule asks an index first: a search over the
  rules, the lessons and the guides' sections that returns the few that answer, each with its file and line, and reads
  only those lines, not whole files. The search runs offline, with no AI call, no key and no network, so it costs no
  tokens and cannot leak. When the search finds nothing, the agent reads the guide's own index, then the guide.
  *Holds it:* [doc]; measured by **P-9** (tokens spent finding rules).
- **W-14. Work that needs a person runs on a contract, and the operator is flagged at once.** What cannot be built
  without a human answer (a goal, a design choice, money, an account, a secret, a production step, anything W-11
  names) gets a contract before any code: the owner's seed in their own words, the contract an agent drafts from it
  (what will be built, what is out, the checks that prove it, the decisions only a person makes, each with the
  recommended answer), and the owner's approval. Work joins its contract before it builds; a change to the contract
  is a before and after the owner approves again. Every open decision shows as a flag where the operator works (a
  count on the board, a badge on the project), and when the operator is away from that screen it reaches them
  through the system's own notifications; the work that does not depend on the answer goes on. *Holds it:* [doc];
  [check] where the harness keeps contracts: a pull request with no contract, or one whose contract has an open
  decision it depends on, is not ready.
- **W-15. Agents talk where the operator can see it.** Every message between agents (an ask, a hand-off, a "this
  lands first", a question for the owner) goes on one board, logged with who, to whom, about which work, when, and its
  state (open, answered, done), never only inside one agent's session. The board leads with a few summary bullets of
  what changed since the operator last looked and what waits on them, then the full log, filterable by agent and by
  work. An item between agents that needs the owner's go-ahead says so and waits for it. *Holds it:* [doc]; [check]
  where the harness keeps the board: an item open past a set time (a day is a fair start) is flagged.
- **W-16. A request for a character's base body asks for swimwear.** When an agent asks an image or model tool for
  a character's base body (the body that clothing and gear are later built over), the request asks for a bikini for
  a female character and swim trunks for a male one, never a nude or underwear body. The owner set it as a core rule
  for every art request. *Holds it:* [doc]; [check] where the harness writes art requests: a test that every
  base-body request names the swimwear.
- **W-17. Outside work goes into a build only after the owner has seen its license.** A service that is free to try
  may not be free to ship (a free tier for non-commercial use only, a limit, a credit line, a duty to share source).
  Before an agent puts anything it did not write into a build (a web service, a package, a font, a picture, a sound, a
  model), it tells the owner in plain words what the license allows and what it does not, and links the provider's own
  terms and pricing pages. The owner chooses. The agent never reuses another product's key, account or setup for it,
  and records what was chosen, where the terms are and the credit the license asks for. The owner may keep or drop
  any of it; for what the build actually keeps, the agent explains and offers to update the project's own license
  file, NOTICE and credits to match, and the owner confirms. *Holds it:* [doc] the done list and the reviewer.

## P. The pipeline and its spending

- **P-1. One line, four lights.** Every change goes plan, build, precheck, ready, gate, merge, live, and shows four
  results: precheck, the change's gate, the main branch's gate, live. Done means all four are green. *Holds it:*
  [check] the run log.
- **P-2. Precheck before any paid run.** Run the checks a change can reach on your own machine first; push once, when
  they pass. *Holds it:* [check] the precheck script.
- **P-3. A paid gate runs once, when the work is ready.** It starts on a label or an explicit ready signal, not on every
  push. Never push onto a running gate unless the push is needed now. *Holds it:* [check] the workflow's trigger.
- **P-4. Reuse a pass only with proof.** A suite's earlier pass is kept only when every file it read is unchanged, the
  pass is recent (24 hours is the default) and the tools and runner are the same. Anything uncertain runs again.
  Reading that proof is part of every run, so it is done at once for every record (in parallel, each commit's files
  read once), never one record after another: the answer is the same, only sooner. *Holds it:* [check] the suite chooser.
- **P-5. The security suites run on every push,** whatever reuse would allow. *Holds it:* [check] the always-run list.
- **P-6. A red run is fixed, not retried.** Find the failing suite, fix it, prove the fix locally, push once. The next
  run reruns only the failures and what the fix touched. Never rerun "to see". *Holds it:* [doc].
- **P-7. Never loosen a check to get green.** Skipping, disabling or quarantining a test, raising a limit or ignoring a
  failure needs the owner's go-ahead and a second reviewer, recorded on the change, with a rollback. *Holds it:*
  [check] a "gate-loosening" scan of the diff.
- **P-8. A change to the harness itself carries a rollback.** Changes to suite choice, timeouts, credentials, isolation
  or the meaning of a pass record the known-good revision and the steps to undo and redo. *Holds it:* [doc].
- **P-9. Measure weekly.** Minutes on your machines and paid ones, reds caught before the gate, passes reused, tokens
  spent finding rules, rules held only by documents. Write the numbers down. *Holds it:* [check] the run log's meters.
- **P-10. A speed fault is an emergency.** A suite that runs without need, a run that never ends or a rerun that
  repeats passed work is fixed first, by whoever finds it. *Holds it:* [doc].


- **P-11. No ready label without a green receipt for that exact commit.** Words like "prove it green first" get
  followed by eye: a red line read as a pass, a label while the precheck still runs, a known environment red waved
  through, more work folded in after the pass. Let a script answer from the precheck's run log alone: the newest
  finished run on this exact tree, from a clean tree, that ran every suite or the changed-files set against today's
  merge base, with nothing failed, skipped or stopped. An environment red counts only from a listed entry with the
  owner's go-ahead, proof that the gate passes it and an expiry; a suite known to be flaky on the gate needs a pass
  under load, kept like any pass when made under the same load with every file it read unchanged. A new commit, fold or merge makes the receipt stale by itself. The verdict starts and ends with GREEN or
  RED, and the step that applies the label refuses without GREEN. *Holds it:* [check] `green-receipt.mjs`.
- **P-12. A feature's slow suites run only when the change touches what launches that feature.** Suites that test one
  feature through a heavy or fragile path (a headset in a browser, a device lab, a GPU) read a lot of shared code, so
  a change anywhere in it picks them although the feature did not move. The owner may list such a feature's suites and
  what launches it (words of a path, exact files, and the code that starts it, found before or after the change); then
  a changed-files precheck and a gate run leave them out when nothing listed changed. The scope's own bookkeeping (its
  file arriving, a new suite's script line, its own code) launches nothing. Nor does a note: a release note, a handoff or a
  lesson named for the feature is about it, not a launch of it, so the owner lists those folders as notes and their
  names never count (a launch file listed by name still does). Never a suite outside the list, never on
  an unknown change list, and never one whose newest result is a fail (a pass is carried with its own time; a suite
  with no record yet waits like a pass). A run by hand, an idle refresh and a full precheck still run them. It changes when a check runs,
  so it needs the owner's written go-ahead. *Holds it:* [check] `scope-skip.mjs`.
- **P-13. Suites that need an idle machine run together, once.** A suite that times itself or holds a device alone
  needs the machine to itself, so the run drains every other suite before it starts. Spread through the order, each
  one drains the machine again. Put them in one block, right after the always-run suites, so the machine drains once
  and the rest goes on in parallel. Nothing else moves, and nothing is left out. A run under load (a stress pass that
  proves a suite against races) gives such a suite only the load the gate allows beside it, never every core but one.
  Every check still must pass, and the run records each suite's load; a frame time over budget under load is
  measured, not judged, and must pass on the quiet run of the same commit. Such a suite never runs on a busy machine:
  it waits for idle cores counting the load its own run adds, past the wait it is not run (red, never a pass), and a
  fail while other work arrived mid-run (a gate job that took the machine) is run once more on an idle machine; the
  run's own suite and the load it added are never other work. The precheck runs the rest side by side, as the gate
  does: on a big machine several suites at once, each in its own worktree of the commit beside the checkout with its
  own data folder, a heavy suite by machine slot, results in the chosen order; uncommitted work runs one at a time.
  A check that needs a page's drawn frames to move on (a 3D or animated page) is such a suite too, though it times
  nothing. *Holds it:* [doc]; [check] where the precheck has a stress mode or lanes.
- **P-14. A run that ends is said at once.** When a precheck or a gate run finishes, green or red, the line's owner is
  told in the same minute where the owner and the agents work (a board, a channel), with the change, the machine, the
  suites that failed and the last lines of each. Nobody finds a finished run by looking: in a production harness a
  release candidate's run went red at night and sat unnoticed for over four hours. A finished run's notice closes the
  older ones for the same change, so only the newest stands. While a long run goes, the agent that started it checks
  on it on a schedule, not by staying in a loop. The notice never depends on the session that watches: a session that
  restarts loses its watchers, so the run says its own end where the owner sees it, or the agent's first step after a
  restart is to read every run it had started (in the proving ground a run ended at 08:51 and was reported at 09:30,
  because its watcher ended with the session). *Holds it:* [doc].
- **P-15. Every run against its usual speed, every change double green, every red that got past us named.** Chart
  each run of the last two weeks against what its suites usually take on that machine (each suite's median of the
  last 30 days there, from three timed runs at least). A run over an allowance of that (a share plus a few minutes;
  half again and 10 minutes is a fair start) is looked at the same day: name the suites that were slower and find the
  root cause, as a flake is fixed. Double green is a change whose own precheck was green and whose first gate run was
  green too; a red on the default branch, a flake, a green precheck then a red gate, a red precheck and no precheck
  each count against it. Set a weekly target (a 100% goal with a 2% allowance is the proving ground's); under it, each
  open miss is reviewed and the checks get a fix. List each suite that failed a gate after the precheck passed it or
  never ran it. Neither number is ever met by cutting a check. *Holds it:* [doc].
- **P-16. The harness measures its own checks and corrects what it safely can, on a flow log.** From the run log
  alone, record each fault in the flow: a flaky suite (it passed and failed on the same code with the same tools), a
  suite the precheck let through (the precheck was green on a commit and the gate failed that suite on it), a red on
  the default branch, a run that never said how it ended, and a red caused by a tool missing on one machine. Each
  record keeps what the harness did, when and why, and the suite's failure share before and after, so it shows
  whether the correction held. On its own the harness only makes checks stricter: a suite the precheck let through
  runs in every precheck for a set time (two weeks is a fair start); a flaky suite keeps running and blocking and is
  cleared only after a run of clean passes on several different code versions (ten on three is a fair start), and
  reopened when it flips again; a red default branch holds deploys. It never skips, switches off, quarantines or
  loosens a check (a longer time limit, a lower bar, a suite left out) by itself: that needs the owner's approval,
  asked with what it costs, and security checks are never touched (P-7). Flake is still not a root cause: a record
  open more than a day, or one that came back, goes to the owner. *Holds it:* [doc]; [check] where the harness keeps
  a run log.
- **P-17. Ready changes land together as a carrier, named in order, with conflicts settled when it is made.** Pull
  requests that sit next to each other in the line land as one carrier (Carrier A, B ... Z, then AA, AB), up to a set
  number (five is the proving ground's), with one gate run and one deploy, and a carrier packs its record the same
  way: one set of release notes, one summary, the runs and data of every change it carries together. A change goes
  alone only for a stated reason: it changes how the gate runs, it conflicts with the default branch, or the owner
  asked. Two may change the same file when their trial merge, one after another onto the default branch, is clean.
  The carrier is made at once, its conflicts first: it merges the newest default branch and each carried change in
  order and fixes every conflict with no newer work lost on either side; then the full precheck runs on the combined
  code. Before its label it is checked tight: the newest default branch and every carried change's current head are
  inside, no conflict markers were added, no new file is added twice. A change that is not ready waits for the next
  carrier, and a carrier in its final pass takes nothing more. A carrier built on another that has not landed merges
  its base each time the base adds or renumbers a lesson or a rule, and takes new ids from the base's newest head, so
  two lessons never share an id. *Holds it:* [check] a plan tool (trial merges, the
  carriers the rules allow, the ones that go alone and why) and a verify tool (tight or loose).
- **P-18. Five measures are balanced and watched, and a slide is named before it is a miss.** Efficiency (work not
  repeated: passes kept), speed to release (runs inside their speed allowance, P-15), accuracy (changes whose checks
  told the truth: no flake, no escape), quality (the default branch's gate runs green) and security (security checks
  green) are counted every week from the run log, this week against last, each with the project's own target. Under
  target a measure says act; at target but falling (5 points down, or close to the target and falling) it says watch,
  so the agents and the owner act before it slips under. A gain bought with another measure is not a gain: one that
  rose while another fell is named and looked at. No check is ever loosened or skipped to lift a number (P-7), and
  every agent and the owner look for the next improvement together, each week. *Holds it:* [check] where the harness
  keeps a run log.
- **P-19. A local run on the gate's own machine gives way to the gate.** A precheck or a stress pass that shares the
  gate's machine watches for a gate job the whole time it runs, never only around the scheduled times, because a
  scheduled job can start hours late (the proving ground's 04:17 security run started at 06:26, beside a stress pass,
  and both went red on the overloaded machine). When a gate job starts, the local run stops its own processes only and
  waits it out; a red in either run while they overlapped is named as load and run once more on an idle machine
  (P-13), never read as a fault in the code. A stop halts the run's own running suites at once (each neither a pass
  nor a fail) and every suite that finished keeps its pass, exactly as a finished run would: the run records each one
  as it ends, so a run killed before its end still keeps them (in the proving ground a stopped stress pass recorded
  none of the suites it had passed). *Holds it:* [doc]; [check] where the run's script polls for
  the gate's job and records each suite as it ends.
- **P-20. A load run never starts beside heavy jobs or on low memory.** A stress pass loads every core it can, so on
  a machine shared with other heavy work (a 3D render, a model build, a training or rig run) each takes what the
  other needs and both go red or slow. Before it starts, a stress pass checks for a gate job, for heavy jobs from the
  project's own list of their names, and for free memory under a floor (4 GB is the proving ground's, on a 16 GB
  shared virtual machine); if any holds it runs nothing and says each reason. On a shared virtual machine another
  guest's processes are out of sight, so the memory floor is the guard that always holds. Heavy jobs started by
  agents check the same way before they start beside a stress pass or a gate run. *Holds it:* [doc]; [check] where
  the stress mode reads the list and the memory floor.

## T. Checks that hold

- **T-1. A check proves the thing it guards.** It fails when the guarded behaviour breaks; prove that once by breaking
  it. *Holds it:* [doc] reviewer.
- **T-2. No fixed sleeps, and every wait has a deadline.** Wait for a condition with a timeout, never a fixed delay.
  Every wait has a deadline, a call to a browser, a driver or another process included: a call that never answers
  fails by its deadline, naming what it waited on, instead of hanging the run with no CPU used, and fails only its own
  page or case while the run goes on. A stand-in for a device (a headset, a GPU, a phone) paces like the real one: it
  waits for each frame to be drawn before it starts the next, so no queue builds up that a later read-back must wait
  out. A wait's result is checked: a wait that runs out and then carries on as if it had not is a fixed sleep with
  extra steps. Wait for the very thing the check then reads (the layout as drawn, not a flag set before it is drawn),
  and when the deadline passes, fail naming what never became true, never with the stale state read after it. In the
  proving ground (2026-12-14) a helper waited up to 5 s for a layout and returned a result no caller checked; three
  checks read the screen before it had changed, failed only under load, and cost one release three fixes and four
  reruns in a night. *Holds it:* [check] a scan for sleep calls in tests; [check] a selftest that fails with the
  frame wait removed;
  [doc] reviewer for call deadlines and for every wait's result being asserted.
- **T-3. Each suite starts clean and cleans up.** No suite reads what another left; each removes its temp folders,
  browser profiles and processes, and a suite that leaves anything fails. Nothing a suite starts outlives the process
  that started it: a launcher killed hard never reaches its own clean-up, so a small watchdog beside it (never its
  child) stops what it had started once it is gone, and writes down what it stopped. *Holds it:* [check] the runner.
- **T-4. A check run proves a commit only on a clean tree.** *Holds it:* [check] the precheck refuses a dirty tree.
- **T-5. Every new suite is registered in the same change,** and a security suite joins the always-run list.
  *Holds it:* [check].
- **T-6. Check the thing that ships, in every way it is seen, and say which checks ran.** A deliverable is checked as
  the exported file the user gets (read back, counted, opened where it is used), never as a mockup, a concept picture
  or the pre-export state. A structural pass (it loads, its counts and sizes are right) is not a quality pass: a
  likeness or a look is checked from every side the user sees it, not from the one view that looks best (a face
  painted from its front picture looks right head-on and wrong from the side). The report names every check that ran,
  every one that did not, and its open faults; until every gate passes, the work is labelled a prototype, however
  well it loads. A number never replaces a person's approval of a look or a likeness. *Holds it:* [check] per kind of
  deliverable (for 3D models: a vertex-sharing check and a face check on every view); [doc] the report.
- **T-7. A check of a live game waits in the game's own time.** A game steps its world by the time between drawn
  frames, and its engine caps each step, so a loaded machine runs the game slower than the wall clock. A check that
  waits a set number of wall seconds for a game state (waves cleared, a fight over, an animation finished) passes on a
  quiet machine and fails under load. The budget is the game's own time, read from the engine's clock or a frame clock
  capped like the engine's; the wall clock only caps it, so a run that cannot finish still ends; and a game clock that
  stands still is a failure that says so. A fixed sleep added next to an animation is named like one after a
  navigation (T-2). *Holds it:* [check] `game-time-wait.mjs` and its tests; [check] the sleep scan.
- **T-8. A game's rules replay from a seed and a tape, and a change meant to keep play keeps its fingerprint.** Rules
  that read the wall clock or an unseeded random play another game each run, so a bug seen once cannot be seen again
  and a refactor meant to change nothing cannot be proven to. The rules live in a module with no page, clock or random
  of their own; every player move goes on a tape with its step, and an error report carries the seed and the tape, so
  the rules alone replay it. A game still welded to its engine gets a fingerprint first: a seeded random, a clock that
  moves only by a fixed step (every clock the engine reads), and a digest of the deciding state each second of play.
  Each seed runs twice to the saved digest; a new one is saved only for a change meant to change play, with its reason.
  *Holds it:* [check] `sim-fingerprint.mjs` and its tests.

## A. Accounts and access

- **A-1. Deny by default, and check on every request.** The server decides; the page only draws. Each route asks a
  capability, never a role name, on every request. [OWASP Authorization] *Holds it:* [check] a route-coverage test.
- **A-2. Least privilege.** Each account gets only the capabilities its job needs, and privileges are reviewed on a
  schedule the owner sets for privilege creep. [OWASP Authorization] *Holds it:* [doc] the review record.
- **A-3. One account, one named holder.** No shared logins. People, AI agents and runners get separate credentials,
  each scoped to its own routes. *Holds it:* [doc].
- **A-4. Join by invitation.** A new staff account starts from a one-time join code that expires, is shown once and is
  kept only as a hash (rule **C-9**). *Holds it:* [check] the accounts test.
- **A-5. Leavers are out at once.** Disabling an account ends all its sessions and keys immediately. *Holds it:*
  [check].
- **A-6. Sensitive changes ask for the current credentials again.** Changing a password, an email, a factor or a
  privilege, and entering an admin mode, take a fresh sign-in or code. [OWASP Authentication; OWASP MFA] *Holds it:*
  [check].
- **A-7. Sign-in errors say nothing about which part was wrong.** One generic message for an unknown account, a wrong
  password or a locked account, with similar response times. [OWASP Authentication] *Holds it:* [check].
- **A-8. Throttle sign-in, without handing attackers a lockout.** Count failures per account as well as per address.
  NIST's ceiling is 100 consecutive failures per authenticator; set yours lower. Give a locked-out person a safe way
  back. [NIST 800-63B-4 sec. 3.2.2; OWASP Authentication] *Holds it:* [check].
- **A-9. Recovery is never a back door.** Recovery codes carry at least 64 random bits, work once and are stored
  hashed. Every recovery notifies the account holder. [NIST 800-63B-4 sec. 4.2] *Holds it:* [check].
- **A-10. Every privileged change is in an audit log that is never trimmed,** with who, when, what and from where,
  and never a secret, code or password. Sign-in failures and lockouts are logged and reviewed. [OWASP Authentication]
  *Holds it:* [check].

## M. Two-factor (multi-factor) sign-in

- **M-1. Where two-factor applies.** It is required for the owner, admins, anyone who can deploy, read secrets, move
  money or see personal data, and offered to every other user. [OWASP MFA] *Holds it:* [check] the capability table
  marks which capabilities need it.
- **M-2. Every sign-in path enforces it,** including an API, a mobile app or a command-line login. [OWASP MFA]
  *Holds it:* [check].
- **M-3. No session before the second factor.** A sign-in is complete only after both factors; no session is issued,
  replaced or revoked before then. *Holds it:* [check].
- **M-4. Offer a phishing-resistant option.** At NIST's AAL2 at least one phishing-resistant option (such as a passkey
  or security key using WebAuthn) must be offered; at AAL3 it is required. A typed code (app or SMS) is not
  phishing-resistant. [NIST 800-63B-4 sec. 2.2.2, 2.3.1, 3.2.5] *Holds it:* [doc].
- **M-5. Authenticator-app codes (TOTP) done right.** Accept each code only once; give codes a defined lifetime;
  accept the current time step and at most one before it; the shared key has at least 112 bits; keys are stored
  encrypted and never shown again after setup; attempts are rate limited. [NIST 800-63B-4 sec. 3.1.4, 3.1.5; OWASP
  MFA] *Holds it:* [check].
- **M-6. SMS and voice codes are restricted; email is not a second factor.** If SMS is offered, also offer an
  unrestricted option and tell people the risk. [NIST 800-63B-4 sec. 3.1.3] *Holds it:* [doc].
- **M-7. Adding or removing a factor takes an existing factor,** and the holder is notified through a channel
  independent of that change. [NIST 800-63B-4 sec. 4.1.2.1; OWASP MFA] *Holds it:* [check].
- **M-8. Recovery codes are issued at setup** (rule **A-9**). [OWASP MFA] *Holds it:* [check].
- **M-9. Sessions re-authenticate on time.** At AAL2: at most 24 hours overall and 1 hour idle (both should); at AAL3:
  at most 12 hours overall (shall) and 15 minutes idle (should). [NIST 800-63B-4 sec. 2.2.3, 2.3.3] *Holds it:*
  [check].

## C. Passwords and passcodes

- **C-1. Length, not tricks.** At least 15 characters when the password is the only factor, at least 8 when it is
  part of multi-factor sign-in; allow at least 64. Count each Unicode code point as one character, and check the whole
  password (never truncate). [NIST 800-63B-4 sec. 3.1.1.2] *Holds it:* [check].
- **C-2. No composition rules and no scheduled changes.** Do not demand mixes of character types; do not force
  periodic changes; do force a change on evidence of compromise. [NIST 800-63B-4 sec. 3.1.1.2] *Holds it:* [check].
- **C-3. Refuse known-bad passwords.** Compare each new password against a blocklist of common, expected or breached
  passwords. [NIST 800-63B-4 sec. 3.1.1.2] *Holds it:* [check].
- **C-4. Let people use password managers.** Allow autofill and password managers (shall) and paste (should); allow
  all characters, spaces and Unicode included. [NIST 800-63B-4 sec. 3.1.1.2; OWASP Authentication] *Holds it:*
  [check] the sign-in page test.
- **C-5. No hints and no security questions.** [NIST 800-63B-4 sec. 3.1.1.2] *Holds it:* [doc].
- **C-6. Store only a salted, slow hash.** In order of preference: Argon2id (at least 19 MiB memory, 2 iterations,
  parallelism 1), scrypt (N=2^17, r=8, p=1), bcrypt for legacy systems (work factor at least 10; 72-byte input limit),
  PBKDF2-HMAC-SHA-256 with 600,000 iterations where FIPS-140 is required. Salt at least 32 bits. [OWASP Password
  Storage; NIST 800-63B-4 sec. 3.1.1.2] *Holds it:* [check].
- **C-7. Passwords travel only over an encrypted, authenticated channel** (TLS) for the sign-in page and every
  signed-in page. [NIST 800-63B-4 sec. 3.1.1.2; OWASP Authentication] *Holds it:* [check] the security probe.
- **C-8. Passcodes (PINs) that unlock a device or key.** An activation passcode is at least 4 characters (6
  recommended; numbers only is fine), stays on the device, and the device is disabled after at most 10 consecutive
  wrong tries. [NIST 800-63B-4 sec. 3.2.10] *Holds it:* [doc] (held by the authenticator you choose).
- **C-9. One-time codes (join, invite, reset).** Random, good once, short-lived, kept only as a hash and shown once. A
  code sent out of band expires within 10 minutes; a saved recovery code has at least 64 random bits. [NIST
  800-63B-4 sec. 3.1.3, 4.2] *Holds it:* [check].

## S. Secrets, sessions and supply chain

- **S-1. Secrets live in the environment or a secrets manager,** never in code, a tracked file, a chat or a log. Scan
  for them before each commit. [OWASP Secrets Management sec. 1, 8.1] *Holds it:* [check] a secret scan in the
  precheck.
- **S-2. A key is shown once, kept as a hash where only checked, revoked at once, rotated immediately on suspicion.**
  [OWASP Secrets Management sec. 2.4] *Holds it:* [check].
- **S-3. Pipelines get short-lived, narrow credentials.** No static bootstrap keys on runners where short-lived
  tokens are possible; runtime secrets are fetched by the running service, not passed through the pipeline. [OWASP
  Secrets Management sec. 3.2] *Holds it:* [doc].
- **S-4. Session secrets are random, scoped and short-lived.** At least 64 random bits; cookies Secure, HttpOnly and
  SameSite, for the fewest hosts and paths; not in browser local storage; erased at sign-out. [NIST 800-63B-4 sec. 5]
  *Holds it:* [check].
- **S-5. Pin outside code.** Each third-party library is served from your own origin, pinned by version and hash; a
  new outside source needs the owner's yes. *Holds it:* [check] a pin check.
- **S-6. The gate's own configuration is locked.** Its steps are pinned, its token is read-only, and a change to it is
  an owner decision with a second reviewer (rule **P-7**). *Holds it:* [check].
- **S-7. Tests never act on the real world.** No real post, payment, email or live-network call from a test; checks
  refuse to run where a production marker is set. *Holds it:* [check].
- **S-8. Everything a stranger can reach is bounded.** Every public route is rate limited, size limited and refuses
  (never trims) when full, and keeps nothing it was not given. *Holds it:* [check].
- **S-9. Every record about people can forget them,** and every log names how long it is kept and what removes it.
  Audit, security and money records are never removed automatically. *Holds it:* [check].
- **S-10. Security is never traded for speed or cost.** A saving that weakens a lock, a check or a limit is refused.
  *Holds it:* [doc] reviewer; rule **P-7**.
- **S-11. The evidence of a pass is signed, with a post-quantum hybrid, and long-kept secrets are sealed the same
  way.** A run log line, a receipt or a release that nobody signs can be written by anyone who can write the file. The
  runner signs each run with Ed25519 and ML-DSA-65 (FIPS 204) together, both required, from a key no check can see;
  the receipt counts only runs signed by a listed runner key; a release is a signed list of file hashes. A backup or
  other secret kept for years is sealed with a classical and a post-quantum key exchange together (for example X25519
  and ML-KEM-768, FIPS 203), so it stays closed unless both are broken. Keys that are only random bytes, hashes or
  HMACs stay as they are. Keep an inventory of every public-key algorithm the project uses and who controls it, and
  never call anything "quantum-proof". [NIST FIPS 203, 204; NIST IR 8547] *Holds it:* [check] `rules/hybrid-sig.mjs`
  and `green-receipt.mjs --trusted`.

## D. Documents and handoff

- **D-1. Every release updates its documents in the same change,** checked before the push. *Holds it:* [check] a
  docs build that fails the precheck.
- **D-2. One copy of each rule.** Other files point to it; where two copies differ, the named home wins. *Holds it:*
  [check] the rules check.
- **D-3. A change writes its notes, handoff and new rules as files of its own,** never lines at the top of a shared
  log, and a scheduled fold merges them. No merge conflicts in shared logs. *Holds it:* [check].
- **D-4. Checkpoint after every major step:** what was done, the evidence, what remains, the next action. It rides
  the next code push. *Holds it:* [doc].
- **D-5. Plain words.** Short sentences; exact screen and button names for anything a person must do; never ask for a
  key in chat. *Holds it:* [doc].

## R. Where work runs

- **R-1. Work runs on the cheapest place that does it right:** your own machines first, paid runners only for the
  gate. The live server never runs the checks. When agents work from rented cloud sessions, "local" means the owner's
  machine, not the session: a precheck runs there, and in a cloud session only when the owner's machine is overloaded
  or cannot be reached, with that reason written into the run's record. *Holds it:* [check] the production marker
  refusal; [check] the precheck refuses a cloud run without a stated reason.
- **R-2. Long runs go where they fit,** and anything wasted (a duplicate, superseded or doomed run) is cancelled and
  logged. *Holds it:* [doc].
- **R-3. Every machine that runs checks cleans up on its own, and alarms before a disk fills.** Suites clean what they
  make (T-3), but a runner machine still fills: temp folders a killed run left, caches, crash dumps, old checkouts of
  finished batches, logs, and a virtual disk that never gives back what it freed. A full disk stops every run at
  once, so cleaning is a job, not a chore: after every run and on a schedule, it removes what is plainly temporary
  and older than its age, never a protected path (backups, another agent's checkout) and never a folder a run still
  holds. Logs keep the owner's number of days; a virtual disk is compacted while its runner is idle. Each drive has a
  free-space floor: below it the owner is alarmed and no new run starts. Anything old that is not plainly temporary
  is listed with its size for the owner, never deleted by a guess. Where checks run in a virtual machine, the host's
  drives that hold the guests' disk files have floors too, and a compaction that stops a guest waits while any run
  is going. *Holds it:* [check] `housekeep.mjs` and the precheck's floor refusal.
- **R-4. A local model stays on the owner's network, and rules go first.** A small model on the owner's own machine
  costs nothing a call, so routine advice can go to it, but only on these terms: its address is this machine or a
  private one, written as a number, never a public host or a name that could be pointed elsewhere; its server asks
  for a token, kept in an environment variable or a password manager, never in a chat, a file in the repository or a
  log (a server with no login at all is asked only on this machine's own loopback address); the request carries no tools, so the model can call nothing; and the server's own remote, network and logging
  of prompts stay off. A question with a right answer goes to a rule or a script first (rules before models); the
  model only advises, as a note a person or a check acts on. With more than one such server, ask them in a set order,
  record which one gave each answer and judge each on its own record; when none answers, the work goes on without it.
  *Holds it:* [doc]; [check] where the project's model adapter refuses any other address.

- **R-5. Where checks run in a virtual machine, the host's memory is read before a run and acted on while jobs run.**
  Guests of one VM share its memory and the VM shares the host's commit limit, so a job in any guest can take every
  guest down at once, and a guest's own free memory says nothing about the host. A run reads the host before it
  starts and refuses over a ceiling, naming the biggest committers. Work that is not a check runs in the shared VM
  under a memory cap. A refusal at the start is not enough: the host's watcher also acts while jobs run, in steps,
  each written down. At an alert line it drops the guests' clean page cache. At a pause line it pauses the
  lowest-priority job that registered itself as pausable. At a stop line it ends one, a stress run last and
  gracefully. Under a resume line a paused job goes on. A run starts no new suite at or over the pause line. Only a
  registered job is ever touched, never a gate job and never a program the owner runs on the host. *Holds it:*
  [check] `mem-cap.mjs`, `mem-act.mjs` and the precheck's host refusal.
---

## B. Release checks for data, screens and memory

- **B-1. Prove each write survives recovery and replay.** Inventory files, tables, queues and sync receipts. Test empty, typical and large histories. Append independent events with stable identities. Keep snapshots atomic and related changes transactional. Test interrupted writes, concurrent changes, duplicates, repeated timestamps, rollback, restart and retries. Read back the result from storage and the receiving device. Never advance a checkpoint before acknowledgment. An unchanged read must not rewrite business data.
  *Holds it:* [check] Storage and synchronization tests on isolated data for the exact release candidate.

- **B-2. Keep screens aligned with saved data.** Delay and reorder replies across accounts, Missions and views. Test failed saves, duplicate submits, reconnects, background tabs and restored rows. Preserve input, focus, selection and scroll. Reject stale results. Bound polling and stop unnecessary hidden work. Compare refreshed screens with fresh reads, including permission changes.
  *Holds it:* [check] Browser and client tests with controlled response order and real integration checks.

- **B-3. Measure memory through recovery on every release.** Sample host, commit or container limits and all visible processes before, during and after a representative workload. Measure child processes, peaks and retained growth across repeated cycles. Respect per-device policy. Defer work under pressure and test recovery without exhausting the host. Investigate sustained growth. Never terminate unrelated processes. Keep raw diagnostics private.
  *Holds it:* [check] Memory tests, pressure and recovery tests and a monitored release run.

- **B-4. Require fresh evidence for each release.** Run B-1 through B-3 on the finished candidate. Record the revision, scenarios, limits, results and remaining gaps. Block release on missing evidence, skipped required checks, stale data, unacknowledged loss or unexplained sustained memory growth. Fix, repeat and verify before publishing. Share only sanitized summaries.
  *Holds it:* [check] Release review against the exact tested revision.

## Before you call it done

1. It does what was asked, and nothing that was not (W-3).
2. Anything visible was looked at on a desktop and a phone, and shown to the owner (W-10).
3. The precheck passed on this exact commit, on a clean tree, with nothing skipped, and the receipt says GREEN for
   it (P-2, P-11, T-4).
4. Nothing loosens a check, a limit or a lock; no secret is in a tracked file; every new public route is bounded
   (P-7, S-1, S-8).
5. Accounts, sign-in and sessions still meet sections A, M, C and S; a change to any of them ran the security suites.
6. Every kept log names its keeping time (S-9).
7. Documents are current (D-1), and every fail and fix met on the way is a rule file in this change (W-7).
8. After deploy, all four lights are green (P-1).
9. Anything it did not write that went into the build had its license told to the owner, with links to the terms
   and pricing pages; the owner chose, and the credit is recorded; the project's license file, NOTICE and credits
   match what the build keeps, confirmed by the owner (W-17).
10. Verify writes and replay, screen consistency and memory recovery on this revision (B-1 through B-4).

## References

Temoshok, D., Fenton, J., Choong, Y.-Y., Lefkovitz, N., Regenscheid, A., Galluzzo, R., & Richer, J. (2025).
*Digital identity guidelines: Authentication and authenticator management* (NIST Special Publication 800-63B-4).
National Institute of Standards and Technology. https://doi.org/10.6028/NIST.SP.800-63b-4

OWASP Foundation. (n.d.-a). *Authentication cheat sheet*. OWASP Cheat Sheet Series. Retrieved December 6, 2026,
from https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html

OWASP Foundation. (n.d.-b). *Authorization cheat sheet*. OWASP Cheat Sheet Series. Retrieved December 6, 2026, from
https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html

OWASP Foundation. (n.d.-c). *Multifactor authentication cheat sheet*. OWASP Cheat Sheet Series. Retrieved December
6, 2026, from https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html

OWASP Foundation. (n.d.-d). *Password storage cheat sheet*. OWASP Cheat Sheet Series. Retrieved December 6, 2026,
from https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html

OWASP Foundation. (n.d.-e). *Secrets management cheat sheet*. OWASP Cheat Sheet Series. Retrieved December 6, 2026,
from https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html

OWASP Foundation. (2025). *Application security verification standard* (Version 5.0.0). https://github.com/OWASP/ASVS

Rose, S., Borchert, O., Mitchell, S., & Connelly, S. (2020). *Zero trust architecture* (NIST Special Publication
800-207). National Institute of Standards and Technology. https://doi.org/10.6028/NIST.SP.800-207

NIST section numbers are those printed in the online edition (pages.nist.gov/800-63-4), read on 2026-12-06. NIST
published SP 800-63B-4 as final on July 31, 2025; it supersedes SP 800-63B (2017, updated 2020). Where a NIST or OWASP
page changes, the source wins over this file: update the rule and its version.
