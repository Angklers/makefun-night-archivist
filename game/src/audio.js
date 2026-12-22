// Every sound is synthesised in the room itself: wood, brass, glass and a
// clock that has waited all night to chime. No files, no network.

let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, { type = 'sine', dur = 0.15, gain = 0.08, at = 0, slide = null } = {}) {
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise({ dur = 0.08, gain = 0.05, at = 0, freq = 1800 } = {}) {
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + at;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  click() { noise({ dur: 0.04, gain: 0.04, freq: 2600 }); },
  paper() { noise({ dur: 0.22, gain: 0.05, freq: 900 }); },
  drawer() { noise({ dur: 0.3, gain: 0.07, freq: 420 }); tone(96, { type: 'triangle', dur: 0.3, gain: 0.05, slide: 70 }); },
  pickup() { tone(880, { dur: 0.12, gain: 0.05 }); tone(1320, { dur: 0.18, gain: 0.04, at: 0.07 }); },
  locked() { tone(140, { type: 'square', dur: 0.09, gain: 0.03 }); tone(118, { type: 'square', dur: 0.12, gain: 0.03, at: 0.1 }); },
  keyTurn() { noise({ dur: 0.06, gain: 0.06, freq: 3200 }); tone(520, { type: 'triangle', dur: 0.1, gain: 0.04, at: 0.05 }); noise({ dur: 0.09, gain: 0.08, freq: 1400, at: 0.16 }); },
  dialTick() { noise({ dur: 0.03, gain: 0.05, freq: 3800 }); },
  dialClunk() { tone(180, { type: 'triangle', dur: 0.16, gain: 0.09, slide: 90 }); noise({ dur: 0.08, gain: 0.06, freq: 700 }); },
  beep(digit) { tone(660 + digit * 40, { type: 'sine', dur: 0.09, gain: 0.045 }); },
  denied() { tone(220, { type: 'sawtooth', dur: 0.16, gain: 0.035 }); tone(196, { type: 'sawtooth', dur: 0.2, gain: 0.035, at: 0.14 }); },
  accepted() { tone(784, { dur: 0.12, gain: 0.05 }); tone(1046, { dur: 0.22, gain: 0.05, at: 0.1 }); },
  chime() {
    for (let i = 0; i < 3; i++) {
      tone(659, { dur: 0.7, gain: 0.06, at: i * 0.34 });
      tone(1318, { dur: 0.5, gain: 0.02, at: i * 0.34 });
    }
  },
  creak() { tone(90, { type: 'sawtooth', dur: 0.7, gain: 0.025, slide: 150 }); noise({ dur: 0.6, gain: 0.02, freq: 500 }); },
  catPurr() { for (let i = 0; i < 6; i++) tone(58, { type: 'triangle', dur: 0.09, gain: 0.06, at: i * 0.11 }); },
  escape() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, { dur: 0.5, gain: 0.055, at: i * 0.16 }));
    tone(1568, { dur: 0.9, gain: 0.03, at: 0.68 });
  },
};
