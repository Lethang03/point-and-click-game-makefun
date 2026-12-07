# Emberwick — The Night of Lanterns

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Lethang03/point-and-click-game-makefun/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Lethang03/point-and-click-game-makefun/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete original point-and-click adventure built for the
[make.fun best point and click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

Mira, apprentice lantern-keeper of Emberwick, has one dusk to light the
three great festival lanterns before the Night Parade — and every lantern
drinks firefly light, every firefly answers only the wind chime's song,
and the garden gate is locked with a key at the bottom of the well.

## The story in one evening

| Step | What happens |
| --- | --- |
| 1 | Bram the baker lost his cat **Miso** by the well — find her, and he lends you his long broom. |
| 2 | Poke the red kite out of the old oak with the broom and keep its strong waxed string. |
| 3 | Tie the string to the well bucket, haul it up, and take the little **brass key** inside. |
| 4 | Unlock the garden gate and meet **Tobin**, who has kept the garden for fifty years. |
| 5 | Ring the **wind chime** — the fireflies come out to its song — and catch them in Tobin's jar. |
| 6 | Hold the jar of fireflies to each of the three lanterns. When the third burns, the parade begins. |

Bram and Tobin **remember what you did**: their lines change once the cat
is home, once the chime has rung, and once the lanterns burn. The square
itself is worth a second look after dark, when the parade comes through.

## How to play

| Control | Action |
| --- | --- |
| Click ground | Walk there — Mira walks first, then uses what you clicked |
| Click a person / thing | Talk, pick up, or use it |
| Click satchel item, then click a thing | Use the item there |
| Right-click | Look closely (Mira thinks out loud) |
| Arrow keys / WASD | Walk directly |
| Tab | Hop between hotspots |
| Enter / Space | Use the highlighted hotspot / read on |
| Esc | Put an object down / close help |
| H | Help |
| M | Sound on/off |
| R | Start over |

## Play it

```sh
node serve.ts   # serves game/ at http://localhost:8080
```

Open `game/index.html` in desktop Chrome — no build step, no network
requests. Every picture is painted in code, every sound is synthesised
with the Web Audio API, and the whole game is static files under `game/`.

## Files

| File | Job |
| --- | --- |
| `game/index.html` | The page: canvas, styles, module entry |
| `game/style.css` | Page chrome around the canvas |
| `game/src/main.js` | Boot, game loop, input, HUD, title and help |
| `game/src/state.js` | Flags, inventory and the item catalogue |
| `game/src/art.js` | All painted art: skies, houses, trees, characters |
| `game/src/scene-square.js` | The village square and its puzzles |
| `game/src/scene-garden.js` | Tobin's lantern garden and its puzzles |
| `game/src/scene-ending.js` | The parade ending and fireworks |
| `game/src/dialogue.js` | Dialogue lines; NPCs remember the story flags |
| `game/src/hotspots.js` | Clickable things and the cursor that answers back |
| `game/src/inventory.js` | The satchel strip and item icons |
| `game/src/walk.js` | Walking: click-to-walk and keyboard movement |
| `game/src/audio.js` | Synthesised chimes, plucks and footsteps |
| `game/src/shots.js` | `?shot=` staging for the screenshots |
| `screenshots/` | Four renders of the game itself |
| `main.ts` | Hands `game/` + `screenshots/` in with a dossier |
| `serve.ts` | Tiny static server for local play |

## License

MIT — see [LICENSE](LICENSE).
