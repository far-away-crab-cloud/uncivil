// The campaigns of a war (@setting/scenario/plans): each follows one army for a few battles. The last of the list may be the whole war,
// which leads through all of a side's campaigns (WAR_ORDER).

import { yearName, yearOf } from '../engine/clock';
import type { Scenario, Side } from '../engine/types';
import { BATTLES } from '@setting/scenario/index';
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
  const { battles } = planOf(id);
  return battles ? BATTLES.filter((b) => battles.includes(b.id)) : BATTLES;
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** When a battle began, in months after the start of the war's first year. */
export function whenFought(b: Scenario): number {
  const month = Math.max(0, MONTHS.indexOf(b.date.slice(0, 3)));
  const day = Number(b.date.match(/\d+/)?.[0] ?? 1);
  const year = (yearOf(b.date) ?? YEAR_ONE) - (month === 11 && b.date.includes('Jan') ? 1 : 0);
  return (year - YEAR_ONE) * 12 + month + (Math.min(day, 31) - 1) / 31;
}

/**
 * What a timeline of the war shows: the months from the start of its first year until a little after its last battle, in
 * half years, and the years that begin in them, each as it is written ("1863", "331 BC").
 */
export function timelineSpan(): { months: number; years: string[] } {
  const last = Math.max(...BATTLES.map(whenFought));
  const months = Math.ceil((last + 2) / 6) * 6;
  return { months, years: Array.from({ length: Math.ceil(months / 12) }, (_, i) => yearName(YEAR_ONE + i)) };
}

/** The month and the year, for a number of months after the start of the first year. */
const monthName = (when: number): string => `${MONTHS[Math.floor(when) % 12]} ${yearName(YEAR_ONE + Math.floor(when / 12))}`;

/** From its first month to its last, for a campaign. */
export function spanOf(id: string): string {
  const all = battlesIn(id);
  return `${monthName(whenFought(all[0]))} to ${monthName(whenFought(all[all.length - 1]))}`;
}
