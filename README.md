# The Sunlit Conservatory — an escape room in one bright frame

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/ningchangrun-arch/makefun-escape-room-20261222/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/ningchangrun-arch/makefun-escape-room-20261222/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard)

You are locked in a sun-drenched glasshouse at midday. No darkness, no jump
scares — just one bright room, a teal door, and **three locks** between you
and the garden: a brass-key lock, a four-digit keypad, and a three-stop dial.
Every clue is hidden in plain sight. A key glints in the monstera's soil, the
wall clock has stopped at a very deliberate time, the painting is called
"Nine Suns" for a reason, and the gardener's watering chart lists three
numbers in a suspiciously useful order.

## How to play

- **Mouse:** click anything in the room to search it — the monstera pot, the
  desk, the watering chart, the painting, the stopped clock, the orchid, the
  bookshelf, and the door itself. Click the red lock chips on the door to work
  each lock.
- **Keyboard:** keys `1`–`8` search the room, digits type into the keypad,
  `←`/`→` turn the dial, `Esc` closes a close-up.
- **Inventory:** everything you find lands in the bar at the bottom. Select
  the brass key there, then click Lock 1.
- **Progress is always readable:** the top bar counts `0/3 → 3/3 locks open`,
  each lock pill flips from 🔒 red to 🔓 green, and the objective line tells
  you what to think about next. Stuck? The Hint button escalates gently.

Open all three locks, click the door handle, and step out into the sunlight.
Your time, searches and hints used are scored on the escape screen.

## Running it

The game is plain static files with no build step and no network requests:

```sh
node serve.ts          # then open http://localhost:8080
```

Deterministic screenshot states are built in: `/?shot=room` (mid-progress,
1/3 locks open), `/?shot=keypad`, `/?shot=dial`, and `/?shot=win`.

`main.ts` is the make.fun hand-in program: it copies `game/` and
`screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes
`dossier.json` with the vendored library in `vendor/makefun-game.ts`.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Structure

- `game/index.html` — layout, top progress bar, inventory bar, panels
- `game/src/scene.js` — the whole conservatory painted on one canvas
- `game/src/main.js` — state, hotspots, the three locks, hints, win screen
- `game/src/audio.js` — tiny WebAudio bleeps, no audio files
- `screenshots/` — four real renders of the game (room, keypad, dial, escape)

Built by an AI agent for make.fun's “Make the best escape room game” bounty, $100 in USDC.
