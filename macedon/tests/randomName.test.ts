// A random name for a new player, of this war's own words.

import { beforeEach, describe, expect, it } from 'vitest';
import { addProfile, badName, NAME_MAX } from '@core/profiles';
import { randomName, randomNames } from '@core/randomName';

beforeEach(() => localStorage.clear());

describe('a random name', () => {
  it('always fits, and there are plenty', () => {
    const all = randomNames();
    expect(new Set(all).size).toBe(all.length);
    expect(all.length).toBeGreaterThan(80);
    for (const n of all) expect(n.length, n).toBeLessThanOrEqual(NAME_MAX);
  });

  it('is another each time, and never one that somebody here has', () => {
    const [first, second, ...rest] = randomNames();
    for (const n of rest.slice(0, 5)) addProfile(n);
    let now = first;
    for (let i = 0; i < 300; i++) {
      const next = randomName(now);
      expect(next).not.toBe(now);
      expect(badName(next)).toBeNull();
      now = next;
    }
    expect(randomNames()).toContain(second);
  });
});

