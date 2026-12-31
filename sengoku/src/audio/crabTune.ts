// The boss music of the crab of the Warring States ("Get crabby"): The Fool of Owari (tunes.ts) on two square waves, then a round in the scale of the
// koto, with the claws coming in one after the other, and the first again, higher. The great drums roll all the way through. Written for this game. It
// loops without a gap while the crab lives.

import type { Cue, Performance } from '@core/audio/arrange';
import type { Band } from '@core/audio/band';
import type { TuneDef } from '@core/audio/tune';

const BPM = 156;
const STEP = 60 / BPM / 4; // a sixteenth note
const BAR = 16;

export const CRAB_TUNE: TuneDef = {
  id: 'heike-crab',
  title: 'Boss Battle: Oda Nobunipper',
  note: 'The Fool of Owari, as it sounds from under a tidal flat. A man has fifty years. A crab has as many as it LIKES.',
  bpm: BPM,
  style: 'own',
  abc: '',
};

/** Note names to MIDI numbers: "E5", "F#4", "Bb4". */
function midi(name: string): number {
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(name);
  if (!m) throw new Error(`bad note ${name}`);
  const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1] as 'C'];
  return 12 * (Number(m[3]) + 1) + base + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
}

/** A line of notes, each "name:sixteenths", with "r" for a rest. */
const line = (text: string): [number | null, number][] =>
  text.trim().split(/\s+/).map((t) => {
    const [n, d] = t.split(':');
    return [n === 'r' ? null : midi(n), Number(d)];
  });

/** Eight bars of The Fool of Owari, as a crab hears it. */
const MARCH = line(`
  D5:2 D5:2 F5:2 G5:2 A5:4 A5:4
  C6:2 A5:2 G5:2 F5:2 G5:4 G5:4
  A5:2 A5:2 C6:2 D6:2 C6:4 A5:4
  G5:2 F5:2 G5:2 F5:2 D5:8
  D6:2 D6:2 C6:2 A5:2 C6:4 C6:4
  A5:2 A5:2 G5:2 F5:2 G5:4 G5:4
  A5:2 A5:2 C6:2 D6:2 C6:4 A5:4
  G5:2 F5:2 G5:2 F5:2 D5:4 r:4
`);
/** Two bars at a time, in the scale of the koto, so that the second claw can come in two bars after the first. */
const ROUND = line(`
  D4:4 Eb4:2 D4:2 G4:4 A4:4
  Bb4:2 A4:2 G4:4 Eb4:4 D4:4
  A4:4 Bb4:2 A4:2 D5:4 Bb4:4
  A4:2 G4:2 A4:4 G4:8
  D5:2 D5:2 Eb5:2 D5:2 Bb4:4 A4:4
  G4:2 A4:2 Bb4:4 A4:2 G4:2 Eb4:4
  D4:4 A3:4 D4:8
  Eb4:4 G4:4 D4:8
`);
const ROOTS = ['D2', 'G1', 'A1', 'D2', 'F2', 'G1', 'A1', 'D2'].map(midi);

/** The whole loop: 32 bars, some fifty seconds. */
export function crabPerformance(): Performance {
  const cues: Cue[] = [];
  const cue = (bar: number, step: number, play: (b: Band, t: number) => void) => cues.push({ at: (bar * BAR + step) * STEP, play });

  const lead = (from: number, notes: [number | null, number][], vol: number, up = 0, duty: 0.125 | 0.25 | 0.5 = 0.25) => {
    let s = 0;
    for (const [n, d] of notes) {
      if (n !== null && from * BAR + s < 32 * BAR) cue(from, s, (b, t) => b.chip(n + up, t, d * STEP * 0.86, vol, duty));
      s += d;
    }
  };
  const bass = (bar: number, root: number, open: number) => {
    for (const i of [0, 3, 6, 10, 12]) cue(bar, i, (b, t) => b.buzz(root + (i === 6 ? 24 : 12), t, STEP * 1.8, 0.2, open));
  };
  /** The great drums: slow strokes that get faster over four bars, as at a festival. */
  const drum = (bar: number, full: boolean) => {
    const strokes = [[0, 8], [0, 6, 8], [0, 4, 8, 12], [0, 3, 6, 8, 10, 12, 13, 14, 15]][bar % 4];
    for (const i of strokes) cue(bar, i, (b, t) => b.chipDrum('kick', t, 0.5));
    if (full) for (const i of [4, 12]) cue(bar, i, (b, t) => b.chipDrum('snare', t, 0.14));
    for (let i = 2; i < BAR; i += 4) cue(bar, i, (b, t) => b.chipDrum('hat', t, 0.25));
  };

  for (let bar = 0; bar < 32; bar++) {
    drum(bar, bar < 8 || bar >= 20);
    bass(bar, bar >= 8 && bar < 20 ? midi('D2') : ROOTS[bar % 8], 0.25 + (0.6 * (bar % 16)) / 16);
  }
  lead(0, MARCH, 0.11);
  // the round: three claws, two bars apart
  lead(8, ROUND, 0.11, 12, 0.5);
  lead(10, ROUND, 0.09, 0, 0.25);
  lead(12, ROUND, 0.09, 24, 0.125);
  lead(20, ROUND.slice(0, 10), 0.09, 0);
  lead(24, MARCH, 0.1, 0);
  lead(24, MARCH, 0.05, 12, 0.125);

  cues.sort((a, b) => a.at - b.at);
  return { def: CRAB_TUNE, cues, length: 32 * BAR * STEP, opensAt: 0 };
}
