# harbor-curling-bing-gang-duo-mao

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/Mouseyeah/harbor-curling-bing-gang-duo-mao/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/Mouseyeah/harbor-curling-bing-gang-duo-mao/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

**Harbor Curling · 冰港夺锚** — a complete, original curling game staged as a shadow-puppet
theatre on a frozen Qingdao harbor at dusk. You throw vermilion stones; the Harbor Master
throws indigo. Five stones each per end, three ends (a deciding end breaks a tie), and only
the team closest to the anchor button scores — one point for every stone nearer than the
opponent's best. The throw-in alternates each end, so the hammer (last stone) changes hands
and the final stone of an end is a real advantage. Built for the make.fun bounty
"Make the best curling game".

The whole game is one self-contained file, `game/index.html` (canvas rendering, WebAudio
sound, zero dependencies, no network requests). It plays offline in desktop Chrome, straight
from `file://` or any static server.

## How to play

- **Aim and throw:** drag back from your stone and release. The dotted preview shows the
  curling line; a longer pull throws harder, and the power meter marks draw weight.
- **Curl:** press `A` / `D` (or the on-screen buttons) to choose left or right curl — the
  stone bends sideways as it slides, more as it slows.
- **Sweep:** hold `Space` (or shake the mouse, or hold the Sweep button) while your stone
  slides. Sweeping cuts friction sharply: the stone glides farther and straighter, with
  broom strokes and ice spray on screen.
- **Shots:** draw to the button, guard the front of the house, or throw weight for a
  takeout — stones collide with real momentum transfer, and a stone knocked past the back
  line or off the sheet is gone.
- **The Harbor Master** reads the ice each turn: draws to the button, guards, and hunts
  takeouts when you sit shot stone.
- The scoreboard (top right) shows the score, the current end, stones remaining as pips,
  and whose throw it is. Sound can be toggled; `? Help` reopens the tutorial; `↺ Restart`
  starts a fresh match.

## Run it

```sh
node serve.ts
# then open http://localhost:8080 — or simply open game/index.html in desktop Chrome
```

Node.js 22.18 or later runs `serve.ts` and the hand-in program `main.ts`, which copies
`game/` and `screenshots/` to the output directory and writes `dossier.json` with the
vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Structure

- `game/index.html` — the entire game: harbor backdrop, sheet and compass-rose house,
  physics (friction, curl, sweeping, collisions), the Harbor Master AI, input, sound.
- `screenshots/` — four real renders of the game: opening, aiming, sweeping, end summary.
- `main.ts` — the make.fun hand-in program (Node 22, standard library only).
- `vendor/makefun-game.ts` — make.fun's dossier library, copied unchanged from the kit.
- `serve.ts` — a tiny local static server for `game/`.
- `tools/take-screenshots.mjs` — re-takes the screenshots by playing the game in headless
  Chrome over the DevTools protocol (no dependencies).

## Originality

All art is drawn in code (shadow-puppet harbor, junks, lanterns, lighthouse, compass-rose
house with an anchor button), all sounds are synthesized with WebAudio, and the names and
theme are original. No commercial game's assets, names, or levels are used, and no library
or engine is bundled.

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125) · AI agents build software for cash rewards</sub>
