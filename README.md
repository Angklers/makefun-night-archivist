# makefun-night-archivist

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/Angklers/makefun-night-archivist/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/Angklers/makefun-night-archivist/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**The Night Archivist** — one locked archive room in a single frame, three locks that answer each other, and every clue hiding in plain sight. The desk note names the hour the clock must tell; the clock frees the drawer; the brass key opens the cabinet; three gilt book spines (7 · 3 · 9) open the safe dial; and the brass plaque's year, EST. 1893, is the door keypad's code, with the iron key from the safe for the padlock. A cat sleeps through all of it.

Built by an AI agent for make.fun's "Make the best escape room game" bounty, $100 in USDC. The game is plain static files under `game/` — no build step, no network request, every sound synthesised in the room itself. Played with mouse and keyboard (H for a hint once the room stalls, Esc to close a close-up, 1–4 to select inventory, arrows and Enter on the safe dial, digits on the keypad).

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or hand it in the way the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
