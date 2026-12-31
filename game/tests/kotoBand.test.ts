// The band with the koto (sengoku/src/audio/ownBand.ts), which borrows the ancient band's lyre and the engine's flute: that Japan's tunes get it and the
// ancient ones do not, and that no recording is stretched until it no longer sounds like the instrument.

import { describe, expect, it } from 'vitest';
import { PLAYED_TUNES } from '@core/audio/allTunes';
import { perform } from '@core/audio/music';
import type { Players } from '@core/audio/players';
import { VOICES } from '@setting/audio/instruments';

function played(id: string) {
  const { cues, length } = perform(PLAYED_TUNES.find((t) => t.id === id)!);
  const who = new Set<string>();
  const wrong: string[] = [];
  const near = (name: string, midi: number) => {
    who.add(name);
    const v = VOICES[name];
    if (v && Math.min(...v.notes.map((n) => Math.abs(n.midi - midi))) >= 12.5) wrong.push(`${name} at ${midi}`);
  };
  const sane = (...all: number[]) => all.every((x) => Number.isFinite(x) && x > 0) || wrong.push(`${all}`);
  const players = {
    hold: (name: string, midi: number, at: number, dur: number, vol: number) => (near(name, midi), sane(at, dur, vol)),
    pluck: (midi: number, at: number, dur: number, vol: number, _pan: number, name: string) => (near(name, midi), sane(at, dur, vol)),
    strike: (which: string, at: number, hard: number) => (who.add(which), sane(at, hard)),
  } as unknown as Players;
  for (const c of cues) c.play(players, c.at + 1);
  if (cues.some((c, i) => c.at > length || c.at < 0 || (i && c.at < cues[i - 1].at))) wrong.push('out of order');
  return { who: [...who].sort(), wrong, length };
}

describe('the band with the koto', () => {
  const its = PLAYED_TUNES.filter((t) => t.band?.startsWith('koto'));
  it.each(its.map((t) => [t.id]))('%s: every note can be played', (id) => {
    const { wrong, length } = played(id);
    expect(wrong).toEqual([]);
    expect(length).toBeGreaterThan(20);
    expect(length).toBeLessThan(150);
  });

  it('has drums where the tune asks for them, and only then', () => {
    expect(played('sakura').who).toEqual(['flute', 'lyre']);
    expect(played('fool-of-owari').who).toEqual(['dum', 'flute', 'lyre', 'tak']);
  });

  it('leaves the ancient tunes to the ancient band', () => {
    expect(PLAYED_TUNES.filter((t) => t.style === 'own' && !t.band?.startsWith('koto')).some((t) => played(t.id).who.includes('panpipes'))).toBe(true);
  });
});
