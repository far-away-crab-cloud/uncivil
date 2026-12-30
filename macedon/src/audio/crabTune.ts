// The bronze crab's boss music ("Get crabby"): ancient techno. A kick on every beat, a buzzing bass, and a riff for two reed pipes over
// a drone, in a scale with the narrow step at the bottom that sounds old and eastern to us. Then the tune of the menus, the Song of
// Seikilos, comes back at twice the speed: the oldest complete tune there is, as nobody has danced to it before.
// Its bars of six are laid over bars of four as 3+3+2, the oldest trick in dance music. It loops without a gap while the crab lives.
// All of it but Seikilos's melody was written for this game.

import type { Cue, Performance } from '@core/audio/arrange';
import type { Band } from '@core/audio/band';
import type { TuneDef } from '@core/audio/tune';

const BPM = 138;
const STEP = 60 / BPM / 4; // a sixteenth note
const BAR = 16;

export const CRAB_TUNE: TuneDef = {
  id: 'bronze-crab',
  title: 'Boss Battle: Heavy Metal (Bronze)',
  note: 'Original composition, with the Song of Seikilos in the middle. Its composer cannot be reached for comment.',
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

/** The pipes' riff, eight bars: A, B flat, C sharp, D, E, F, G. */
const RIFF = line(`
  A4:3 A4:3 Bb4:2 C#5:3 Bb4:3 A4:2
  E5:3 D5:3 C#5:2 Bb4:2 C#5:2 A4:4
  A4:3 A4:3 Bb4:2 C#5:3 D5:3 E5:2
  F5:3 E5:3 D5:2 C#5:2 Bb4:2 A4:4
  E5:3 E5:3 F5:2 G5:3 F5:3 E5:2
  D5:3 E5:3 F5:2 E5:2 D5:2 C#5:4
  C#5:1 D5:1 C#5:1 Bb4:1 A4:4 C#5:1 D5:1 C#5:1 Bb4:1 A4:4
  G4:2 A4:2 Bb4:2 C#5:2 D5:2 C#5:2 Bb4:2 A4:2
`);
/** The Song of Seikilos: a bar of six eighths in every bar of sixteen, each eighth as 3, 3, 2, 3, 3, 2. */
const SEIKILOS = line(`
  A4:3 E5:5 E5:8
  C#5:3 D5:3 E5:2 D5:8
  C#5:6 D5:2 E5:3 D5:3 C#5:2
  B4:3 A4:3 B4:2 G4:8
  A4:3 C#5:3 E5:2 D5:6 C#5:2
  D5:3 C#5:3 A4:2 B4:3 G4:5
  A4:3 C#5:3 B4:2 D5:3 E5:3 C#5:2
  A4:3 A4:3 A4:2 F#4:3 E4:5
`);
const RIFF_ROOTS = ['A1', 'A1', 'A1', 'Bb1', 'A1', 'D2', 'A1', 'G1'].map(midi);
/** The chords under Seikilos: root, and what the lyre runs over. */
const SONG: [number, number[]][] = (
  [
    ['A1', ['A4', 'C#5', 'E5']], ['D2', ['A4', 'D5', 'F#5']], ['A1', ['A4', 'C#5', 'E5']], ['G1', ['G4', 'B4', 'D5']],
    ['A1', ['A4', 'C#5', 'E5']], ['G1', ['G4', 'B4', 'D5']], ['D2', ['A4', 'D5', 'F#5']], ['E2', ['G#4', 'B4', 'E5']],
  ] as [string, string[]][]
).map(([r, t]) => [midi(r), t.map(midi)]);

/** The whole loop: 36 bars, a little over a minute. */
export function crabPerformance(): Performance {
  const cues: Cue[] = [];
  const cue = (bar: number, step: number, play: (b: Band, t: number) => void) => cues.push({ at: (bar * BAR + step) * STEP, play });

  /** Two reed pipes: one with the tune, the other a fifth or an octave below it. */
  const pipes = (from: number, notes: [number | null, number][], vol: number, up = 0, below = 7) => {
    let s = 0;
    for (const [n, d] of notes) {
      if (n !== null) {
        const len = d * STEP * 0.88;
        cue(from, s, (b, t) => b.chip(n + up, t, len, vol, 0.125));
        cue(from, s, (b, t) => b.chip(n + up - below, t, len, vol * 0.45, 0.25));
      }
      s += d;
    }
  };
  /** `open` is how far the bass buzzes, 0-1. */
  const bass = (bar: number, root: number, open: number) => {
    // on the off-beats between the kicks, with a hop up the octave
    const at = [2, 3, 6, 7, 10, 11, 14, 15];
    for (const i of at) cue(bar, i, (b, t) => b.buzz(root + (i % 8 === 7 ? 24 : 12), t, STEP * 0.95, 0.22, open));
    // and a deep one under it, that makes way for every kick
    for (const i of [1, 5, 9, 13]) cue(bar, i, (b, t) => b.chip(root + 12, t, STEP * 2.9, 0.34, 'triangle'));
  };
  const beat = (bar: number, how: { kick?: boolean; hats?: boolean; clap?: boolean }) => {
    for (let i = 0; i < BAR; i++) {
      if (how.kick && i % 4 === 0) cue(bar, i, (b, t) => b.chipDrum('kick', t, 0.62));
      if (how.clap && i % 8 === 4) cue(bar, i, (b, t) => b.chipDrum('snare', t, 0.15));
      if (how.hats) cue(bar, i, (b, t) => b.chipDrum('hat', t, i % 4 === 2 ? 0.11 : 0.035));
    }
    // a frame drum's pattern under it, 3+3+2
    for (const i of [0, 3, 6, 11, 14]) cue(bar, i, (b, t) => b.chip(i ? 45 : 38, t, 0.06, 0.13, 'triangle'));
  };
  const fill = (bar: number) => {
    for (let i = 8; i < BAR; i++) cue(bar, i, (b, t) => b.chipDrum('snare', t, 0.03 + 0.015 * (i - 8)));
  };
  /** The lyre, running over a chord. */
  const lyre = (bar: number, tones: number[], vol: number) => {
    for (let i = 0; i < BAR; i++) cue(bar, i, (b, t) => b.chip(tones[(i * 2) % 3] + (i % 8 > 4 ? 12 : 0), t, STEP * 0.55, vol, 0.5));
  };

  // 1: the drum, the bass and the drone, opening up; 2: the pipes come in with the riff
  RIFF_ROOTS.forEach((root, i) => {
    if (i < 4) {
      beat(i, { kick: true, hats: i > 1 });
      bass(i, root, 0.1 + 0.1 * i);
    }
    beat(4 + i, { kick: true, hats: true, clap: true });
    bass(4 + i, root, 0.4 + 0.04 * i);
    if (i % 4 === 0) cue(4 + i, 0, (b, t) => b.chip(57, t, 4 * BAR * STEP * 0.98, 0.025, 0.125));
  });
  pipes(4, RIFF, 0.12);
  fill(3);
  fill(11);
  // 3: Seikilos; 4: a breath, with the kick gone and the lyre alone; 5: Seikilos again, an octave up, with everybody
  SONG.forEach(([root, tones], i) => {
    beat(12 + i, { kick: true, hats: true, clap: true });
    bass(12 + i, root, 0.5);
    lyre(12 + i, tones, 0.035);
    beat(24 + i, { kick: true, hats: true, clap: true });
    bass(24 + i, root, 0.85);
    lyre(24 + i, tones, 0.05);
  });
  pipes(12, SEIKILOS, 0.12, 0, 12);
  for (let i = 0; i < 4; i++) {
    lyre(20 + i, SONG[i][1], 0.06);
    beat(20 + i, { hats: i > 1 });
    if (i > 1) for (let k = 0; k < BAR; k += i === 3 ? 2 : 4) cue(20 + i, k, (b, t) => b.chipDrum('kick', t, 0.35 + 0.02 * k));
  }
  fill(23);
  pipes(24, SEIKILOS, 0.11, 12, 12);
  // 6: the riff's last four bars take it home to the beginning
  let s = 0;
  const home = RIFF.filter(([, d]) => (s += d) > 4 * BAR);
  pipes(32, home, 0.12);
  RIFF_ROOTS.slice(4).forEach((root, i) => {
    beat(32 + i, { kick: true, hats: true, clap: true });
    bass(32 + i, root, 0.9 - 0.2 * i);
  });
  fill(35);

  cues.sort((a, b) => a.at - b.at);
  return { def: CRAB_TUNE, cues, length: 36 * BAR * STEP, opensAt: 0 };
}
