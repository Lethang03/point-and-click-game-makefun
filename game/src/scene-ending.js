// The ending: the square at night, all three lanterns burning, fireworks
// over the rooftops and the parade about to begin. A win state with the
// player's time, clicks and puzzles, and a way to play again.

import {
  drawSky, drawDistantRoofs, drawGround, drawHouse, drawOak, drawWell,
  drawStall, drawLanternPost, drawGate, drawMira, drawBram, drawCat,
} from './art.js';

function spawnFirework(state) {
  const colors = ['#ffd76a', '#ff7a6a', '#8affc1', '#9ab8ff', '#ff9ad5'];
  state.fireworks.push({
    x: 200 + Math.random() * 880,
    y: 120 + Math.random() * 160,
    color: colors[Math.floor(Math.random() * colors.length)],
    age: 0,
    life: 1.4 + Math.random() * 0.6,
    parts: Array.from({ length: 26 }, (_, i) => {
      const a = (i / 26) * Math.PI * 2;
      const sp = 60 + Math.random() * 90;
      return { vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, x: 0, y: 0 };
    }),
  });
}

export function updateEnding(state, dt) {
  state.fireworkTimer -= dt;
  if (state.fireworkTimer <= 0) {
    state.fireworkTimer = 0.7 + Math.random() * 0.9;
    spawnFirework(state);
  }
  for (const fw of state.fireworks) {
    fw.age += dt;
    for (const p of fw.parts) {
      p.x += p.vx * dt;
      p.y += p.vy * dt + 30 * dt * dt;
      p.vx *= 0.985;
      p.vy *= 0.985;
    }
  }
  state.fireworks = state.fireworks.filter((fw) => fw.age < fw.life);
}

export function paintEnding(ctx, state, t) {
  drawSky(ctx, 1280, 720, t);
  drawDistantRoofs(ctx, 1280, 430);
  drawGround(ctx, 1280, 720, 430);
  drawHouse(ctx, 36, 330, 170, 100, '#7a5a6e', '#5d3a4a', [true, true]);
  drawHouse(ctx, 1074, 336, 170, 94, '#6e6a8a', '#4a3a5e', [true, true]);
  drawOak(ctx, 185, 560, false, t);
  drawWell(ctx, 335, 560);
  drawStall(ctx, 545, 560, t);
  drawBram(ctx, 622, 560, t);
  drawLanternPost(ctx, 800, 560, true, t);
  drawGate(ctx, 1052, 560, true);
  drawCat(ctx, 700, 585, t, true);
  const m = state.mira;
  drawMira(ctx, m.x, m.y, m.facing, m.bob, false);
  // Fireworks over the rooftops.
  for (const fw of state.fireworks) {
    const alpha = Math.max(0, 1 - fw.age / fw.life);
    for (const p of fw.parts) {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = fw.color;
      ctx.beginPath();
      ctx.arc(fw.x + p.x, fw.y + p.y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  // Parade banner.
  ctx.save();
  ctx.fillStyle = 'rgba(20,12,28,0.82)';
  ctx.beginPath();
  ctx.roundRect(290, 96, 700, 150, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('THE NIGHT OF LANTERNS', 640, 152);
  ctx.fillStyle = '#f2ead8';
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText('Mira lit all three lanterns — the parade can begin!', 640, 192);
  const mins = Math.floor(state.endStamp / 60);
  const secs = Math.floor(state.endStamp % 60);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#c9b48a';
  ctx.fillText(
    `Finished in ${mins}:${String(secs).padStart(2, '0')}  ·  ${state.clicks} clicks  ·  ${state.puzzlesSolved} puzzles solved`,
    640, 222,
  );
  ctx.restore();
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('Click anywhere to play again', 640, 300);
  ctx.restore();
}
