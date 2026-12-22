// The room's memory: what the archivist carries, which locks have given way,
// and the chain of clues that links the clock, the cabinet, the safe and the door.

export const CLUES = {
  clockHour: 11,
  clockMinute: 47,
  safeSequence: [7, 3, 9],
  doorCode: '1893',
};

export function freshState() {
  return {
    startedAt: performance.now(),
    elapsed: 0,
    inventory: [],
    selected: null,
    panel: null, // 'note' | 'clock' | 'safe' | 'keypad' | 'painting' | 'win'
    message: 'The archive door clicked shut behind you. Three locks. One room. Dawn is coming.',
    messageAt: 0,
    hover: null,
    clock: { hour: 9, minute: 5, solved: false },
    drawerOpen: false,
    cabinetOpen: false,
    safe: { dial: 0, entered: [], open: false },
    keypad: { entered: '', solved: false },
    padlockOpen: false,
    doorOpen: false,
    lampOn: true,
    catAwake: false,
    hintsUsed: 0,
    hintAt: -99999,
    lastProgressAt: 0,
    wonAt: null,
    shake: 0,
    sparkle: [],
  };
}

export function has(state, item) {
  return state.inventory.includes(item);
}

export function give(state, item) {
  if (!has(state, item)) state.inventory.push(item);
}

export function say(state, text) {
  state.message = text;
  state.messageAt = state.elapsed;
  const status = document.getElementById('status');
  if (status) status.textContent = text;
}

// The next honest nudge, earned only once the room has stalled: each hint
// names the next link in the chain without handing over its answer.
export function nextHint(state) {
  if (!state.clock.solved) return 'The note on the desk says when the archive locks up. The wall clock disagrees.';
  if (!has(state, 'brass-key') && !state.cabinetOpen) return 'The clock chimed and something in the desk clicked. Look in the drawer.';
  if (!state.cabinetOpen) return 'A small brass key wants a small brass padlock. The cabinet under the window has one.';
  if (!state.safe.open) return 'Three books on the shelf carry gilt numbers, left to right. The safe dial is listening.';
  if (!has(state, 'iron-key')) return 'The safe is open. Take what the archivist hid inside.';
  if (!state.keypad.solved) return 'The door keypad wants a year. The room wears it proudly, in plain sight.';
  if (!state.padlockOpen) return 'Code accepted. Now the iron key, in the padlock.';
  return 'Turn the handle. Dawn, and freedom.';
}

export const ITEM_NAMES = {
  'brass-key': 'Brass key',
  'iron-key': 'Iron door key',
  magnifier: 'Magnifier',
  'torn-page': 'Torn page',
};
