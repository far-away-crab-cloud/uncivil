// The Lionclaw crab's boss music ("Get crabby"): London for Sale (tunes.ts) in the minor on two square waves, then a round in the scale of The
// Yellow Banners, with the claws coming in one after the other, and the first again, higher. Written for this game. It loops without a gap while
// the crab lives.

import type { Cue, Performance } from '@core/audio/arrange';
import type { Band } from '@core/audio/band';
import type { TuneDef } from '@core/audio/tune';

const BPM = 152;
const STEP = 60 / BPM / 4; // a sixteenth note
const BAR = 16;

export const CRAB_TUNE: TuneDef = {
  id: 'lionclaw-crab',
  title: 'Boss Battle: Richard the Lionclaw',
  note: 'London for Sale, as it sounds from inside a helmet. London has been withdrawn from sale.',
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

/** Eight bars of London for Sale, as a crab hears it: in E minor, and in a hurry. */
const MARCH = line(`
  E5:4 E5:2 F#5:2 G5:4 F#5:2 E5:2
  F#5:4 F#5:2 G5:2 F#5:4 B4:4
  E5:4 E5:2 F#5:2 G5:4 A5:2 B5:2
  C6:4 B5:2 G5:2 F#5:4 E5:4
  B5:4 B5:2 G5:2 A5:4 A5:2 F#5:2
  G5:4 G5:2 E5:2 F#5:4 B4:4
  E5:4 E5:2 F#5:2 G5:4 A5:2 B5:2
  C6:4 B5:2 F#5:2 E5:4 r:4
`);
/** Two bars at a time, in the scale of The Yellow Banners, so that the second claw can come in two bars after the first. */
const ROUND = line(`
  E4:4 F4:2 G#4:2 A4:4 G#4:4
  F4:2 G#4:2 F4:4 E4:8
  B4:4 C5:2 B4:2 A4:4 G#4:4
  A4:2 G#4:2 F4:4 G#4:8
  E5:2 E5:2 D5:2 C5:2 B4:4 A4:4
  G#4:2 A4:2 B4:4 A4:2 G#4:2 F4:4
  E4:4 B3:4 E4:8
  F4:4 G#4:4 E4:8
`);
const ROOTS = ['E2', 'B1', 'E2', 'C2', 'A1', 'B1', 'E2', 'B1'].map(midi);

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
  /** The kettledrums: a beat, and a roll into every fourth bar. */
  const drum = (bar: number, full: boolean) => {
    for (let i = 0; i < BAR; i += 4) cue(bar, i, (b, t) => b.chipDrum(full || i % 8 === 0 ? 'kick' : 'hat', t, 0.5));
    for (const i of [4, 7, 10, 12]) cue(bar, i, (b, t) => b.chipDrum('snare', t, i % 4 === 0 ? 0.15 : 0.07));
    if (bar % 4 === 3) for (let i = 8; i < BAR; i++) cue(bar, i, (b, t) => b.chipDrum('snare', t, 0.03 + 0.015 * (i - 8)));
  };

  for (let bar = 0; bar < 32; bar++) {
    drum(bar, bar < 8 || bar >= 20);
    bass(bar, bar >= 8 && bar < 20 ? midi('E2') : ROOTS[bar % 8], 0.25 + (0.6 * (bar % 16)) / 16);
  }
  lead(0, MARCH, 0.11);
  // the round: three claws, two bars apart
  lead(8, ROUND, 0.11, 12, 0.5);
  lead(10, ROUND, 0.09, 0, 0.25);
  lead(12, ROUND, 0.09, 24, 0.125);
  lead(20, MARCH.slice(-9), 0.09, -12);
  lead(24, MARCH, 0.1, 0);
  lead(24, MARCH, 0.05, 12, 0.125);

  cues.sort((a, b) => a.at - b.at);
  return { def: CRAB_TUNE, cues, length: 32 * BAR * STEP, opensAt: 0 };
}
