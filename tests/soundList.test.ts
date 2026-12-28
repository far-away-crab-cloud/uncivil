// The Sound screen's list of sound effects: every kind of unit of the war that is played, and what happens in its battles.
import { expect, test } from 'vitest';
import { HAPPENING_IDS, soundings, takesOf } from '../src/audio/soundList';
import { NOT_HEARD } from '@setting/ui/unitLooks';
import { UNIT_STATS } from '@setting/units';

test('every kind of unit is listed with at least how it moves, and by its own name', () => {
  const all = soundings();
  for (const [type, stats] of Object.entries(UNIT_STATS)) {
    const thing = all.find((s) => s.id === type);
    expect(thing?.name, type).toBe(stats.label);
    expect(thing?.sounds[0].label).toBe('Moves');
  }
  expect(new Set(all.map((s) => s.id)).size).toBe(all.length);
  for (const s of all) expect(s.sounds.length, s.name).toBeGreaterThan(0);
});

test('what a war says it never hears is known to the engine, and left out', () => {
  for (const id of NOT_HEARD) expect(HAPPENING_IDS, id).toContain(id);
  const happenings = soundings().filter((s) => !s.unit).map((s) => s.id);
  expect(happenings).toEqual(HAPPENING_IDS.filter((id) => !NOT_HEARD.includes(id)));
});

test('the takes of a recording are counted from its files', () => {
  const files = { '../assets/sounds/clash-1.mp3': 'a', '../assets/sounds/clash-2.mp3': 'b', '../assets/sounds/clash-far-1.mp3': 'c' };
  expect(takesOf('clash', files)).toBe(2);
  expect(takesOf('clash-far', files)).toBe(1);
  expect(takesOf('ride', files)).toBe(0);
  expect(takesOf(undefined, files)).toBe(0);
});
