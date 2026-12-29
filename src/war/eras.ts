// A game may cover several times and places that have nothing to do with each other (@setting/scenario/eras). Its Archives then are
// sorted by them and not by the two sides: a side is somebody else in each. In a game about one war all of this answers nothing.

import { ERAS as NAMED } from '@setting/scenario/eras';
import { BATTLES, TUTORIAL } from '@setting/scenario/index';
import { PLANS } from '@setting/scenario/plans';
import { yearName, yearOf } from '../engine/clock';

/** From the first battle to the last: "338-326 BC". */
function yearsOf(era: string): string {
  const years = BATTLES.filter((b) => PLANS.some((p) => p.of === era && p.battles?.includes(b.id))).map((b) => yearOf(b.date) ?? 0);
  const [from, to] = [Math.min(...years), Math.max(...years)].map(yearName);
  // "BC" once is enough
  return from === to ? from : `${from.split(' ')[1] === to.split(' ')[1] ? from.split(' ')[0] : from}-${to}`;
}

/** The eras, each named with its years. */
export const ERAS: readonly { id: string; name: string }[] = NAMED.map((e) => ({ id: e.id, name: `${e.name} (${yearsOf(e.id)})` }));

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
