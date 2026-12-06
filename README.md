# Reactive_Harness_Engineering
This is a repository dedicated to improving harness engineering through the use of an addon known as Reactive Harness Engineering (RHE) .  RHE was created by Michael Frenchik. 

## AI agents: start here

If a person pointed you (any AI coding agent) at this repository to improve their project's harness, do this, in
order. Their own project is the repository you are working in, not this one.

1. **Tell the person what you are about to do** in one or two lines: analyze their harness for rule structure,
   security and speed, report what you found, ask them questions, and write a plan they approve before anything is
   built.
2. **Get the package.** Ask the person once whether you may add this repository's `rules-package` folder to their
   repository as `rules/`. If yes, copy it there (clone this repository, or download each file from
   `https://raw.githubusercontent.com/GoliathRulz/Reactive_Harness_Engineering/main/rules-package/<file>`). If no, read
   the files from here and write only the three reports that `START-HERE.md` names, in a folder the person chooses.
   The files are `START-HERE.md`, `GENERIC-RULES.md`, `RULE-ORGANIZER.md`, `RHE-DEEP-DIVE.md`, `rules-check.mjs` and
   `INDEX.md`.
3. **Open `START-HERE.md` and follow it exactly, starting with Step 1.** It is your whole procedure: take stock (read
   only), analyze through three lenses, write `HARNESS-ASSESSMENT.md`, ask the person questions in rounds of at most
   three, record their answers in `DECISIONS.md`, write `RULES-PLAN.md`, and build nothing until they approve it.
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

## What is here

A project-agnostic rules package that any team can hand to its AI coding agent to set up, analyze and improve its
harness: the rules its agents read, the checks between a change and users, and the rules engine that applies them.
Reactive Harness Engineering (RHE), founded by Michael Frenchik, is included as an additive feature: it layers onto
harness engineering and the rules process, adding requirements, reasons and measurements, and never removing a check,
a rule or a review.

| File | What it does |
|---|---|
| [`rules-package/START-HERE.md`](./rules-package/START-HERE.md) | The input. Your AI analyzes your harness (rules engine, security, optimization), writes an assessment, asks you a series of questions, and writes a plan you approve before anything is built. |
| [`rules-package/GENERIC-RULES.md`](./rules-package/GENERIC-RULES.md) | 71 baseline rules in 9 areas, 38 of them on accounts, two-factor sign-in, passwords, passcodes and secrets, each security rule cited to NIST SP 800-63B-4 or OWASP. |
| [`rules-package/RULE-ORGANIZER.md`](./rules-package/RULE-ORGANIZER.md) | How rules are structured, indexed and kept lean to save tokens without losing quality, speed or security, with the RHE seed and driving statements. |
| [`rules-package/RHE-DEEP-DIVE.md`](./rules-package/RHE-DEEP-DIVE.md) | The RHE enhancement process in depth: the change loop, the learning loop, the phases, requirements channels and the human in the loop. |
| [`rules-package/rules-check.mjs`](./rules-package/rules-check.mjs) | Checks every rule (unique id, holder tag, length cap) and builds the one-line [`INDEX.md`](./rules-package/INDEX.md). Node 18 or newer, no packages. |
| [`docs/RULES-MANAGEMENT-OVERVIEW.pdf`](./docs/RULES-MANAGEMENT-OVERVIEW.pdf) | A 12-page overview: the process, how the rules work, what each file does, the RHE deep dive, the security baseline and the flow the rules leave in your harness. |

## Keeping it current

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
- **OWASP Cheat Sheet Series** (OWASP Foundation, CC BY-SA 4.0): authentication, authorization, multifactor
  authentication, password storage and secrets management.
- **OWASP ASVS 5.0.0** (OWASP Foundation, 2025): application security verification.
- **DMN 1.5** (Object Management Group, 2024): the decision-table hit policies the Reactor uses.
- **Harness engineering** (Rizzi, 2026, Red Hat Developer): the practice RHE adds to.
- **Rete** (Forgy, 1982): the classic rules-engine matching method, cited as the one RHE deliberately does not use.

## License

Open source under the [MIT License](./LICENSE): use, change and share it freely, including commercially. Copies keep
the license's copyright line, which names Michael Frenchik as the founder of RHE. [`CREDITS.md`](./CREDITS.md)
lists RHE's founder and the supporting works; please keep it with copies and derivative works.
