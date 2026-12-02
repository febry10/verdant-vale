# verdant-vale

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/febry10/verdant-vale/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/febry10/verdant-vale/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Verdant Vale is an original gardening game, built from scratch for the make.fun "Make the best gardening game" bounty.

Plant seeds in the sixteen garden beds, water them every day, and harvest ripe crops for coins. The seasons turn on the calendar at the top of the screen — Spring, Summer, Autumn, Winter — and each season brings its own seeds: Lettuce and Carrots in Spring, Tomatoes and Sunflowers in Summer, Pumpkins in Autumn, and the frost-blue Frostberry in Winter. Rain waters your crops for free; forget to water and they wilt. Aphids settle on a growing crop some nights and stall it until you shoo them off, and the sprinkler at the beds' edge arcs water over its two nearest beds every dawn. Around the beds the vale itself turns with the seasons — an apple tree, a pond that freezes in Winter, a scarecrow, a beehive and a wheelbarrow by the stone path.

## How to play

- **Click a plot** to plant the selected seed, water a growing crop, or harvest a ripe one. The gardener walks over with her watering can.
- **Keys 1–6** pick a seed from the seed inventory.
- **B** opens the seed shop, **N** ends the day, **W** waters the nearest plot, **P** pauses, **R** restarts, **M** mutes.
- Meet the season goal (harvests) for a +100 bonus. Seasons last 5 days; the game runs on, year after year — how big can your harvest get?

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` in desktop Chrome (or serve `game/` with any static server). Fully offline: no network requests, all art drawn in code, all sounds synthesized in the browser.

## Tech

Plain HTML + canvas + ES modules, no libraries. `main.ts` hands the game in with the make.fun kit's `vendor/makefun-game.ts`.

## Referral

Made with make.fun — referral code `xttqesbf` (https://make.fun/r/xttqesbf).

MIT licensed.

---

<sub>Entered on [make.fun](https://make.fun/?ref=xttqesbf&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
