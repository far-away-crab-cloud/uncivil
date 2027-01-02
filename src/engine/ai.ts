// A simple, readable computer opponent.
// For each unit it scores every reachable tile (and every attack possible from
// it) and takes the best. Standing orders from the scenario (attack / hold /
// defend) shape where units want to be.

import { tempted } from './belief';
import { standsFirm, whileThinking } from './bonus';
import { keeps, nerveReplies, steadies } from './morale';
import { safestFacing } from './facing';
import { crabTarget, performAction, type UnitAction } from './actions';
import { isShooter, throwsLeft } from './hits';
import { crabAlive, crabDamage, crabDistance, crabsInReach, crabTiles, liveCrabs, nearestCrab } from './crab';
import { wholeOf, TERRAIN, UNIT_STATS } from './data';
import { AROUND, calledTo, designOf, firesAt, holderAt, inLine, PRECIOUS, preciousWay, taskOf } from './commander';
import { breachWide, getsDownOn, HELP_ROOM, placeToHelp, relieveTheWorn, threatened } from './posts';
export { DARES, DARES_TOGETHER, HELP_ALARM, HELP_REACH, HELP_ROOM, POST_ALARM, setHelpReach, threatened } from './posts';
import { bends } from './strategies';
import { FLANK, isPinned } from './strategies';
import { inPersonWith } from './history';
import { against, armyLeft, attackRange, blindFire, canCapture, canFireAt, canFireFrom, captureRate, coverAt, coverClose, dugIn, fights, forecast, gainsHeight, groundAt, hasFallen, hasPrize, hasRule, isBoat, isHigh, isMortar, isVital, key, manhattan, mayLeave, mineRisk, nearlyAway, neighbors, objectiveAt, pendingReinforcements, reachableTiles, ridesBack, shielded, SIGNAL_REACH, takesNoOrders, targetsFrom, terrainAt, toBridge, unitAt } from './rules';
import { besideOrdnance, volleysLeft, VOLLEYS } from './ammo';
import { planOf, scout, tellsPlans } from './plans';
import type { AIOrder, GameState, Objective, Point, Side, Terrain, Unit, UnitPlan, UnitType } from './types';
import { type Candidate, choiceKey, type Choices, giveOut } from './army';
import { groupsFor, without } from './groups';
import { asOne, attackWorth, chasing, decides, exposure, HEART, isSharp, MATE, mates, outlook, relief, together, whim } from './targets';
import { drinksAt, thirstOf } from './thirst';
import { ablazeAt } from './wildfire';
import { aidFor, aidLeft, getsDown, mineReady, ramTiles, tilesWithin, wallLeft, workTiles } from './works';
import { otherSide } from './sides';
import { can } from './kinds';
import { FOOT } from './kinds';
import { ROSTER_ORDER } from '@setting/units';
import { kindsThat } from './kinds';
import { isStill, uniform } from './uniform';
import { withoutWaiting } from './wavering';

/** The kind that builds, for asking what ground its men can stand on. */
/** The kind of this era that builds, or men on foot where none does. */
const sapper = () => kindsThat('builds').find((t) => ROSTER_ORDER.includes(t)) ?? FOOT;

// --- distance fields --------------------------------------------------------

const fieldCache = new WeakMap<object, Map<string, Map<string, number>>>();

/** Movement-cost distance from every tile to the nearest goal, ignoring units. */
export function distanceField(state: GameState, type: UnitType, goals: Point[]): Map<string, number> {
  let perMap = fieldCache.get(state.terrain);
  if (!perMap) {
    perMap = new Map();
    fieldCache.set(state.terrain, perMap);
  }
  const cacheKey = type + '|' + goals.map((g) => key(g.x, g.y)).sort().join(';');
  const cached = perMap.get(cacheKey);
  if (cached) return cached;

  const dist = spread(state, type, goals);
  perMap.set(cacheKey, dist);
  return dist;
}

/** The way from every tile to the nearest goal, with what some tiles cost on top of their ground. */
function spread(state: GameState, type: UnitType, goals: Point[], more?: Map<string, number>): Map<string, number> {
  const { width, height } = state.scenario;
  // by tile, and the tiles in the order in which they were found. A goal may lie off the map: it is kept by its name
  const dist = new Map<string, number>();
  const best: (number | undefined)[] = [];
  const at = (p: Point) => p.y * width + p.x;
  const frontier: { x: number; y: number; d: number }[] = [];
  for (const g of goals) {
    dist.set(key(g.x, g.y), 0);
    if (g.x >= 0 && g.y >= 0 && g.x < width && g.y < height) best[at(g)] = 0;
    frontier.push({ x: g.x, y: g.y, d: 0 });
  }
  const found: Point[] = [];
  // the nearest next, and of those as near whoever came first: kept in that order as they come
  for (let i = 0; i < frontier.length; i++) {
    const cur = frontier[i];
    for (const way of DIRS) {
      const n = { x: cur.x + way.x, y: cur.y + way.y };
      if (n.x < 0 || n.y < 0 || n.x >= width || n.y >= height) continue;
      const tile = at(n);
      const known = best[tile];
      if (known !== undefined && known <= cur.d) continue;
      // cost of stepping *from* n onto cur, approximated by cur's own cost
      const nd = cur.d + groundAt(state, n.x, n.y).cost[type] + against(state, type, n, cur) + (more?.get(key(n.x, n.y)) ?? 0);
      if (!isFinite(nd) || (known !== undefined && known <= nd)) continue;
      if (known === undefined) found.push(n);
      best[tile] = nd;
      const next = { x: n.x, y: n.y, d: nd };
      let to = frontier.length;
      while (to > i + 1 && frontier[to - 1].d > nd) to--;
      if (to === frontier.length) frontier.push(next);
      else frontier.splice(to, 0, next);
    }
  }
  for (const p of found) dist.set(key(p.x, p.y), best[at(p)]!);
  return dist;
}

/** How far every tile is from a place for riders who go round the enemy's line instead of through it. */
function fieldRound(state: GameState, u: Unit, to: Point): Map<string, number> {
  const costs = new Map<string, number>();
  for (const e of enemiesOf(state, u.side)) {
    if (!fights(e) || e.routed || manhattan(e, to) <= 1) continue;
    const near = isPinned(state, e) ? FLANK.way.pinned : FLANK.way.near;
    for (let dy = -FLANK.near; dy <= FLANK.near; dy++)
      for (let dx = -FLANK.near; dx <= FLANK.near; dx++) {
        const d = Math.abs(dx) + Math.abs(dy);
        if (d > FLANK.near) continue;
        const k = key(e.x + dx, e.y + dy);
        costs.set(k, (costs.get(k) ?? 0) + (d ? near : FLANK.way.on));
      }
  }
  // all of them around the same end, unless the army is strong enough for both
  const shut = state.designs?.[u.side]?.strategy?.shut;
  if (shut)
    for (let x = Math.min(shut[0].x, shut[1].x); x <= Math.max(shut[0].x, shut[1].x); x++)
      for (let y = Math.min(shut[0].y, shut[1].y); y <= Math.max(shut[0].y, shut[1].y); y++) if (manhattan({ x, y }, to) > FLANK.near) costs.set(key(x, y), (costs.get(key(x, y)) ?? 0) + FLANK.way.other);
  return spread(state, u.type, [to], costs);
}

/** What each star of cover given up is worth to a unit holding a post. */
export let COVER_KEPT = 2.5;
export const setCoverKept = (v: number) => { COVER_KEPT = v; };
/** How far a unit holding a post will go to help defend one of its side's objectives. */
export let RALLY_RANGE = 5;
export const setRallyRange = (v: number) => { RALLY_RANGE = v; };
/** How close the enemy must come to an objective before its reserves move: 0 is standing on it. */
export let RESERVE_ALARM = 0;
export const setReserveAlarm = (v: number) => { RESERVE_ALARM = v; };

/** Units holding posts give them up when their side is about to lose. Off for testing the old behavior. */
export let LAST_STAND = true;
export const setLastStand = (v: boolean) => { LAST_STAND = v; };
/** How far above its breaking point an army is "close to breaking", as a share of the strength it fielded. */
export const LAST_STAND_MARGIN = 0.1;
export let LAST_STAND_ROUT = true;
export const setLastStandRout = (v: boolean) => { LAST_STAND_ROUT = v; };

// --- orders -----------------------------------------------------------------

/**
 * A side about to lose: an enemy unit is part way through taking one of its objectives, or its army is close to
 * breaking. Returns the objective to save, true for an army near its breaking point, or null.
 */
function aboutToLose(state: GameState, side: Side): { x: number; y: number } | true | null {
  const taking = state.objectives.find(
    (q) => q.capturedBy !== side && (hasFallen(state, q) || (q.capturePoints < wholeOf(q) && state.units.some((e) => e.side !== side && e.x === q.x && e.y === q.y))),
  );
  if (taking) return taking;
  const line = state.scenario.routThreshold[side];
  const { left, of } = armyLeft(state, side);
  if (LAST_STAND_ROUT && line > 0 && !shielded(state, side) && !hasPrize(state, side) && !nearlyAway(state, side) && left < (line + LAST_STAND_MARGIN) * of) return true;
  return null;
}

/** What a unit goes by: its battle's order as it stands, or for one with a post, where its commander has called it. */
function effectiveOrder(state: GameState, u: Unit): AIOrder {
  const order = battleOrder(state, u);
  if (order !== u.order || !['hold', 'defend', 'attack'].includes(order.kind)) return order;
  const design = state.designs?.[u.side];
  const as = design?.turn === state.turn ? design.tasks[u.id]?.as : undefined;
  if (order.kind === 'attack') {
    if (!as || !['strike', 'help', 'back', 'bait'].includes(as)) return order;
  } else if (as === 'take' || as === 'flank' || as === 'fight' || (as === 'bait' && !calledTo(state, u)) || as === 'reserve') return { kind: 'attack' }; // taken from its post for the main attack
  const called = calledTo(state, u);
  return called ? { kind: 'defend', ...called } : order;
}

/** The order that the battle gives a unit, as things stand now. */
function battleOrder(state: GameState, u: Unit): AIOrder {
  const o = u.order;
  const last = state.scenario.annihilation;
  if (last && state.turn > last.ordersEnd) return { kind: 'attack' };
  if (o.kind === 'attack' && o.halt && state.turn >= o.halt.from && (o.halt.until === undefined || state.turn < o.halt.until)) {
    if (!u.haltedAt) u.haltedAt = { x: u.x, y: u.y };
    return { kind: 'defend', x: u.haltedAt.x, y: u.haltedAt.y, radius: 1 };
  }
  if (o.kind === 'hold' || o.kind === 'defend') {
    // holding a post is for a battle still in the balance: about to lose, everyone joins in
    const losing = LAST_STAND ? aboutToLose(state, u.side) : null;
    if (losing === true) return { kind: 'attack' };
    if (losing) return { kind: 'defend', x: losing.x, y: losing.y, radius: 1 };
    if (o.reserveFor) {
      const obj = state.objectives.find((q) => q.id === o.reserveFor);
      if (obj && obj.owner === u.side && state.units.some((e) => e.side !== u.side && manhattan(e, obj) <= (o.alarm ?? RESERVE_ALARM))) {
        return { kind: 'defend', x: obj.x, y: obj.y, radius: 1 };
      }
    }
    const then = o.kind === 'defend' ? o.then : undefined;
    // nobody leaves the line for a way out that is not there yet
    if (o.untilTurn !== undefined && state.turn >= o.untilTurn && !(then?.kind === 'exit' && !wayOut(state, u) && !nextOver(state, u))) return then ?? { kind: 'attack' };
    if (o.hunt) {
      const prey = state.units.filter((e) => o.hunt!.includes(e.id));
      if (prey.length) {
        const near = prey.reduce((a, b) => (manhattan(u, b) < manhattan(u, a) ? b : a));
        return { kind: 'defend', x: near.x, y: near.y, radius: 1 };
      }
    }
    if (o.untilGone && !state.units.some((x) => o.untilGone!.includes(x.id))) return { kind: 'attack' };
    const help = placeToHelp(state, u);
    if (help) return { kind: 'defend', x: help.x, y: help.y, radius: HELP_ROOM };
  }
  return o;
}

/** What a unit does by the orders of its battle as they stand now, for whoever wants to show it (ui/orderWords.ts). `at` is where it is to be: its post, or the place it was sent to help. Changes nothing. */
export function standingOrder(state: GameState, u: Unit): { as: 'attack' | 'exit' | 'post' | 'help'; at?: Point } {
  // (a unit told to halt writes down where, the first time it is asked: here that is written on a copy)
  const o = effectiveOrder(state, u.order.kind === 'attack' ? { ...u } : u);
  if (o.kind === 'attack' || o.kind === 'exit') return { as: o.kind };
  const at = o.kind === 'hold' ? u.home : { x: o.x, y: o.y };
  const own = u.order.kind === 'defend' ? u.order : u.order.kind === 'hold' ? u.home : at;
  return { as: at.x === own.x && at.y === own.y ? 'post' : 'help', at: { x: at.x, y: at.y } };
}

/** Where the way off the map is. */
function exitTiles({ scenario: { exit, height } }: GameState): Point[] {
  const [from, to] = exit?.rows ?? [0, height - 1];
  return exit ? Array.from({ length: to - from + 1 }, (_, i) => ({ x: exit.x, y: from + i })) : [];
}

const waysOut = new WeakMap<GameState['terrain'], Map<string, number>>();
/** Whether men on foot can walk from here to the way off the map, as the ground is now. */
function wayOut(state: GameState, from: Point): boolean {
  let field = waysOut.get(state.terrain);
  if (!field) waysOut.set(state.terrain, (field = distanceField(state, FOOT, exitTiles(state))));
  return field.has(key(from.x, from.y));
}

/** Whether this unit is one of those that should be at the ferry now, two loads of it: of those that count and may go, the nearest. */
function nextOver(state: GameState, u: Unit): boolean {
  const { raft, exit } = state.scenario;
  if (!raft || !isFinite(groundAt(state, raft.at.x, raft.at.y).cost[FOOT]) || !mayLeave(state, u) || can(u.type, 'builds')) return false;
  const due = (v: Unit) => v.order.kind === 'exit' || (v.order.kind === 'defend' && v.order.then?.kind === 'exit' && state.turn >= (v.order.untilTurn ?? Infinity));
  const queue = state.units.filter((v) => v.side === exit!.side && !can(v.type, 'builds') && mayLeave(state, v) && due(v)).sort((a, b) => manhattan(a, raft.at) - manhattan(b, raft.at));
  return queue.indexOf(u) >= 0 && queue.indexOf(u) < raft.carries * 2;
}

/** What the crew nearest to the ferry does: builds its landing out from the bank, and then keeps out of the way. */
function planLanding(state: GameState, u: Unit): { action?: UnitAction; goto?: Point } | null {
  const { raft, exit } = state.scenario;
  if (!raft || u.side !== exit?.side || wayOut(state, u)) return null;
  const crews = state.units.filter((v) => v.side === u.side && can(v.type, 'builds')).sort((a, b) => manhattan(a.home, raft.at) - manhattan(b.home, raft.at));
  if (crews[0] !== u) return null;
  const dry = (p: Point) => isFinite(groundAt(state, p.x, p.y).cost[sapper()]);
  if (dry(raft.at)) {
    // off the landing and the way onto it
    let aside = u.home;
    for (let y = 0; y < state.scenario.height; y++)
      for (let x = 0; x < state.scenario.width; x++) {
        const p = { x, y };
        if (dry(p) && raft.landing.every((q) => manhattan(p, q) >= 2) && (aside === u.home || manhattan(p, u.home) < manhattan(aside, u.home))) aside = p;
      }
    return { goto: aside };
  }
  // the tile nearest to the ferry that can be stood on, best straight in from it, and the next one out from there
  const far = (p: Point) => manhattan(p, raft.at) + (p.x === raft.at.x || p.y === raft.at.y ? 0 : 3);
  const reach = reachableTiles(state, u);
  const spots = [...reach.keys()].map((k) => k.split(',').map(Number)).map(([x, y]) => ({ x, y })).concat({ x: u.x, y: u.y }).sort((a, b) => far(a) - far(b));
  for (const at of spots.slice(0, 3)) {
    const next = workTiles(state, u, at, 'bridge').filter((p) => manhattan(p, raft.at) < manhattan(at, raft.at))[0];
    if (next) return { action: { unitId: u.id, to: at, then: 'work', work: 'bridge', at: next } };
  }
  return { goto: spots[0] };
}

function enemiesOf(state: GameState, side: Side): readonly Unit[] {
  if (!isStill(state)) return state.units.filter((u) => u.side !== side);
  let known = ENEMIES.get(state);
  if (!known) ENEMIES.set(state, (known = new Map()));
  let them = known.get(side);
  if (!them) known.set(side, (them = state.units.filter((u) => u.side !== side)));
  return them;
}
const ENEMIES = new WeakMap<GameState, Map<Side, readonly Unit[]>>();

/** What the side's commander (commander.ts) has to ask of what is known here. */
const staffOf = (state: GameState) => ({ orderOf: (u: Unit) => battleOrder(state, u), field: (type: UnitType, to: Point[]) => distanceField(state, type, to) });

/** Whom each unit is to attack this turn, as the last orders had it: for those who look at the commander's orders (design.targets). */
const AIMS = new WeakMap<GameState, Record<string, string>>();

/** What waiting for the others takes off a tile that the enemy could hit, for a unit that is to gather first, and more for each full unit that could. */
const WAITS = 3;
/** What a fight away from the place a unit is to take counts less. */
const ASTRAY = 3;
/** An army's commander: what each man short of a guard of 3 costs him where as many enemies could get at him, and how badly hurt he falls back. */
const UNGUARDED = 3;
const GUARD = 3;
const HURT = 50;

/** What a tile costs an army's commander who fights in person: he goes in with his men, not alone, and once badly hurt he falls back. */
function leaderAt(state: GameState, u: Unit, at: Point): number {
  const threat = threatAt(state, u, at);
  if (u.hp <= HURT) return threat * HEART;
  const men = state.units.filter((v) => v.side === u.side && v.id !== u.id && fights(v) && !v.routed && manhattan(v, at) <= 2).length;
  return Math.max(0, Math.min(threat, GUARD) - men) * UNGUARDED;
}

/** Whether an enemy stands on this place, and every tile beside him is taken by others, or cannot be reached this turn by one who is around him already. */
function noRoomAt(state: GameState, u: Unit, at: Point, reach: ReturnType<typeof reachableTiles>): boolean {
  const on = (x: number, y: number) => state.units.find((v) => v.x === x && v.y === y);
  const holder = on(at.x, at.y);
  if (!holder || holder.side === u.side) return false;
  return [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([dx, dy]) => {
    const [x, y] = [at.x + dx, at.y + dy];
    if (x < 0 || y < 0 || x >= state.scenario.width || y >= state.scenario.height || !isFinite(groundAt(state, x, y).cost[u.type])) return true;
    const there = on(x, y);
    return there ? there.id !== u.id : manhattan(u, at) <= AROUND && !reach.has(key(x, y));
  });
}

/** Where this unit is trying to get to. `main`: the place that its army's commander goes for. */
function goalsFor(state: GameState, u: Unit, order: AIOrder, main?: Objective): Point[] {
  if (order.kind === 'hold') return [u.home];
  if (order.kind === 'defend') return [{ x: order.x, y: order.y }];
  const exit = state.scenario.exit;
  if (order.kind === 'exit' && exit) {
    if (!wayOut(state, u) && nextOver(state, u)) return [state.scenario.raft!.at];
    return exitTiles(state);
  }
  // Attack: go for capturable objectives if this side can win by capture,
  // otherwise toward the enemy army.
  const objs = state.objectives.filter((o) => o.capturedBy === u.side && o.owner !== u.side);
  if (main && UNIT_STATS[u.type].canCapture) return [{ x: main.x, y: main.y }];
  if (objs.length && UNIT_STATS[u.type].canCapture) return objs.map((o) => ({ x: o.x, y: o.y }));
  const enemies = enemiesOf(state, u.side);
  if (getsDown(state, u)) {
    // riders make for one that nobody is guarding, to get down there
    const open = objs.filter((o) => !o.unit && !state.units.some((v) => (v.side === u.side ? v !== u && UNIT_STATS[v.type].canCapture : fights(v)) && manhattan(v, o) <= 2));
    if (open.length) return open.map((o) => ({ x: o.x, y: o.y }));
  }
  // in a siege the ships that fight go for the enemy's ships first: those keep the harbors shut, and sink the rams
  const afloat = state.scenario.walls && isBoat(u) && !can(u.type, 'batters') ? enemies.filter((e) => isBoat(e)) : [];
  if (afloat.length) return afloat.map((e) => ({ x: e.x, y: e.y }));
  // a ship makes for the one ship whose loss would win the battle
  const prize = !state.scenario.annihilation && isBoat(u) && enemies.find((e) => isVital(state, e));
  if (prize) return [{ x: prize.x, y: prize.y }];
  if (objs.length && enemies.length) {
    // Non-infantry attackers escort: head for enemies near the objective.
    const at = main ?? objs[0];
    const near = [...enemies].sort((a, b) => manhattan(a, at) - manhattan(b, at)).slice(0, 4);
    return near.map((e) => ({ x: e.x, y: e.y }));
  }
  if (enemies.length) return enemies.map((e) => ({ x: e.x, y: e.y }));
  return [u.home];
}

// --- scoring ----------------------------------------------------------------

/** Rough count of enemy strength that could hit this tile next turn. `behind`: less for the cover there, of which an open field has some against those who shoot. */
export function threatAt(state: GameState, u: Unit, p: Point, behind = false): number {
  const [far, near] = behind ? [1 - coverAt(state, p.x, p.y) / 4, 1 - coverClose(state, p.x, p.y) / 4] : [1, 1];
  let t = 0;
  for (const e of enemiesOf(state, u.side)) {
    const s = UNIT_STATS[e.type];
    const d = manhattan(e, p);
    const reach = (s.indirect ? 0 : s.move) + (state.scenario.unarmed?.includes(e.id) ? 1 : s.maxRange) + (gainsHeight(e.type) && isHigh(terrainAt(state, e.x, e.y)) ? 1 : 0);
    if (d <= reach) t += (e.hp / 100) * (isShooter(e.type) ? far : near);
  }
  return t;
}

/** While giant crabs live, every unit goes for them, the weakest first: guns and sharpshooters from a distance, the rest close up. */
function planVsCrab(state: GameState, u: Unit): UnitAction {
  const stats = UNIT_STATS[u.type];
  const ring = liveCrabs(state).flatMap((c) => crabTiles(c).flatMap((t) => neighbors(state, t.x, t.y)).filter((p) => crabDistance(c, p) === 1));
  const field = distanceField(state, u.type, ring);
  const here = field.get(key(u.x, u.y)) ?? 99;
  const keepOff = stats.minRange > 1 || !fights(u);
  let best: { action: UnitAction; score: number } = { action: { unitId: u.id, to: { x: u.x, y: u.y }, then: 'wait' }, score: -Infinity };
  for (const node of reachableTiles(state, u).values()) {
    const tile = { x: node.x, y: node.y };
    const d = nearestCrab(state, tile);
    let pos = coverAt(state, tile.x, tile.y) * 0.3 + (here - (field.get(key(tile.x, tile.y)) ?? 99)) * 1.5;
    if (keepOff && d <= 1) pos -= 8; // it strikes whatever stands next to it
    if (keepOff && d > 1) pos += 2 - Math.max(0, d - stats.maxRange) * 0.5;
    if (state.fires?.some((f) => f.x === tile.x && f.y === tile.y)) pos -= 12; // flames from its breath: stay out
    const probe = { ...u, x: tile.x, y: tile.y, moved: u.moved || tile.x !== u.x || tile.y !== u.y };
    const target = crabsInReach(state, probe, tile, attackRange(state, probe, tile), canFireFrom(probe, tile))[0];
    if (target) {
      const s = pos + 10 + crabDamage(state, u) / 8 - (d === 1 ? 1.5 : 0) + (1000 - target.hp) / 400; // finish off a hurt one
      if (s > best.score) best = { action: { unitId: u.id, to: tile, then: 'attack', targetId: crabTarget(target.id) }, score: s };
    }
    if (pos > best.score) best = { action: { unitId: u.id, to: tile, then: 'wait' }, score: pos };
  }
  return best.action;
}

// --- engineers ----------------------------------------------------------------

const DIRS: Point[] = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];
const isWater = (t: Terrain) => t === 'river' || t === 'water';
/** How many tiles of movement a crossing must save the army before engineers bother bridging it. */
const BRIDGE_WORTH = 4;
/** How far away the way off the map counts as, where nobody can get to it yet. */
const CUT_OFF = 60;
/** The widest water engineers will start across, and the widest when their army has no other way out. */
const WIDEST = 4;
const WIDEST_CUT_OFF = 6;

/**
 * What a bridge from bank tile `b` out over the water in direction `d` saves the infantry on their way to the goal,
 * in tiles of movement, by the far bank it reaches; 0 if none. `cutOff`: how far it counts as where there is no way there at all.
 */
function crossingGain(state: GameState, inf: Map<string, number>, b: Point, d: Point, cutOff?: number): number {
  const from = inf.get(key(b.x, b.y)) ?? cutOff;
  if (from === undefined) return 0;
  for (let k = 1; k <= (cutOff ? WIDEST_CUT_OFF : WIDEST) + 1; k++) {
    const x = b.x + d.x * k;
    const y = b.y + d.y * k;
    if (x < 0 || y < 0 || x >= state.scenario.width || y >= state.scenario.height) return 0;
    const t = terrainAt(state, x, y);
    if (k === 1 && !isWater(t)) return 0;
    if (isWater(t)) continue;
    const far = inf.get(key(x, y));
    if (far === undefined || !isFinite(TERRAIN[t].cost[FOOT])) return 0;
    return from - (far + k);
  }
  return 0;
}

/** Whether the side has fighting men near this bank who have yet to cross: no one needs a bridge to an empty shore. */
function wanted(state: GameState, inf: Map<string, number>, side: Side, b: Point): boolean {
  const here = inf.get(key(b.x, b.y)) ?? 99;
  return state.units.some((f) => f.side === side && !can(f.type, 'builds') && fights(f) && manhattan(f, b) <= 6 && (inf.get(key(f.x, f.y)) ?? 99) >= here - 2);
}

/** Banks (or bridges part way over) worth bridging from, by what each saves. */
function crossings(state: GameState, inf: Map<string, number>, side: Side, cutOff?: number): { at: Point; gain: number }[] {
  const out: { at: Point; gain: number }[] = [];
  for (let y = 0; y < state.scenario.height; y++)
    for (let x = 0; x < state.scenario.width; x++) {
      if (!isFinite(groundAt(state, x, y).cost[FOOT]) || !wanted(state, inf, side, { x, y })) continue;
      const gain = Math.max(...DIRS.map((d) => crossingGain(state, inf, { x, y }, d, cutOff)));
      if (gain >= BRIDGE_WORTH) out.push({ at: { x, y }, gain });
    }
  return out;
}

/** How near an enemy has to be for engineers to set logs before him: about two turns' march. */
const LOGS_WITHIN = 9;

/**
 * Where engineers should set logs: next to them, on ground that one of the enemy has to cross to get at a unit that is
 * holding its place, before as many of those as can be. Not behind others who would meet him first, as inside a fort,
 * nor where anyone of their own side near by is still to go forward, nor across a road that reinforcements will want,
 * nor with the enemy already upon it.
 */
function logsBefore(state: GameState, u: Unit, enemies: Unit[]): Point | null {
  const friends = state.units.filter((v) => v.side === u.side && v.id !== u.id && fights(v) && !isBoat(v));
  const holds = (v: Unit) => ['hold', 'defend'].includes(effectiveOrder(state, v).kind);
  let best: { p: Point; score: number } | null = null;
  for (const p of workTiles(state, u, { x: u.x, y: u.y }, 'spike')) {
    if (objectiveAt(state, p.x, p.y) || enemies.some((e) => manhattan(e, p) < 2)) continue;
    if (terrainAt(state, p.x, p.y) === 'road' && pendingReinforcements(state, u.side)) continue;
    const around = friends.filter((v) => manhattan(v, p) <= 3);
    if (!around.every(holds)) continue;
    for (const e of enemies) {
      const far = manhattan(e, p);
      if (far > LOGS_WITHIN || around.some((v) => manhattan(e, v) < far)) continue;
      // in front of the engineers themselves, the logs cover whoever stands in line with them; elsewhere only those behind
      const front = manhattan(e, u) > far;
      const behind = around.filter((v) => manhattan(v, p) <= 2 && (front || manhattan(e, v) > far)).length;
      const score = behind * 3 - far;
      if (behind && (!best || score > best.score)) best = { p, score };
    }
  }
  return best?.p ?? null;
}

/**
 * Engineers' work, if any is worth doing where they stand: a bridge on the way to the goal, a bridge burned before
 * an enemy who would use it, or earthworks and logs near the enemy for a unit holding its ground. Otherwise, perhaps a bank
 * to go and bridge from.
 */
function planEngineer(state: GameState, u: Unit, order: AIOrder): { action?: UnitAction; goto?: Point } {
  const here = { x: u.x, y: u.y };
  const work = (kind: 'bridge' | 'burn' | 'dig' | 'clear' | 'spike', at: Point): UnitAction => ({ unitId: u.id, to: here, then: 'work', work: kind, at });
  const enemies = enemiesOf(state, u.side).filter(fights);
  const near = enemies.reduce((m, e) => Math.min(m, manhattan(e, u)), 99);
  if (order.kind === 'attack' || (order.kind === 'exit' && !wayOut(state, here))) {
    // an army with no way out at all wants one more than anything
    const cutOff = order.kind === 'exit' ? CUT_OFF : undefined;
    // logs in the way of the army's horses and guns
    const logs = workTiles(state, u, here, 'clear')[0];
    if (logs) return { action: work('clear', logs) };
    const spots = workTiles(state, u, here, 'bridge');
    // a bridge that is meant to be built: each crew works on the one it started beside. With a way off the map to get to, the army's needs decide.
    if (!state.scenario.exit) {
      const left = toBridge(state).sort((a, b) => manhattan(a, u.home) - manhattan(b, u.home));
      const next = left.find((p) => spots.some((q) => q.x === p.x && q.y === p.y));
      if (next && next.y === left[0].y) return { action: work('bridge', next) };
      const from = left[0] && neighbors(state, left[0].x, left[0].y).filter((p) => isFinite(groundAt(state, p.x, p.y).cost[sapper()])).sort((a, b) => manhattan(a, u.home) - manhattan(b, u.home))[0];
      if (from) return { goto: from };
    }
    const inf = distanceField(state, FOOT, goalsFor(state, { ...u, type: FOOT }, order));
    // the ferry's landing is not theirs to build on
    const clear = (p: Point) => !state.scenario.raft || state.scenario.exit?.side !== u.side || manhattan(p, state.scenario.raft.at) > 2;
    const best = spots
      .filter(clear)
      .map((p) => ({ p, gain: crossingGain(state, inf, here, { x: p.x - u.x, y: p.y - u.y }, cutOff) }))
      .sort((a, b) => b.gain - a.gain)[0];
    if (best && best.gain >= BRIDGE_WORTH && wanted(state, inf, u.side, here)) return { action: work('bridge', best.p) };
    const site = crossings(state, inf, u.side, cutOff)
      .filter((c) => clear(c.at) && !enemies.some((e) => manhattan(e, c.at) <= 1))
      .sort((a, b) => b.gain - manhattan(u, b.at) * 0.5 - (a.gain - manhattan(u, a.at) * 0.5))[0];
    // nothing to bridge: keep behind the army, not at its head
    return { goto: site ? site.at : u.home };
  }
  if (order.kind === 'hold' || order.kind === 'defend') {
    const anchor = order.kind === 'hold' ? u.home : { x: order.x, y: order.y };
    for (const b of workTiles(state, u, here, 'burn')) {
      const before = distanceField(state, FOOT, [anchor]);
      const after = distanceField({ ...state, terrain: state.terrain.map((row, y) => (y === b.y ? row.map((t, x) => (x === b.x ? 'river' : t)) : row)) }, FOOT, [anchor]);
      const longer = (v: Unit) => (after.get(key(v.x, v.y)) ?? 99) - (before.get(key(v.x, v.y)) ?? 99);
      // burned before an enemy close by who would need it, stranding none of the side's own men
      const stopsEnemy = enemies.some((e) => manhattan(e, b) <= 8 && longer(e) >= BRIDGE_WORTH);
      const strands = state.units.some((f) => f.side === u.side && fights(f) && longer(f) >= BRIDGE_WORTH);
      if (stopsEnemy && !strands) return { action: work('burn', b) };
    }
    if (near <= 7) {
      // dig in where friends stand without good cover first, then where the engineers stand
      const spots = workTiles(state, u, here, 'dig');
      const friend = spots.find((p) => {
        const f = state.units.find((v) => v.x === p.x && v.y === p.y && v.id !== u.id);
        return f && fights(f);
      });
      // then out along the line, next to friends
      // never out in front, where the enemy would have the use of it
      const besideFriend = (p: Point) =>
        state.units.some((v) => v.side === u.side && v.id !== u.id && fights(v) && manhattan(v, p) === 1) && !enemies.some((e) => manhattan(e, p) <= 2);
      const spot = friend ?? spots.find((p) => p.x === u.x && p.y === u.y);
      if (spot) return { action: work('dig', spot) };
      // with the line dug in: logs before it, then more earthworks beside it
      const beside = spots.find(besideFriend);
      const logs = logsBefore(state, u, enemies);
      if (logs) return { action: work('spike', logs) };
      if (beside) return { action: work('dig', beside) };
    } else {
      const logs = logsBefore(state, u, enemies);
      if (logs) return { action: work('spike', logs) };
    }
  }
  return {};
}

// --- signal corps --------------------------------------------------------------

/**
 * The hill or fort a Signal Corps unit should stand on: free, overlooking the enemy where its side's guns can reach,
 * near at hand, and out of the enemy's way. Null with no guns to spot for.
 */
function signalPost(state: GameState, u: Unit): Point | null {
  const guns = state.units.filter((g) => g.side === u.side && UNIT_STATS[g.type].guns);
  if (!guns.length) return null;
  const enemies = enemiesOf(state, u.side).filter(fights);
  let best: { p: Point; score: number } | null = null;
  for (let y = 0; y < state.scenario.height; y++)
    for (let x = 0; x < state.scenario.width; x++) {
      if (!isHigh(terrainAt(state, x, y))) continue;
      const other = state.units.find((v) => v.x === x && v.y === y);
      if (other && other.id !== u.id) continue;
      const p = { x, y };
      // guns close enough to fire into what it sees, and enemies it can see
      const covered = guns.filter((g) => manhattan(g, p) <= SIGNAL_REACH + 3).length;
      if (!covered) continue;
      const seen = enemies.filter((e) => manhattan(e, p) <= SIGNAL_REACH).length;
      const near = enemies.reduce((m, e) => Math.min(m, manhattan(e, p)), 99);
      const score = Math.min(covered, 4) * 2 + Math.min(seen, 4) * 1.5 - manhattan(u, p) * 0.4 - (near <= 2 ? (3 - near) * 5 : 0);
      if (!best || score > best.score) best = { p, score };
    }
  return best?.p ?? null;
}

// --- ambulances -----------------------------------------------------------------

/**
 * An ambulance keeps close behind the fighting: it tends the unit most in need that it can reach and that did not
 * attack this turn, weighed against the danger of going there. Otherwise it makes for wounded units, and with its
 * supplies used up it goes back to where it started. It never stops within the enemy's reach without two units
 * of its own near it that are as close to them, or it is taken.
 */
function planAmbulance(state: GameState, u: Unit): UnitAction {
  const enemies = enemiesOf(state, u.side).filter(fights);
  const closest = (p: Point) => enemies.reduce((m, e) => Math.min(m, manhattan(e, p)), 99);
  const friends = state.units.filter((v) => v.side === u.side && fights(v));
  const exposed = (p: Point) => threatAt(state, u, p) > 0 && friends.filter((v) => manhattan(v, p) <= 2 && closest(v) <= closest(p)).length < 2;
  const danger = (p: Point) => 1.6 * threatAt(state, u, p) * (1 - coverAt(state, p.x, p.y) / 5) + (closest(p) <= 1 ? 6 : 0) + (exposed(p) ? 4 : 0);
  const hurt = aidLeft(state, u) ? state.units.filter((v) => v.side === u.side && fights(v) && !isBoat(v) && (v.start ?? 100) - v.hp >= 10) : [];
  const field = distanceField(state, u.type, hurt.length ? hurt.map((v) => ({ x: v.x, y: v.y })) : [u.home]);
  let best: Candidate = { action: { unitId: u.id, to: { x: u.x, y: u.y }, then: 'wait' }, score: -Infinity };
  for (const node of reachableTiles(state, u).values()) {
    const to = { x: node.x, y: node.y };
    const pos = -danger(to) - (field.get(key(to.x, to.y)) ?? 99) * 0.5 - (objectiveAt(state, to.x, to.y) ? 5 : 0);
    if (pos > best.score) best = { action: { unitId: u.id, to, then: 'wait' }, score: pos };
    for (const at of workTiles(state, u, to, 'tend')) {
      const v = state.units.find((w) => w.x === at.x && w.y === at.y)!;
      // a unit near breaking point gains the most from a few more men
      const score = pos + (aidFor(state, u, v) / 10) * (4 + (100 - v.hp) / 50) * (UNIT_STATS[v.type].value / 10);
      if (score > best.score) best = { action: { unitId: u.id, to, then: 'work', work: 'tend', at }, score };
    }
  }
  return best.action;
}

/**
 * Ordnance wagons go last, to where the most volleys are wanted beside them when the next turn starts, weighed against
 * the danger. With nobody running short they keep a little behind the units nearest the enemy.
 */
function planOrdnance(state: GameState, u: Unit): UnitAction {
  const enemies = enemiesOf(state, u.side).filter(fights);
  const closest = (p: Point) => enemies.reduce((m, e) => Math.min(m, manhattan(e, p)), 99);
  const danger = (p: Point) => 1.6 * threatAt(state, u, p) * (1 - coverAt(state, p.x, p.y) / 5) + (closest(p) <= 1 ? 6 : 0);
  const mine = state.units.filter((v) => v.side === u.side && VOLLEYS[v.type] !== undefined);
  // no use where another wagon already stands
  const wants = (v: Unit) => {
    const left = volleysLeft(state, v);
    const other = state.units.some((w) => w.id !== u.id && can(w.type, 'supplies') && w.side === u.side && manhattan(w, v) === 1);
    return left === null || other ? 0 : VOLLEYS[v.type]! - left;
  };
  const short = mine.filter((v) => wants(v) >= 2);
  const front = Math.min(...mine.map(closest));
  const goals = short.length ? short : mine.filter((v) => closest(v) <= front + 3);
  const field = distanceField(state, u.type, goals.length ? goals.map((v) => ({ x: v.x, y: v.y })) : [u.home]);
  let best: Candidate = { action: { unitId: u.id, to: { x: u.x, y: u.y }, then: 'wait' }, score: -Infinity };
  for (const node of reachableTiles(state, u).values()) {
    const to = { x: node.x, y: node.y };
    const off = field.get(key(to.x, to.y)) ?? 99;
    const served = mine.reduce((n, v) => n + (manhattan(v, to) === 1 ? wants(v) : 0), 0);
    const score = served * 1.5 - danger(to) - Math.max(0, off - (short.length ? 1 : 2)) * 0.5 - (objectiveAt(state, to.x, to.y) ? 5 : 0);
    if (score > best.score) best = { action: { unitId: u.id, to, then: 'wait' }, score };
  }
  return best.action;
}

/** Men on foot in a burning fort put a fire out if they can get to one, from the best cover there is. */
function fightFire(state: GameState, u: Unit): UnitAction | null {
  if (!state.blaze?.length) return null;
  let best: { action: UnitAction; stars: number } | null = null;
  for (const n of reachableTiles(state, u).values()) {
    const to = { x: n.x, y: n.y };
    const [at] = workTiles(state, u, to, 'douse');
    const stars = coverAt(state, to.x, to.y);
    if (at && (!best || stars > best.stars)) best = { action: { unitId: u.id, to, then: 'work', work: 'douse', at }, stars };
  }
  return best && best.action;
}

/**
 * The best thing for a unit to do now. It can be told to stay off a tile, to make way there. Otherwise it keeps to a
 * plan the enemy has seen (Scouts' report) if it still can, in the best way there is.
 */
export function planUnit(state: GameState, u: Unit, keepOff?: Point): UnitAction {
  const plan = keepOff ? undefined : planOf(state, u);
  const free = () => bestAction(state, u, keepOff)!;
  if (!plan) return free();
  if (plan.kind === 'move') {
    // a unit on the march still turns on an enemy who has come within its reach
    const now = free();
    return now.then === 'attack' || now.then === 'capture' ? now : bestAction(state, u, undefined, plan) ?? now;
  }
  return bestAction(state, u, undefined, plan) ?? free();
}

/** How near the nearest enemy is, in tiles, when riders get down to hold a place they keep. */
export const STANDS = { from: 3, to: 6 };

/** Riders on a place their side keeps get down before the enemy is there, if they shoot farther on foot than from the saddle. */
function standAfoot(state: GameState, u: Unit): UnitAction | null {
  const foot = UNIT_STATS[u.type].afoot;
  if (!foot || !getsDown(state, u) || UNIT_STATS[foot].maxRange <= UNIT_STATS[u.type].maxRange) return null;
  const at = { x: u.x, y: u.y };
  if (!state.objectives.some((o) => o.owner === u.side && o.capturedBy !== u.side && o.x === at.x && o.y === at.y)) return null;
  const near = enemiesOf(state, u.side).filter(fights).reduce((m, e) => Math.min(m, manhattan(e, at)), 99);
  return near >= STANDS.from && near <= STANDS.to && workTiles(state, u, at, 'dismount').length ? { unitId: u.id, to: at, then: 'work', work: 'dismount', at } : null;
}

/**
 * Dismounted cavalry: whether this unit should get down at an objective that no infantry is near enough to take, or back
 * on its horses once there is nothing left to do on foot.
 */
function changeHorses(state: GameState, u: Unit): UnitAction | null {
  if (!hasRule(state, 'dismount') || (!UNIT_STATS[u.type].afoot && !UNIT_STATS[u.type].mounted)) return null;
  const enemies = enemiesOf(state, u.side).filter(fights);
  const near = (p: Point) => enemies.reduce((m, e) => Math.min(m, manhattan(e, p)), 99);
  const wanted = state.objectives.filter((o) => !o.unit && o.owner !== u.side && o.capturedBy === u.side);
  if (UNIT_STATS[u.type].mounted) {
    const mine = objectiveAt(state, u.x, u.y);
    const busy = near(u) <= 2 || wanted.some((o) => manhattan(o, u) <= UNIT_STATS[u.type].move) || (!!mine && near(u) <= 6);
    return !busy && workTiles(state, u, u, 'mount').length ? { unitId: u.id, to: { x: u.x, y: u.y }, then: 'work', work: 'mount', at: { x: u.x, y: u.y } } : null;
  }
  const stand = standAfoot(state, u);
  if (stand) return stand;
  const reach = reachableTiles(state, u);
  const free = (v: Unit, o: Point): boolean => {
    const order = effectiveOrder(state, v);
    const post = order.kind === 'hold' ? v.home : order.kind === 'defend' ? order : null;
    return order.kind !== 'exit' && !(post && manhattan(post, o) > ('radius' in order ? order.radius : 0) + 1);
  };
  for (const o of wanted) {
    const holder = state.units.find((v) => v.x === o.x && v.y === o.y);
    if ((holder && holder !== u) || !reach.has(key(o.x, o.y))) continue;
    // infantry that can start on it this turn is better, and quicker
    if (state.units.some((v) => v.side === u.side && !v.acted && UNIT_STATS[v.type].canCapture && manhattan(v, o) <= UNIT_STATS[v.type].move && reachableTiles(state, v).has(key(o.x, o.y)))) continue;
    // (the one of them who risks the least, and nobody if he would be shot off it before he could start)
    if (getsDownOn(state, u.side, o, (v) => free(v, o)) !== u) continue;
    return { unitId: u.id, to: { x: o.x, y: o.y }, then: 'work', work: 'dismount', at: { x: o.x, y: o.y } };
  }
  return null;
}

/** How much a unit minds what the enemy could do to it next turn, on its way to take an objective and holding a post. */
const MINDS_TAKING = 0.4;
const MINDS_HOLDING = 0.5;

/**
 * A siege (works.ts). What can batter a wall goes for the weakest wall in the battle and batters it: every ram on the same
 * tile, so that one breach is made soon and not three late. A ship with troops aboard lands them where they can walk from
 * to what they are after, by the shortest way; until there is such a place it keeps out of reach where it is. What throws stones
 * leaves the wall alone once the hole in it is wide enough, as long as it has somebody worth a stone in range.
 */
function planSiege(state: GameState, u: Unit, order: AIOrder): { action?: UnitAction; goto?: Point[] } | null {
  const breaks = can(u.type, 'batters') && !!state.scenario.walls && state.scenario.walls.side !== u.side; // the engines of a city throw at whoever comes
  if (!u.carries && !breaks) return null;
  const free = (p: Point) => (unitAt(state, p.x, p.y)?.id ?? u.id) === u.id;
  const stands = [...reachableTiles(state, u).values()].filter(free);
  if (u.carries) {
    const troops = u.carries;
    const field = distanceField(state, troops, goalsFor(state, { ...u, type: troops }, order));
    const far = (p: Point) => field.get(key(p.x, p.y)) ?? Infinity;
    let best: { from: Point; at: Point } | null = null;
    for (const from of stands)
      for (const at of workTiles(state, u, from, 'land')) if (isFinite(far(at)) && (!best || far(at) < far(best.at))) best = { from, at };
    if (best) return { action: { unitId: u.id, to: { x: best.from.x, y: best.from.y }, then: 'work', work: 'land', at: best.at } };
    // no way in this turn: make for the water beside the nearest place there is one, or wait for the rams to make one
    const shores: Point[] = [];
    for (const [k, d] of field) {
      const [x, y] = k.split(',').map(Number);
      if (!isFinite(d) || unitAt(state, x, y)) continue;
      shores.push(...neighbors(state, x, y).filter((p) => isFinite(groundAt(state, p.x, p.y).cost[u.type])));
    }
    // none yet: come up behind the rams, three tiles off the wall they are at, which is out of reach of the men on it
    const rams = state.units.filter((v) => v.side === u.side && can(v.type, 'batters') && isBoat(v));
    const near: Point[] = [];
    for (let y = 0; y < state.scenario.height; y++)
      for (let x = 0; x < state.scenario.width; x++) {
        if (!isFinite(groundAt(state, x, y).cost[u.type]) || !rams.some((v) => manhattan(v, { x, y }) === 2)) continue;
        if (enemiesOf(state, u.side).some((e) => fights(e) && manhattan(e, { x, y }) <= UNIT_STATS[e.type].maxRange + 1)) continue;
        near.push({ x, y });
      }
    // a ship full of soldiers does not fight: it goes to the way in if there is one, by water that nobody reaches, and waits
    const way = shores.length ? distanceField(state, u.type, shores) : near.length ? distanceField(state, u.type, near) : null;
    const safe = stands.filter((p) => !enemiesOf(state, u.side).some((e) => fights(e) && manhattan(e, p) <= UNIT_STATS[e.type].maxRange));
    const next = way && (shores.length && !safe.length ? stands : safe).sort((a, b) => (way.get(key(a.x, a.y)) ?? 99) - (way.get(key(b.x, b.y)) ?? 99))[0];
    return { action: { unitId: u.id, to: next ? { x: next.x, y: next.y } : { x: u.x, y: u.y }, then: 'wait' } };
  }
  const { maxRange, indirect } = UNIT_STATS[u.type];
  if (indirect && breachWide(state, u)) {
    const shot = bestAction(state, u, undefined, undefined, { x: u.x, y: u.y });
    if (shot?.then === 'attack') return { action: shot };
  }
  // what throws stones stays where it is and throws: moving would cost it the throw, and take it up to the men on the wall
  let hit: { from: Point; at: Point; left: number } | null = null;
  for (const from of indirect ? [{ x: u.x, y: u.y }] : stands)
    for (const at of workTiles(state, u, from, 'batter')) {
      // of two walls as weak as each other, the one with somebody on it: the blow hurts him too
      const left = wallLeft(state, at) - (unitAt(state, at.x, at.y) ? 0.5 : 0);
      if (!hit || left < hit.left || (indirect && left === hit.left && manhattan(from, at) < manhattan(from, hit.at))) hit = { from, at, left };
    }
  if (hit) return { action: { unitId: u.id, to: { x: hit.from.x, y: hit.from.y }, then: 'work', work: 'batter', at: hit.at } };
  // the walls it could come next to at all, or within a throw of, and of those the weakest
  const beside: { p: Point; left: number }[] = [];
  for (let y = 0; y < state.scenario.height; y++)
    for (let x = 0; x < state.scenario.width; x++) {
      const left = wallLeft(state, { x, y });
      if (!left) continue;
      const from = indirect ? tilesWithin(state, { x, y }, maxRange) : ramTiles(state, u.type, { x, y });
      for (const p of from) if (isFinite(groundAt(state, p.x, p.y).cost[u.type])) beside.push({ p, left });
    }
  // only those it can get to count: a wall across the water is no use to an engine on land
  const reach = distanceField(state, u.type, [{ x: u.x, y: u.y }]);
  const open = beside.filter((b) => reach.has(key(b.p.x, b.p.y)));
  if (!open.length) return null;
  const least = Math.min(...open.map((b) => b.left));
  return { goto: open.filter((b) => b.left === least).map((b) => b.p) };
}

/** The turn up to which no fight to the end has gone on too long, also where nobody had any orders to begin with. */
const LONG = 20;
/** Whether a fight to the end has gone on far too long: then nobody minds any more what it costs. */
export const isOverdue = (state: GameState): boolean => !!state.scenario.annihilation && state.turn > Math.max(state.scenario.annihilation.ordersEnd * 3, LONG);

/** The best action, or the best that carries out `plan`: null if none does any more. */
function bestAction(state: GameState, u: Unit, keepOff?: Point, plan?: UnitPlan, only?: Point, all?: Choices): UnitAction | null {
  if (crabAlive(state)) return planVsCrab(state, u);
  const leaving = u.order.kind === 'exit' || (u.order.kind === 'defend' && effectiveOrder(state, u).kind === 'exit');
  if (can(u.type, 'heals') && !(leaving && (wayOut(state, u) || nextOver(state, u)))) return planAmbulance(state, u);
  if (can(u.type, 'supplies')) return planOrdnance(state, u);
  const flames = fightFire(state, u);
  if (flames) return flames;
  const change = keepOff || plan || only ? null : changeHorses(state, u);
  if (change) return change;
  const own = effectiveOrder(state, u);
  const design = own.kind === 'attack' ? designOf(state, u.side, staffOf(state)) : null;
  const task = design && taskOf(state, u, staffOf(state));
  // a unit that is to keep a place is under orders to defend it, as if the battle had said so
  const order: AIOrder = task?.as === 'keep' && task.place ? { kind: 'defend', x: task.place.x, y: task.place.y, radius: 1 } : own;
  const mortar = isMortar(state, u) ? attackRange(state, u, u) : null;
  const stats = state.scenario.unarmed?.includes(u.id) ? { ...UNIT_STATS[u.type], maxRange: 1 } : mortar ? { ...UNIT_STATS[u.type], minRange: mortar.min, maxRange: mortar.max } : throwsLeft(state, u) === 0 ? { ...UNIT_STATS[u.type], maxRange: 1 } : UNIT_STATS[u.type];
  const shooter = stats.maxRange > 1 && isShooter(u.type);
  // whoever has no task of its own, guns above all, goes along with the main attack, if there is one: a side that has to have all its places goes for them at once
  const bound = task?.place ?? (state.scenario.needsAll?.includes(u.side) ? undefined : design?.plan === 'siege' ? undefined : state.objectives.find((o) => o.id === design?.main));
  let goals = goalsFor(state, u, order, bound);
  if (can(u.type, 'builds')) {
    const task = (order.kind === 'exit' && planLanding(state, u)) || planEngineer(state, u, order);
    if (task.action) return task.action;
    if (task.goto) goals = [task.goto];
  }
  if (stats.maxRange > 0 && goals.every((g) => !isFinite(groundAt(state, g.x, g.y).cost[u.type]))) {
    // boats can't go where their targets stand: they make for the water within range of them
    const near: Point[] = [];
    for (let y = 0; y < state.scenario.height; y++)
      for (let x = 0; x < state.scenario.width; x++)
        if (isFinite(groundAt(state, x, y).cost[u.type]) && goals.some((g) => manhattan(g, { x, y }) <= stats.maxRange && canFireAt(state, u, { x, y }, g))) near.push({ x, y });
    if (near.length) goals = near;
  }
  const siege = keepOff || plan || only ? null : planSiege(state, u, order);
  if (siege?.action) return siege.action;
  if (siege?.goto) goals = siege.goto;
  if (can(u.type, 'signals')) {
    const post = signalPost(state, u);
    if (post && post.x === u.x && post.y === u.y) return { unitId: u.id, to: post, then: 'wait' };
    goals = [post ?? u.home];
  }
  const round = (task?.as === 'flank' || task?.as === 'bait') && task.place ? task.place : null;
  const field = round ? fieldRound(state, u, round) : distanceField(state, u.type, goals);
  // riders who go round keep together, and an army's commander keeps near his men
  const pack = round ? state.units.filter((v) => v.id !== u.id && v.side === u.side && design!.tasks[v.id]?.as === task!.as) : [];
  const leads = !crabAlive(state) && fights(u) && !isVital(state, u) && !!inPersonWith(state.scenario, u);
  const here = field.get(key(u.x, u.y)) ?? 99;
  const reach = reachableTiles(state, u);
  // an enemy on the place he goes for, and no room left beside him: anywhere around it is as near as he can get, so he fights there and does not queue
  const full = (task?.as === 'take' || task?.as === 'flank') && !task.waits && task.place && noRoomAt(state, u, task.place, reach) ? task.place : null;
  const nearby = full ? Math.min(...[...reach.values()].filter((n) => manhattan(n, full) <= AROUND).map((n) => field.get(key(n.x, n.y)) ?? 99)) : 0;

  const anchor: Point | null = order.kind === 'hold' ? u.home : order.kind === 'defend' ? { x: order.x, y: order.y } : null;
  const radius = 'radius' in order ? order.radius : 0;
  const enemies = enemiesOf(state, u.side);
  const precious = !state.asOrdered && isVital(state, u) ? preciousWay(state, u.side) : null;
  const engaged = anchor ? enemies.some((e) => manhattan(e, anchor) <= radius + 2) : true;

  // under the Ammunition rule, one that is running out wants to be beside a wagon when its next turn starts
  const volleys = volleysLeft(state, u);
  const short = volleys === null || volleys > 2 ? 0 : [7, 3, 1][volleys];
  // and one without water wants to begin its next turn beside some
  const thirst = [0, 2, 4][thirstOf(u)];

  // a fight to the end that has gone on far too long: stop minding what it costs
  const last = state.scenario.annihilation;
  const overdue = isOverdue(state);
  let best: Candidate = { action: { unitId: u.id, to: { x: u.x, y: u.y }, then: 'wait' }, score: -Infinity };
  // A unit holding a post in a trench keeps to it: leaving for worse ground costs dearly,
  // unless the enemy is standing on one of the side's objectives and has to be thrown off.
  const inTrench = terrainAt(state, u.x, u.y) === 'fort' || terrainAt(state, u.x, u.y) === 'works';
  const coverHere = coverAt(state, u.x, u.y);
  const objectiveTaken = state.objectives.some(
    (o) => o.capturedBy !== u.side && (hasFallen(state, o) || enemies.some((e) => e.x === o.x && e.y === o.y)),
  );
  // When the enemy reaches one of the side's objectives, units holding trenches close by go to its help.
  const rally = anchor && inTrench
    ? state.objectives.find(
        (o) =>
          o.capturedBy !== u.side &&
          manhattan(u, o) <= RALLY_RANGE &&
          enemies.some((e) => manhattan(e, o) <= 1),
      )
    : undefined;
  const holding = inTrench && anchor !== null && manhattan(u, anchor) <= radius && !objectiveTaken && !rally;

  // whoever the enemy can already get at is in the fight, and waits for nobody
  const inReach = !!task?.waits && threatAt(state, u, u) > 0;
  const threatHere = inReach ? threatAt(state, u, u) : 0;
  const view = outlook(state, u);
  const mark = firesAt(state, u);
  // On Normal and Hard it minds what the enemy could do to it next turn, unless the battle is about to be lost anyway.
  const sharp = isSharp(state);
  const lateIn = (state.scenario.draws || state.scenario.turnLimitWinner !== u.side) && state.scenario.turnLimit - state.turn < 3 && !last;
  // What wins the battle comes before a good trade: whoever has a place to take or a post to keep minds the danger less.
  const wanted = order.kind === 'attack' ? state.objectives.filter((o) => o.capturedBy === u.side && o.owner !== u.side) : [];
  const minds = !sharp || overdue ? 0 : chasing(state, u.side) && !anchor ? 0 : lateIn ? 0.3 : wanted.length ? MINDS_TAKING : anchor ? MINDS_HOLDING : 0.7;
  const deciding = state.objectives.filter((o) => decides(state, o));
  /** What it would do there, for whoever chooses among them: the best on each tile, and the best of all. */
  const offer = (score: number, action: UnitAction, hope = 0): void => {
    if (score > best.score) best = { action, score };
    if (!all) return;
    const at = choiceKey(action);
    if (score > (all.get(at)?.score ?? -Infinity)) all.set(at, { action, score, hope });
  };
  /** What it is worth to stand on a tile when the enemy moves next: less where he can get at it. */
  const danger = (tile: Point): number => {
    let at = 0;
    if (shooter) {
      // Guns and sharpshooters stay out of reach of enemy infantry and want targets next turn.
      const adjEnemies = enemies.filter((e) => !UNIT_STATS[e.type].indirect && manhattan(e, tile) <= UNIT_STATS[e.type].move).length;
      // but not in a fight to the end that has gone on far too long: a battery that fled out of reach of ships would never come back
      // (a battery that has been told whom to fire at goes up to do it, with the foot beside it)
      if (!overdue) at -= adjEnemies * (mark ? 0.5 : 2.5);
      const inRange = enemies.some((e) => {
        const d = manhattan(e, tile);
        return d >= stats.minRange && d <= Math.max(blindFire(state, u)?.range ?? 0, stats.maxRange + (gainsHeight(u.type) && isHigh(terrainAt(state, tile.x, tile.y)) ? 1 : 0)) && canFireAt(state, u, tile, e);
      });
      if (inRange) at += 2;
      // two batteries side by side cannot hit each other, and would stand there for good
      if (overdue && enemies.some((e) => manhattan(e, tile) < stats.minRange)) at -= 20;
    } else if (sharp && !can(u.type, 'builds') && !can(u.type, 'signals') && fights(u)) {
      if (!deciding.some((o) => o.x === tile.x && o.y === tile.y)) at -= minds * exposure(view, tile);
    } else {
      // civilians keep well away from danger
      // civilians, and engineers, who are too few to fight a line of battle
      at -= threatAt(state, u, tile, true) * (can(u.type, 'builds') ? 2 : can(u.type, 'signals') || !fights(u) ? 3 : 0.4);
    }
    return at;
  };
  // the way off counts for far more than a fight, and so may an objective
  const press = order.kind === 'attack' && order.press && u.type === FOOT && wanted.length ? order.press : 1.5;
  const vital = isVital(state, u);
  // one that shoots and goes back is not where it shot from when he does
  const rides = can(u.type, 'ridesOff');
  const dangerHere = rides ? danger(u) : 0;
  for (const node of reach.values()) {
    const tile = { x: node.x, y: node.y };
    if (keepOff && tile.x === keepOff.x && tile.y === keepOff.y) continue;
    if (only && (tile.x !== only.x || tile.y !== only.y)) continue;
    if (plan && plan.kind !== 'attack' && (tile.x !== plan.to.x || tile.y !== plan.to.y)) continue;
    const stars = coverAt(state, tile.x, tile.y);
    // rifle pits and walls steady whoever stands there: worth as much as a star of cover
    let pos = (stars + steadies(state, u, tile)) * 0.6;
    // a torpedo can cost a ship most of its strength
    if (tile.x !== u.x || tile.y !== u.y) pos -= mineRisk(state, u, tile) * stats.value * 0.7;
    if (terrainAt(state, tile.x, tile.y) === 'crater') pos -= 3; // a trap
    if (ablazeAt(state, tile)) pos -= 8; // get out of the fire
    if (short && besideOrdnance(state, u.side, tile)) pos += short;
    if (thirst && drinksAt(state, tile)) pos += thirst;
    if (holding && stars < coverHere) pos -= (coverHere - stars) * COVER_KEPT;

    if (anchor) {
      const off = rally ? Math.min(manhattan(tile, anchor), Math.max(0, manhattan(tile, rally) - 1)) : manhattan(tile, anchor);
      if (off > radius + (engaged ? 1 : 0)) pos -= (off - radius) * 4;
      if (rally) pos += (manhattan(u, rally) - manhattan(tile, rally)) * 0.8;
      // Defend orders march toward the point first.
      if (order.kind === 'defend') pos += ((field.get(key(u.x, u.y)) ?? 99) - (field.get(key(tile.x, tile.y)) ?? 99)) * 0.8;
    } else {
      const d = full && manhattan(tile, full) <= AROUND ? nearby : field.get(key(tile.x, tile.y)) ?? 99;
      // (a commander who is badly hurt is done with going forward, unless that would keep a fight to the end from ever ending)
      if (!(leads && !overdue && u.hp <= HURT && order.kind === 'attack')) pos += (here - d) * (order.kind === 'exit' ? (fights(u) ? 4 : 2.5) : press);
      // those who are to gather come up, but not to where the enemy could get at them one by one
      if (task?.waits) {
        const threat = threatAt(state, u, tile);
        // whoever he can get at already may fight where it is, but goes no deeper
        if (inReach) pos -= WAITS * Math.max(0, threat - threatHere);
        else if (threat > 0) pos -= WAITS * (1 + threat);
      }
    }

    const risk = danger(tile);
    pos += risk;
    if (pack.length) pos -= Math.max(0, Math.min(...pack.map((v) => manhattan(v, tile))) - FLANK.apart) * FLANK.straying;
    if (leads && !overdue) pos -= leaderAt(state, u, tile);
    // the unit its army cannot fight on without keeps out of what could be done to it next turn
    if (vital) pos -= threatAt(state, u, tile, true) * HEART * (precious?.minds ?? 1);

    // Defenders: sit on threatened objectives so they cannot be captured.
    const obj = objectiveAt(state, tile.x, tile.y);
    if (obj && obj.capturedBy !== u.side && hasFallen(state, obj) && fights(u)) pos += 60; // the last chance to win it back
    else if (obj && obj.capturedBy === u.side && hasFallen(state, obj) && !stats.guns) pos += deciding.includes(obj) ? 40 : 14; // taken, and to be kept
    else if (obj && obj.owner === u.side && obj.capturedBy !== u.side && !stats.guns) {
      // or to win back what has been taken of them, under Contested ground
      const threat = obj.capturePoints < wholeOf(obj) || enemies.some((e) => manhattan(e, obj) <= 8);
      if (threat) pos += deciding.includes(obj) ? 40 : 14;
    }

    // Capturing
    if (obj && plan?.kind !== 'attack' && canCapture(state, { ...u, x: tile.x, y: tile.y })) {
      const continuing = tile.x === u.x && tile.y === u.y && obj.capturePoints < wholeOf(obj);
      const s = pos + (continuing ? 60 : 40);
      offer(s, { unitId: u.id, to: tile, then: 'capture' });
    }

    // whoever his army cannot fight on without leaves his post to be safer, and to hit somebody only as far as he is sure of himself, where hardly anybody can get at him
    const off = anchor ? manhattan(tile, anchor) : 0;
    if (precious && off > Math.max(radius, anchor ? manhattan(u, anchor) : 0) && (off > radius + precious.strays || threatAt(state, u, tile) > PRECIOUS.danger)) {
      if (plan?.kind !== 'attack') offer(pos, { unitId: u.id, to: tile, then: 'wait' });
      continue;
    }

    // Attacks from this tile
    const probe = { ...u, x: tile.x, y: tile.y, moved: u.moved || tile.x !== u.x || tile.y !== u.y };
    const targets = targetsFrom(state, probe, tile);
    const offerAttack = (t: Unit, worth: number, hope: number): void => {
      const returns = rides && ridesBack(state, u, tile, t, node.cost);
      offer((returns ? pos - risk + dangerHere - Math.max(0, (here - (field.get(key(tile.x, tile.y)) ?? 99)) * 1.5) : pos) + worth + 1, { unitId: u.id, to: tile, then: 'attack', targetId: t.id }, hope);
    };
    let bestAttack = -Infinity;
    let bestTarget: Unit | null = null;
    for (const t of targets) {
      if (plan?.kind === 'attack' && t.id !== plan.targetId) continue;
      const on = objectiveAt(state, t.x, t.y);
      const mate = mates(state, { ...u, x: tile.x, y: tile.y }, t, tile);
      const { worth, damage, runs } = attackWorth(view, t, tile, overdue || mate);
      let s = worth + tempted(state, u, t, tile);
      const hope = sharp ? together(view, t, damage) * (1 - runs) : 0;
      if (sharp) s += hope + whim(state, u, t) + (shooter ? 0 : minds * relief(view, t, tile, damage));
      // civilians the other side must protect are what this battle is about
      if (!fights(t) && (state.scenario.protect?.side === t.side || (state.scenario.exit?.civilians && state.scenario.exit.side === t.side))) s += 12;
      // and so is anyone trying to get away
      if (state.scenario.exit && !state.scenario.exit.civilians && state.scenario.exit.side === t.side && (!state.scenario.exit.units || state.scenario.exit.units.includes(t.id))) s += 4;
      // guns fire at whoever the commander has named, all of them at the same one
      if (t.id === mark) s += MARKED;
      // whoever stands on a place that decides the battle, or is a unit whose loss does
      if (mate) s += MATE;
      const tObj = on;
      if (tObj && tObj.capturedBy === t.side) s += hasFallen(state, tObj) ? 40 : tObj.owner === u.side ? 12 : 0;
      // and whoever holds one of theirs, if this unit attacks
      if (!anchor) s += holderAt(state, u.side, t);
      // Hold-order units only strike things that came close to their post, but for guns that are there to fire over a hill.
      if (anchor && !engaged && !blindFire(state, u)) s -= 5;
      // a fight that does nothing for the place it is to take is worth less, unless he is beside it, or nearer to the place than it is
      if (task?.as === 'take' && task.place && !on && manhattan(t, u) > 2 && manhattan(t, task.place) > manhattan(u, task.place)) s -= ASTRAY;
      // those who wait to ride round him start no fight of their own, and once they ride they do not stop for whoever stands along the way
      if (round && task!.waits && !inReach && manhattan(t, u) > 1) s -= FLANK.early;
      if (round && !task!.waits && !on && !isVital(state, t) && manhattan(t, u) > 1 && manhattan(t, round) > (full ? AROUND : 2)) s -= ASTRAY;
      if (all) offerAttack(t, s, hope);
      else if (s > bestAttack) {
        bestAttack = s;
        bestTarget = t;
      }
    }
    if (bestTarget) offerAttack(bestTarget, bestAttack, 0);

    if (plan?.kind === 'attack') continue;
    offer(pos, { unitId: u.id, to: tile, then: 'wait' });
  }
  return plan && best.score === -Infinity ? null : best.action;
}

/** How much more health another unit must have for a tired one to make way for it. */
const RELIEF = 30;

/** What it is worth more to guns to fire at the one the commander has named: more than another target nearly as good, less than an enemy on a place that decides the battle. */
const MARKED = 15;

/**
 * A place the side has to keep, that an enemy could soon walk onto, and nobody is standing on: one unit still to act
 * goes there now, and does from there what it can. The nearest that has half its strength, or else the strongest.
 * This is also what puts a unit back on a place from which the enemy has just been driven.
 */
function postAUnit(state: GameState, mine: Unit[]): UnitAction | null {
  for (const o of state.objectives) {
    if (o.owner !== state.active || o.capturedBy === state.active || !threatened(state, o) || state.units.some((v) => v.x === o.x && v.y === o.y)) continue;
    const able = mine.filter((v) => inLine(v) && !keeps(state, v) && manhattan(v, o) <= UNIT_STATS[v.type].move && reachableTiles(state, v).has(key(o.x, o.y)));
    if (!able.length) {
      const sent = sendToward(state, o);
      if (sent) return sent;
      continue;
    }
    const fit = able.filter((v) => v.hp > HOLDER_WORN);
    const best = (fit.length ? fit : able).reduce((a, b) => {
      const d = fit.length ? manhattan(a, o) - manhattan(b, o) : 0;
      return d < 0 || (d === 0 && a.hp >= b.hp) ? a : b;
    });
    const action = bestAction(state, best, undefined, undefined, o);
    if (action && action.to.x === o.x && action.to.y === o.y) return action;
  }
  return null;
}

/** How many turns' march away a unit may be and still be called to a place in danger. */
export const POST_CALL = 3;

/**
 * Nobody can get onto the place this turn: the one unit that is nearest by the way it would walk, and no more than
 * POST_CALL turns off, goes toward it as far as it can. Only one that is free to: it has no post of its own, or its post is the place. If that one has acted already, it is on its way, and nobody else is sent.
 */
function sendToward(state: GameState, o: Objective): UnitAction | null {
  const fields = new Map<UnitType, Map<string, number>>();
  const way = (v: Unit) => {
    if (!fields.has(v.type)) fields.set(v.type, distanceField(state, v.type, [o]));
    return fields.get(v.type)!;
  };
  let nearest: Unit | null = null;
  let off = Infinity;
  for (const v of state.units) {
    if (v.side !== state.active || !inLine(v) || keeps(state, v)) continue;
    // not one that the battle has given a post of its own somewhere else
    const order = effectiveOrder(state, v);
    const post = order.kind === 'hold' ? v.home : order.kind === 'defend' ? { x: order.x, y: order.y } : null;
    if (order.kind !== 'attack' && !(post && manhattan(post, o) <= ('radius' in order ? order.radius : 0) + 1)) continue;
    const d = way(v).get(key(v.x, v.y)) ?? Infinity;
    if (d <= UNIT_STATS[v.type].move * POST_CALL && d < off) [nearest, off] = [v, d];
  }
  if (!nearest || nearest.acted) return null;
  const field = way(nearest);
  let to: Point | null = null;
  let left = off;
  for (const n of reachableTiles(state, nearest).values()) {
    const d = field.get(key(n.x, n.y)) ?? Infinity;
    if (d < left) [to, left] = [{ x: n.x, y: n.y }, d];
  }
  const action = to && bestAction(state, nearest, undefined, undefined, to);
  return action && action.to.x === to!.x && action.to.y === to!.y ? action : null;
}

/** The strongest unit still to act that would go and take this objective now, if any. */
function bestCapturer(state: GameState, o: Point, atLeast = 0): UnitAction | null {
  const able = state.units
    .filter((v) => v.side === state.active && !v.acted && UNIT_STATS[v.type].canCapture && v.hp >= atLeast && manhattan(v, o) <= UNIT_STATS[v.type].move)
    .sort((a, b) => b.hp - a.hp);
  for (const v of able) {
    const plan = planUnit(state, v);
    if (plan.then === 'capture' && plan.to.x === o.x && plan.to.y === o.y) return plan;
  }
  return null;
}

/**
 * Under Contested ground what has been taken stays taken, so an objective is best worked at by the strongest unit
 * there is: the first to go to an open one is the strongest that would, and a much weaker one already on it, that
 * can't finish the work this turn, makes way.
 */
function changePlaces(state: GameState): UnitAction | null {
  for (const o of state.objectives) {
    if (o.owner === state.active || o.capturedBy !== state.active) continue;
    const u = state.units.find((v) => v.x === o.x && v.y === o.y);
    if (!u) {
      const first = bestCapturer(state, o);
      if (first) return first;
      continue;
    }
    if (u.side !== state.active || u.acted || !canCapture(state, u) || captureRate(state, u) >= o.capturePoints) continue;
    if (!bestCapturer({ ...state, units: state.units.filter((v) => v !== u) }, o, u.hp + RELIEF)) continue;
    const aside = planUnit(state, u, o);
    if (aside.to.x !== o.x || aside.to.y !== o.y) return aside; // it may have nowhere to go
  }
  return null;
}

/** At this much health or less, whoever stands on a place his side has to keep is relieved: less than that nobody else would be sent there with. */
const HOLDER_WORN = 40;

/**
 * Whoever is nearly spent on a place his side has to keep makes way, if an enemy could soon walk onto it and somebody much stronger,
 * still to act, can get there this turn. That one is sent next (`postAUnit`), so that the place is never empty when the enemy's turn comes.
 */
function relieveTheHolder(state: GameState, mine: Unit[]): UnitAction | null {
  for (const o of state.objectives) {
    const u = mine.find((v) => v.x === o.x && v.y === o.y);
    if (!u || u.hp > HOLDER_WORN || !inLine(u) || !keeps(state, u) || !threatened(state, o)) continue;
    const gone = { ...state, units: state.units.filter((v) => v !== u) };
    const fresh = mine.some((v) => v !== u && v.hp >= u.hp + RELIEF && v.hp > HOLDER_WORN && inLine(v) && UNIT_STATS[v.type].canCapture && !keeps(state, v) && manhattan(v, o) <= UNIT_STATS[v.type].move && reachableTiles(gone, v).has(key(o.x, o.y)));
    if (!fresh) continue;
    const aside = planUnit(state, u, o);
    if (aside.to.x !== o.x || aside.to.y !== o.y) return aside; // it may have nowhere to go
  }
  return null;
}

/** The mine goes off before anyone else does anything, if the engineers are at it. */
function fireTheMine(state: GameState, units: Unit[]): UnitAction | null {
  if (!state.scenario.mine || !mineReady(state, state.active)) return null;
  const u = units.find((v) => workTiles(state, v, v, 'mine').length);
  return u ? { unitId: u.id, to: { x: u.x, y: u.y }, then: 'work', work: 'mine', at: { x: u.x, y: u.y } } : null;
}

/** What the commander has given everybody to do, and what else each of them could do. */
interface Orders {
  given: Map<string, UnitAction>;
  /** Those who attack together, the group that gains the most first, each in the order in which they strike. */
  groups: string[][];
  could: Map<string, Choices>;
}
/** What weighs so much that nobody else gets that tile: for a unit whose task leaves nothing to choose. */
const SETTLED = 1e4;

/** What each of these does now. The whole army is looked at together (army.ts), so a unit that fights never chooses for itself. */
const ordersFor = (state: GameState, units: Unit[], last?: Unit): Orders => asOne(state, () => makeOrders(state, units, last));
function makeOrders(state: GameState, units: Unit[], last?: Unit): Orders {
  const could = new Map<string, Choices>();
  for (const u of units) {
    const choices: Choices = new Map();
    const fixed = settled(state, u) ?? bestAction(state, u, undefined, undefined, undefined, choices);
    if (fixed && !choices.size) choices.set(choiceKey(fixed), { action: fixed, score: SETTLED });
    could.set(u.id, choices);
  }
  const army = units.map((u) => ({ u, choices: could.get(u.id)! }));
  let given = giveOut(state, army, last);
  const free = army.filter(({ u, choices }) => u !== last && ![...choices.values()].some((c) => c.score >= SETTLED));
  const groups = isSharp(state) ? groupsFor(state, free, given) : [];
  if (groups.length) {
    given = giveOut(state, without(army, groups), last);
    for (const g of groups) for (const c of g.steps) given.set(c.action.unitId, c);
  }
  return { groups: groups.map((g) => g.steps.map((c) => c.action.unitId)), given: new Map(units.map((u) => [u.id, doesAsTold(given.get(u.id)?.action ?? { unitId: u.id, to: { x: u.x, y: u.y }, then: 'wait' })])), could };
}
/** What a unit makes of its orders: it does as it is told. Should some units ever do something else, by who leads them, this is the one place for it. */
const doesAsTold = (order: UnitAction): UnitAction => order;

/** What a unit does that has nothing to choose: one that stands on a place its side has to keep, with an enemy near who could take it, does not leave it, and one whose plan has been told to the other side keeps to that. */
function settled(state: GameState, u: Unit): UnitAction | null {
  const kept = inLine(u) ? keeps(state, u) : null;
  if (kept && threatened(state, kept)) return standAfoot(state, u) ?? bestAction(state, u, undefined, undefined, u);
  return planOf(state, u) ? planUnit(state, u) : null;
}

/**
 * Nobody stands about: whoever could attack, and has been given nothing better than to stay where he is with no enemy to shoot at, no place to hold
 * and nothing to wait for, is sent for the nearest enemy. Says whether there was anybody.
 */
function findWork(state: GameState, units: Unit[], { given }: Orders): boolean {
  const design = state.designs?.[state.active];
  if (!design || design.turn !== state.turn) return false;
  const foes = enemiesOf(state, state.active).filter((e) => fights(e) && !e.routed);
  let any = false;
  for (const u of units) {
    if (!isIdle(state, u, given.get(u.id)!) || ['strike', 'bait', 'back', 'help', 'keep'].includes(design.tasks[u.id]?.as ?? '')) continue;
    const field = distanceField(state, u.type, foes.map((e) => ({ x: e.x, y: e.y })));
    const [near] = foes.sort((a, b) => manhattan(a, u) - manhattan(b, u) || (a.id < b.id ? -1 : 1));
    if (!near || !field.has(key(u.x, u.y))) continue;
    design.tasks[u.id] = { place: near.id, as: 'strike' };
    any = true;
  }
  return any;
}
/** Whether this is a unit that fights, free to attack, that only stands where it is for no reason. */
export function isIdle(state: GameState, u: Unit, action: UnitAction): boolean {
  if (action.then !== 'wait' || action.to.x !== u.x || action.to.y !== u.y || u.moved || u.routed || u.stunned) return false;
  if (!fights(u) || isBoat(u) || can(u.type, 'builds') || can(u.type, 'signals') || u.hp <= HURT || isVital(state, u) || !!inPersonWith(state.scenario, u)) return false;
  if (effectiveOrder(state, u).kind !== 'attack' || taskOf(state, u, staffOf(state))?.waits || objectiveAt(state, u.x, u.y)) return false;
  return !enemiesOf(state, u.side).some((e) => fights(e) && manhattan(e, u) <= 2);
}

/**
 * The first to attack a unit in a turn is sure to take its fire, and the others may not. If more than one is to
 * attack the same unit, whoever loses least by it goes first: best of all someone it cannot fire back at, who weakens it.
 */
function opener(state: GameState, plan: UnitAction, { given }: Orders): UnitAction | null {
  if (plan.then !== 'attack') return null;
  const target = state.units.find((e) => e.id === plan.targetId);
  // where firing back takes nerve, only the first is sure to be fired on, behind works too
  if (!target || target.replied || (!nerveReplies(state) && (dugIn(state, target) || standsFirm(state, target)))) return null;
  const price = (a: UnitAction): number => {
    const u = state.units.find((v) => v.id === a.unitId)!;
    const loss = forecast(state, u, target, a.to).counterMax;
    // the worn out are better kept for the free shots
    return loss ? loss + (loss >= u.hp ? 50 : 0) + (100 - u.hp) * 0.15 : 0;
  };
  let best = { plan, price: price(plan) };
  for (const other of given.values()) {
    if (!best.price) break;
    if (other.unitId === plan.unitId || other.then !== 'attack' || other.targetId !== target.id) continue;
    const p = price(other);
    if (p < best.price) best = { plan: other, price: p };
  }
  return best.plan;
}

/** A blow that is sure to destroy its target is best struck by the least of those who could strike it: the others are free for somebody else. */
function finisher(state: GameState, plan: UnitAction, mine: Unit[], { given, could }: Orders): UnitAction | null {
  if (plan.then !== 'attack') return null;
  const target = state.units.find((e) => e.id === plan.targetId);
  const first = mine.find((v) => v.id === plan.unitId)!;
  const kills = (a: UnitAction, u: Unit) => {
    const f = forecast(state, u, target!, a.to);
    return f.onTarget === 1 && f.minDamage >= target!.hp;
  };
  if (!target || !kills(plan, first)) return null;
  const worth = (u: Unit) => UNIT_STATS[u.type].value * u.hp;
  for (const u of mine.filter((v) => worth(v) < worth(first) && given.get(v.id)?.targetId === target.id).sort((a, b) => worth(a) - worth(b))) {
    const own = given.get(u.id)!;
    if (could.has(u.id) && kills(own, u)) return own;
  }
  return null;
}

/** Infantry that can dig, and means to stay and shoot at nobody, digs in when the enemy is near. */
const digsNow = (state: GameState, u: Unit, plan: UnitAction, enemy: number): boolean =>
  can(u.type, 'digs') && plan.then === 'wait' && plan.to.x === u.x && plan.to.y === u.y && enemy <= 7 && workTiles(state, u, u, 'dig').length > 0;

/** The same, with rifle pits, where it cannot dig earthworks: only by an army that has an objective of its own to keep, not one on its way to the enemy's or after an army that is getting away. */
const pitsNow = (state: GameState, u: Unit, plan: UnitAction, enemy: number): boolean =>
  can(u.type, 'digs') && plan.then === 'wait' && plan.to.x === u.x && plan.to.y === u.y && enemy <= 7 && state.objectives.some((o) => o.owner === u.side && o.capturedBy !== u.side) && workTiles(state, u, u, 'pit').length > 0;

/** What `think` makes of the battle without those who wait to see who wins (wavering.ts). What it remembers is kept. */
function asSeen<T>(state: GameState, think: (seen: GameState) => T): T {
  const seen = uniform(withoutWaiting(state));
  const out = whileThinking(() => think(seen));
  if (seen !== state) Object.assign(state, { rngState: seen.rngState, ...(seen.designs && { designs: seen.designs }), ...(seen.looks && { looks: seen.looks }) });
  return out;
}

/** Pick the next unit to act (or null when the side is done). */
export const nextAIAction = (state: GameState): UnitAction | null => asSeen(state, pickAction);

function pickAction(state: GameState): UnitAction | null {
  const action = chooseAction(state);
  const aims = AIMS.get(state);
  AIMS.delete(state);
  const design = state.designs?.[state.active];
  if (design?.turn === state.turn) {
    const had = Object.entries(design.targets ?? {}).filter(([id]) => state.units.find((u) => u.id === id)?.acted);
    design.targets = { ...Object.fromEntries(had), ...aims, ...(action?.then === 'attack' && action.targetId ? { [action.unitId]: action.targetId } : {}) };
  }
  if (!action || action.then === 'attack' || action.face) return action;
  // it looks after its sides and rear: where turning toward the nearest enemy would leave more of them there, it faces another way
  const u = state.units.find((v) => v.id === action.unitId);
  const face = u && safestFacing(state, u, action.to);
  return face ? { ...action, face } : action;
}

/** A unit that is to give ground, as the middle of a line that is to bend (strategies.ts) or, in historical mode, by its orders (AIOrder.give), does so where it stands, once an enemy could come at it on his next turn. */
function giveWay(state: GameState, mine: Unit[]): UnitAction | null {
  for (const u of mine) {
    const o = u.order;
    const told = state.asOrdered && (o.kind === 'hold' || o.kind === 'defend') && o.give !== undefined && state.turn <= o.give;
    // (whom the commander sends to strike goes and strikes, whatever was written down for him)
    if ((!told && !bends(state, u)) || state.designs?.[u.side]?.tasks[u.id]?.as === 'strike') continue;
    if (!workTiles(state, u, u, 'give').length || !enemiesOf(state, u.side).some((e) => fights(e) && !e.routed && manhattan(e, u) <= UNIT_STATS[e.type].move + 1)) continue;
    return { unitId: u.id, to: { x: u.x, y: u.y }, then: 'work', work: 'give', at: { x: u.x, y: u.y } };
  }
  return null;
}

/** What the commander of the side to move means to do this turn. Settled before anyone moves; asking again changes nothing. */
export const settleDesign = (state: GameState) => asSeen(state, designFor);
const designFor = (state: GameState) => designOf(state, state.active, staffOf(state));
/** What this side's commander would mean to do if it were his turn now. */
export const designAs = (state: GameState, side: Side) => settleDesign({ ...state, active: side });

function chooseAction(state: GameState): UnitAction | null {
  const mine = state.units.filter((u) => u.side === state.active && !u.acted);
  if (!mine.length) return null;
  settleDesign(state);
  const fuse = fireTheMine(state, mine);
  if (fuse) return fuse;
  const enemies = enemiesOf(state, state.active);
  const crabs = crabAlive(state);
  const change = !crabs && hasRule(state, 'contested') && changePlaces(state);
  if (change) return change;
  const post = crabs ? null : relieveTheHolder(state, mine) ?? postAUnit(state, mine);
  if (post) return post;
  const relief = crabs ? null : relieveTheWorn(state, mine);
  if (relief) return relief;
  const way = crabs ? null : giveWay(state, mine);
  if (way) return way;
  const nearestEnemy = (u: Unit) => (crabs ? nearestCrab(state, u) : enemies.reduce((m, e) => Math.min(m, manhattan(u, e)), 99));
  // Guns fire first (before friends block lines or targets move), then units
  // nearest the fight, so the front line acts before the reserves. Cavalry on horseback rides after the others who fight: by then the
  // guns have pinned whom they can and the infantry has made its man turn, and a charge finds a side or a back. Ambulances go last: by then it is known who has
  // not attacked, and tending them costs nothing.
  // While an enemy stands on a place the side has to keep, the unit nearest to it that could hold it acts after the
  // others: if they drive him off, it is still free to step on.
  const lost = crabs ? undefined : state.objectives.find((o) => o.owner === state.active && o.capturedBy !== state.active && enemies.some((e) => e.x === o.x && e.y === o.y));
  const reserve = lost && mine.filter((v) => inLine(v) && manhattan(v, lost) <= UNIT_STATS[v.type].move).sort((a, b) => manhattan(a, lost) - manhattan(b, lost) || b.hp - a.hp)[0];
  mine.sort((a, b) => {
    const rank = (u: Unit) => (can(u.type, 'heals') || can(u.type, 'supplies') ? 2 : u === reserve ? 1.5 : UNIT_STATS[u.type].indirect ? 0 : can(u.type, 'rides') ? (inPersonWith(state.scenario, u) ? 1.3 : 1.2) : 1); // a king after his horsemen, so that he goes where they are
    const ga = rank(a);
    const gb = rank(b);
    if (ga !== gb) return ga - gb;
    return nearestEnemy(a) - nearestEnemy(b);
  });
  const [next] = mine;
  // whoever looks after the others goes where it is needed when they have moved
  const army = crabs ? [] : mine.filter((u) => fights(u) && !can(u.type, 'heals') && !can(u.type, 'supplies'));
  if (!army.includes(next)) return planUnit(state, next);
  let orders = ordersFor(state, army, reserve);
  if (findWork(state, army, orders)) orders = ordersFor(state, army, reserve);
  if (isSharp(state)) AIMS.set(state, Object.fromEntries([...orders.given.values()].filter((a) => a.then === 'attack' && a.targetId).map((a) => [a.unitId, a.targetId!])));
  // those who attack together do it one after the other, in the order that was played through, and the group that gains the most goes first
  // (guns that are in none of them have fired by then)
  const [group] = orders.groups;
  if (group && (!UNIT_STATS[next.type].indirect || orders.groups.some((g) => g.includes(next.id)))) return orders.given.get(group[0])!;
  const plan = orders.given.get(next.id)!;
  if (digsNow(state, next, plan, nearestEnemy(next))) return { unitId: next.id, to: { ...plan.to }, then: 'work', work: 'dig', at: { ...plan.to } };
  if (pitsNow(state, next, plan, nearestEnemy(next))) return { unitId: next.id, to: { ...plan.to }, then: 'work', work: 'pit', at: { ...plan.to } };
  return (isSharp(state) && finisher(state, plan, mine, orders)) || (hasRule(state, 'reprisal') && opener(state, plan, orders)) || plan;
}

/** About where each of these units would move on its next turn, as things stand now. Whoever would stay where it is, is not in it. The battle itself is not touched. */
export function nextSpots(state: GameState, units: Unit[]): Map<string, Point> {
  const spots = new Map<string, Point>();
  if (!units.length || state.result) return spots;
  const side = units[0].side;
  const copy: GameState = { ...state, active: side, designs: { ...state.designs }, units: state.units.map((u) => (u.side === side ? { ...u, moved: false, acted: false } : { ...u })) };
  for (const { id } of units) {
    const u = copy.units.find((v) => v.id === id);
    if (!u || u.routed || u.stunned || takesNoOrders(copy, u)) continue;
    const { to } = planUnit(copy, u);
    if (to.x === u.x && to.y === u.y) continue;
    spots.set(id, { ...to });
    // the next one finds that tile taken
    Object.assign(u, { x: to.x, y: to.y, moved: true, acted: true });
  }
  return spots;
}

/**
 * Scouts' report: settle what the side that is waiting will do on its next turn, by playing it out on a copy as things
 * stand now, and show the active side what its scouts can see. Units that mean to stay about where they are have no plan.
 */
export function settlePlans(state: GameState): void {
  delete state.plans;
  const side: Side = otherSide(state.active);
  if (!hasRule(state, 'scouts') || crabAlive(state) || state.result) return;
  const { scenario, ...rest } = state;
  // other luck than the real turn will have, or the plans would know how the shots fall
  const copy: GameState = { ...structuredClone(rest), scenario, active: side, rngState: (state.rngState ^ 0x5bd1e995) >>> 0 };
  for (const u of copy.units) {
    delete u.replied;
    delete u.replies;
    delete u.silent;
    delete u.faced;
    if (u.side !== side) continue;
    u.moved = u.acted = !!u.stunned || !!u.routed || takesNoOrders(copy, u);
    delete u.fired;
    delete u.nursed;
    delete u.yields;
  }
  const list: UnitPlan[] = [];
  for (let i = 0; i < 200 && !copy.result; i++) {
    const a = nextAIAction(copy);
    if (!a) break;
    const u = copy.units.find((v) => v.id === a.unitId)!;
    const kind = a.then === 'attack' ? 'attack' : a.then === 'capture' ? 'capture' : a.then === 'wait' && manhattan(u, a.to) >= 2 ? 'move' : null;
    if (kind && tellsPlans(u)) list.push({ unitId: u.id, kind, to: { ...a.to }, ...(kind === 'attack' ? { targetId: a.targetId } : {}) });
    if (!performAction(copy, a).ok) break;
  }
  state.plans = { turn: state.turn, side, list };
  scout(state);
}
