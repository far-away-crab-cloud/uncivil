// What the commander decides for the whole army at once, anew before every move, as nobody knows how the last one will end: who leaves his
// post to save a place, who of the riders gets down to take one, which worn unit is relieved and by whom, and when a breach is wide enough.
// Each looks at all of his units together. A unit only asks here what has been decided for it (ai.ts). TACTICS.md says what each does.

import type { UnitAction } from './actions';
import { inLine, sum } from './commander';
import { UNIT_STATS } from './data';
import { can } from './kinds';
import { keeps } from './morale';
import { dugIn, fights, key, manhattan, reachableTiles, terrainAt, unitAt } from './rules';
import { distanceField, threatAt } from './ai';
import type { AIOrder, GameState, Objective, Point, Side, Unit } from './types';
import { getsDown, tilesWithin, workTiles } from './works';
/** How near an enemy that can capture must come to a place the side has to keep before its other units go to help. */
export const HELP_ALARM = 2;
/** From how far off a unit with a post of its own goes to help. Below 0, nobody does: for measuring what it changes. */
export let HELP_REACH = 6;
export const setHelpReach = (v: number) => { HELP_REACH = v; };
/** How far from the place those who came to help spread out, to get at whoever threatens it. */
export const HELP_ROOM = 2;

/** How many times as strong as those who threaten it the ones are who come to help, and how many come at the least, where there are as many. */
export const HELP_ODDS = 2;
const HELP_FEW = 2;

/**
 * The place this unit leaves its post to fight for: one its side has to keep, with an enemy who could take it standing
 * on it or within HELP_ALARM tiles, and no more than HELP_REACH tiles from here. Not a unit with an enemy of its own
 * to mind, at its post or beside it; not one in a fort or works, which leaves them only for an enemy at the foot of
 * the place (RALLY_RANGE); not guns. It goes back to its order when the enemy is gone from there. The commander sends
 * the nearest, and no more than it takes: the others keep their posts.
 */
export function placeToHelp(state: GameState, u: Unit): Objective | null {
  const places = state.objectives.filter((o) => o.owner === u.side && o.capturedBy !== u.side);
  if (!places.length || !canHelp(state, u)) return null;
  const foes = state.units.filter((e) => e.side !== u.side && fights(e) && !e.routed);
  const sent = new Set<Unit>();
  for (const place of places) {
    if (!foes.some((e) => (place.unit || UNIT_STATS[e.type].canCapture) && manhattan(e, place) <= HELP_ALARM)) continue;
    const able = state.units.filter((v) => v.side === u.side && !sent.has(v) && manhattan(v, place) <= HELP_REACH && canHelp(state, v) && !mindsHisOwn(v, place, foes));
    if (!able.includes(u)) continue;
    const near = (v: Unit) => manhattan(v, place);
    const need = sum(foes.filter((e) => near(e) <= HELP_ROOM + 1)) * HELP_ODDS - sum(state.units.filter((v) => v.side === u.side && fights(v) && !v.routed && near(v) <= HELP_ROOM && !able.includes(v)));
    let there = 0;
    for (const [n, v] of able.sort((a, b) => near(a) - near(b) || (a.id < b.id ? -1 : 1)).entries()) {
      if (there >= need && n >= HELP_FEW) break;
      if (v === u) return place;
      sent.add(v);
      there += sum([v]);
    }
  }
  return null;
}
const canHelp = (state: GameState, u: Unit): boolean => (u.order.kind === 'hold' || u.order.kind === 'defend') && inLine(u) && !keeps(state, u) && !dugIn(state, u);
/** Whether he has an enemy of his own: whoever is near the place is what he would go for, but anyone else near his post, or beside him, is his to mind. */
function mindsHisOwn(u: Unit, place: Point, foes: Unit[]): boolean {
  const o = u.order as AIOrder & { kind: 'hold' | 'defend' };
  const post = o.kind === 'hold' ? u.home : o;
  return foes.some((e) => manhattan(e, place) > HELP_ROOM + 1 && (manhattan(e, post) <= o.radius + 2 || manhattan(e, u) <= 2));
}

/** What riders risk who get down on an objective: this many hundredths of their health for each point of danger there, alone and as part of a strategy. */
export const DARES = 3;
export const DARES_TOGETHER = 5;
/** What a rider would risk on a place, in points of danger for each 100 health, as a part of what he dares: above 1 is too much. */
const risks = (state: GameState, u: Unit, o: Point): number => (threatAt(state, u, o) * 100) / u.hp / (state.designs?.[u.side]?.tasks[u.id]?.as === 'flank' ? DARES_TOGETHER : DARES);
/** Which of those who could be there now gets off his horse on a place to take: the one who risks the least, or nobody. `may` says who is free to, by his orders. */
export function getsDownOn(state: GameState, side: Side, o: Point, may: (u: Unit) => boolean): Unit | undefined {
  return state.units
    .filter((u) => u.side === side && !u.acted && !u.routed && !!UNIT_STATS[u.type].afoot && manhattan(u, o) <= UNIT_STATS[u.type].move && may(u) && reachableTiles(state, u).has(key(o.x, o.y)) && workTiles(state, u, o, 'dismount').length > 0)
    .map((u) => ({ u, n: risks(state, u, o) }))
    .filter((x) => x.n <= 1)
    .sort((a, b) => a.n - b.n || (a.u.id < b.u.id ? -1 : 1))[0]?.u;
}

/** A unit at this much health or less, in the front line, is relieved by one that has at least RELIEF_GAIN more. */
const RELIEF_AT = 60;
const RELIEF_GAIN = 25;

/**
 * Lines that change places (works.ts): once a worn unit in the front line has done what it could this turn, a fresher one that can
 * get up behind it, and is in no fight of its own, takes its place. The worst hurt first, and by the freshest there is.
 */
export function relieveTheWorn(state: GameState, mine: Unit[]): UnitAction | null {
  const fresh = mine.filter((u) => can(u.type, 'relieves') && !u.routed);
  if (!fresh.length) return null;
  const foes = state.units.filter((e) => e.side !== state.active).filter(fights);
  const engaged = (u: Point) => foes.some((e) => manhattan(e, u) === 1);
  const tired = state.units.filter((v) => v.side === state.active && v.acted && can(v.type, 'relieves') && v.hp <= RELIEF_AT && engaged(v)).sort((a, b) => a.hp - b.hp);
  for (const v of tired)
    for (const u of fresh.filter((w) => w.hp >= v.hp + RELIEF_GAIN && !engaged(w)).sort((a, b) => b.hp - a.hp || manhattan(a, v) - manhattan(b, v))) {
      const from = [...reachableTiles(state, u).values()]
        .filter((p) => (unitAt(state, p.x, p.y)?.id ?? u.id) === u.id && !engaged(p) && workTiles(state, u, p, 'relieve').some((w) => w.x === v.x && w.y === v.y))
        .sort((a, b) => manhattan(a, u) - manhattan(b, u))[0];
      if (from) return { unitId: u.id, to: { x: from.x, y: from.y }, then: 'work', work: 'relieve', at: { x: v.x, y: v.y } };
    }
  return null;
}

/** How many of its men each tile of a breach lets through before the hole has to be wider, and how wide it ever has to be. */
const MEN_A_BREACH = 3;
const WIDE_BREACH = 3;

/**
 * Whether the hole in the wall in front of a unit that throws is wide enough: there is one, with a tile for every MEN_A_BREACH units of its
 * side that are close by and still outside. Then its stones are better spent on whoever stands behind it.
 */
export function breachWide(state: GameState, u: Unit): boolean {
  const holes = tilesWithin(state, u, UNIT_STATS[u.type].maxRange + 1).filter((p) => terrainAt(state, p.x, p.y) === 'breach');
  if (!holes.length) return false;
  const near = state.units.filter((v) => v.side === u.side && !v.routed && (UNIT_STATS[v.type].canCapture || v.carries) && holes.some((p) => manhattan(v, p) <= UNIT_STATS[v.type].move + 1));
  const foot = near.find((v) => !v.carries)?.type;
  const goals = state.objectives.filter((o) => o.capturedBy === u.side && o.owner !== u.side);
  // whoever is nearer to what they are after than the hole is has come through it
  const field = foot && goals.length ? distanceField(state, foot, goals) : null;
  const far = (p: Point) => field?.get(key(p.x, p.y)) ?? Infinity;
  const door = Math.min(...holes.map(far));
  const outside = near.filter((v) => v.carries || !field || far(v) >= door).length;
  return holes.length >= Math.min(WIDE_BREACH, Math.ceil(outside / MEN_A_BREACH));
}

/** How much farther than its own move an enemy that can capture is still a threat to a place. */
export const POST_ALARM = 2;

/** Whether an enemy that could take this place is near enough to walk onto it soon: within its move and POST_ALARM tiles more, or within a ride for one who would first have to get off his horse. */
export const threatened = (state: GameState, o: Objective): boolean =>
  state.units.some((e) => e.side === o.capturedBy && e.side !== o.owner && !e.routed && (UNIT_STATS[e.type].canCapture ? manhattan(e, o) <= UNIT_STATS[e.type].move + POST_ALARM : getsDown(state, e) && manhattan(e, o) <= UNIT_STATS[e.type].move));
