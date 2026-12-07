// The village square: Emberwick at dusk. Mira's puzzles live here — the
// kite in the oak, Miso the cat by the well, the bucket at the bottom of
// the well, and the locked garden gate. The square is re-read after the
// lanterns are lit: the ending plays here too, with the parade.

import {
  drawSky, drawDistantRoofs, drawGround, drawHouse, drawOak, drawWell,
  drawStall, drawLanternPost, drawGate, drawMira, drawBram, drawCat,
} from './art.js';
import { giveItem, takeItem, hasItem } from './state.js';
import { bramGreeting, miraThought } from './dialogue.js';
import { playPluck, playPop, playThud, playMeow, playSuccess } from './audio.js';

export const SQUARE_BOUNDS = { x0: 60, x1: 1220, y0: 470, y1: 640 };

export function paintSquare(ctx, state, t) {
  const f = state.flags;
  drawSky(ctx, 1280, 720, t);
  drawDistantRoofs(ctx, 1280, 430);
  drawGround(ctx, 1280, 720, 430);
  drawHouse(ctx, 36, 330, 170, 100, '#7a5a6e', '#5d3a4a', [true, false]);
  drawHouse(ctx, 1074, 336, 170, 94, '#6e6a8a', '#4a3a5e', [true, true]);
  drawOak(ctx, 185, 560, !f.kiteDown, t);
  drawWell(ctx, 335, 560);
  drawStall(ctx, 545, 560, t);
  drawBram(ctx, 622, 560, t);
  drawLanternPost(ctx, 800, 560, false, t);
  drawGate(ctx, 1052, 560, f.gateOpen);
  if (state.cat.visible && !f.catFound) drawCat(ctx, state.cat.x, state.cat.y, t, true);
  // Mira, walking the square.
  const m = state.mira;
  drawMira(ctx, m.x, m.y, m.facing, m.bob, m.walking);
}

export function squareHotspots(state) {
  const f = state.flags;
  const list = [
    // Background look-only spots first, so the interactive hotspots
    // listed after them win any overlap (hotspotAt checks last first).
    {
      id: 'houses',
      rect: { x: 30, y: 290, w: 190, h: 150 },
      label: () => 'Cottages of Emberwick',
      look: () => miraThought(state, 'Warm windows, supper smells, and everyone waiting for the parade. I mustn\u2019t keep them waiting.'),
      onUse: () => miraThought(state, 'The cottages are all dressed for the parade — paper flags in every window.'),
    },
    {
      id: 'oak',
      rect: { x: 80, y: 230, w: 220, h: 330 },
      label: () => (f.kiteDown ? 'Old oak' : 'Old oak — a red kite stuck high up'),
      look: () => miraThought(state, 'The old oak has watched Emberwick for a hundred years. Tonight it is holding my kite hostage.'),
      onUse: () => {
        if (f.kiteDown) {
          miraThought(state, 'The oak stands quiet now. My kite is safe in my satchel — well, its string is.');
        } else if (hasItem(state, 'broom')) {
          miraThought(state, 'The kite is far too high to reach by hand. But Bram\u2019s broom is long…');
        } else {
          miraThought(state, 'My kite, tangled fast in the high branches. I need something long to poke it free.');
        }
      },
      useWith: (item) => {
        if (item === 'broom' && !f.kiteDown) {
          f.kiteDown = true;
          f.stringGot = true;
          state.puzzlesSolved += 1;
          takeItem(state, 'broom');
          giveItem(state, 'string');
          playPluck();
          miraThought(state, 'Got it! The kite comes free — and the string is strong waxed cord. That will come in handy.');
          return true;
        }
        return false;
      },
    },
    {
      id: 'well',
      rect: { x: 268, y: 392, w: 134, h: 170 },
      label: () => 'Stone well',
      look: () => miraThought(state, 'Cold water far below, and the bucket hangs on a frayed rope. Something small and bright glints down there.'),
      onUse: () => {
        if (state.cat.visible && !f.catFound) {
          f.catFound = true;
          state.cat.visible = false;
          playMeow();
          miraThought(state, 'There you are, Miso! Behind the well, pretending to be a stone. Bram will be so glad to see you.');
        } else if (!f.bucketUp && f.stringGot) {
          miraThought(state, 'The bucket rope is frayed through. But if I tie my kite string to it, I could haul the bucket up…');
        } else if (!f.bucketUp) {
          miraThought(state, 'The bucket is stuck at the bottom of the well, and the rope is frayed. Something glints inside it — a key?');
        } else {
          miraThought(state, 'The well is quiet now. Just cold water and my own reflection.');
        }
      },
      useWith: (item) => {
        if (item === 'string' && !f.bucketUp && f.stringGot) {
          f.bucketUp = true;
          f.keyGot = true;
          state.puzzlesSolved += 1;
          takeItem(state, 'string');
          giveItem(state, 'key');
          playThud();
          miraThought(state, 'Up she comes… and look — a little brass key, cold from the bottom of the well!');
          return true;
        }
        return false;
      },
    },
    {
      id: 'cat',
      rect: { x: 252, y: 540, w: 70, h: 60 },
      label: () => 'Miso the cat',
      look: () => miraThought(state, 'Orange, stubborn, and far too clever. Miso, Bram\u2019s runaway cat.'),
      onUse: () => {
        f.catFound = true;
        state.cat.visible = false;
        playMeow();
        miraThought(state, 'Got you, Miso! Come on — Bram has been worrying himself sick over you.');
      },
      hidden: () => !(state.cat.visible && !f.catFound),
    },
    {
      id: 'bram',
      rect: { x: 528, y: 370, w: 190, h: 192 },
      label: () => 'Bram the baker',
      look: () => miraThought(state, 'Bram, baker of Emberwick, flour on his apron and worry on his face. His long broom leans by the stall.'),
      onUse: () => bramGreeting(state),
    },
    {
      id: 'lantern',
      rect: { x: 792, y: 336, w: 90, h: 226 },
      label: () => 'Festival lantern (unlit)',
      look: () => miraThought(state, 'One of the three great festival lanterns. It needs firefly light to burn — Tobin in the garden will know how.'),
      onUse: () => {
        if (f.won) {
          miraThought(state, 'It burns bright now, warm as a little sun. The parade can begin!');
        } else {
          miraThought(state, 'Dark and cold. The lanterns only drink firefly light, and fireflies only dance to the chime\u2019s song.');
        }
      },
    },
    {
      id: 'gate',
      rect: { x: 1036, y: 356, w: 140, h: 206 },
      label: () => (f.gateOpen ? 'Garden gate (open)' : 'Garden gate (locked)'),
      look: () => miraThought(state, f.gateOpen ? 'The gate stands open onto Tobin\u2019s lantern garden.' : 'The gate to the lantern garden, shut with a brass padlock. Tobin keeps the key… or someone does.'),
      onUse: () => {
        if (f.gateOpen) {
          state.scene = 'garden';
          state.mira.x = 150;
          state.mira.y = 600;
          state.mira.tx = 150;
          state.mira.ty = 600;
          state.mira.walking = false;
          playPop();
        } else {
          miraThought(state, 'Locked tight. The brass padlock looks old — and the keyhole looks like it wants a small brass key.');
        }
      },
      useWith: (item) => {
        if (item === 'key' && !f.gateOpen) {
          f.gateOpen = true;
          state.puzzlesSolved += 1;
          takeItem(state, 'key');
          playSuccess();
          miraThought(state, 'Click! The padlock springs open. The lantern garden waits beyond the gate.');
          return true;
        }
        return false;
      },
    },
  ];
  return list.filter((h) => !(h.hidden && h.hidden()));
}
