# Crown of Albion

A dark medieval English folklore roguelike/soulslike built with zero-build HTML5 Canvas, ES Modules, and procedural Web Audio API sound synthesis.

**Play live on GitHub Pages:** [https://daleowatkins.github.io/crown-of-albion/](https://daleowatkins.github.io/crown-of-albion/)

## Features

- **10 real English towns** (including Northampton), each with historical lore cards, ruined exploration layouts, minimap navigation, loot orbs, and wayside bonfires.
- **9 folklore bosses & bespoke arenas** featuring delayed roll-catch attacks, combo chains, and atmospheric medieval settings (ruined castles, storm-shattered churches, battlegrounds, caves, and moors).
- **4-walled taverns & ruined interiors** where you can wander indoors, meet strangers, pick up questlines and relics, and upgrade gear, horses, tack, and companions.
- **Travel modes & road events** inspired by medieval journeys (stagecoach, horseback, party march, or solo) with distinct buffs, costs, and random encounters.
- **Combat systems** with **R** party rally summon (calls hired soldiers into battle for 10 seconds), wayside bonfire stat leveling (Health, Stamina, Strength), stamina tonics, and a persistent gore/floor-stain engine.
- **Tankard Ale mini-game** — front-facing balance challenge inside the tavern to drink without spilling.

## Controls

### Combat
| Action | Keys / Mouse |
| :--- | :--- |
| Move | `WASD` or Arrow Keys |
| Light Attack | Left Click, `J`, `Z`, or `Enter` |
| Heavy Attack | Right Click, `Shift` + Left Click, `K`, or `X` |
| Dodge / Roll | `Space` or `Shift` |
| Health Flask | `Q` or `1` |
| Stamina Tonic | `E` or `2` |
| Horse Charge | `F` or `3` |
| Party Rally (10s summon) | `R` or `4` |

### Town & Interiors
- Move with `WASD` or Arrow Keys; interact with doors, traders, strangers, bonfires, and loot orbs on-screen.

### Tankard Ale Mini-Game
- Balance the tankard with `A` / `D`, Left / Right Arrow keys, or horizontal mouse movement.
- Hold `Space`, `W`, Up Arrow, or Mouse Button to drink.

### Mobile & Touch Controls
- Automatically activates on touch devices (or toggle manually via the **Touch** button in the top-right corner).
- **Portrait mode:** places the game screen at the top with a dedicated handheld control deck underneath so thumbs never cover the arena.
- **Landscape mode:** floats translucent controls along the bottom corners with the player health/stamina HUD centered between them.
- **Combat:** multi-touch virtual thumbstick (left) + **ATK**, **HVY**, **DODGE**, and **Mead / Tonic / Charge / Rally** buttons (right).
- **Town & Interiors:** virtual thumbstick + contextual **Interact** button that highlights when near doors, traders, bonfires, or loot.
- **Ale Mini-Game:** **LEFT / RIGHT** balance buttons + **HOLD TO DRINK** button.

## Local Development & Tests

Requires Node.js (uses built-in `http` and `node:test` — no external dependencies or build step).

```bash
# Start local static server
npm start

# Run unit tests
npm test
```

## Architecture

- `index.html`, `styles.css`, `src/main.js` — entry shell and game loop
- `src/data/` — towns, bosses, arenas, history/travel events, quests, and upgrades
- `src/engine/` — isometric math, game state, and Web Audio synthesizer
- `src/graphics/` — pixel utilities, sprites, detailed HD characters/bosses, and persistent gore engine
- `src/scenes/` — title, map, town, interiors, tavern, combat, and ale mini-game scenes
- `tests/game.test.js` — automated unit tests
