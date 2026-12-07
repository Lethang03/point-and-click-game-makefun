// Walking: Mira strolls to wherever the player clicked, and the action the
// player asked for fires only when she arrives — walking and using answer
// at once, as a point-and-click game should.

import { playStep } from './audio.js';

// Point Mira at a spot; when she arrives, `onArrive` runs (once).
export function walkTo(state, x, y, onArrive = null) {
  const m = state.mira;
  m.tx = x;
  m.ty = y;
  m.walking = true;
  m.onArrive = onArrive;
  m.stepTimer = 0;
}

// Stop where she stands (used when the player clicks new ground mid-walk).
export function stopWalking(state) {
  const m = state.mira;
  m.walking = false;
  m.tx = m.x;
  m.ty = m.y;
  m.onArrive = null;
}

export function updateWalk(state, dt, bounds) {
  const m = state.mira;
  if (!m.walking) return;
  const dx = m.tx - m.x;
  const dy = m.ty - m.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 4) {
    m.x = m.tx;
    m.y = m.ty;
    m.walking = false;
    m.bob = 0;
    const cb = m.onArrive;
    m.onArrive = null;
    if (cb) cb();
    return;
  }
  const step = Math.min(dist, m.speed * dt);
  m.x += (dx / dist) * step;
  m.y += (dy / dist) * step;
  if (Math.abs(dx) > 2) m.facing = dx > 0 ? 1 : -1;
  m.bob += dt;
  m.stepTimer = (m.stepTimer || 0) + dt;
  if (m.stepTimer > 0.34) {
    m.stepTimer = 0;
    playStep();
  }
  // Keep her inside the scene's walkable band.
  if (bounds) {
    m.x = Math.max(bounds.x0, Math.min(bounds.x1, m.x));
    m.y = Math.max(bounds.y0, Math.min(bounds.y1, m.y));
  }
}

// Keyboard movement: hold an arrow key and she walks that way directly.
export function walkByKeys(state, keys, dt, bounds) {
  const m = state.mira;
  let dx = 0;
  let dy = 0;
  if (keys.has('ArrowLeft') || keys.has('KeyA')) dx -= 1;
  if (keys.has('ArrowRight') || keys.has('KeyD')) dx += 1;
  if (keys.has('ArrowUp') || keys.has('KeyW')) dy -= 1;
  if (keys.has('ArrowDown') || keys.has('KeyS')) dy += 1;
  if (dx === 0 && dy === 0) return false;
  const len = Math.hypot(dx, dy);
  m.x += (dx / len) * m.speed * dt;
  m.y += (dy / len) * m.speed * dt;
  m.facing = dx !== 0 ? Math.sign(dx) : m.facing;
  m.walking = true;
  m.onArrive = null;
  // The keyboard owns the walk target now, so the click-to-walk arrival
  // check in updateWalk does not snap her back to an old target.
  m.tx = m.x;
  m.ty = m.y;
  m.bob += dt;
  m.stepTimer = (m.stepTimer || 0) + dt;
  if (m.stepTimer > 0.34) {
    m.stepTimer = 0;
    playStep();
  }
  if (bounds) {
    m.x = Math.max(bounds.x0, Math.min(bounds.x1, m.x));
    m.y = Math.max(bounds.y0, Math.min(bounds.y1, m.y));
  }
  return true;
}
