const beat = 0.68;

const phrases = [
  [
    ["C5", 1],
    ["E5", 1],
    ["G5", 1],
    ["C6", 1.5],
    ["B5", 0.5],
    ["A5", 1],
    ["G5", 1],
    ["E5", 1],
    ["F5", 1],
    ["A5", 1],
    ["C6", 1],
    ["E6", 1.5],
    ["D6", 0.5],
    ["C6", 1],
    ["B5", 1],
    ["G5", 1],
    ["A5", 3],
  ],
  [
    ["G5", 1],
    ["C6", 1],
    ["E6", 1],
    ["D6", 1.5],
    ["C6", 0.5],
    ["B5", 1],
    ["A5", 1],
    ["G5", 1],
    ["E5", 1],
    ["F5", 1],
    ["A5", 1],
    ["G5", 1.5],
    ["F5", 0.5],
    ["E5", 1],
    ["D5", 1],
    ["C5", 1],
    ["G5", 3],
  ],
  [
    ["E5", 1],
    ["G5", 1],
    ["C6", 1],
    ["E6", 1.5],
    ["D6", 0.5],
    ["C6", 1],
    ["B5", 1],
    ["A5", 1],
    ["G5", 1],
    ["A5", 1],
    ["C6", 1],
    ["E6", 1.5],
    ["G6", 0.5],
    ["E6", 1],
    ["D6", 1],
    ["C6", 1],
    ["B5", 1],
    ["A5", 1],
    ["G5", 1],
    ["C6", 2],
    ["G5", 1],
    ["E5", 1],
    ["C5", 3.5],
  ],
];

const bass = [
  [
    ["C3", 3],
    ["G3", 3],
    ["F3", 3],
    ["G3", 3],
    ["A3", 3],
  ],
  [
    ["C3", 3],
    ["G3", 3],
    ["A3", 3],
    ["F3", 3],
    ["G3", 3],
  ],
  [
    ["C3", 3],
    ["G3", 3],
    ["F3", 3],
    ["C3", 3],
    ["G3", 3],
    ["C3", 3.5],
  ],
];

const noteHz = {
  C3: 130.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  B5: 987.77,
  C6: 1046.5,
  D6: 1174.66,
  E6: 1318.51,
  G6: 1567.98,
};

let context = null;
let master = null;

function getContext() {
  if (!context) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    context = new AudioCtx();
  }
  return context;
}

function getMaster(ctx) {
  if (master && master.context === ctx) return master;

  const input = ctx.createGain();
  input.gain.value = 0.9;

  const delay = ctx.createDelay(1.2);
  delay.delayTime.value = 0.38;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.28;
  const wet = ctx.createGain();
  wet.gain.value = 0.22;
  const dry = ctx.createGain();
  dry.gain.value = 0.86;

  input.connect(dry);
  dry.connect(ctx.destination);
  input.connect(delay);
  delay.connect(feedback);
  feedback.connect(delay);
  delay.connect(wet);
  wet.connect(ctx.destination);

  master = input;
  return input;
}

function tine(ctx, dest, frequency, start, duration, volume) {
  const osc = ctx.createOscillator();
  const overtone = ctx.createOscillator();
  const gain = ctx.createGain();
  const overGain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc.type = "sine";
  osc.frequency.value = frequency;
  overtone.type = "sine";
  overtone.frequency.value = frequency * 2.76;

  filter.type = "lowpass";
  filter.frequency.value = 4200;
  filter.Q.value = 0.6;

  const ring = Math.max(duration, 1.15);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(volume * 0.35, start + 0.18);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + ring);

  overGain.gain.setValueAtTime(0.0001, start);
  overGain.gain.exponentialRampToValueAtTime(volume * 0.18, start + 0.008);
  overGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);

  osc.connect(gain);
  overtone.connect(overGain);
  gain.connect(filter);
  overGain.connect(filter);
  filter.connect(dest);

  osc.start(start);
  overtone.start(start);
  osc.stop(start + ring + 0.04);
  overtone.stop(start + 0.28);
}

function pad(ctx, dest, frequency, start, duration) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.045, start + 0.12);
  gain.gain.setValueAtTime(0.045, start + duration * 0.7);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(dest);
  osc.start(start);
  osc.stop(start + duration + 0.04);
}

function scheduleLine(ctx, dest, notes, start, volume) {
  let time = start;
  notes.forEach(([name, beats]) => {
    const freq = noteHz[name];
    const duration = beats * beat;
    if (freq) tine(ctx, dest, freq, time, duration + 0.85, volume);
    time += duration;
  });
  return time;
}

export async function unlockMusicBox() {
  const ctx = getContext();
  if (ctx.state === "suspended") await ctx.resume();
  return ctx;
}

export function playWindTick() {
  const ctx = getContext();
  if (ctx.state !== "running") return;
  const dest = getMaster(ctx);
  const start = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(980, start);
  osc.frequency.exponentialRampToValueAtTime(420, start + 0.04);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.035, start + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.05);
  osc.connect(gain);
  gain.connect(dest);
  osc.start(start);
  osc.stop(start + 0.06);
}

export async function playMusicPhrase(index) {
  const ctx = await unlockMusicBox();
  const dest = getMaster(ctx);
  const melody = phrases[index] || phrases[0];
  const harmony = bass[index] || bass[0];
  const start = ctx.currentTime + 0.08;

  let time = start;
  harmony.forEach(([name, beats]) => {
    const freq = noteHz[name];
    const duration = beats * beat;
    if (freq) pad(ctx, dest, freq, time, duration * 0.92);
    time += duration;
  });

  const end = scheduleLine(ctx, dest, melody, start, index === 2 ? 0.2 : 0.17);
  return (end - ctx.currentTime + 1.1) * 1000;
}
