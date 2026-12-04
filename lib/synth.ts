// The game's sounds, drawn with Web Audio: no audio files to load.
// Each one plays into `out` starting at time `t`, so they work with a live or an offline (preview) context.
//
// Levels are set so nothing startles: the tap is the quietest (you hear it most), the whoosh sits under
// everything, the landing pop is a little louder, and the results chime a touch above that. Nothing snaps
// on at full volume, and everything passes through `master`, which caps the output if sounds overlap.

/** Every sound goes through this: a gentle limit, so overlapping sounds can never add up to a jolt. */
export function master(a: BaseAudioContext): AudioNode {
  // straight through below 0.12 (about -18 dBFS); above it, eases off towards a ceiling of 0.2
  const curve = new Float32Array(1025);
  for (let i = 0; i < curve.length; i++) {
    const x = (i / (curve.length - 1)) * 2 - 1;
    const m = Math.abs(x);
    const y = m <= 0.12 ? m : 0.12 + 0.08 * Math.tanh((m - 0.12) / 0.08);
    curve[i] = Math.sign(x) * y;
  }
  const limit = a.createWaveShaper();
  limit.curve = curve;
  limit.connect(a.destination);
  return limit;
}

/** Tapping an answer or locking one in: a short, dry click. */
export function tap(a: BaseAudioContext, out: AudioNode, t: number) {
  // the body: a quick downward tick
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = "triangle";
  o.frequency.setValueAtTime(1800, t);
  o.frequency.exponentialRampToValueAtTime(950, t + 0.03);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.09, t + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + 0.06);

  // the edge: a breath of high noise, so it reads as a click rather than a beep
  const len = Math.floor(a.sampleRate * 0.02);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const n = a.createBufferSource();
  n.buffer = buf;
  const hp = a.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 3000;
  const ng = a.createGain();
  ng.gain.value = 0.037;
  n.connect(hp).connect(ng).connect(out);
  n.start(t);
}

/** The crowd pouring in while the bands split: a soft, rising hush. Lasts `dur` seconds. */
export function launch(a: BaseAudioContext, out: AudioNode, t: number, dur = 1.05) {
  const len = Math.floor(a.sampleRate * (dur + 0.05));
  const buf = a.createBuffer(1, len, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const noise = a.createBufferSource();
  noise.buffer = buf;
  const bp = a.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(900, t);
  bp.frequency.exponentialRampToValueAtTime(2600, t + dur * 0.85);
  bp.Q.value = 0.7;
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.06, t + dur * 0.33);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  noise.connect(bp).connect(g).connect(out);
  noise.start(t);
}

/** Your answer lands in the crowd: a warm little pop. */
export function land(a: BaseAudioContext, out: AudioNode, t: number) {
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(740, t);
  o.frequency.exponentialRampToValueAtTime(380, t + 0.12);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.11, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + 0.2);

  const o2 = a.createOscillator();
  const g2 = a.createGain();
  o2.type = "triangle";
  o2.frequency.setValueAtTime(1480, t + 0.05);
  g2.gain.setValueAtTime(0.0001, t + 0.05);
  g2.gain.exponentialRampToValueAtTime(0.027, t + 0.06);
  g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
  o2.connect(g2).connect(out);
  o2.start(t + 0.05);
  o2.stop(t + 0.18);
}

/** One soft bell note: a sine with a quiet octave on top, struck and left to ring. */
function bell(a: BaseAudioContext, out: AudioNode, t: number, freq: number, peak: number, ring: number) {
  for (const [mult, level] of [
    [1, 1],
    [2, 0.22],
    [3, 0.06],
  ] as const) {
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = "sine";
    o.frequency.value = freq * mult;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak * level, t + 0.015);
    // the overtones fade sooner than the note itself, like a real bell
    g.gain.exponentialRampToValueAtTime(0.0001, t + ring / mult ** 0.5);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + ring + 0.05);
  }
}

/** Your role for the day is in: a two-note rising chime, the one sound that's bigger than the rest. */
export function result(a: BaseAudioContext, out: AudioNode, t: number) {
  bell(a, out, t, 784, 0.06, 0.55); // G5
  bell(a, out, t + 0.13, 1175, 0.07, 1.1); // D6, a fifth up, rings longer
}
