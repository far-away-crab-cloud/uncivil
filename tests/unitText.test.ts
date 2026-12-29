// The words and numbers over units: how long they stay (src/ui/settings.ts), and what becomes of two in one place (src/ui/unitText.ts).
import { afterEach, describe, expect, it } from 'vitest';
import { getUnitTextSeconds, setUnitTextSeconds, slideUnitText, unitTextOnSlider } from '../src/ui/settings';
import { FADE_MS, OLD_MS, placeText, shownAt, type Shown } from '../src/ui/unitText';

afterEach(() => setUnitTextSeconds(2));

describe('the time that words over units stay', () => {
  it('is 2 seconds at first, and on the slider from 1 to 5 in half seconds', () => {
    expect(getUnitTextSeconds()).toBe(2);
    const stops = Array.from({ length: 9 }, (_, i) => (slideUnitText(i / 8), [getUnitTextSeconds(), unitTextOnSlider()]));
    expect(stops).toEqual(Array.from({ length: 9 }, (_, i) => [1 + i / 2, i / 8]));
    setUnitTextSeconds(99);
    expect(getUnitTextSeconds()).toBe(5);
    setUnitTextSeconds(NaN);
    expect(getUnitTextSeconds()).toBe(2);
  });

  it('is spent in full view, and the fading comes after it', () => {
    expect([0, 1999, 2000, 2000 + FADE_MS / 2, 2000 + FADE_MS, 9999].map((age) => shownAt(age, 2000))).toEqual([1, 1, 1, 0.5, 0, 0]);
  });
});

describe('two in one place', () => {
  const at = (y: number, more: Partial<Shown> = {}): Shown => ({ x: 100, y, width: 60, height: 20, age: 300, round: 1, ...more });
  const spot = { x: 100, y: 100, width: 60, height: 20 };

  it('stay where they belong when neither covers the other', () => {
    expect(placeText(spot, 1, [at(60), at(100, { x: 200 })], 0)).toEqual({ y: 100, gone: [] });
  });
  it('are one above the other when they belong to one order', () => {
    expect(placeText(spot, 1, [at(95), at(75)], 0)).toEqual({ y: 55, gone: [] });
  });
  it('go below at the top of the map', () => {
    expect(placeText(spot, 1, [at(95)], 80)).toEqual({ y: 115, gone: [] });
    expect(placeText(spot, 1, [at(95)], 0, true)).toEqual({ y: 115, gone: [] });
  });
  it('are only the new one when the other is from an earlier order, or has been up a while', () => {
    const [old, before] = [at(95, { age: OLD_MS + 1 }), at(95, { round: 0 })];
    expect(placeText(spot, 1, [old, before], 0)).toEqual({ y: 100, gone: [old, before] });
  });
});
