// Morale: a unit that is hit hard tests its nerve against its Leadership, and one that fails is pinned, falls back or
// runs. Who the troops are is data: a number for each kind of unit, and one of their own for a few brigades that were
// known for standing, or for not standing. Nothing here knows which war it is.

import { standsFirm } from './bonus';
import { crabOn } from './crab';
import { UNIT_STATS } from './data';
import { dugIn, fights, hasRule, isBoat, manhattan, neighbors, rand, reachableTiles, stepCost, unitAt } from './rules';
import type { GameState, Point, Unit } from './types';
import { lineageOf, veteranStars } from './veterans';

/** A hit has to take this share of the health a unit had to make it test at all. */
export const MORALE_LEAST = 0.2;
/** One that takes this share counts 1 against it. */
export const MORALE_HARD = 0.4;
/** A unit that fails with this much strength (0-100) or less left runs. */
export const ROUT_AT = 30;
/** Routed troops rally when no enemy that can fight is this near. */
export const RALLY_REACH = 3;
/** What a unit loses (0-100) that has to fall back and has nowhere to go. */
export const CORNERED = 10;
/** What standing firm under its commander adds to a unit's Leadership. */
export const FIRM = 2;

/** Brigades with a Leadership of their own, by their lineage (veterans.ts). */
export const KNOWN: Record<string, number> = {
  'union:Iron Brigade': 9,
  'union:The Iron Brigade': 9,
  'union:Black Hat Brigade': 9,
  'union:Irish Brigade': 9,
  'union:Vermont Brigade': 9,
  'union:U.S. Regulars': 9,
  'union:The Regulars': 9,
  'union:Lightning Brigade': 9,
  'confederate:Stonewall Brigade': 9,
  'confederate:Texas Brigade': 9,
  'confederate:Orphan Brigade': 9,
  'confederate:The Orphan Brigade': 9,
  'confederate:Louisiana Tigers': 9,
  'confederate:VMI Cadets': 8,
  'confederate:Georgia Militia': 5,
  'confederate:N.C. Junior Reserves': 5,
};

/** Whether units test their nerve in this battle. Not in a lesson, where every step is set, nor where history is shown as it went. */
export const hasMorale = (state: GameState): boolean => hasRule(state, 'morale') && !state.scenario.tutorial && !state.scenario.asItWas;

/** A unit's Leadership, 2 to 12, as its card shows it. 0 for one that never tests: ships, and those who do not fight. */
export function leadershipOf(state: GameState, u: Pick<Unit, 'side' | 'name' | 'type'>): number {
  const usual = UNIT_STATS[u.type].leadership;
  if (!usual) return 0;
  const k = lineageOf(u);
  const own = k ? KNOWN[k] : undefined;
  // a brigade known for its nerve had it from its first day; the others of a raw army have yet to find theirs
  return own ?? Math.max(2, usual - (state.scenario.raw ?? 0));
}

/** What counts for or against a unit when it tests, each with its reason, for whoever wants to know why. */
export function moraleMods(state: GameState, defender: Unit, share: number): { n: number; why: string }[] {
  const beside = neighbors(state, defender.x, defender.y).map((p) => unitAt(state, p.x, p.y)).filter((u): u is Unit => !!u && fights(u) && !u.routed);
  const stars = veteranStars(state, defender);
  return [
    ...(share >= MORALE_HARD ? [{ n: -1, why: 'a heavy blow' }] : []),
    ...(beside.filter((u) => u.side !== defender.side).length >= 2 ? [{ n: -1, why: 'enemies on two sides' }] : []),
    ...(beside.some((u) => u.side === defender.side) ? [{ n: 1, why: 'friends beside it' }] : []),
    ...(stars ? [{ n: stars, why: stars > 1 ? 'veteran stars' : 'a veteran star' }] : []),
    ...(standsFirm(state, defender) ? [{ n: FIRM, why: 'stands firm' }] : []),
  ];
}

/**
 * What two dice must not exceed for `defender` to hold after a hit that took `damage` of the `before` it had (0-100).
 * Null when it does not test: the hit was light, or it is behind works, a ship, or already running.
 */
export function moraleNeeds(state: GameState, defender: Unit, damage: number, before: number): number | null {
  if (!hasMorale(state) || before <= 0 || damage >= before || defender.routed || isBoat(defender) || dugIn(state, defender)) return null;
  const leadership = leadershipOf(state, defender);
  const share = damage / before;
  if (!leadership || share < MORALE_LEAST) return null;
  return leadership + moraleMods(state, defender, share).reduce((sum, m) => sum + m.n, 0);
}

/** The chance, 0-1, that two dice come to `needs` or less. */
export function holdChance(needs: number): number {
  let ways = 0;
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b <= needs) ways++;
  return ways / 36;
}

export type MoraleResult = 'held' | 'pinned' | 'back' | 'cornered' | 'routed';

/** What becomes of a unit that fails, by how much it has left and where the blow came from. */
export const failsAs = (attackerAt: Point, defender: Point, left: number): 'pinned' | 'back' | 'routed' =>
  left <= ROUT_AT ? 'routed' : manhattan(attackerAt, defender) === 1 ? 'back' : 'pinned';

/** A test that was made: the dice, what they had to stay under, and what came of it. */
export interface MoraleOutcome {
  dice: [number, number];
  needs: number;
  result: MoraleResult;
  /** Where it stood, and where it went to, if it gave ground. */
  from?: Point;
  to?: Point;
  /** What it lost for having nowhere to go. */
  loss?: number;
}

const foes = (state: GameState, u: Unit): Unit[] => state.units.filter((e) => e.side !== u.side && fights(e) && !e.routed);
const nearestFoe = (state: GameState, u: Unit, at: Point): number => Math.min(99, ...foes(state, u).map((e) => manhattan(e, at)));

/** The tile a unit falls back to from `attackerAt`: one step, away from the blow. Null if there is none. */
export function fallBackTile(state: GameState, defender: Unit, attackerAt: Point): Point | null {
  const straight = { x: defender.x * 2 - attackerAt.x, y: defender.y * 2 - attackerAt.y };
  const free = neighbors(state, defender.x, defender.y).filter(
    (p) => manhattan(p, attackerAt) > manhattan(defender, attackerAt) && !unitAt(state, p.x, p.y) && !crabOn(state, p.x, p.y) && isFinite(stepCost(state, defender.type, defender, p)),
  );
  // out of the enemy's reach first, then straight back, then toward where it came from
  const rank = (p: Point) => foes(state, defender).filter((e) => manhattan(e, p) === 1).length * 100 + (p.x === straight.x && p.y === straight.y ? 0 : 10) + Math.min(9, manhattan(p, defender.home));
  return free.sort((a, b) => rank(a) - rank(b))[0] ?? null;
}

/** Where a routed unit runs to: as far from the enemy as its move takes it, and toward where it came from. */
export function fleeTile(state: GameState, u: Unit): Point {
  let best: Point = { x: u.x, y: u.y };
  let most = nearestFoe(state, u, u) * 100 - manhattan(u, u.home);
  for (const n of reachableTiles(state, u).values()) {
    const score = nearestFoe(state, u, n) * 100 - manhattan(n, u.home);
    if (score > most) [best, most] = [{ x: n.x, y: n.y }, score];
  }
  return best;
}

/** Whether routed troops find their feet again: nobody who can fight is near them. */
export const rallies = (state: GameState, u: Unit): boolean => nearestFoe(state, u, u) > RALLY_REACH;

/** It runs, and all its orders are forgotten. */
function rout(state: GameState, u: Unit): Point {
  delete u.pinned;
  delete u.guard;
  delete u.march;
  delete u.via;
  delete u.line;
  delete u.taking;
  u.routed = true;
  const to = fleeTile(state, u);
  u.x = to.x;
  u.y = to.y;
  return to;
}

/**
 * The test itself, after a hit and whatever was fired back. `before` is the health the defender had. It rolls only if
 * there is something to test, so a battle without the rule draws no luck for it.
 */
export function testMorale(state: GameState, attacker: Unit, defender: Unit, damage: number, before: number): MoraleOutcome | null {
  if (defender.hp <= 0 || attacker.hp <= 0) return null;
  const needs = moraleNeeds(state, defender, damage, before);
  if (needs === null) return null;
  const dice: [number, number] = [1 + Math.floor(rand(state) * 6), 1 + Math.floor(rand(state) * 6)];
  if (dice[0] + dice[1] <= needs) return { dice, needs, result: 'held' };
  const from = { x: defender.x, y: defender.y };
  const kind = failsAs(attacker, defender, defender.hp);
  if (kind === 'routed') return { dice, needs, result: 'routed', from, to: rout(state, defender) };
  if (kind === 'pinned') {
    defender.pinned = true;
    return { dice, needs, result: 'pinned' };
  }
  const to = fallBackTile(state, defender, attacker);
  if (!to) {
    const loss = Math.min(defender.hp, CORNERED);
    defender.hp -= loss;
    return { dice, needs, result: 'cornered', loss };
  }
  defender.x = to.x;
  defender.y = to.y;
  delete defender.taking;
  return { dice, needs, result: 'back', from, to };
}

/** At the start of a side's turn: its routed units rally, or run on and do nothing else. */
export function routedTurn(state: GameState, side: Unit['side']): { fled: { id: string; from: Point; to: Point }[]; rallied: string[] } {
  const fled: { id: string; from: Point; to: Point }[] = [];
  const rallied: string[] = [];
  for (const u of state.units) {
    if (u.side !== side || !u.routed) continue;
    if (rallies(state, u)) {
      delete u.routed;
      rallied.push(u.id);
      state.log.push(`${u.name} rallies.`);
      continue;
    }
    const from = { x: u.x, y: u.y };
    const to = rout(state, u);
    u.moved = u.acted = true;
    if (to.x !== from.x || to.y !== from.y) fled.push({ id: u.id, from, to });
  }
  return { fled, rallied };
}

/** What an attack may do to its target's nerve, for the forecast: the chance that it fails, least and most, and what failing means. */
export function moraleForecast(state: GameState, attackerAt: Point, defender: Unit, minDamage: number, maxDamage: number): { least: number; most: number; as: 'pinned' | 'back' | 'routed' } | null {
  const odds = (damage: number) => {
    const needs = moraleNeeds(state, defender, damage, defender.hp);
    return needs === null ? 0 : 1 - holdChance(needs);
  };
  const [least, most] = [odds(minDamage), odds(maxDamage)];
  if (!most) return null;
  return { least, most, as: failsAs(attackerAt, defender, defender.hp - Math.min(defender.hp - 1, maxDamage)) };
}
