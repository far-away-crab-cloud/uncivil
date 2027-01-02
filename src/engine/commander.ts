// The head of the computer's army. At the start of its turn it looks at the whole battle, before any unit moves: which place
// to go for, who goes, who stays for what it holds already, and whether to go in now or gather first. What each unit then does
// is worked out as ever (ai.ts), with its task in mind.
//
// It is nobody on the map: a commander's own unit gets its task from here like any other, and his fall changes nothing here. A
// general only lends it a way of fighting (Manner), by the scenario's `chief`.
//
// Every side has one. The orders written into a battle are his plan: units that are told to attack, which says nothing of where or
// when, get a task, and units with a post keep it for as long as somebody could come at it. When the enemy does something else than
// he did in history, those whose posts he has passed by are sent to where he is. All of it comes from the battle as it stands, uses none of its luck, and is kept with it, so that a battle that was
// saved and loaded goes on the same way.

import { breakOut } from './breakOut';
import { closeGap } from './closeGap';
import { UNIT_STATS } from './data';
import { worthOf } from './veterans';
import { crabAlive } from './crab';
import { isShooter } from './hits';
import { can } from './kinds';
import { mannerIn, TRAITS, USUAL, type Way } from './manner';
import { CAPTURE_HELP, isUnready, isVital, comingArrivals, coverClose, dugIn, fights, hasFallen, holdsAll, isBoat, key, manhattan, previewArrival } from './rules';
import { otherSide } from './sides';
import { giveWay } from './tenacity';
import { atHome, guess, reckons, roll, WARY } from './hunch';
import { learn, NO_STRATEGY, pickStrategy, STAY_BEHIND, STRATEGIES } from './strategies';
import { strikes } from './targets';
import type { AIOrder, Design, GameState, Objective, Point, Side, Task, Unit, UnitType } from './types';

/** Whether an army answers what the enemy does with units whose posts he has passed by: for measuring what it changes. */
let ANSWERS = true;
export const setAnswers = (v: boolean) => { ANSWERS = v; };

export const mannerOf = (state: GameState, side: Side): Way => {
  const manner = mannerIn(state.scenario, side);
  return manner.confidence ? { ...manner, odds: manner.odds / (1 + (more(state, side) - 1) * manner.confidence) } : manner;
};

/** How many times as strong as the enemy's line this side's is, and 1 for one that is not the stronger. */
const more = (state: GameState, side: Side): number => {
  const [ours, theirs] = [true, false].map((own) => sum(state.units.filter((u) => (u.side === side) === own && inLine(u))));
  return Math.max(1, ours / Math.max(1, theirs));
};

/** What a unit does for itself whose loss loses the battle. Its danger comes first, and what its commander is like changes that only so far. */
export const PRECIOUS = {
  /** How many tiles beyond his post the most overconfident goes to attack somebody, and only while his army is the stronger. */
  strays: 2,
  /** How many whole enemy units may be able to reach him there next turn, at the most, whatever he is like. */
  danger: 1,
  /** What danger counts for with the least and the most tenacious, and for one in the middle 1: never so little that he stays to be killed. */
  minds: [0.7, 1.5] as const,
};
export function preciousWay(state: GameState, side: Side): { strays: number; minds: number } {
  const manner = mannerOf(state, side);
  const [least, most] = PRECIOUS.minds;
  return {
    strays: more(state, side) > 1 ? Math.floor(PRECIOUS.strays * manner.confidence) : 0,
    minds: mannerIn(state.scenario, side) === USUAL ? 1 : Math.min(most, Math.max(least, TRAITS.tenacity.levels[2] / manner.tenacity)),
  };
}

/** Riders who have come away from their army, how far, and how far ours go after them. */
export const LURE = { apart: 3, reach: 8, pack: 2, easy: 1.2 };

/**
 * Riders of the enemy who have come away from their army. Every general sends his own after one whom they can attack this turn and are strong enough to beat.
 * One who is too sure of himself also sends them after those who only ride off to draw them, whether they can be caught and beaten or not, and has fewer where he needs them.
 */
function chase(state: GameState, side: Side, staff: Staff, design: Design): void {
  const { confidence, odds } = mannerOf(state, side);
  const foes = state.units.filter((e) => e.side !== side && inLine(e));
  const off = foes.filter((e) => can(e.type, 'rides') && !foes.some((f) => !can(f.type, 'rides') && manhattan(f, e) <= LURE.apart));
  const sent = new Set<Unit>();
  for (const e of off.sort((a, b) => (a.id < b.id ? -1 : 1))) {
    const near = state.units
      .filter((u) => u.side === side && inLine(u) && can(u.type, 'rides') && !sent.has(u) && ['take', 'flank'].includes(design.tasks[u.id]?.as ?? '') && manhattan(u, e) <= LURE.reach && !foes.some((f) => manhattan(f, u) <= 1))
      .sort((a, b) => manhattan(a, e) - manhattan(b, e) || (a.id < b.id ? -1 : 1));
    const at = near.filter((u) => (staff.field(u.type, [e]).get(key(u.x, u.y)) ?? Infinity) - 1 <= UNIT_STATS[u.type].move).slice(0, LURE.pack);
    const easy = at.length > 0 && sum(at) >= strengthOf(e) * (LURE.easy * odds) / USUAL.odds;
    const after = easy ? at : near.slice(0, Math.round(LURE.pack * confidence * more(state, side)));
    for (const u of after) {
      design.tasks[u.id] = { place: e.id, as: 'strike' };
      sent.add(u);
    }
  }
}

/** What ai.ts knows and this has to ask: a unit's order as it stands now, and how far every tile is from some places for a kind of unit. */
export interface Staff {
  orderOf: (u: Unit) => AIOrder;
  field: (type: UnitType, to: Point[]) => Map<string, number>;
}

/** How near to a place an enemy counts as holding it. */
export const AROUND = 3;
/** What a unit that marches this many turns to a place is late for: it is not waited for. */
const TOO_FAR = 5;
/** How many units make an attack at the least, where there are as many. */
const FEW = 3;
/** How many friends he counts on beside the unit that takes a place, of the 4 there is room for: the enemy has the other side of it. */
const MATES = 2;
/** How much health an attack on a unit that is an objective takes off it in a turn, as he reckons it. */
const BEATEN = 50;
/** An enemy this many turns from a place is always a danger to it. */
const NEXT = 2;
/** How strong those are to be whom he sends back to a place he holds, against the enemies who come for it: they stand there, and whoever comes has to attack them. */
export const GUARD = 0.8;
/** Nobody goes back for an enemy who would be at his place less than this many turns before half of his own army is at the place it wants: that one has to turn around himself, or loses his own first. */
export const INITIATIVE = 1;
/** As many turns as he reckons with for a capture at most, as when nobody who could take the place is near enough to say. */
const SLOWEST = 6;
/** How much one star of cover adds to the strength of whoever holds the place. */
const COVER = 0.1;
/** What a place that was the main one last turn is worth more, so that an army does not turn round for a trifle: while it gathers, and once it has gone in. */
const STAY = 5;
const GONE_IN = 15;

const strengthOf = (u: Unit): number => (worthOf(u) * u.hp) / 100;
export const sum = (list: Unit[]): number => list.reduce((n, u) => n + strengthOf(u), 0);
/** Those who can be sent to take or keep a place: whoever fights in the line. Guns, ships, engineers and signalmen are not. */
export const inLine = (u: Unit): boolean => fights(u) && !isBoat(u) && !u.routed && !UNIT_STATS[u.type].guns && !can(u.type, 'builds') && !can(u.type, 'signals');

/** Whether its orders send this unit to attack: from the start, or since the turn it was to wait for has come or those it was to wait for are gone. It is the commander's then like any other. */
export const toldToGo = (state: GameState, u: Unit): boolean => {
  const o = u.order;
  if (o.kind !== 'hold' && o.kind !== 'defend') return o.kind === 'attack';
  const then = o.kind === 'defend' ? o.then : undefined;
  if (then && then.kind !== 'attack') return false;
  return (o.untilTurn !== undefined && state.turn >= o.untilTurn) || (!!o.untilGone && !state.units.some((e) => o.untilGone!.includes(e.id)));
};

/** How many turns before its time a general may send a unit that waits into an attack that has begun, and how near an enemy is upon it, so that it need not wait at all. */
export const CALL_IN = { early: 2, upon: 1 };

/** Who waits for a turn that is history itself: he leaves his post before it for a place in danger, and not to help another post. */
const bidesHisTime = (state: GameState, u: Unit): boolean => (u.order.kind === 'hold' || u.order.kind === 'defend') && !!u.order.fixed && state.turn < (u.order.untilTurn ?? 0);

/** Who waits for a turn to attack and may be called into the attack before it, but for waits that are history itself (`fixed`). */
const mayCall = (state: GameState, u: Unit, orderOf: Staff['orderOf']): boolean => {
  const o = u.order;
  if ((o.kind !== 'hold' && o.kind !== 'defend') || o.untilTurn === undefined || o.fixed || o.hunt || o.give !== undefined || (o.kind === 'defend' && o.then && o.then.kind !== 'attack')) return false;
  return inLine(u) && !dugIn(state, u) && state.turn < o.untilTurn && orderOf(u) === o;
};
const isUpon = (state: GameState, u: Unit): boolean => state.units.some((e) => e.side !== u.side && inLine(e) && manhattan(e, u) <= CALL_IN.upon);

/**
 * Who goes for the enemy or a place: whoever is told to, whoever left a post for it before, and those who wait for their turn and have an
 * enemy upon them. Once any of them attack, `called` are those the general may send in early, if he finds a use for them.
 */
function attackers(state: GameState, side: Side, orderOf: Staff['orderOf'], joined: (u: Unit) => boolean): { go: Unit[]; called: Unit[] } {
  const line = state.units.filter((u) => u.side === side && inLine(u));
  const waits = state.asOrdered ? [] : line.filter((u) => mayCall(state, u, orderOf));
  const go = line.filter((u) => orderOf(u).kind === 'attack' || (orderOf(u) === u.order && joined(u)) || (waits.includes(u) && isUpon(state, u)));
  const soon = (u: Unit) => 'untilTurn' in u.order && u.order.untilTurn! - state.turn <= CALL_IN.early;
  return { go, called: go.length ? waits.filter((u) => !go.includes(u) && soon(u)) : [] };
}

/**
 * A general looks for a strategy with everybody he could have in the attack, those who wait for their turn too, and calls them all in if he
 * finds one. If not, they go on waiting, and he does what he can with the others. `plan` draws the attack with these units into a design.
 */
function withAll(design: Design, go: Unit[], called: Unit[], plan: (design: Design, force: Unit[]) => void): void {
  if (called.length) {
    const all = structuredClone(design);
    plan(all, [...go, ...called]);
    if (all.strategy) return void Object.assign(design, all);
  }
  plan(design, go);
}

/** Writes down who is in the attack without an order of the battle to attack, so that he does not go home when next turn's strategy has no part for him. */
function noteJoined(design: Design, go: Unit[], called: Unit[], staff: Staff): void {
  const those = [...go, ...called.filter((u) => design.tasks[u.id])].filter((u) => staff.orderOf(u).kind !== 'attack').map((u) => u.id);
  if (those.length) design.joined = those;
}

/** Who fights in the line and is still to come for `whose` army, where he would come on, and in how many turns: only what the arrows at the edge of the map tell a player who leads `side`. */
export const comingFor = (state: GameState, side: Side, whose: Side): { u: Unit; turns: number }[] =>
  comingArrivals(state, side).filter((a) => a.side === whose).flatMap((a) => previewArrival(state, a.units).filter(inLine).map((u) => ({ u, turns: a.turns })));
/** How many turns more than usual an army waits for men of its own who make it strong enough. */
export const HELP = 3;

/** Places that this side wins by taking and has yet to take. */
const wantedBy = (state: GameState, side: Side): Objective[] => state.objectives.filter((o) => o.capturedBy === side && o.owner !== side && !hasFallen(state, o));

/** Whether this side is led from here. Everyone is, but against a crab. */
export const isLed = (state: GameState): boolean => !crabAlive(state);

/** Whether this side holds all it needs, and has won unless the enemy wins a place back in his next turn. (A besieger's plan goes by the walls.) */
const hasWon = (state: GameState, side: Side): boolean => !state.asOrdered && !state.scenario.walls && holdsAll(state) === side;

/** Whether its commander may have no strategy but one for an army that keeps what it has, and there is a place to keep: then that is what it is about, whatever else it wants (the arena). */
const keepsTo = (state: GameState, side: Side): boolean => {
  const { oneStrategy, opening } = state.scenario;
  return !state.asOrdered && !!oneStrategy?.[side] && STRATEGIES.find((s) => s.id === opening?.[side])?.plan === 'keep' && state.objectives.some((o) => o.owner === side && !hasFallen(state, o));
};

/** What the army of this side is about. */
function planOf(state: GameState, side: Side): Design['plan'] {
  const { annihilation, exit, walls } = state.scenario;
  if (exit?.side === side) return 'leave';
  if (exit || annihilation) return 'fight';
  if (walls && walls.side !== side) return 'siege';
  if (hasWon(state, side)) return 'take';
  if (wantedBy(state, side).length) return walls || keepsTo(state, side) ? 'keep' : 'take';
  return state.units.some((u) => u.side === side && fights(u) && toldToGo(state, u)) && !state.objectives.some((o) => o.owner === side && !hasFallen(state, o)) ? 'fight' : 'keep';
}

/** Where a task is: an objective, the unit it is about, or a spot on the map. */
export function spotOf(state: GameState, id: string): Point | null {
  const at = state.objectives.find((o) => o.id === id) ?? state.units.find((u) => u.id === id);
  if (at) return { x: at.x, y: at.y };
  const [, x, y] = /^(\d+),(\d+)$/.exec(id) ?? [];
  return x ? { x: Number(x), y: Number(y) } : null;
}

/** The strength that holds a place, for the cover it has: those who are there, and by half those who could be there next turn. */
function holdersOf(state: GameState, side: Side, o: Objective, turnsTo: (u: Unit, o: Point) => number, within = 1.5): number {
  let n = 0;
  for (const e of state.units) {
    if (e.side === side || !fights(e) || e.routed) continue;
    if (manhattan(e, o) <= AROUND) n += strengthOf(e) * (1 + COVER * coverClose(state, e.x, e.y));
    else if (inLine(e) && turnsTo(e, o) <= within) n += strengthOf(e) / 2;
  }
  return n;
}

/** An enemy this many turns off a post keeps whoever holds it there, even if he is on his way to somewhere else; and one in works, which gives up more by leaving them. */
const NEAR = 1;
const NEAR_WORKS = 2;
/** How many turns off an enemy is a danger to a place to keep. */
const NEAR_PLACE = 2.5;
/** How many turns ahead it is asked where an enemy is going. */
const AHEAD = 3;
/** How many turns' march a unit is called over at most. */
const CALL = 3;
/** How far apart two enemies are for each to stand alone, and how many go for one at most. */
const ALONE = 2;
const PACK = 3;

/**
 * What those with a post do when the enemy does not come the way it was meant for. Every enemy is taken
 * to be on his way to the place or the post he is nearest to. A post that nobody is on his way to is given up for as long as that is so, and whoever held it goes where the enemy is stronger than those who meet him: first to the places the side has
 * to keep, then to its other posts. Whoever is still free strikes an enemy who has come forward alone. Worked out
 * anew each turn, so they are back at their posts when the reason is gone.
 */
function answer(state: GameState, side: Side, staff: Staff, design: Design): void {
  // (who leaves the lines, and when, is what a battle is about in which an army gets away)
  if (!ANSWERS || design.plan === 'leave') return;
  const { objectives, units } = state;
  const foes = units.filter((e) => e.side !== side && fights(e) && !e.routed);
  const turns = (e: Unit, at: Point): number => {
    const { move, maxRange } = UNIT_STATS[e.type];
    const shot = Math.max(0, manhattan(e, at) - maxRange);
    // whoever stands off and shoots only has to come within range; the others, up to it by the way there is
    return maxRange > 2 || isBoat(e) ? shot / Math.max(1, move) : Math.min((staff.field(e.type, [at]).get(key(e.x, e.y)) ?? Infinity) - 1, manhattan(e, at) <= 1 ? 0 : Infinity) / move;
  };
  const near = (at: Point, without?: Unit) => foes.reduce((n, e) => (e === without ? n : Math.min(n, turns(e, at))), Infinity);
  const postOf = (u: Unit): Point | null => {
    const o = staff.orderOf(u);
    // an order that already sends it somewhere for a reason of its own stands, and so does one to chase somebody, to give ground, or to wait for a turn
    if (o !== u.order || (o.kind !== 'hold' && o.kind !== 'defend') || o.hunt || (o.give !== undefined && state.asOrdered)) return null;
    // who waits for a turn to attack, or has a second order to go to, is part of a plan; a defender's reserve is not
    if (o.kind === 'defend' && o.untilTurn !== undefined && (o.then || design.plan !== 'keep')) return null;
    return o.kind === 'hold' ? u.home : { x: o.x, y: o.y };
  };
  const posted = units.filter((u) => u.side === side && inLine(u) && !design.tasks[u.id]).flatMap((u) => {
    const post = postOf(u);
    return post && !objectives.some((o) => o.owner === side && o.x === post.x && o.y === post.y) ? [{ u, post }] : [];
  });
  // what he must not lose: his places, and the unit that the battle is lost with, which is guarded in the same way
  const vital = state.asOrdered ? undefined : units.find((u) => u.side === side && isVital(state, u));
  const places: (Point & { id: string })[] = [...objectives.filter((o) => o.owner === side && o.capturedBy !== side && !hasFallen(state, o)), ...(vital && !objectives.some((o) => o.unit === vital.id) ? [vital] : [])];
  const spots: Point[] = [...places, ...posted.map((p) => p.post)];
  const bound = foes.filter(inLine).flatMap((e) => {
    const [to] = spots.map((at) => ({ at, t: turns(e, at) })).sort((a, b) => a.t - b.t);
    return to && to.t <= AHEAD ? [{ e, at: to.at }] : [];
  });
  const idle = ({ u, post }: (typeof posted)[number], without?: Unit): boolean =>
    !bound.some((b) => b.e !== without && b.at.x === post.x && b.at.y === post.y) && Math.min(near(post, without), near(u, without)) > (dugIn(state, u) ? NEAR_WORKS : NEAR);
  // a reserve comes only for a place (below), and whoever is still on the way to a post goes there first, unless it was called away from it
  const before = state.designs?.[side]?.tasks;
  const settled = ({ u, post }: (typeof posted)[number]): boolean =>
    !(u.order?.kind === 'defend' && u.order.untilTurn !== undefined) && (manhattan(u, post) <= 2 || ['help', 'strike', 'back', 'bait'].includes(before?.[u.id]?.as ?? ''));
  // a place to keep comes before any post: whoever could be there in a turn leaves only if it is safe without them
  const turnsOf = (u: Unit, at: Point) => (staff.field(u.type, [at]).get(key(u.x, u.y)) ?? Infinity) / UNIT_STATS[u.type].move;
  const guards = new Map(places.map((o) => [o, units.filter((u) => u.side === side && inLine(u) && turnsOf(u, o) <= 1)]));
  // who stays with a place when the others leave their posts for a strategy: some of those within a turn of it, the nearest
  const stay = new Set(places.flatMap((o) => [...guards.get(o)!].sort((a, b) => manhattan(a, o) - manhattan(b, o) || (a.id < b.id ? -1 : 1)).slice(0, Math.ceil(guards.get(o)!.length / STAY_BEHIND))));
  // a trap is laid, and ground is given up, before anybody runs to help: those who have a part in it are not called away
  const mine = new Set<Unit>();
  // (and whoever was told to attack or to stay until some turn, in an army that keeps a place, is there for its strategy like the rest)
  const sent = units.filter((u) => u.side === side && inLine(u) && design.plan === 'keep' && toldToGo(state, u) && staff.orderOf(u).kind === 'attack');
  const spares = (): Unit[] => {
    const at = new Set([...posted.filter((p) => settled(p) || (p.u.order.kind === 'defend' && p.u.order.untilTurn !== undefined && manhattan(p.u, p.post) <= 2)).map((p) => p.u), ...sent].filter((u) => !design.tasks[u.id] && !dugIn(state, u) && !stay.has(u)));
    return units.filter((u) => at.has(u));
  };
  if (design.plan === 'keep' && !state.asOrdered) {
    const force = spares();
    const picked = pickStrategy(state, side, design, { id: '', x: 0, y: 0 }, force, true);
    if (picked && (picked.early === 'start' || design.strategy?.go)) for (const u of force) mine.add(u);
    // (and whoever it has given something to do has that to do)
    for (const u of units) if (design.tasks[u.id]?.as === 'back' || design.tasks[u.id]?.as === 'bait') mine.add(u);
  }
  let free = posted.filter((p) => p.u !== vital && !mine.has(p.u) && settled(p) && idle(p));
  // each enemy counts for one place only, the one he could be at first: or nobody would ever be sent from a place he has passed by
  const threats = new Map<Point, Unit[]>(places.map((o) => [o, []]));
  for (const e of foes.filter(inLine)) {
    const [to] = places.map((o) => ({ o, t: turns(e, o) })).sort((a, b) => a.t - b.t);
    if (to && to.t <= NEAR_PLACE) threats.get(to.o)!.push(e);
  }
  // and so does each who is still to come, as far as he knows of them; his own who are to be there next turn are as good as there
  for (const { u: e, turns: t } of comingFor(state, side, otherSide(side))) {
    const [to] = places.map((o) => ({ o, t: t + turnsOf(e, o) })).sort((a, b) => a.t - b.t);
    if (to && to.t <= NEAR_PLACE) threats.get(to.o)!.push(e);
  }
  const relief = comingFor(state, side, side).filter((c) => c.turns <= 1).map((c) => c.u);
  /** Lone enemies whom enough of them go for: they are taken care of, and threaten no place any more. */
  const struck = new Set<Unit>();
  const spared = (u: Unit, to?: Point): boolean =>
    places.every((o) => {
      const those = guards.get(o)!;
      return (to && to.x === o.x && to.y === o.y) || !those.includes(u) || sum(those.filter((v) => v !== u && !gone.has(v))) >= sum(threats.get(o)!.filter((e) => !struck.has(e)));
    });
  const gone = new Set<Unit>();
  const send = (at: Point, short: number, task: Task): void => {
    const way = free.map((p) => ({ p, t: (staff.field(p.u.type, [at]).get(key(p.u.x, p.u.y)) ?? Infinity) / UNIT_STATS[p.u.type].move })).filter((x) => x.t <= CALL).sort((a, b) => a.t - b.t || (a.p.u.id < b.p.u.id ? -1 : 1));
    for (const { p } of way) {
      if (short <= 0) break;
      if (!spared(p.u, at)) continue;
      gone.add(p.u);
      design.tasks[p.u.id] = task;
      free = free.filter((q) => q !== p);
      short -= strengthOf(p.u);
    }
  };
  /** By how much those who are on their way there, or to a post beside it, are stronger than those who are there to stay. */
  const shortAt = (at: Point): number => {
    const coming = bound.filter((b) => manhattan(b.at, at) <= AROUND).map((b) => b.e);
    const there = units.filter((u) => u.side === side && fights(u) && !u.routed && manhattan(u, at) <= AROUND && !free.some((p) => p.u === u));
    return sum(coming) - there.reduce((n, u) => n + strengthOf(u) * (1 + COVER * coverClose(state, u.x, u.y)), 0);
  };
  if (free.length) {
    const keep = places.map((o) => ({ at: o as Point, id: o.id, short: shortAt(o) }));
    const lines = posted.filter((p) => !free.includes(p)).map(({ u, post }) => ({ at: post, id: u.id, short: shortAt(post) }));
    for (const list of [keep, lines]) {
      if (list === lines) free = free.filter((p) => !bidesHisTime(state, p.u));
      for (const { at, id } of list.filter((s) => s.short > 0).sort((a, b) => b.short - a.short || (a.id < b.id ? -1 : 1))) send(at, shortAt(at), { place: id, as: 'help' });
    }
  }
  // a place that is still in danger is worth more than a post: with nobody free left, those come whose post is only a line to hold, and who
  // have no enemy upon them. Whoever stands against one of those who threaten the place does its part where it is
  const nearestPlace = (u: Unit) => [...places].sort((a, b) => turnsOf(u, a) - turnsOf(u, b))[0];
  for (const o of places) {
    const coming = design.tasks;
    const facing = (u: Unit): boolean => threats.get(o)!.some((e) => turns(e, u) <= NEAR);
    let short = sum(threats.get(o)!) - sum(units.filter((u) => u.side === side && inLine(u) && (coming[u.id]?.as === 'help' ? coming[u.id].place === o.id : (turnsOf(u, o) <= 1 && nearestPlace(u) === o) || facing(u)))) - sum(relief.filter((u) => turnsOf(u, o) <= 1));
    if (short <= 0) continue;
    const pool = posted.filter((p) => p.u !== vital && !mine.has(p.u) && !design.tasks[p.u.id] && !foes.some((e) => manhattan(e, p.u) <= 1) && !facing(p.u) && turnsOf(p.u, o) > 1 && turnsOf(p.u, o) <= CALL && spared(p.u, o)).sort((a, b) => turnsOf(a.u, o) - turnsOf(b.u, o) || (a.u.id < b.u.id ? -1 : 1));
    for (const { u } of pool) {
      if (short <= 0) break;
      if (!spared(u, o)) continue;
      gone.add(u);
      design.tasks[u.id] = { place: o.id, as: 'help' };
      short -= strengthOf(u);
    }
  }
  // an enemy who stands alone in the open, where enough of them can get at him at once and leave nothing behind for anybody else
  const { odds } = mannerOf(state, side);
  const alone = foes.filter((e) => inLine(e) && !coverClose(state, e.x, e.y) && !foes.some((f) => f !== e && inLine(f) && manhattan(f, e) <= ALONE));
  for (const e of alone.sort((a, b) => strengthOf(a) - strengthOf(b) || (a.id < b.id ? -1 : 1))) {
    // (who has gone already, for this one or another, is no longer there for a place)
    const able: typeof posted = [];
    const fit = posted
      .filter((p) => p.u !== vital && !design.tasks[p.u.id] && (!mine.has(p.u) || design.strategy?.id === 'being') && !dugIn(state, p.u) && settled(p) && idle(p, e) && ((staff.field(p.u.type, [e]).get(key(p.u.x, p.u.y)) ?? Infinity) - 1) <= UNIT_STATS[p.u.type].move)
      .sort((a, b) => strengthOf(b.u) - strengthOf(a.u) || (a.u.id < b.u.id ? -1 : 1));
    struck.add(e);
    for (const p of fit) {
      if (able.length >= PACK) break;
      if (!spared(p.u)) continue;
      able.push(p);
      gone.add(p.u);
    }
    if (able.length < 2 || sum(able.map((p) => p.u)) < strengthOf(e) * odds) {
      for (const p of able) gone.delete(p.u);
      struck.delete(e);
      continue;
    }
    for (const { u } of able) design.tasks[u.id] = { place: e.id, as: 'strike' };
  }
  // whoever was called to a place and has nothing else to do stays with it while there are enemies about: he would only be called back next turn.
  // A place to keep comes before a post, so he stays even if somebody comes for the one he left
  for (const { u } of posted) {
    const was = before?.[u.id];
    const o = was?.as === 'help' && !design.tasks[u.id] && !mine.has(u) ? places.find((p) => p.id === was.place) : undefined;
    if (o && threats.get(o)!.length) design.tasks[u.id] = { place: o.id, as: 'help' };
  }
  // once he goes around the enemy, or through him, the whole army is in it: those with a post too, even one to be kept until some turn, but for works and for a wait that is history itself. The riders go around whichever end
  // is the shorter way for them, so an army with riders on both wings closes on him from both sides
  if (!state.asOrdered && design.plan === 'take' && design.main && STRATEGIES.find((s) => s.id === design.strategy?.id)?.everyone)
    for (const u of units) {
      const o = u.order;
      if (u.side !== side || !inLine(u) || design.tasks[u.id] || dugIn(state, u) || stay.has(u) || staff.orderOf(u) !== o || (o.kind !== 'hold' && o.kind !== 'defend') || o.hunt || o.fixed || (o.kind === 'defend' && o.then)) continue;
      design.tasks[u.id] = { place: design.main, as: can(u.type, 'rides') ? 'flank' : 'take' };
    }
  // those who can be spared from their posts, but not from works, nor those who stay with a place: the nearest to it
  if (design.plan === 'keep' && !state.asOrdered && !design.strategy) pickStrategy(state, side, design, { id: '', x: 0, y: 0 }, spares());
}

/**
 * An army with no place to take goes for the enemy, each unit for the nearest. Those who are ahead wait for the others, unless the enemy
 * is upon them, he is getting away, or it has gone on for long enough.
 */
function meet(state: GameState, side: Side, staff: Staff, design: Design): void {
  const before = state.designs?.[side];
  const { go, called } = attackers(state, side, staff.orderOf, (u) => !state.asOrdered && before?.plan === 'fight' && (!!before.joined?.includes(u.id) || ['fight', 'flank', 'bait'].includes(before.tasks[u.id]?.as ?? '')));
  withAll(design, go, called, (d, units) => meetWith(state, side, staff, d, units));
  noteJoined(design, go, called, staff);
}

function meetWith(state: GameState, side: Side, staff: Staff, design: Design, units: Unit[]): void {
  const before = state.designs?.[side];
  const foes = state.units.filter((e) => e.side !== side && fights(e) && !e.routed);
  const force = units
    .map((u) => ({ u, t: foes.length ? ((staff.field(u.type, foes.map((e) => ({ x: e.x, y: e.y }))).get(key(u.x, u.y)) ?? Infinity) - 1) / UNIT_STATS[u.type].move : 0 }))
    .sort((a, b) => a.t - b.t || (a.u.id < b.u.id ? -1 : 1));
  for (const { u } of force) design.tasks[u.id] = { place: '', as: 'fight' };
  if (!force.length) return;
  const strong = sum(force.map((x) => x.u));
  const up = sum(force.filter((x) => x.t <= force[0].t + 1).map((x) => x.u));
  design.near = force[0].t <= 2;
  design.since = before?.plan === 'fight' && before.near ? before.since : state.turn;
  design.sent = strong;
  const { patience } = mannerOf(state, side);
  design.go = (before?.plan === 'fight' && before.go) || !!state.scenario.exit || !!state.scenario.annihilation || up >= strong * 0.8 || force[0].t < 1 || (design.near && state.turn - design.since >= patience);
  // a strategy says itself when they all go in
  if (!state.asOrdered && pickStrategy(state, side, design, { id: '', x: 0, y: 0 }, force.map((x) => x.u))) design.go = design.strategy!.go;
}

function draw(now: GameState, side: Side, staff: Staff): Design {
  // the units always in the same order: which of two equals goes must not hang on how a battle happens to list them
  const state = { ...now, units: [...now.units].sort((a, b) => (a.id < b.id ? -1 : 1)) };
  const design: Design = { turn: state.turn, plan: planOf(state, side), main: null, go: true, since: state.turn, sent: 0, tasks: {} };
  const first = state.designs?.[side]?.first;
  if (first) design.first = first;
  learn(state, side, design);
  if (!state.asOrdered && ['take', 'keep', 'fight'].includes(design.plan)) design.hunch = guess(state, side);
  if (design.plan === 'take') take(state, side, staff, design);
  else if (design.plan === 'fight') meet(state, side, staff, design);
  else if (design.plan === 'siege') design.main = wantedBy(state, side)[0]?.id ?? null; // what batters and what lands goes by planSiege (ai.ts)
  // who may have no other strategy still has his on a turn on which it cannot be done: everybody goes by the simple rules, and he tries again on the next
  const his = state.scenario.oneStrategy?.[side] && !state.asOrdered && (state.scenario.opening?.[side] ?? first);
  if (his && his !== NO_STRATEGY && !design.strategy) design.strategy = { id: his, go: false, since: state.turn, idle: true };
  answer(state, side, staff, design);
  if (design.plan === 'take' && !state.asOrdered) chase(state, side, staff, design);
  if (design.plan === 'keep' && !state.scenario.walls && !state.asOrdered) closeGap(state, side, design);
  if (design.plan !== 'leave' && design.plan !== 'siege' && !state.asOrdered) {
    breakOut(state, side, design);
    giveWay(state, side, design);
  }
  return design;
}

/** The share of his line that has to be caught off guard before a general drops everything and goes in. */
const OFF_GUARD = 0.25;

/** Whether so much of the enemy's line is not ready for an attack now that every turn of waiting, or of tempting him out, is a turn given away. */
const offGuard = (state: GameState, side: Side): boolean => {
  const line = state.units.filter((e) => e.side !== side && inLine(e));
  return line.length > 0 && sum(line.filter((e) => isUnready(state, e))) >= sum(line) * OFF_GUARD;
};

/** The right moment to strike: how many times as strong as the enemies there he wants those to be who can be upon them at once; how near to them others stand who would help them; and what one counts for who is not ready. */
export const MOMENT = { odds: 0.8, help: 2, unready: 0.5, least: 0.3 };

/**
 * Whether now is the moment: enough of the attackers can be upon a part of the enemy's army at once to beat it, with everybody who stands near enough to help.
 * So it comes when he is split up, when he is worn, and when he is not ready. Each turn his timing is the chance that he sees it: one with none never does.
 */
export const isMoment = (state: GameState, side: Side, force: Unit[]): boolean => {
  const { timing } = mannerIn(state.scenario, side);
  if (state.asOrdered || !force.length || roll(state, side, 'moment') >= timing) return false;
  const foes = state.units.filter((e) => e.side !== side && inLine(e));
  const upon = (u: Unit, e: Unit) => manhattan(u, e) <= UNIT_STATS[u.type].move + UNIT_STATS[u.type].maxRange;
  const hit = foes.filter((e) => force.some((u) => upon(u, e)));
  const ours = sum(force.filter((u) => hit.some((e) => upon(u, e))));
  if (!hit.length || ours < sum(force) * MOMENT.least) return false;
  const theirs = foes.filter((e) => hit.some((f) => manhattan(e, f) <= MOMENT.help)).reduce((n, e) => n + strengthOf(e) * (1 + COVER * coverClose(state, e.x, e.y)) * (isUnready(state, e) ? MOMENT.unready : 1), 0);
  return ours >= theirs * MOMENT.odds;
};

/** The chance that one with no timing goes in on a turn on which the time for it has come, and not a turn or more later. With the best he always does. */
export const SLOW = { least: 0.1 };
/** Whether he still waits although the time has come: one with poor timing sees it late. One whom nobody has rated never does. */
export const late = (state: GameState, side: Side): boolean => {
  const way = mannerIn(state.scenario, side);
  return way !== USUAL && roll(state, side, 'go') >= SLOW.least + (1 - SLOW.least) * way.timing;
};

/** What share of the attackers the enemy can hit where they stand, before there is nothing left to assemble for. */
export const CAUGHT = 0.75;

/** Whether so many of the attackers are within the enemy's reach already that waiting for the others only gives the first blow to the enemy. One who has no place to take need not come, and is waited for as ever. */
export const caught = (state: GameState, side: Side, force: Unit[]): boolean => {
  if (!force.length || !wantedBy(state, otherSide(side)).length) return false;
  const foes = state.units.filter((e) => e.side !== side && fights(e) && !e.routed && !e.stunned);
  return sum(force.filter((u) => foes.some((e) => strikes(state, e).has(key(u.x, u.y))))) >= sum(force) * CAUGHT;
};

function take(state: GameState, side: Side, staff: Staff, design: Design): void {
  const before = state.designs?.[side]?.plan === 'keep' ? undefined : state.designs?.[side];
  // who left a post for a strategy is in the attack from then on
  const joined = (u: Unit): boolean => !state.asOrdered && (!!before?.joined?.includes(u.id) || ['take', 'flank', 'bait'].includes(before?.tasks[u.id]?.as ?? '') || !!before?.strategy?.who?.includes(u.id));
  const { go, called } = attackers(state, side, staff.orderOf, joined);
  withAll(design, go, called, (d, units) => takeWith(state, side, staff, d, units));
  noteJoined(design, go, called, staff);
}

/**
 * When a general calls an attack off. Either his army has lost a bigger share since it began than the enemy's: by his stubbornness less `worse`. Or those left
 * in it are fewer than `of`, less his stubbornness, of those he wants for it, also because he has sent some of them home. Then nobody goes in for `rest` turns.
 */
export const FAILED = { worse: 0.2, of: 1.3, rest: 2 };

/** How many of so many units his reserve is. */
export const reserveOf = (n: number, share: number): number => Math.round(n * share);

function takeWith(state: GameState, side: Side, staff: Staff, design: Design, units: Unit[]): void {
  const before = state.designs?.[side]?.plan === 'keep' ? undefined : state.designs?.[side];
  const manner = mannerOf(state, side);
  Object.assign(design, { main: null, go: false });
  const left = state.scenario.turnLimit + (state.crabTurns ?? 0) - state.turn;
  let free = state.units.filter((u) => units.includes(u));
  const turnsTo = (u: Unit, o: Point): number => (staff.field(u.type, [o]).get(key(u.x, u.y)) ?? Infinity) / UNIT_STATS[u.type].move;
  const nearest = (o: Point, most = Infinity) =>
    free.map((u) => ({ u, t: turnsTo(u, o) })).filter((x) => x.t <= most).sort((a, b) => a.t - b.t || (a.u.id < b.u.id ? -1 : 1));
  const give = (u: Unit, task: Task) => {
    design.tasks[u.id] = task;
    free = free.filter((v) => v !== u);
  };

  // it has won if it keeps what it has for one more turn: everybody holds that, and nobody goes for another place
  if (hasWon(state, side)) {
    const won = state.objectives.filter((o) => o.capturedBy === side && hasFallen(state, o));
    design.main = won[0].id;
    design.go = true;
    for (const u of free) {
      const [near] = won.map((o) => ({ o, t: turnsTo(u, o) })).sort((a, b) => a.t - b.t || (a.o.id < b.o.id ? -1 : 1));
      if (isFinite(near.t)) give(u, { place: near.o.id, as: 'keep' });
    }
    return;
  }

  // first what it holds already, or has just taken: stronger than what the enemy could bring there before most of the army is back, from where it
  // stands now, but never more than a third of it. So the line in front of it is no danger to what lies behind, and whoever gets past it is
  const backAt = (o: Point): number => {
    const ways = free.filter(inLine).map((u) => turnsTo(u, o)).sort((a, b) => a - b);
    return Math.min(TOO_FAR, Math.max(NEXT, ways[Math.floor(ways.length / 2)] ?? 0));
  };
  // who has the initiative: how soon half of his army is at the nearest place it wants. With none to take he has nothing to win by going on
  const there = Math.min(Infinity, ...wantedBy(state, side).map((o) => {
    const ways = nearest(o).filter((x) => inLine(x.u));
    return ways[Math.floor(ways.length / 2)]?.t ?? Infinity;
  }));
  // (whom he holds in reserve comes on top of those his judgment sends)
  let spare = Math.floor(free.length * atHome(state, side)) + reserveOf(free.length, manner.reserve);
  for (const o of state.objectives) {
    if (!(o.owner === side && o.capturedBy !== side) && !(o.capturedBy === side && hasFallen(state, o))) continue;
    const within = backAt(o);
    const those = state.units.filter((e) => e.side !== side && inLine(e) && turnsTo(e, o) <= within && turnsTo(e, o) < there - INITIATIVE).map((e) => ({ t: turnsTo(e, o), n: strengthOf(e) * reckons(state, side, e, o.id, turnsTo(e, o), design.hunch) })).filter((x) => x.n > 0);
    const coming = those.reduce((n, x) => n + x.n, 0);
    const first = Math.min(Infinity, ...those.map((x) => x.t));
    let short = GUARD * coming - sum(state.units.filter((u) => u.side === side && inLine(u) && !free.includes(u) && turnsTo(u, o) <= 1));
    // riders last: they are worth more in the attack
    for (const { u, t } of nearest(o, 3).sort((a, b) => Number(can(a.u.type, 'rides')) - Number(can(b.u.type, 'rides')))) {
      if (short <= 0 || spare <= 0) break;
      if (before?.tasks[u.id]?.as === 'flank') continue; // who has a part in a strategy keeps it
      if (t + WARY.late < first) continue; // he would still be there in time if he left next turn
      give(u, { place: o.id, as: 'keep' });
      short -= strengthOf(u);
      spare--;
    }
  }

  // then the places it wants, the best first. Who is still to come for the enemy counts by half where he could be before us
  const [theirs, ours] = [comingFor(state, side, otherSide(side)), comingFor(state, side, side).filter((c) => c.u.order.kind === 'attack')];
  const rated = wantedBy(state, side)
    .map((o) => {
      const way = nearest(o);
      const by = way[Math.min(FEW, way.length) - 1]?.t ?? 0;
      // and how long it takes those who can take it, once one of them stands there with MATES beside him: less for what is taken already
      const taken = (list: typeof way): number => {
        if (o.unit) return o.capturePoints / BEATEN;
        const takers = list.filter((x) => UNIT_STATS[x.u.type].canCapture);
        const pace = takers.length ? takers.reduce((n, x) => n + x.u.hp, 0) / takers.length + CAPTURE_HELP * Math.min(MATES, takers.length - 1) : 0;
        return pace ? Math.min(SLOWEST, o.capturePoints / pace) : SLOWEST;
      };
      // all who can be back there before it is taken are against him, and not only who stands there now
      const need = (holdersOf(state, side, o, turnsTo, Math.max(1.5, taken(way.slice(0, FEW)))) + sum(theirs.filter((c) => c.turns + turnsTo(c.u, o) <= by).map((c) => c.u)) / 2) * manner.odds;
      // when enough of them could be there, and never fewer than a few: one man in an empty place has not taken it
      let [there, when] = [0, way[Math.min(FEW, way.length) - 1]?.t ?? Infinity];
      for (const { u, t } of way) {
        if (there >= need || t > TOO_FAR) break;
        there += strengthOf(u);
        when = Math.max(when, t);
      }
      const taking = taken(way.filter((x) => x.t <= when));
      const late = when + Math.ceil(taking) - 1 > left ? 30 : 0;
      const rating = ((o.worth ?? 0) - when - taking) * 3 - need * 0.1 - Math.max(0, need - there) * 0.3 - late + (before?.main !== o.id ? 0 : before.go ? GONE_IN : STAY);
      return { o, need, rating };
    })
    .sort((a, b) => b.rating - a.rating || (a.o.id < b.o.id ? -1 : 1));
  const main = rated[0];
  if (!main) return;
  design.main = main.o.id;
  const send = (o: Objective, need: number, least = 1): void => {
    let [there, n] = [0, 0];
    for (const { u, t } of nearest(o)) {
      if ((there >= need && n >= least) || !isFinite(t)) break;
      give(u, { place: o.id, as: 'take' });
      there += strengthOf(u);
      n++;
    }
  };
  // a side that has to have them all goes for them at the same time, every unit for the one nearest to it
  if (state.scenario.needsAll?.includes(side))
    for (const u of free) {
      const [near] = rated.map(({ o }) => ({ o, t: turnsTo(u, o) })).sort((a, b) => a.t - b.t);
      if (isFinite(near.t)) give(u, { place: near.o.id, as: 'take' });
    }
  send(main.o, main.need, FEW);
  // whoever is left goes for another, if they are enough for it; if not, they join the main attack
  for (const { o, need } of rated.slice(1)) if (sum(nearest(o, TOO_FAR).map((x) => x.u)) >= Math.max(need, 1)) send(o, need);
  for (const { u, t } of nearest(main.o)) if (isFinite(t)) give(u, { place: main.o.id, as: 'take' });

  const force = state.units
    .filter((u) => design.tasks[u.id]?.place === main.o.id && design.tasks[u.id].as === 'take')
    .map((u) => ({ u, t: turnsTo(u, main.o) }))
    .sort((a, b) => a.t - b.t || (a.u.id < b.u.id ? -1 : 1));
  const strong = sum(force.map((x) => x.u));
  // those who are up with the first of them, a turn behind at most: an army that is together already has nothing to wait for
  const up = sum(force.filter((x) => x.t <= force[0].t + 1).map((x) => x.u));
  const going = before?.main === design.main && before.go;
  const last = left <= Math.ceil(force[Math.floor(force.length / 2)]?.t ?? 0) + 3;
  const both = [true, false].map((mine) => sum(state.units.filter((u) => (u.side === side) === mine && inLine(u)))) as [number, number];
  const lost = (k: 0 | 1) => (before?.began ? 1 - both[k] / Math.max(1, before.began[k]) : 0);
  const drawnOff = going && !last && manner.losses < 1 && (lost(0) - lost(1) > manner.losses - FAILED.worse || strong < main.need * (FAILED.of - manner.losses));
  // it counts the turns from when the first of them are up
  design.since = before?.main === design.main && !drawnOff && before.near ? before.since : state.turn;
  design.near = force.length > 0 && force[0].t <= 2;
  const waited = state.turn - design.since;
  const patience = Math.min(manner.patience, Math.floor(left / 6));
  // too weak alone, and strong enough with men who are nearly there: it waits for them, but not for ever. If the enemy's come sooner, it goes in while it is still as strong as he is
  const front = force[0]?.t ?? 0;
  const helped = strong < main.need && waited < Math.min(patience + HELP, Math.floor(left / 4)) && strong + sum(ours.filter((c) => c.turns <= HELP && c.turns + turnsTo(c.u, main.o) <= front + HELP + 1).map((c) => c.u)) >= main.need;
  const hurry = design.near && up >= holdersOf(state, side, main.o, turnsTo) && theirs.some((c) => c.turns + turnsTo(c.u, main.o) <= patience + 1);
  const now = offGuard(state, side);
  design.go = last || now || isMoment(state, side, force.map((x) => x.u)) || caught(state, side, force.map((x) => x.u)) || (going && !drawnOff) || !main.need || hurry || up >= (helped ? main.need : Math.min(main.need, strong * 0.8)) || (!drawnOff && !helped && design.near && waited >= patience);
  if (design.go && !going && !last && late(state, side)) design.go = false;
  design.sent = going && !drawnOff ? Math.max(before.sent, strong) : strong;
  const off = drawnOff ? state.turn + FAILED.rest : before?.main === design.main ? before.off : undefined;
  const rests = !last && off !== undefined && off > state.turn;
  if (rests) {
    design.off = off;
    design.go = false;
  }
  if (design.go) design.began = going && !drawnOff ? before.began : both;
  // (a side that has to have them all has one attack on all of them, and its plan is for everybody in it)
  const needsAll = !state.asOrdered && state.scenario.needsAll?.includes(side);
  const inIt = needsAll ? units.filter((u) => design.tasks[u.id]?.as === 'take').map((u) => ({ u, t: turnsTo(u, main.o) })).sort((a, b) => a.t - b.t || (a.u.id < b.u.id ? -1 : 1)) : force;
  if (!rests) pickStrategy(state, side, design, main.o, inIt.map((x) => x.u), false, last || now);
}

/** How much more a commander wants whoever stands on a place he has to take hit than anybody else: that man is in the best cover, and would be left for last. */
const HOLDER = 8;

/** What it adds to an attack that the enemy at `at` stands on a place that this side is still to take: for every kind of unit that attacks, in every battle. */
export const holderAt = (state: GameState, side: Side, at: Point): number =>
  state.objectives.some((o) => !o.unit && o.x === at.x && o.y === at.y && o.capturedBy === side && o.owner !== side) ? HOLDER : 0;

/** Whether a unit has a part of its own in the design, and not only what is left for whoever has none (`everyone`). */
export const hasPart = (task?: Task): task is Task => !!task && !['support', 'post', 'leave'].includes(task.as);

/** Nobody is without orders: whoever the design has no part for goes along with the attack, keeps to what the battle has written for it, or makes for the way out. So do those who have come since it was drawn. */
function everyone(state: GameState, side: Side, staff: Staff, design: Design): Design {
  const without = state.units.filter((u) => u.side === side && !design.tasks[u.id]);
  if (!without.length) return design;
  const asOf = (u: Unit): Task['as'] => ({ attack: 'support', exit: 'leave' } as const)[staff.orderOf(u).kind as 'attack' | 'exit'] ?? 'post';
  return { ...design, tasks: { ...design.tasks, ...Object.fromEntries(without.map((u) => [u.id, { place: '', as: asOf(u) }])) } };
}

/** What the commander of this side means to do this turn, worked out once and then kept, or again when the place he went for has been taken; null for a side that is not led. */
export function designOf(state: GameState, side: Side, staff: Staff): Design | null {
  if (!isLed(state)) return null;
  const known = state.designs?.[side];
  const still = known?.turn === state.turn && !!known.plan && (known.plan !== 'take' || wantedBy(state, side).some((o) => o.id === known.main) || (hasWon(state, side) && !Object.values(known.tasks).some((t) => t.as === 'take')));
  // (whoever has come since it was worked out gets a task as well)
  const design = everyone(state, side, staff, still ? known : draw(state, side, staff));
  if (design !== known) state.designs = { ...state.designs, [side]: design };
  return design;
}

/** A unit's part in it, if it has one: what it is to do and where, and whether it still waits for the others. */
export function taskOf(state: GameState, u: Unit, staff: Staff): { place?: Objective; as: Task['as']; waits: boolean } | null {
  const design = designOf(state, u.side, staff);
  const task = design?.tasks[u.id];
  if (!design || !task) return null;
  if (task.as === 'fight') return { as: task.as, waits: !design.go };
  if (task.as === 'reserve' && !task.place) return { as: task.as, waits: true };
  const place = state.objectives.find((o) => o.id === task.place);
  return place ? { place, as: task.as, waits: task.as === 'reserve' || (task.as === 'flank' && !design.strategy?.go) || (task.as === 'take' && task.place === design.main && !design.go) } : null;
}

const shoots = (u: Unit): boolean => UNIT_STATS[u.type].guns || (isShooter(u.type) && UNIT_STATS[u.type].maxRange > 1);
/** Whom a unit that shoots is to fire at, if the commander has named somebody. */
export function firesAt(state: GameState, u: Unit): string | undefined {
  const design = state.designs?.[u.side];
  const task = design?.turn === state.turn && shoots(u) ? design.tasks[u.id] : undefined;
  return task?.as === 'strike' ? task.place : undefined;
}

/** Where a unit with a post has been called to this turn, and how far around it goes there. */
export function calledTo(state: GameState, u: Unit): (Point & { radius: number }) | null {
  const design = state.designs?.[u.side];
  const task = design?.turn === state.turn ? design.tasks[u.id] : undefined;
  if (!task || !(['help', 'strike', 'back'].includes(task.as) || (task.as === 'bait' && task.place.includes(',')))) return null;
  const at = spotOf(state, task.place);
  return at && { ...at, radius: task.as === 'help' ? 2 : task.as === 'strike' ? (shoots(u) ? UNIT_STATS[u.type].maxRange : 1) : 0 };
}
