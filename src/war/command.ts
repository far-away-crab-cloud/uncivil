// Who commanded whom: the army, corps and division of every unit, by battle id.

import { sameMan } from '../engine/bonus';
import { inPersonWith } from '../engine/history';
import type { Character, GameState, Point, Unit } from '../engine/types';
import { COMMANDS } from '@setting/scenario/chains';
import { successors, type Command, type Succession } from './commandShape';

export { COMMANDS };

/** Stars over a commander: one for a brigade, two for a division, three for a corps, four for an army. */
export { army, corps, div, successors, type Command, type Stars, type Succession } from './commandShape';


/** The commanders over a unit, from the army down. */
export function chainOver(state: GameState, unitId: string): Command[] {
  const find = (list: Command[]): Command[] | null => {
    for (const c of list) {
      if (c.units.includes(unitId)) return [c];
      const below = find(c.under);
      if (below) return [c, ...below];
    }
    return null;
  };
  return find(COMMANDS[state.scenario.id] ?? []) ?? [];
}

/** The latest change of command so far, if any. */
const takenOver = (state: GameState, c: Command): Succession | undefined => successors(c).filter((s) => state.firedEvents.has(s.event)).pop();

/** Whoever is in command now. */
export const leaderOf = (state: GameState, c: Command): string => takenOver(state, c)?.leader ?? c.leader;

/** E.g. "V Corps (Warren)", or just "Pickett's Division" when the name says it all. */
export function title(state: GameState, c: Command): string {
  const leader = leaderOf(state, c);
  return c.name.startsWith(`${leader}'s `) ? c.name : `${c.name} (${leader})`;
}

/** The corps and division a unit belongs to, or its army if it has neither. */
export const belongsTo = (state: GameState, unitId: string): string => commandLine(state, unitId).text;

/** The same line, and where in it each commander is named. */
export function commandLine(state: GameState, unitId: string): { text: string; names: { name: string; at: number }[] } {
  const chain = chainOver(state, unitId);
  const below = chain.filter((c) => c.stars < 4);
  let text = '';
  const names: { name: string; at: number }[] = [];
  for (const c of below.length ? below : chain) {
    if (text) text += '  ·  ';
    const words = title(state, c);
    const name = leaderOf(state, c);
    names.push({ name, at: text.length + (words.startsWith(`${name}'s `) ? 0 : words.lastIndexOf(`(${name})`) + 1) });
    text += words;
  }
  return { text, names };
}

/** The ids of all the units under a commander, however far down. */
export const everyUnit = (c: Command): string[] => [...c.units, ...c.under.flatMap(everyUnit)];

/** Where a commander is: a unit they are with, a tile, or null if not on the field. */
export function seatOf(state: GameState, c: Command): Unit | Point | null {
  if (c.at === 'away' || (c.from && !state.firedEvents.has(c.from)) || (c.until && state.firedEvents.has(c.until))) return null;
  const present = (list: string[]) => list.map((id) => state.units.find((u) => u.id === id)).filter((u): u is Unit => !!u);
  if (Array.isArray(c.at)) return present(c.at)[0] ?? null;
  if (c.at) return takenOver(state, c)?.at || c.at;
  const own = present(c.units)[0];
  if (own || !c.under.length) return own ?? null;
  // leave the division commanders their own units where there are enough to go round
  const divisions = c.under.map((d) => present(everyUnit(d))).filter((d) => d.length);
  return divisions.find((d) => d.length > 1)?.[1] ?? divisions[0]?.[0] ?? null;
}

/** The unit that a commander of `u` is with, if he is on the field: his own, or the one that the stars of his command are on. */
export function standsWith(state: GameState, ch: Character, u: Unit): Unit | undefined {
  const own = state.units.find((k) => k.id === ch.at || inPersonWith(state.scenario, k)?.id === ch.id);
  if (own) return own;
  if (ch.at) return undefined; // somewhere without a unit
  for (const c of chainOver(state, u.id)) {
    const seat = sameMan(leaderOf(state, c), ch.name) ? seatOf(state, c) : null;
    if (seat && 'id' in seat) return seat as Unit;
  }
  return undefined;
}
