// What a computer's general believes, where that is not what is so. The fight itself always goes by the true numbers (rules.ts): only the
// choice of what to do is made with these, and only by the computer. A player sees the truth, and so do his units when they act for him.
//
// Whatever is to be hidden from a general goes here, and is written down in STRATEGIES.md, What a general believes.

import { MANNERS } from '@setting/scenario/manners';
import { givesTo } from './morale';
import { forecast, isHeart, type Forecast } from './rules';
import type { GameState, Point, Side, Unit } from './types';

/** How many times its usual damage a general thinks an attack does to the front of a unit that is ready to give ground. In truth it does GIVE_CUT less. */
export const LOOKS_SOFT = 1.4;
/** How many points more an attack on such a front is worth to him: more than anything but a place that wins the battle. */
export const TEMPTING = 30;

/** How well the general of this side sees through what is meant to deceive him, 0 to 1. */
const seesOf = (state: GameState, side: Side): number => MANNERS[state.scenario.chief?.[side] ?? '']?.sees ?? 0;

/** Whether his scouts have been close to this unit (reconnaissance in force, strategies.ts). */
const isKnown = (state: GameState, side: Side, u: Unit): boolean => !!state.designs?.[side]?.known?.includes(u.id);

/** Whether the general of this side knows these enemies for what they are: he sees through everything, or his scouts have been close to each of them. */
export const seesThrough = (state: GameState, side: Side, list: Unit[]): boolean => seesOf(state, side) >= 1 || (list.length > 0 && list.every((u) => isKnown(state, side, u)));

/** What an attack looks like to a computer's general before it is made. */
export function believed(state: GameState, attacker: Unit, defender: Unit, from: Point): Forecast {
  if (!givesTo(state, from, defender)) return forecast(state, attacker, defender, from);
  const sees = isKnown(state, attacker.side, defender) ? 1 : seesOf(state, attacker.side);
  if (sees >= 1) return forecast(state, attacker, defender, from);
  const plain = forecast(state, attacker, { ...defender, yields: undefined }, from);
  const more = (n: number) => Math.min(defender.hp, Math.round(n * (1 + (LOOKS_SOFT - 1) * (1 - sees))));
  return { ...plain, minDamage: more(plain.minDamage), maxDamage: more(plain.maxDamage) };
}

/** Whether this unit shows itself to draw the defenders off (strategies.ts). */
const isDecoy = (state: GameState, u: Unit): boolean => {
  const design = state.designs?.[u.side];
  return design?.strategy?.id === 'draw' && !design.strategy.go && design.tasks[u.id]?.as === 'bait';
};
/** Whether it stands on a place that its side has to keep: that man is not drawn away. */
const keepsPlace = (state: GameState, u: Unit): boolean => state.objectives.some((o) => o.x === u.x && o.y === u.y && o.owner === u.side && o.capturedBy !== u.side);

/** What the sight of a front that looks ready to break, or of a few men on their own before his posts, adds to an attack on them. Nobody stakes the unit his army cannot fight on without. */
export const tempted = (state: GameState, attacker: Unit, defender: Unit, from: Point): number =>
  !isHeart(state, attacker) && !isKnown(state, attacker.side, defender) && (givesTo(state, from, defender) || (isDecoy(state, defender) && !keepsPlace(state, attacker))) ? TEMPTING * (1 - seesOf(state, attacker.side)) : 0;
