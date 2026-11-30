[![make.fun](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/jawaddevisser-coder/makefun-lullock-29/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/jawaddevisser-coder/makefun-lullock-29/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Lullock — The Bedtime Puzzle

A complete, original, playable web app for the [make.fun bounty](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95): one slow rotating puzzle that dims you to sleep.

## How to open it

Serve `game/` with any static HTTP server and open `index.html` in desktop
Chrome — no install, no network, no build step:

```sh
node serve.ts
# then open http://localhost:8080
```

## How a session goes

One brass moon dial hangs in a dusk sky, ringed by six sleepy stars. Drag
the dial slowly — or nudge it with the ← → keys — and rest its moonbeam on
each star. A star that has been rested on drifts home into its socket, the
whole scene dims one step, and the low hum quiets one step. When all six
stars are home, the dial stills and the session closes on three slow
breaths — breathe in for four, out for six — then one small moon and the
word "goodnight."

There is no score, no timer, no fail state and no fast action. The dial
cannot turn faster than its gentle cap, and the sound is made live with
WebAudio — a soft drone and one chime per settled star — never a recording.

## Layout

- `game/index.html` — the page; `game/style.css` — the page chrome.
- `game/src/config.js` — every number that sets the pace of the night.
- `game/src/random.js` — seeded random, so the sky is the same every time.
- `game/src/audio.js` — the live drone and chime, fading with the dark.
- `game/src/world.js` — the dial, the stars, the dimming, the breathing.
- `game/src/input.js` — drag and arrow keys; the world caps the speed.
- `game/src/render.js` — everything drawn on one canvas.
- `game/src/shots.js` — frozen moments (`?shot=start|play|dim|breathe`).
- `game/src/main.js` — boot and the slow loop.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  the output directory and writes `dossier.json` with `buildDossier`.
- `screenshots/` — four real renders of the app in a browser: the bright
  opening, mid-play, the deep dim, and the closing breathing cue.
- `vendor/makefun-game.ts` — make.fun's dossier library, unchanged.

## License

MIT — see [LICENSE](LICENSE).
