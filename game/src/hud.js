// The frame around the room: title and locks above, the archivist's pockets
// below, and the room's own voice in between.

import { ITEM_NAMES } from './state.js';
import { drawKeyIcon, drawMagnifierIcon, drawPadlock } from './draw-room.js';

export const HINT_BUTTON = { x: 1116, y: 10, w: 148, h: 36 };
export const INVENTORY_Y = 648;
export const SLOT = { w: 92, h: 58, gap: 12, x: 300 };

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function drawHud(ctx, state, t) {
  drawTopBar(ctx, state);
  drawMessage(ctx, state, t);
  drawInventory(ctx, state);
  if (state.hover && !state.panel) drawHoverLabel(ctx, state);
}

function drawTopBar(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, 54);
  g.addColorStop(0, '#12262c');
  g.addColorStop(1, '#0b1a1f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 54);
  ctx.fillStyle = '#c9a45c';
  ctx.fillRect(0, 52, 1280, 2);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f2e7cb';
  ctx.font = '700 25px Georgia, serif';
  ctx.fillText('The Night Archivist', 22, 36);
  ctx.fillStyle = '#9db8b4';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText('one room · three locks · dawn is coming', 252, 35);
  // Lock progress: clock drawer, cabinet, safe and door, as little padlocks.
  const locks = [
    { label: 'Clock', done: state.clock.solved },
    { label: 'Cabinet', done: state.cabinetOpen },
    { label: 'Safe', done: state.safe.open },
    { label: 'Door', done: state.doorOpen },
  ];
  locks.forEach((lock, i) => {
    const x = 618 + i * 92;
    ctx.save();
    ctx.translate(x, 13);
    ctx.scale(0.55, 0.55);
    drawPadlock(ctx, 0, 12, lock.done ? '#5ae6a0' : '#c9a45c', lock.done);
    ctx.restore();
    ctx.fillStyle = lock.done ? '#8cffbe' : '#cbbd97';
    ctx.font = '700 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(lock.label, x, 48);
  });
  ctx.fillStyle = '#f2e7cb';
  ctx.font = '700 21px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(formatTime(state.elapsed), 1032, 37);
  // Hint button, patient until the room stalls.
  const b = HINT_BUTTON;
  const ready = state.elapsed - state.lastProgressAt > 40 || state.hintsUsed > 0;
  ctx.fillStyle = ready ? '#2e5d50' : '#1d3338';
  rr(ctx, b.x, b.y, b.w, b.h, 9); ctx.fill();
  ctx.strokeStyle = ready ? '#5ae6a0' : '#3d5a5c';
  ctx.lineWidth = 2;
  rr(ctx, b.x, b.y, b.w, b.h, 9); ctx.stroke();
  ctx.fillStyle = ready ? '#dff5e6' : '#8aa5a1';
  ctx.font = '700 16px Georgia, serif';
  ctx.fillText(ready ? '💡 Hint' : 'Hint soon…', b.x + b.w / 2, b.y + 24);
}

function drawMessage(ctx, state, t) {
  if (!state.message) return;
  const age = state.elapsed - state.messageAt;
  const alpha = age > 9 ? Math.max(0, 1 - (age - 9) / 2) : 1;
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = 'italic 19px Georgia, serif';
  const w = Math.min(920, ctx.measureText(state.message).width + 56);
  const x = (1280 - w) / 2;
  const y = 596;
  ctx.fillStyle = 'rgba(8, 18, 22, 0.88)';
  rr(ctx, x, y, w, 42, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(201, 164, 92, 0.65)';
  ctx.lineWidth = 1.5;
  rr(ctx, x, y, w, 42, 12); ctx.stroke();
  ctx.fillStyle = '#f2e7cb';
  ctx.textAlign = 'center';
  ctx.fillText(state.message, 640, y + 28);
  ctx.restore();
}

export function slotRect(index) {
  return { x: SLOT.x + index * (SLOT.w + SLOT.gap), y: INVENTORY_Y + 7, w: SLOT.w, h: SLOT.h };
}

function drawInventory(ctx, state) {
  const g = ctx.createLinearGradient(0, INVENTORY_Y, 0, 720);
  g.addColorStop(0, '#0e2025');
  g.addColorStop(1, '#081418');
  ctx.fillStyle = g;
  ctx.fillRect(0, INVENTORY_Y, 1280, 72);
  ctx.fillStyle = '#c9a45c';
  ctx.fillRect(0, INVENTORY_Y, 1280, 2);
  ctx.fillStyle = '#9db8b4';
  ctx.font = '700 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 22, INVENTORY_Y + 30);
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText(state.selected ? `Using: ${ITEM_NAMES[state.selected]}` : 'click an item, then its lock', 22, INVENTORY_Y + 52);
  const slots = Math.max(4, state.inventory.length);
  for (let i = 0; i < slots; i++) {
    const r = slotRect(i);
    const item = state.inventory[i];
    const selected = item && item === state.selected;
    ctx.fillStyle = selected ? '#2e5d50' : '#16292f';
    rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
    ctx.strokeStyle = selected ? '#5ae6a0' : '#33565a';
    ctx.lineWidth = selected ? 3 : 1.5;
    rr(ctx, r.x, r.y, r.w, r.h, 10); ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, r.x + r.w / 2, r.y + 22);
      ctx.fillStyle = '#f2e7cb';
      ctx.font = '700 12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEM_NAMES[item], r.x + r.w / 2, r.y + 50);
    }
  }
  ctx.fillStyle = '#7d9791';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('H hint · Esc close · 1–4 items', 1258, INVENTORY_Y + 42);
}

export function drawItemIcon(ctx, item, cx, cy) {
  if (item === 'brass-key') drawKeyIcon(ctx, cx, cy, '#e8c96a', 0.95);
  else if (item === 'iron-key') drawKeyIcon(ctx, cx, cy, '#cfd8dc', 0.95);
  else if (item === 'magnifier') drawMagnifierIcon(ctx, cx, cy, 0.8);
  else if (item === 'torn-page') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.08);
    ctx.fillStyle = '#f2e7cb';
    ctx.fillRect(-15, -17, 30, 34);
    ctx.fillStyle = '#7a2e2e';
    ctx.font = '700 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('1893', 0, 5);
    ctx.restore();
  }
}

function drawHoverLabel(ctx, state) {
  const { label, x, y } = state.hover;
  ctx.font = '700 15px Georgia, serif';
  const w = ctx.measureText(label).width + 28;
  const bx = Math.max(8, Math.min(1280 - w - 8, x - w / 2));
  const by = Math.max(62, y - 46);
  ctx.fillStyle = 'rgba(8, 18, 22, 0.92)';
  rr(ctx, bx, by, w, 32, 9); ctx.fill();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 1.5;
  rr(ctx, bx, by, w, 32, 9); ctx.stroke();
  ctx.fillStyle = '#f7efcd';
  ctx.textAlign = 'center';
  ctx.fillText(label, bx + w / 2, by + 21);
  // A soft ring on the thing itself, so clicks feel answered before they land.
  ctx.strokeStyle = 'rgba(240, 212, 138, 0.75)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([7, 6]);
  rr(ctx, state.hover.rect.x - 4, state.hover.rect.y - 4, state.hover.rect.w + 8, state.hover.rect.h + 8, 12);
  ctx.stroke();
  ctx.setLineDash([]);
}
