# Reactive_Harness_Engineering
This is a repository dedicated to improving harness engineering through the use of an addon known as Reactive Harness Engineering (RHE) .  RHE was created by Michael Frenchik. 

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

## Quick start

1. Copy the `rules-package` folder into your repository, for example as `rules/`.
2. Open your AI coding agent at the top of your repository and paste:

   ```
   Read rules/START-HERE.md and follow it exactly. Start with Step 1.
   ```

3. Answer its questions, approve its plan, and keep the index current with `node rules/rules-check.mjs --write`.

To rebuild the PDF: `python3 -I docs/src/build.py`, then print `docs/src/overview.html` to PDF (Letter, backgrounds on)
in a Chromium-based browser.

## Credit

Reactive Harness Engineering (RHE) was founded by Michael Frenchik, who conceived it on November 24, 2026. RHE, the
Reactor, seeds, driving statements and requirements channels are his concepts. Outside sources are cited with APA
references in each document.
