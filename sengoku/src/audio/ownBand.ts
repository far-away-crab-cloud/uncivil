// The band of the Warring States: a koto, a bamboo flute and drums. The koto is the lyre of the ancient band and the flute is the engine's, which come
// close enough: a plucked string left to ring, and a wooden pipe. They play as such players do together, with no chords under them: all of them have
// the one tune, each in their own way, over a low open string.
//
// A short tune is played as it is written, and then once more. One that is long enough as it is has its second half in place of that.
// `band` says how: 'koto-quiet' without drums, 'koto' with a few soft strokes under the second time, 'koto-march' with the flute and the drums from the beginning.

import { parseAbc } from '@core/audio/abc';
import type { ParlorCue } from '@core/audio/parlor';
import type { Players } from '@core/audio/players';
import type { TuneDef } from '@core/audio/tune';

export function ownBand(def: TuneDef): { cues: ParlorCue[]; length: number } {
  const m = parseAbc(def.abc);
  const spb = 60 / def.bpm;
  const bar = (m.meter.num * 4) / m.meter.den;
  const march = def.band === 'koto-march';
  const quiet = def.band === 'koto-quiet';
  const lead = march ? 4 * bar : 2 * bar;
  // a minute is enough for once
  const once = m.length * spb > 60;
  const half = once ? m.length / 2 : m.length;
  const end = lead + 2 * half;
  const slowFrom = end - 2 * bar;
  const when = (beat: number) => (beat + (0.25 * Math.max(0, beat - slowFrom) ** 2) / (2 * bar)) * spb;
  const cues: ParlorCue[] = [];
  const cue = (beat: number, play: (p: Players, at: number) => void) => cues.push({ at: when(beat), play });
  const loose = () => (Math.random() - 0.5) * 0.014;
  const notes = m.notes.flatMap((n) => (n.midi === null ? [] : [{ ...n, midi: n.midi }]));
  // the open string is the note that the tune comes home to, and the one a fifth over it
  const home = 36 + (notes[notes.length - 1].midi % 12);
  const pluck = (beat: number, midi: number, d: number, vol: number, pan = -0.15) => cue(beat, (p, t) => p.pluck(midi, t + loose(), d, vol, pan, 'lyre'));

  // before the tune: a run up the strings that gets faster, or the drums alone
  const scale = [...new Set(notes.map((n) => n.midi))].sort((a, b) => a - b).slice(0, 7);
  if (!march) scale.forEach((midi, i) => pluck(bar + bar * (1 - (1 - i / scale.length) ** 1.6) * 0.9, midi, spb * 1.5, 0.2 + 0.03 * i));
  if (!march) pluck(0, home + 12, spb * bar, 0.45);

  for (const again of [false, true]) {
    const from = lead + (again && !once ? m.length : 0);
    notes.forEach((n, i) => {
      if (once && n.t >= half - 1e-6 !== again) return;
      const at = from + n.t;
      const d = when(at + n.d) - when(at);
      const vol = (n.t % bar < 0.01 ? 1.08 : 1) * (0.9 + 0.1 * Math.sin((Math.PI * (n.t % (4 * bar))) / (4 * bar)));
      const flute = march || again;
      pluck(at, n.midi, Math.max(d, spb * 1.5), (flute ? 0.34 : 0.6) * vol);
      // a long note is plucked again an octave lower, and in the second time around it is what the next two strings are run down from
      if (n.d >= 2) pluck(at + n.d / 2, n.midi - 12, spb * 1.5, 0.22 * vol);
      if (again && !march && n.d >= 2) {
        const next = scale.filter((x) => x < n.midi).slice(-2).reverse();
        next.forEach((x, k) => pluck(at + n.d - 0.5 + k * 0.25, x, spb, 0.16));
      }
      if (!flute) return;
      const high = n.midi < 67 ? 12 : 0;
      // into a long note from the one just under it, as breath does
      const slide = n.d >= 2 && i > 0 && notes[i - 1].midi !== n.midi ? Math.min(0.09, d / 5) : 0;
      if (slide) cue(at, (p, t) => p.hold('flute', n.midi + high - 1, t, slide + 0.03, 0.2 * vol, 0.2));
      cue(at, (p, t) => p.hold('flute', n.midi + high, t + slide, d * 0.95 - slide, (march ? 0.4 : 0.36) * vol, 0.2));
    });
    for (let t = 0; t < half - 1e-6; t += bar) pluck(lead + (again ? half : 0) + t, home + (Math.round(t / bar) % 4 === 2 ? 7 : 0) + 12, spb * bar, march ? 0.24 : 0.3, 0.3);
  }

  const drum = (beat: number, hard: number) => cue(beat, (p, t) => p.strike('dum', t + loose(), hard, 0));
  const wood = (beat: number, hard: number) => cue(beat, (p, t) => p.strike('tak', t + loose(), hard, 0.25));
  if (march) {
    // strokes that get closer until the tune comes in, and then the great drum on the beat with the small ones between
    [0, 1, 1.75, 2.35, 2.8, 3.15, 3.4, 3.6, 3.75, 3.87].forEach((b, i) => drum((b / 4) * lead, 0.22 + 0.015 * i));
    for (let b = lead; b < end - bar - 1e-6; b += bar) {
      const late = b >= lead + half;
      drum(b, 0.36);
      drum(b + bar * 0.75, 0.2);
      wood(b + bar / 2, 0.1);
      if (late) drum(b + bar * 0.375, 0.16);
      if (Math.round((b - lead) / bar) % 4 === 3) [0.5, 0.625, 0.875].forEach((x) => drum(b + bar * x, 0.18));
    }
    drum(end - bar, 0.42);
  } else if (!quiet) {
    for (let b = lead + half; b < end - bar - 1e-6; b += bar) {
      drum(b, 0.18);
      wood(b + bar / 2, 0.06);
    }
  }
  cues.sort((a, b) => a.at - b.at);
  return { cues, length: when(end) };
}
