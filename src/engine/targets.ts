// Whom to attack. Every attack is weighed in one measure, strength gained less strength lost, where a full unit is worth UNIT_STATS.value:
// the damage, the danger that is gone with it, the reply that a stun saves, and the reply that is taken. On Normal and Hard (`isSharp`)
// the computer also adds up what all its units still to act could do to each enemy, and what the enemy could do to it afterward.
//
// All of it is worked out from the battle as it stands and nothing else, so a battle that was saved and loaded goes on the same way.

import { inPersonWith } from './history';
import { mannerIn } from './manner';
import { believed } from './belief';
import { moveOf } from './bonus';
import { CAPTURE_POINTS, UNIT_STATS } from './data';
import { getDifficulty } from './difficulty';
import { givesTo, moraleForecast } from './morale';
import { attackRange, canCounter, computeDamage, fights, type Forecast, forecast, groundAt, hasFallen, hasPrize, inCannonade, isVital, key, manhattan, nearlyAway, neighbors, onTarget, shareLeft, shielded, strayTiles, stunChance, targetsFrom, unitAt, reachTo } from './rules';
import type { GameState, Objective, Point, Side, Unit } from './types';
import { otherSide } from './sides';
import { isShooter } from './hits';

/** Whether the side to move plans its attacks together and looks at what comes after them: the computer does, but not against a player on Easy. */
export const isSharp = (state: GameState): boolean => !state.quick && (state.active !== state.computer || (state.difficulty ?? getDifficulty()) !== 'easy');

/** The luck of an average shot. */
const LUCK = 4.5;
/** How much of the danger from a unit counts when a part of it is destroyed: it would have hurt us on more turns than one, but might have missed its chance. */
const DANGER = 1.5;
/** Guns hurt without being hurt back. */
const DANGER_FROM_AFAR = 1.4;
/** What it is worth, as a share of a unit's value, to destroy it together with others still to act: with one more, two more, three more. */
const TOGETHER = [0.6, 0.35, 0.15];
/** What it is worth to hit whoever stands on a place that decides the battle now (`decides`). */
export const MATE = 30;
/** The others may not all get there, or be unlucky. */
const TRUST = 0.85;
/** How much of what the enemy could do next turn is held against a place. */
const EXPOSED = 0.35;
/** How much more our losses count when our army is about to break than when it is whole, and the enemy's losses likewise. */
const CARE = 1;
const PRESS_HOME = 0.5;
/** How much more our losses count for a side that wins when time runs out: it need not fight at all. */
const WAITING = 0.4;
/** What a unit that runs is worth, as a share of what is left of it: it is out of the fight, and whoever reaches it destroys it. */
const ROUTED = 0.6;
/** The same, now that it gets away in the turn it is routed, from all but cavalry: most of those rally. */
const ROUTED_AWAY = 0.3;
/** How much of the danger from a unit is gone for a turn when it is pinned, or driven back out of its place. */
const HELD_OFF = 0.3;

const reachCache = new WeakMap<object, Map<string, Set<string>>>();

/** Every tile that this unit could hit on a turn of its own, as if nobody stood in its way. */
export function strikes(state: GameState, u: Unit): Set<string> {
  let perMap = reachCache.get(state.terrain);
  if (!perMap) reachCache.set(state.terrain, (perMap = new Map()));
  const { min, max } = attackRange(state, u, u);
  const move = UNIT_STATS[u.type].indirect ? 0 : moveOf(state, u);
  const id = `${u.type}|${u.x},${u.y}|${move}|${min}-${max}`;
  const known = perMap.get(id);
  if (known) return known;
  const cost = new Map<string, number>([[key(u.x, u.y), 0]]);
  const open: Point[] = [{ x: u.x, y: u.y }];
  for (const p of open) {
    for (const n of neighbors(state, p.x, p.y)) {
      const c = cost.get(key(p.x, p.y))! + groundAt(state, n.x, n.y).cost[u.type];
      if (c > move || c >= (cost.get(key(n.x, n.y)) ?? Infinity)) continue;
      cost.set(key(n.x, n.y), c);
      open.push(n);
    }
  }
  const out = new Set<string>();
  for (const at of cost.keys()) {
    const [x, y] = at.split(',').map(Number);
    for (let dy = -max; dy <= max; dy++)
      for (let dx = -max; dx <= max; dx++) {
        const d = reachTo(state, u, { x: 0, y: 0 }, { x: dx, y: dy });
        if (d >= min && d <= max) out.add(key(x + dx, y + dy));
      }
  }
  perMap.set(id, out);
  return out;
}

/** The damage to expect if `a` came and hit `d` where it stands. */
function blow(state: GameState, a: Unit, d: Unit): number {
  const near = isShooter(a.type) || reachTo(state, a, a, d) <= 1 ? a : { ...a, x: d.x, y: d.y };
  return computeDamage(state, near, a.hp, d, d.hp, LUCK) * onTarget(state, a, d);
}

/** How near an army is to breaking: 0 for a whole one, 1 for one that breaks. An army that never breaks is never near it. */
export function strain(state: GameState, side: Side): number {
  const line = state.scenario.routThreshold[side];
  return line > 0 && !shielded(state, side) && !hasPrize(state, side) && !nearlyAway(state, side) ? Math.min(1, Math.max(0, (1 - shareLeft(state, side)) / (1 - line))) : 0;
}

/**
 * Whether the battle hangs on this place now, as a king in check: it has been taken, or one more turn could take it, and
 * whoever wants it then holds all they need. To take it or to save it nothing costs too much ("if you can mate the
 * king it doesn't matter what it costs you").
 */
export function decides(state: GameState, o: Objective): boolean {
  // (a unit decides it when it might be killed: `mates` asks that of every unit whose loss loses the battle)
  if (o.unit || (!hasFallen(state, o) && o.capturePoints > CAPTURE_POINTS / 2)) return false;
  if (!state.scenario.needsAll?.includes(o.capturedBy)) return true;
  return state.objectives.every((q) => q === o || q.capturedBy !== o.capturedBy || hasFallen(state, q));
}

/**
 * Whether an attack on this unit now could decide the battle, by the same rule for a place and for a unit: it stands on a place that
 * decides it (`decides`), or is one whose loss loses it (`isVital`), and this attack might destroy it.
 */
export const mates = (state: GameState, u: Unit, t: Unit, from: Point): boolean => {
  const on = state.objectives.find((q) => q.x === t.x && q.y === t.y);
  return (!!on && decides(state, on)) || (isVital(state, t) && killChance(forecast(state, u, t, from), t.hp) > 0);
};

/** Whether the enemy is trying to get away, so that this side has to go after him and can't sit and wait. */
export const chasing = (state: GameState, side: Side): boolean => !!state.scenario.exit && state.scenario.exit.side !== side;

/** What has been worked out about the battle for one decision, so that it is worked out once. */
export interface Outlook {
  state: GameState;
  u: Unit;
  danger: Map<string, number>;
  helpers: Map<string, number[]>;
  /** What each enemy could do to it, by enemy and by tile. */
  blows: Map<string, Map<string, number>>;
  /** How many of our units each enemy who can fight could hit where they are. */
  crowd: Map<string, number>;
  foes: Unit[];
  friends: Unit[];
  /** What a loss of ours counts for, and one of the enemy's, by how near each army is to breaking. */
  care: number;
  press: number;
  /** Whether a computer's general is asking, who can be deceived (belief.ts), or units that act for a player. */
  fooled: boolean;
  /** What each unit could hit (`strikes`). */
  hits: Map<string, Set<string>>;
}

/** What danger to a unit counts for with its general on the field with it: for a brave one less, but only when he goes in with a strike that has begun; for a timid one always more. */
function courageOf(state: GameState, u: Unit): number {
  const chief = state.scenario.chief?.[u.side];
  if (!chief || inPersonWith(state.scenario, u)?.id !== chief) return 1;
  const { courage } = mannerIn(state.scenario, u.side);
  const design = state.designs?.[u.side];
  return courage > 1 || (design?.strategy?.go && ['take', 'flank', 'strike'].includes(design.tasks[u.id]?.as ?? '')) ? courage : 1;
}

/** What does not depend on who asks: what each unit could hit, and how dangerous each enemy is. While all of an army is asked about one battle that nobody changes meanwhile (`asOne`), it is worked out once for all of them. */
const SHARED = new WeakMap<GameState, Pick<Outlook, 'hits' | 'danger'>>();
export function asOne<T>(state: GameState, think: () => T): T {
  SHARED.set(state, { hits: new Map(), danger: new Map() });
  try {
    return think();
  } finally {
    SHARED.delete(state);
  }
}

export const outlook = (state: GameState, u: Unit, fooled = true): Outlook => ({
  state,
  u,
  fooled,
  danger: SHARED.get(state)?.danger ?? new Map(),
  helpers: new Map(),
  blows: new Map(),
  crowd: new Map(),
  foes: state.units.filter((e) => e.side !== u.side && fights(e)),
  friends: state.units.filter((v) => v.side === u.side && v.id !== u.id && fights(v)),
  hits: SHARED.get(state)?.hits ?? new Map(),
  care: (chasing(state, u.side) ? 1 : 1 + CARE * strain(state, u.side) + (!state.scenario.draws && state.scenario.turnLimitWinner === u.side ? WAITING : 0)) * courageOf(state, u),
  press: 1 + PRESS_HOME * strain(state, otherSide(u.side)),
});

function hitsOf(o: Outlook, u: Unit): Set<string> {
  let hits = o.hits.get(u.id);
  if (!hits) o.hits.set(u.id, (hits = strikes(o.state, u)));
  return hits;
}

/** The worst that this enemy could do to any of our units next turn, in value. */
function dangerOf(o: Outlook, t: Unit): number {
  let worst = o.danger.get(t.id);
  if (worst !== undefined) return worst;
  worst = 0;
  if (fights(t) && !t.routed) {
    const hits = hitsOf(o, t);
    for (const v of o.state.units) if (v.side !== t.side && hits.has(key(v.x, v.y))) worst = Math.max(worst, (Math.min(v.hp, blow(o.state, t, v)) / 100) * UNIT_STATS[v.type].value);
    if (isShooter(t.type)) worst *= DANGER_FROM_AFAR;
  }
  o.danger.set(t.id, worst);
  return worst;
}

/** The damage that each other unit of ours still to act could do to this enemy, the most first. */
function helpersFor(o: Outlook, t: Unit): number[] {
  let list = o.helpers.get(t.id);
  if (list) return list;
  list = o.friends
    .filter((v) => !v.acted && hitsOf(o, v).has(key(t.x, t.y)))
    .map((v) => blow(o.state, v, t))
    .sort((a, b) => b - a);
  o.helpers.set(t.id, list);
  return list;
}

/** The chance that an attack destroys its target: the luck is spread evenly between the least and the most. */
const killChance = (f: Forecast, hp: number): number => (f.minDamage >= hp ? 1 : f.maxDamage < hp ? 0 : (f.maxDamage - hp + 1) / (f.maxDamage - f.minDamage + 1));

/** What a shot at `t` that strays is worth: it may come down on another enemy, or on one of ours. */
function strays(o: Outlook, t: Unit, from: Point): number {
  const tiles = strayTiles(o.state, from, t);
  const worth = tiles.map((p) => {
    const v = unitAt(o.state, p.x, p.y);
    if (!v || v.id === o.u.id) return 0;
    const f = forecast(o.state, o.u, v, from);
    return ((Math.min(v.hp, (f.minDamage + f.maxDamage) / 2) / 100) * UNIT_STATS[v.type].value * 1.6 + killChance(f, v.hp) * UNIT_STATS[v.type].value * 0.8) * (v.side === o.u.side ? -1 : 1);
  });
  return worth.reduce((a, b) => a + b, 0) / tiles.length;
}

/** What an attack on `t` from `from` is worth, whoever plans it. `overdue`: never mind what it costs. */
/** How many times its strength the unit an army cannot fight on without counts for: the enemy's as a target, ours for what comes back at it. */
export const HEART = 3;

export function attackWorth(o: Outlook, t: Unit, from: Point, overdue = false): { worth: number; damage: number; kill: number; runs: number } {
  const { state, u } = o;
  const f = (o.fooled ? believed : forecast)(state, u, t, from);
  const damage = Math.min(t.hp, (f.minDamage + f.maxDamage) / 2);
  const kill = killChance(f, t.hp);
  const [mine, theirs] = [UNIT_STATS[u.type].value, UNIT_STATS[t.type].value];
  // the unit his army cannot fight on without is worth the battle, and ours is not to be thrown away
  const [prize, dear] = [isVital(state, t) ? HEART : 1, isVital(state, u) ? HEART : 1];
  let worth = ((damage / 100) * theirs * 1.6 + kill * theirs * 0.8) * o.press * prize;
  worth += dangerOf(o, t) * (damage / t.hp) * DANGER;
  // our infantry can go in for nothing against someone who is stunned
  const moved = { ...u, x: from.x, y: from.y };
  const stun = state.scenario.fireRules === 0 || t.shaken || t.stunned ? 0 : (1 - kill) * stunChance(state, moved, t, damage, inCannonade(state, moved));
  if (stun && helpersFor(o, t).length && canCounter(state, { ...u, x: t.x, y: t.y }, neighbors(state, t.x, t.y)[0], t)) worth += stun * dangerOf(o, t);
  // its nerve may fail: a unit that runs is as good as gone, one driven off a place has lost it, and one that is pinned comes at nobody
  const nerve = kill < 1 && !givesTo(state, from, t) ? moraleForecast(state, from, t, f.minDamage, f.maxDamage) : null;
  let runs = 0;
  if (nerve) {
    const fails = (1 - kill) * ((nerve.least + nerve.most) / 2);
    const left = (t.hp - damage) / 100;
    // whoever would surrender is as good as destroyed
    if (nerve.as === 'surrendered') worth += fails * ((left * 1.6 + 0.8) * theirs * o.press * prize + dangerOf(o, t) * (1 - damage / t.hp) * DANGER);
    else if (nerve.as === 'routed') {
      worth += fails * (left * theirs * 1.6 * (state.scenario.oldRout ? ROUTED : ROUTED_AWAY) * o.press + dangerOf(o, t) * (1 - damage / t.hp) * ROUTED);
      // and nobody on foot finishes it this turn
      if (!state.scenario.oldRout) runs = fails;
    }
    else {
      worth += fails * dangerOf(o, t) * HELD_OFF;
      const place = nerve.as === 'back' && state.objectives.find((q) => q.x === t.x && q.y === t.y);
      if (place && place.capturedBy !== t.side) worth += fails * (decides(state, place) ? MATE / 2 : theirs * 0.3);
    }
  }
  if (f.onTarget < 1) worth = worth * f.onTarget + strays(o, t, from) * (1 - f.onTarget);
  if (!overdue) worth -= f.counterChance * (f.counterMax / 100) * mine * (f.counterMax >= u.hp ? 2.2 : 1.1) * o.care * dear;
  return { worth, damage: damage * f.onTarget, kill: kill * f.onTarget, runs: runs * f.onTarget };
}

/** What it adds that others still to act could finish what this attack begins. Nothing, if they could not. */
export function together(o: Outlook, t: Unit, damage: number): number {
  let left = t.hp - damage;
  if (left <= 0) return 0;
  const helpers = helpersFor(o, t);
  for (let i = 0; i < TOGETHER.length && i < helpers.length; i++) {
    left -= helpers[i] * TRUST;
    if (left <= 0) return TOGETHER[i] * UNIT_STATS[t.type].value * (damage / t.hp);
  }
  return 0;
}

/** What one enemy could be expected to do to this unit at `at` (`there`: the unit as it would stand there): it has only one attack, and others of ours to choose from. */
function harm(o: Outlook, e: Unit, at: Point, tile = key(at.x, at.y), there?: Unit): number {
  const { state, u } = o;
  if (e.stunned || e.routed || !hitsOf(o, e).has(tile)) return 0;
  let known = o.blows.get(e.id);
  if (!known) o.blows.set(e.id, (known = new Map()));
  let hit = known.get(tile);
  if (hit === undefined) known.set(tile, (hit = blow(state, e, there ?? { ...u, x: at.x, y: at.y })));
  let crowd = o.crowd.get(e.id);
  if (crowd === undefined) {
    const hits = hitsOf(o, e);
    // those still to act will come up too, where they are close behind
    crowd = o.friends.reduce((n, v) => n + (hits.has(key(v.x, v.y)) ? 1 : !v.acted && manhattan(v, u) <= 4 ? 0.5 : 0), 0);
    o.crowd.set(e.id, crowd);
  }
  return hit / (1 + crowd * 0.5);
}

/** What standing at `at` could cost this unit on the enemy's next turn, in value. */
export function exposure(o: Outlook, at: Point): number {
  let sum = 0;
  const tile = key(at.x, at.y);
  const there = { ...o.u, x: at.x, y: at.y };
  for (const e of o.foes) sum += harm(o, e, at, tile, there);
  const { hp, type } = o.u;
  return EXPOSED * o.care * UNIT_STATS[type].value * ((Math.min(hp, sum) / 100) * 1.6 + (sum >= hp ? 0.8 : 0));
}

/** What an attack takes off that, because the target is weaker or gone. */
export const relief = (o: Outlook, t: Unit, at: Point, damage: number): number => EXPOSED * o.care * UNIT_STATS[o.u.type].value * (harm(o, t, at) / 100) * 1.6 * (damage / t.hp);

/** A little that is different every turn, so that nobody can count on which of two attacks as good as each other it will be. It takes nothing from the battle's own luck. */
export function whim(state: GameState, u: Unit, t: Unit): number {
  let h = (state.rngState ^ (state.turn * 0x9e3779b1)) | 0;
  for (const c of u.id + t.id) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193);
  return ((h >>> 8) & 255) / 255 / 2;
}

/** Whom a unit on guard attacks at the end of its side's turn, from where it stands: the enemy in range most worth it. Null with nobody in range. */
export function guardTarget(state: GameState, u: Unit): Unit | null {
  if (!u.guard || u.acted) return null;
  const o = outlook(state, u, false); // a player's unit: no general of the computer's is deceived here
  let best: { t: Unit; worth: number } | null = null;
  for (const t of targetsFrom(state, u, u)) {
    const mate = mates(state, u, t, u);
    const worth = attackWorth(o, t, u, mate).worth + (mate ? MATE : 0);
    if (!best || worth > best.worth) best = { t, worth };
  }
  return best?.t ?? null;
}
