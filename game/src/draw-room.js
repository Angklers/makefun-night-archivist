// One room, one frame: the whole archive at a glance, every lock in view.
// Painted with canvas gradients and lamplight, so the screenshots carry the
// same composed room the player explores.

export const LAYOUT = {
  bookshelf: { x: 34, y: 92, w: 218, h: 386 },
  window: { x: 292, y: 78, w: 178, h: 306 },
  cabinet: { x: 306, y: 398, w: 152, h: 142 },
  painting: { x: 508, y: 94, w: 150, h: 138 },
  clock: { x: 688, y: 92, w: 112, h: 216 },
  plaque: { x: 828, y: 100, w: 150, h: 52 },
  desk: { x: 548, y: 404, w: 356, h: 148 },
  note: { x: 598, y: 392, w: 108, h: 58 },
  drawer: { x: 574, y: 452, w: 150, h: 62 },
  lamp: { x: 820, y: 300, w: 76, h: 118 },
  safe: { x: 928, y: 416, w: 122, h: 138 },
  keypad: { x: 1062, y: 236, w: 44, h: 104 },
  door: { x: 1118, y: 104, w: 128, h: 474 },
  cat: { x: 372, y: 548, w: 150, h: 64 },
  plant: { x: 254, y: 420, w: 52, h: 122 },
};

const BOOK_COLORS = ['#7a3b2e', '#2e5d50', '#274156', '#8a6d3b', '#5d2e4a', '#33523a', '#704214', '#3d3d6b'];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function seeded(i) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function drawRoom(ctx, state, t) {
  drawWalls(ctx, state);
  drawWindow(ctx, state, t);
  drawBookshelf(ctx, state);
  drawPainting(ctx, state);
  drawClock(ctx, state, t);
  drawPlaque(ctx);
  drawFloor(ctx, state);
  drawCabinet(ctx, state);
  drawDesk(ctx, state, t);
  drawSafe(ctx, state);
  drawDoor(ctx, state, t);
  drawCat(ctx, state, t);
  drawPlant(ctx);
  drawDust(ctx, t);
  if (state.lampOn) drawLamplight(ctx, t);
  drawVignette(ctx);
}

function drawWalls(ctx, state) {
  const g = ctx.createLinearGradient(0, 54, 0, 478);
  g.addColorStop(0, state.lampOn ? '#1d3d42' : '#12262b');
  g.addColorStop(0.7, state.lampOn ? '#17333a' : '#0e2025');
  g.addColorStop(1, '#10262c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 54, 1280, 424);
  // Faint damask diamonds, the archive's old wallpaper.
  ctx.save();
  ctx.strokeStyle = 'rgba(214, 190, 130, 0.055)';
  ctx.lineWidth = 1;
  for (let x = -40; x < 1320; x += 56) {
    for (let y = 70; y < 470; y += 56) {
      ctx.beginPath();
      ctx.moveTo(x + 28, y);
      ctx.lineTo(x + 56, y + 28);
      ctx.lineTo(x + 28, y + 56);
      ctx.lineTo(x, y + 28);
      ctx.closePath();
      ctx.stroke();
    }
  }
  ctx.restore();
  // Wainscot rail.
  ctx.fillStyle = '#0d2127';
  ctx.fillRect(0, 446, 1280, 32);
  ctx.fillStyle = '#2a4a4c';
  ctx.fillRect(0, 446, 1280, 4);
}

function drawFloor(ctx, state) {
  const g = ctx.createLinearGradient(0, 478, 0, 648);
  g.addColorStop(0, '#3a2a1c');
  g.addColorStop(1, '#241810');
  ctx.fillStyle = g;
  ctx.fillRect(0, 478, 1280, 170);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    const y = 478 + i * i * 1.9;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
  }
  for (let i = -6; i <= 16; i++) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 70, 478);
    ctx.lineTo(640 + i * 150, 648);
    ctx.stroke();
  }
  // The rug the cat has claimed.
  ctx.save();
  ctx.translate(660, 592);
  ctx.scale(1, 0.32);
  const rug = ctx.createRadialGradient(0, 0, 40, 0, 0, 330);
  rug.addColorStop(0, '#6e2f35');
  rug.addColorStop(0.75, '#57242c');
  rug.addColorStop(1, '#3f1a20');
  ctx.fillStyle = rug;
  ctx.beginPath(); ctx.arc(0, 0, 330, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(0, 0, 306, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(201,164,92,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 262, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  if (state.doorOpen) {
    const spill = ctx.createLinearGradient(1118, 0, 760, 0);
    spill.addColorStop(0, 'rgba(255, 214, 140, 0.34)');
    spill.addColorStop(1, 'rgba(255, 214, 140, 0)');
    ctx.fillStyle = spill;
    ctx.beginPath();
    ctx.moveTo(1124, 478); ctx.lineTo(1240, 478); ctx.lineTo(980, 648); ctx.lineTo(720, 648);
    ctx.closePath(); ctx.fill();
  }
}

function drawWindow(ctx, state, t) {
  const { x, y, w, h } = LAYOUT.window;
  ctx.save();
  // Arch frame.
  ctx.fillStyle = '#0b1c21';
  ctx.beginPath();
  ctx.moveTo(x - 10, y + h);
  ctx.lineTo(x - 10, y + 70);
  ctx.quadraticCurveTo(x + w / 2, y - 34, x + w + 10, y + 70);
  ctx.lineTo(x + w + 10, y + h);
  ctx.closePath(); ctx.fill();
  ctx.clip();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#0a1e3a');
  sky.addColorStop(0.65, '#123258');
  sky.addColorStop(1, '#1b4468');
  ctx.fillStyle = sky;
  ctx.fillRect(x - 12, y - 40, w + 24, h + 40);
  // Stars.
  ctx.fillStyle = '#e8f1ff';
  for (let i = 0; i < 70; i++) {
    const sx = x + seeded(i) * w;
    const sy = y + seeded(i + 90) * (h - 60);
    ctx.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(t * 0.7 + i));
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
  // The moon, and its three children in a row beneath it: a clue in plain sight.
  const moon = ctx.createRadialGradient(x + 118, y + 66, 6, x + 118, y + 66, 58);
  moon.addColorStop(0, 'rgba(250,244,214,0.95)');
  moon.addColorStop(0.42, 'rgba(240,230,190,0.85)');
  moon.addColorStop(1, 'rgba(240,230,190,0)');
  ctx.fillStyle = moon;
  ctx.beginPath(); ctx.arc(x + 118, y + 66, 58, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f7efcd';
  ctx.beginPath(); ctx.arc(x + 118, y + 66, 27, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(190,175,135,0.55)';
  ctx.beginPath(); ctx.arc(x + 108, y + 58, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 128, y + 76, 4, 0, Math.PI * 2); ctx.fill();
  // Rooftops of the sleeping town.
  ctx.fillStyle = '#081426';
  ctx.beginPath();
  ctx.moveTo(x - 12, y + h);
  ctx.lineTo(x - 12, y + h - 52); ctx.lineTo(x + 34, y + h - 84); ctx.lineTo(x + 70, y + h - 52);
  ctx.lineTo(x + 104, y + h - 96); ctx.lineTo(x + 140, y + h - 56); ctx.lineTo(x + w + 12, y + h - 78);
  ctx.lineTo(x + w + 12, y + h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  for (let i = 0; i < 9; i++) {
    if (seeded(i + 40) > 0.35) ctx.fillRect(x + 12 + seeded(i + 41) * (w - 30), y + h - 44 + seeded(i + 42) * 26, 5, 7);
  }
  // Mullions.
  ctx.strokeStyle = '#0b1c21';
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y - 20); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 10, y + 128); ctx.lineTo(x + w + 10, y + 128); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 10, y + 224); ctx.lineTo(x + w + 10, y + 224); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#31565a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 10, y + h);
  ctx.lineTo(x - 10, y + 70);
  ctx.quadraticCurveTo(x + w / 2, y - 34, x + w + 10, y + 70);
  ctx.lineTo(x + w + 10, y + h);
  ctx.stroke();
  // Moonlight shaft across the floor.
  const shaft = ctx.createLinearGradient(x, y + h, x + 330, 648);
  shaft.addColorStop(0, 'rgba(190, 216, 255, 0.13)');
  shaft.addColorStop(1, 'rgba(190, 216, 255, 0)');
  ctx.fillStyle = shaft;
  ctx.beginPath();
  ctx.moveTo(x + 8, y + h); ctx.lineTo(x + w - 8, y + h); ctx.lineTo(x + 430, 648); ctx.lineTo(x + 190, 648);
  ctx.closePath(); ctx.fill();
}

function drawBookshelf(ctx, state) {
  const { x, y, w, h } = LAYOUT.bookshelf;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x + 8, y + 10, w, h);
  const wood = ctx.createLinearGradient(x, 0, x + w, 0);
  wood.addColorStop(0, '#4a3220');
  wood.addColorStop(0.5, '#5d4028');
  wood.addColorStop(1, '#3c2817');
  ctx.fillStyle = wood;
  rr(ctx, x, y, w, h, 6); ctx.fill();
  ctx.strokeStyle = '#241708';
  ctx.lineWidth = 3;
  rr(ctx, x, y, w, h, 6); ctx.stroke();
  const shelfRows = 4;
  for (let row = 0; row < shelfRows; row++) {
    const sy = y + 18 + row * 92;
    ctx.fillStyle = '#2a1a0e';
    ctx.fillRect(x + 12, sy, w - 24, 74);
    let bx = x + 18;
    let i = row * 17;
    while (bx < x + w - 34) {
      const bw = 13 + seeded(i) * 12;
      const bh = 52 + seeded(i + 3) * 18;
      ctx.fillStyle = BOOK_COLORS[i % BOOK_COLORS.length];
      ctx.fillRect(bx, sy + 74 - bh, bw, bh);
      ctx.fillStyle = 'rgba(232, 205, 140, 0.75)';
      ctx.fillRect(bx + 2, sy + 74 - bh + 7, bw - 4, 2);
      ctx.fillRect(bx + 2, sy + 62, bw - 4, 2);
      bx += bw + 2.5;
      i++;
    }
    ctx.fillStyle = '#6b4a2c';
    ctx.fillRect(x + 8, sy + 74, w - 16, 9);
  }
  // Three gilt numbers, left to right, on the second shelf: 7 · 3 · 9.
  const gilt = ['7', '3', '9'];
  const giltX = [x + 44, x + 104, x + 164];
  ctx.textAlign = 'center';
  gilt.forEach((digit, i) => {
    const gx = giltX[i];
    const gy = y + 18 + 92;
    ctx.fillStyle = '#173a3f';
    ctx.fillRect(gx - 13, gy + 8, 26, 62);
    ctx.strokeStyle = '#c9a45c';
    ctx.lineWidth = 2;
    ctx.strokeRect(gx - 13, gy + 8, 26, 62);
    ctx.fillStyle = '#f0d48a';
    ctx.font = '700 30px Georgia, serif';
    ctx.fillText(digit, gx, gy + 50);
    if (state.inventory.includes('magnifier')) {
      ctx.strokeStyle = 'rgba(240,212,138,0.55)';
      ctx.beginPath(); ctx.arc(gx, gy + 38, 21, 0, Math.PI * 2); ctx.stroke();
    }
  });
}

function drawPainting(ctx, state) {
  const { x, y, w, h } = LAYOUT.painting;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x + 6, y + 8, w, h);
  ctx.fillStyle = '#8a6d3b';
  rr(ctx, x, y, w, h, 4); ctx.fill();
  ctx.fillStyle = '#6e5626';
  rr(ctx, x + 7, y + 7, w - 14, h - 14, 3); ctx.fill();
  const sea = ctx.createLinearGradient(0, y, 0, y + h);
  sea.addColorStop(0, '#1c3d5a');
  sea.addColorStop(0.62, '#27506e');
  sea.addColorStop(1, '#0f2c40');
  ctx.fillStyle = sea;
  ctx.fillRect(x + 13, y + 13, w - 26, h - 26);
  // Crescent, star, comet over a little ship: the safe's order, hiding in art.
  ctx.fillStyle = '#f7efcd';
  ctx.beginPath(); ctx.arc(x + 42, y + 42, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c3d5a';
  ctx.beginPath(); ctx.arc(x + 49, y + 38, 11, 0, Math.PI * 2); ctx.fill();
  drawStar(ctx, x + 82, y + 40, 11, '#ffe9a8');
  ctx.strokeStyle = '#ffe9a8';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 104, y + 30); ctx.lineTo(x + 128, y + 52); ctx.stroke();
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath(); ctx.arc(x + 104, y + 30, 5, 0, Math.PI * 2); ctx.fill();
  // Ship.
  ctx.fillStyle = '#e8ddc4';
  ctx.beginPath();
  ctx.moveTo(x + 66, y + 66); ctx.lineTo(x + 66, y + 100); ctx.lineTo(x + 92, y + 100);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#cdbb96';
  ctx.beginPath();
  ctx.moveTo(x + 62, y + 74); ctx.lineTo(x + 62, y + 100); ctx.lineTo(x + 44, y + 100);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath();
  ctx.moveTo(x + 38, y + 102); ctx.lineTo(x + 100, y + 102); ctx.lineTo(x + 90, y + 114); ctx.lineTo(x + 48, y + 114);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(220,240,255,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 22 + i * 8, y + 118 + i * 3);
    ctx.quadraticCurveTo(x + 60, y + 112 + i * 3, x + 112 - i * 6, y + 118 + i * 3);
    ctx.stroke();
  }
  if (state.panel === 'painting') {
    ctx.strokeStyle = 'rgba(240,212,138,0.8)';
    ctx.lineWidth = 3;
    rr(ctx, x - 4, y - 4, w + 8, h + 8, 6); ctx.stroke();
  }
}

export function drawStar(ctx, cx, cy, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? r : r * 0.45;
    const px = cx + Math.cos(ang) * rad;
    const py = cy + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawClock(ctx, state, t) {
  const cx = 744;
  const cy = 152;
  // Case and pendulum.
  ctx.fillStyle = '#3c2817';
  rr(ctx, cx - 34, cy + 30, 68, 118, 10); ctx.fill();
  ctx.strokeStyle = '#241708';
  ctx.lineWidth = 3;
  rr(ctx, cx - 34, cy + 30, 68, 118, 10); ctx.stroke();
  ctx.fillStyle = 'rgba(160, 200, 215, 0.13)';
  rr(ctx, cx - 24, cy + 42, 48, 92, 8); ctx.fill();
  const swing = state.clock.solved ? Math.sin(t * 2.2) * 0.32 : 0.1;
  const px = cx + Math.sin(swing) * 78;
  const py = cy + 44 + Math.cos(swing) * 78;
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, cy + 44); ctx.lineTo(px, py); ctx.stroke();
  const bob = ctx.createRadialGradient(px - 4, py - 4, 2, px, py, 15);
  bob.addColorStop(0, '#f0d48a');
  bob.addColorStop(1, '#9a7a34');
  ctx.fillStyle = bob;
  ctx.beginPath(); ctx.arc(px, py, 14, 0, Math.PI * 2); ctx.fill();
  // Face.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.arc(cx + 5, cy + 7, 57, 0, Math.PI * 2); ctx.fill();
  const rim = ctx.createRadialGradient(cx - 18, cy - 20, 8, cx, cy, 58);
  rim.addColorStop(0, '#7a5a30');
  rim.addColorStop(1, '#453013');
  ctx.fillStyle = rim;
  ctx.beginPath(); ctx.arc(cx, cy, 57, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2e7cb';
  ctx.beginPath(); ctx.arc(cx, cy, 48, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a3a22';
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let n = 1; n <= 12; n++) {
    const ang = (n / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(String(n), cx + Math.cos(ang) * 37, cy + Math.sin(ang) * 37);
  }
  const hourAng = (((state.clock.hour % 12) + state.clock.minute / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minAng = (state.clock.minute / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#2c2113';
  ctx.lineCap = 'round';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hourAng) * 25, cy + Math.sin(hourAng) * 25); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(minAng) * 38, cy + Math.sin(minAng) * 38); ctx.stroke();
  ctx.fillStyle = '#8a6d3b';
  ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
  if (state.clock.solved) {
    ctx.fillStyle = '#2e5d50';
    ctx.beginPath(); ctx.arc(cx, cy + 27, 3.5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawPlaque(ctx) {
  const { x, y, w, h } = LAYOUT.plaque;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  rr(ctx, x + 4, y + 5, w, h, 6); ctx.fill();
  const brass = ctx.createLinearGradient(x, y, x, y + h);
  brass.addColorStop(0, '#a8843e');
  brass.addColorStop(0.5, '#c9a45c');
  brass.addColorStop(1, '#8a6d3b');
  ctx.fillStyle = brass;
  rr(ctx, x, y, w, h, 6); ctx.fill();
  ctx.strokeStyle = '#5d4720';
  ctx.lineWidth = 2;
  rr(ctx, x + 4, y + 4, w - 8, h - 8, 4); ctx.stroke();
  ctx.fillStyle = '#3a2c10';
  ctx.textAlign = 'center';
  ctx.font = '700 13px Georgia, serif';
  ctx.fillText('THE NIGHT ARCHIVE', x + w / 2, y + 20);
  ctx.font = '700 21px Georgia, serif';
  ctx.fillText('EST. 1893', x + w / 2, y + 42);
}

function drawCabinet(ctx, state) {
  const { x, y, w, h } = LAYOUT.cabinet;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x + 7, y + 9, w, h);
  const wood = ctx.createLinearGradient(x, 0, x + w, 0);
  wood.addColorStop(0, '#503722');
  wood.addColorStop(1, '#38250f');
  ctx.fillStyle = wood;
  rr(ctx, x, y, w, h, 6); ctx.fill();
  ctx.strokeStyle = '#241708';
  ctx.lineWidth = 3;
  rr(ctx, x, y, w, h, 6); ctx.stroke();
  ctx.fillStyle = '#6b4a2c';
  ctx.fillRect(x - 5, y - 8, w + 10, 12);
  if (state.cabinetOpen) {
    ctx.fillStyle = '#170f07';
    ctx.fillRect(x + 12, y + 14, w - 24, h - 28);
    ctx.fillStyle = '#2a1a0e';
    ctx.fillRect(x + 12, y + 66, w - 24, 7);
    // Jars and a rolled chart inside.
    const jarCols = ['#7a9a8a', '#9a7a5a', '#5a7a9a'];
    jarCols.forEach((c, i) => {
      ctx.fillStyle = c;
      rr(ctx, x + 24 + i * 38, y + 30, 26, 36, 6); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.fillRect(x + 28 + i * 38, y + 34, 6, 28);
    });
    ctx.fillStyle = '#e8ddc4';
    rr(ctx, x + 24, y + 84, 96, 20, 10); ctx.fill();
    ctx.strokeStyle = '#b09a6e';
    ctx.beginPath(); ctx.arc(x + 114, y + 94, 9, 0, Math.PI * 2); ctx.stroke();
    // Open door swung to the left.
    ctx.fillStyle = '#4a3220';
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 10); ctx.lineTo(x - 34, y + 26); ctx.lineTo(x - 34, y + h - 6); ctx.lineTo(x + 4, y + h - 12);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#241708';
    ctx.stroke();
  } else {
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 2;
    rr(ctx, x + 14, y + 16, w / 2 - 20, h - 34, 4); ctx.stroke();
    rr(ctx, x + w / 2 + 6, y + 16, w / 2 - 20, h - 34, 4); ctx.stroke();
    drawPadlock(ctx, x + w / 2, y + 66, '#c9a45c');
  }
}

export function drawPadlock(ctx, cx, cy, color, open = false) {
  ctx.save();
  ctx.strokeStyle = '#9aa4ab';
  ctx.lineWidth = 6;
  ctx.beginPath();
  if (open) ctx.arc(cx - 4, cy - 12, 13, Math.PI * 0.95, Math.PI * 2.15);
  else ctx.arc(cx, cy - 10, 13, Math.PI, Math.PI * 2);
  ctx.stroke();
  const body = ctx.createLinearGradient(cx - 18, cy, cx + 18, cy + 34);
  body.addColorStop(0, color);
  body.addColorStop(1, '#6e5626');
  ctx.fillStyle = body;
  rr(ctx, cx - 18, cy - 8, 36, 36, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  rr(ctx, cx - 18, cy - 8, 36, 36, 6); ctx.stroke();
  ctx.fillStyle = '#2c2113';
  ctx.beginPath(); ctx.arc(cx, cy + 7, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(cx - 2.5, cy + 7, 5, 10);
  ctx.restore();
}

function drawDesk(ctx, state, t) {
  const { x, y, w, h } = LAYOUT.desk;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x + 8, y + 12, w, h);
  // Legs and body.
  ctx.fillStyle = '#38250f';
  ctx.fillRect(x + 14, y + 96, 18, 56);
  ctx.fillRect(x + w - 32, y + 96, 18, 56);
  const body = ctx.createLinearGradient(x, y, x, y + h);
  body.addColorStop(0, '#5d4028');
  body.addColorStop(1, '#42301c');
  ctx.fillStyle = body;
  rr(ctx, x, y + 26, w, 88, 5); ctx.fill();
  ctx.strokeStyle = '#241708';
  ctx.lineWidth = 3;
  rr(ctx, x, y + 26, w, 88, 5); ctx.stroke();
  // Desktop.
  ctx.fillStyle = '#6b4a2c';
  rr(ctx, x - 10, y + 12, w + 20, 20, 5); ctx.fill();
  ctx.fillStyle = 'rgba(255,220,160,0.14)';
  ctx.fillRect(x - 10, y + 12, w + 20, 5);
  // Drawer, locked until the clock chimes.
  const d = LAYOUT.drawer;
  ctx.fillStyle = state.drawerOpen ? '#170f07' : '#4a3220';
  rr(ctx, d.x, d.y, d.w, d.h, 4); ctx.fill();
  ctx.strokeStyle = '#241708';
  ctx.lineWidth = 2;
  rr(ctx, d.x, d.y, d.w, d.h, 4); ctx.stroke();
  if (state.drawerOpen) {
    ctx.fillStyle = '#e8ddc4';
    ctx.fillRect(d.x + 14, d.y + 30, d.w - 28, 22);
    if (!state.inventory.includes('brass-key')) drawKeyIcon(ctx, d.x + 52, d.y + 40, '#e8c96a', 1);
    if (!state.inventory.includes('magnifier')) drawMagnifierIcon(ctx, d.x + 112, d.y + 40, 1);
  } else {
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    rr(ctx, d.x + 10, d.y + 9, d.w - 20, d.h - 18, 4); ctx.stroke();
    ctx.fillStyle = '#c9a45c';
    ctx.beginPath(); ctx.arc(d.x + d.w / 2, d.y + 30, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2c2113';
    ctx.beginPath(); ctx.arc(d.x + d.w / 2, d.y + 28, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(d.x + d.w / 2 - 1.5, d.y + 28, 3, 7);
  }
  // Right cupboard doors.
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  rr(ctx, x + 196, y + 40, 64, 62, 4); ctx.stroke();
  rr(ctx, x + 270, y + 40, 64, 62, 4); ctx.stroke();
  // Stack of books and an inkwell on the desktop.
  const stack = ['#5d2e4a', '#2e5d50', '#7a3b2e'];
  stack.forEach((c, i) => {
    ctx.fillStyle = c;
    rr(ctx, x + 168 - i * 4, y - 8 - i * 15, 74, 15, 3); ctx.fill();
    ctx.fillStyle = 'rgba(232,205,140,0.8)';
    ctx.fillRect(x + 174 - i * 4, y - 3 - i * 15, 40, 2);
  });
  ctx.fillStyle = '#1c2c3a';
  rr(ctx, x + 262, y - 4, 22, 18, 4); ctx.fill();
  ctx.strokeStyle = '#e8ddc4';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 276, y - 4); ctx.quadraticCurveTo(x + 300, y - 34, x + 316, y - 40); ctx.stroke();
  // The note, in plain sight.
  const n = LAYOUT.note;
  ctx.save();
  ctx.translate(n.x + n.w / 2, n.y + n.h / 2);
  ctx.rotate(-0.06);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(-n.w / 2 + 4, -n.h / 2 + 5, n.w, n.h);
  ctx.fillStyle = '#f2e7cb';
  ctx.fillRect(-n.w / 2, -n.h / 2, n.w, n.h);
  ctx.fillStyle = '#5a4a30';
  ctx.font = 'italic 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('We lock up at', 0, -12);
  ctx.font = 'italic 700 12.5px Georgia, serif';
  ctx.fillStyle = '#7a2e2e';
  ctx.fillText('eleven forty-seven', 0, 7);
  ctx.font = 'italic 11px Georgia, serif';
  ctx.fillStyle = '#5a4a30';
  ctx.fillText('— M.', 22, 23);
  ctx.restore();
  drawLamp(ctx, state, t);
}

function drawLamp(ctx, state, t) {
  const cx = 858;
  const baseY = 416;
  ctx.strokeStyle = '#2c3a3a';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.quadraticCurveTo(cx + 4, baseY - 52, cx - 16, baseY - 78); ctx.stroke();
  ctx.fillStyle = '#2c3a3a';
  ctx.beginPath(); ctx.ellipse(cx, baseY + 4, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
  const flicker = state.lampOn ? 1 + Math.sin(t * 23) * 0.012 + Math.sin(t * 7.3) * 0.02 : 0;
  const shade = ctx.createLinearGradient(cx - 44, baseY - 112, cx + 20, baseY - 66);
  shade.addColorStop(0, state.lampOn ? '#2e7a5f' : '#1d4a3a');
  shade.addColorStop(1, state.lampOn ? '#1d5a44' : '#14362a');
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.moveTo(cx - 48, baseY - 72);
  ctx.quadraticCurveTo(cx - 40, baseY - 116, cx - 12, baseY - 118);
  ctx.quadraticCurveTo(cx + 18, baseY - 114, cx + 16, baseY - 72);
  ctx.quadraticCurveTo(cx - 16, baseY - 60, cx - 48, baseY - 72);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (state.lampOn) {
    ctx.fillStyle = `rgba(255, 226, 150, ${0.85 * flicker})`;
    ctx.beginPath(); ctx.ellipse(cx - 16, baseY - 70, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function drawLamplight(ctx, t) {
  const flicker = 1 + Math.sin(t * 19) * 0.015;
  const g = ctx.createRadialGradient(842, 346, 20, 842, 346, 430 * flicker);
  g.addColorStop(0, 'rgba(255, 214, 140, 0.30)');
  g.addColorStop(0.5, 'rgba(255, 196, 110, 0.12)');
  g.addColorStop(1, 'rgba(255, 196, 110, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(380, 54, 900, 594);
}

function drawSafe(ctx, state) {
  const { x, y, w, h } = LAYOUT.safe;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  rr(ctx, x + 7, y + 9, w, h, 10); ctx.fill();
  const steel = ctx.createLinearGradient(x, y, x + w, y + h);
  steel.addColorStop(0, '#3d4a52');
  steel.addColorStop(0.5, '#2c383f');
  steel.addColorStop(1, '#1e282e');
  ctx.fillStyle = steel;
  rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = '#10181d';
  ctx.lineWidth = 3;
  rr(ctx, x, y, w, h, 10); ctx.stroke();
  ctx.fillStyle = '#c9a45c';
  ctx.font = '700 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('ARCHIVE SAFE', x + w / 2, y + 20);
  if (state.safe.open) {
    ctx.fillStyle = '#0a0f12';
    rr(ctx, x + 14, y + 30, w - 28, h - 46, 8); ctx.fill();
    ctx.fillStyle = '#e8ddc4';
    ctx.fillRect(x + 26, y + h - 44, w - 52, 16);
    if (!state.inventory.includes('iron-key')) drawKeyIcon(ctx, x + w / 2, y + 72, '#cfd8dc', 1.25);
    drawStar(ctx, x + 34, y + 52, 8, '#ffe9a8');
    // Swung door.
    ctx.fillStyle = '#33424b';
    ctx.beginPath();
    ctx.moveTo(x + 6, y + 26); ctx.lineTo(x - 30, y + 44); ctx.lineTo(x - 30, y + h - 8); ctx.lineTo(x + 6, y + h - 16);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#10181d';
    ctx.stroke();
  } else {
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 2;
    rr(ctx, x + 12, y + 30, w - 24, h - 44, 8); ctx.stroke();
    drawDial(ctx, x + w / 2, y + 78, 34, state.safe.dial);
    // Handle.
    ctx.strokeStyle = '#9aa4ab';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(x + w - 24, y + 66); ctx.lineTo(x + w - 24, y + 96); ctx.stroke();
    ctx.fillStyle = '#c9a45c';
    ctx.beginPath(); ctx.arc(x + w - 24, y + 66, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + w - 24, y + 96, 6, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawDial(ctx, cx, cy, r, value) {
  const face = ctx.createRadialGradient(cx - r * 0.4, cy - r * 0.4, 4, cx, cy, r);
  face.addColorStop(0, '#54646e');
  face.addColorStop(1, '#232f36');
  ctx.fillStyle = face;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#f2e7cb';
  ctx.font = `700 ${Math.round(r * 0.42)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let n = 0; n < 10; n++) {
    const ang = -Math.PI / 2 + ((n - value) / 10) * Math.PI * 2;
    ctx.globalAlpha = n === value ? 1 : 0.55;
    ctx.fillText(String(n), cx + Math.cos(ang) * r * 0.72, cy + Math.sin(ang) * r * 0.72);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath();
  ctx.moveTo(cx - 7, cy - r - 4);
  ctx.lineTo(cx + 7, cy - r - 4);
  ctx.lineTo(cx, cy - r + 8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c9a45c';
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.textBaseline = 'alphabetic';
}

function drawDoor(ctx, state, t) {
  const { x, y, w, h } = LAYOUT.door;
  // Frame.
  ctx.fillStyle = '#241708';
  ctx.fillRect(x - 12, y - 12, w + 24, h + 12);
  ctx.fillStyle = '#3c2817';
  ctx.fillRect(x - 7, y - 7, w + 14, h + 7);
  if (state.doorOpen) {
    const dawn = ctx.createLinearGradient(0, y, 0, y + h);
    dawn.addColorStop(0, '#ffe9b8');
    dawn.addColorStop(0.55, '#ffc98a');
    dawn.addColorStop(1, '#e88a5a');
    ctx.fillStyle = dawn;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath(); ctx.arc(x + w / 2, y + 150, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a4a3a';
    ctx.beginPath();
    ctx.moveTo(x, y + h); ctx.lineTo(x, y + h - 90); ctx.lineTo(x + 44, y + h - 130);
    ctx.lineTo(x + 84, y + h - 84); ctx.lineTo(x + w, y + h - 116); ctx.lineTo(x + w, y + h);
    ctx.closePath(); ctx.fill();
    // The door itself, swung inward.
    ctx.fillStyle = '#4a3220';
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 8); ctx.lineTo(x - 52, y + 44); ctx.lineTo(x - 52, y + h - 20); ctx.lineTo(x + 4, y + h - 6);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#241708';
    ctx.lineWidth = 3;
    ctx.stroke();
  } else {
    const wood = ctx.createLinearGradient(x, 0, x + w, 0);
    wood.addColorStop(0, '#5d4028');
    wood.addColorStop(0.55, '#4e3520');
    wood.addColorStop(1, '#3c2817');
    ctx.fillStyle = wood;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 3;
    for (const py of [y + 34, y + 196, y + 352]) {
      rr(ctx, x + 18, py, w - 36, 128, 6); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,220,160,0.10)';
      rr(ctx, x + 22, py + 4, w - 44, 120, 5); ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    }
    // Frosted glass with the archive's name, backwards from inside.
    ctx.fillStyle = 'rgba(190, 216, 215, 0.28)';
    rr(ctx, x + 26, y + 48, w - 52, 92, 8); ctx.fill();
    ctx.fillStyle = 'rgba(240,248,248,0.75)';
    ctx.font = '700 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.save();
    ctx.translate(x + w / 2, 0);
    ctx.scale(-1, 1);
    ctx.fillText('NIGHT', 0, y + 84);
    ctx.fillText('ARCHIVE', 0, y + 106);
    ctx.restore();
    // Handle and padlock.
    ctx.fillStyle = '#c9a45c';
    ctx.beginPath(); ctx.arc(x + 22, y + 268, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#a8843e';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(x + 22, y + 268); ctx.lineTo(x + 52, y + 278); ctx.stroke();
    if (!state.padlockOpen) drawPadlock(ctx, x + 34, y + 308, '#8a97a3');
    else drawPadlock(ctx, x + 34, y + 308, '#8a97a3', true);
  }
  // EXIT sign, glowing its small green promise.
  const pulse = 0.75 + Math.sin(t * 2) * 0.1;
  ctx.fillStyle = '#0d2a1c';
  rr(ctx, x + 24, y - 44, 80, 28, 5); ctx.fill();
  ctx.strokeStyle = `rgba(90, 230, 160, ${pulse})`;
  ctx.lineWidth = 2;
  rr(ctx, x + 24, y - 44, 80, 28, 5); ctx.stroke();
  ctx.fillStyle = `rgba(140, 255, 190, ${pulse})`;
  ctx.font = '700 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('EXIT', x + 64, y - 24);
  drawKeypadPlate(ctx, state);
}

function drawKeypadPlate(ctx, state) {
  const { x, y, w, h } = LAYOUT.keypad;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  rr(ctx, x + 4, y + 5, w, h, 7); ctx.fill();
  const plate = ctx.createLinearGradient(x, y, x + w, y + h);
  plate.addColorStop(0, '#3d4a52');
  plate.addColorStop(1, '#232f36');
  ctx.fillStyle = plate;
  rr(ctx, x, y, w, h, 7); ctx.fill();
  ctx.strokeStyle = state.keypad.solved ? '#5ae6a0' : '#c9a45c';
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 7); ctx.stroke();
  ctx.fillStyle = state.keypad.solved ? '#0d2a1c' : '#0a1418';
  rr(ctx, x + 6, y + 8, w - 12, 20, 4); ctx.fill();
  ctx.fillStyle = state.keypad.solved ? '#8cffbe' : '#ffd98a';
  ctx.font = '700 13px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(state.keypad.solved ? 'OPEN' : (state.keypad.entered.padEnd(4, '·')), x + w / 2, y + 23);
  ctx.fillStyle = '#cfd8dc';
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      ctx.beginPath();
      ctx.arc(x + 11 + c * 11, y + 42 + r * 15, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawCat(ctx, state, t) {
  const cx = 448;
  const cy = 592;
  const breathe = Math.sin(t * 1.6) * 2;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(cx, cy + 26, 76, 14, 0, 0, Math.PI * 2); ctx.fill();
  // Tail, curled round.
  ctx.strokeStyle = '#2c2c34';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx + 6, cy + 8, 58, Math.PI * 0.15, Math.PI * 0.95);
  ctx.stroke();
  ctx.strokeStyle = '#454552';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(cx + 6, cy + 8, 58, Math.PI * 0.55, Math.PI * 0.72); ctx.stroke();
  // Body.
  const fur = ctx.createRadialGradient(cx - 20, cy - 18, 10, cx, cy, 78);
  fur.addColorStop(0, '#4a4a58');
  fur.addColorStop(1, '#26262e');
  ctx.fillStyle = fur;
  ctx.beginPath(); ctx.ellipse(cx, cy, 72, 34 + breathe * 0.4, 0, 0, Math.PI * 2); ctx.fill();
  // Head resting on paws.
  ctx.beginPath(); ctx.arc(cx - 52, cy - 6 + breathe * 0.3, 27, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#33333e';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx - 52 + s * 20, cy - 26);
    ctx.lineTo(cx - 52 + s * 26, cy - 44);
    ctx.lineTo(cx - 52 + s * 6, cy - 32);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#c98a9a';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx - 52 + s * 17, cy - 29);
    ctx.lineTo(cx - 52 + s * 21, cy - 39);
    ctx.lineTo(cx - 52 + s * 9, cy - 32);
    ctx.closePath(); ctx.fill();
  }
  if (state.catAwake) {
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.ellipse(cx - 62, cy - 8, 4, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx - 42, cy - 8, 4, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#14141a';
    ctx.fillRect(cx - 63, cy - 13, 2, 10);
    ctx.fillRect(cx - 43, cy - 13, 2, 10);
  } else {
    ctx.strokeStyle = '#14141a';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(cx - 62, cy - 10, 6, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx - 42, cy - 10, 6, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    ctx.fillStyle = 'rgba(220,235,255,0.8)';
    ctx.font = 'italic 700 17px Georgia, serif';
    const drift = (t * 14) % 34;
    ctx.globalAlpha = 1 - drift / 40;
    ctx.fillText('z', cx - 30 + drift * 0.4, cy - 44 - drift);
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = '#c98a9a';
  ctx.beginPath();
  ctx.moveTo(cx - 56, cy + 2); ctx.lineTo(cx - 48, cy + 2); ctx.lineTo(cx - 52, cy + 7);
  ctx.closePath(); ctx.fill();
}

function drawPlant(ctx) {
  const cx = 280;
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath();
  ctx.moveTo(cx - 24, 492); ctx.lineTo(cx + 24, 492); ctx.lineTo(cx + 17, 540); ctx.lineTo(cx - 17, 540);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a4a38';
  ctx.fillRect(cx - 27, 482, 54, 13);
  ctx.strokeStyle = '#2e5d44';
  ctx.lineWidth = 4;
  for (let i = 0; i < 7; i++) {
    const ang = -Math.PI / 2 + (i - 3) * 0.34;
    const len = 52 + seeded(i + 7) * 30;
    const ex = cx + Math.cos(ang) * len;
    const ey = 486 + Math.sin(ang) * len;
    ctx.beginPath();
    ctx.moveTo(cx, 486);
    ctx.quadraticCurveTo(cx + Math.cos(ang) * len * 0.5, 486 + Math.sin(ang) * len * 0.7, ex, ey);
    ctx.stroke();
    ctx.fillStyle = i % 2 ? '#35704f' : '#2a5c40';
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(ang + Math.PI / 2);
    ctx.beginPath(); ctx.ellipse(0, -12, 8, 17, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

function drawDust(ctx, t) {
  ctx.fillStyle = 'rgba(240, 230, 200, 0.5)';
  for (let i = 0; i < 42; i++) {
    const x = (seeded(i + 200) * 1280 + t * (4 + seeded(i) * 7)) % 1280;
    const y = 80 + seeded(i + 300) * 520 + Math.sin(t * 0.6 + i) * 9;
    ctx.globalAlpha = 0.10 + seeded(i + 400) * 0.22;
    ctx.beginPath(); ctx.arc(x, y, 1.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawVignette(ctx) {
  const g = ctx.createRadialGradient(640, 360, 330, 640, 360, 820);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 54, 1280, 594);
}

export function drawKeyIcon(ctx, cx, cy, color, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.rotate(-0.5);
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(-16, 0, 10, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(26, 0); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(16, 10); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(25, 0); ctx.lineTo(25, 13); ctx.stroke();
  ctx.restore();
}

export function drawMagnifierIcon(ctx, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(190, 220, 235, 0.35)';
  ctx.beginPath(); ctx.arc(-6, -6, 15, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(-6, -6, 15, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#5d4028';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(5, 5); ctx.lineTo(20, 20); ctx.stroke();
  ctx.restore();
}
