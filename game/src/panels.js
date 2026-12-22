// Close-ups: the note, the clock's hands, the safe's dial and the door's
// keypad, each drawn over the dimmed room so the locks read at a glance.

import { drawDial, drawPadlock, drawStar } from './draw-room.js';
import { formatTime } from './hud.js';

export const PANEL = { x: 390, y: 118, w: 500, h: 452 };
export const CLOSE_BUTTON = { x: PANEL.x + PANEL.w - 52, y: PANEL.y + 14, w: 38, h: 38 };

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function panelButtons(state) {
  const cx = PANEL.x + PANEL.w / 2;
  if (state.panel === 'clock') {
    return [
      { id: 'hour-down', label: '−', x: cx - 168, y: 402, w: 56, h: 52 },
      { id: 'hour-up', label: '+', x: cx - 104, y: 402, w: 56, h: 52 },
      { id: 'minute-down', label: '−', x: cx + 48, y: 402, w: 56, h: 52 },
      { id: 'minute-up', label: '+', x: cx + 112, y: 402, w: 56, h: 52 },
    ];
  }
  if (state.panel === 'safe') {
    return [
      { id: 'dial-left', label: '◀ turn', x: cx - 196, y: 430, w: 118, h: 54 },
      { id: 'dial-confirm', label: 'press in', x: cx - 59, y: 430, w: 118, h: 54 },
      { id: 'dial-right', label: 'turn ▶', x: cx + 78, y: 430, w: 118, h: 54 },
    ];
  }
  if (state.panel === 'keypad') {
    const buttons = [];
    const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'];
    labels.forEach((label, i) => {
      buttons.push({
        id: `key-${label}`,
        label,
        x: cx - 126 + (i % 3) * 88,
        y: 272 + Math.floor(i / 3) * 62,
        w: 76,
        h: 52,
      });
    });
    return buttons;
  }
  if (state.panel === 'win') {
    return [{ id: 'again', label: 'Play again', x: cx - 110, y: 452, w: 220, h: 56 }];
  }
  return [];
}

export function drawPanel(ctx, state, t) {
  if (!state.panel) return;
  ctx.fillStyle = 'rgba(4, 10, 13, 0.62)';
  ctx.fillRect(0, 54, 1280, 594);
  const p = PANEL;
  const shakeX = state.shake > 0 ? Math.sin(t * 70) * 6 * state.shake : 0;
  ctx.save();
  ctx.translate(shakeX, 0);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  rr(ctx, p.x + 10, p.y + 14, p.w, p.h, 20); ctx.fill();
  const g = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
  g.addColorStop(0, '#1d353c');
  g.addColorStop(1, '#12262c');
  ctx.fillStyle = g;
  rr(ctx, p.x, p.y, p.w, p.h, 20); ctx.fill();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 2.5;
  rr(ctx, p.x, p.y, p.w, p.h, 20); ctx.stroke();
  // Close cross.
  ctx.fillStyle = '#0b1a1f';
  rr(ctx, CLOSE_BUTTON.x, CLOSE_BUTTON.y, CLOSE_BUTTON.w, CLOSE_BUTTON.h, 10); ctx.fill();
  ctx.strokeStyle = '#7d9791';
  ctx.lineWidth = 1.5;
  rr(ctx, CLOSE_BUTTON.x, CLOSE_BUTTON.y, CLOSE_BUTTON.w, CLOSE_BUTTON.h, 10); ctx.stroke();
  ctx.fillStyle = '#f2e7cb';
  ctx.font = '700 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('✕', CLOSE_BUTTON.x + 19, CLOSE_BUTTON.y + 27);

  if (state.panel === 'note') drawNote(ctx);
  else if (state.panel === 'clock') drawClockPanel(ctx, state);
  else if (state.panel === 'safe') drawSafePanel(ctx, state);
  else if (state.panel === 'keypad') drawKeypadPanel(ctx, state);
  else if (state.panel === 'painting') drawPaintingPanel(ctx);
  else if (state.panel === 'win') drawWinPanel(ctx, state);

  for (const b of panelButtons(state)) drawButton(ctx, b, state);
  ctx.restore();
}

function drawButton(ctx, b, state) {
  const hovered = state.hover && state.hover.id === b.id;
  ctx.fillStyle = hovered ? '#2e5d50' : '#1d3338';
  rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill();
  ctx.strokeStyle = hovered ? '#5ae6a0' : '#c9a45c';
  ctx.lineWidth = 2;
  rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.stroke();
  ctx.fillStyle = '#f7efcd';
  ctx.font = '700 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 8);
}

function title(ctx, text, sub) {
  const cx = PANEL.x + PANEL.w / 2;
  ctx.fillStyle = '#f2e7cb';
  ctx.font = '700 31px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, cx, PANEL.y + 52);
  if (sub) {
    ctx.fillStyle = '#9db8b4';
    ctx.font = 'italic 16px Georgia, serif';
    ctx.fillText(sub, cx, PANEL.y + 80);
  }
}

function drawNote(ctx) {
  title(ctx, 'The archivist’s note', 'left on the desk, in plain sight');
  const cx = PANEL.x + PANEL.w / 2;
  ctx.save();
  ctx.translate(cx, 348);
  ctx.rotate(-0.02);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(-176, -128, 360, 270);
  ctx.fillStyle = '#f2e7cb';
  ctx.fillRect(-182, -136, 360, 270);
  ctx.strokeStyle = 'rgba(122, 90, 50, 0.35)';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.moveTo(-158, -78 + i * 36); ctx.lineTo(154, -78 + i * 36); ctx.stroke();
  }
  ctx.fillStyle = '#4a3a22';
  ctx.font = 'italic 23px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('We lock up at', 0, -66);
  ctx.fillStyle = '#7a2e2e';
  ctx.font = 'italic 700 34px Georgia, serif';
  ctx.fillText('eleven forty-seven', 0, -18);
  ctx.fillStyle = '#4a3a22';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('The clock keeps the drawer.', 0, 34);
  ctx.fillText('The shelf keeps the safe.', 0, 68);
  ctx.fillText('The room keeps its year.', 0, 102);
  ctx.font = 'italic 700 22px Georgia, serif';
  ctx.fillText('— M.', 118, 128);
  ctx.restore();
}

function drawClockPanel(ctx, state) {
  title(ctx, 'The wall clock', state.clock.solved ? 'chiming softly, right at last' : 'stopped at the wrong hour — set it right');
  const cx = PANEL.x + PANEL.w / 2;
  const cy = 284;
  ctx.fillStyle = '#453013';
  ctx.beginPath(); ctx.arc(cx, cy, 94, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2e7cb';
  ctx.beginPath(); ctx.arc(cx, cy, 83, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a3a22';
  ctx.font = '700 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let n = 1; n <= 12; n++) {
    const ang = (n / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(String(n), cx + Math.cos(ang) * 63, cy + Math.sin(ang) * 63);
  }
  const hourAng = (((state.clock.hour % 12) + state.clock.minute / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minAng = (state.clock.minute / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#2c2113';
  ctx.lineCap = 'round';
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hourAng) * 42, cy + Math.sin(hourAng) * 42); ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(minAng) * 65, cy + Math.sin(minAng) * 65); ctx.stroke();
  ctx.fillStyle = '#8a6d3b';
  ctx.beginPath(); ctx.arc(cx, cy, 9, 0, Math.PI * 2); ctx.fill();
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = state.clock.solved ? '#8cffbe' : '#f7efcd';
  ctx.font = '700 30px monospace';
  ctx.fillText(
    `${String(state.clock.hour).padStart(2, '0')}:${String(state.clock.minute).padStart(2, '0')}`,
    cx, 396,
  );
  ctx.fillStyle = '#9db8b4';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('hour', cx - 112, 392);
  ctx.fillText('minute', cx + 112, 392);
}

function drawSafePanel(ctx, state) {
  title(ctx, 'The archive safe', state.safe.open ? 'open — the iron key was inside' : 'three numbers, in the shelf’s order');
  const cx = PANEL.x + PANEL.w / 2;
  drawDial(ctx, cx, 292, 92, state.safe.dial);
  // Entered numbers as three brass lamps.
  for (let i = 0; i < 3; i++) {
    const x = cx - 56 + i * 56;
    const lit = i < state.safe.entered.length;
    ctx.fillStyle = lit ? '#ffd98a' : '#1d3338';
    ctx.beginPath(); ctx.arc(x, 410, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c9a45c';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, 410, 15, 0, Math.PI * 2); ctx.stroke();
    if (lit) {
      ctx.fillStyle = '#3a2c10';
      ctx.font = '700 17px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(state.safe.entered[i]), x, 416);
    }
  }
  ctx.fillStyle = '#9db8b4';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('turn the dial, press it in, three times', cx, 506);
}

function drawKeypadPanel(ctx, state) {
  title(ctx, 'The door keypad', state.keypad.solved ? 'the year the room was born — accepted' : 'four digits: a year this room is proud of');
  const cx = PANEL.x + PANEL.w / 2;
  ctx.fillStyle = state.keypad.solved ? '#0d2a1c' : '#081418';
  rr(ctx, cx - 126, 196, 252, 58, 12); ctx.fill();
  ctx.strokeStyle = state.keypad.solved ? '#5ae6a0' : '#c9a45c';
  ctx.lineWidth = 2.5;
  rr(ctx, cx - 126, 196, 252, 58, 12); ctx.stroke();
  ctx.fillStyle = state.keypad.solved ? '#8cffbe' : '#ffd98a';
  ctx.font = '700 38px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(state.keypad.solved ? 'OPEN' : state.keypad.entered.padEnd(4, '·'), cx, 237);
  ctx.save();
  ctx.translate(cx + 168, 196);
  ctx.scale(0.8, 0.8);
  drawPadlock(ctx, 0, 16, '#8a97a3', state.padlockOpen);
  ctx.restore();
}

function drawPaintingPanel(ctx) {
  title(ctx, '“Moon’s Children”', 'crescent, star and comet over the little ship');
  const cx = PANEL.x + PANEL.w / 2;
  const sea = ctx.createLinearGradient(0, 210, 0, 470);
  sea.addColorStop(0, '#1c3d5a');
  sea.addColorStop(1, '#0f2c40');
  ctx.fillStyle = sea;
  rr(ctx, cx - 190, 210, 380, 260, 10); ctx.fill();
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 6;
  rr(ctx, cx - 190, 210, 380, 260, 10); ctx.stroke();
  ctx.fillStyle = '#f7efcd';
  ctx.beginPath(); ctx.arc(cx - 104, 282, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c3d5a';
  ctx.beginPath(); ctx.arc(cx - 86, 272, 30, 0, Math.PI * 2); ctx.fill();
  drawStar(ctx, cx, 280, 30, '#ffe9a8');
  ctx.strokeStyle = '#ffe9a8';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(cx + 92, 252); ctx.lineTo(cx + 152, 308); ctx.stroke();
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath(); ctx.arc(cx + 92, 252, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8ddc4';
  ctx.beginPath();
  ctx.moveTo(cx - 8, 338); ctx.lineTo(cx - 8, 414); ctx.lineTo(cx + 56, 414);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#cdbb96';
  ctx.beginPath();
  ctx.moveTo(cx - 18, 356); ctx.lineTo(cx - 18, 414); ctx.lineTo(cx - 66, 414);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath();
  ctx.moveTo(cx - 82, 418); ctx.lineTo(cx + 74, 418); ctx.lineTo(cx + 52, 442); ctx.lineTo(cx - 58, 442);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#9db8b4';
  ctx.font = 'italic 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Three lights, in order. The shelf numbers agree.', cx, 508);
}

function drawWinPanel(ctx, state) {
  title(ctx, 'You escaped the archive', 'dawn over the rooftops, and the cat still asleep');
  const cx = PANEL.x + PANEL.w / 2;
  const dawn = ctx.createLinearGradient(0, 216, 0, 420);
  dawn.addColorStop(0, '#ffe9b8');
  dawn.addColorStop(1, '#e88a5a');
  ctx.fillStyle = dawn;
  rr(ctx, cx - 190, 216, 380, 196, 14); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath(); ctx.arc(cx, 316, 46, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a4a3a';
  ctx.beginPath();
  ctx.moveTo(cx - 190, 412); ctx.lineTo(cx - 190, 352); ctx.lineTo(cx - 104, 306);
  ctx.lineTo(cx - 30, 356); ctx.lineTo(cx + 70, 314); ctx.lineTo(cx + 190, 362); ctx.lineTo(cx + 190, 412);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f7efcd';
  ctx.font = '700 24px Georgia, serif';
  ctx.textAlign = 'center';
  const used = state.wonAt ?? state.elapsed;
  ctx.fillText(`Escaped in ${formatTime(used)} · ${state.hintsUsed} hint${state.hintsUsed === 1 ? '' : 's'}`, cx, 442);
}
