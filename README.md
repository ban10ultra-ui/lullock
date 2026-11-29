[![make.fun](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=badge&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![make.fun rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/ban10ultra-ui/lullock/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=badge&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![make.fun reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/ban10ultra-ui/lullock/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=badge&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Lullock — The Lantern Ring

A bedtime puzzle that dims you to sleep, for the make.fun bounty
"Lullock: the bedtime puzzle that dims you to sleep".

One slow ring of eight lantern petals turns around a sleeping moon. Drag
the ring (or use the arrow keys) to settle each petal into its star cradle.
As the petals rest, the night grows darker and the low hum grows quieter —
no score, no timer, no fail state, nothing fast. When the last petal
settles, the session closes on a short breathing cue: one soft circle,
breathe in for four seconds, breathe out for six, three slow breaths, then
"Sleep well."

The sounds are synthesized with WebAudio (a low hum and one soft chime per
settled petal); there are no audio files and no network requests. The game
is plain static files under `game/` and runs fully offline in desktop
Chrome.

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to `/output` and writes `/output/dossier.json` with the kit's vendored
library. Serve the game locally with `node serve.ts`, then open
http://localhost:8080.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
