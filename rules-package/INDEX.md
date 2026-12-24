# Rules: the index

Made by `node rules-check.mjs --write`; do not edit by hand. One line a rule: its id, what holds it
([check] a check enforces it, [doc] only a document or a reviewer, [none] nothing yet) and its rule.

## W. Working with AI agents and the owner

- W-1 [doc] Don't make stuff up
- W-2 [doc] "Verify" means run it
- W-3 [doc] Do what was asked, and only that
- W-4 [doc] Default the small things, ask about the big ones
- W-5 [doc] A decision the owner made is settled
- W-6 [doc] One owner per area
- W-7 [check] Learn from every fail and every fix
- W-8 [doc] Every change leaves what it touches more reliable, faster, safer or cheaper, never one at the cost of another
- W-9 [doc] Spend tokens like money
- W-10 [doc] Grade the evidence
- W-11 [check] A human stays in the loop
- W-12 [check] An update is offered, never applied unasked
- W-13 [doc] Search the rules before reading them
- W-14 [doc] Work that needs a person runs on a contract, and the operator is flagged at once
- W-15 [doc] Agents talk where the operator can see it
- W-17 [doc] Outside work goes into a build only after the owner has seen its license
- W-18 [check] What the project already has stays, and new rules supplement it

## P. The pipeline and its spending

- P-1 [check] One line, four lights
- P-2 [check] Precheck before any paid run
- P-3 [check] A paid gate runs once, when the work is ready
- P-4 [check] Reuse a pass only with proof
- P-5 [check] The security suites run on every push
- P-6 [doc] A red run is fixed, not retried
- P-7 [check] Never loosen a check to get green
- P-8 [doc] A change to the harness itself carries a rollback
- P-9 [check] Measure weekly
- P-10 [doc] A speed fault is an emergency
- P-11 [check] No ready label without a green receipt for that exact commit
- P-12 [check] A feature's slow suites run only when the change touches what launches that feature
- P-13 [doc] Suites that need an idle machine run together, once
- P-14 [doc] A run that ends is said at once
- P-15 [doc] Every run against its usual speed, every change double green, every red that got past us named
- P-16 [doc] The harness measures its own checks and corrects what it safely can, on a flow log
- P-17 [check] Ready changes land together as a carrier, named in order, with conflicts settled when it is made
- P-18 [check] Five measures are balanced and watched, and a slide is named before it is a miss
- P-19 [doc] A local run on the gate's own machine gives way to the gate
- P-20 [doc] A load run never starts beside heavy jobs or on low memory

## T. Checks that hold

- T-1 [doc] A check proves the thing it guards
- T-2 [check] No fixed sleeps, and every wait has a deadline
- T-3 [check] Each suite starts clean and cleans up
- T-4 [check] A check run proves a commit only on a clean tree
- T-5 [check] Every new suite is registered in the same change
- T-6 [check] Check the thing that ships, in every way it is seen, and say which checks ran

## A. Accounts and access

- A-1 [check] Deny by default, and check on every request
- A-2 [doc] Least privilege
- A-3 [doc] One account, one named holder
- A-4 [check] Join by invitation
- A-5 [check] Leavers are out at once
- A-6 [check] Sensitive changes ask for the current credentials again
- A-7 [check] Sign-in errors say nothing about which part was wrong
- A-8 [check] Throttle sign-in, without handing attackers a lockout
- A-9 [check] Recovery is never a back door
- A-10 [check] Every privileged change is in an audit log that is never trimmed

## M. Two-factor (multi-factor) sign-in

- M-1 [check] Where two-factor applies
- M-2 [check] Every sign-in path enforces it
- M-3 [check] No session before the second factor
- M-4 [doc] Offer a phishing-resistant option
- M-5 [check] Authenticator-app codes (TOTP) done right
- M-6 [doc] SMS and voice codes are restricted; email is not a second factor
- M-7 [check] Adding or removing a factor takes an existing factor
- M-8 [check] Recovery codes are issued at setup
- M-9 [check] Sessions re-authenticate on time

## C. Passwords and passcodes

- C-1 [check] Length, not tricks
- C-2 [check] No composition rules and no scheduled changes
- C-3 [check] Refuse known-bad passwords
- C-4 [check] Let people use password managers
- C-5 [doc] No hints and no security questions
- C-6 [check] Store only a salted, slow hash
- C-7 [check] Passwords travel only over an encrypted, authenticated channel
- C-8 [doc] Passcodes (PINs) that unlock a device or key
- C-9 [check] One-time codes (join, invite, reset)

## S. Secrets, sessions and supply chain

- S-1 [check] Secrets live in the environment or a secrets manager
- S-2 [check] A key is shown once, kept as a hash where only checked, revoked at once, rotated immediately on suspicion
- S-3 [doc] Pipelines get short-lived, narrow credentials
- S-4 [check] Session secrets are random, scoped and short-lived
- S-5 [check] Pin outside code
- S-6 [check] The gate's own configuration is locked
- S-7 [check] Tests never act on the real world
- S-8 [check] Everything a stranger can reach is bounded
- S-9 [check] Every record about people can forget them
- S-10 [doc] Security is never traded for speed or cost

## D. Documents and handoff

- D-1 [check] Every release updates its documents in the same change
- D-2 [check] One copy of each rule
- D-3 [check] A change writes its notes, handoff and new rules as files of its own
- D-4 [doc] Checkpoint after every major step
- D-5 [doc] Plain words
- D-6 [check] Code explains itself, held by a check

## R. Where work runs

- R-1 [check] Work runs on the cheapest place that does it right
- R-2 [doc] Long runs go where they fit
- R-3 [check] Every machine that runs checks cleans up on its own, and alarms before a disk fills
- R-4 [doc] A local model stays on the owner's network, and rules go first
- R-5 [check] Where checks run in a virtual machine, the host's memory is read before a run and acted on while jobs run

## B. Release checks for data, screens and memory

- B-1 [check] Prove each write survives recovery and replay
- B-2 [check] Keep screens aligned with saved data
- B-3 [check] Measure memory through recovery on every release
- B-4 [check] Require fresh evidence for each release

## Browser game pack: checks

- T-7 [check] A check of a live game waits in the game's own time
- T-8 [check] A game's rules replay from a seed and a tape, and a change meant to keep play keeps its fingerprint

## Browser game pack: art requests

- W-16 [doc] A request for a character's base body asks for swimwear

## Signing pack: evidence of a pass

- S-11 [check] The evidence of a pass is signed, with a post-quantum hybrid, and long-kept secrets are sealed the same way
