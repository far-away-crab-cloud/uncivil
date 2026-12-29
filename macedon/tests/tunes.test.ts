// The tunes of this game: that every bar has its beats, that its own band can play them, and that it plays nothing it has not got.

import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAbc } from '@core/audio/abc';
import { PLAYED_TUNES } from '@core/audio/allTunes';
import { perform } from '@core/audio/music';
import type { Players } from '@core/audio/players';
import { BORROWED, STROKES, VOICES } from '@setting/audio/instruments';

describe('the tunes', () => {
  it('have a name and an id each', () => {
    expect(new Set(PLAYED_TUNES.map((t) => t.id)).size).toBe(PLAYED_TUNES.length);
    expect(new Set(PLAYED_TUNES.map((t) => t.title)).size).toBe(PLAYED_TUNES.length);
  });
  it.each(PLAYED_TUNES.map((t) => [t.id, t] as const))('%s: every bar is full, and the band has every instrument and note', (_, t) => {
    const lines = t.abc.split('\n').map((l) => l.trim());
    const head = lines.filter((l) => /^[A-Z]:/.test(l)).join('\n');
    const m = parseAbc(t.abc);
    const beats = (m.meter.num * 4) / m.meter.den;
    const bars = lines.filter((l) => !/^[A-Z]:/.test(l)).join('').split(/\|:|:\||\|/).filter((b) => b.trim());
    expect(bars.slice(m.pickup ? 1 : 0).filter((b) => Math.abs(parseAbc(`${head}\n${b}`).length - beats) > 1e-6)).toEqual([]);

    const used = new Set<string>();
    const heard: number[] = [];
    /** How far a recording is stretched, in half tones: too far, and it no longer sounds like the instrument. */
    const near = (who: string, midi: number) => {
      used.add(who);
      const v = VOICES[who];
      if (v) expect(Math.min(...v.notes.map((n) => Math.abs(n.midi - midi))), `${who} at ${midi}`).toBeLessThan(12.5);
    };
    const { cues, length } = perform(t);
    const players = {
      hold: (who: string, midi: number, at: number, dur: number, vol: number) => (near(who, midi), heard.push(at, dur, vol)),
      pluck: (midi: number, at: number, dur: number, vol: number, _pan: number, who: string) => (near(who, midi), heard.push(at, dur, vol)),
      strike: (which: string, at: number, hard: number) => (used.add(which), heard.push(at, hard)),
    } as unknown as Players;
    let last = 0;
    for (const c of cues) {
      expect(c.at).toBeGreaterThanOrEqual(last);
      last = c.at;
      c.play(players, c.at + 1);
    }
    expect(last).toBeLessThanOrEqual(length);
    expect(heard.length).toBeGreaterThan(0);
    expect(heard.every((x) => Number.isFinite(x) && x > 0)).toBe(true);
    for (const who of used) expect(who in VOICES || who in STROKES || BORROWED!.includes(who), who).toBe(true);
  });
  it('are played from files that are there', () => {
    for (const f of [...Object.values(VOICES).flatMap((v) => v.notes.map((n) => n.file)), ...Object.values(STROKES).flatMap((s) => s.files)]) {
      expect(f).toBeTruthy();
      expect(existsSync(`macedon/src/assets/notes/${f.replace(/\?.*/, '').split('/').pop()}`), f).toBe(true);
    }
  });
});
