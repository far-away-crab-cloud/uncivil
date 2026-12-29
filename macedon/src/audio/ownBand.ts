// The ancient band: a lyre, a flute, reed pipes, pan pipes, low horns and a frame drum. The instruments are of the time and the
// music is not: chords, and parts that move against each other, are much younger, and are here because they are good to listen to.
//
// A tune is written out whole, in parts of eight bars, and every part adds players: the lyre alone, then the flute, then the pipes
// under it, and at last all of them.

import { parseAbc } from '@core/audio/abc';
import { harmonize } from '@core/audio/arrange';
import type { ParlorCue } from '@core/audio/parlor';
import type { Players } from '@core/audio/players';
import type { TuneDef } from '@core/audio/tune';

const pc = (m: number) => ((m % 12) + 12) % 12;

export function ownBand(def: TuneDef): { cues: ParlorCue[]; length: number } {
  const m = parseAbc(def.abc);
  const spb = 60 / def.bpm;
  const bar = (m.meter.num * 4) / m.meter.den;
  const three = m.meter.den === 8 || m.meter.num === 3;
  const march = def.band === 'march';
  const quiet = def.band === 'quiet';
  const lead = 2 * bar; // the lyre, or the drum, sets the pace
  const end = lead + m.length;
  const slowFrom = end - 2 * bar;
  const when = (beat: number) => (beat + (0.22 * Math.max(0, beat - slowFrom) ** 2) / (2 * bar)) * spb;
  const cues: ParlorCue[] = [];
  const cue = (beat: number, play: (p: Players, at: number) => void) => cues.push({ at: when(beat), play });
  const loose = () => (Math.random() - 0.5) * 0.016;
  const parts = Math.max(2, Math.round(m.length / bar / 8));
  /** 0 at the first part, 1 at the last. */
  const full = (t: number) => Math.min(parts - 1, Math.floor((t / m.length) * parts + 1e-6)) / (parts - 1);
  const chords = harmonize(m);
  const chordAt = (t: number) => chords.find((c) => t >= c.t - 1e-6 && t < c.t + c.d - 1e-6) ?? chords[chords.length - 1];

  for (const n of m.notes) {
    if (n.midi === null) continue;
    const midi = n.midi;
    const f = full(n.t);
    const at = lead + n.t;
    const d = when(at + n.d) - when(at);
    const vol = (n.t % bar < 0.01 ? 1.08 : 1) * (0.88 + 0.12 * Math.sin((Math.PI * (n.t % (4 * bar))) / (4 * bar)));
    // the lyre has the tune first, and goes on with it under the others
    cue(at, (p, t) => p.pluck(midi, t + loose(), Math.max(d, spb * 1.2), (f === 0 && !march ? 0.62 : 0.3) * vol, -0.15, 'lyre'));
    if (march || f > 0 || (quiet && n.t >= 4 * bar)) cue(at, (p, t) => p.hold('flute', midi + (midi < 65 ? 12 : 0), t + loose(), d * 0.96, (f === 0 ? 0.34 : 0.4) * vol, 0.15));
    if (f < 0.5) continue;
    // a second part under the tune, on the notes of the chord
    const under = [...Array(7)].map((_, i) => midi - 3 - i).find((x) => chordAt(n.t).tones.includes(pc(x)));
    if (under !== undefined && n.d >= 0.5) cue(at, (p, t) => p.hold(quiet && under >= 64 ? 'panpipes' : 'aulos', under, t + loose(), d * 0.94, (quiet ? 0.13 : 0.15) * vol, 0.35));
    if (f === 1 && !quiet) cue(at, (p, t) => p.hold('panpipes', midi + (midi < 70 ? 12 : 0), t + loose(), d * 0.94, 0.14 * vol, -0.35));
  }

  const backing = (at: number, d: number, tones: number[], f: number) => {
    const root = 40 + pc(tones[0] - 40);
    const notes: number[] = [];
    for (let x = root + 5; notes.length < 4; x++) if (tones.includes(pc(x))) notes.push(x);
    const pick = three ? [root, notes[1], notes[2], notes[3], notes[2], notes[1]] : [root, notes[1], notes[2], notes[1]];
    for (let i = 0; i * 0.5 < d - 1e-6; i++) {
      const x = pick[i % pick.length];
      if (at + i * 0.5 > end - 1.5) break;
      cue(at + i * 0.5, (p, t) => p.pluck(x, t + loose(), spb * (i ? 1.5 : 2.5), (i ? 0.2 : 0.36) * (0.92 + Math.random() * 0.16), 0.3, 'lyre'));
    }
    // a long low note under the later parts
    if (f >= 0.5) cue(at, (p, t) => p.hold('horn', root > 47 ? root - 12 : root, t, (when(at + d) - when(at)) * 0.95, march ? 0.2 : 0.13, 0));
  };
  for (let b = 0; b < 2; b++) backing(b * bar, bar, chords[0].tones, 0);
  for (const c of chords) backing(lead + c.t, c.d, c.tones, full(c.t));

  // the drum: gentle, and none at all in the quiet tunes
  if (!quiet) {
    const steps = Math.round(bar * 2);
    const deep = three ? [0] : [0, 3, 4];
    const sharp = three ? [Math.round(steps / 2)] : [2, 6];
    for (let s = 0; s / 2 < end - bar - 1e-6; s++) {
      const beat = s / 2;
      const f = beat < lead ? 0 : full(beat - lead);
      if (!march && f === 0) continue;
      const k = s % steps;
      const loud = (march ? 0.34 : 0.2) * (0.8 + 0.2 * f);
      if (deep.includes(k)) cue(beat, (p, t) => p.strike('dum', t + loose(), loud * (k ? 0.65 : 1), 0));
      else if (sharp.includes(k) && f > 0) cue(beat, (p, t) => p.strike('tak', t + loose(), loud * 0.28, 0.25));
    }
  }
  cues.sort((a, b) => a.at - b.at);
  return { cues, length: when(end) };
}
