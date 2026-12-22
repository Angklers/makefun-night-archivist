// What every click means: the clue chain, lock by lock. The clock frees the
// drawer, the drawer arms the cabinet, the shelf numbers open the safe, and
// the room's own year plus the iron key open the door.

import { CLUES, give, has, nextHint, say } from './state.js';
import { sfx } from './audio.js';
import { LAYOUT } from './draw-room.js';
import { HINT_BUTTON, slotRect } from './hud.js';
import { CLOSE_BUTTON, panelButtons } from './panels.js';

export function hotspots(state) {
  const spots = [
    { id: 'note', label: 'Read the note', rect: LAYOUT.note },
    { id: 'clock', label: state.clock.solved ? 'The clock, chiming' : 'Set the clock', rect: LAYOUT.clock },
    { id: 'painting', label: '“Moon’s Children”', rect: LAYOUT.painting },
    { id: 'bookshelf', label: 'Gilt-numbered books', rect: { x: 34, y: 92, w: 218, h: 200 } },
    { id: 'cabinet', label: state.cabinetOpen ? 'Open cabinet' : 'Locked cabinet', rect: LAYOUT.cabinet },
    { id: 'drawer', label: state.drawerOpen ? 'Open drawer' : 'Locked drawer', rect: LAYOUT.drawer },
    { id: 'lamp', label: state.lampOn ? 'Turn the lamp off' : 'Turn the lamp on', rect: LAYOUT.lamp },
    { id: 'safe', label: state.safe.open ? 'Open safe' : 'Safe dial', rect: LAYOUT.safe },
    { id: 'keypad', label: 'Door keypad', rect: LAYOUT.keypad },
    { id: 'door', label: state.doorOpen ? 'Into the dawn' : 'The locked door', rect: LAYOUT.door },
    { id: 'cat', label: 'The archivist’s cat', rect: LAYOUT.cat },
    { id: 'plaque', label: 'Brass plaque', rect: LAYOUT.plaque },
    { id: 'window', label: 'Moonlit window', rect: LAYOUT.window },
  ];
  return spots;
}

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function progress(state) {
  state.lastProgressAt = state.elapsed;
}

export function hoverAt(state, x, y) {
  if (state.panel) {
    for (const b of panelButtons(state)) {
      if (inside(x, y, b)) return { id: b.id, label: b.label, rect: b, x, y };
    }
    if (inside(x, y, CLOSE_BUTTON)) return { id: 'close', label: 'Close', rect: CLOSE_BUTTON, x, y };
    return null;
  }
  if (inside(x, y, HINT_BUTTON)) return { id: 'hint', label: 'Hint', rect: HINT_BUTTON, x, y };
  for (let i = 0; i < state.inventory.length; i++) {
    if (inside(x, y, slotRect(i))) return { id: `item-${i}`, label: 'Select item', rect: slotRect(i), x, y };
  }
  for (const spot of hotspots(state)) {
    if (inside(x, y, spot.rect)) return { ...spot, x, y };
  }
  return null;
}

export function clickAt(state, x, y, hooks) {
  const hover = hoverAt(state, x, y);
  if (state.panel) {
    if (hover && hover.id === 'close') {
      state.panel = null;
      sfx.paper();
      return;
    }
    if (hover) panelAction(state, hover.id, hooks);
    return;
  }
  if (!hover) return;
  if (hover.id === 'hint') return useHint(state);
  if (hover.id.startsWith('item-')) {
    const item = state.inventory[Number(hover.id.slice(5))];
    state.selected = state.selected === item ? null : item;
    sfx.click();
    return;
  }
  roomAction(state, hover.id);
}

function useHint(state) {
  const stalled = state.elapsed - state.lastProgressAt > 40;
  if (!stalled && state.hintsUsed === 0) {
    say(state, 'The room is still talking. Give it a moment — a hint ripens once you stall.');
    sfx.click();
    return;
  }
  state.hintsUsed++;
  state.hintAt = state.elapsed;
  say(state, `Hint: ${nextHint(state)}`);
  sfx.accepted();
}

function roomAction(state, id) {
  switch (id) {
    case 'note':
      state.panel = 'note';
      sfx.paper();
      break;
    case 'painting':
      state.panel = 'painting';
      sfx.click();
      break;
    case 'clock':
      state.panel = 'clock';
      sfx.click();
      break;
    case 'bookshelf':
      say(state, has(state, 'magnifier')
        ? 'Through the magnifier: three gilt spines, 7 · 3 · 9, left to right.'
        : 'Three spines carry gilt numbers: 7 · 3 · 9, left to right. The rest is poetry.');
      sfx.paper();
      break;
    case 'plaque':
      say(state, '“The Night Archive — EST. 1893.” Someone polished the year until it shone.');
      sfx.click();
      break;
    case 'window':
      say(state, 'Moonlight, rooftops, and no handle on this side. The door it is.');
      sfx.click();
      break;
    case 'lamp':
      state.lampOn = !state.lampOn;
      say(state, state.lampOn ? 'Lamplight pools over the desk again.' : 'Dark, but the moon keeps the room readable.');
      sfx.click();
      break;
    case 'cat':
      state.catAwake = !state.catAwake;
      say(state, state.catAwake ? 'The cat opens one golden eye, judges you, and stays.' : 'The cat curls tighter. Professional.');
      sfx.catPurr();
      break;
    case 'drawer':
      if (!state.drawerOpen) {
        say(state, 'Locked. The keyhole is shaped like a tiny clock hand.');
        sfx.locked();
      } else if (!has(state, 'brass-key')) {
        give(state, 'brass-key');
        give(state, 'magnifier');
        state.selected = 'brass-key';
        say(state, 'Inside: a brass key and a magnifier. The archivist travels light.');
        sfx.pickup();
        progress(state);
      } else {
        say(state, 'Empty now, but for dust and good intentions.');
        sfx.drawer();
      }
      break;
    case 'cabinet':
      if (state.cabinetOpen) {
        if (!has(state, 'torn-page')) {
          give(state, 'torn-page');
          say(state, 'Behind the jars: a torn page. “…the year we burned and rose again: 1893.”');
          sfx.paper();
          progress(state);
        } else {
          say(state, 'Jars, a rolled chart, and a smell of cedar.');
          sfx.click();
        }
      } else if (state.selected === 'brass-key' || has(state, 'brass-key')) {
        state.cabinetOpen = true;
        state.selected = null;
        say(state, 'The brass key turns like it remembers you. Cabinet open.');
        sfx.keyTurn();
        progress(state);
      } else {
        say(state, 'A small brass padlock. It wants a small brass key.');
        sfx.locked();
      }
      break;
    case 'safe':
      if (state.safe.open && !has(state, 'iron-key')) {
        give(state, 'iron-key');
        state.selected = 'iron-key';
        say(state, 'The iron door key, heavy as a promise. Now the keypad, then the padlock.');
        sfx.pickup();
        progress(state);
      } else {
        state.panel = 'safe';
        sfx.click();
      }
      break;
    case 'keypad':
      state.panel = 'keypad';
      sfx.click();
      break;
    case 'door':
      doorAction(state);
      break;
    default:
      sfx.click();
  }
}

function doorAction(state) {
  if (state.doorOpen) {
    state.panel = 'win';
    return;
  }
  if (!state.keypad.solved) {
    say(state, 'Two locks: a keypad that wants a year, and a padlock that wants iron.');
    sfx.locked();
    state.panel = 'keypad';
    return;
  }
  if (!state.padlockOpen) {
    if (has(state, 'iron-key')) {
      state.padlockOpen = true;
      state.selected = null;
      say(state, 'The iron key turns. The padlock falls open with a satisfied clunk.');
      sfx.keyTurn();
      progress(state);
    } else {
      say(state, 'Code accepted, but the padlock still wants its iron key. The safe, perhaps.');
      sfx.locked();
    }
    return;
  }
  state.doorOpen = true;
  state.wonAt = state.elapsed;
  say(state, 'Dawn. Rooftops. Freedom. You escaped the Night Archive.');
  sfx.creak();
  sfx.escape();
  progress(state);
  setTimeout(() => { state.panel = 'win'; }, 1400);
}

function panelAction(state, id, hooks) {
  if (id === 'again') {
    hooks.restart();
    return;
  }
  if (state.panel === 'clock') {
    if (id === 'hour-up') state.clock.hour = state.clock.hour % 12 + 1;
    if (id === 'hour-down') state.clock.hour = (state.clock.hour + 10) % 12 + 1;
    if (id === 'minute-up') state.clock.minute = (state.clock.minute + 1) % 60;
    if (id === 'minute-down') state.clock.minute = (state.clock.minute + 59) % 60;
    sfx.dialTick();
    if (!state.clock.solved && state.clock.hour === CLUES.clockHour && state.clock.minute === CLUES.clockMinute) {
      state.clock.solved = true;
      state.drawerOpen = true;
      say(state, 'Eleven forty-seven. The clock chimes — and the desk drawer clicks open.');
      sfx.chime();
      progress(state);
      setTimeout(() => { if (state.panel === 'clock') state.panel = null; }, 1600);
    }
    return;
  }
  if (state.panel === 'safe') {
    if (state.safe.open) return;
    if (id === 'dial-left') { state.safe.dial = (state.safe.dial + 9) % 10; sfx.dialTick(); }
    if (id === 'dial-right') { state.safe.dial = (state.safe.dial + 1) % 10; sfx.dialTick(); }
    if (id === 'dial-confirm') {
      state.safe.entered.push(state.safe.dial);
      sfx.dialClunk();
      const entered = state.safe.entered;
      const correctSoFar = entered.every((n, i) => n === CLUES.safeSequence[i]);
      if (!correctSoFar) {
        state.safe.entered = [];
        state.shake = 1;
        say(state, 'The dial resets with a grumble. The shelf order, left to right.');
        sfx.denied();
      } else if (entered.length === CLUES.safeSequence.length) {
        state.safe.open = true;
        say(state, '7 · 3 · 9. Bolts slide back like a held breath released. The safe is open.');
        sfx.accepted();
        progress(state);
        setTimeout(() => { if (state.panel === 'safe') state.panel = null; }, 1500);
      }
    }
    return;
  }
  if (state.panel === 'keypad') {
    if (state.keypad.solved) return;
    const key = id.slice(4);
    if (key === 'C') state.keypad.entered = '';
    else if (key === '⌫') state.keypad.entered = state.keypad.entered.slice(0, -1);
    else if (/^\d$/.test(key) && state.keypad.entered.length < 4) {
      state.keypad.entered += key;
      sfx.beep(Number(key));
    }
    if (state.keypad.entered.length === 4) {
      if (state.keypad.entered === CLUES.doorCode) {
        state.keypad.solved = true;
        say(state, '1893. A green light, a soft beep: the keypad lock gives way.');
        sfx.accepted();
        progress(state);
        setTimeout(() => { if (state.panel === 'keypad') state.panel = null; }, 1400);
      } else {
        state.shake = 1;
        say(state, 'Denied. The room’s year is written where everyone can see it.');
        sfx.denied();
        state.keypad.entered = '';
      }
    }
  }
}

export function keyAction(state, key, hooks) {
  if (key === 'Escape') {
    state.panel = null;
    return;
  }
  if (key === 'h' || key === 'H') {
    if (!state.panel) useHint(state);
    return;
  }
  if (/^[1-4]$/.test(key)) {
    const item = state.inventory[Number(key) - 1];
    if (item) state.selected = state.selected === item ? null : item;
    return;
  }
  if (state.panel === 'keypad' && /^\d$/.test(key)) panelAction(state, `key-${key}`, hooks);
  if (state.panel === 'keypad' && key === 'Backspace') panelAction(state, 'key-⌫', hooks);
  if (state.panel === 'safe' && key === 'ArrowLeft') panelAction(state, 'dial-left', hooks);
  if (state.panel === 'safe' && key === 'ArrowRight') panelAction(state, 'dial-right', hooks);
  if (state.panel === 'safe' && key === 'Enter') panelAction(state, 'dial-confirm', hooks);
}
