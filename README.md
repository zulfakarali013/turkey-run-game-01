# turkey-run-game-01

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/zulfakarali013/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/zulfakarali013/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Gobble Getaway: a turkey escapes becoming Thanksgiving dinner. Five top-down stealth stages — the farmyard, the red barn, the pumpkin patch, the kitchen and the dining room — chased by a farmer with a lantern, dodging ovens that blast flame and the carving knife he throws, hiding in hay, pumpkins and under the table, throwing corn to lure him away. Title screen, a run with a HUD of score, distance, feathers and the farmer's state, and caught-or-escaped end screens with a restart.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. No build step, no network request, plain static files under `game/`. Play with WASD or the arrow keys, Shift to dash, Space to flap over a fence or a knife, E to hide, click to throw a corn decoy, P to pause, M to mute, R to restart.

## Shots

`tools/shoot.mjs` takes the four screenshots from the game itself (`?shot=title|play|caught|escaped`, seed 7) into `screenshots/` as one-line base64 files; `main.ts` decodes them back to JPEGs for the entry. `tools/play-test.mjs` plays a minute with a wandering pilot; `tools/win-test.mjs` runs the escape shot to the end.

---

<sub>Entered on [make.fun](https://make.fun/?ref=zulfakarali&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
