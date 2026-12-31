// A game may cover several times and places that have nothing to do with each other (@setting/scenario/eras). Its Archives then are
// sorted by them and not by the two sides: a side is somebody else in each. In a game about one war all of this answers nothing.

import { ERAS as NAMED } from '@setting/scenario/eras';
import { BATTLES, TUTORIAL } from '@setting/scenario/index';
import { PLANS } from '@setting/scenario/plans';
import { yearName, yearOf } from '../engine/clock';
import { enterEra, otherSide, sideIn } from '../engine/sides';
import type { Side } from '../engine/types';
import type { Person } from '@setting/scenario/people';
import { offeredBattles } from './campaigns';
import { getEra, setEra } from '../ui/settings';

/** From the first battle to the last: "338-326 BC". */
function yearsOf(era: string): string {
  const years = BATTLES.filter((b) => PLANS.some((p) => p.of === era && p.battles?.includes(b.id))).map((b) => yearOf(b.date) ?? 0);
  const [from, to] = [Math.min(...years), Math.max(...years)].map(yearName);
  // "BC" once is enough
  return from === to ? from : `${from.split(' ')[1] === to.split(' ')[1] ? from.split(' ')[0] : from}-${to}`;
}

/** The eras: `short` is the name, and `name` that with its years. */
export const ERAS: readonly { id: string; short: string; name: string }[] = NAMED.map((e) => ({ id: e.id, short: e.name, name: `${e.name} (${yearsOf(e.id)})` }));

/** Which of ERAS a battle belongs to, by the campaign that has it. One in no campaign is in the first. Null in a game without eras. */
export const eraOf = (battle: string): string | null =>
  ERAS.find((e) => PLANS.some((p) => p.of === e.id && p.battles?.includes(battle)))?.id ?? ERAS[0]?.id ?? null;

/** The era that was picked in the Archives or Achievements: what they show, and where the lists of campaigns and battles open. Null for all of them, as in a game without eras. */
export const eraShown = (): string | null => {
  const id = getEra();
  return id === 'all' ? null : (ERAS.find((e) => e.id === id) ?? ERAS[0])?.id ?? null;
};
export const showEra = (era: string | null): void => setEra(era ?? 'all');
/** Whoever has not picked an era yet is shown that of the campaign they are in. */
export const showEraOf = (plan: string): void => {
  const era = PLANS.find((p) => p.id === plan)?.of;
  if (!getEra() && ERAS.some((e) => e.id === era)) showEra(era!);
};
/** The sides, the ground and the words of the era that is shown, for a screen that speaks of them without a battle at hand. */
export function enterShown(): void {
  const battle = eraShown() && BATTLES.find((b) => eraOf(b.id) === eraShown());
  if (battle) enterEra(battle.firstSide);
}
/** The sides of an era by the names that its battles on offer give them, the first side's before the other's. */
export function sidesOf(era: string): string[] {
  const battles = offeredBattles().filter((b) => eraOf(b.id) === era);
  const first = battles[0]?.firstSide;
  const names = (mine: boolean) => battles.flatMap((b) => [b.firstSide, otherSide(b.firstSide)].filter((s) => (s === first) === mine).map((s) => sideIn(b, s).name));
  return [...new Set([...names(true), ...names(false)])];
}

/** Whoever plays in an era is shown it from then on, unless they want to see all. */
export const playIn = (battle: string): void => {
  if (eraShown()) showEra(eraOf(battle));
};

let people: Map<string, Set<string>> | null = null;
/** Whether somebody belongs to an era: they are in a battle of it, or it is the one that they were written down for. */
export function livedIn(era: string, person: Person): boolean {
  if (person.era) return person.era === era;
  if (!people) {
    people = new Map();
    for (const b of [TUTORIAL, ...BATTLES]) for (const c of b.characters) people.set(c.id, (people.get(c.id) ?? new Set()).add(eraOf(b.id) ?? ''));
  }
  return !!people.get(person.character.id)?.has(era);
}

/** People who belong together on a tab. */
export interface Crowd {
  name: string;
  /** Whose color the tab has. */
  side?: Side;
  people: Person[];
}
/** With fewer than this many, a people has no tab of its own. */
const FEW = 3;

/** The people of an era by whom they fought for, as its battles call them: the first side, then the others, the largest first. The few and those of no side come last. */
export function crowdsOf(era: string, everyone: Person[]): Crowd[] {
  const mine = everyone.filter((p) => livedIn(era, p));
  const battles = BATTLES.filter((b) => eraOf(b.id) === era);
  const crowds = new Map<string, Crowd>();
  const rest: Crowd[] = [{ name: 'Politicians', people: mine.filter((p) => p.tab === 'politicians') }, { name: 'Others', people: mine.filter((p) => p.tab === 'people') }];
  for (const p of mine) {
    if (p.tab === 'politicians' || p.tab === 'people') continue;
    const side = p.tab;
    // whoever changed sides is with the one they ended on
    const last = battles.filter((b) => b.characters.some((c) => c.id === p.character.id && c.side === side)).at(-1);
    const { name } = sideIn(last, side);
    const crowd = crowds.get(name) ?? { name, side, people: [] };
    crowd.people.push(p);
    crowds.set(name, crowd);
  }
  const first = battles[0]?.firstSide;
  const large = [...crowds.values()].filter((c) => c.people.length >= FEW || (rest[1].people.push(...c.people), false));
  large.sort((a, b) => Number(b.side === first) - Number(a.side === first) || b.people.length - a.people.length);
  // in the order they were given
  rest[1].people = mine.filter((p) => rest[1].people.includes(p));
  return [...large, ...rest].filter((c) => c.people.length);
}
