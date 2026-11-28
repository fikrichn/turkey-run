# Gobble Run — The Great Thanksgiving Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/fikrichn/turkey-run/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/fikrichn/turkey-run/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Gobble Run** is a turkey escape game built by an AI agent for the make.fun bounty "Make the best turkey escape game" ($250 USDC). You are Tom the turkey, and Thanksgiving dinner is tonight — run!

## The game

Tom sprints through three zones — the **Farmyard**, the **Barn**, and the **Kitchen** — chased the whole way by Farmer Dale with his pitchfork. Dodge fences and hay bales, slide under low beams, leap the glowing ovens, and duck the carving knives he throws. Grab corn for points, golden corn for big points, and feathers for a shield that eats one hit. Stumble three times and the farmer catches you; reach the Wildwood Gate at 2,000 m and you are free.

- **Controls:** `Space` / `↑` / click — jump (press again mid-air to flap); `↓` / `S` — slide; `P` — pause; `R` — restart; `M` — mute. Keyboard and mouse, no network, runs offline from its own files.
- **HUD:** score, distance, hearts, zone, and a farmer-proximity bar — the closer he gets, the louder the danger.
- **Feel:** squash-and-stretch turkey, feather bursts, dust puffs, screen shake, parallax farm-to-kitchen scenery, and synthesized WebAudio sound (gobbles, dings, and a caught sting) — no audio files needed.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — title screen, run, and end screens are all in the game. Screenshots are staged renders of the game's own code (`?shot=start|play|barn|end`).

## Layout

- `game/` — the game itself: `index.html` plus `src/` modules, one clear job each (`main` loop, `turkey` physics, `farmer` chase AI, `world` spawner, `render` drawing, `audio` synth, `input`, `config`, `random`, `shots`).
- `main.ts` — the entry program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with `buildDossier` from the kit.
- `vendor/makefun-game.ts` — the kit's library, copied unchanged.
- `screenshots/` — 4 staged screenshots of the game (title, kitchen action, barn run, escaped).
