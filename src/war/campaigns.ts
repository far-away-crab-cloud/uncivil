// The campaigns of a war (@setting/scenario/plans): each follows one army for a few battles. The last of the list may be the whole war,
// which leads through all of a side's campaigns (WAR_ORDER).

import { yearName, yearOf } from '../engine/clock';
import { otherSide } from '../engine/sides';
import type { Scenario, Side } from '../engine/types';
import { BATTLES } from '@setting/scenario/index';
import { ERAS as NAMED } from '@setting/scenario/eras';
import { notOffered } from '@setting/scenario/openPlans';
import { PLANS, WAR_ORDER, YEAR_ONE } from '@setting/scenario/plans';

import { type Plan } from './campaignShape';

export { PLANS, WAR_ORDER };

export { WAR, type Plan } from './campaignShape';

export const planOf = (id: string): Plan => PLANS.find((p) => p.id === id) ?? PLANS[PLANS.length - 1];

/** The campaigns that are offered for now, in the order of the list. */
export const offeredPlans = (): Plan[] => PLANS.filter((p) => !notOffered(p.id));

/**
 * Whether a battle can be picked from the list of battles for now: it is in a campaign that is offered. The others are in the game
 * and not on the list, until a campaign that has them is opened: a saved one, a replay, the papers and the people are as before.
 */
export const battleOffered = (id: string): boolean => offeredPlans().some((p) => !p.battles || p.battles.includes(id));

/** The battles on the list, in the order of the list. */
export const offeredBattles = (): Scenario[] => BATTLES.filter((b) => battleOffered(b.id));

/** The campaigns that a side can lead: its armies', and the whole war. Those that are not offered are left out. */
export const plansFor = (side: Side): Plan[] => offeredPlans().filter((p) => !p.side || p.side === side);

/** The battles of a campaign that a side can lead: without a battle that only the other side can fight. All of them when nobody leads. */
export const battlesFor = (id: string, side: Side | null | undefined): Scenario[] => battlesIn(id).filter((b) => !b.onlySide || !side || b.onlySide === side);

/** The battles of a campaign by date, without any that are not in the game yet. */
export const battlesIn = (id: string): Scenario[] => {
  const { battles, of } = planOf(id);
  return battles ? BATTLES.filter((b) => battles.includes(b.id)) : of ? battlesOfWar(of) : BATTLES;
};

/** The battles of one war (Plan.of), in a game that has more than one: those that its campaigns have. */
const battlesOfWar = (of: string): Scenario[] => BATTLES.filter((b) => PLANS.some((p) => p.of === of && p.battles?.includes(b.id)));

/** A campaign in the list, and who leads it: either side can lead the whole war, so it is there for each. */
export interface Listed {
  plan: Plan;
  side: Side;
}

/** The campaigns on offer, the oldest first, by their first battle. The whole war is after all that it is made of. */
export function campaignList(): Listed[] {
  const all = offeredPlans().map((plan) => ({ plan, first: battlesIn(plan.id)[0] }));
  const when = (p: (typeof all)[number]) => (p.plan.battles ? whenFought(p.first) : Math.max(...battlesIn(p.plan.id).map(whenFought)));
  return all.sort((a, b) => when(a) - when(b)).flatMap(({ plan, first }) => (plan.side ? [plan.side] : [first.firstSide, otherSide(first.firstSide)]).map((side) => ({ plan, side })));
}

/** The same under the names of their wars, in a game that has more than one, and `across` of them to a line. */
export function listLines(across = 1): (string | Listed[])[] {
  const list = campaignList();
  const wars = [...new Set(list.map((l) => l.plan.of))];
  return wars.flatMap((of) => {
    const mine = list.filter((l) => l.plan.of === of);
    const name = NAMED.find((e) => e.id === of);
    return [...(name ? [name.war] : []), ...Array.from({ length: Math.ceil(mine.length / across) }, (_, i) => mine.slice(i * across, (i + 1) * across))];
  });
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** When a battle began, in months after the start of the war's first year. */
export function whenFought(b: Scenario): number {
  const month = Math.max(0, MONTHS.indexOf(b.date.slice(0, 3)));
  const day = Number(b.date.match(/\d+/)?.[0] ?? 1);
  const year = (yearOf(b.date) ?? YEAR_ONE) - (month === 11 && b.date.includes('Jan') ? 1 : 0);
  return (year - YEAR_ONE) * 12 + month + (Math.min(day, 31) - 1) / 31;
}

/**
 * What a timeline of a war shows: the months from the start of its first year until a little after its last battle, in
 * half years, and the years that begin in them, each as it is written ("1863", "331 BC"). `from` is how many months after the start
 * of YEAR_ONE that is. `of` is the war (Plan.of), in a game that has more than one.
 */
export function timelineSpan(of?: string): { from: number; months: number; years: string[] } {
  const when = (of ? battlesOfWar(of) : BATTLES).map(whenFought);
  const first = Math.floor(Math.min(...when) / 12);
  const months = Math.ceil((Math.max(...when) - first * 12 + 2) / 6) * 6;
  return { from: first * 12, months, years: Array.from({ length: Math.ceil(months / 12) }, (_, i) => yearName(YEAR_ONE + first + i)) };
}

/** The month and the year, for a number of months after the start of the first year. */
const monthName = (when: number): string => `${MONTHS[((Math.floor(when) % 12) + 12) % 12]} ${yearName(YEAR_ONE + Math.floor(when / 12))}`;

/** From its first month to its last, for a campaign. */
export function spanOf(id: string): string {
  const all = battlesIn(id);
  const [from, to] = [all[0], all[all.length - 1]].map((b) => monthName(whenFought(b)));
  return from === to ? from : `${from} to ${to}`;
}
