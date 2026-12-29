// A game may cover several times and places that have nothing to do with each other (@setting/scenario/eras). Its Archives then have a
// tab for each of them in place of the two sides: a side is somebody else in each. In a game about one war all of this answers nothing.

import { ERAS } from '@setting/scenario/eras';
import { BATTLES, TUTORIAL } from '@setting/scenario/index';
import { PLANS } from '@setting/scenario/plans';

export { ERAS };

/** Which of ERAS a battle belongs to, by the campaign that has it. One in no campaign is in the first. Null in a game without eras. */
export const eraOf = (battle: string): string | null =>
  ERAS.find((e) => PLANS.some((p) => p.of === e.id && p.battles?.includes(battle)))?.id ?? ERAS[0]?.id ?? null;

let people: Map<string, Set<string>> | null = null;
/** Whether somebody is in a battle of an era, by their id. */
export function livedIn(era: string, person: string): boolean {
  if (!people) {
    people = new Map();
    for (const b of [TUTORIAL, ...BATTLES]) for (const c of b.characters) people.set(c.id, (people.get(c.id) ?? new Set()).add(eraOf(b.id) ?? ''));
  }
  return !!people.get(person)?.has(era);
}
