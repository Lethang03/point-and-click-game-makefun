// Hotspots: the clickable things in a scene. A hotspot knows its rectangle,
// the label the cursor shows, what Mira says when the player looks at it,
// and what happens when she walks up and interacts — or when the player
// uses a carried item on it. The cursor always says what answers back.

import { playClick } from './audio.js';

// A hotspot: { id, rect:{x,y,w,h}, label(state), look(state), onUse(state),
// useWith(state, itemId) -> true when the item did something, walkTo:{x,y} }
export function hotspotAt(hotspots, x, y) {
  for (let i = hotspots.length - 1; i >= 0; i--) {
    const r = hotspots[i].rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return hotspots[i];
  }
  return null;
}

export function hotspotLabel(hotspot, state) {
  if (typeof hotspot.label === 'function') return hotspot.label(state);
  return hotspot.label;
}

// Where Mira stands to work on this hotspot.
export function approachPoint(hotspot, state) {
  if (hotspot.walkTo) return hotspot.walkTo;
  const r = hotspot.rect;
  const m = state.mira;
  const x = Math.max(60, Math.min(1220, r.x + r.w / 2 + (m.x < r.x + r.w / 2 ? -70 : 70)));
  return { x, y: Math.min(640, r.y + r.h + 10) };
}

export function drawHotspotHints(ctx, hotspots, hover, t) {
  // A soft shimmer on the hovered hotspot, so usable things look usable.
  if (!hover) return;
  const r = hover.rect;
  ctx.save();
  ctx.globalAlpha = 0.25 + 0.1 * Math.sin(t * 4);
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.strokeRect(r.x, r.y, r.w, r.h);
  ctx.restore();
}

export function drawCursorLabel(ctx, hover, state, mx, my) {
  if (!hover || state.dialogueOpen || state.helpOpen) return;
  const label = hotspotLabel(hover, state);
  const prefix = state.selectedItem ? `Use ${state.selectedItem} on ` : '';
  const text = prefix + label;
  ctx.save();
  ctx.font = '15px Georgia, serif';
  const w = ctx.measureText(text).width + 18;
  const x = Math.max(8, Math.min(1280 - w - 8, mx + 16));
  const y = Math.max(8, my - 30);
  ctx.fillStyle = 'rgba(20,12,28,0.88)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, 26, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,215,106,0.7)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 9, y + 14);
  ctx.restore();
}

export { playClick };
