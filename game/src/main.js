// The Night Archivist: one locked room, three locks, and a clue in plain
// sight. This entry point wires the room, the panels and the pockets
// together and keeps the lamplight flickering.

import { freshState, give, say } from './state.js';
import { drawRoom } from './draw-room.js';
import { drawHud } from './hud.js';
import { drawPanel } from './panels.js';
import { clickAt, hoverAt, keyAction } from './interactions.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let state = freshState();
const hooks = {
  restart() {
    state = freshState();
    say(state, 'The archive door clicked shut behind you. Three locks. One room. Dawn is coming.');
  },
};

// Screenshot poses: the same room at four moments of the escape, so the
// cover and its companions show the locks, the inventory and the dawn.
function poseForShot(name) {
  const s = freshState();
  s.elapsed = 214;
  s.messageAt = 214;
  if (name === 'cover') {
    s.clock = { hour: 11, minute: 47, solved: true };
    s.drawerOpen = true;
    give(s, 'brass-key');
    give(s, 'magnifier');
    s.selected = 'brass-key';
    say(s, 'The clock chimed and the drawer gave up its brass key.');
  } else if (name === 'keypad') {
    s.clock = { hour: 11, minute: 47, solved: true };
    s.drawerOpen = true;
    s.cabinetOpen = true;
    s.safe = { dial: 9, entered: [7, 3, 9], open: true };
    give(s, 'brass-key');
    give(s, 'magnifier');
    give(s, 'torn-page');
    give(s, 'iron-key');
    s.keypad.entered = '189';
    s.panel = 'keypad';
    say(s, 'Iron key in pocket. Now the year the room is proud of.');
  } else if (name === 'safe') {
    s.clock = { hour: 11, minute: 47, solved: true };
    s.drawerOpen = true;
    s.cabinetOpen = true;
    give(s, 'brass-key');
    give(s, 'magnifier');
    give(s, 'torn-page');
    s.safe = { dial: 3, entered: [7], open: false };
    s.panel = 'safe';
    say(s, 'Seven pressed in. The gilt books said 7 · 3 · 9.');
  } else if (name === 'dawn') {
    s.clock = { hour: 11, minute: 47, solved: true };
    s.drawerOpen = true;
    s.cabinetOpen = true;
    s.safe = { dial: 9, entered: [7, 3, 9], open: true };
    s.keypad = { entered: '1893', solved: true };
    s.padlockOpen = true;
    s.doorOpen = true;
    s.wonAt = 486;
    s.elapsed = 486;
    s.messageAt = 486;
    give(s, 'brass-key');
    give(s, 'magnifier');
    give(s, 'torn-page');
    give(s, 'iron-key');
    say(s, 'Dawn. Rooftops. Freedom. You escaped the Night Archive.');
  }
  return s;
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) state = poseForShot(shot);

function toRoomCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 720,
  };
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = toRoomCoords(event);
  state.hover = hoverAt(state, x, y);
  canvas.style.cursor = state.hover ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  const { x, y } = toRoomCoords(event);
  clickAt(state, x, y, hooks);
  state.hover = hoverAt(state, x, y);
});

window.addEventListener('keydown', (event) => {
  keyAction(state, event.key, hooks);
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot && !state.doorOpen) state.elapsed += dt;
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 2.4);
  const t = shot ? 12.5 : now / 1000;
  ctx.clearRect(0, 0, 1280, 720);
  drawRoom(ctx, state, t);
  drawHud(ctx, state, t);
  drawPanel(ctx, state, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
