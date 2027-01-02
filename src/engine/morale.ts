// Morale: a unit that is hit hard may lose its nerve, and is then pinned, falls back or runs. Its Nerve, 1 to 9,
// is how many times in 10 it holds. Who the troops are is data: a number for each kind of unit, and one of their own for a few brigades that were
// known for standing, or for not standing. Nothing here knows which war it is.

import { isLeaderless, leadOf, ledBefore, moveOf, standsFirm, surname } from './bonus';
import { recordLoss } from './casualties';
import { inPersonWith } from './history';
import { crabOn } from './crab';
import { GIVE_CUT, PITS_STEADY, UNIT_STATS } from './data';
import { angleNerve, angleAsItStands, angleOf, faceAtFirst } from './facing';
import { dugIn, fights, groundAt, hasRule, isBoat, key, manhattan, neighbors, objectiveAt, pathFromReach, pitAt, pitsCount, rand, reachableTiles, reinforcementEdge, stepCost, unitAt } from './rules';
import { otherSide } from './sides';
import type { Edge, GameState, Objective, Point, Scenario, Side, Unit, UnitType } from './types';
import { qualityOf, veteranStars } from './veterans';
import { THIRST_NERVE, thirstOf } from './thirst';
import { kindsThat } from './kinds';
import { can } from './kinds';

/** A hit has to take this share of the health a unit had to make it test at all. */
export const MORALE_LEAST = 0.2;
/** One that takes this share counts 1 against it. */
export const MORALE_HARD = 0.4;
/** A unit that fails with this much strength (0-100) or less left runs. */
export const ROUT_AT = 30;
/** Routed troops rally when no enemy that can fight is this near. */
export const RALLY_REACH = 3;
/** Who can still attack a unit in the turn it was routed: riders catch what men on foot cannot. */
export const RIDES_DOWN: UnitType[] = kindsThat('rides');
/** What a unit loses (0-100) that has to fall back and has nowhere to go. */
export const CORNERED = 10;
/** What standing firm under its commander adds to a unit's Nerve. */
export const FIRM = 2;

/** What each time a unit has fired back in a turn takes off its Nerve for doing so again, after the second. */
export const REPLY_TIRES = 2;
/** What a fort, earthworks or a sunken road add to it for firing back. */
export const REPLY_WORKS = 3;

/**
 * What the place a unit stands on adds to its Nerve, and the word for it on the card: rifle pits, or ground that steadies
 * (`steadies` in TERRAIN). The greater of the two counts, never both. Null where neither does, and in a replay from before.
 */
export function steadiedBy(state: GameState, at: Point): { n: number; why: string } | null {
  if (state.scenario.oldNerve) return null;
  const ground = groundAt(state, at.x, at.y);
  const pits = pitAt(state, at.x, at.y) && pitsCount(state, at) ? PITS_STEADY : 0;
  const n = Math.max(pits, ground.steadies ?? 0);
  if (n <= 0) return null;
  return { n, why: pits >= n ? 'in rifle pits' : ground.label.toLowerCase() };
}

/** What standing on this tile adds to a unit's Nerve, for the computer choosing where to stand. */
export const steadies = (state: GameState, u: Unit, at: Point): number => (hasMorale(state) && nerveOf(state, u) ? steadiedBy(state, at)?.n ?? 0 : 0);

/** The objective a unit stands on that its side has to keep: the enemy wins by taking it. */
export function keeps(state: GameState, u: Unit): Objective | null {
  const o = objectiveAt(state, u.x, u.y);
  return o && o.owner === u.side && o.capturedBy !== u.side ? o : null;
}

export { GIVE_CUT };

/** Whether units test their nerve in this battle. Not in a lesson, where every step is set, nor where history is shown as it went. */
export const hasMorale = (state: GameState): boolean => hasRule(state, 'morale') && !state.scenario.tutorial && !state.scenario.asItWas;

/** Nerve is never less than this nor more than NERVE_MOST, whatever counts for or against a unit: nobody is sure to run, or to hold. */
export const NERVE_LEAST = 1;
export const NERVE_MOST = 9;

/** Whether firing back takes nerve: the first time in a turn is sure, and each one after that is a nerve check. Not where there is no morale, nor in a replay from before. */
export const nerveReplies = (state: GameState): boolean => hasRule(state, 'reprisal') && hasMorale(state) && !state.scenario.oldReply;

/** Those who follow an army and do not fight: they have a Nerve all the same, and can be pinned, driven back and routed. */
const TRAIN: UnitType[] = kindsThat('train');
/** Not in a battle whose goal is to protect them or to get them away: there they do as that goal says. Nor in a replay from before they had a Nerve. */
const trainChecks = (state: GameState, side: Unit['side']): boolean => !state.scenario.oldLead && state.scenario.protect?.side !== side && state.scenario.exit?.side !== side;

/** A unit's own Nerve, 1 to 9, by its kind and how good it is for its kind: how many times in 10 it holds. A ship has one for firing back only. 0 for those who do not fight. */
export function nerveOf(state: GameState, u: Pick<Unit, 'side' | 'type' | 'quality'>): number {
  const usual = UNIT_STATS[u.type].nerve;
  if (!usual || (TRAIN.includes(u.type) && !trainChecks(state, u.side))) return 0;
  return Math.max(NERVE_LEAST, Math.min(NERVE_MOST, usual + qualityOf(u)));
}

/**
 * The commanders who have left the field since this was last asked, one line each for the log: who, and what their
 * units lose by it, or have now under whoever leads them instead. It writes the lines into the log itself.
 */
export function leadNews(state: GameState): string[] {
  if (!hasMorale(state) || state.scenario.oldLead) return [];
  const now = new Map<string, { n: number; name: string; units: string[] }>();
  for (const u of state.units) {
    const lead = nerveOf(state, u) ? leadOf(state, u) : null;
    if (!lead) continue;
    const row = now.get(lead.who.id) ?? { n: lead.n, name: lead.who.name, units: [] };
    row.units.push(u.id);
    now.set(lead.who.id, row);
  }
  const before = ledBefore.get(state);
  ledBefore.set(state, now);
  const lines: string[] = [];
  for (const [id, was] of before ?? []) {
    if (now.has(id)) continue;
    const left = state.units.filter((u) => was.units.includes(u.id));
    if (!left.length) continue; // they went with the last of their men
    const next = leadOf(state, left[0]);
    lines.push(`${was.name} has left the field. Their units lose +${was.n} Nerve${next ? `, and have +${next.n} under ${surname(next.who.name)}` : ''}.`);
  }
  state.log.push(...lines);
  return lines;
}

/** What counts for or against a unit when it tests, each with its reason, for whoever wants to know why. */
export function moraleMods(state: GameState, defender: Unit, share: number, from?: Point): { n: number; why: string; lead?: boolean }[] {
  const angle = from ? angleNerve(state, from, defender) : null;
  const beside = neighbors(state, defender.x, defender.y).map((p) => unitAt(state, p.x, p.y)).filter((u): u is Unit => !!u && fights(u) && !u.routed);
  // in a replay from before they were part of a unit's own Nerve
  const stars = state.scenario.oldQuality ? veteranStars(state, defender) : 0;
  const steady = steadiedBy(state, defender);
  const old = !!state.scenario.oldLead;
  const lead = leadOf(state, defender);
  const friends = beside.filter((u) => u.side === defender.side);
  const hero = friends.find((u) => can(u.type, 'inspires'));
  const mods: { n: number; why: string; lead?: boolean }[] = [];
  // the commander's number comes first: it is shown beside the unit's own
  if (lead) mods.push({ n: lead.n, why: surname(lead.who.name), lead: true });
  if (!old && isLeaderless(state, defender.side)) mods.push({ n: -1, why: 'nobody in command' });
  if (thirstOf(defender)) mods.push({ n: -THIRST_NERVE[thirstOf(defender)], why: thirstOf(defender) > 1 ? 'parched' : 'thirsty' });
  if (share >= MORALE_HARD) mods.push({ n: -1, why: 'a heavy blow' });
  if (angle) mods.push(angle);
  if (can(defender.type, 'horses') && beside.some((u) => u.side !== defender.side && can(u.type, 'frightensHorses'))) mods.push({ n: -HORSES_FEAR, why: 'its horses are frightened' });
  if (beside.filter((u) => u.side !== defender.side).length >= 2) mods.push({ n: -1, why: 'enemies on two sides' });
  if (hero) mods.push({ n: HERO_STEADIES, why: `with ${inPersonWith(state.scenario, hero)?.name ?? hero.name} beside it` });
  else if (friends.length) mods.push({ n: 1, why: 'with a friendly unit beside it' });
  if (steady) mods.push(steady);
  if (stars) mods.push({ n: stars, why: stars > 1 ? 'veteran stars' : 'a veteran star' });
  // standing firm is the commander's 3 now; in a replay from before, it is 2 more as it was
  if (old && standsFirm(state, defender)) mods.push({ n: FIRM, why: 'stands firm' });
  return mods;
}

const sumOf = (mods: { n: number }[]): number => mods.reduce((sum, m) => sum + m.n, 0);
const nerveLeft = (n: number): number => Math.max(NERVE_LEAST, Math.min(NERVE_MOST, n));

/**
 * The Nerve `defender` has, with all that counts for and against it, after a hit that took `damage` of the `before` it had (0-100).
 * Null when it does not test: the hit was light, or it is behind works, a ship, or already running.
 */
export function moraleNeeds(state: GameState, defender: Unit, damage: number, before: number, from?: Point): number | null {
  if (!hasMorale(state) || before <= 0 || damage >= before || defender.routed || isBoat(defender) || dugIn(state, defender)) return null;
  const nerve = nerveOf(state, defender);
  const share = damage / before;
  if (!nerve || share < MORALE_LEAST) return null;
  return nerveLeft(nerve + sumOf(moraleMods(state, defender, share, from)));
}

/**
 * The Nerve `defender` fires back by at an attacker at `from`, with all that counts for and against it. Null while it
 * has not fired back this turn: the first time is sure.
 */
export function replyNerve(state: GameState, defender: Unit, from?: Point): number | null {
  const done = defender.replies ?? 0;
  const own = nerveOf(state, defender);
  if (!nerveReplies(state) || !done || !own) return null;
  const mods = moraleMods(state, defender, 0, from).reduce((sum, m) => sum + m.n, 0);
  return Math.max(NERVE_LEAST, Math.min(NERVE_MOST, own + mods + (dugIn(state, defender) ? REPLY_WORKS : 0) - (done - 1) * REPLY_TIRES));
}

/** The chance, 0-1, that it fires back at an attacker there, if nothing else keeps it from that. */
export function replyChance(state: GameState, defender: Unit, from?: Point): number {
  const n = replyNerve(state, defender, from);
  return n === null ? 1 : holdChance(n);
}

/** The chance, 0-1, that a unit with this Nerve holds: a tenth for each point. */
export const holdChance = (nerve: number): number => Math.max(NERVE_LEAST, Math.min(NERVE_MOST, nerve)) / 10;

export type MoraleResult = 'held' | 'pinned' | 'back' | 'cornered' | 'routed' | 'surrendered';

/** What becomes of a unit that fails, by how much it has left and where the blow came from. */
export const failsAs = (attackerAt: Point, defender: Point, left: number): 'pinned' | 'back' | 'routed' =>
  left <= ROUT_AT ? 'routed' : manhattan(attackerAt, defender) === 1 ? 'back' : 'pinned';

/** How many enemies who can fight have to stand beside a unit with nowhere to go before it surrenders. Its own men in the way are not enough. */
export const HEMMED_IN = 2;

/** Whether that many are beside it, with one who would attack it from `from` counted as there. */
const hemmedIn = (state: GameState, u: Unit, from?: Point): boolean =>
  !state.scenario.oldYield && new Set([...foes(state, u), ...(from ? [from] : [])].filter((p) => manhattan(p, u) === 1).map((p) => key(p.x, p.y))).size >= HEMMED_IN;

/** Whether a routed unit has nowhere to run to. */
const stuck = (state: GameState, u: Unit): boolean => {
  const to = fleeTile(state, u);
  return to.x === u.x && to.y === u.y;
};

/** It lays down its arms. Whoever is left of it is taken prisoner. */
function surrender(state: GameState, u: Unit): number {
  const loss = u.hp;
  u.hp = 0;
  recordLoss(state, u.side, u.type, loss, true, true);
  const place = keeps(state, u);
  // nobody takes a place in the turn in which it was given up, as when its men are driven off
  if (place) place.driven = true;
  return loss;
}

/** What a kind on horses loses of its Nerve with an enemy beside it that frightens them. */
export const HORSES_FEAR = 2;

/** What a hero (`inspires`) beside a friendly unit adds to its Nerve, in place of the 1 that any other friend adds. */
export const HERO_STEADIES = 2;
/** What a routed beast that frightens horses takes off each unit of its own side that stood beside it, as it runs through them. */
export const STAMPEDE = 15;

/** A test that was made: the Nerve it was made with, and what came of it. */
export interface MoraleOutcome {
  needs: number;
  result: MoraleResult;
  /** Where it stood, and where it went to, if it gave ground. */
  from?: Point;
  to?: Point;
  /** By which tiles it ran, the first one after `from` to `to`, for whoever shows it. */
  path?: Point[];
  /** What it lost for having nowhere to go. */
  loss?: number;
  /** The objective it had to keep, and was driven off or ran from. */
  off?: string;
  /** Its own side's units that it ran through as it was routed, and what each lost. */
  trampled?: { id: string; loss: number }[];
}

const foes = (state: GameState, u: Unit): Unit[] => state.units.filter((e) => e.side !== u.side && fights(e) && !e.routed);
const nearestFoe = (state: GameState, u: Unit, at: Point): number => Math.min(99, ...foes(state, u).map((e) => manhattan(e, at)));

/**
 * The tile a unit falls back to from `attackerAt`: one step, away from the blow. If its own men stand in the way there,
 * it passes through one of them to the free tile straight behind him. Null if there is neither.
 */
export function fallBackTile(state: GameState, defender: Unit, attackerAt: Point): Point | null {
  const straight = { x: defender.x * 2 - attackerAt.x, y: defender.y * 2 - attackerAt.y };
  const away = neighbors(state, defender.x, defender.y).filter((p) => manhattan(p, attackerAt) > manhattan(defender, attackerAt));
  const open = (p: Point, from: Point) => !unitAt(state, p.x, p.y) && !crabOn(state, p.x, p.y) && isFinite(stepCost(state, defender.type, from, p));
  const inBounds = (p: Point) => p.x >= 0 && p.y >= 0 && p.x < state.scenario.width && p.y < state.scenario.height;
  let free = away.filter((p) => open(p, defender));
  // through a friend, only when no tile beside it is open: an open one comes first
  if (!free.length && !state.scenario.oldNerve) {
    free = away
      .filter((p) => unitAt(state, p.x, p.y)?.side === defender.side && isFinite(stepCost(state, defender.type, defender, p)))
      .map((p) => ({ from: p, to: { x: p.x * 2 - defender.x, y: p.y * 2 - defender.y } }))
      .filter(({ from, to }) => inBounds(to) && open(to, from))
      .map(({ to }) => to);
  }
  // out of the enemy's reach first, then straight back, then toward where it came from
  const rank = (p: Point) => foes(state, defender).filter((e) => manhattan(e, p) === 1).length * 100 + (p.x === straight.x && p.y === straight.y ? 0 : 10) + Math.min(9, manhattan(p, defender.home));
  return free.sort((a, b) => rank(a) - rank(b))[0] ?? null;
}

/**
 * Where a unit that is giving ground would go if an enemy at `attackerAt` attacked it now, or null where it takes the attack like anybody
 * else: from a distance, at its side or from behind as it stands, though it may turn to face him, while it is stunned or pinned, behind works, or with no free tile to go to.
 */
export function givesTo(state: GameState, attackerAt: Point, defender: Unit): Point | null {
  if (!defender.yields || defender.side === state.active || defender.routed || defender.stunned || defender.shaken || defender.pinned) return null;
  if (manhattan(attackerAt, defender) !== 1 || dugIn(state, defender) || (state.scenario.oldGive ? angleOf : angleAsItStands)(state, attackerAt, defender)) return null;
  return fallBackTile(state, defender, attackerAt);
}

/** It steps back, and whoever attacked it goes after it, onto the tile it stood on, if he can stand there. */
export function giveGround(state: GameState, attacker: Unit, defender: Unit, to: Point): { from: Point; to: Point; followed: boolean } {
  const from = { x: defender.x, y: defender.y };
  const place = keeps(state, defender);
  if (place) place.driven = true;
  [defender.x, defender.y] = [to.x, to.y];
  defender.home = { ...to }; // it is not to go back to where it began: that is the point of it
  delete defender.taking;
  const followed = attacker.hp > 0 && !isBoat(attacker) && isFinite(stepCost(state, attacker.type, attacker, from));
  if (followed) [attacker.x, attacker.y] = [from.x, from.y];
  return { from, to, followed };
}

/** The edge of the map that an army came from: for reinforcements the one they came in at, for the others that which is farthest behind them, seen from the enemy. */
type Behind = { all: Record<string, Edge>; came: Record<string, Edge> };
const behind = new WeakMap<Scenario, Behind>();
function behindThem({ scenario }: GameState): Behind {
  const known = behind.get(scenario);
  if (known) return known;
  const waves = scenario.reinforcements;
  const came = Object.fromEntries(waves.flatMap((r) => r.units.map((u) => [u.id, reinforcementEdge(scenario, r, u)])));
  const middle = (mine: boolean, side: Side): Point => {
    const all = [...scenario.units, ...waves.flatMap((r) => r.units)].filter((u) => (u.side === side) === mine);
    return { x: all.reduce((n, u) => n + u.x, 0) / (all.length || 1), y: all.reduce((n, u) => n + u.y, 0) / (all.length || 1) };
  };
  const edge = (side: Side): Edge => {
    const [us, them] = [middle(true, side), middle(false, side)];
    const [dx, dy] = [us.x - them.x, us.y - them.y];
    return Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'west' : 'east') : dy < 0 ? 'north' : 'south';
  };
  const found = { all: Object.fromEntries([scenario.firstSide, otherSide(scenario.firstSide)].map((s) => [s, edge(s)])), came };
  behind.set(scenario, found);
  return found;
}
/** How many tiles it is from `p` to the edge that this unit's own side is at. */
export function toOwnEdge(state: GameState, u: Unit, p: Point): number {
  const { all, came } = behindThem(state);
  const { width: w, height: h } = state.scenario;
  return { west: p.x, east: w - 1 - p.x, north: p.y, south: h - 1 - p.y }[came[u.id] ?? all[u.side]];
}

/**
 * Where a routed unit runs to, with half its move, rounded up, or one tile if that is not enough for any: toward its own side's edge of
 * the map, and away from the enemy. If no tile is both, as far from the enemy as it can, and toward where it came from.
 */
export function fleeTile(state: GameState, u: Unit): Point {
  const { oldRun, oldFlight } = state.scenario;
  const far = oldRun ? Infinity : Math.ceil(moveOf(state, u) / 2);
  const tiles = [...reachableTiles(state, u).values()].filter((n) => n.cost <= far || n.prev === key(u.x, u.y));
  const [foe, edge] = [nearestFoe(state, u, u), oldFlight ? 0 : toOwnEdge(state, u, u)];
  const home = oldFlight ? [] : tiles.map((n) => ({ n, away: nearestFoe(state, u, n) - foe, back: edge - toOwnEdge(state, u, n) })).filter((t) => t.away > 0 && t.back > 0);
  if (home.length) {
    const { n } = home.reduce((a, b) => (b.away + b.back > a.away + a.back || (b.away + b.back === a.away + a.back && b.back > a.back) ? b : a));
    return { x: n.x, y: n.y };
  }
  let best: Point = { x: u.x, y: u.y };
  let most = foe * 100 - manhattan(u, u.home);
  for (const n of tiles) {
    const score = nearestFoe(state, u, n) * 100 - manhattan(n, u.home);
    if (score > most) [best, most] = [{ x: n.x, y: n.y }, score];
  }
  return best;
}

/** How far off the enemy has to be for it: veterans rally with him a tile nearer, and green troops need him a tile farther away. */
export const rallyReach = (state: GameState, u: Unit): number => RALLY_REACH - (state.scenario.oldQuality ? 0 : Math.sign(qualityOf(u)));

/** Whether routed troops find their feet again: nobody who can fight is near them. */
export const rallies = (state: GameState, u: Unit): boolean => nearestFoe(state, u, u) > rallyReach(state, u);

/** Whether `target` is out of this attacker's reach for the rest of the turn: it was routed in it, and only cavalry catches it. */
export const gotAway = (attacker: Unit, target: Unit): boolean => !!target.fled && !RIDES_DOWN.includes(attacker.type);

/** It runs, and all its orders are forgotten. By which tiles. */
function rout(state: GameState, u: Unit): Point[] {
  delete u.pinned;
  delete u.pinnedNext;
  delete u.guard;
  delete u.yields;
  delete u.march;
  delete u.hunts;
  delete u.via;
  delete u.line;
  delete u.taking;
  u.routed = true;
  const to = fleeTile(state, u);
  const path = to.x === u.x && to.y === u.y ? [] : pathFromReach(state, u, reachableTiles(state, u), to.x, to.y);
  u.x = to.x;
  u.y = to.y;
  return path;
}

/** It has lost its nerve and runs, from a place it had to keep if it stood on one, and a beast through those beside it. */
export function runs(state: GameState, u: Unit): Pick<MoraleOutcome, 'from' | 'to' | 'path' | 'off' | 'trampled'> {
  const from = { x: u.x, y: u.y };
  // a place it had to keep, and now leaves: nobody takes it in the same turn, so that its side has one to answer in
  const place = keeps(state, u);
  // a beast that frightens horses runs through whoever of its own side stood beside it
  const trampled = can(u.type, 'frightensHorses')
    ? neighbors(state, from.x, from.y).map((p) => unitAt(state, p.x, p.y)).filter((v): v is Unit => !!v && v.side === u.side && v.hp > 0).map((v) => {
        const loss = Math.min(v.hp - 1, STAMPEDE);
        v.hp -= loss;
        recordLoss(state, v.side, v.type, loss, false);
        return { id: v.id, loss };
      })
    : [];
  const path = rout(state, u);
  const to = { x: u.x, y: u.y };
  if (!state.scenario.oldRout) u.fled = true;
  const gone = place && (to.x !== from.x || to.y !== from.y);
  if (gone && !state.scenario.oldNerve) place.driven = true;
  return { from, to, ...(path.length ? { path } : {}), ...(gone ? { off: place.name } : {}), ...(trampled.length ? { trampled } : {}) };
}

/**
 * The test itself, after a hit and whatever was fired back. `before` is the health the defender had. Luck is drawn only
 * if there is something to test, so a battle without the rule draws none for it.
 */
export function testMorale(state: GameState, attacker: Unit, defender: Unit, damage: number, before: number): MoraleOutcome | null {
  if (defender.hp <= 0 || attacker.hp <= 0) return null;
  const needs = moraleNeeds(state, defender, damage, before, attacker);
  if (needs === null) return null;
  if (rand(state) < holdChance(needs)) return { needs, result: 'held' };
  const from = { x: defender.x, y: defender.y };
  const kind = failsAs(attacker, defender, defender.hp);
  // a place it had to keep, and now leaves: nobody takes it in the same turn, so that its side has one to answer in
  const place = keeps(state, defender);
  const left = (): { off?: string } => {
    if (!place || (defender.x === from.x && defender.y === from.y)) return {};
    if (!state.scenario.oldNerve) place.driven = true;
    return { off: place.name };
  };
  if (hemmedIn(state, defender) && (kind === 'routed' ? stuck(state, defender) : kind === 'back' && !fallBackTile(state, defender, attacker))) {
    surrender(state, defender);
    return { needs, result: 'surrendered', ...(place ? { off: place.name } : {}) };
  }
  if (kind === 'routed') return { needs, result: 'routed', ...runs(state, defender) };
  if (kind === 'pinned') {
    defender.pinned = true;
    return { needs, result: 'pinned' };
  }
  const to = fallBackTile(state, defender, attacker);
  if (!to) {
    const loss = Math.min(defender.hp, CORNERED);
    defender.hp -= loss;
    return { needs, result: 'cornered', loss };
  }
  defender.x = to.x;
  defender.y = to.y;
  delete defender.taking;
  return { needs, result: 'back', from, to, ...left() };
}

/** At the start of a side's turn: its routed units rally, or run on and do nothing else. */
export function routedTurn(state: GameState, side: Unit['side']): { fled: { id: string; from: Point; to: Point; path: Point[] }[]; rallied: string[]; gaveUp: Point[] } {
  const fled: { id: string; from: Point; to: Point; path: Point[] }[] = [];
  const rallied: string[] = [];
  const gaveUp: Point[] = [];
  for (const u of state.units) {
    if (u.side !== side || !u.routed) continue;
    if (rallies(state, u)) {
      delete u.routed;
      faceAtFirst(state, u);
      rallied.push(u.id);
      state.log.push(`${u.name} rallies.`);
      continue;
    }
    if (hemmedIn(state, u) && stuck(state, u)) {
      surrender(state, u);
      gaveUp.push({ x: u.x, y: u.y });
      state.log.push(`${u.name} surrenders.`);
      continue;
    }
    const from = { x: u.x, y: u.y };
    const path = rout(state, u);
    u.moved = u.acted = true;
    if (path.length) fled.push({ id: u.id, from, to: { x: u.x, y: u.y }, path });
  }
  if (gaveUp.length) state.units = state.units.filter((u) => u.hp > 0);
  return { fled, rallied, gaveUp };
}

/** What an attack may do to its target's nerve, for the forecast: the chance that it fails, least and most, and what failing means. */
export function moraleForecast(state: GameState, attackerAt: Point, defender: Unit, minDamage: number, maxDamage: number): { least: number; most: number; as: 'pinned' | 'back' | 'routed' | 'surrendered'; off?: string } | null {
  // what counts is the same for both but for how heavy the blow is, so where that is alike too it is added up once
  const [light, heavy] = [minDamage / defender.hp, maxDamage / defender.hp];
  const worst = moraleNeeds(state, defender, maxDamage, defender.hp, attackerAt);
  const alike = worst !== null && light >= MORALE_LEAST && light >= MORALE_HARD === heavy >= MORALE_HARD;
  const mild = alike ? worst : moraleNeeds(state, defender, minDamage, defender.hp, attackerAt);
  const odds = (n: number | null) => (n === null ? 0 : 1 - holdChance(n));
  const [least, most] = [odds(mild), odds(worst)];
  if (!most) return null;
  const fails = failsAs(attackerAt, defender, defender.hp - Math.min(defender.hp - 1, maxDamage));
  const as = hemmedIn(state, defender, attackerAt) && (fails === 'routed' ? stuck(state, defender) : fails === 'back' && !fallBackTile(state, defender, attackerAt)) ? 'surrendered' : fails;
  const place = as === 'pinned' ? null : keeps(state, defender);
  return { least, most, as, ...(place ? { off: place.name } : {}) };
}
