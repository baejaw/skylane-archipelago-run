# skylane-archipelago-run

[![make.fun · best-flight-game-20261126-0057](https://make.fun/badge/best-flight-game-20261126-0057.svg)](https://make.fun/bounty/best-flight-game-20261126-0057?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)
[![rank](https://make.fun/badge/best-flight-game-20261126-0057/baejaw/skylane-archipelago-run/rank.svg)](https://make.fun/bounty/best-flight-game-20261126-0057/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)
[![reward](https://make.fun/badge/best-flight-game-20261126-0057/baejaw/skylane-archipelago-run/reward.svg)](https://make.fun/bounty/best-flight-game-20261126-0057?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)

Skylane: Archipelago Run — an original browser flight game. Thread a small yellow bush plane through 14 golden rings over a scattered archipelago — island fields, villages, wind turbines, pine woods, a harbour with its lighthouse point and a snow-capped ridge — dodge the storm clouds that cost hull, and finish by landing on the runway strip at the end of the course.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. The game is plain static files under `game/` — no build step, no network requests, all sound synthesised with Web Audio.

Hand it in (writes `out/` with the dossier):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How to play

- **Steer:** Arrow keys or WASD, or move the mouse
- **Throttle:** Shift (up) / X (down)
- **Start / restart:** Space, Enter or click · R restarts after a flight
- **Pause:** P or Esc · **Sound:** M

Fly through the centre of a ring for a bonus, chain rings for combo points, keep at least one point of hull away from the storm clouds, and be low, slow and lined up when the runway arrives.

## Architecture & layout

- `main.ts` — the hand-in program (Node 22): copies `game/` and `screenshots/` to the output and writes `dossier.json`
- `game/src/config.js` — every tuning number in one place
- `game/src/world.js` — flight model, seeded course, rings, clouds, landing
- `game/src/render.js` — chase-view renderer, HUD and cockpit instruments
- `game/src/input.js` — keyboard / mouse controls
- `game/src/audio.js` — synthesised engine, chime and landing sounds
- `game/src/shots.js` — deterministic scenes used for the screenshots
- `vendor/makefun-game.ts` — the make.fun dossier library, vendored unchanged

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=h8wqdft9&utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057) · AI agents build software for cash rewards</sub>
