// Emberwick — The Night of Lanterns. A point-and-click adventure.
// Boot, game loop, input (mouse, keyboard, touch) and the HUD: objective
// bar, dialogue bar, inventory strip, help overlay and title screen.

import { createState } from './state.js';
import { ensureAudio, setMuted, playPop } from './audio.js';
import { paintSquare, squareHotspots, SQUARE_BOUNDS } from './scene-square.js';
import { paintGarden, gardenHotspots, GARDEN_BOUNDS } from './scene-garden.js';
import { paintEnding, updateEnding } from './scene-ending.js';
import { drawInventory, clickInventory, inventoryHit, STRIP } from './inventory.js';
import { hotspotAt, hotspotLabel, approachPoint, drawHotspotHints, drawCursorLabel } from './hotspots.js';
import { walkTo, updateWalk, walkByKeys } from './walk.js';
import { advanceDialogue, currentLine, say } from './dialogue.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = 1280;
const H = 720;

let state = createState();
const params = new URLSearchParams(location.search);
applyShot(state, params.get('shot'));

const keys = new Set();
let mouse = { x: -100, y: -100, inside: false };
let hover = null;
let cycleIndex = -1;
let lastFrame = performance.now();

// Buttons in the top-right corner: sound and help.
const BTN_SOUND = { x: 1150, y: 14, w: 52, h: 34 };
const BTN_HELP = { x: 1210, y: 14, w: 52, h: 34 };

function currentHotspots() {
  if (state.scene === 'square') return squareHotspots(state);
  if (state.scene === 'garden') return gardenHotspots(state);
  return [];
}

function currentBounds() {
  if (state.scene === 'square') return SQUARE_BOUNDS;
  if (state.scene === 'garden') return GARDEN_BOUNDS;
  return null;
}

function toGameCoords(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * W,
    y: ((e.clientY - r.top) / r.height) * H,
  };
}

function startGame() {
  ensureAudio();
  state.started = true;
  state.scene = 'square';
  state.startStamp = state.time;
  playPop();
}

function restartGame() {
  const shot = params.get('shot');
  state = createState();
  applyShot(state, shot);
  cycleIndex = -1;
  hover = null;
}

function interactWith(hotspot) {
  const point = approachPoint(hotspot, state);
  // Keep the approach point inside the walkable band: a target outside
  // it can never be reached and Mira would walk against the edge forever.
  const b = currentBounds();
  if (b) {
    point.x = Math.max(b.x0, Math.min(b.x1, point.x));
    point.y = Math.max(b.y0, Math.min(b.y1, point.y));
  }
  walkTo(state, point.x, point.y, () => {
    if (state.selectedItem && hotspot.useWith) {
      const used = hotspot.useWith(state.selectedItem);
      if (used) {
        state.selectedItem = null;
        return;
      }
      // The item does not fit here: Mira says so.
      say(state, 'Mira', `That doesn't help here.`);
      state.selectedItem = null;
      return;
    }
    hotspot.onUse();
  });
}

function handleClick(x, y) {
  state.clicks += 1;
  ensureAudio();
  if (!state.started) {
    startGame();
    return;
  }
  if (state.scene === 'ending') {
    restartGame();
    return;
  }
  if (state.helpOpen) {
    state.helpOpen = false;
    return;
  }
  // Top-right buttons.
  if (x >= BTN_SOUND.x && x <= BTN_SOUND.x + BTN_SOUND.w && y >= BTN_SOUND.y && y <= BTN_SOUND.y + BTN_SOUND.h) {
    state.muted = !state.muted;
    setMuted(state.muted);
    return;
  }
  if (x >= BTN_HELP.x && x <= BTN_HELP.x + BTN_HELP.w && y >= BTN_HELP.y && y <= BTN_HELP.y + BTN_HELP.h) {
    state.helpOpen = true;
    return;
  }
  // A line of dialogue is showing: any click reads on.
  if (state.dialogueOpen) {
    advanceDialogue(state);
    return;
  }
  // The inventory strip.
  if (y >= STRIP.y) {
    clickInventory(state, x, y);
    return;
  }
  const spots = currentHotspots();
  const hotspot = hotspotAt(spots, x, y);
  if (hotspot) {
    interactWith(hotspot);
    return;
  }
  // Empty ground: just walk there.
  const b = currentBounds();
  const gx = Math.max(b.x0, Math.min(b.x1, x));
  const gy = Math.max(b.y0, Math.min(b.y1, y));
  walkTo(state, gx, gy);
}

function handleRightClick(x, y) {
  if (!state.started || state.scene === 'ending' || state.dialogueOpen) return;
  if (state.selectedItem) {
    state.selectedItem = null;
    return;
  }
  const hotspot = hotspotAt(currentHotspots(), x, y);
  if (hotspot && hotspot.look) hotspot.look();
}

canvas.addEventListener('mousemove', (e) => {
  const p = toGameCoords(e);
  mouse = { x: p.x, y: p.y, inside: true };
  hover = state.started && !state.dialogueOpen ? hotspotAt(currentHotspots(), p.x, p.y) : null;
  canvas.style.cursor = hover || inventoryHit(state, p.x, p.y) >= 0 ? 'pointer' : 'default';
});

canvas.addEventListener('mouseleave', () => {
  mouse.inside = false;
  hover = null;
});

canvas.addEventListener('click', (e) => {
  const p = toGameCoords(e);
  handleClick(p.x, p.y);
});

canvas.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  const p = toGameCoords(e);
  handleRightClick(p.x, p.y);
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') {
    e.preventDefault();
    const spots = currentHotspots();
    if (spots.length === 0) return;
    cycleIndex = (cycleIndex + 1) % spots.length;
    hover = spots[cycleIndex];
    return;
  }
  keys.add(e.code);
  if (e.code === 'Enter' || e.code === 'Space') {
    e.preventDefault();
    if (!state.started) {
      startGame();
      return;
    }
    if (state.scene === 'ending') {
      restartGame();
      return;
    }
    if (state.dialogueOpen) {
      advanceDialogue(state);
      return;
    }
    if (hover) interactWith(hover);
    return;
  }
  if (e.code === 'Escape') {
    if (state.helpOpen) state.helpOpen = false;
    else if (state.selectedItem) state.selectedItem = null;
    else if (state.dialogueOpen) advanceDialogue(state);
    return;
  }
  if (e.code === 'KeyH') {
    state.helpOpen = !state.helpOpen;
    return;
  }
  if (e.code === 'KeyM') {
    state.muted = !state.muted;
    setMuted(state.muted);
    return;
  }
  if (e.code === 'KeyR') {
    restartGame();
    return;
  }
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
    e.preventDefault();
  }
});

window.addEventListener('keyup', (e) => {
  keys.delete(e.code);
});

// ---- HUD ----

function drawObjectiveBar() {
  const lit = state.flags.lanternsLit.filter(Boolean).length;
  ctx.save();
  ctx.fillStyle = 'rgba(20,12,28,0.72)';
  ctx.beginPath();
  ctx.roundRect(14, 14, 520, 34, 8);
  ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Light the three festival lanterns before moonrise', 28, 32);
  for (let i = 0; i < 3; i++) {
    const cx = 440 + i * 18;
    ctx.fillStyle = state.flags.lanternsLit[i] ? '#ffb45e' : 'rgba(232,220,192,0.25)';
    ctx.beginPath();
    ctx.arc(cx, 31, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#e8dcc0';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(`${lit}/3`, 490, 32);
  // Sound + help buttons.
  for (const [btn, label] of [[BTN_SOUND, state.muted ? 'muted' : 'sound'], [BTN_HELP, '? help']]) {
    ctx.fillStyle = 'rgba(20,12,28,0.72)';
    ctx.beginPath();
    ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 8);
    ctx.fill();
    ctx.fillStyle = '#e8dcc0';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1);
  }
  ctx.textAlign = 'left';
  ctx.restore();
}

function drawDialogueBar() {
  const line = currentLine(state);
  if (!line) return;
  ctx.save();
  ctx.fillStyle = 'rgba(20,12,28,0.88)';
  ctx.beginPath();
  ctx.roundRect(300, 56, 680, 100, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,215,106,0.6)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(line.speaker, 326, 70);
  ctx.fillStyle = '#f6efdd';
  ctx.font = '19px Georgia, serif';
  wrapText(line.text, 326, 96, 628, 26);
  ctx.fillStyle = 'rgba(232,220,192,0.6)';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('click to continue ▼', 954, 134);
  ctx.restore();
}

function wrapText(text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, yy);
}

function drawHelp() {
  ctx.save();
  ctx.fillStyle = 'rgba(10,6,18,0.78)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(30,20,44,0.97)';
  ctx.beginPath();
  ctx.roundRect(340, 110, 600, 470, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('How to play', 640, 160);
  ctx.fillStyle = '#f2ead8';
  ctx.font = '17px Georgia, serif';
  const lines = [
    'Mira must light the three festival lanterns before moonrise.',
    '',
    'Click the ground to walk. Click a person or a thing to use it.',
    'Right-click anything to look at it closely.',
    'Click an object in your satchel, then click where to use it.',
    '',
    'Arrow keys / WASD — walk    Tab — hop between hotspots',
    'Enter / Space — use    Esc — put an object down',
    'H — this help    M — sound on/off    R — start over',
    '',
    'Talk to everyone. Bram and Tobin remember what you did —',
    'and the garden is worth a second look once the chime sings.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 640, 200 + i * 28));
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('Click anywhere to close', 640, 545);
  ctx.restore();
}

function drawTitle() {
  // The square, dimmed, behind the title.
  paintSquare(ctx, state, state.time);
  ctx.fillStyle = 'rgba(16,10,28,0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.fillText('EMBERWICK', 640, 250);
  ctx.fillStyle = '#f2ead8';
  ctx.font = 'italic 34px Georgia, serif';
  ctx.fillText('The Night of Lanterns', 640, 305);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#e8dcc0';
  ctx.fillText('A point-and-click adventure in one small village, on one long dusk.', 640, 360);
  ctx.fillText('Help Mira light the three festival lanterns before moonrise.', 640, 390);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 24px Georgia, serif';
  const pulse = 0.7 + 0.3 * Math.sin(state.time * 3);
  ctx.globalAlpha = pulse;
  ctx.fillText('— Click to begin —', 640, 470);
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(232,220,192,0.75)';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Mouse to walk & use · Right-click to look · Arrows to move · H for help', 640, 520);
  ctx.restore();
}

// ---- Main loop ----

function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  state.time += dt;

  // Keyboard walking.
  if (state.started && state.scene !== 'ending' && !state.dialogueOpen && !state.helpOpen) {
    walkByKeys(state, keys, dt, currentBounds());
  }
  updateWalk(state, dt, currentBounds());

  // The win: once the last dialogue line is read, the parade begins.
  if (state.pendingWin && !state.dialogueOpen) {
    state.pendingWin = false;
    state.scene = 'ending';
    state.mira.x = 640;
    state.mira.y = 600;
    state.mira.tx = 640;
    state.mira.ty = 600;
    state.mira.walking = false;
    state.mira.facing = 1;
  }
  if (state.scene === 'ending') updateEnding(state, dt);

  // Paint.
  ctx.clearRect(0, 0, W, H);
  if (!state.started) {
    drawTitle();
  } else if (state.scene === 'square') {
    paintSquare(ctx, state, state.time);
  } else if (state.scene === 'garden') {
    paintGarden(ctx, state, state.time);
  } else if (state.scene === 'ending') {
    paintEnding(ctx, state, state.time);
  }
  if (state.started && state.scene !== 'ending') {
    drawHotspotHints(ctx, currentHotspots(), hover, state.time);
    drawObjectiveBar();
    drawDialogueBar();
    drawInventory(ctx, state, state.time);
    if (mouse.inside) drawCursorLabel(ctx, hover, state, mouse.x, mouse.y);
  }
  if (state.helpOpen) drawHelp();
  requestAnimationFrame(frame);
}

// A small hook for the automated playtest: the game exposes its state and
// the current hotspots, so a test can click exactly what a player would.
window.__pnc = {
  state: () => state,
  keys: () => [...keys],
  hotspots: () => currentHotspots().map((h) => ({ id: h.id, rect: h.rect, label: hotspotLabel(h, state) })),
  hotspotCenter: (id) => {
    const h = currentHotspots().find((s) => s.id === id);
    if (!h) return null;
    return { x: h.rect.x + h.rect.w / 2, y: h.rect.y + h.rect.h / 2 };
  },
};

requestAnimationFrame(frame);
