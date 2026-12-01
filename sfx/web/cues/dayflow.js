// DayFlow demo sound, Web Audio. Every time comes from timelines/dayflow.json.
//   npm run webaudio -- sfx/web/cues/dayflow.js
import {NOTE, addPop, dayComplete, pad, swish, tap, tickChime, voice} from '../sounds.js';

export const TIMELINE = 'timelines/dayflow.json';
export const OUT = 'public/dayflow.wav';
export const VOLUME = 0.3;

const TYPED = 'Cooking / Meal Prep';
const TICKS = [[NOTE.F5, NOTE.A5], [NOTE.G5, NOTE.C6], [NOTE.A5, NOTE.D6]];

export function score(ctx, out, tl) {
  const {s1, s2, s3, s4, s5} = tl;
  const hero = s3.ticks[s3.ticks.length - 1];

  // F major bed, opening to Fadd9 once the day is complete
  pad(ctx, out, 0, hero + 0.3, [NOTE.F5 / 4, NOTE.C5 / 2, NOTE.A5 / 2, NOTE.C5], {gain: 0.07});
  pad(ctx, out, hero - 0.2, tl.duration - hero + 0.2, [NOTE.F5 / 4, NOTE.C5 / 2, NOTE.G5 / 2, NOTE.A5 / 2], {gain: 0.08});

  // intro mark
  voice(ctx, out, s1.logo + 0.02, NOTE.F5 / 2, {to: NOTE.C5, glideTime: 0.12, gain: 0.32, attack: 0.02, release: 0.5});
  swish(ctx, out, s1.exit, 0.55, {from: 1600, to: 600, gain: 0.07});

  // plan
  swish(ctx, out, s2.header - 0.05, 0.6, {from: 400, to: 1400, gain: 0.08});
  s2.cards.forEach((c, i) => addPop(ctx, out, c + 0.08, {pitch: 1 + i * 0.12, gain: 0.32, pan: -0.15 + i * 0.3}));
  for (let k = 0; k < TYPED.length; k++) {
    const at = s2.typeStart + ((s2.typeEnd - s2.typeStart) * k) / TYPED.length;
    tap(ctx, out, at, {gain: 0.035 + (k % 3) * 0.006, pan: ((k * 7) % 5) / 10 - 0.2, seed: k});
  }
  addPop(ctx, out, s2.add, {pitch: 1.25, gain: 0.5});
  swish(ctx, out, s2.add + 0.03, 0.55, {from: 700, to: 2000, gain: 0.07, pan: 0.1});
  voice(ctx, out, s2.add + 0.55, NOTE.C5, {gain: 0.18, attack: 0.012, release: 0.25, tri: 0.1});

  // tick it off
  s3.ticks.forEach((t, i) => tickChime(ctx, out, t, {notes: TICKS[i], gain: 0.4, pan: -0.15 + i * 0.15}));
  dayComplete(ctx, out, hero + 0.22);

  // keep
  swish(ctx, out, s4.sheet - 0.05, 0.75, {from: 350, to: 1500, gain: 0.09});
  s4.stats.forEach((t, i) => voice(ctx, out, t, [NOTE.C6, NOTE.D6, NOTE.F6][i], {gain: 0.13, attack: 0.01, release: 0.3, tri: 0.1, pan: -0.35 + i * 0.35}));
  voice(ctx, out, s4.chart + 0.12, NOTE.A5, {to: NOTE.C6, glideTime: 0.25, gain: 0.12, attack: 0.03, release: 0.45, pan: 0.4});
  swish(ctx, out, s4.today, 0.45, {from: 500, to: 1300, gain: 0.045});
  swish(ctx, out, s4.yesterday, 0.45, {from: 500, to: 1300, gain: 0.04});

  // end card
  swish(ctx, out, s5.exit, 0.6, {from: 1500, to: 450, gain: 0.08});
  voice(ctx, out, s5.logo + 0.02, NOTE.F5 / 2, {to: NOTE.C5, glideTime: 0.12, gain: 0.3, attack: 0.02, release: 0.6});
  [NOTE.C5, NOTE.F5, NOTE.A5].forEach((f, i) =>
    voice(ctx, out, s5.url + i * 0.06, f, {gain: 0.2, attack: 0.03, release: 1.2, tri: 0.12, pan: -0.2 + i * 0.2}));
}
