// A commander falls: everybody under them makes a nerve check at once.
// Only a commander who is on the map with a unit of their own can fall. morale.ts has the nerve itself.

import { commanderOf } from './bonus';
import { can } from './kinds';
import { hasMorale, holdChance, nerveOf, runs } from './morale';
import { checkVictory, isBoat, manhattan, rand, resetAbandonedCaptures } from './rules';
import type { Character, GameState, Point, Unit } from './types';

/** Who fails the check this near to the commander has seen it, and runs. Farther off they have only heard, and are pinned. */
export const SAW_IT = 3;

/** What came of it when a commander fell: the ids of the units that made the check, by how they did. */
export interface Fall {
  name: string;
  /** Their unit was destroyed. Otherwise it was routed. */
  dead: boolean;
  /** The whole army made the check, not only the units they led. */
  whole: boolean;
  held: string[];
  pinned: string[];
  routed: string[];
  /** By which tiles those of them ran who had somewhere to go. */
  ran: { id: string; from: Point; path: Point[] }[];
}

const hasFalls = (state: GameState): boolean => !state.scenario.noFalls && !state.scenario.oldFall && hasMorale(state);

/**
 * The commander who is on the map with this unit: the first of those they lead, and led by them by name. A name that leads
 * several units ("Driver of the elephants") is a post that many men hold, and none of them is missed by the rest.
 */
export function fallsWith(state: GameState, u: Unit): Character | undefined {
  if (!hasFalls(state)) return undefined;
  const sc = state.scenario;
  const theirs = sc.characters.filter((c) => c.side === u.side && c.units?.[0] === u.id);
  // a leader may be written with a rank before the name
  const named = (v: { leader: string }, name: string) => v.leader.startsWith(name) || v.leader.endsWith(` ${name}`);
  const alone = (name: string) => [...sc.units, ...sc.reinforcements.flatMap((r) => r.units)].filter((v) => v.side === u.side && named(v, name)).length === 1;
  return theirs.find((c) => c.inPerson) ?? theirs.find((c) => named(u, c.name) && alone(c.name));
}

/** Whether the whole army looks to this commander: a king, or a hero. */
const leadsAll = (u: Unit, c: Character): boolean => !!c.king || can(u.type, 'inspires');

/** The units that make a nerve check if this one, with its commander, is destroyed or routed. */
export function shakenBy(state: GameState, u: Unit): Unit[] {
  const c = fallsWith(state, u);
  if (!c) return [];
  const all = leadsAll(u, c);
  return state.units.filter((v) => v.id !== u.id && v.side === u.side && v.hp > 0 && !v.routed && !isBoat(v) && nerveOf(state, v) > 0 && (all || commanderOf(state, v)?.id === c.id));
}

interface Standing extends Point { unit: Unit; who: Character }

/** The commanders on the map before an attack, and where each stands. */
export const commandersNow = (state: GameState): Standing[] =>
  state.units.flatMap((unit) => {
    const who = unit.routed ? undefined : fallsWith(state, unit);
    return who ? [{ unit, who, x: unit.x, y: unit.y }] : [];
  });

/** The nerve checks for each commander of `before` whose unit has been destroyed or routed since. */
export function commandersFall(state: GameState, before: Standing[]): Fall[] {
  const falls: Fall[] = [];
  const waiting = [...before];
  for (;;) {
    // a unit that runs for this sets off no more checks, unless it has a commander of its own with it
    const i = waiting.findIndex((b) => b.unit.hp <= 0 || b.unit.routed);
    if (i < 0 || state.result) return falls;
    const [{ unit, who, x, y }] = waiting.splice(i, 1);
    const fall: Fall = { name: who.name, dead: unit.hp <= 0, whole: leadsAll(unit, who), held: [], pinned: [], routed: [], ran: [] };
    const runners: string[] = [];
    for (const u of shakenBy(state, unit)) {
      if (rand(state) < holdChance(nerveOf(state, u))) fall.held.push(u.id);
      else if (manhattan(u, { x, y }) <= SAW_IT) {
        const { off, trampled, from, path } = runs(state, u);
        fall.routed.push(u.id);
        if (from && path) fall.ran.push({ id: u.id, from, path });
        if (u.side === state.active) u.moved = u.acted = true;
        if (off) runners.push(`${u.name} is routed from ${off}. Nobody can take it before the turn ends.`);
        for (const t of trampled ?? []) runners.push(`${u.name} runs through ${state.units.find((v) => v.id === t.id)?.name ?? 'its own side'}: -${t.loss}%`);
      } else {
        // it costs a turn of moving: this one, or the next for a unit that has already had this one
        if (u.side === state.active && (u.moved || u.acted) && !u.pinned) u.pinnedNext = true;
        u.pinned = true;
        fall.pinned.push(u.id);
      }
    }
    if (!fall.held.length && !fall.pinned.length && !fall.routed.length) continue;
    falls.push(fall);
    state.log.push(`${fallSaid(fall)} ${fall.whole ? 'The whole army makes a nerve check' : 'Their units make a nerve check'}: ${fall.held.length} hold, ${fall.pinned.length} pinned, ${fall.routed.length} routed.`, ...runners);
    resetAbandonedCaptures(state);
    checkVictory(state);
  }
}

export const fallSaid = (f: Fall): string => (f.dead ? `${f.name} has fallen.` : `${f.name} has fled.`);
