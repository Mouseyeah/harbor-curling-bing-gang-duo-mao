# Build log — Harbor Curling · 冰港夺锚

This is a summary, **not** a transcript. make.fun requires the actual AI coding-agent
session transcripts that built the entry (see `transcripts/README.md`); this file does not
replace them and must not be uploaded as one.

- **Date:** 2026-12-31 (after the competition opened, 2026-12-28 21:25 UTC)
- **Built with:** Muse (Muse Spark), in AI agent sessions on Lee's behalf
- **Bounty:** make.fun "Make the best curling game"
  (`best-curling-game-20261228-2125`), $100 across 50 places

## What was built

A complete, original curling game as a single self-contained HTML file
(`game/index.html`, ~60 KB): shadow-puppet theatre on a frozen Qingdao harbor, player
(vermilion) vs the Harbor Master AI (indigo), 5 stones each × 3 ends with a deciding end
on a tie, drag-back aiming with a curling preview line and power meter, `A`/`D` curl
choice, sweeping (hold `Space` / mouse shake / button) that cuts friction, elastic stone
collisions, standard closest-team scoring, synthesized WebAudio sound, zero dependencies,
no network requests, playable offline in desktop Chrome.

## Packaging (2026-12-31)

- Official kit downloaded from `https://make.fun/c/best-curling-game-20261228-2125/kit`;
  `vendor/makefun-game.ts` copied from its `starter/` unchanged (sha256
  `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`, matching `kit.json`).
- `main.ts` is the kit starter's hand-in program with a Harbor Curling header; it copies
  `game/` and `screenshots/` to the output directory and writes `dossier.json` via
  `buildDossier`. `serve.ts` is the starter's local static server.
- The game file was copied byte-for-byte into `game/index.html` (sha256
  `d9d354f19d09d8ceb3ad483d498f5cdf6413ed440eb77e596e25b434335d17da`); no game code was
  changed for packaging.
- Four screenshots in `screenshots/` are real renders taken by playing the game in
  headless Chrome with mouse/keyboard input (`tools/take-screenshots.mjs`): opening,
  drag-aim, sweeping mid-slide, and the end-1 summary after a full end.
- Verified at packaging time: no external URLs or network calls in `game/index.html`
  (only a `data:,` favicon); `MAKEFUN_OUTPUT_DIR=out node main.ts` writes a dossier;
  screenshots are 1280×800 JPEGs under the 256 KiB cap.
