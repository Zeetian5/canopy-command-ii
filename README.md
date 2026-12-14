# Canopy Command II — Sentinels of the Skyharbor

[![make.fun bounty](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/Zeetian5/canopy-command-ii/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/Zeetian5/canopy-command-ii/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)

Turn-based tactics on the treetop platforms of a sunlit skyharbor.
Eight missions, six sentinel classes, and three rival captains who
hold the bridges, shrines and crown of the canopy.

## How it plays

- **Read every intent.** Each foe telegraphs its next move — target,
  damage and hit chance — with threat lines on the board and a full
  intent list in the panel. Lethal intents burn red.
- **Forecast before you commit.** Hovering a foe shows hit %, damage,
  crit, flank/cover/perch modifiers, counterattack and LETHAL.
- **Positioning matters.** Canopy cover cuts hit and damage, perches
  extend range, vines slow movement, shrines heal, sky gaps split
  the board, and flanking adds hit and damage.
- **Six classes, six silhouettes.** Bladewarden (Cleave), Skybow
  (Pinning Shot root), Stormcaller (Chain Lightning 7/5/3),
  Tidepriest (Mend + shield), Grappler (Skyhook pull/swap) and the
  new Storm Herald (Rally Banner: +3 dmg, +15 hit to nearby allies).
- **Rival captains.** Vex Marlowe's Greed Aura, Mother Silt's rooting
  Hex Rain and Captain Rook's splashing Warden Slam anchor missions
  4, 7 and 8, with portraits and traits in the panel.
- **Campaign.** Rout, shrine-hold and captain missions; wounds carry
  between maps; draft 1 of 3 relics after each victory; a daily
  contract (flanks, perch strikes, swift wins) pays renown.
- Turn order rail, translucent move/range overlays, miss reasons in
  the log, WebAudio synth, seeded daily campaign, keyboard + mouse
  (1–6 select, Tab cycle, Q ability, Space end turn, M mute).

## Run it

```sh
node serve.ts          # http://localhost:8080
node sim-test.mjs 200  # greedy bot vs the real enemy AI, full campaigns
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # gate + dossier
```

Static files only, no network requests, no dependencies. Source is
split by job under `game/src/`: `data` (classes/missions/captains),
`world` (rules, forecast, intents, AI), `art` (tiles, props, unit
silhouettes), `render` (board, panel, forecast card), `input`,
`audio`, `shots` (screenshot staging), `random` (seeded RNG).
