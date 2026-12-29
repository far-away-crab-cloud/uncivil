// The head of the computer's army. At the start of its turn it looks at the whole battle, before any unit moves: which place
// to go for, who goes, who stays for what it holds already, and whether to go in now or gather first. What each unit then does
// is worked out as ever (ai.ts), with its task in mind.
//
// It is nobody on the map: a commander's own unit gets its task from here like any other, and his fall changes nothing here. A
// general only lends it a way of fighting (Manner), by the scenario's `chief`.
//
// The orders written into a battle come first. Only units that are told to attack, which says nothing of where or when, get a
// task. All of it comes from the battle as it stands, uses none of its luck, and is kept with it, so that a battle that was
// saved and loaded goes on the same way.

import { MANNERS } from '@setting/scenario/manners';
import { CAPTURE_POINTS, UNIT_STATS } from './data';
import { crabAlive } from './crab';
import { can } from './kinds';
import { coverAt, fights, hasFallen, isBoat, key, manhattan } from './rules';
import type { AIOrder, Design, GameState, Objective, Point, Side, Task, Unit, UnitType } from './types';

/** How an army is led. */
export interface Manner {
  /** How many times the strength of whoever holds a place it wants to have there before it goes in. */
  odds: number;
  /** How many turns it waits for them at most, and never more than a sixth of the turns that are left. */
  patience: number;
  /** The share of those who went in that may be lost before the rest are drawn off to gather again. 1: they never are. */
  losses: number;
  /** The share of them that is kept back until the others have lost a quarter, or time is short. */
  reserve: number;
}

/** An army whose general has no way of his own. */
export const USUAL: Manner = { odds: 1.5, patience: 2, losses: 1, reserve: 0 };

/** Off, or for one side only: for measuring what the commander changes. */
let ON: boolean | Side = true;
export const setCommander = (v: boolean | Side) => { ON = v; };

export const mannerOf = (state: GameState, side: Side): Manner => ({ ...USUAL, ...MANNERS[state.scenario.chief?.[side] ?? ''] });

/** What ai.ts knows and this has to ask: a unit's order as it stands now, and how far every tile is from some places for a kind of unit. */
export interface Staff {
  orderOf: (u: Unit) => AIOrder;
  field: (type: UnitType, to: Point[]) => Map<string, number>;
}

/** How near to a place an enemy counts as holding it. */
const AROUND = 3;
/** What a unit that marches this many turns to a place is late for: it is not waited for. */
const TOO_FAR = 5;
/** How many units make an attack at the least, where there are as many. */
const FEW = 3;
/** How much one star of cover adds to the strength of whoever holds the place. */
const COVER = 0.1;
/** What a place that was the main one last turn is worth more, so that an army does not turn round for a trifle: while it gathers, and once it has gone in. */
const STAY = 5;
const GONE_IN = 15;

const strengthOf = (u: Unit): number => (UNIT_STATS[u.type].value * u.hp) / 100;
const sum = (list: Unit[]): number => list.reduce((n, u) => n + strengthOf(u), 0);
/** Those who can be sent to take or keep a place: whoever fights in the line. Guns, ships, engineers and signalmen are not. */
const inLine = (u: Unit): boolean => fights(u) && !isBoat(u) && !u.routed && !UNIT_STATS[u.type].guns && !can(u.type, 'builds') && !can(u.type, 'signals');

/** Places that this side wins by taking and has yet to take. */
const wantedBy = (state: GameState, side: Side): Objective[] => state.objectives.filter((o) => o.capturedBy === side && o.owner !== side && !hasFallen(state, o));

/** Whether this side is led from here: it has a place to take. Not in a fight to the end, a siege, a chase, or against a crab, which each have their own way (ai.ts). */
export const isLed = (state: GameState, side: Side): boolean => (ON === true || ON === side) && !state.scenario.annihilation && !state.scenario.exit && !state.scenario.walls && !crabAlive(state) && wantedBy(state, side).length > 0;

/** The strength that holds a place, for the cover it has: those who are there, and by half those who could be there next turn. */
function holdersOf(state: GameState, side: Side, o: Objective, turnsTo: (u: Unit, o: Point) => number): number {
  let n = 0;
  for (const e of state.units) {
    if (e.side === side || !fights(e) || e.routed) continue;
    if (manhattan(e, o) <= AROUND) n += strengthOf(e) * (1 + COVER * coverAt(state, e.x, e.y));
    else if (inLine(e) && turnsTo(e, o) <= 1.5) n += strengthOf(e) / 2;
  }
  return n;
}

function draw(state: GameState, side: Side, staff: Staff): Design {
  const before = state.designs?.[side];
  const manner = mannerOf(state, side);
  const design: Design = { turn: state.turn, main: null, go: false, since: state.turn, sent: 0, tasks: {} };
  const left = state.scenario.turnLimit + (state.crabTurns ?? 0) - state.turn;
  let free = state.units.filter((u) => u.side === side && inLine(u) && staff.orderOf(u).kind === 'attack');
  const turnsTo = (u: Unit, o: Point): number => (staff.field(u.type, [o]).get(key(u.x, u.y)) ?? Infinity) / UNIT_STATS[u.type].move;
  const nearest = (o: Point, most = Infinity) =>
    free.map((u) => ({ u, t: turnsTo(u, o) })).filter((x) => x.t <= most).sort((a, b) => a.t - b.t || (a.u.id < b.u.id ? -1 : 1));
  const give = (u: Unit, task: Task) => {
    design.tasks[u.id] = task;
    free = free.filter((v) => v !== u);
  };

  // first what it holds already, or has just taken: as many as the enemy could bring there, but never more than a third of them
  let spare = Math.floor(free.length / 3);
  for (const o of state.objectives) {
    if (!(o.owner === side && o.capturedBy !== side) && !(o.capturedBy === side && hasFallen(state, o))) continue;
    const coming = state.units.filter((e) => e.side !== side && inLine(e) && turnsTo(e, o) <= 2);
    let short = sum(coming) - sum(state.units.filter((u) => u.side === side && inLine(u) && !free.includes(u) && manhattan(u, o) <= AROUND));
    for (const { u } of nearest(o, 3)) {
      if (short <= 0 || spare <= 0) break;
      give(u, { place: o.id, as: 'keep' });
      short -= strengthOf(u);
      spare--;
    }
  }

  // then the places it wants, the best first
  const rated = wantedBy(state, side)
    .map((o) => {
      const need = holdersOf(state, side, o, turnsTo) * manner.odds;
      const way = nearest(o);
      // when enough of them could be there, and never fewer than a few: one man in an empty place has not taken it
      let [there, when] = [0, way[Math.min(FEW, way.length) - 1]?.t ?? Infinity];
      for (const { u, t } of way) {
        if (there >= need || t > TOO_FAR) break;
        there += strengthOf(u);
        when = Math.max(when, t);
      }
      const late = when + 1 > left ? 30 : 0;
      const rating = ((o.worth ?? 0) - when) * 3 + (CAPTURE_POINTS - o.capturePoints) * 0.5 - need * 0.1 - Math.max(0, need - there) * 0.3 - late + (before?.main !== o.id ? 0 : before.go ? GONE_IN : STAY);
      return { o, need, rating };
    })
    .sort((a, b) => b.rating - a.rating || (a.o.id < b.o.id ? -1 : 1));
  const main = rated[0];
  if (!main) return design;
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
  const drawnOff = going && !last && strong < (1 - manner.losses) * before.sent;
  // it counts the turns from when the first of them are up
  design.since = before?.main === design.main && !drawnOff && before.near ? before.since : state.turn;
  design.near = force.length > 0 && force[0].t <= 2;
  design.go = last || (going && !drawnOff) || !main.need || up >= Math.min(main.need, strong * 0.8) || (!drawnOff && design.near && state.turn - design.since >= Math.min(manner.patience, Math.floor(left / 6)));
  design.sent = going && !drawnOff ? Math.max(before.sent, strong) : strong;
  if (manner.reserve && !last && strong > design.sent * 0.75) for (const { u } of force.slice(force.length - Math.floor(force.length * manner.reserve))) design.tasks[u.id].as = 'reserve';
  return design;
}

/** What the commander of this side means to do this turn, worked out once and then kept; null for a side that is not led. */
export function designOf(state: GameState, side: Side, staff: Staff): Design | null {
  if (!isLed(state, side)) return null;
  const known = state.designs?.[side];
  if (known?.turn === state.turn && wantedBy(state, side).some((o) => o.id === known.main)) return known;
  const design = draw(state, side, staff);
  state.designs = { ...state.designs, [side]: design };
  return design;
}

/** A unit's part in it, if it has one: the place, what it is to do there, and whether it still waits for the others. */
export function taskOf(state: GameState, u: Unit, staff: Staff): { place: Objective; as: Task['as']; waits: boolean } | null {
  const design = designOf(state, u.side, staff);
  const task = design?.tasks[u.id];
  const place = task && state.objectives.find((o) => o.id === task.place);
  if (!design || !task || !place) return null;
  return { place, as: task.as, waits: task.as === 'reserve' || (task.as === 'take' && task.place === design.main && !design.go) };
}
