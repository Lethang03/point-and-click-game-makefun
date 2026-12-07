// Painted art: every backdrop, character and prop is drawn with canvas
// paths and gradients, so the game ships no image files at all. A seeded
// random keeps the stars and cobbles the same on every run.

// Deterministic pseudo-random from a seed, so the sky never reshuffles.
export function srand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function glow(ctx, x, y, r, color, alpha = 0.55) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

export function drawSky(ctx, W, H, t, starsSeed = 7) {
  const g = ctx.createLinearGradient(0, 0, 0, H * 0.62);
  g.addColorStop(0, '#1c1440');
  g.addColorStop(0.45, '#4b2a63');
  g.addColorStop(0.75, '#a34d5e');
  g.addColorStop(1, '#e08a4e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H * 0.62);
  // Stars, fading in as the sky darkens upward.
  const rnd = srand(starsSeed);
  for (let i = 0; i < 130; i++) {
    const x = rnd() * W;
    const y = rnd() * H * 0.42;
    const r = 0.5 + rnd() * 1.4;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.7 + i));
    ctx.globalAlpha = tw * (0.25 + 0.75 * (1 - y / (H * 0.45)));
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Moon with a soft halo.
  glow(ctx, 1080, 96, 120, 'rgba(255,244,200,0.5)', 0.7);
  ctx.fillStyle = '#fdf3c8';
  ctx.beginPath();
  ctx.arc(1080, 96, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(214,196,150,0.6)';
  ctx.beginPath();
  ctx.arc(1066, 86, 8, 0, Math.PI * 2);
  ctx.arc(1092, 108, 6, 0, Math.PI * 2);
  ctx.arc(1078, 112, 4, 0, Math.PI * 2);
  ctx.fill();
  // Slow clouds catching the sunset.
  ctx.fillStyle = 'rgba(226,138,110,0.35)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 340 + t * 6) % (W + 300)) - 150;
    const cy = 120 + i * 42;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 120, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 70, cy + 8, 80, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawDistantRoofs(ctx, W, horizonY) {
  ctx.fillStyle = '#2c2144';
  const rnd = srand(31);
  let x = -20;
  while (x < W + 40) {
    const w = 90 + rnd() * 90;
    const h = 34 + rnd() * 46;
    ctx.fillRect(x, horizonY - h, w, h);
    ctx.beginPath();
    ctx.moveTo(x - 8, horizonY - h);
    ctx.lineTo(x + w / 2, horizonY - h - 26 - rnd() * 18);
    ctx.lineTo(x + w + 8, horizonY - h);
    ctx.closePath();
    ctx.fillStyle = '#241a38';
    ctx.fill();
    ctx.fillStyle = '#2c2144';
    // A lit window or two in the distance.
    if (rnd() > 0.4) {
      ctx.fillStyle = 'rgba(255,190,90,0.85)';
      ctx.fillRect(x + w * 0.3, horizonY - h + 12, 10, 14);
      ctx.fillStyle = '#2c2144';
    }
    x += w + 6 + rnd() * 30;
  }
}

export function drawGround(ctx, W, H, horizonY) {
  const g = ctx.createLinearGradient(0, horizonY, 0, H);
  g.addColorStop(0, '#6b5a6e');
  g.addColorStop(0.25, '#5d4f63');
  g.addColorStop(1, '#3a2f42');
  ctx.fillStyle = g;
  ctx.fillRect(0, horizonY, W, H - horizonY);
  // Cobbles, bigger toward the viewer.
  const rnd = srand(99);
  for (let row = 0; row < 7; row++) {
    const y = horizonY + 8 + row * row * 2.1 + row * 16;
    const s = 10 + row * 5;
    for (let x = -20; x < W + 20; x += s + 4) {
      const off = (row % 2) * (s / 2);
      ctx.fillStyle = `rgba(${40 + rnd() * 30},${32 + rnd() * 22},${52 + rnd() * 26},0.55)`;
      ctx.beginPath();
      ctx.ellipse(x + off, y, s / 2, s / 3.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Warm light pooling from the lanterns and windows.
  glow(ctx, W * 0.5, horizonY + 60, 420, 'rgba(255,170,80,0.20)', 0.5);
}

export function drawHouse(ctx, x, y, w, h, wall, roof, lit) {
  ctx.fillStyle = wall;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - 10, y);
  ctx.lineTo(x + w / 2, y - 34);
  ctx.lineTo(x + w + 10, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a2c22';
  ctx.fillRect(x + w - 26, y - 52, 14, 34);
  // Windows, some lit.
  for (let i = 0; i < 2; i++) {
    const wx = x + 16 + i * (w - 52);
    ctx.fillStyle = '#241a30';
    ctx.fillRect(wx, y + 22, 26, 34);
    if (lit[i]) {
      ctx.fillStyle = 'rgba(255,196,96,0.95)';
      ctx.fillRect(wx + 3, y + 25, 20, 28);
      ctx.fillStyle = '#241a30';
      ctx.fillRect(wx + 12, y + 25, 2, 28);
      glow(ctx, wx + 13, y + 39, 40, 'rgba(255,180,80,0.5)', 0.4);
    }
  }
  ctx.fillStyle = '#2c1e2e';
  ctx.fillRect(x + w / 2 - 14, y + h - 52, 28, 52);
}

export function drawOak(ctx, x, y, kiteStuck, t) {
  // Trunk, leaning a little, with roots.
  ctx.strokeStyle = '#4a3226';
  ctx.lineCap = 'round';
  ctx.lineWidth = 26;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x - 14, y - 90, x - 30, y - 160);
  ctx.stroke();
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(x - 18, y - 100);
  ctx.quadraticCurveTo(x - 70, y - 150, x - 96, y - 190);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 24, y - 130);
  ctx.quadraticCurveTo(x + 30, y - 170, x + 60, y - 210);
  ctx.stroke();
  // Canopy: layered blobs, dusk-lit at the edges.
  const blobs = [
    [-70, -210, 86, '#3d5a34'], [10, -235, 96, '#46683a'], [80, -205, 72, '#3d5a34'],
    [-20, -280, 80, '#527a42'], [50, -265, 66, '#5d8a48'], [-110, -250, 56, '#46683a'],
  ];
  for (const [bx, by, r, c] of blobs) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(x + bx, y + by, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,170,90,0.25)';
  ctx.beginPath();
  ctx.arc(x + 30, y - 250, 60, 0, Math.PI * 2);
  ctx.fill();
  // The stuck kite, tangled high in the branches, swaying gently.
  if (kiteStuck) {
    const sway = Math.sin(t * 1.2) * 4;
    const kx = x + 58 + sway;
    const ky = y - 218;
    ctx.strokeStyle = 'rgba(240,230,200,0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(kx, ky + 26);
    ctx.quadraticCurveTo(kx + 10, ky + 60, kx - 4, ky + 92);
    ctx.stroke();
    ctx.fillStyle = '#e2543e';
    ctx.beginPath();
    ctx.moveTo(kx, ky - 18);
    ctx.lineTo(kx + 22, ky + 6);
    ctx.lineTo(kx, ky + 30);
    ctx.lineTo(kx - 22, ky + 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f6c445';
    ctx.beginPath();
    ctx.moveTo(kx, ky - 18);
    ctx.lineTo(kx + 22, ky + 6);
    ctx.lineTo(kx, ky + 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#7a2e22';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(kx - 22, ky + 6);
    ctx.lineTo(kx + 22, ky + 6);
    ctx.stroke();
  }
}

export function drawWell(ctx, x, y) {
  // Stone well with a little roof and a bucket on a frayed rope.
  ctx.fillStyle = '#8a7f8e';
  ctx.beginPath();
  ctx.ellipse(x, y, 66, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6f6474';
  ctx.fillRect(x - 62, y - 58, 124, 58);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let i = 0; i < 5; i++) ctx.fillRect(x - 62 + i * 26, y - 58, 3, 58);
  ctx.fillStyle = '#2a2030';
  ctx.beginPath();
  ctx.ellipse(x, y - 58, 58, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3d2c22';
  ctx.fillRect(x - 66, y - 128, 10, 74);
  ctx.fillRect(x + 56, y - 128, 10, 74);
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath();
  ctx.moveTo(x - 84, y - 118);
  ctx.lineTo(x, y - 168);
  ctx.lineTo(x + 84, y - 118);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d2a22';
  ctx.fillRect(x - 84, y - 122, 168, 8);
  // Rope and bucket hanging in the dark.
  ctx.strokeStyle = '#c9b48a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y - 122);
  ctx.lineTo(x, y - 66);
  ctx.stroke();
  ctx.fillStyle = '#7a5a34';
  ctx.fillRect(x - 16, y - 66, 32, 22);
  ctx.fillStyle = '#5d4226';
  ctx.fillRect(x - 16, y - 66, 32, 5);
}

export function drawStall(ctx, x, y, t) {
  // Bram's bakery stall: striped awning, warm counter, loaves and buns.
  ctx.fillStyle = '#5d4226';
  ctx.fillRect(x - 8, y - 150, 8, 150);
  ctx.fillRect(x + 118, y - 150, 8, 150);
  ctx.fillStyle = '#8a5a34';
  ctx.fillRect(x - 16, y - 44, 156, 44);
  ctx.fillStyle = '#6f4526';
  ctx.fillRect(x - 16, y - 44, 156, 8);
  // Awning stripes.
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? '#e8e0c8' : '#c65a4a';
    ctx.fillRect(x - 22 + i * 26, y - 186, 26, 40);
    ctx.beginPath();
    ctx.moveTo(x - 22 + i * 26, y - 146);
    ctx.lineTo(x - 22 + i * 26 + 13, y - 132);
    ctx.lineTo(x - 22 + i * 26 + 26, y - 146);
    ctx.closePath();
    ctx.fill();
  }
  glow(ctx, x + 62, y - 90, 90, 'rgba(255,180,90,0.45)', 0.5);
  // Loaves, buns and a pie on the counter.
  const bread = (bx, by, w, h, c) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(bx, by, w, h, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.beginPath();
    ctx.ellipse(bx, by - 2, w * 0.7, h * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  bread(x + 16, y - 52, 20, 10, '#c98f4e');
  bread(x + 52, y - 50, 16, 9, '#b5773a');
  bread(x + 84, y - 52, 22, 11, '#d9a55e');
  bread(x + 116, y - 50, 14, 8, '#a86a32');
  // A steaming pie.
  ctx.fillStyle = '#d9b06a';
  ctx.beginPath();
  ctx.arc(x + 62, y - 58, 12, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  const sw = Math.sin(t * 2) * 3;
  ctx.beginPath();
  ctx.moveTo(x + 58 + sw, y - 72);
  ctx.quadraticCurveTo(x + 62 + sw, y - 82, x + 58 + sw, y - 90);
  ctx.stroke();
}

export function drawLanternPost(ctx, x, y, lit, t, hue = 0) {
  // A tall iron post with a paper festival lantern.
  ctx.strokeStyle = '#2c2233';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - 190);
  ctx.quadraticCurveTo(x, y - 208, x + 26, y - 208);
  ctx.stroke();
  ctx.fillStyle = '#2c2233';
  ctx.beginPath();
  ctx.arc(x, y - 4, 10, 0, Math.PI * 2);
  ctx.fill();
  const lx = x + 30;
  const ly = y - 196;
  const flick = lit ? 0.85 + 0.15 * Math.sin(t * 7 + x) : 0;
  if (lit) glow(ctx, lx, ly, 130, 'rgba(255,166,66,0.6)', 0.75 * flick + 0.2);
  // Paper lantern: ribs and a tassel.
  ctx.fillStyle = lit ? '#ffb45e' : '#d8cbb2';
  ctx.beginPath();
  ctx.ellipse(lx, ly, 26, 32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = lit ? '#a34d1e' : '#8a7f6a';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(lx, ly + i * 11, 24 - Math.abs(i) * 4, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#a34d1e';
  ctx.fillRect(lx - 8, ly - 38, 16, 7);
  ctx.fillStyle = '#c65a4a';
  ctx.fillRect(lx - 2, ly + 32, 4, 16 + Math.sin(t * 2 + hue) * 2);
  if (lit) {
    ctx.fillStyle = '#fff2c8';
    ctx.beginPath();
    ctx.ellipse(lx, ly, 12, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawGate(ctx, x, y, open) {
  // Wrought-iron garden gate between two stone pillars.
  ctx.fillStyle = '#7d7468';
  ctx.fillRect(x - 14, y - 190, 28, 190);
  ctx.fillRect(x + 96, y - 190, 28, 190);
  ctx.fillStyle = '#5d544a';
  ctx.fillRect(x - 20, y - 200, 40, 14);
  ctx.fillRect(x + 90, y - 200, 40, 14);
  ctx.strokeStyle = '#2c2233';
  ctx.lineWidth = 5;
  const spread = open ? 46 : 0;
  for (let i = 0; i < 5; i++) {
    const bx = x + 16 + i * 16 - spread * (i < 2.5 ? 1 : -1) * 0.4;
    ctx.beginPath();
    ctx.moveTo(bx, y - 178);
    ctx.lineTo(bx, y - 6);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(bx, y - 182, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#2c2233';
    ctx.fill();
  }
  ctx.beginPath();
  ctx.moveTo(x + 14, y - 90);
  ctx.lineTo(x + 110, y - 90);
  ctx.stroke();
  if (!open) {
    // A brass padlock.
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.arc(x + 62, y - 96, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x + 62, y - 106, 8, Math.PI, 0);
    ctx.stroke();
  }
}

export function drawHedge(ctx, x, y, w) {
  ctx.fillStyle = '#2e4a2a';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y - 18, w / 2, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a5c34';
  const rnd = srand(5);
  for (let i = 0; i < 14; i++) {
    ctx.beginPath();
    ctx.arc(x + rnd() * w, y - 10 - rnd() * 34, 12 + rnd() * 10, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawRoseBush(ctx, x, y, t) {
  ctx.fillStyle = '#2e4a2a';
  ctx.beginPath();
  ctx.ellipse(x, y - 22, 52, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  const rnd = srand(11);
  for (let i = 0; i < 7; i++) {
    const rx = x - 40 + rnd() * 80;
    const ry = y - 44 + rnd() * 30;
    const sway = Math.sin(t * 1.5 + i) * 1.5;
    ctx.fillStyle = i % 2 ? '#d94f6a' : '#e86a80';
    ctx.beginPath();
    ctx.arc(rx + sway, ry, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.arc(rx + sway - 2, ry - 2, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawChime(ctx, x, y, t, ringing) {
  // Wind chime on a wooden frame: five brass tubes that sway when rung.
  ctx.strokeStyle = '#4a3226';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x - 46, y);
  ctx.lineTo(x + 46, y);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x - 40, y);
  ctx.lineTo(x - 40, y - 60);
  ctx.moveTo(x + 40, y);
  ctx.lineTo(x + 40, y - 60);
  ctx.stroke();
  const amp = ringing ? Math.sin(t * 9) * 6 : Math.sin(t * 0.8) * 1.5;
  for (let i = 0; i < 5; i++) {
    const tx = x - 32 + i * 16;
    const len = 34 + (i % 3) * 12;
    const sway = amp * (0.4 + i * 0.25);
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(tx, y - 2);
    ctx.lineTo(tx + sway, y + 8);
    ctx.stroke();
    ctx.fillStyle = '#d9b84a';
    ctx.fillRect(tx + sway - 3, y + 8, 6, len);
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.fillRect(tx + sway - 3, y + 8, 2, len);
  }
  if (ringing) glow(ctx, x, y + 30, 70, 'rgba(255,220,140,0.5)', 0.5);
}

export function drawFireflies(ctx, t, area, count, seed = 3) {
  const rnd = srand(seed);
  for (let i = 0; i < count; i++) {
    const bx = area.x + rnd() * area.w;
    const by = area.y + rnd() * area.h;
    const x = bx + Math.sin(t * 0.7 + i * 2.1) * 14;
    const y = by + Math.cos(t * 0.9 + i * 1.7) * 10;
    const pulse = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.8 + i * 1.3));
    glow(ctx, x, y, 14, 'rgba(190,255,120,0.8)', 0.8 * pulse);
    ctx.fillStyle = '#e8ffb0';
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---- Characters: drawn by silhouette, so each reads at a glance. ----

export function drawMira(ctx, x, y, facing, bob, walking) {
  const legSwing = walking ? Math.sin(bob * 10) * 7 : 0;
  const bounce = walking ? Math.abs(Math.sin(bob * 10)) * 3 : Math.sin(bob * 2) * 1;
  ctx.save();
  ctx.translate(x, y - bounce);
  ctx.scale(facing, 1);
  // Legs.
  ctx.strokeStyle = '#3a2a3a';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -34);
  ctx.lineTo(-4 + legSwing, 0);
  ctx.moveTo(4, -34);
  ctx.lineTo(4 - legSwing, 0);
  ctx.stroke();
  // Cloak: teal, with a warm lining.
  ctx.fillStyle = '#2e7f7a';
  ctx.beginPath();
  ctx.moveTo(0, -78);
  ctx.quadraticCurveTo(18, -70, 20, -40);
  ctx.quadraticCurveTo(21, -22, 14, -18);
  ctx.lineTo(-14, -18);
  ctx.quadraticCurveTo(-21, -22, -20, -40);
  ctx.quadraticCurveTo(-18, -70, 0, -78);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f6c445';
  ctx.beginPath();
  ctx.moveTo(0, -78);
  ctx.lineTo(8, -62);
  ctx.lineTo(-8, -62);
  ctx.closePath();
  ctx.fill();
  // Hood and face.
  ctx.fillStyle = '#2e7f7a';
  ctx.beginPath();
  ctx.arc(0, -82, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(3, -81, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a30';
  ctx.beginPath();
  ctx.arc(6, -83, 1.6, 0, Math.PI * 2);
  ctx.arc(11, -83, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // Her little lantern, glowing in her hand.
  ctx.strokeStyle = '#2e7f7a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(14, -52);
  ctx.lineTo(24, -40);
  ctx.stroke();
  glow(ctx, 27, -34, 26, 'rgba(255,190,90,0.7)', 0.8);
  ctx.fillStyle = '#ffb45e';
  ctx.beginPath();
  ctx.arc(27, -34, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff2c8';
  ctx.beginPath();
  ctx.arc(27, -34, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawBram(ctx, x, y, t) {
  const breathe = Math.sin(t * 1.4) * 1.5;
  ctx.save();
  ctx.translate(x, y);
  // Round baker: striped shirt, white apron, tall hat.
  ctx.fillStyle = '#7a4a3a';
  ctx.beginPath();
  ctx.ellipse(0, -34 + breathe * 0.3, 30, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2ead8';
  ctx.beginPath();
  ctx.ellipse(0, -30, 22, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c65a4a';
  ctx.fillRect(-26, -52, 52, 8);
  ctx.fillRect(-24, -36, 48, 6);
  // Head and hat.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, -72, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d3a22';
  ctx.beginPath();
  ctx.arc(0, -84, 15, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#f8f4e8';
  ctx.fillRect(-15, -100, 30, 16);
  ctx.beginPath();
  ctx.ellipse(0, -100, 17, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Moustache and eyes.
  ctx.fillStyle = '#5d3a22';
  ctx.beginPath();
  ctx.ellipse(-4, -66, 6, 2.5, 0.2, 0, Math.PI * 2);
  ctx.ellipse(4, -66, 6, 2.5, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a30';
  ctx.beginPath();
  ctx.arc(-6, -74, 1.8, 0, Math.PI * 2);
  ctx.arc(6, -74, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // Arms resting on the counter.
  ctx.strokeStyle = '#7a4a3a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-24, -44);
  ctx.lineTo(-34, -18);
  ctx.moveTo(24, -44);
  ctx.lineTo(34, -18);
  ctx.stroke();
  ctx.restore();
}

export function drawTobin(ctx, x, y, t) {
  const sway = Math.sin(t * 0.9) * 1.2;
  ctx.save();
  ctx.translate(x + sway, y);
  // Tall thin gardener, wide straw hat, long beard, watering can at his side.
  ctx.strokeStyle = '#4a3a2c';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -40);
  ctx.lineTo(-8, 0);
  ctx.moveTo(6, -40);
  ctx.lineTo(8, 0);
  ctx.stroke();
  ctx.fillStyle = '#5d6e46';
  ctx.beginPath();
  ctx.moveTo(0, -92);
  ctx.quadraticCurveTo(16, -84, 15, -52);
  ctx.lineTo(-15, -52);
  ctx.quadraticCurveTo(-16, -84, 0, -92);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2ead8';
  ctx.beginPath();
  ctx.moveTo(-10, -78);
  ctx.quadraticCurveTo(0, -60, 10, -78);
  ctx.lineTo(8, -52);
  ctx.lineTo(-8, -52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.arc(0, -96, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2f2f2';
  ctx.beginPath();
  ctx.ellipse(0, -82, 9, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.ellipse(0, -106, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -110, 13, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a30';
  ctx.beginPath();
  ctx.arc(-5, -97, 1.6, 0, Math.PI * 2);
  ctx.arc(5, -97, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // Watering can.
  ctx.fillStyle = '#7a8a9a';
  ctx.fillRect(20, -26, 18, 16);
  ctx.strokeStyle = '#7a8a9a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(38, -22);
  ctx.lineTo(50, -30);
  ctx.stroke();
  ctx.restore();
}

export function drawCat(ctx, x, y, t, sitting = true) {
  const tail = Math.sin(t * 2) * 4;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#d98a3a';
  if (sitting) {
    ctx.beginPath();
    ctx.ellipse(0, -12, 16, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -32, 11, 0, Math.PI * 2);
    ctx.fill();
    // Ears.
    ctx.beginPath();
    ctx.moveTo(-9, -40);
    ctx.lineTo(-6, -50);
    ctx.lineTo(-1, -41);
    ctx.moveTo(9, -40);
    ctx.lineTo(6, -50);
    ctx.lineTo(1, -41);
    ctx.fill();
    // Tail curled around.
    ctx.strokeStyle = '#d98a3a';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(14, -6);
    ctx.quadraticCurveTo(26 + tail, -4, 22, -18);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.ellipse(0, -10, 20, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(18, -16, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d98a3a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-18, -10);
    ctx.quadraticCurveTo(-30, -22, -22, -30 + tail);
    ctx.stroke();
  }
  // Stripes and face.
  ctx.strokeStyle = '#a86a32';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-8, -22);
  ctx.lineTo(-4, -22);
  ctx.moveTo(4, -22);
  ctx.lineTo(8, -22);
  ctx.stroke();
  ctx.fillStyle = '#241a30';
  ctx.beginPath();
  ctx.arc(-4, -33, 1.5, 0, Math.PI * 2);
  ctx.arc(4, -33, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
