// Screenshot staging: ?shot=cover|square|garden|ending arranges a real
// in-game state and renders it, so the maker can photograph the game at
// its best. The states are built from the same flags and items the player
// earns by playing — nothing here is a mock-up, only the game itself
// posed mid-story.

import { giveItem } from './state.js';

export function applyShot(state, shot) {
  if (!shot) return;
  state.started = true;
  if (shot === 'cover') {
    // Mid-story in the square: broom and kite string in the satchel, Mira
    // by the well, a dialogue line on screen, hotspots all around.
    state.scene = 'square';
    state.mira.x = 430;
    state.mira.y = 600;
    state.mira.tx = 430;
    state.mira.ty = 600;
    state.flags.metBram = true;
    state.flags.catFound = true;
    state.flags.broomGiven = true;
    giveItem(state, 'broom');
    giveItem(state, 'string');
    state.dialogue = [
      { speaker: 'Bram', text: '\u2018Kite string is strong stuff. Strong enough to haul a bucket, I\u2019d wager.\u2019' },
    ];
    state.dialogueOpen = true;
  } else if (shot === 'square') {
    state.scene = 'square';
    state.mira.x = 620;
    state.mira.y = 590;
    state.mira.tx = 620;
    state.mira.ty = 590;
    state.flags.metBram = true;
    state.cat.visible = true;
    state.dialogue = [
      { speaker: 'Bram', text: '\u2018Miso has run off again — orange, stubborn, and far too clever.\u2019' },
    ];
    state.dialogueOpen = true;
  } else if (shot === 'garden') {
    state.scene = 'garden';
    state.mira.x = 700;
    state.mira.y = 600;
    state.mira.tx = 700;
    state.mira.ty = 600;
    state.flags.gateOpen = true;
    state.flags.metTobin = true;
    state.flags.chimeRung = true;
    giveItem(state, 'fireflies');
    state.dialogue = [
      { speaker: 'Tobin', text: '\u2018Now the lanterns, one by one. Hold the jar close and they\u2019ll drink the light.\u2019' },
    ];
    state.dialogueOpen = true;
  } else if (shot === 'ending') {
    state.scene = 'ending';
    state.flags.won = true;
    state.flags.lanternsLit = [true, true, true];
    state.puzzlesSolved = 6;
    state.clicks = 42;
    state.endStamp = 482;
    state.mira.x = 640;
    state.mira.y = 600;
    state.mira.tx = 640;
    state.mira.ty = 600;
    state.fireworks = [
      {
        x: 420, y: 180, color: '#ffd76a', age: 0.4, life: 2,
        parts: Array.from({ length: 26 }, (_, i) => {
          const a = (i / 26) * Math.PI * 2;
          return { vx: Math.cos(a) * 80, vy: Math.sin(a) * 80, x: Math.cos(a) * 40, y: Math.sin(a) * 40 };
        }),
      },
      {
        x: 880, y: 150, color: '#ff7a6a', age: 0.7, life: 2,
        parts: Array.from({ length: 26 }, (_, i) => {
          const a = (i / 26) * Math.PI * 2;
          return { vx: Math.cos(a) * 70, vy: Math.sin(a) * 70, x: Math.cos(a) * 30, y: Math.sin(a) * 30 };
        }),
      },
    ];
  }
}
