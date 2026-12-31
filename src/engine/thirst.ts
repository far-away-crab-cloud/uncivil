// Thirst (Scenario.thirst): in some battles one army has no water. Each turn that a unit of it begins away from water is one more turn without.
// It is thirsty from the first of them, and parched from the PARCHED_AT'th. A unit that begins its turn beside water has drunk, and counts again from nothing.

import type { GameState, Point, Side, Terrain, Unit } from './types';

/** After so many turns without water a unit is parched. */
export const PARCHED_AT = 5;
/** What a thirsty unit loses, and a parched one: Nerve, and a share of the damage it deals. */
export const THIRST_NERVE = [0, 1, 2];
export const THIRST_CUT = [0, 0.1, 0.2];

const WET: Terrain[] = ['river', 'water', 'ford'];

/** Whether somebody who begins a turn here can drink: on or beside a river, a lake, or a well of this battle. */
export function drinksAt(state: GameState, at: Point): boolean {
  const near = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, y]) => ({ x: at.x + x, y: at.y + y }));
  return near.some((p) => WET.includes(state.terrain[p.y]?.[p.x]) || !!state.scenario.thirst?.wells?.some((w) => w.x === p.x && w.y === p.y));
}

/** 0 for a unit that has water, 1 for a thirsty one, 2 for a parched one. */
export const thirstOf = (u: Pick<Unit, 'dry'>): 0 | 1 | 2 => (!u.dry ? 0 : u.dry < PARCHED_AT ? 1 : 2);

/** The turns without water that a unit of this side has behind it when it comes onto the field. */
export const dryAtFirst = (thirst: { side: Side; dry: number } | undefined, side: Side): number | undefined => (thirst?.side === side ? thirst.dry : undefined);

/** At the start of its side's turn: it drinks, or it has gone one more turn without. */
export function drink(state: GameState, u: Unit): void {
  if (state.scenario.thirst?.side !== u.side) return;
  if (drinksAt(state, u)) delete u.dry;
  else u.dry = (u.dry ?? 0) + 1;
}
