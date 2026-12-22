const phrases = [
  [
    ["E5", 0.28],
    ["G5", 0.28],
    ["C6", 0.42],
    ["B5", 0.28],
    ["A5", 0.36],
  ],
  [
    ["G5", 0.28],
    ["A5", 0.28],
    ["B5", 0.36],
    ["C6", 0.28],
    ["D6", 0.42],
    ["E6", 0.36],
  ],
  [
    ["C6", 0.3],
    ["E6", 0.3],
    ["G6", 0.38],
    ["E6", 0.28],
    ["D6", 0.3],
    ["C6", 0.34],
    ["B5", 0.3],
    ["C6", 0.55],
  ],
];

const noteHz = {
  E5: 659.25,
  G5: 783.99,
  A5: 880.0,
  B5: 987.77,
  C6: 1046.5,
  D6: 1174.66,
  E6: 1318.51,
  G6: 1567.98,
};

let context = null;

function getContext() {
  if (!context) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    context = new AudioCtx();
  }
  return context;
}

function playTone(ctx, frequency, start, duration) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc.type = "triangle";
  osc.frequency.value = frequency;

  filter.type = "lowpass";
  filter.frequency.value = 2800;
  filter.Q.value = 0.7;

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.18, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export async function unlockMusicBox() {
  const ctx = getContext();
  if (ctx.state === "suspended") await ctx.resume();
  return ctx;
}

export async function playMusicPhrase(index) {
  const ctx = await unlockMusicBox();
  const notes = phrases[index] || phrases[0];
  let time = ctx.currentTime + 0.04;

  notes.forEach(([name, beat]) => {
    const freq = noteHz[name];
    if (freq) playTone(ctx, freq, time, beat * 0.9);
    time += beat;
  });

  return (time - ctx.currentTime) * 1000;
}
