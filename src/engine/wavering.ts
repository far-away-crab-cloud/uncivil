// Contingents that stand and watch who is winning (Scenario.wavering). Until they have made up their minds they take no
// orders from anybody and count for neither army, though they defend themselves. On the turn that the battle names, or
// as soon as somebody has attacked one of them, they look at which army has more of its strength left: if it is their
// own they join in, and if not they go over to the other side, or go on watching, as the battle says of them.

import { inLine, shareLeft } from './rules';
import { otherSide } from './sides';
import type { GameState, Scenario, Terrain, Unit } from './types';

export type Contingent = NonNullable<Scenario['wavering']>[number];

export const contingentOf = (sc: Pick<Scenario, 'wavering'>, id: string): Contingent | undefined => sc.wavering?.find((c) => c.units.includes(id));

/** Those who have made up their minds: which, whether they went over to the other side, and their units. */
export interface Mind {
  name: string;
  over: boolean;
  units: string[];
}

const attacked = (state: GameState, c: Contingent): boolean =>
  c.units.some((id) => {
    const u = state.units.find((v) => v.id === id);
    return !u || u.hp < (u.start ?? 100);
  });

/** One of them is in the battle from now on, on this side or that, and is free to do anything. */
function enters(state: GameState, u: Unit, c: Contingent, over: boolean) {
  delete u.waits;
  if (over) {
    // its old commander has no more plans for it
    const old = state.designs?.[u.side];
    if (old) {
      delete old.tasks[u.id];
      delete old.targets?.[u.id];
      if (old.strategy?.who) old.strategy.who = old.strategy.who.filter((id) => id !== u.id);
    }
    u.side = otherSide(u.side);
    if (c.people) u.people = c.people;
    else delete u.people;
  }
  u.order = { kind: 'attack' };
  u.home = { x: u.x, y: u.y };
  if (inLine(u, state.scenario)) state.fielded[u.side] += u.hp;
}

/** A turn begins: whoever has to make up his mind does. */
export function makeUpMinds(state: GameState): Mind[] {
  const minds: Mind[] = [];
  for (const c of state.scenario.wavering ?? []) {
    const them = state.units.filter((u) => u.waits && c.units.includes(u.id));
    if (!them.length) continue;
    const hit = attacked(state, c);
    if (!hit && state.turn < c.decides) continue;
    const { side } = them[0];
    const ahead = shareLeft(state, side) >= shareLeft(state, otherSide(side));
    // those who would only go on watching fight whoever attacks them
    if (!ahead && c.behind === 'watch' && !hit) continue;
    const over = !ahead && c.behind === 'over';
    for (const u of them) enters(state, u, c, over);
    state.log.push(`${c.name} ${over ? c.goes : c.joins}.`);
    minds.push({ name: c.name, over, units: them.map((u) => u.id) });
  }
  return minds;
}

const WITHOUT = new WeakMap<Terrain[][], { where: string; ground: Terrain[][] }>();

/**
 * The battle as the computer's commanders see it: whoever still waits is no one's soldier and no one's enemy, but only a place where
 * nobody can go. So neither side reckons with them, or wakes them. The same state, when there are none.
 */
export function withoutWaiting(state: GameState): GameState {
  if (!state.scenario.wavering) return state;
  const them = state.units.filter((u) => u.waits);
  if (!them.length) return state;
  const where = them.map((u) => `${u.x},${u.y}`).join(' ');
  let made = WITHOUT.get(state.terrain);
  if (made?.where !== where) {
    const ground = state.terrain.map((row) => [...row]);
    for (const u of them) ground[u.y][u.x] = 'water';
    WITHOUT.set(state.terrain, (made = { where, ground }));
  }
  return { ...state, terrain: made.ground, units: state.units.filter((u) => !u.waits) };
}
