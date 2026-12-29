// The bronze crab: it speaks of its own world, and its boss music goes round without a stumble.
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { Band } from '@core/audio/band';
import { CRAB_TUNE, crabPerformance } from '../src/audio/crabTune';
import * as crab from '../src/ui/crab';

/** Everything it can say, and everything that can be said of it. */
const words = (): string[] => {
  const all = Object.values(crab).flatMap((v): unknown[] => (Array.isArray(v) ? v.flat() : []));
  const papers = Array.from({ length: 300 }, (_, i) => [crab.crabHeadline(i % 2 ? ['Darius', 'Alexander'] : ['Darius']), crab.crabStory(7, 'the Persian army', i % 3 === 0), crab.crabWitnesses(['Darius', 'Alexander', 'Hannibal']), crab.crabClaimHeadline('Cannae'), crab.crabClaimStory('Cannae')]).flat();
  return [...new Set([...all, ...papers].filter((v): v is string => typeof v === 'string'))];
};

it('says nothing of guns, generals or the American states', () => {
  const later = /\b(muskets?|cannons?|guns?|gunpowder|gunboat|bayonets?|rifles?|regiments?|brigades?|general|gen\.|major|colonel|lieutenant|union|confedera\w*|blue and gray|richmond|virginia|congress|harvard|bugles?|hardtack)\b/i;
  expect(words().filter((w) => later.test(w))).toEqual([]);
  expect(words().length).toBeGreaterThan(200);
});

it('says nothing twice in one list', () => {
  for (const [name, list] of Object.entries(crab)) if (Array.isArray(list)) expect(new Set(list.map((l) => JSON.stringify(l))).size, name).toBe(list.length);
});

it('has a decks line short enough for the scroll, which does not shrink them', () => {
  for (const d of [...crab.CRAB_DECKS, ...crab.CRAB_CLAIM_DECKS]) expect(d.length, d).toBeLessThanOrEqual(62);
});

it('is drawn in the same sizes as the engine cuts its pictures', () => {
  const size = (f: string) => {
    const b = readFileSync(`macedon/src/assets/crab/${f}.png`);
    return [b.readUInt32BE(16), b.readUInt32BE(20)];
  };
  expect([size('poses'), size('portrait'), size('laser')]).toEqual([[384, 256], [256, 256], [256, 256]]);
});

it('has a tune that fits its bars, begins on the beat and leaves nothing hanging over the end', () => {
  const { cues, length } = crabPerformance();
  const bar = (4 * 60) / CRAB_TUNE.bpm;
  expect(length / bar).toBeCloseTo(36);
  const played: { voice: string; midi: number; at: number; end: number }[] = [];
  const band = {
    chip: (midi: number, at: number, dur: number) => played.push({ voice: 'chip', midi, at, end: at + dur }),
    buzz: (midi: number, at: number, dur: number) => played.push({ voice: 'buzz', midi, at, end: at + dur }),
    chipDrum: (kind: string, at: number) => played.push({ voice: kind, midi: 60, at, end: at }),
  } as unknown as Band;
  for (const c of cues) c.play(band, c.at);
  expect(played[0].at).toBe(0);
  for (const p of played) {
    expect(p.midi).toBeGreaterThanOrEqual(33);
    expect(p.midi).toBeLessThanOrEqual(100);
    expect(p.end).toBeLessThanOrEqual(length + 0.001);
  }
  // no bar is empty, and the kick is on every beat of all but the bars where it leaves room for the lyre
  for (let b = 0; b < 36; b++) {
    const here = played.filter((p) => p.at >= b * bar - 1e-6 && p.at < (b + 1) * bar - 1e-6);
    expect(here.length, `bar ${b + 1}`).toBeGreaterThan(8);
    if (b < 20 || b > 23) expect(here.filter((p) => p.voice === 'kick').length, `bar ${b + 1}`).toBe(4);
  }
});
