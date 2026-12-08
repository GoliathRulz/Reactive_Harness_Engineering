# Release notes

For people and for AI agents. Newest first. Each version lists its improvements, each with an id, so an agent can
offer them one by one and record the answer (`rules-package/UPDATES.md`). The current version is in [`VERSION`](./VERSION).

Every entry says, per improvement: **What** changes, **Why**, **Apply** (what to copy or change), **Rollback** (how to
undo it), and **Owner decides** (what needs a person). An improvement never removes a check, a rule or a review
(RHE is additive).

## 1.2.0, 2026-12-08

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

### Also in 1.2.0

- 74 rules (was 73), 50 held by checks. README and the overview PDF name the new script.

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
