// The timeline of the war: both sides' campaigns, and every battle of them with its name between the two.

import { describe, expect, it } from 'vitest';
import { battlesOnTimeline, namedYears, nameLines, plansOnTimeline } from '../src/ui/timelineNames';

describe('the timeline', () => {
  it("has a side's own campaigns first, then the other side's", () => {
    const union = plansOnTimeline('union');
    expect(union.map((s) => `${s.own ? 'own' : 'other'} ${s.plan.id}`)).toEqual(['own potomac-1', 'own potomac-2', 'own potomac-3', 'other virginia-1', 'other virginia-2', 'other virginia-3']);
    const confederate = plansOnTimeline('confederate');
    expect(confederate.filter((s) => s.own).map((s) => s.plan.id)).toEqual(['virginia-1', 'virginia-2', 'virginia-3']);
    expect(confederate.filter((s) => !s.own).map((s) => s.plan.id)).toEqual(['potomac-1', 'potomac-2', 'potomac-3']);
  });

  it('has every battle once, by date, with the campaigns it belongs to', () => {
    const fought = battlesOnTimeline(plansOnTimeline('union').map((s) => s.plan));
    expect(new Set(fought.map((f) => f.battle.id)).size).toBe(fought.length);
    expect(fought.map((f) => f.when)).toEqual(fought.map((f) => f.when).sort((a, b) => a - b));
    const of = (id: string) => fought.find((f) => f.battle.id === id)!.plans;
    // Fort Sumter is the Union's alone; the others are fought by both armies
    expect(of('fort-sumter-1861')).toEqual(['potomac-1']);
    expect(of('antietam-1862')).toEqual(['potomac-2', 'virginia-2']);
    expect(of('appomattox-1865')).toEqual(['potomac-3', 'virginia-3']);
    expect(fought[0].battle.id).toBe('fort-sumter-1861');
    expect(fought.at(-1)!.battle.id).toBe('appomattox-1865');
  });

  it('names only as many years as there is room for, in round numbers', () => {
    const from = (first: number, n: number, bc = false) => Array.from({ length: n }, (_, i) => (bc ? `${first - i} BC` : String(first + i)));
    expect(namedYears(from(1861, 5), 60, 50)).toEqual([0, 1, 2, 3, 4]);
    expect(namedYears(from(1797, 6), 30, 50).map((i) => 1797 + i)).toEqual([1798, 1800, 1802]);
    expect(namedYears(from(1797, 19), 12, 50).map((i) => 1797 + i)).toEqual([1800, 1805, 1810, 1815]);
    expect(namedYears(from(218, 17, true), 14, 65).map((i) => 218 - i)).toEqual([215, 210, 205]);
  });

  it('puts names that would run into each other on lines of their own, and leaves out one that fits nowhere', () => {
    // far apart: all on the first line
    expect(nameLines([{ at: 0, wide: 50 }, { at: 100, wide: 50 }, { at: 200, wide: 50 }], 3)).toEqual([0, 0, 0]);
    // three at the same place, then one clear of the first again
    expect(nameLines([{ at: 0, wide: 50 }, { at: 10, wide: 50 }, { at: 20, wide: 50 }, { at: 60, wide: 50 }], 3)).toEqual([0, 1, 2, 0]);
    // no line left for the third
    expect(nameLines([{ at: 0, wide: 50 }, { at: 10, wide: 50 }, { at: 20, wide: 50 }], 2)).toEqual([0, 1, -1]);
    expect(nameLines([{ at: 0, wide: 50 }], 0)).toEqual([-1]);
  });
});
