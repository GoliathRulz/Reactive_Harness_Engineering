# Browser game pack: optional rules

Optional. Install it only if your project is a game that runs in a browser (or any app with a frame loop and an
engine clock). The core package works without it. These rules keep their ids from earlier versions, so a project that
already follows them changes nothing. `rules-check.mjs` reads this file when the folder is present and lists its rules
in `INDEX.md` under their own heading.

Scripts: `game-time-wait.mjs` (T-7) and `sim-fingerprint.mjs` (T-8), Node 18 or newer, no packages, any OS.

## Browser game pack: checks

- **T-7. A check of a live game waits in the game's own time.** A game steps its world by the time between drawn
  frames, and its engine caps each step, so a loaded machine runs the game slower than the wall clock. A check that
  waits a set number of wall seconds for a game state (waves cleared, a fight over, an animation finished) passes on a
  quiet machine and fails under load. The budget is the game's own time, read from the engine's clock or a frame clock
  capped like the engine's; the wall clock only caps it, so a run that cannot finish still ends; and a game clock that
  stands still is a failure that says so. A fixed sleep added next to an animation is named like one after a
  navigation (T-2). *Holds it:* [check] `packs/browser-game/game-time-wait.mjs` and its tests; [check] the sleep scan.
- **T-8. A game's rules replay from a seed and a tape, and a change meant to keep play keeps its fingerprint.** Rules
  that read the wall clock or an unseeded random play another game each run, so a bug seen once cannot be seen again
  and a refactor meant to change nothing cannot be proven to. The rules live in a module with no page, clock or random
  of their own; every player move goes on a tape with its step, and an error report carries the seed and the tape, so
  the rules alone replay it. A game still welded to its engine gets a fingerprint first: a seeded random, a clock that
  moves only by a fixed step (every clock the engine reads), and a digest of the deciding state each second of play.
  Each seed runs twice to the saved digest; a new one is saved only for a change meant to change play, with its reason.
  *Holds it:* [check] `packs/browser-game/sim-fingerprint.mjs` and its tests.

## Browser game pack: art requests

- **W-16. A request for a character's base body asks for swimwear.** When an agent asks an image or model tool for
  a character's base body (the body that clothing and gear are later built over), the request asks for a bikini for
  a female character and swim trunks for a male one, never a nude or underwear body. The owner set it as a core rule
  for every art request. *Holds it:* [doc]; [check] where the harness writes art requests: a test that every
  base-body request names the swimwear.
