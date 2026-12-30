// The Emperor crab's boss music ("Get crabby"): Malbrough at a gallop on two square waves, then Frère Jacques in the minor as a round, with
// the claws coming in one after the other, and Malbrough again, higher. The tunes are old (tunes.ts); what is done to them was done for this
// game. It loops without a gap while the crab lives.

import type { Cue, Performance } from '@core/audio/arrange';
import type { Band } from '@core/audio/band';
import type { TuneDef } from '@core/audio/tune';

const BPM = 152;
const STEP = 60 / BPM / 4; // a sixteenth note
const BAR = 16;

export const CRAB_TUNE: TuneDef = {
  id: 'emperor-crab',
  title: 'Boss Battle: Shell Shako',
  note: 'Malbrough and Frère Jacques, as neither was ever meant to be heard. The Empire has disowned it.',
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

/** Eight bars of Malbrough in E minor, each of its bars of six as 3+3+2, 3+3+2. */
const MALBROUGH = line(`
  G5:3 G5:3 G5:2 G5:3 F#5:3 G5:2
  A5:8 G5:6 G5:2
  F#5:3 F#5:3 F#5:2 F#5:3 E5:3 F#5:2
  G5:8 E5:6 F#5:2
  G5:3 G5:3 G5:2 G5:3 F#5:3 G5:2
  A5:8 C6:6 C6:2
  B5:6 B5:2 A5:6 F#5:2
  E5:12 r:4
`);
/** Two bars at a time, so that the second claw can come in two bars after the first. */
const JACQUES = line(`
  E4:4 F#4:4 G4:4 E4:4
  E4:4 F#4:4 G4:4 E4:4
  G4:4 A4:4 B4:8
  G4:4 A4:4 B4:8
  B4:2 C5:2 B4:2 A4:2 G4:4 E4:4
  B4:2 C5:2 B4:2 A4:2 G4:4 E4:4
  E4:4 B3:4 E4:8
  E4:4 B3:4 E4:8
`);
const ROOTS = ['E2', 'A1', 'B1', 'E2', 'E2', 'A1', 'B1', 'E2'].map(midi);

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
    for (const i of [0, 3, 6, 8, 11, 14]) cue(bar, i, (b, t) => b.buzz(root + (i === 6 || i === 14 ? 24 : 12), t, STEP * 1.8, 0.2, open));
  };
  /** The drum of the Guard: a beat, and a roll into every fourth bar. */
  const drum = (bar: number, full: boolean) => {
    for (let i = 0; i < BAR; i += 4) cue(bar, i, (b, t) => b.chipDrum(full || i % 8 === 0 ? 'kick' : 'hat', t, 0.5));
    for (const i of [4, 7, 10, 12]) cue(bar, i, (b, t) => b.chipDrum('snare', t, i % 4 === 0 ? 0.15 : 0.07));
    if (bar % 4 === 3) for (let i = 8; i < BAR; i++) cue(bar, i, (b, t) => b.chipDrum('snare', t, 0.03 + 0.015 * (i - 8)));
  };

  for (let bar = 0; bar < 32; bar++) {
    drum(bar, bar < 8 || bar >= 20);
    bass(bar, bar >= 8 && bar < 20 ? midi('E2') : ROOTS[bar % 8], 0.25 + (0.6 * (bar % 16)) / 16);
  }
  lead(0, MALBROUGH, 0.11);
  // the round: three claws, two bars apart
  lead(8, JACQUES, 0.11, 12, 0.5);
  lead(10, JACQUES, 0.09, 0, 0.25);
  lead(12, JACQUES, 0.09, 24, 0.125);
  lead(20, MALBROUGH.slice(-9), 0.09, -12);
  lead(24, MALBROUGH, 0.1, 0);
  lead(24, MALBROUGH, 0.05, 12, 0.125);

  cues.sort((a, b) => a.at - b.at);
  return { def: CRAB_TUNE, cues, length: 32 * BAR * STEP, opensAt: 0 };
}
