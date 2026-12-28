// How many men each unit really had, about, for the Units screen and the Units tab of a battle's box: how the war's figures
// (@setting/scenario/menCounts) are said. The game itself plays by health and takes nothing from here.

import type { Side, UnitSpec } from '../engine/types';
import { MEN_IN, TOTAL_IN, totalOf } from '@setting/scenario/menCounts';

export { MEN_IN, TOTAL_IN };

export interface Men {
  /** The middle, where it is a range. */
  men: number;
  least: number;
  most: number;
  /** Not a count, only about right. */
  rough: boolean;
}

export const menOf = (battle: string, unit: Pick<UnitSpec, 'id'>): Men | null => MEN_IN[battle]?.get(unit.id) ?? null;

/** No count of men was ever right to the last one. */
const about = (n: number) => (n >= 10000 ? Math.round(n / 100) * 100 : n >= 100 ? Math.round(n / 10) * 10 : Math.round(n)).toLocaleString('en-US');
const between = (least: number, most: number) => (about(least) === about(most) ? about(least) : `${about(least)} to ${about(most)}`);

/** "(approx 1,100 men)", "(perhaps 1,500 men)" for an estimate, "(1,200 to 1,300 men)" where the sources differ, or "(unknown)". `left`: the share of the unit that came through the battle, for "(approx 550 of 1,100 men)". */
export function menSaid(battle: string, unit: Pick<UnitSpec, 'id'>, left?: number): string {
  const n = menOf(battle, unit);
  if (!n) return '(unknown)';
  const word = n.rough ? 'perhaps' : 'approx';
  if (left !== undefined) return `(${word} ${about(n.men * left)} of ${about(n.men)} men)`;
  return n.least < n.most ? `(${between(n.least, n.most)} men)` : `(${word} ${about(n.men)} men)`;
}

/** The same for a chart, where there is little room: "971", "1,200-1,300" or "1,500?", or null. */
export function menShort(battle: string, unit: Pick<UnitSpec, 'id'>): string | null {
  const n = menOf(battle, unit);
  if (!n) return null;
  return n.least < n.most ? `${about(n.least)}-${about(n.most)}` : `${n.men.toLocaleString('en-US')}${n.rough ? '?' : ''}`;
}

/** What a whole side had at a battle, "93,500 to 104,300 men", or null where nothing sure is said about it. */
export function totalSaid(battle: string, side: Side): string | null {
  const t = totalOf(battle, side);
  return t ? `${between(...t)} men` : null;
}
