// The lantern garden: Tobin's walled garden behind the square. Three dark
// festival lanterns, a wind chime, a firefly bush, and Tobin himself —
// who remembers whether you rang the chime before you spoke to him.

import {
  drawSky, drawGround, drawHedge, drawRoseBush, drawChime, drawFireflies,
  drawLanternPost, drawTobin, drawMira, drawGate,
} from './art.js';
import { giveItem, takeItem, hasItem } from './state.js';
import { tobinGreeting, miraThought, sayMany } from './dialogue.js';
import { playChime, playPluck, playPop, playSuccess } from './audio.js';

export const GARDEN_BOUNDS = { x0: 60, x1: 1220, y0: 470, y1: 640 };

export function paintGarden(ctx, state, t) {
  const f = state.flags;
  drawSky(ctx, 1280, 720, t, 21);
  drawGround(ctx, 1280, 720, 430);
  drawHedge(ctx, 0, 452, 1280);
  // A stone path winding to the lanterns.
  ctx.fillStyle = 'rgba(214,200,170,0.35)';
  ctx.beginPath();
  ctx.ellipse(640, 560, 420, 60, 0, 0, Math.PI * 2);
  ctx.fill();
  drawChime(ctx, 190, 400, t, f.chimeRung);
  drawRoseBush(ctx, 560, 560, t);
  drawTobin(ctx, 470, 560, t);
  // The three festival lanterns.
  drawLanternPost(ctx, 300, 560, f.lanternsLit[0], t, 0);
  drawLanternPost(ctx, 660, 560, f.lanternsLit[1], t, 2);
  drawLanternPost(ctx, 1020, 560, f.lanternsLit[2], t, 4);
  // The firefly bush, dark until the chime calls them out.
  ctx.fillStyle = '#2e4a2a';
  ctx.beginPath();
  ctx.ellipse(1130, 530, 70, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a5c34';
  ctx.beginPath();
  ctx.arc(1100, 505, 30, 0, Math.PI * 2);
  ctx.arc(1160, 510, 26, 0, Math.PI * 2);
  ctx.fill();
  if (f.chimeRung && !f.firefliesCaught) {
    drawFireflies(ctx, t, { x: 1060, y: 460, w: 160, h: 110 }, 14, 7);
  }
  if (f.firefliesCaught) {
    drawFireflies(ctx, t, { x: 1060, y: 460, w: 160, h: 110 }, 4, 9);
  }
  // The bench where Tobin left the jar.
  ctx.fillStyle = '#5d4226';
  ctx.fillRect(760, 520, 90, 10);
  ctx.fillRect(768, 530, 8, 26);
  ctx.fillRect(834, 530, 8, 26);
  if (!f.jarGot && f.metTobin) {
    ctx.fillStyle = 'rgba(200,230,255,0.4)';
    ctx.beginPath();
    ctx.moveTo(798, 500);
    ctx.lineTo(794, 520);
    ctx.quadraticCurveTo(805, 526, 816, 520);
    ctx.lineTo(812, 500);
    ctx.closePath();
    ctx.fill();
  }
  drawGate(ctx, 60, 560, true);
  const m = state.mira;
  drawMira(ctx, m.x, m.y, m.facing, m.bob, m.walking);
}

function lightLantern(state, index) {
  const f = state.flags;
  if (f.lanternsLit[index]) {
    miraThought(state, 'It burns steady and warm. One of Emberwick\u2019s little suns.');
    return;
  }
  if (!f.firefliesCaught) {
    if (!f.chimeRung) {
      miraThought(state, 'Dark and cold. Tobin says the lanterns drink firefly light — and fireflies only dance to the chime\u2019s song.');
    } else {
      miraThought(state, 'The fireflies are out! I need them in the jar first — the bush, quickly, before the song fades.');
    }
    return;
  }
  f.lanternsLit[index] = true;
  state.puzzlesSolved += 1;
  playSuccess();
  const lit = f.lanternsLit.filter(Boolean).length;
  if (lit === 3) {
    f.won = true;
    state.endStamp = state.time;
    sayMany(state, [
      ['Mira', '\u2018Three lanterns burning! Look at them glow!\u2019'],
      ['Tobin', '\u2018That\u2019s it, Mira! That\u2019s the light Emberwick waits all year for!\u2019'],
      ['Mira', '\u2018The parade can begin. Come on, Tobin — everyone\u2019s waiting in the square!\u2019'],
    ]);
    // The ending opens once the last line is read.
    state.pendingWin = true;
  } else {
    miraThought(state, `One lantern lit — ${lit} of three. Its light spills warm across the garden.`);
  }
}

export function gardenHotspots(state) {
  const f = state.flags;
  const lantern = (index, x) => ({
    id: `lantern${index + 1}`,
    rect: { x: x - 10, y: 336, w: 60, h: 226 },
    label: () => (f.lanternsLit[index] ? `Festival lantern ${['I', 'II', 'III'][index]} (lit)` : `Festival lantern ${['I', 'II', 'III'][index]} (unlit)`),
    look: () => miraThought(state, f.lanternsLit[index] ? 'It burns steady, warm as a little sun.' : 'A tall paper lantern, dark and waiting. It needs firefly light.'),
    onUse: () => lightLantern(state, index),
    useWith: (item) => {
      if (item === 'fireflies') {
        lightLantern(state, index);
        return true;
      }
      return false;
    },
  });
  return [
    // The exit first, so the chime beside it wins any overlap.
    {
      id: 'gateExit',
      rect: { x: 44, y: 360, w: 140, h: 200 },
      label: () => 'Gate — back to the square',
      look: () => miraThought(state, 'The gate back to the village square, where Bram and the parade are waiting.'),
      onUse: () => {
        state.scene = 'square';
        state.mira.x = 1080;
        state.mira.y = 600;
        state.mira.tx = 1080;
        state.mira.ty = 600;
        state.mira.walking = false;
        playPop();
      },
    },
    lantern(0, 300),
    lantern(1, 660),
    lantern(2, 1020),
    {
      id: 'chime',
      rect: { x: 136, y: 330, w: 110, h: 110 },
      label: () => 'Wind chime',
      look: () => miraThought(state, 'Five brass tubes on a wooden frame. Tobin says their song is what calls the fireflies out.'),
      onUse: () => {
        if (!f.chimeRung) {
          f.chimeRung = true;
          state.puzzlesSolved += 1;
          playChime();
          sayMany(state, [
            ['Mira', '\u2018The chime sings — high and clear, like glass bells.\u2019'],
            ['Mira', '\u2018Look! Lights in the bush — the fireflies are coming out!\u2019'],
          ]);
        } else {
          playChime();
          miraThought(state, 'The chime sings again. The fireflies dance a little faster.');
        }
      },
    },
    {
      id: 'bush',
      rect: { x: 1080, y: 470, w: 140, h: 100 },
      label: () => (f.chimeRung ? 'Firefly bush (glowing)' : 'Firefly bush (dark)'),
      look: () => miraThought(state, f.chimeRung ? 'Fireflies drift above the leaves like slow green-gold sparks.' : 'A thick dark bush. Tobin says fireflies sleep in there by day.'),
      onUse: () => {
        if (!f.chimeRung) {
          miraThought(state, 'Nothing but leaves and shadow. The fireflies won\u2019t come out until the chime sings.');
        } else if (f.firefliesCaught) {
          miraThought(state, 'A few fireflies still drift here, sleepy and content.');
        } else if (!hasItem(state, 'jar')) {
          miraThought(state, 'The fireflies are out! But I have nothing to catch them in — Tobin mentioned a jar on the bench.');
        } else {
          f.firefliesCaught = true;
          state.puzzlesSolved += 1;
          takeItem(state, 'jar');
          giveItem(state, 'fireflies');
          playPluck();
          miraThought(state, 'Got them! A whole jar of fireflies, glowing soft green-gold. Now — the lanterns!');
        }
      },
    },
    {
      id: 'tobin',
      rect: { x: 420, y: 420, w: 110, h: 142 },
      label: () => 'Old Tobin',
      look: () => miraThought(state, 'Old Tobin, keeper of the garden for fifty years. Straw hat, white beard, and a watering can that has seen better days.'),
      onUse: () => tobinGreeting(state),
    },
    {
      id: 'rose',
      rect: { x: 510, y: 490, w: 110, h: 75 },
      label: () => 'Rose bush',
      look: () => miraThought(state, 'The last rose of summer, still holding its colour against the dusk.'),
      onUse: () => {
        if (!f.roseSmelled) {
          f.roseSmelled = true;
          miraThought(state, 'Mmm — the last rose of summer. It smells like every parade night I can remember. Worth stopping for.');
        } else {
          miraThought(state, 'Still sweet. Some things are worth a second look.');
        }
      },
    },
  ];
}
