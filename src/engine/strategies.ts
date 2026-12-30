// The strategies that a commander can pick from when he goes for a place, or keeps one (commander.ts). Each says for itself how well it fits the
// ground, his army and the enemy in front of it, so that any army of any era has it where it would work, and no battle has to name it.
// Without one that fits, everybody goes for the place together, or keeps to their posts.
//
// STRATEGIES.md says what each does and with which numbers: it is changed there first, and tests/strategies.test.ts compares the two.

import { AROUND, comingFor, inLine, mannerOf, sum, USUAL } from './commander';
import { TERRAIN } from './data';
import { can } from './kinds';
import { manhattan, shareLeft, terrainAt } from './rules';
import { otherSide } from './sides';
import type { Design, GameState, Point, Side, Task, Unit } from './types';

/** What a commander looks at. */
export interface Look {
  state: GameState;
  side: Side;
  /** The place he goes for. Without a name for a side that keeps what it has. */
  place: Point & { id: string };
  /** His units that go for the place, or can be spared from their posts, and the enemies who fight in the line. */
  force: Unit[];
  foes: Unit[];
  /** How much more careful than most he is, from the odds he wants (Manner): 1 is the usual. */
  care: number;
  /** Whether the army goes in, or still gathers. */
  in: boolean;
  /** The strategy he has already: one that is under way takes fewer units to go on with. */
  has?: string;
  /** Those he has put aside for its second part. */
  who?: string[];
}

interface Strategy {
  id: string;
  /** As the commander's orders say it. */
  name: string;
  /** Whether it is for going for a place or for keeping one. */
  plan: 'take' | 'keep';
  /** Whether those with a post join in as well (answer in commander.ts). */
  everyone?: boolean;
  /** How well it fits, from 0: not at all, to 1. */
  fits: (look: Look) => number;
  /** Whether its second part begins. Once it has, it goes on. */
  begins: (look: Look) => boolean;
  /** Whether he is waiting for it by now, so that it begins after a while at the latest. */
  counts: (look: Look) => boolean;
  /** Who does the second part, if they have to be the same ones all the time. */
  picks?: (look: Look) => string[];
  /** What those who do the second part are to do, before it begins and then. */
  tasks: (look: Look, go: boolean) => [Unit, Task][];
}

const riders = (list: Unit[]) => list.filter((u) => can(u.type, 'rides'));
const strongest = (list: Unit[]) => [...list].sort((a, b) => sum([b]) - sum([a]) || (a.id < b.id ? -1 : 1));
const leads = (state: GameState, u: Unit) => state.scenario.characters.some((c) => c.inPerson && c.units?.includes(u.id));
/** Those who open the gap: the strongest on foot, if there are enough of them, or else of all, but for a commander who fights in person. */
const wedgeOf = (state: GameState, force: Unit[]): Unit[] => {
  const able = strongest(force.filter((u) => !leads(state, u)));
  const foot = able.filter((u) => !can(u.type, 'rides') && !can(u.type, 'horses'));
  return (foot.length >= MIDDLE.wedge ? foot : able).slice(0, MIDDLE.wedge);
};
const onFoot = (list: Unit[]) => list.filter((u) => !can(u.type, 'rides') && !can(u.type, 'horses'));

/** Pin and flank, in numbers. */
export const FLANK = {
  /** How many riders, and how many on foot, it takes. */
  riders: 3,
  pinners: 4,
  /** One in so many of the enemy's line, by strength, has to be pinned, or to have gone past our foot, before the riders go round it. */
  pinned: 3,
  /** How near an enemy a tile is a longer way for them, and by how much: where he stands, near him, and near one who is pinned. */
  near: 2,
  way: { on: 8, near: 3, pinned: 1 },
  /** How far apart they ride, and what each tile more costs. */
  apart: 2,
  straying: 1.5,
  /** What an attack is worth less to them while they still wait. */
  early: 12,
};

/** Whether an enemy on foot stands beside this unit: it cannot turn to anybody else without giving him its side. */
export const isPinned = (state: GameState, e: Unit): boolean =>
  state.units.some((u) => u.side !== e.side && inLine(u) && !can(u.type, 'rides') && !can(u.type, 'horses') && manhattan(u, e) <= 1);

/** Breaking through the middle, in numbers. */
export const MIDDLE = {
  /** How many units go in at the thin spot together, and how many riders it takes to go through behind them. */
  wedge: 4,
  riders: 2,
  /** How far around an enemy those are who hold the same stretch with him, and how many times as strong as them the wedge has to be. */
  stretch: 2,
  odds: 1.5,
  /** The health that is left there on average when the riders go. */
  worn: 60,
  /** How many of the lightest riders ride off as bait, against a general who is sure of himself. */
  bait: 2,
};

/** Which way the enemy's line runs in front of a place: the enemies in it, and how far along it each tile is. */
function lineOf({ place, force, foes }: Look): { foes: Unit[]; along: (p: Point) => number; deep: (p: Point) => number } {
  const at = { x: force.reduce((n, u) => n + u.x, 0) / force.length, y: force.reduce((n, u) => n + u.y, 0) / force.length };
  const sideways = Math.abs(at.x - place.x) >= Math.abs(at.y - place.y);
  const [along, deep] = sideways ? [(p: Point) => p.y, (p: Point) => p.x] : [(p: Point) => p.x, (p: Point) => p.y];
  const [from, to] = [Math.min(deep(at), deep(place)), Math.max(deep(at), deep(place))];
  return { foes: foes.filter((e) => deep(e) >= from && deep(e) <= to), along, deep };
}

/** Whether the line in front of the place reaches so far that there is no way around either end of it for riders. */
function noWayRound(look: Look): boolean {
  const { state, force } = look;
  const { foes, along, deep } = lineOf(look);
  const [rider] = riders(force);
  if (!foes.length || !rider) return false;
  const at = foes.map(along);
  const depth = Math.round(foes.reduce((n, e) => n + deep(e), 0) / foes.length);
  const { width, height } = state.scenario;
  const upright = along({ x: 0, y: 1 }) === 1;
  const open = (n: number): boolean => isFinite(TERRAIN[upright ? terrainAt(state, depth, n) : terrainAt(state, n, depth)].cost[rider.type]);
  for (let n = 0; n < (upright ? height : width); n++) if (open(n) && (n < Math.min(...at) - FLANK.near || n > Math.max(...at) + FLANK.near)) return false;
  return true;
}

/** Where the line in front of the place is thinnest: the enemy there, and how strong and how worn he and those around him are. The spot they went for already stays the one while he stands. */
function thinnest(look: Look): { at: Unit; strong: number; hp: number } | undefined {
  const { state, side, force, who } = look;
  const { foes } = lineOf(look);
  const wedge = force.filter((u) => who?.includes(u.id));
  const those = wedge.length ? wedge : force;
  const [far, before] = [(e: Unit) => those.reduce((n, u) => n + manhattan(u, e), 0) / those.length, state.designs?.[side]?.tasks];
  const spots = foes.map((at) => {
    const near = foes.filter((e) => manhattan(e, at) <= MIDDLE.stretch);
    return { at, strong: sum(near), hp: near.reduce((n, e) => n + e.hp, 0) / near.length };
  });
  return spots.find((s) => wedge.some((u) => before?.[u.id]?.as === 'strike' && before[u.id].place === s.at.id)) ?? spots.sort((a, b) => a.strong - b.strong || far(a.at) - far(b.at) || (a.at.id < b.at.id ? -1 : 1))[0];
}

/** The reserve strike, in numbers. */
export const RESERVE = {
  /** How many units it takes, and one in how many of them waits. */
  army: 8,
  share: 4,
  /** An enemy and those beside him are worn when they have this much health left on average. */
  worn: 60,
};

/** When units leave their posts for a strategy, one in so many of those within a turn of a place of ours stays with it. */
export const STAY_BEHIND = 3;

/** The counterstroke, in numbers. */
export const COUNTER = {
  /** How many units it takes that can be spared from their posts. */
  force: 4,
  /** One in so many of the enemy's army has to be lost. */
  lost: 3,
  /** How many times as strong as his line ours has to be. */
  odds: 1.2,
  /** How far off an enemy is struck at most, and by how many. */
  reach: 8,
  pack: 3,
};

/** The enemies in the fight, each with those beside him: how strong they are together, and how worn. */
function stretches({ state, side, foes, who }: Look): { at: Unit; strong: number; hp: number }[] {
  const ours = state.units.filter((u) => u.side === side && inLine(u) && !who?.includes(u.id));
  return foes.filter((e) => ours.some((u) => manhattan(u, e) <= 2)).map((at) => {
    const those = foes.filter((e) => manhattan(e, at) <= 1);
    return { at, strong: sum(those), hp: those.reduce((n, e) => n + e.hp, 0) / those.length };
  });
}
const isWorn = (look: Look, s: { hp: number }): boolean => s.hp <= RESERVE.worn / look.care;

export const STRATEGIES: Strategy[] = [
  {
    // Pin and flank: the foot goes at the enemy's line, and the riders, who wait behind it, then go round him together to the place
    id: 'flank',
    name: 'pin and flank',
    plan: 'take',
    everyone: true,
    fits: ({ place, force, foes, has }) => {
      const less = has === 'flank' ? 1 : 0;
      if (riders(force).length < FLANK.riders - less || onFoot(force).length < FLANK.pinners - less || !foes.some((e) => manhattan(e, place) <= AROUND)) return 0;
      // the more of his line stands away from the place, the more there is to go round
      return 0.5 + 0.5 * (sum(foes.filter((e) => manhattan(e, place) > AROUND)) / sum(foes));
    },
    begins: ({ state, place, force, foes, care }) => {
      const foot = onFoot(force);
      const line = foot.reduce((n, u) => n + manhattan(u, place), 0) / foot.length;
      return sum(foes.filter((e) => isPinned(state, e) || manhattan(e, place) > line)) >= (sum(foes) / FLANK.pinned) * care;
    },
    counts: () => true,
    tasks: ({ place, force }) => riders(force).map((u) => [u, { place: place.id, as: 'flank' }]),
  },
  {
    // Break through the middle: the strongest go together at the thinnest stretch of a line that nobody can get around, and the riders go through behind them
    id: 'middle',
    name: 'break through the middle',
    plan: 'take',
    everyone: true,
    fits: (look) => {
      const { state, force, has, who } = look;
      if (has === 'middle') return riders(force).some((u) => !who?.includes(u.id)) ? 1 : 0;
      if (force.length < MIDDLE.wedge + MIDDLE.riders || riders(force).length < MIDDLE.riders || !noWayRound(look)) return 0;
      const wedge = wedgeOf(state, force);
      const spot = thinnest(look);
      return spot && sum(wedge) >= spot.strong * MIDDLE.odds * look.care && riders(force).filter((u) => !wedge.includes(u)).length >= MIDDLE.riders ? 1 : 0;
    },
    // (a gap is as good as a worn stretch: nobody is left of those they went for)
    begins: (look) => {
      const { state, side, force, who, care } = look;
      const spot = thinnest(look);
      const was = state.designs?.[side]?.tasks;
      const wedge = force.filter((u) => who?.includes(u.id));
      return !spot || spot.hp <= MIDDLE.worn / care || wedge.some((u) => was?.[u.id]?.as === 'strike' && !state.units.some((e) => e.id === was[u.id].place && !e.routed));
    },
    counts: ({ force, foes, who }) => force.some((u) => who?.includes(u.id) && foes.some((e) => manhattan(e, u) <= 2)),
    picks: ({ state, force }) => wedgeOf(state, force).map((u) => u.id),
    tasks: (look, go) => {
      const { state, side, place, force, who } = look;
      const spot = thinnest(look);
      const rest = riders(force).filter((u) => !who?.includes(u.id));
      const bait = !go && mannerOf(state, otherSide(side)).confidence ? rest.filter((u) => !leads(state, u)).sort((a, b) => sum([a]) - sum([b]) || (a.id < b.id ? -1 : 1)).slice(0, Math.min(MIDDLE.bait, rest.length - 1)) : [];
      return [
        ...(go || !look.in || !spot ? [] : force.filter((u) => who?.includes(u.id)).map((u): [Unit, Task] => [u, { place: spot.at.id, as: 'strike' }])),
        ...rest.map((u): [Unit, Task] => [u, { place: place.id, as: bait.includes(u) ? 'bait' : 'flank' }]),
      ];
    },
  },
  {
    // The reserve strikes: the best units wait until a part of the enemy's line is worn, and then go in there together
    id: 'reserve',
    name: 'reserve strike',
    plan: 'take',
    // a general with a way of his own to keep a reserve does it that way, and whoever needs every man at the front keeps none
    fits: ({ state, side, force, foes, has, who }) => (mannerOf(state, side).reserve ? 0 : has === 'reserve' ? (force.some((u) => who?.includes(u.id)) ? 0.4 : 0) : force.length >= RESERVE.army && sum(force) * (1 - 1 / RESERVE.share) >= sum(foes) ? 0.4 : 0),
    begins: (look) => stretches(look).some((s) => isWorn(look, s)),
    counts: (look) => stretches(look).length > 0,
    // the strongest of those who are not in the fight yet
    picks: ({ force, foes }) =>
      force
        .filter((u) => !foes.some((e) => manhattan(e, u) <= 2))
        .sort((a, b) => sum([b]) - sum([a]) || (a.id < b.id ? -1 : 1))
        .slice(0, Math.floor(force.length / RESERVE.share))
        .map((u) => u.id),
    tasks: (look, go) => {
      const all = stretches(look);
      const worn = all.filter((s) => isWorn(look, s));
      const [spot] = (worn.length ? worn : all).sort((a, b) => a.strong - b.strong || manhattan(a.at, look.place) - manhattan(b.at, look.place));
      if (go && !spot) return []; // nobody left there: on to the place, with the others
      return look.force.filter((u) => look.who?.includes(u.id)).map((u) => [u, go ? { place: spot.at.id, as: 'strike' } : { place: look.place.id, as: 'reserve' }]);
    },
  },
  {
    // The counterstroke: the army keeps its ground until the attack on it has spent itself, and then attacks
    id: 'counter',
    name: 'counterstroke',
    plan: 'keep',
    fits: ({ state, side, force, foes, has }) => {
      if (!foes.length || state.scenario.walls) return 0;
      const ours = sum(state.units.filter((u) => u.side === side && inLine(u)));
      if (has === 'counter' && force.length && state.designs?.[side]?.strategy?.go) return ours >= sum(foes) ? 0.5 : 0;
      return force.length >= COUNTER.force ? 0.5 : 0;
    },
    begins: ({ state, side, foes, care }) => {
      const them = otherSide(side);
      const ours = sum(state.units.filter((u) => u.side === side && inLine(u)));
      return shareLeft(state, them) <= 1 - (1 / COUNTER.lost) * care && shareLeft(state, side) > shareLeft(state, them) && ours >= sum(foes) * COUNTER.odds * care && !comingFor(state, side, them).length;
    },
    counts: () => false, // it may never come
    tasks: ({ force, foes }, go) => {
      if (!go) return [];
      const sent = new Map<Unit, number>();
      return force.flatMap((u): [Unit, Task][] => {
        const [to] = foes.filter((e) => manhattan(e, u) <= COUNTER.reach && (sent.get(e) ?? 0) < COUNTER.pack).sort((a, b) => manhattan(a, u) - manhattan(b, u) || a.hp - b.hp || (a.id < b.id ? -1 : 1));
        if (!to) return [];
        sent.set(to, (sent.get(to) ?? 0) + 1);
        return [[u, { place: to.id, as: 'strike' }]];
      });
    },
  },
];

/** How many turns more than he waits for his army (Manner) a general waits for the moment of the second part. Then it begins anyway: better late than never. */
export const LONGER = 1;

/** Picks what fits best, or goes on with what has begun, and gives those who do its second part their task. */
export function pickStrategy(state: GameState, side: Side, design: Design, place: Point & { id: string }, force: Unit[]): void {
  const was = state.designs?.[side];
  const before = (was?.main ?? '') === place.id ? was?.strategy : undefined;
  const look: Look = { state, side, place, force, foes: state.units.filter((e) => e.side !== side && inLine(e)), care: mannerOf(state, side).odds / USUAL.odds, in: design.go, has: before?.id, who: before?.who };
  const [best] = STRATEGIES.filter((s) => s.plan === design.plan).map((s) => ({ s, fit: s.fits(look) + (s.id === before?.id ? 0.5 : 0) }))
    .filter((x) => x.fit > (x.s.id === before?.id ? 0.5 : 0))
    .sort((a, b) => b.fit - a.fit);
  if (!best) return;
  const kept = best.s.id === before?.id ? before : undefined;
  look.who = kept ? kept.who : best.s.picks?.(look);
  if (best.s.picks && !look.who?.length) return;
  const since = kept?.since && (kept.go || best.s.counts(look)) ? kept.since : state.turn;
  const go = !!kept?.go || (best.s.counts(look) && state.turn - since >= mannerOf(state, side).patience + LONGER) || best.s.begins(look);
  design.strategy = { id: best.s.id, since, go, ...(look.who ? { who: look.who } : {}) };
  for (const [u, task] of best.s.tasks(look, go)) design.tasks[u.id] = task;
}
