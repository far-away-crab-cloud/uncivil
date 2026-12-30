// What a computer's general believes, where that is not what is so. The fight itself always goes by the true numbers (rules.ts): only the
// choice of what to do is made with these, and only by the computer. A player sees the truth, and so do his units when they act for him.
//
// Whatever is to be hidden from a general goes here, and is written down in STRATEGIES.md, What a general believes.

import { givesTo } from './morale';
import { forecast, type Forecast } from './rules';
import type { GameState, Point, Unit } from './types';

/** How many times its usual damage a general thinks an attack does to the front of a unit that is ready to give ground. In truth it does GIVE_CUT less. */
export const LOOKS_SOFT = 1.2;

/** What an attack looks like to a computer's general before it is made. */
export function believed(state: GameState, attacker: Unit, defender: Unit, from: Point): Forecast {
  if (!givesTo(state, from, defender)) return forecast(state, attacker, defender, from);
  const plain = forecast(state, attacker, { ...defender, yields: undefined }, from);
  const more = (n: number) => Math.min(defender.hp, Math.round(n * LOOKS_SOFT));
  return { ...plain, minDamage: more(plain.minDamage), maxDamage: more(plain.maxDamage) };
}
