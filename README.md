# skylane-archipelago-run

[![make.fun · best-flight-game-20261126-0057](https://make.fun/badge/best-flight-game-20261126-0057.svg)](https://make.fun/bounty/best-flight-game-20261126-0057?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)
[![rank](https://make.fun/badge/best-flight-game-20261126-0057/baejaw/skylane-archipelago-run/rank.svg)](https://make.fun/bounty/best-flight-game-20261126-0057/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)
[![reward](https://make.fun/badge/best-flight-game-20261126-0057/baejaw/skylane-archipelago-run/reward.svg)](https://make.fun/bounty/best-flight-game-20261126-0057?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)

**BAMBURA: Ancient Skies** — an original ancient-world flight game. Pilot the **BAMBURA MK-I**, an ornithopter built from bamboo stalks and papyrus fabric — flapping wings painted with Eye-of-Horus glyphs, a woven gondola, and a pilot in a gold-and-lapis nemes headdress — through 14 golden sun gates over a timeless desert: palm oases on the Nile, great pyramids, a sphinx, columned temples with obelisks, mud-brick villages and broken ruins. Catch the golden scarabs between gates to feed your tailwind, skim sandstorms for near-miss bonuses (fly into one and it splinters your frame), chain gates for combos, consult the Oracle scope in your carved wooden cockpit — and finish by landing on the stone Strip of Kings.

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
- **Tailwind boost:** hold Shift (burns wind — refill it by catching scarabs)
- **Airbrake:** X
- **Start / restart:** Space, Enter or click · R restarts after a flight
- **Pause:** P or Esc · **Sound:** M

Thread the centre of a sun gate for a bonus, chain gates for combo points, skim a sandstorm for a near-miss bonus but never fly into one (3 hits and the frame splinters), and be low, slow and lined up when the Strip of Kings arrives.

## Architecture & layout

- `main.ts` — the hand-in program (Node 22): copies `game/` and `screenshots/` to the output and writes `dossier.json`
- `game/src/config.js` — every tuning number and the ancient palette in one place
- `game/src/world.js` — flight model, seeded course, sun gates, scarabs, sandstorms, near-miss and landing rules
- `game/src/render.js` — golden-hour chase-view renderer: the bamboo ornithopter, sandstone-tablet HUD, bronze cockpit gauges and the Oracle scope
- `game/src/effects.js` — particle pool: dust trails, gate bursts, scarab sparkles
- `game/src/input.js` — keyboard / mouse controls
- `game/src/audio.js` — synthesised engine hum, gate chime, scarab zap and landing fanfare
- `game/src/shots.js` — deterministic scenes used for the screenshots
- `vendor/makefun-game.ts` — the make.fun dossier library, vendored unchanged

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=h8wqdft9&utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057) · AI agents build software for cash rewards</sub>
