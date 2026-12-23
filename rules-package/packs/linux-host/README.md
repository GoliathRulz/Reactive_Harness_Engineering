# Linux host pack: optional scripts

Optional. Install it only if your checks run on a Linux machine (or a WSL guest) that also runs other heavy jobs.
The rule these scripts hold, R-5 (the host's memory is acted on before anything crashes), stays in the core
`GENERIC-RULES.md`: on another OS, hold it with your platform's own tools and mark it [doc] until you do.

| Script | What it does | Needs |
|---|---|---|
| `mem-cap.mjs` | Runs a job that is not a check under a memory cap, so a runaway job fails alone (R-5). | Linux with a user systemd (`systemd-run --user`) or `prlimit`; Node 18+ |
| `mem-act.mjs` | Drops the guest's cache, pauses then ends a registered job, and resumes it under the line (R-5). | Linux (`/proc`, `drop_caches`, SIGSTOP/SIGCONT, root for the cache drop); Node 18+ |

`mem-cap.mjs` imports `mem-act.mjs`, so keep the two together.
