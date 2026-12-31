// Facing: every unit that fights on land has a front. An enemy beside it at its side hits harder, one behind it
// harder still and without being fired back at, and both shake its nerve (morale.ts). A unit turns on its own side's
// turn: toward whom it attacks, the way the player says, or by itself toward the nearest enemy. On the enemy's turn it
// turns once, to face the first that attacks it: its side and rear are open only to those who come after.

import { dugIn, fights, hasRule, isBoat, isUnready, manhattan, attackRange } from './rules';
import type { GameState, Point, Unit } from './types';
import { can } from './kinds';

export type Facing = 'n' | 'e' | 's' | 'w';
export const FACINGS: readonly Facing[] = ['n', 'e', 's', 'w'];
const VEC: Record<Facing, Point> = { n: { x: 0, y: -1 }, e: { x: 1, y: 0 }, s: { x: 0, y: 1 }, w: { x: -1, y: 0 } };
/** As the player reads it: north is the top of the map. */
export const FACING_WORD: Record<Facing, string> = { n: 'north', e: 'east', s: 'south', w: 'west' };
/** The edge of the map that is, as it lies on the screen. */
export const FACING_EDGE: Record<Facing, string> = { n: 'top', e: 'right', s: 'bottom', w: 'left' };
export const OPPOSITE: Record<Facing, Facing> = { n: 's', e: 'w', s: 'n', w: 'e' };

/** How much more damage an attack from beside the unit does at its side, and behind it. */
export const SIDE_DAMAGE = 0.15;
export const REAR_DAMAGE = 0.3;
/** What each takes off its Nerve when it makes a nerve check, and what fire from behind it at a distance does. */
export const SIDE_NERVE = 1;
export const REAR_NERVE = 2;
export const FAR_REAR_NERVE = 1;
/** How near an enemy must be for a unit to turn toward him by itself. */
export const SIGHT = 3;

/** There is none in a lesson, nor where history is shown as it went. */
export const hasFacing = (state: GameState): boolean => hasRule(state, 'facing') && !state.scenario.tutorial && !state.scenario.asItWas;

/** Whether this unit has a front at all: ships, and those who do not fight, have none. */
export const faces = (u: Pick<Unit, 'type'>): boolean => fights(u) && !isBoat(u);

/** The way from one tile toward another: along the longer of the two distances. Where they are equal, `keep` if it is one of the two, or else across. */
export function toward(from: Point, to: Point, keep?: Facing): Facing | undefined {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  if (!dx && !dy) return keep;
  const across: Facing = dx > 0 ? 'e' : 'w';
  const along: Facing = dy > 0 ? 's' : 'n';
  if (Math.abs(dx) === Math.abs(dy)) return keep === across || keep === along ? keep : across;
  return Math.abs(dx) > Math.abs(dy) ? across : along;
}

/** Where `from` lies as a unit facing `facing` at `at` sees it. On a diagonal it is the milder of the two. */
export function quarter(at: Point, facing: Facing, from: Point): 'front' | 'side' | 'rear' {
  const f = VEC[facing];
  const dx = from.x - at.x;
  const dy = from.y - at.y;
  const ahead = dx * f.x + dy * f.y;
  const aside = Math.abs(dx * f.y - dy * f.x);
  if (ahead > 0 && ahead >= aside) return 'front';
  return ahead < 0 && -ahead > aside ? 'rear' : 'side';
}

export type Angle = 'side' | 'rear' | 'far rear';

/** Whether it has a side and a rear at all: not ships, those who do not fight, troops in a square, a fort, earthworks or a sunken road, or the routed. */
const hasRear = (state: GameState, u: Unit): boolean => !!u.facing && hasFacing(state) && faces(u) && !u.square && !u.routed && !dugIn(state, u);

/**
 * Whether the unit will turn to face an attack from `from`: it does so once in a turn, at the first attack by an enemy beside it,
 * whatever that does to it. Fire from farther off turns nobody, and does not use the turn up. Not while it is stunned, pinned, or
 * not ready for an attack (Scenario.unready): those are taken as they stand. With no `from`, whether it would turn to an enemy beside it.
 */
export const turnsToFace = (state: GameState, u: Unit, from?: Point): boolean =>
  hasRear(state, u) &&
  !state.scenario.oldFront &&
  !u.faced &&
  !u.stunned &&
  !u.shaken &&
  !isUnready(state, u) &&
  (state.scenario.oldPivot || (!u.pinned && (!from || manhattan(from, u) === 1)));

/** How an attack from `from` would come at the defender if it stood as it stands now, and did not turn. */
export function angleAsItStands(state: GameState, from: Point, defender: Unit): Angle | null {
  if (!hasRear(state, defender)) return null;
  const q = quarter(defender, defender.facing!, from);
  if (manhattan(from, defender) === 1) return q === 'front' ? null : q;
  return q === 'rear' ? 'far rear' : null;
}

/**
 * How an attack from `from` comes at the defender, where that matters: at its side or from behind, by an enemy beside
 * it, or from behind at a distance. Null from the front, for a unit that will turn to face it (turnsToFace: an enemy beside it), and for
 * those with no rear to turn: ships, those who do not fight, troops in a fort, earthworks or a sunken road, and the routed.
 */
export function angleOf(state: GameState, from: Point, defender: Unit): Angle | null {
  return turnsToFace(state, defender, from) ? null : angleAsItStands(state, from, defender);
}

/** An attack from `from` is about to fall on the unit: if it still can this turn, it turns to face it. True if it did. */
export function meetAttack(state: GameState, from: Point, defender: Unit): boolean {
  if (!turnsToFace(state, defender, from)) return false;
  defender.facing = toward(defender, from, defender.facing) ?? defender.facing;
  defender.faced = true;
  return true;
}

/**
 * Cavalry on horseback gets this many times the damage that others get at a side and from behind: it alone is fast enough to ride
 * round a line, and from the front it is the weakest thing to send at infantry. Not in a replay from before it did (Scenario.oldRide).
 */
export const CAVALRY_ANGLE = 2;

/**
 * A kind that is strong to its front, a hedge of pikes, takes this much less from an attack out of the tile before it. It cannot
 * turn its pikes, so an attack at its side or from behind gets the bonus once more.
 */
export const FRONT_CUT = 0.3;

/** How much more damage an attack by this unit does at a side, or from behind: 0.15 is 15% more. */
export const angleBonus = (state: GameState, attacker: Pick<Unit, 'type'>, angle: 'side' | 'rear', defender?: Pick<Unit, 'type'>): number =>
  (angle === 'rear' ? REAR_DAMAGE : SIDE_DAMAGE) * ((can(attacker.type, 'rides') && !state.scenario.oldRide ? CAVALRY_ANGLE : 1) + (defender && can(defender.type, 'frontStrong') ? 1 : 0));

/** Whether an attack from `from` meets the front of a kind that is strong there: it has a front, and the attacker stands in the tile before it, or will once it has turned to face him. */
export const meetsPikes = (state: GameState, from: Point, defender: Unit): boolean =>
  can(defender.type, 'frontStrong') && hasRear(state, defender) && manhattan(from, defender) === 1 && (turnsToFace(state, defender, from) || quarter(defender, defender.facing!, from) === 'front');

/** What an attack by `attacker`, from where it stands, does more: damage, as a factor. */
export function angleDamage(state: GameState, attacker: Point & Pick<Unit, 'type'>, defender: Unit): number {
  const a = angleOf(state, attacker, defender);
  if (a === 'rear' || a === 'side') return 1 + angleBonus(state, attacker, a, defender);
  return meetsPikes(state, attacker, defender) ? 1 - FRONT_CUT : 1;
}

/** What it takes off the defender's Nerve, and what to call it. */
export function angleNerve(state: GameState, from: Point, defender: Unit): { n: number; why: string } | null {
  const a = angleOf(state, from, defender);
  if (a === 'rear') return { n: -REAR_NERVE, why: 'attacked from behind' };
  if (a === 'side') return { n: -SIDE_NERVE, why: 'attacked at its side' };
  return a === 'far rear' ? { n: -FAR_REAR_NERVE, why: 'fired on from behind' } : null;
}

/** The nearest enemy that fights and is not running, no more than `within` tiles away. Of two as near, the first on the roster. */
function nearestFoe(state: GameState, u: Unit, within: number): Unit | undefined {
  let best: Unit | undefined;
  for (const e of state.units) {
    if (e.side === u.side || !fights(e) || e.routed) continue;
    const d = manhattan(e, u);
    if (d <= within && (!best || d < manhattan(best, u))) best = e;
  }
  return best;
}

/**
 * The way a unit standing at `at` had better face, where that is not the way it turns by itself (toward the nearest
 * enemy): the one that leaves the fewest enemies within SIGHT tiles at its side and rear. One beside it counts three
 * times one farther off, and one behind twice one at the side. Undefined when turning by itself is as good.
 */
export function safestFacing(state: GameState, u: Unit, at: Point): Facing | undefined {
  if (!hasFacing(state) || !faces(u)) return undefined;
  const foes = state.units.filter((e) => e.side !== u.side && fights(e) && !e.routed && manhattan(e, at) <= SIGHT);
  if (foes.length < 2) return undefined;
  const cost = (f: Facing) => foes.reduce((sum, e) => sum + (manhattan(e, at) === 1 ? 3 : 1) * { front: 0, side: 1, rear: 2 }[quarter(at, f, e)], 0);
  const nearest = foes.reduce((a, b) => (manhattan(b, at) < manhattan(a, at) ? b : a));
  const usual = toward(at, nearest, u.facing) ?? u.facing;
  const best = FACINGS.reduce((a, b) => (cost(b) < cost(a) ? b : a), usual ?? FACINGS[0]);
  return best === usual ? undefined : best;
}

/** Turn the unit toward the nearest enemy within `within` tiles. False if there is none. */
export function faceFoe(state: GameState, u: Unit, within = SIGHT): boolean {
  const foe = faces(u) ? nearestFoe(state, u, within) : undefined;
  if (!foe) return false;
  u.facing = toward(u, foe, u.facing) ?? u.facing;
  return true;
}

/**
 * A unit has done what it was told: which way it faces now. Toward the enemy it attacked, where he stood; or as it
 * was told (`face`); or, by itself, toward the nearest enemy within SIGHT tiles, and with none so near, the way it came.
 */
export function settleFacing(state: GameState, u: Unit, cameFrom: Point, face?: Facing, target?: Point): void {
  if (!hasFacing(state) || !faces(u)) return;
  if (target) u.facing = toward(u, target, u.facing) ?? u.facing;
  else if (face) u.facing = face;
  else if (!faceFoe(state, u)) u.facing = toward(cameFrom, u, u.facing) ?? u.facing;
}

/** A unit comes on the field, or rallies: it faces the nearest enemy, however far, and with none on the field the middle of the map. */
export function faceAtFirst(state: GameState, u: Unit): void {
  if (!hasFacing(state) || !faces(u)) return;
  if (faceFoe(state, u, Infinity)) return;
  const { width, height } = state.scenario;
  u.facing = toward(u, { x: (width - 1) / 2, y: (height - 1) / 2 }, u.facing) ?? 'e';
}

/** The battle begins: everybody faces the enemy. */
export function faceAll(state: GameState): void {
  for (const u of state.units) faceAtFirst(state, u);
}

/** A side's turn ends: its units on guard turn toward the nearest enemy in their range, or within SIGHT tiles if that is more. */
export function guardsFace(state: GameState): void {
  if (!hasFacing(state)) return;
  for (const u of state.units) if (u.side === state.active && u.guard) faceFoe(state, u, Math.max(SIGHT, attackRange(state, u, u).max));
}
