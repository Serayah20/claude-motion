// Soft, warm UI sounds built from Web Audio nodes.
// Works in a live AudioContext (an app) and an OfflineAudioContext (video render).
// Every voice: sine + quiet triangle an octave up -> lowpass -> smooth envelope -> shared reverb bus.

const NOTE = {
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0,
  Bb5: 932.33, C6: 1046.5, D6: 1174.66, E6: 1318.51, F6: 1396.91, A6: 1760.0, C7: 2093.0,
};
export {NOTE};

/** Seeded PRNG so offline renders are identical every run. */
const rng = (seed) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
};

/** Decaying stereo noise impulse for a small, soft room. */
export function makeImpulse(ctx, {seconds = 1.6, decay = 3.2, seed = 7} = {}) {
  const n = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const r = rng(seed + ch);
    const d = buf.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < n; i++) {
      const k = i / n;
      lp += 0.35 * (r() * 2 - 1 - lp); // darken the tail a little
      d[i] = lp * Math.pow(1 - k, decay) * (i < ctx.sampleRate * 0.008 ? i / (ctx.sampleRate * 0.008) : 1);
    }
  }
  return buf;
}

/**
 * Output chain: everything plays into the returned `bus`.
 * bus -> dry + convolver(wet) -> master (volume) -> destination.
 */
export function createOutput(ctx, {volume = 0.3, wet = 0.22} = {}) {
  const bus = ctx.createGain();
  const master = ctx.createGain();
  master.gain.value = volume;
  const verb = ctx.createConvolver();
  verb.buffer = makeImpulse(ctx);
  const wetGain = ctx.createGain();
  wetGain.gain.value = wet;
  const warm = ctx.createBiquadFilter(); // gentle top-end roll-off on the whole mix
  warm.type = 'lowpass';
  warm.frequency.value = 6500;
  warm.Q.value = 0.4;
  bus.connect(master);
  bus.connect(verb).connect(wetGain).connect(master);
  master.connect(warm).connect(ctx.destination);
  return bus;
}

/** Smooth attack then an exponential-ish fall; never starts or stops on a hard edge. */
function envelope(param, t, peak, attack, release, hold = 0) {
  param.setValueAtTime(0, t);
  param.linearRampToValueAtTime(peak, t + attack);
  param.setTargetAtTime(0, t + attack + hold, release / 3.5);
  return t + attack + hold + release * 1.6;
}

/**
 * One warm voice. `glide` slides the pitch to `to` (Hz) over `glideTime`.
 * `tri` is the triangle level an octave up; `cutoff` the lowpass corner.
 */
export function voice(ctx, out, t, freq, {
  gain = 0.5, attack = 0.012, release = 0.35, hold = 0, tri = 0.18,
  cutoff = 2600, to = null, glideTime = 0.09, pan = 0,
} = {}) {
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = cutoff;
  lp.Q.value = 0.6;
  const amp = ctx.createGain();
  amp.gain.value = 0;
  const p = ctx.createStereoPanner();
  p.pan.value = pan;
  lp.connect(amp).connect(p).connect(out);

  const sine = ctx.createOscillator();
  sine.type = 'sine';
  const triOsc = ctx.createOscillator();
  triOsc.type = 'triangle';
  const triGain = ctx.createGain();
  triGain.gain.value = tri;
  sine.connect(lp);
  triOsc.connect(triGain).connect(lp);

  for (const [osc, mult] of [[sine, 1], [triOsc, 2]]) {
    osc.frequency.setValueAtTime(freq * mult, t);
    if (to) osc.frequency.exponentialRampToValueAtTime(to * mult, t + glideTime);
  }
  const end = envelope(amp.gain, t, gain, attack, release, hold);
  sine.start(t);
  triOsc.start(t);
  sine.stop(end);
  triOsc.stop(end);
  return end;
}

let noiseBuf = null;
function noise(ctx) {
  if (noiseBuf && noiseBuf.sampleRate === ctx.sampleRate) return noiseBuf;
  const n = ctx.sampleRate * 2;
  noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate);
  const r = rng(3);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = r() * 2 - 1;
  return noiseBuf;
}

/** Soft air movement: band-passed noise sweeping from -> to, bell-shaped level. */
export function swish(ctx, out, t, dur, {from = 500, to = 1800, gain = 0.12, pan = 0, offset = 0} = {}) {
  const src = ctx.createBufferSource();
  src.buffer = noise(ctx);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.value = 0.7;
  bp.frequency.setValueAtTime(from, t);
  bp.frequency.exponentialRampToValueAtTime(to, t + dur);
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 3000;
  const amp = ctx.createGain();
  const curve = new Float32Array(64).map((_, i) => gain * Math.pow(Math.sin((Math.PI * i) / 63), 1.6));
  amp.gain.setValueAtTime(0, t);
  amp.gain.setValueCurveAtTime(curve, t, dur);
  const p = ctx.createStereoPanner();
  p.pan.value = pan;
  src.connect(bp).connect(lp).connect(amp).connect(p).connect(out);
  src.start(t, offset % 1.5);
  src.stop(t + dur + 0.01);
}

/** A very soft key tap for typing: short filtered noise with a rounded edge. */
export function tap(ctx, out, t, {gain = 0.05, pan = 0, seed = 0} = {}) {
  const src = ctx.createBufferSource();
  src.buffer = noise(ctx);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 1500 + ((seed * 137) % 500);
  bp.Q.value = 1.2;
  const amp = ctx.createGain();
  const end = envelope(amp.gain, t, gain, 0.003, 0.045);
  const p = ctx.createStereoPanner();
  p.pan.value = pan;
  src.connect(bp).connect(amp).connect(p).connect(out);
  src.start(t, (seed * 0.031) % 1.5);
  src.stop(end);
}

/** Add: a rounded pop whose pitch slides slightly up. */
export function addPop(ctx, out, t, {pitch = 1, gain = 0.55, pan = 0} = {}) {
  voice(ctx, out, t, NOTE.C5 * pitch, {to: NOTE.F5 * pitch, glideTime: 0.07, gain, attack: 0.008, release: 0.2, tri: 0.14, pan});
  voice(ctx, out, t, NOTE.C5 * 0.5 * pitch, {gain: gain * 0.35, attack: 0.008, release: 0.14, tri: 0, cutoff: 1200, pan});
}

/** Tick: two gentle notes, soft-marimba style (quick bloom, short woody decay). */
export function tickChime(ctx, out, t, {notes = [NOTE.F5, NOTE.A5], gain = 0.42, pan = 0} = {}) {
  notes.forEach((f, i) => {
    const at = t + i * 0.085;
    voice(ctx, out, at, f, {gain: gain * (i ? 0.8 : 1), attack: 0.006, release: 0.42, tri: 0.12, cutoff: 2400, pan});
    // marimba body: a faint 4th partial that dies almost at once
    voice(ctx, out, at, f * 4, {gain: gain * 0.05, attack: 0.004, release: 0.06, tri: 0, cutoff: 3000, pan});
  });
}

/** Day complete: rising 3-note arpeggio with a sparkle on top. */
export function dayComplete(ctx, out, t, {gain = 0.45} = {}) {
  [NOTE.F5, NOTE.A5, NOTE.C6].forEach((f, i) => {
    voice(ctx, out, t + i * 0.1, f, {gain: gain * (1 - i * 0.08), attack: 0.01, release: 0.9, tri: 0.16, pan: -0.25 + i * 0.25});
  });
  const s = t + 0.3;
  [NOTE.F6 * 2, NOTE.A6 * 2 * 1.003, NOTE.C7 * 2 * 0.997].forEach((f, i) => {
    voice(ctx, out, s + i * 0.045, f, {gain: gain * 0.07, attack: 0.012, release: 1.1, tri: 0, cutoff: 9000, pan: 0.3 - i * 0.3});
  });
}

/** Warm pad bed: detuned sines, slow swell in and out. */
export function pad(ctx, out, t, dur, freqs, {gain = 0.06, cutoff = 1100} = {}) {
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = cutoff;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gain, t + Math.min(1.2, dur * 0.3));
  amp.gain.setValueAtTime(gain, t + dur - Math.min(1.2, dur * 0.3));
  amp.gain.linearRampToValueAtTime(0, t + dur);
  lp.connect(amp).connect(out);
  freqs.forEach((f, i) => {
    for (const det of [-4, 4]) {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      o.detune.value = det + i;
      const g = ctx.createGain();
      g.gain.value = 1 / (freqs.length * 2);
      o.connect(g).connect(lp);
      o.start(t);
      o.stop(t + dur + 0.05);
    }
  });
}
