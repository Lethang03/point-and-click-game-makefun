// Inventory strip: the bar along the bottom of the screen. Items are drawn
// as little painted icons; click one to pick it up, click it again (or
// right-click) to put it down, then click a hotspot to use it there.

import { ITEMS } from './state.js';
import { playClick } from './audio.js';

export const STRIP = { x: 0, y: 656, w: 1280, h: 64 };

// Where each carried item's icon sits, left to right.
export function itemSlot(state, index) {
  return { x: 300 + index * 74, y: STRIP.y + 8, w: 64, h: 48 };
}

export function inventoryHit(state, x, y) {
  if (y < STRIP.y || y > STRIP.y + STRIP.h) return -1;
  for (let i = 0; i < state.inventory.length; i++) {
    const s = itemSlot(state, i);
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return i;
  }
  return -1;
}

export function clickInventory(state, x, y) {
  const i = inventoryHit(state, x, y);
  if (i < 0) return false;
  const id = state.inventory[i];
  state.selectedItem = state.selectedItem === id ? null : id;
  playClick();
  return true;
}

export function drawItemIcon(ctx, id, x, y, w, h, selected, t) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  if (id === 'broom') {
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-18, 14);
    ctx.lineTo(14, -12);
    ctx.stroke();
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(14, -12);
    ctx.lineTo(24, -20);
    ctx.stroke();
  } else if (id === 'string') {
    ctx.strokeStyle = '#e8e0c8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#e2543e';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(14, -14);
    ctx.stroke();
    ctx.fillStyle = '#e2543e';
    ctx.beginPath();
    ctx.moveTo(14, -14);
    ctx.lineTo(20, -8);
    ctx.lineTo(14, -6);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'key') {
    ctx.strokeStyle = '#d9b84a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-6, -4, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(2, -4);
    ctx.lineTo(20, -4);
    ctx.moveTo(14, -4);
    ctx.lineTo(14, 4);
    ctx.moveTo(20, -4);
    ctx.lineTo(20, 6);
    ctx.stroke();
  } else if (id === 'jar') {
    ctx.fillStyle = 'rgba(200,230,255,0.35)';
    ctx.strokeStyle = '#c9d8e8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10, -14);
    ctx.lineTo(-12, 8);
    ctx.quadraticCurveTo(0, 16, 12, 8);
    ctx.lineTo(10, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#8a6a3a';
    ctx.fillRect(-11, -18, 22, 5);
  } else if (id === 'fireflies') {
    ctx.fillStyle = 'rgba(200,230,255,0.35)';
    ctx.strokeStyle = '#c9d8e8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10, -14);
    ctx.lineTo(-12, 8);
    ctx.quadraticCurveTo(0, 16, 12, 8);
    ctx.lineTo(10, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#8a6a3a';
    ctx.fillRect(-11, -18, 22, 5);
    for (let i = 0; i < 3; i++) {
      const fx = Math.sin(t * 2 + i * 2) * 5;
      const fy = Math.cos(t * 2.4 + i) * 4;
      ctx.fillStyle = '#e8ffb0';
      ctx.beginPath();
      ctx.arc(fx - 2 + i * 2, fy, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  if (selected) {
    ctx.save();
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    ctx.restore();
  }
}

export function drawInventory(ctx, state, t) {
  const s = STRIP;
  // Strip background: dark wood with a brass edge.
  ctx.fillStyle = 'rgba(24,16,30,0.92)';
  ctx.fillRect(s.x, s.y, s.w, s.h);
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(s.x, s.y, s.w, 2);
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Satchel', 24, s.y + s.h / 2);
  if (state.inventory.length === 0) {
    ctx.fillStyle = 'rgba(232,220,192,0.5)';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText('empty — click things in the world to pick them up', 300, s.y + s.h / 2);
  }
  state.inventory.forEach((id, i) => {
    const slot = itemSlot(state, i);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
    ctx.strokeStyle = 'rgba(232,220,192,0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(slot.x, slot.y, slot.w, slot.h);
    drawItemIcon(ctx, id, slot.x, slot.y, slot.w, slot.h, state.selectedItem === id, t);
  });
  // Name of the selected item, or a hint.
  ctx.fillStyle = '#e8dcc0';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'right';
  if (state.selectedItem) {
    const item = ITEMS[state.selectedItem];
    ctx.fillText(`${item.name} — ${item.desc}`, 1256, s.y + s.h / 2);
  } else if (state.inventory.length > 0) {
    ctx.fillStyle = 'rgba(232,220,192,0.6)';
    ctx.fillText('click an object to pick it up, then click where to use it', 1256, s.y + s.h / 2);
  }
  ctx.textAlign = 'left';
}
