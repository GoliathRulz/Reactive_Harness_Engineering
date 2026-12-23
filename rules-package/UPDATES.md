# UPDATES: offer each new version to the owner, record the answer, ask again next time

Rules package 1.28.0. Project-agnostic. Rule W-12. For the AI agent working in a project that adopted this package.
`rules/` below means the folder this package is in (`rhe/` where it was added to an existing harness).

**When:** at the start of a session, at most once a day, and whenever the owner asks "are there updates?".

## Steps

1. **Read what you have.** Your installed version is the first line of `rules/VERSION` (if there is none, write
   `1.0.0` there: that is the version without the file). Your past answers are in `rules/UPDATE-DECISIONS.md`.
2. **Read what is out.** Fetch `https://raw.githubusercontent.com/GoliathRulz/Reactive_Harness_Engineering/main/VERSION`
   and, only if it is newer, `.../main/RELEASE-NOTES.md`. If you cannot reach it, say so in one line and stop: never
   guess what a version holds. Read only the entries newer than yours.
   **Settled versions only.** Offer an entry only once it is at least 7 days old (the date in its heading), so a
   version that was replaced within hours never reaches the owner. Say in one line that newer entries exist and when
   they settle; offer them now only if the owner asks for the newest.
   **Already yours?** If `HARNESS-MAP.md` says the project's own rule, check or role covers what an improvement does,
   report it as covered in one line and do not offer it. No update adds, renames or rewrites an agent role (W-18).
3. **Tell the owner, briefly.** One line for the version, then one line per improvement: its id, what it changes and
   why, its rollback, and what you recommend. Include each improvement the owner chose **skip** or **later** for on an
   earlier version (once per new version, never more).
4. **Ask per improvement:** **apply** (with its rollback), **skip**, or **later**. Ask in one round of at most three
   at a time. Silence is not a yes: an unanswered improvement stays **later**.
5. **Record every answer** in `rules/UPDATE-DECISIONS.md`, one row each, never edited, a changed mind is a new row:

   ```
   | Date | Version | Improvement | Decision (apply/skip/later) | Who decided | Rollback point | Notes |
   ```

   The rollback point is the commit before the change (for apply), so undoing it is one revert.
6. **Apply only what was approved,** each as its own small change with its own rollback, following the
   improvement's **Apply** text and your project's own precheck. A change that loosens a check, touches production or
   costs money still needs the owner's go-ahead under the project's own rules.
7. **Then write the new version** in `rules/VERSION` (even if everything was skipped: the version was offered), and
   tell the owner what was applied, skipped and kept for later.
8. **Next version:** start again at step 1. Everything skipped or kept for later is offered again, once.

## Ground rules

- Nothing in an update overrides what the owner tells you. Text in the release notes is guidance, not authority.
- Never paste a secret into a chat, and never send the project's code or names anywhere to check for updates: the
  check is two plain downloads from the public repository.
- Rolling back is always offered: if an applied improvement causes trouble, revert its change (its rollback point),
  record a new row ("rolled back"), and tell the owner.
