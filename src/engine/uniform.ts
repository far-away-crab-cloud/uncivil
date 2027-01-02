// Only for speed. The computer makes a copy of a unit for every tile it might go to, and asks each copy hundreds of questions. A unit loses fields
// during a battle (`delete`), and after that the browser keeps it as a slow list instead of a fast record, and every copy of it as well. So the computer
// thinks about copies of the units that all have the same fields in the same order, those that are not set as undefined.

import type { GameState, Unit } from './types';

const NONE = undefined;
/** Every field of a unit. The compiler says so when one is missing here. */
const FIELDS: { [K in keyof Required<Unit>]: undefined } = {
  id: NONE, side: NONE, type: NONE, x: NONE, y: NONE, hp: NONE, moved: NONE, acted: NONE, facing: NONE, order: NONE, home: NONE, began: NONE, routed: NONE, stunned: NONE, pinned: NONE,
  name: NONE, leader: NONE, quality: NONE, carries: NONE, people: NONE, dress: NONE, rode: NONE, haltedAt: NONE, errand: NONE, waits: NONE, march: NONE, via: NONE, line: NONE, yields: NONE, guard: NONE,
  taking: NONE, start: NONE, under: NONE, fired: NONE, dry: NONE, square: NONE, nursed: NONE, tended: NONE, volleys: NONE, stood: NONE, replied: NONE, replies: NONE, thrown: NONE,
  silent: NONE, shaken: NONE, pinnedNext: NONE, hunts: NONE, faced: NONE, charged: NONE, fled: NONE, burning: NONE,
};

const MADE = new WeakSet<GameState>();
/** Whether nobody changes this battle while it is looked at, so that what was worked out about it once still holds. */
export const isStill = (state: GameState): boolean => MADE.has(state);

/** The same battle with such copies of its units, to think about and not to change. One that has them already is given back as it is. */
export function uniform(state: GameState): GameState {
  if (MADE.has(state)) return state;
  const out = { ...state, units: state.units.map((u) => ({ ...FIELDS, ...u })) };
  MADE.add(out);
  return out;
}
