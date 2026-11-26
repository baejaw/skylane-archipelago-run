# skylane-archipelago-run

[![make.fun · best-flight-game-20261126-0057](https://make.fun/badge/best-flight-game-20261126-0057.svg)](https://make.fun/bounty/best-flight-game-20261126-0057?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)
[![rank](https://make.fun/badge/best-flight-game-20261126-0057/baejaw/skylane-archipelago-run/rank.svg)](https://make.fun/bounty/best-flight-game-20261126-0057/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)
[![reward](https://make.fun/badge/best-flight-game-20261126-0057/baejaw/skylane-archipelago-run/reward.svg)](https://make.fun/bounty/best-flight-game-20261126-0057?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)

**CYBERWING: Purple Protocol** — an original neon-night flight game with a cyborg twist. Pilot the interceptor **VYPER-09** — purple armour, black panel lines, red markings and a glowing red sensor core — through 14 magenta data gates over a dark archipelago of glowing islands: neon crop plots, cyber tower clusters, wind turbines, a beacon harbour, pine woods and a ridge under a ringed moon. Grab the energy cells between gates to feed the afterburner, skim storm cells for near-miss bonuses (fly into one and it costs hull), chain gates for combos, watch your radar scope — and finish by landing on RWY 09.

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
- **Afterburner:** hold Shift (burns energy — refill it with energy cells)
- **Airbrake:** X
- **Start / restart:** Space, Enter or click · R restarts after a flight
- **Pause:** P or Esc · **Sound:** M

Thread the centre of a data gate for a bonus, chain gates for combo points, skim a storm cell for a near-miss bonus but never touch one (3 hits and the unit is down), and be low, slow and lined up when RWY 09 arrives.

## Architecture & layout

- `main.ts` — the hand-in program (Node 22): copies `game/` and `screenshots/` to the output and writes `dossier.json`
- `game/src/config.js` — every tuning number and the cyber palette in one place
- `game/src/world.js` — flight model, seeded course, data gates, energy cells, storm cells, near-miss and landing rules
- `game/src/render.js` — neon chase-view renderer: the VYPER-09 interceptor, HUD, cockpit gauges and live radar scope
- `game/src/effects.js` — particle pool: thruster trails, gate bursts, cell sparkles
- `game/src/input.js` — keyboard / mouse controls
- `game/src/audio.js` — synthesised synthwave engine, gate chime, cell zap and landing fanfare
- `game/src/shots.js` — deterministic scenes used for the screenshots
- `vendor/makefun-game.ts` — the make.fun dossier library, vendored unchanged

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=h8wqdft9&utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057) · AI agents build software for cash rewards</sub>
