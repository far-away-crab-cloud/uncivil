// What is on the timeline of the war, worked out apart from the drawing of it (timeline.ts): which campaigns it has rows for,
// every battle of them once, and which line of names each battle's name goes on.

import { battlesIn, plansFor, WAR, whenFought, type Plan } from '../war/campaigns';
import type { Scenario, Side } from '../engine/types';
import { otherSide } from '../engine/sides';

/** A battle on the timeline: when it was fought, and in which campaigns shown. */
export interface Fought {
  battle: Scenario;
  when: number;
  plans: string[];
}

/** Every battle of the campaigns given, once each, by date. */
export function battlesOnTimeline(plans: Plan[]): Fought[] {
  const all = new Map<string, Fought>();
  for (const plan of plans) {
    if (plan.id === WAR) continue;
    for (const battle of battlesIn(plan.id)) {
      const one = all.get(battle.id) ?? { battle, when: whenFought(battle), plans: [] };
      one.plans.push(plan.id);
      all.set(battle.id, one);
    }
  }
  return [...all.values()].sort((a, b) => a.when - b.when);
}

/**
 * Which line of names each of them gets, where names next to each other would run into one another: the first of `lines` lines
 * that is free at `at` (where the name begins) for something `wide`. -1 for one that fits on no line: it has a mark and no name.
 */
export function nameLines(names: { at: number; wide: number }[], lines: number, gap = 8): number[] {
  const ends: number[] = Array.from({ length: Math.max(0, lines) }, () => -Infinity);
  return names.map(({ at, wide }) => {
    const line = ends.findIndex((end) => at >= end + gap);
    if (line >= 0) ends[line] = at + wide;
    return line;
  });
}

/** The campaigns on the timeline: a side's own first, then the other side's. */
export function plansOnTimeline(side: Side): { plan: Plan; own: boolean }[] {
  const mine = plansFor(side);
  const theirs = plansFor(otherSide(side)).filter((p) => !mine.includes(p));
  return [...mine.map((plan) => ({ plan, own: true })), ...theirs.map((plan) => ({ plan, own: false }))];
}

/**
 * Which of the years are named over the timeline, by their place in the list: all of them if there is room, otherwise every second, fifth, tenth
 * and so on, in round numbers. `each` is how wide a year is, and `wide` what the longest name needs.
 */
export function namedYears(years: readonly string[], each: number, wide: number): number[] {
  const step = [1, 2, 5, 10, 20, 50, 100].find((s) => s * each >= wide) ?? 200;
  return years.flatMap((year, i) => (parseInt(year, 10) % step ? [] : [i]));
}
