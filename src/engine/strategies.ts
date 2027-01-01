// The strategies that a commander can pick from when he goes for a place, or keeps one (commander.ts). Each says for itself how well it fits the
// ground, his army and the enemy in front of it, so that any army of any era has it where it would work, and no battle has to name it.
// Without one that fits, everybody goes for the place together, or keeps to their posts.
//
// STRATEGIES.md says what each does and with which numbers: it is changed there first, and tests/strategies.test.ts compares the two.

import { actsOn, sway } from './hunch';
import { seesThrough } from './belief';
import { AROUND, caught, comingFor, inLine, mannerOf, sum, toldToGo } from './commander';
import { TERRAIN, UNIT_STATS } from './data';
import { slowsSome } from './ground';
import { worthOf } from './veterans';
import { inPersonWith } from './history';
import { FOOT, can } from './kinds';
import { GOOD_TIMING, USUAL } from './manner';
import { coverAt, dugIn, groundAt, hasFallen, holdOut, isBoat, isMortar, key, manhattan, shareLeft, terrainAt } from './rules';
import { otherSide } from './sides';
import { getsDown, wallLeft } from './works';
import type { Design, GameState, Point, Side, Task, Terrain, Unit } from './types';

/** What a commander looks at. */
export interface Look {
  state: GameState;
  side: Side;
  /** The place he goes for. Without a name for a side that keeps what it has. */
  place: Point & { id: string };
  /** His units that go for the place, or can be spared from their posts, and the enemies who fight in the line. */
  force: Unit[];
  foes: Unit[];
  /** Everybody who goes for a place, that one or another. */
  all: Unit[];
  /** How much more careful than most he is, from the odds he wants (Manner): 1 is the usual. */
  care: number;
  /** Whether the army goes in, or still gathers. */
  in: boolean;
  /** The strategy he has already: one that is under way takes fewer units to go on with. */
  has?: string;
  /** Those he has put aside for its second part. */
  who?: string[];
  /** The spot it is about, if it has to stay the same one all the time. */
  at?: Point;
  /** What he thinks the other side is up to, once he is sure enough to act on it (hunch.ts). */
  thinks?: string;
  /** He was told to do it, whether it fits here or not, and makes the best of it. No general in a battle is: it is for the tournament (scripts/tournament.ts) and the arena (Scenario, opening). */
  told?: boolean;
}

/** What the strategy itself told everyone to do last turn. Not what they did in the end: whoever is surrounded, or sent after riders, has another task by then, and his enemy is not the one it goes for. */
const gaveBy = (state: GameState, side: Side): Record<string, Task> | undefined => state.designs?.[side]?.strategy?.tasks;

interface Strategy {
  id: string;
  /** As the commander's orders say it. */
  name: string;
  /** Whether it is for going for a place, for keeping one, or for an army that has none and goes for the enemy. */
  plan: 'take' | 'keep' | 'fight';
  /** For an attack: whether it serves an army as well that has no place to take, and only goes for the enemy. Where he stands is the place then. */
  meets?: boolean;
  /** Whether those with a post join in as well (answer in commander.ts). */
  everyone?: boolean;
  /** Whether it holds nobody on foot back, so that there is time for it even when hardly any is left. */
  quick?: boolean;
  /** Whether it works only as long as the enemy does not know: a player who fights against it is told its name when its second part begins. */
  trap?: boolean;
  /**
   * Whether it is picked before anybody is sent to help or to strike (answer in commander.ts), and those who have a part in it stay out of
   * that: from the start, or only once its second part has begun.
   */
  early?: 'start' | 'moment';
  /** Whether it goes ahead of all the others, even of one that has begun. */
  first?: boolean;
  /** Whether it keeps some out of the fight itself: they are the reserve then, for a general who holds one back. */
  spares?: boolean;
  /** Whether those it sends to a spot of their own fight whoever comes at them, and do not only stand there. */
  fights?: boolean;
  /** Whether its end is no failure: it has done what it is for. */
  done?: boolean;
  /** Whether it can be done at all, for one that needs something to be there: a river, a hill, his riders. Whoever is told to do it (Look, told) is asked only this, and `fits` always asks for more. */
  able?: (look: Look) => boolean;
  /** How well it fits, from 0: not at all, to 1. */
  fits: (look: Look) => number;
  /** Whether its second part begins. Once it has, it goes on. */
  begins: (look: Look) => boolean;
  /** Whether he is waiting for it by now, so that it begins after a while at the latest. */
  counts: (look: Look) => boolean;
  /** Who does the second part, if they have to be the same ones all the time. */
  picks?: (look: Look) => string[];
  /** The spot it is about, if it has to stay the same one all the time. */
  spot?: (look: Look) => Point | undefined;
  /** The end of the enemy's line that his riders do not go around. It stays the same once the second part has begun. */
  shut?: (look: Look) => [Point, Point] | undefined;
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

/** Whether this side's general keeps some of these back himself (commander.ts, `reserve`): then he has his reserve already. */
const holdsBack = (state: GameState, side: Side, force: Unit[]): boolean => Math.floor(force.length * mannerOf(state, side).reserve) > 0;

/** Pin and flank, in numbers. */
export const FLANK = {
  /** How many riders, and how many on foot, it takes. */
  riders: 3,
  pinners: 4,
  /** One in so many of the enemy's line, by strength, has to be pinned, or to have gone past our foot, before the riders go round it. */
  pinned: 3,
  /** How near an enemy a tile is a longer way for them, and by how much: where he stands, near him, near one who is pinned, and past the end they do not go around. */
  near: 2,
  way: { on: 8, near: 3, pinned: 1, other: 20 },
  /** How many times as strong as his line the army has to be for them to go around both ends. */
  both: 1.5,
  /** How far apart they ride, and what each tile more costs. */
  apart: 2,
  straying: 1.5,
  /** What an attack is worth less to them while they still wait. */
  early: 12,
};

/** Whether an enemy on foot stands beside this unit: it cannot turn to anybody else without giving him its side. */
export const isPinned = (state: GameState, e: Unit): boolean =>
  state.units.some((u) => u.side !== e.side && inLine(u) && !can(u.type, 'rides') && !can(u.type, 'horses') && manhattan(u, e) <= 1);

/** Once the armies are in the fight, in numbers: nobody who was sent around, or sent to draw him off, stays out of it. */
export const JOINED = {
  /** How near one of ours on foot an enemy is in the fight, and one in how many of his line has to be for the battle to be on. */
  near: 2,
  part: 3,
  /** How near he is when he is coming at us, and waiting only gives him the first blow. */
  coming: 7,
  /** How near an enemy is when whoever was sent to a spot fights him. */
  upon: 3,
  /** How many of those who were sent away go for the same enemy, and how near the place an enemy is theirs as well. */
  pack: 2,
};
/** The enemies who have their hands full with our foot. */
const inTheFight = ({ state, side, foes, who }: Look): Unit[] => {
  const foot = onFoot(state.units.filter((u) => u.side === side && inLine(u) && !who?.includes(u.id)));
  return foes.filter((e) => off(e, foot) <= JOINED.near);
};
/** Whether the battle is on, in front of the place, before the plan was ready: then whoever still waits is only missing from it. */
const isJoined = (look: Look): boolean => look.foes.length > 0 && sum(inTheFight(look)) >= (sum(look.foes) / JOINED.part) * look.care;
/** Whether he comes at us himself: whoever waits then only lets him strike first. */
const isComing = ({ state, side, foes, who }: Look): boolean => {
  const foot = onFoot(state.units.filter((u) => u.side === side && inLine(u) && !who?.includes(u.id)));
  return foes.length > 0 && sum(foes.filter((e) => off(e, foot) <= JOINED.coming)) >= sum(foes) / JOINED.part;
};
/** Whoever was to stand or wait somewhere goes for the enemy who is upon him, if there is one. */
const fightBack = (foes: Unit[], tasks: [Unit, Task][]): [Unit, Task][] => {
  const idle = tasks.filter(([, t]) => t.as === 'reserve' || ((t.as === 'bait' || t.as === 'back') && t.place.includes(','))).map(([u]) => u);
  const sent = new Map(strikes(idle, foes, APART.pack, JOINED.upon));
  return tasks.map(([u, t]) => [u, sent.get(u) ?? t]);
};
/** Those who were sent away fall upon the sides and the backs of those in the fight; with none of them left, they do what they were sent for. */
const fallUpon = (look: Look, those: Unit[], or: (u: Unit) => Task): [Unit, Task][] => {
  const sent = new Map(isJoined(look) ? strikes(those, inTheFight(look), JOINED.pack) : []);
  return those.map((u) => [u, sent.get(u) ?? or(u)]);
};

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
  /** How many tiles side by side nobody stands on, for a general whose timing is good to send them through there. */
  open: 3,
  /** How many of the lightest riders ride off as bait, against a general who is sure of himself. */
  bait: 2,
};

/** Which way the enemy's line runs in front of a place: the enemies in it, and how far along it each tile is. */
function lineOf({ place, force, foes }: Look): { foes: Unit[]; along: (p: Point) => number; deep: (p: Point) => number } {
  if (!force.length) return { foes: [], along: (p) => p.y, deep: (p) => p.x };
  const at = { x: force.reduce((n, u) => n + u.x, 0) / force.length, y: force.reduce((n, u) => n + u.y, 0) / force.length };
  const sideways = Math.abs(at.x - place.x) >= Math.abs(at.y - place.y);
  const [along, deep] = sideways ? [(p: Point) => p.y, (p: Point) => p.x] : [(p: Point) => p.x, (p: Point) => p.y];
  const [from, to] = [Math.min(deep(at), deep(place)), Math.max(deep(at), deep(place))];
  return { foes: foes.filter((e) => deep(e) >= from && deep(e) <= to), along, deep };
}

/** Whether riders can get around the line in front of the place, at its near end and at its far one (from the top or the left of the map), and where it is. */
function waysRound(look: Look): { ends: [boolean, boolean]; from: number; to: number; tile: (n: number) => Point; along: (p: Point) => number } | undefined {
  const { state, force } = look;
  const { foes, along, deep } = lineOf(look);
  const [rider] = riders(force);
  if (!foes.length || !rider) return undefined;
  const at = foes.map(along);
  const depth = Math.round(foes.reduce((n, e) => n + deep(e), 0) / foes.length);
  const { width, height } = state.scenario;
  const upright = along({ x: 0, y: 1 }) === 1;
  const tile = (n: number): Point => (upright ? { x: depth, y: n } : { x: n, y: depth });
  const [from, to] = [Math.min(...at), Math.max(...at)];
  const ends: [boolean, boolean] = [false, false];
  for (let n = 0; n < (upright ? height : width); n++) {
    if (!isFinite(groundAt(state, tile(n).x, tile(n).y).cost[rider.type])) continue;
    if (n < from - FLANK.near) ends[0] = true;
    if (n > to + FLANK.near) ends[1] = true;
  }
  return { ends, from, to, tile, along };
}
/** Whether it reaches so far that there is no way around either end of it. */
function noWayRound(look: Look): boolean {
  const ways = waysRound(look);
  return !!ways && !ways.ends[0] && !ways.ends[1];
}
/** The half of the line, and what lies past it, that the riders keep away from: all of them go around the end that is nearest to them together, unless the army is strong enough for both. */
function otherEnd(look: Look): [Point, Point] | undefined {
  const { state, side, place, foes, care } = look;
  const ours = state.units.filter((u) => u.side === side && inLine(u));
  const ways = waysRound(look);
  if (!ways || !ways.ends[0] || !ways.ends[1] || sum(ours) >= sum(foes) * FLANK.both * care) return undefined;
  const { from, to, tile, along } = ways;
  const far = (n: number) => riders(ours).reduce((all, u) => all + Math.abs(along(u) - n), 0);
  const middle = Math.round((from + to) / 2);
  const { width, height } = state.scenario;
  const last = (tile(0).x === tile(1).x ? height : width) - 1;
  // (all the way back to the edge of the map: riders cross a narrower strip in one move, and then have it behind them)
  const upright = tile(0).x === tile(1).x;
  const back = upright ? (place.x < tile(0).x ? 0 : width - 1) : place.y < tile(0).y ? 0 : height - 1;
  const deep = (n: number): Point => (upright ? { x: back, y: n } : { x: n, y: back });
  return far(from) <= far(to) ? [tile(middle + 1), deep(last)] : [tile(0), deep(middle - 1)];
}

/** Where the line in front of the place is thinnest: the enemy there, and how strong and how worn he and those around him are. The spot they went for already stays the one while he stands. */
function thinnest(look: Look): { at: Unit; strong: number; hp: number } | undefined {
  const { state, side, force, who } = look;
  const { foes } = lineOf(look);
  const wedge = force.filter((u) => who?.includes(u.id));
  const those = wedge.length ? wedge : force;
  const [far, before] = [(e: Unit) => those.reduce((n, u) => n + manhattan(u, e), 0) / those.length, gaveBy(state, side)];
  const spots = foes.map((at) => {
    const near = foes.filter((e) => manhattan(e, at) <= MIDDLE.stretch);
    return { at, strong: sum(near), hp: near.reduce((n, e) => n + e.hp, 0) / near.length };
  });
  return spots.find((s) => wedge.some((u) => before?.[u.id]?.as === 'strike' && before[u.id].place === s.at.id)) ?? spots.sort((a, b) => a.strong - b.strong || far(a.at) - far(b.at) || (a.at.id < b.at.id ? -1 : 1))[0];
}

/** Whether there is an open stretch in the line in front of the place, between two of those who hold it. */
function isOpen(look: Look): boolean {
  const { foes, along } = lineOf(look);
  const at = foes.map(along).sort((a, b) => a - b);
  return at.some((n, i) => i > 0 && n - at[i - 1] > MIDDLE.open);
}

/** The oblique order, in numbers. */
export const OBLIQUE = {
  /** How many units it takes, and how many times as strong as his whole line the army is at most: a stronger one goes in everywhere. */
  army: 6,
  most: 1.2,
  /** How long his line has to be at the least, in tiles. */
  long: 4,
  /** How far from its last unit the end of a line reaches, how many times as strong as that the wing has to be, and the health that is left there on average when the others come in. */
  end: 2,
  odds: 1.5,
  worn: 60,
};

/** The end of his line that a wing goes for: how strong and how worn it is. */
const endAt = (foes: Unit[], at: Unit): { at: Unit; strong: number; hp: number } => {
  const those = foes.filter((e) => manhattan(e, at) <= OBLIQUE.end);
  return { at, strong: sum(those), hp: those.reduce((n, e) => n + e.hp, 0) / those.length };
};
/** The wing that goes in, and the end of his line it goes for: where the near half of the army is the stronger against what stands there. */
function wingOf(look: Look): { wing: Unit[]; end: ReturnType<typeof endAt> } | undefined {
  const { force } = look;
  const { foes, along } = lineOf(look);
  const row = [...foes].sort((a, b) => along(a) - along(b) || (a.id < b.id ? -1 : 1));
  if (!row.length || along(row[row.length - 1]) - along(row[0]) + 1 < OBLIQUE.long) return undefined;
  const [best] = [row[0], row[row.length - 1]]
    .map((at) => {
      const end = endAt(foes, at);
      const wing = [...force].sort((a, b) => manhattan(a, at) - manhattan(b, at) || (a.id < b.id ? -1 : 1)).slice(0, Math.ceil(force.length / 2));
      return { wing, end, odds: sum(wing) / end.strong };
    })
    .sort((a, b) => b.odds - a.odds);
  return best.odds >= OBLIQUE.odds * look.care ? best : undefined;
}
/** The one the wing goes for now: the same as before while he stands, or else whichever end of his line is nearest to it. */
function endFor(look: Look): ReturnType<typeof endAt> | undefined {
  const { state, side, force, who } = look;
  const wing = force.filter((u) => who?.includes(u.id));
  const { foes, along } = lineOf(look);
  if (!foes.length || !wing.length) return undefined;
  const was = gaveBy(state, side);
  const same = foes.find((e) => wing.some((u) => was?.[u.id]?.as === 'strike' && was[u.id].place === e.id));
  const row = [...foes].sort((a, b) => along(a) - along(b) || (a.id < b.id ? -1 : 1));
  const far = (e: Unit) => wing.reduce((n, u) => n + manhattan(u, e), 0);
  return endAt(foes, same ?? [row[0], row[row.length - 1]].sort((a, b) => far(a) - far(b))[0]);
}

/** Beating them one at a time, in numbers. */
export const APART = {
  /** How many units it takes, how many make a group of the enemy's, and how far apart the two are. */
  army: 6,
  group: 2,
  gap: 5,
  /** How much farther than the place the nearer group is at most, how many times as strong as it the main body has to be, and how many go for one enemy. */
  detour: 3,
  odds: 1.5,
  pack: 3,
  /** One unit in so many keeps the other group off. */
  screen: 4,
};

/** The enemy's groups that count, the one nearest to these units first. */
function groupsOf(foes: Unit[], to: Unit[]): Unit[][] {
  const groups: Unit[][] = [];
  for (const e of foes) {
    const near = groups.filter((g) => g.some((f) => manhattan(f, e) < APART.gap));
    for (const g of near) groups.splice(groups.indexOf(g), 1);
    groups.push([e, ...near.flat()]);
  }
  return groups.filter((g) => g.length >= APART.group).sort((a, b) => between(to, a) - between(to, b));
}
/** The two parts of him to beat one after the other. Whoever was told to do it to an enemy who stands together takes the nearer half of him first. */
function halvesOf({ foes, told }: Look, to: Unit[]): Unit[][] {
  const groups = groupsOf(foes, to);
  if (!told || groups.length > 1 || foes.length < APART.group * 2 || !to.length) return groups;
  const row = [...foes].sort((a, b) => off(a, to) - off(b, to) || (a.id < b.id ? -1 : 1));
  const half = Math.ceil(row.length / 2);
  return [row.slice(0, half), row.slice(half)];
}
const between = (these: Unit[], those: Unit[]): number => these.reduce((n, u) => n + Math.min(...those.map((e) => manhattan(u, e))), 0) / these.length;
/** Who keeps the farther group off, and who goes for the nearer one. */
function bodyOf(force: Unit[], far: Unit[]): Unit[] {
  const off = (u: Unit) => Math.min(...far.map((e) => manhattan(u, e)));
  return [...force].sort((a, b) => off(a) - off(b) || (a.id < b.id ? -1 : 1)).slice(Math.floor(force.length / APART.screen));
}

/** Stopping in time, in numbers. */
export const STOP = {
  /** One in so many of its own army has to be lost, and how strong its line is at most beside the enemy's. */
  lost: 3,
  odds: 0.8,
};

/** What a side has taken in this battle. */
const taken = (state: GameState, side: Side) => state.objectives.filter((o) => o.owner === side && o.capturedBy === side);

/** Anchoring the line, in numbers. */
export const ANCHOR = {
  /** How many on foot in the line, and how many units of riders to spare, it takes. */
  foot: 4,
  riders: 2,
  /** How near the end of a line has to be to what nobody rides through. */
  near: 2,
};

/** Who stands at the open end of our line, when the other one rests on what nobody rides through. */
function openEnd({ state, side, foes, told }: Look): Unit | undefined {
  const foot = onFoot(state.units.filter((u) => u.side === side && inLine(u)));
  const [rider] = riders(state.units.filter((u) => u.side === side && inLine(u)));
  if (foot.length < ANCHOR.foot || !rider || !foes.length) return undefined;
  const middle = (list: Unit[], of: 'x' | 'y') => list.reduce((n, u) => n + u[of], 0) / list.length;
  const along = Math.abs(middle(foot, 'x') - middle(foes, 'x')) >= Math.abs(middle(foot, 'y') - middle(foes, 'y')) ? 'y' : 'x';
  const row = [...foot].sort((a, b) => a[along] - b[along] || (a.id < b.id ? -1 : 1));
  const { width, height } = state.scenario;
  const shut = (u: Unit, way: 1 | -1): boolean => {
    for (let n = 1; n <= ANCHOR.near; n++) {
      const at = { x: u.x, y: u.y, [along]: u[along] + n * way };
      if (at.x < 0 || at.y < 0 || at.x >= width || at.y >= height || !isFinite(groundAt(state, at.x, at.y).cost[rider.type])) return true;
    }
    return false;
  };
  const [first, last] = [row[0], row[row.length - 1]];
  const [a, b] = [shut(first, -1), shut(last, 1)];
  // (told to do it on open ground, he takes the end his enemy's strongest is nearest to for the open one)
  if (a === b) return told ? nearestOf([first, last], strongest(foes)[0]) : undefined;
  return a ? last : first;
}

/** The reserve strike, in numbers. */
export const RESERVE = {
  /** How many units it takes, and one in how many of them waits. */
  army: 8,
  share: 4,
  /** An enemy and those beside him are worn when they have this much health left on average. */
  worn: 60,
  /** How strong the army is at least beside the enemy's line for the reserve to go in without a worn spot. */
  odds: 1,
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

/** The places this side has to keep. */
const kept = (state: GameState, side: Side) => state.objectives.filter((o) => o.owner === side && o.capturedBy !== side && !hasFallen(state, o));
const oursInLine = (state: GameState, side: Side) => state.units.filter((u) => u.side === side && inLine(u));
/** Where a unit's battle has posted it. */
const postOf = (u: Unit): Point => (u.order.kind === 'defend' ? { x: u.order.x, y: u.order.y } : u.home);
const nearestOf = <T extends Point>(list: T[], to: Point): T | undefined => list.reduce<T | undefined>((best, p) => (best && manhattan(best, to) <= manhattan(p, to) ? best : p), undefined);
const off = (u: Point, foes: Point[]): number => foes.reduce((n, e) => Math.min(n, manhattan(e, u)), Infinity);

/** Everybody strikes the nearest of these, no more than so many at the same one. */
function strikes(force: Unit[], at: Unit[], pack: number, reach = Infinity, may: (u: Unit, e: Unit) => boolean = () => true): [Unit, Task][] {
  const sent = new Map<Unit, number>();
  return force.flatMap((u): [Unit, Task][] => {
    const [to] = at.filter((e) => manhattan(e, u) <= reach && may(u, e) && (sent.get(e) ?? 0) < pack).sort((a, b) => manhattan(a, u) - manhattan(b, u) || a.hp - b.hp || (a.id < b.id ? -1 : 1));
    if (!to) return [];
    sent.set(to, (sent.get(to) ?? 0) + 1);
    return [[u, { place: to.id, as: 'strike' }]];
  });
}

/** The best free tile for a unit within so many tiles of `from`, by the lowest score, that nobody else has been given; its own counts as free. */
function spotFor(state: GameState, u: Unit, from: Point, reach: number, given: Set<string>, score: (p: Point) => number): Point {
  let [best, least]: [Point, number] = [{ x: u.x, y: u.y }, Infinity];
  const { width, height } = state.scenario;
  for (let y = Math.max(0, from.y - reach); y <= Math.min(height - 1, from.y + reach); y++)
    for (let x = Math.max(0, from.x - reach); x <= Math.min(width - 1, from.x + reach); x++) {
      const p = { x, y };
      if (manhattan(p, from) > reach || given.has(`${x},${y}`) || !isFinite(groundAt(state, x, y).cost[u.type]) || state.units.some((v) => v !== u && v.x === x && v.y === y)) continue;
      const n = score(p) + manhattan(p, u) / 100;
      if (n < least) [best, least] = [p, n];
    }
  given.add(`${best.x},${best.y}`);
  return best;
}
/** Whether a unit is at least as quick as this one, so that it can get away from him again. */
const keepsUp = (u: Unit, e: Unit): boolean => UNIT_STATS[u.type].move >= UNIT_STATS[e.type].move;
const back = (p: Point): Task => ({ place: `${p.x},${p.y}`, as: 'back' });

/** The turning movement, in numbers. */
export const TURNING = {
  /** How many units it takes, one in how many of them marches, and how far the second place is from the first at the least. */
  army: 8,
  share: 3,
  away: 6,
  /** How many times as strong those who march are as whoever is within `around` tiles of the second place, and the rest beside his whole line. */
  odds: 1.5,
  rest: 0.6,
  around: 3,
  /** How near an enemy they have been met. */
  met: 2,
};

/** The spots level with a place, `away` tiles from it on either side, that somebody could stand on. */
function besides(state: GameState, place: Point): (Point & { id: string })[] {
  const { width, height } = state.scenario;
  return [[0, -1], [0, 1], [-1, 0], [1, 0]]
    .map(([dx, dy]) => ({ x: place.x + dx * TURNING.away, y: place.y + dy * TURNING.away }))
    .filter((p) => p.x >= 0 && p.y >= 0 && p.x < width && p.y < height && isFinite(groundAt(state, p.x, p.y).cost[FOOT]))
    .map((p) => ({ ...p, id: `${p.x},${p.y}` }));
}

/** Who marches to a second place, and which. Those who march already stay the ones. */
function marchOf({ state, side, place, all: force, foes, care, who, told }: Look): { place: Point & { id: string }; those: Unit[] } | undefined {
  const others: (Point & { id: string })[] = state.objectives.filter((o) => o.capturedBy === side && o.owner !== side && !hasFallen(state, o) && o.id !== place.id && manhattan(o, place) >= TURNING.away);
  // told to do it where there is no second place, he marches to one end of the field beside the first
  if (told && !others.length) others.push(...besides(state, place));
  if (who) {
    const those = state.units.filter((u) => who.includes(u.id));
    // where they were sent already, or for those just picked, the place that is nearest to them
    const far = (o: Point) => those.reduce((n, u) => n + manhattan(u, o), 0);
    const to = others.find((o) => those.some((u) => gaveBy(state, side)?.[u.id]?.place === o.id)) ?? [...others].sort((a, b) => far(a) - far(b))[0];
    return to && those.length ? { place: to, those } : undefined;
  }
  for (const o of others) {
    const turns = (u: Unit) => manhattan(u, o) / UNIT_STATS[u.type].move;
    const those = force.filter((u) => !leads(state, u)).sort((a, b) => turns(a) - turns(b) || (a.id < b.id ? -1 : 1)).slice(0, Math.floor(force.length / TURNING.share));
    if (told || sum(those) >= sum(foes.filter((e) => manhattan(e, o) <= TURNING.around)) * TURNING.odds * care && sum(force) - sum(those) >= sum(foes) * TURNING.rest * care) return { place: o, those };
  }
  return undefined;
}
/** Whether those who march have come to the second place, or been met on the way. */
const arrived = (march: { place: Point; those: Unit[] }, foes: Unit[]): boolean => march.those.some((u) => manhattan(u, march.place) <= TURNING.around || off(u, foes) <= TURNING.met);

/** The assault on fortifications, in numbers. */
export const ASSAULT = {
  /** How many units it takes, how many go in first, and how many behind them. */
  army: 8,
  wave: 3,
  second: 3,
  /** How many enemies in works there are at the least, and within how many tiles of the place. */
  works: 2,
  around: 3,
  /** The health that is left at the weakest spot on average when they go in. */
  worn: 70,
};

/** The spot in the works to go in at: the one they went for already while somebody stands there, or else the weakest. */
function breachOf({ state, side, place, foes, who, told }: Look): { at: Unit; hp: number } | undefined {
  const was = gaveBy(state, side);
  const spots = foes
    // (told to do it where nobody is in works, he goes in where they stand in the open)
    .filter((e) => (told || dugIn(state, e)) && manhattan(e, place) <= ASSAULT.around)
    .map((at) => {
      const those = foes.filter((e) => manhattan(e, at) <= 1);
      return { at, strong: sum(those), hp: those.reduce((n, e) => n + e.hp, 0) / those.length };
    });
  return spots.find((s) => who?.some((id) => was?.[id]?.as === 'strike' && was[id].place === s.at.id)) ?? spots.sort((a, b) => a.hp - b.hp || a.strong - b.strong || (a.at.id < b.at.id ? -1 : 1))[0];
}

/** The double envelopment, in numbers. */
export const ENVELOP = {
  /** How many on foot and how many riders it takes, how strong its line is beside the enemy's at the least, and how much longer. */
  foot: 4,
  riders: 2,
  odds: 0.8,
  longer: 2,
  /** How near he has come. */
  reach: 6,
  /** One in so many of those on foot gives ground, how near an enemy, and how far. */
  middle: 3,
  pushed: 2,
  gives: 2,
  /** One in so many of his line has to be in, by strength, how near to where our middle stood that is, and how many go for one enemy. */
  part: 4,
  into: 2,
  pack: 3,
  /** How far past where our middle stood he is still in the ring, and how near one behind him belongs to those the riders fall on from behind. */
  ring: 8,
  tail: 3,
  /** How near those of his riders are whom ours go for first. */
  clear: 9,
};

/** Our line on foot, from one end to the other, and which way it runs against the enemy. */
function ranks({ force, foes }: Look): { row: Unit[]; along: (p: Point) => number; away: Point } {
  const middle = (list: Point[], of: 'x' | 'y') => list.reduce((n, u) => n + u[of], 0) / list.length;
  const foot = onFoot(force);
  const [dx, dy] = (['x', 'y'] as const).map((of) => middle(foot.map(postOf), of) - middle(foes, of));
  const upright = Math.abs(dx) >= Math.abs(dy);
  const along = (p: Point) => (upright ? p.y : p.x);
  return { row: foot.sort((a, b) => along(postOf(a)) - along(postOf(b)) || (a.id < b.id ? -1 : 1)), along, away: upright ? { x: Math.sign(dx), y: 0 } : { x: 0, y: Math.sign(dy) } };
}
/** Whether this unit is of a middle that is to bend. */
export const bends = (state: GameState, u: Unit): boolean => {
  const design = state.designs?.[u.side];
  return design?.turn === state.turn && design.strategy?.id === 'envelop' && !!design.strategy.who?.includes(u.id);
};
/** Those of his who have come in where our middle stood. */
const comeIn = ({ state, foes, who }: Look): Unit[] => {
  const stood = state.units.filter((u) => who?.includes(u.id)).map(postOf);
  return foes.filter((e) => off(e, stood) <= ENVELOP.into);
};
/** Those of his who are in the ring once it closes: whoever has come in, and whoever has gone on past where our middle stood, as he is meant to. */
const inRing = (look: Look): Unit[] => {
  const { state, foes, who, force } = look;
  const stood = state.units.filter((u) => who?.includes(u.id)).map(postOf);
  if (!stood.length || !onFoot(force).length) return comeIn(look);
  const { away } = ranks(look);
  const deep = (p: Point) => p.x * away.x + p.y * away.y;
  const line = Math.min(...stood.map(deep));
  return foes.filter((e) => off(e, stood) <= ENVELOP.into || (deep(e) >= line && off(e, stood) <= ENVELOP.ring));
};

/** The feigned retreat, in numbers. */
export const FEINT = {
  /** How many units it takes, how many riders of them ride out, and how far off an enemy is at most. */
  force: 5,
  riders: 2,
  reach: 12,
  /** How near him they show themselves, how near our others he has to come, and how many go for one enemy. */
  shows: 4,
  near: 3,
  pack: 3,
  /** How sure of himself (`confidence`) the enemy's general has to be to be drawn out at all. */
  sure: 0.8,
};
/** How sure of himself the enemy's general is, or 0 for one who is not sure enough to be drawn out. */
const drawnOut = (state: GameState, side: Side): number => {
  const { confidence } = mannerOf(state, otherSide(side));
  return confidence >= FEINT.sure ? confidence : 0;
};
/** The lightest riders, who ride out. */
const lightest = ({ state, force }: Look): Unit[] => strongest(riders(force).filter((u) => !leads(state, u))).reverse().slice(0, FEINT.riders);
/** Those of his who have come up to our others. */
const followed = ({ force, foes, who }: Look): Unit[] => foes.filter((e) => off(e, force.filter((u) => !who?.includes(u.id))) <= FEINT.near);

/** Striking an army halfway over a river, in numbers. */
export const RIVER = {
  /** How many units that can be spared it takes, how many times as strong as those who are over, and one in how many of his line is over at most. */
  force: 3,
  odds: 1.2,
  over: 2,
  pack: 3,
  /** Once it has begun: how many times as strong as those who are over they still have to be, and with how many crossings in his hands a whole army that is over is safe. How near a crossing he is to hold it. */
  still: 1,
  crossings: 2,
  holds: 1,
};
const CROSSINGS: Terrain[] = ['ford', 'bridge'];
/** The enemies who are over the river or on a crossing, and those still on the other bank. Null where no water lies between. */
function banks({ state, side, foes }: Look): { over: Unit[]; beyond: Unit[] } | null {
  const from = kept(state, side)[0];
  const bank = from && foes.length ? bankOf(state, from, foes[0]) : null;
  if (!bank) return null;
  const over = foes.filter((e) => bank.has(key(e.x, e.y)) || CROSSINGS.includes(terrainAt(state, e.x, e.y)));
  return { over, beyond: foes.filter((e) => !over.includes(e)) };
}
/** All the ground on this tile's side of the river, for a unit like that one. Nothing without a crossing. */
function bankOf(state: GameState, from: Point, who: Unit): Set<string> | null {
  const { width, height } = state.scenario;
  const shut = (x: number, y: number) => CROSSINGS.includes(terrainAt(state, x, y)) || !isFinite(groundAt(state, x, y).cost[who.type]);
  const bank = new Set([key(from.x, from.y)]);
  let crossing = false;
  for (const todo: Point[] = [from]; todo.length; ) {
    const p = todo.pop()!;
    for (const [x, y] of [[p.x + 1, p.y], [p.x - 1, p.y], [p.x, p.y + 1], [p.x, p.y - 1]]) {
      if (x < 0 || y < 0 || x >= width || y >= height || bank.has(key(x, y))) continue;
      if (shut(x, y)) crossing ||= CROSSINGS.includes(terrainAt(state, x, y));
      else {
        bank.add(key(x, y));
        todo.push({ x, y });
      }
    }
  }
  return crossing ? bank : null;
}

/** Every crossing of the map, as its tiles. Tiles side by side are the same one. */
function crossingsOf(state: GameState): Point[][] {
  const { width, height } = state.scenario;
  const seen = new Set<string>();
  const all: Point[][] = [];
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      if (seen.has(key(x, y)) || !CROSSINGS.includes(terrainAt(state, x, y))) continue;
      const tiles: Point[] = [{ x, y }];
      seen.add(key(x, y));
      for (const p of tiles)
        for (const [a, b] of [[p.x + 1, p.y], [p.x - 1, p.y], [p.x, p.y + 1], [p.x, p.y - 1]]) {
          if (a < 0 || b < 0 || a >= width || b >= height || seen.has(key(a, b)) || !CROSSINGS.includes(terrainAt(state, a, b))) continue;
          seen.add(key(a, b));
          tiles.push({ x: a, y: b });
        }
      all.push(tiles);
    }
  return all;
}
/** How many crossings the enemy holds: he is on one or beside it, and nobody of ours is on it. */
const crossingsHeld = ({ state, side, foes }: Look): number =>
  crossingsOf(state).filter((tiles) => tiles.some((p) => off(p, foes) <= RIVER.holds) && !oursInLine(state, side).some((u) => tiles.some((p) => p.x === u.x && p.y === u.y))).length;

/** Selling ground for time, in numbers. */
export const DELAY = {
  /** How strong its line is at most beside the enemy's, how many units that can be spared it takes, and how far in front of their place they stand. */
  odds: 0.8,
  force: 3,
  front: 4,
  /** How near an enemy they fall back, how far, and how near the place they stand for good. */
  near: 5,
  gives: 3,
  stand: 3,
};
/** The place this unit falls back to. */
const behind = (state: GameState, side: Side, u: Unit) => nearestOf(kept(state, side), u);
const winsOnTime = (state: GameState, side: Side): boolean => holdOut(state)?.winner === side && !state.scenario.contest;

/** Keeping out of reach, in numbers. */
export const BEING = {
  /** How strong its line is at most beside the enemy's, and how many units that can be spared it takes. */
  odds: 0.6,
  force: 3,
  /** How near an enemy they go off, and how far. */
  near: 5,
  gives: 3,
  /** How many stars of cover a refuge has at the least, and how far off it is at most. */
  cover: 2,
  refuge: 10,
  /** How far an enemy is from his own when he is alone, and how near, how many and how much stronger those are who raid him. */
  alone: 3,
  reach: 6,
  raiders: 3,
  raid: 1.5,
};
/** Where an army that keeps out of reach can go: the best cover that is nearer to it than to the enemy. */
function refugeOf({ state, force, foes }: Look): Point | undefined {
  let best: { p: Point; score: number } | undefined;
  const { width, height } = state.scenario;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const p = { x, y };
      const [cover, far, his] = [coverAt(state, x, y), off(p, force), off(p, foes)];
      if (cover < BEING.cover || far > BEING.refuge || his <= BEING.near || far >= his || !force.some((u) => isFinite(groundAt(state, x, y).cost[u.type]))) continue;
      const score = cover * 100 - far;
      if (!best || score > best.score) best = { p, score };
    }
  return best?.p;
}
/** Who raids an enemy that is on his own, and whom. */
function raidOf({ state, force, foes }: Look): { at: Unit; those: Unit[] } | undefined {
  for (const at of [...foes].sort((a, b) => off(a, force) - off(b, force) || a.hp - b.hp || (a.id < b.id ? -1 : 1))) {
    if (foes.some((e) => e !== at && manhattan(e, at) <= BEING.alone)) continue;
    const those = force
      .filter((u) => !leads(state, u) && manhattan(u, at) <= BEING.reach)
      .sort((a, b) => UNIT_STATS[b.type].move - UNIT_STATS[a.type].move || manhattan(a, at) - manhattan(b, at) || (a.id < b.id ? -1 : 1))
      .slice(0, BEING.raiders);
    if (sum(those) >= sum([at]) * BEING.raid) return { at, those };
  }
  return undefined;
}

/** The converging advance, in numbers. */
export const CONVERGE = {
  /** How many units it takes, one in how many of them goes round, and how strong the others are at least beside his whole line. */
  army: 6,
  share: 3,
  rest: 0.6,
  /** How far from the place the column gathers, how far from any enemy, and in how many turns it can be there. */
  out: 4,
  clear: 3,
  turns: 3,
  /** How near that spot they have arrived, and how near an enemy they have been met. */
  there: 2,
  met: 2,
};
/** Where a column could gather beside or behind the place, and who would go: those nearest to it. */
function columnOf({ state, place, force, foes, told }: Look): { to: Point; those: Unit[] } | undefined {
  const at = { x: force.reduce((n, u) => n + u.x, 0) / force.length, y: force.reduce((n, u) => n + u.y, 0) / force.length };
  const { width, height } = state.scenario;
  let best: { to: Point; those: Unit[]; turns: number } | undefined;
  for (let y = Math.max(0, place.y - CONVERGE.out); y <= Math.min(height - 1, place.y + CONVERGE.out); y++)
    for (let x = Math.max(0, place.x - CONVERGE.out); x <= Math.min(width - 1, place.x + CONVERGE.out); x++) {
      const to = { x, y };
      // not on our side of it: at a right angle to the way we come, or beyond
      if (manhattan(to, place) !== CONVERGE.out || (x - place.x) * (at.x - place.x) + (y - place.y) * (at.y - place.y) > 0 || off(to, foes) < CONVERGE.clear) continue;
      const turns = (u: Unit) => (isFinite(groundAt(state, x, y).cost[u.type]) ? manhattan(u, to) / UNIT_STATS[u.type].move : Infinity);
      const those = force.filter((u) => !leads(state, u)).sort((a, b) => turns(a) - turns(b) || (a.id < b.id ? -1 : 1)).slice(0, Math.floor(force.length / CONVERGE.share));
      const last = Math.max(...those.map(turns));
      if (!those.length || !isFinite(last) || (best && best.turns <= last) || (!told && (last > CONVERGE.turns || sum(force) - sum(those) < sum(foes) * CONVERGE.rest))) continue;
      best = { to, those, turns: last };
    }
  return best;
}

/** Reconnaissance in force, in numbers. */
export const RECON = {
  /** How many units it takes, how strong his line is at least beside them, and how many go. */
  army: 8,
  odds: 0.8,
  scouts: 2,
  /** How near an enemy they go, and how near one is found out. */
  shows: 2,
  finds: 3,
};

/** Drawing the defenders off, in numbers. */
export const DRAW = {
  /** How many units it takes, how many of them are the decoys, and one in how many waits to go in. */
  army: 6,
  decoys: 2,
  share: 2,
  /** How near the place an enemy is guarding it, how many do at the least, and how many times as strong as those who are left the ones who wait have to be. */
  guards: 3,
  least: 2,
  odds: 1.5,
  /** How near an enemy the decoys show themselves, how near one has come after them, and how many times as strong as his whole line an army just goes in. */
  shows: 3,
  chased: 2,
  most: 1.8,
};
/** Who is there to keep the enemy from the place. */
const guardsOf = ({ place, foes }: Look): Unit[] => foes.filter((e) => manhattan(e, place) <= DRAW.guards);
/** Who waits to go in: those who are nearest to the place, but for the decoys. */
const waiting = ({ state, place, force, who }: Look): Unit[] =>
  force
    .filter((u) => !who?.includes(u.id) && (UNIT_STATS[u.type].canCapture || getsDown(state, u)))
    .sort((a, b) => manhattan(a, place) - manhattan(b, place) || (a.id < b.id ? -1 : 1))
    .slice(0, Math.ceil(force.length / DRAW.share));
/** The quickest, and of those the weakest: they show themselves and run. */
const decoysOf = ({ state, force }: Look): Unit[] =>
  force
    .filter((u) => !leads(state, u))
    .sort((a, b) => UNIT_STATS[b.type].move - UNIT_STATS[a.type].move || sum([a]) - sum([b]) || (a.id < b.id ? -1 : 1))
    .slice(0, DRAW.decoys);

/** The mobile defense, in numbers. */
export const MOBILE = {
  /** How many units that can be spared it takes, one in how many of them are the strikers, and how strong the line is at most and at least beside the enemy's. */
  force: 6,
  share: 2,
  most: 1,
  least: 0.6,
  /** How far in front of their place they stand on average, how much cover open ground has at most, and how far off every enemy still is. */
  front: 3,
  open: 1,
  clear: 3,
  /** How far behind their posts the strikers wait, how near an enemy those in front give ground, and how far. */
  behind: 3,
  pushed: 2,
  gives: 2,
  /** How near the posts in front an enemy has come forward, one in so many of his line has to have, how far around an enemy those are who are struck with him, how many times as strong as those the strikers have to be, and how many go for one enemy. */
  into: 3,
  part: 4,
  around: 1,
  odds: 1.2,
  pack: 3,
};
/** The enemies who have come forward to where those in front were posted. */
const forward = ({ force, foes, who }: Look): Unit[] => {
  const posts = force.filter((u) => !who?.includes(u.id)).map(postOf);
  return foes.filter((e) => off(e, posts) <= MOBILE.into);
};
/** The part of them that is struck: where he is weakest, an enemy who has come forward and those around him. */
const exposed = (look: Look): Unit[] => {
  const strikers = look.force.filter((u) => look.who?.includes(u.id));
  const [best] = forward(look)
    .map((at) => ({ at, those: look.foes.filter((e) => manhattan(e, at) <= MOBILE.around) }))
    .sort((a, b) => sum(a.those) - sum(b.those) || off(a.at, strikers) - off(b.at, strikers) || (a.at.id < b.at.id ? -1 : 1));
  return best?.those ?? [];
};
const pace = (list: Unit[]): number => list.reduce((n, u) => n + UNIT_STATS[u.type].move, 0) / list.length;

/** Holding the narrows, in numbers. */
export const NARROWS = {
  /** How wide the gap is at most, how far from the places he keeps it is at the least, and how many times as strong as he is the enemy has to be. */
  width: 3,
  away: 2,
  odds: 1.5,
  /** How many units it takes for each tile of the gap. */
  ranks: 2,
};
/**
 * The few tiles that every way from the enemy to the places this side keeps goes through, the nearest to the places if there are more of them, and
 * the ground behind them. Nothing if there are too many: then there is a way around. (It is a smallest cut, found with as many ways that share no
 * tile as there are.)
 */
export function narrows({ state, side, foes }: Look): { gap: Point[]; behind: Set<string> } | undefined {
  const homes = kept(state, side);
  // (those who are still to come count too, as far as he knows of them)
  const his = [...foes, ...comingFor(state, side, otherSide(side)).map((c) => c.u)];
  if (!homes.length || !foes.length) return undefined;
  const { width, height } = state.scenario;
  const types = [...new Set(his.map((e) => e.type))];
  const open = Array.from({ length: width * height }, (_, n) => types.some((t) => isFinite(groundAt(state, n % width, Math.floor(n / width)).cost[t])));
  const at = (p: Point) => p.y * width + p.x;
  const point = (n: number): Point => ({ x: n % width, y: Math.floor(n / width) });
  // where nobody makes a stand: at the place itself, or in a ford
  const wide = open.map((_, n) => off(point(n), homes) < NARROWS.away || !!groundAt(state, point(n).x, point(n).y).trap);
  const beside = (n: number) => {
    const { x, y } = point(n);
    return [x > 0 ? n - 1 : -1, x < width - 1 ? n + 1 : -1, y > 0 ? n - width : -1, y < height - 1 ? n + width : -1].filter((m) => m >= 0 && open[m]);
  };
  const goal = new Set(his.map(at));
  const full = new Set<number>(); // the tiles that a way goes through
  const flow = new Map<string, number>(); // and its steps
  // each tile is two nodes, 2n to go in and 2n + 1 to go out
  for (let ways = 0; ; ways++) {
    const from = new Map<number, number>(homes.map((o) => [at(o) * 2 + 1, -1]));
    const todo = [...from.keys()];
    let end = -1;
    for (const v of todo) {
      const n = v >> 1;
      if (goal.has(n)) {
        end = v;
        break;
      }
      const next = v & 1 ? [...beside(n).map((m) => m * 2), ...(full.has(n) ? [n * 2] : [])] : [...(wide[n] || !full.has(n) ? [n * 2 + 1] : []), ...beside(n).filter((m) => flow.get(`${m} ${n}`)).map((m) => m * 2 + 1)];
      for (const w of next)
        if (!from.has(w)) {
          from.set(w, v);
          todo.push(w);
        }
    }
    if (end < 0) {
      if (!ways) return undefined;
      const gap = open.flatMap((_, n) => (from.has(n * 2) && !from.has(n * 2 + 1) ? [point(n)] : []));
      return { gap, behind: new Set(todo.filter((v) => v & 1).map((v) => key(point(v >> 1).x, point(v >> 1).y))) };
    }
    if (ways === NARROWS.width) return undefined;
    for (let v = end; from.get(v)! >= 0; v = from.get(v)!) {
      const w = from.get(v)!;
      const [a, b] = [w >> 1, v >> 1];
      if (a === b) {
        if (w & 1) full.delete(a);
        else full.add(a);
      } else if (w & 1) flow.set(`${a} ${b}`, (flow.get(`${a} ${b}`) ?? 0) + 1);
      else flow.set(`${b} ${a}`, flow.get(`${b} ${a}`)! - 1);
    }
  }
}

/** Waiting behind the crest, in numbers. */
export const CREST = {
  /** How many on foot it takes who have a hill in front of them, how far from their posts it is at most, and how many guns the enemy has at the least (and no fewer than we). */
  foot: 3,
  hill: 2,
  guns: 2,
  /** How near one of these hills no enemy is yet, how near one he has come up to it, and how near one those are who are struck. */
  clear: 2,
  up: 1,
  near: 2,
  pack: 3,
};
/** Who has a hill in front of him, seen from the enemy, and the tile behind it where no gun reaches him straight on. */
function crests(look: Look): { u: Unit; hill: Point; to: Point }[] {
  const { state, force, foes } = look;
  const foot = onFoot(force).filter((u) => !leads(state, u));
  if (!foot.length || !foes.length) return [];
  const { away } = ranks(look);
  const { width, height } = state.scenario;
  const given = new Set<string>();
  return foot.flatMap((u) => {
    const post = postOf(u);
    let best: { hill: Point; to: Point; far: number } | undefined;
    for (let y = Math.max(0, post.y - CREST.hill); y <= Math.min(height - 1, post.y + CREST.hill); y++)
      for (let x = Math.max(0, post.x - CREST.hill); x <= Math.min(width - 1, post.x + CREST.hill); x++) {
        const to = { x: x + away.x, y: y + away.y };
        if (manhattan({ x, y }, post) > CREST.hill || terrainAt(state, x, y) !== 'hill' || to.x < 0 || to.y < 0 || to.x >= width || to.y >= height || given.has(key(to.x, to.y))) continue;
        const ground = groundAt(state, to.x, to.y);
        if (terrainAt(state, to.x, to.y) === 'hill' || ground.trap || !isFinite(ground.cost[u.type]) || state.objectives.some((o) => o.x === x && o.y === y)) continue;
        const far = manhattan(to, post);
        if (!best || far < best.far) best = { hill: { x, y }, to, far };
      }
    if (!best) return [];
    given.add(key(best.to.x, best.to.y));
    return [{ u, hill: best.hill, to: best.to }];
  });
}
const gunsOf = (state: GameState, side: Side): number => state.units.filter((u) => u.side === side && UNIT_STATS[u.type].guns).length;

/** Forcing a crossing, in numbers. */
export const CROSS = {
  /** How many units it takes, how many of them have to be on the wrong side of the river (one in so many may be over), and one in how many threatens the other crossing. */
  army: 6,
  over: 4,
  share: 4,
  /** How far apart the two crossings are at the least, how near one an enemy guards it, and how many times as strong as those who guard it the others have to be. */
  apart: 5,
  guards: 3,
  odds: 1.5,
  /** How near the other crossing they show themselves, and how far beyond the crossing the first ones over make their stand. */
  shows: 2,
  holds: 3,
};
/** The river he has to get over: the ground beyond it, the crossings that lead there, and who is over already. */
function river({ state, side, place, force }: Look): { far: Set<string>; ways: Point[][]; over: Unit[]; near: Unit[] } | undefined {
  const who = onFoot(force)[0] ?? force[0];
  const far = who && bankOf(state, place, who);
  if (!far) return undefined;
  const beside = (bank: Set<string>) => (p: Point) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => bank.has(key(p.x + dx, p.y + dy)));
  const ours = oursInLine(state, side);
  const over = ours.filter((u) => far.has(key(u.x, u.y)));
  const near = ours.filter((u) => !over.includes(u));
  // (his own bank is where the most of them come from)
  const banked = near.filter((u) => !CROSSINGS.includes(terrainAt(state, u.x, u.y))).map((u) => bankOf(state, u, who));
  const home = banked.reduce<Set<string> | null>((best, b) => (b && (!best || near.filter((u) => b.has(key(u.x, u.y))).length > near.filter((u) => best.has(key(u.x, u.y))).length) ? b : best), null);
  return { far, ways: home ? crossingsOf(state).filter((tiles) => tiles.some(beside(far)) && tiles.some(beside(home))) : [], over, near };
}
/** Two crossings: the one to go over, and the nearest other one that is far enough from it, to threaten. */
function crossingsFor(look: Look): { here: Point[]; there: Point[] } | undefined {
  const { force, foes, at } = look;
  const ways = river(look)?.ways ?? [];
  const guarded = (tiles: Point[]) => sum(foes.filter((e) => off(e, tiles) <= CROSS.guards));
  const far = (tiles: Point[]) => force.reduce((n, u) => n + off(u, tiles), 0) / force.length;
  const other = (here: Point[]) => ways.filter((w) => w !== here && Math.min(...w.map((p) => off(p, here))) >= CROSS.apart).sort((a, b) => Math.min(...a.map((p) => off(p, here))) - Math.min(...b.map((p) => off(p, here))))[0];
  const here = at ? ways.find((w) => w.some((p) => p.x === at.x && p.y === at.y)) : ways.filter(other).sort((a, b) => guarded(a) - guarded(b) || far(a) - far(b))[0];
  const there = here && other(here);
  return there ? { here, there } : undefined;
}

/** Shifts on the wall, in numbers. */
export const SHIFTS = {
  /** How many on foot the garrison has at the least. */
  foot: 6,
  /** The health at which a unit on the wall is worn, how much more the one has that takes its place, and how many turns off that one is at most. */
  worn: 60,
  gain: 25,
  turns: 3,
  /** One in so many of those on the wall changes places in one turn, and how far behind the wall the worn ones rest. */
  share: 3,
  behind: 3,
};
const WALLS: Terrain[] = ['wall', 'breach'];
const onWall = (state: GameState, p: Point): boolean => WALLS.includes(terrainAt(state, p.x, p.y));
/** Everybody on foot in the garrison who can change places on the wall. */
const garrison = ({ state, side }: Look): Unit[] => onFoot(oursInLine(state, side)).filter((u) => !leads(state, u));

/** The center and one wing, in numbers. */
export const CENTER = {
  /** How many units it takes, how many times as strong as his whole line they are at the least, and how many times as strong as those at each of the two spots the ones who go there are. */
  army: 6,
  least: 0.7,
  odds: 1,
  /** How long his line has to be at the least, in tiles, and how near somebody else each one in it stands. */
  long: 4,
  apart: 2,
  /** One in so many attacks the end of his line, and one in so many, the strongest, the middle. */
  wing: 3,
  middle: 3,
  /** How far from an enemy those are who stand in the same stretch, and the health that is left in one of the two on average when everybody goes on to the place. */
  stretch: 1,
  worn: 60,
};
/** The two spots: the end of his line that the wing goes for, and where the middle is weakest. Those they went for already stay the ones while they stand. */
function twoSpots(look: Look): { end: Unit; middle: Unit; hp: number; strong: [number, number] } | undefined {
  const { state, side, force, who } = look;
  const { foes, along } = lineOf(look);
  // (whoever stands by himself behind the line is no part of it)
  const row = foes.filter((e) => foes.some((f) => f !== e && manhattan(f, e) <= CENTER.apart)).sort((a, b) => along(a) - along(b) || (a.id < b.id ? -1 : 1));
  if (row.length < 3 || (!look.told && along(row[row.length - 1]) - along(row[0]) + 1 < CENTER.long)) return undefined;
  const was = state.designs?.[side]?.strategy?.id === 'center' ? gaveBy(state, side) : undefined;
  const struck = (wing: boolean) => row.find((e) => force.some((u) => !!who?.includes(u.id) === wing && was?.[u.id]?.as === 'strike' && was[u.id].place === e.id));
  const near = (e: Unit) => row.filter((f) => manhattan(f, e) <= CENTER.stretch);
  const wing = who ? force.filter((u) => who.includes(u.id)) : force;
  // the end he can bring the most against: the nearest third, against what stands there
  const weight = (e: Unit) => sum([...wing].sort((a, b) => manhattan(a, e) - manhattan(b, e)).slice(0, Math.ceil(force.length / CENTER.wing))) / sum(near(e)) - Math.min(...wing.map((u) => manhattan(u, e))) / 10;
  const end = struck(true) ?? [row[0], row[row.length - 1]].sort((a, b) => weight(b) - weight(a))[0];
  const inside = row.filter((e) => e !== end && !near(end).includes(e) && e !== row[0] && e !== row[row.length - 1]);
  const middle = struck(false) ?? inside.sort((a, b) => sum(near(a)) - sum(near(b)) || off(a, force) - off(b, force) || (a.id < b.id ? -1 : 1))[0];
  if (!middle || middle === end) return undefined;
  const left = (e: Unit) => near(e).reduce((n, f) => n + f.hp, 0) / near(e).length;
  return { end, middle, hp: Math.min(left(end), left(middle)), strong: [sum(near(end)), sum(near(middle))] };
}

/** The wing that goes for the end of his line: those who are nearest to it. */
const wingTo = ({ state, force }: Look, end: Unit): Unit[] =>
  force.filter((u) => !leads(state, u)).sort((a, b) => manhattan(a, end) - manhattan(b, end) || (a.id < b.id ? -1 : 1)).slice(0, Math.ceil(force.length / CENTER.wing));

/** The reserve behind the wing, in numbers. */
export const HOOK = {
  /** How many on foot the line has at the least, how many riders the enemy has, and how many more than we. */
  foot: 6,
  riders: 3,
  more: 2,
  /** One in so many of the line stands behind the wing, and no more of them than so many. */
  share: 4,
  most: 3,
  /** How far behind the end of the line, and how near it or them his riders are when they strike. */
  behind: 2,
  near: 3,
  pack: 2,
};
/** The end of our line that his riders will come around, the nearest one to them, and the way back and out from there. */
function wingEnd(look: Look): { at: Unit; back: Point; out: Point } | undefined {
  const { state, side, foes, who } = look;
  const foot = onFoot(oursInLine(state, side)).filter((u) => !who?.includes(u.id));
  const his = riders(foes);
  if (foot.length < 2 || !his.length) return undefined;
  const { row, along, away } = ranks({ ...look, force: foot });
  const far = (u: Unit) => his.reduce((n, e) => n + manhattan(e, postOf(u)), 0);
  const [first, last] = [row[0], row[row.length - 1]];
  const at = far(first) <= far(last) ? first : last;
  const way = at === first ? -1 : 1;
  return { at, back: away, out: along({ x: 1, y: 0 }) ? { x: way, y: 0 } : { x: 0, y: way } };
}

/** The attack in echelon, in numbers. */
export const ECHELON = {
  /** How many units it takes, how many times as strong as his whole line they are at the least, and how long that line is, in tiles. */
  army: 6,
  least: 0.5,
  long: 6,
  /** In how many parts they go in, one turn after the other, and how near his line the first one is when the turns begin to count. */
  parts: 3,
  met: 2,
  /** How far around an enemy the line is looked at for where it has thinned out, how far from a later part that may be, and how many go for one enemy. */
  stretch: 1,
  reach: 6,
  pack: 3,
};
/** The parts, in the order in which they go in. */
const partsOf = ({ force, who }: Look): Unit[][] => {
  const order = who ?? [];
  const size = Math.ceil(order.length / ECHELON.parts);
  return Array.from({ length: ECHELON.parts }, (_, i) => order.slice(i * size, (i + 1) * size).flatMap((id) => force.find((u) => u.id === id) ?? []));
};
const hasMet = (look: Look): boolean => {
  const [first, ...later] = partsOf(look);
  const was = look.state.designs?.[look.side];
  // (nobody is called back once a later part has gone in)
  return first.some((u) => off(u, look.foes) <= ECHELON.met) || (was?.strategy?.id === 'echelon' && later.flat().some((u) => was.strategy?.tasks?.[u.id]?.as === 'strike'));
};
/** How many parts besides the first have gone in by now: one more for each turn since that one met him. */
const stepOf = (look: Look): number => {
  const now = look.state.designs?.[look.side]?.strategy;
  return now?.id === 'echelon' && hasMet(look) ? look.state.turn - now.since : 0;
};

/** The answer to an envelopment, in numbers. */
export const HOLLOW = {
  /** How many units it takes, how many the enemy has in his line at the least, and how far back its middle third is beside the two ends, in tiles. */
  army: 6,
  line: 6,
  deep: 2,
  /** How far around the last one in the line his wing reaches, and the health that is left there on average, at either end, when the others go in. */
  wing: 2,
  worn: 60,
  /** How far from the enemy the part in the middle waits, and how many go for one enemy. */
  waits: 4,
  pack: 3,
};
/** His line if its middle hangs back: the two ends of it, and those in the middle. */
function hollowOf(look: Look): { ends: [Unit, Unit]; middle: Unit[]; along: (p: Point) => number } | undefined {
  const { force, foes } = look;
  const { along, deep } = lineOf(look);
  const row = [...foes].sort((a, b) => along(a) - along(b) || (a.id < b.id ? -1 : 1));
  if (row.length < HOLLOW.line || !force.length) return undefined;
  const third = Math.floor(row.length / 3);
  const [first, middle, last] = [row.slice(0, third), row.slice(third, -third), row.slice(-third)];
  const mean = (list: Unit[]) => list.reduce((n, u) => n + deep(u), 0) / list.length;
  const way = Math.sign(mean(row) - mean(force)) || 1;
  // most of the middle, not one of them on a hill behind the line
  const back = (part: Unit[]) => middle.filter((e) => (deep(e) - mean(part)) * way >= HOLLOW.deep).length > middle.length / 2;
  // (told to do it to a line that is straight, he takes the middle third of it for the hollow)
  return look.told || (back(first) && back(last)) ? { ends: [row[0], row[row.length - 1]], middle, along } : undefined;
}
const wingAt = (foes: Unit[], end: Unit): Unit[] => foes.filter((e) => manhattan(e, end) <= HOLLOW.wing);

/** Winning on the wings, in numbers. */
export const WINGS = {
  /** How many units it takes, and how many the enemy has in his line at the least. */
  army: 6,
  line: 6,
  /** How many times as good as those at either end his foot in the middle is: the one in the middle when they are put in order, by what its kind and its quality are worth, so that an elephant or a hero among them changes nothing. */
  best: 1.2,
  /** How many times as strong as the third of his line in front of it each wing is. */
  odds: 1,
  /** One in so many of the army only threatens his middle, how far from him it stops, and how far from there somebody of ours counts who stands there anyway. */
  share: 4,
  waits: 3,
  there: 6,
  /** How many go for one enemy, and the health that is left on average at either end when the others go in as well. */
  pack: 3,
  worn: 60,
};
/** His line in thirds, if its best are in the middle: those at either end, and those between them. */
function strongMiddle(look: Look): { ends: [Unit[], Unit[]]; middle: Unit[]; along: (p: Point) => number } | undefined {
  const { force, told, has } = look;
  const { foes, along } = lineOf(look);
  if (foes.length < (has === 'wings' ? 3 : WINGS.line) || !force.length) return undefined;
  const row = [...foes].sort((a, b) => along(a) - along(b) || (a.id < b.id ? -1 : 1));
  const third = Math.floor(row.length / 3);
  const ends: [Unit[], Unit[]] = [row.slice(0, third), row.slice(-third)];
  const middle = row.slice(third, -third);
  const good = (list: Unit[]) => {
    const worth = onFoot(list).map(worthOf).sort((a, b) => a - b);
    return worth[Math.floor(worth.length / 2)] ?? Infinity;
  };
  // (an end with nobody on foot is no reason to go there: riders get out of the way)
  return told || has === 'wings' || (onFoot(middle).length > 0 && ends.every((e) => good(middle) >= good(e) * WINGS.best)) ? { ends, middle, along } : undefined;
}
/** Ours who only have to threaten his middle: those who stand in front of it anyway and are not going for the place, or else the weakest on foot of those who do. */
function screenOf(look: Look, his: { middle: Unit[]; along: (p: Point) => number }): Unit[] {
  const { state, side, force } = look;
  const at = his.middle.map(his.along);
  const posted = onFoot(oursInLine(state, side)).filter((u) => !force.includes(u) && his.along(u) >= Math.min(...at) - 1 && his.along(u) <= Math.max(...at) + 1 && off(u, his.middle) <= WINGS.waits + WINGS.there);
  const n = Math.max(2, Math.ceil(force.length / WINGS.share));
  if (posted.length >= 2) return posted;
  return onFoot(force).filter((u) => !leads(state, u)).sort((a, b) => sum([a]) - sum([b]) || off(a, his.middle) - off(b, his.middle) || (a.id < b.id ? -1 : 1)).slice(0, n);
}
/** Whether his best stand in the middle and we can beat both ends of his line. Nobody goes for that middle then, neither to break through it nor to pin it. */
const winsOnWings = (look: Look): boolean => STRATEGIES.find((s) => s.id === 'wings')!.fits(look) > 0;
/** All the others in two parts, by the end of his line that is on their side. */
const wingsOf = ({ state, force }: Look, screen: string[], { middle, along }: { middle: Unit[]; along: (p: Point) => number }): [Unit[], Unit[]] => {
  const rest = force.filter((u) => !screen.includes(u.id) && !leads(state, u));
  const at = middle.reduce((n, e) => n + along(e), 0) / middle.length;
  return [rest.filter((u) => along(u) < at), rest.filter((u) => along(u) >= at)];
};

/** Striking with the free wing, in numbers. */
export const FREE = {
  /** How near an enemy a unit is in it, how far from everybody a free one is, and how many free ones it takes. */
  busy: 2,
  clear: 4,
  units: 3,
  /** One in so many of his line, by strength, has to be in the fight, and how many times as strong as one in so many of those the free ones are. */
  met: 2,
  part: 3,
  /** How far they go for somebody, and how many for the same one. */
  reach: 9,
  pack: 3,
};
/** Those at one end of our line, or at both, whom nobody attacks, when most of the enemy has gone for the rest of it: they, and the enemies in that fight. */
function freeWing({ state, side, force, foes }: Look): { free: Unit[]; busy: Unit[] } | undefined {
  const ours = oursInLine(state, side);
  const busy = foes.filter((e) => off(e, ours) <= FREE.busy);
  if (!busy.length || sum(busy) < sum(foes) / FREE.met) return undefined;
  // (the line runs the way it is longest, for he may be all at one end of it)
  const long = (of: 'x' | 'y') => Math.max(...ours.map((u) => u[of])) - Math.min(...ours.map((u) => u[of]));
  const along = (p: Point) => (long('y') >= long('x') ? p.y : p.x);
  // whoever is between two who are attacked is not at an end
  const at = ours.filter((u) => off(u, foes) <= FREE.clear).map(along);
  return { free: force.filter((u) => off(u, foes) > FREE.clear && (along(u) < Math.min(...at) || along(u) > Math.max(...at))), busy };
}

/** The refused flank, in numbers. */
export const REFUSE = {
  /** How many on foot it takes, and how many of them bend back. */
  foot: 6,
  bends: 3,
  /** How many of the enemy have to be past the end of the line, by how many tiles, and how near. */
  past: 2,
  by: 1,
  near: 8,
};
/** The end of our line that he is coming around: those who stand there, the last one first, and which way is back. */
function turnedEnd(look: Look): { bend: Unit[]; back: Point } | undefined {
  const { state, side, force, foes } = look;
  const foot = onFoot(oursInLine(state, side)).filter((u) => !leads(state, u));
  if (foot.length < REFUSE.foot || !foes.length) return undefined;
  const { row, along, away } = ranks({ ...look, force: foot });
  const at = (u: Unit) => along(postOf(u));
  const [low, high] = [row, [...row].reverse()].map((r, i) => {
    const past = foes.filter((e) => (i ? along(e) - at(r[0]) : at(r[0]) - along(e)) >= REFUSE.by && manhattan(e, postOf(r[0])) <= REFUSE.near);
    return { r, past };
  });
  const worst = sum(low.past) >= sum(high.past) ? low : high;
  if (worst.past.length < REFUSE.past) return undefined;
  const bend = worst.r.slice(0, REFUSE.bends);
  // (with one of them bound to his place it would be a gap, and not a bend)
  return bend.every((u) => force.includes(u)) ? { bend, back: away } : undefined;
}

/** The diversion, in numbers. */
export const DIVERT = {
  /** How many units it takes, one in how many of them only threatens, and how many of those there are at the least. */
  army: 6,
  share: 4,
  least: 2,
  /** How far the second place is from the first at the least, how near it they show themselves, and how far they keep from any enemy. */
  away: 6,
  shows: 4,
  clear: 3,
  /** How many times as strong as those who are nearer to the first place the others have to be, and as his whole line all of them. */
  odds: 1.2,
  rest: 0.6,
};
/** The second place, and those who only threaten it: the quickest, and of those the weakest. */
function diversionOf({ state, side, place, all, foes, who, told }: Look): { at: Point; those: Unit[]; front: Unit[]; left: Unit[] } | undefined {
  const seconds: Point[] = state.objectives.filter((o) => o.capturedBy === side && o.owner !== side && !hasFallen(state, o) && o.id !== place.id && manhattan(o, place) >= DIVERT.away);
  if (told && !seconds.length) seconds.push(...besides(state, place));
  const those = who
    ? all.filter((u) => who.includes(u.id))
    : all
        .filter((u) => !leads(state, u))
        .sort((a, b) => UNIT_STATS[b.type].move - UNIT_STATS[a.type].move || sum([a]) - sum([b]) || (a.id < b.id ? -1 : 1))
        .slice(0, Math.max(DIVERT.least, Math.floor(all.length / DIVERT.share)));
  const far = (p: Point) => those.reduce((n, u) => n + manhattan(u, p), 0);
  const [at] = seconds.sort((a, b) => far(a) - far(b) || a.x - b.x || a.y - b.y);
  if (!at || !those.length) return undefined;
  return { at, those, front: all.filter((u) => !those.includes(u)), left: foes.filter((e) => manhattan(e, place) <= manhattan(e, at)) };
}
/** Whether those who threaten the second place can be seen there. */
const shown = (d: { at: Point; those: Unit[] }): boolean => d.those.some((u) => manhattan(u, d.at) <= DIVERT.shows + 1);

/** Letting him scatter first, in numbers. */
export const SCATTER = {
  /** How many of ours it takes, how many enemies, and how strong our line is at least beside his. */
  force: 4,
  foes: 6,
  least: 0.6,
  /** How near one another enemies are together, and one in how many of his line a stray group is at most. */
  near: 4,
  part: 3,
  /** How near any of them has come when it is too late to wait, how far they go for a stray, how many times as strong as the strays they are, and how many go for one. */
  met: 3,
  reach: 8,
  odds: 1.2,
  pack: 3,
};
/** The enemies within reach who have hardly anybody with them. */
const strays = ({ force, foes }: Look): Unit[] => foes.filter((e) => off(e, force) <= SCATTER.reach && sum(foes.filter((f) => manhattan(f, e) <= SCATTER.near)) <= sum(foes) / SCATTER.part);

/** Meeting him as he comes out of woods or hills, in numbers. */
export const EDGE = {
  /** How many units it takes that can be spared, how strong they are at least beside his line, and one in how many of his line is still in the rough. */
  force: 4,
  least: 0.5,
  inside: 2,
  /** How near the first of them in there are, how far out in the open one is struck, how many times as strong as those outside we are, and how many go for one. */
  near: 8,
  reach: 6,
  odds: 1.2,
  pack: 3,
};
/** Whether this is ground that slows somebody down, on foot, on horseback or with guns: a line that comes through it comes apart. */
const slows = (state: GameState, p: Point): boolean => {
  const t = terrainAt(state, p.x, p.y);
  // (what somebody cannot enter at all says nothing: a ship cannot enter a meadow)
  return !CROSSINGS.includes(t) && slowsSome(t);
};
/** The enemies who are still in woods or on hills, and those who have come out in front of us. */
function comingOut({ state, force, foes }: Look): { inside: Unit[]; out: Unit[] } {
  const slow = (p: Point) => slows(state, p);
  return { inside: foes.filter(slow), out: foes.filter((e) => !slow(e) && off(e, force) <= EDGE.reach) };
}

/** Going past a strong point, in numbers. */
export const PAST = {
  /** How many units it takes, and one in how many of them watches the strong place. */
  army: 6,
  share: 4,
  /** How far the other place is from it at the least, and how near a place an enemy holds it. */
  away: 6,
  holds: 3,
  /** How many times as strong as those who hold a place an army has to be to storm it. */
  odds: 1.5,
};
/** The other place, those who go for it, and those who stay to watch the strong one. */
function wayPast({ state, side, place, all, foes, care, who, told }: Look): { at: Point & { id: string }; watch: Unit[]; those: Unit[] } | undefined {
  const others: (Point & { id: string })[] = state.objectives.filter((o) => o.capturedBy === side && o.owner !== side && !hasFallen(state, o) && o.id !== place.id && manhattan(o, place) >= PAST.away);
  if (told && !others.length) others.push(...besides(state, place));
  const holding = (p: Point) => sum(foes.filter((e) => manhattan(e, p) <= PAST.holds));
  const watch = who ? all.filter((u) => who.includes(u.id)) : [...all].sort((a, b) => manhattan(a, place) - manhattan(b, place) || (a.id < b.id ? -1 : 1)).slice(0, Math.floor(all.length / PAST.share));
  const those = all.filter((u) => !watch.includes(u));
  const [at] = others.filter((o) => told || sum(those) >= holding(o) * PAST.odds * care).sort((a, b) => holding(a) - holding(b) || manhattan(a, place) - manhattan(b, place) || (a.id < b.id ? -1 : 1));
  return at && watch.length && those.length ? { at, watch, those } : undefined;
}

/** Appearing behind him, in numbers. */
export const BEHIND = {
  /** How many units it takes, how many enemies, and how many of the quickest cavalry units go around. */
  army: 6,
  foes: 4,
  riders: 2,
  /** How far behind the place they show themselves, how near that spot they are there, and how many of the others have to be how near an enemy. */
  far: 4,
  there: 3,
  met: 2,
  near: 2,
};
/** The spot behind the place, seen from the army. */
function rearOf({ state, place, force, told }: Look): Point | undefined {
  if (!force.length) return undefined;
  const [dx, dy] = (['x', 'y'] as const).map((of) => place[of] - force.reduce((n, u) => n + u[of], 0) / force.length);
  const p = Math.abs(dx) >= Math.abs(dy) ? { x: place.x + Math.sign(dx) * BEHIND.far, y: place.y } : { x: place.x, y: place.y + Math.sign(dy) * BEHIND.far };
  const { width, height } = state.scenario;
  // (told to do it with too little room, he goes as far as the edge of the map)
  if (told) return { x: Math.min(width - 1, Math.max(0, p.x)), y: Math.min(height - 1, Math.max(0, p.y)) };
  return p.x >= 0 && p.y >= 0 && p.x < width && p.y < height ? p : undefined;
}

/** Striking him as he goes past, in numbers. */
export const PASSING = {
  /** How many units it takes that can be spared, how far their posts are from the place they keep at the least, and how strong they are at least beside his line. */
  force: 4,
  aside: 4,
  least: 0.5,
  /** One in how many of his line is going past, how near us, and how many go for one enemy. */
  part: 3,
  reach: 8,
  pack: 3,
};
/** The enemies near us who are closer to the place we keep than any of us: they have gone past. */
const goingPast = ({ state, side, force, foes }: Look): Unit[] => foes.filter((e) => off(e, force) <= PASSING.reach && kept(state, side).some((o) => manhattan(e, o) < off(o, oursInLine(state, side).filter((u) => off(u, [o]) > 1))));

/** Holding the crossings lightly, in numbers. */
export const LIGHTLY = {
  /** How many units it takes that can be spared, how many crossings at the least and at the most, and one in how many of the units waits behind them. */
  force: 6,
  ways: 2,
  most: 3,
  share: 2,
  /** How near a crossing its guard stands, and how far from the spot in the middle the others may be. */
  near: 3,
  around: 4,
};
/** The crossings between him and what this side keeps, and the ground on its own side of them. */
function heldWays({ state, side, foes }: Look): { ways: Point[][]; bank: Set<string>; middle: Point } | undefined {
  const [from] = kept(state, side);
  const bank = from && foes.length ? bankOf(state, from, foes[0]) : null;
  if (!bank) return undefined;
  const ways = crossingsOf(state).filter((tiles) => tiles.some((p) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => bank.has(key(p.x + dx, p.y + dy)))));
  // the spot where the ways from the crossings to the place meet
  const all = ways.map((w) => w[0]);
  const mean = (of: 'x' | 'y') => all.reduce((n, p) => n + p[of], 0) / Math.max(1, all.length);
  return { ways, bank, middle: { x: Math.round((mean('x') + from.x) / 2), y: Math.round((mean('y') + from.y) / 2) } };
}

/** Exploiting a success, in numbers. */
export const EXPLOIT = {
  /** How many fresh units it takes, and the health of a fresh one at the least. */
  fresh: 3,
  health: 75,
  /** How much of his army the enemy has left at most, and how strong the fresh ones are at least beside his line. */
  left: 0.75,
  odds: 0.8,
  /** How many go for one enemy. */
  pack: 3,
};
const freshOf = (list: Unit[]): Unit[] => list.filter((u) => u.hp >= EXPLOIT.health);

/** Hammer and anvil, in numbers. */
export const ANVIL = {
  /** How many units it takes, one in how many of them is the anvil, and how many enemies there are at the least. */
  army: 8,
  share: 4,
  foes: 3,
  /** How many times as strong as his line the whole army is. */
  odds: 1.5,
  /** How near their spot those of the anvil are there. */
  there: 3,
};

/** Sending his elephants back at him, in numbers. */
export const BEASTS = {
  /** How many units that throw or shoot it takes, against how many elephants, how near one of those is, and how many go for the same one. */
  throwers: 3,
  least: 2,
  reach: 8,
  pack: 4,
};
const beasts = (foes: Unit[]): Unit[] => foes.filter((e) => can(e.type, 'frightensHorses'));
/** Whoever can hit an elephant without standing beside it, and does not ride: horses are afraid of it. */
const throwers = (list: Unit[]): Unit[] => list.filter((u) => UNIT_STATS[u.type].maxRange > 1 && !can(u.type, 'horses') && !can(u.type, 'frightensHorses'));

/** Going to our kind of ground, in numbers. */
export const GROUND = {
  /** How many on foot it takes, one in how many of his line rides, and how many times as strong his riders are as ours. */
  foot: 4,
  riders: 3,
  odds: 2,
  /** How far from its post a unit goes for it, and how far off every enemy still is. */
  near: 4,
  clear: 3,
};
/** The ground near our posts that slows his horses, for whoever is on foot. */
function roughFor(state: GameState, foot: Unit[]): Point[] {
  const { width, height } = state.scenario;
  const spots: Point[] = [];
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const p = { x, y };
      if (slows(state, p) && isFinite(groundAt(state, x, y).cost[FOOT]) && off(p, foot.map(postOf)) <= GROUND.near) spots.push(p);
    }
  return spots;
}

/** Ambushing the help, in numbers. */
export const HELP_COMES = {
  /** How many units it takes, how near a place an enemy holds it, and how many times as strong as those the ones who attack it are. */
  army: 8,
  holds: 3,
  odds: 1.5,
  /** How far from the place his others are at most, and one in how many of his line they are at the least. */
  far: 12,
  part: 2,
  /** How far from the place, on their way, ours wait, how near them the help has to come, and how many go for one. */
  waits: 3,
  met: 4,
  pack: 3,
};
/** Those who hold the place, his others who would come to help them from beyond it, and the spot on their way. */
function helpFor({ place, force, foes }: Look): { held: Unit[]; help: Unit[]; at: Point } | undefined {
  const held = foes.filter((e) => manhattan(e, place) <= HELP_COMES.holds);
  const help = foes.filter((e) => !held.includes(e) && manhattan(e, place) <= HELP_COMES.far && off(e, force) > off(place, force));
  if (!held.length || !help.length) return undefined;
  const mean = (of: 'x' | 'y') => help.reduce((n, e) => n + e[of], 0) / help.length;
  const far = Math.max(1, Math.abs(mean('x') - place.x) + Math.abs(mean('y') - place.y));
  const step = (of: 'x' | 'y') => Math.round(place[of] + ((mean(of) - place[of]) * Math.min(far / 2, HELP_COMES.waits)) / far);
  return { held, help, at: { x: step('x'), y: step('y') } };
}

/** Going for his army first, in numbers. */
export const ARMY = {
  /** How many units it takes, how many times as strong as his line they are, and how near the place one of his has to be to hold it. */
  army: 6,
  odds: 1.2,
  holds: 3,
  /** How many turns have to be left to begin with, and how many it takes to go for the place after all. */
  left: 10,
  last: 6,
  /** How many go for one enemy. */
  pack: 3,
};

/** The advance guard, in numbers. */
export const GUARD = {
  /** How many units it takes, one in how many of them is in front, and how much farther from the enemy the last one is than the first. */
  army: 6,
  share: 3,
  strung: 5,
  /** How near the enemy the first one is, but not nearer than `met`: then there is a fight already, and no time for it. How far those in front go for good ground, how far to one side of them the others gather, and how near that spot they are there. */
  near: 9,
  met: 3,
  ground: 3,
  side: 4,
  there: 3,
  /** How much of the rest has to be there. */
  up: 0.75,
  /** How many turns there have to be left. */
  left: 6,
};
/** Those in front, and the spot beside them where the others gather: on the side where most of those are already. */
function guardOf({ state, force, foes, who }: Look): { front: Unit[]; at: Point } | undefined {
  const row = [...force].sort((a, b) => off(a, foes) - off(b, foes) || (a.id < b.id ? -1 : 1));
  const front = who ? force.filter((u) => who.includes(u.id)) : row.slice(0, Math.floor(force.length / GUARD.share));
  const rest = force.filter((u) => !front.includes(u));
  if (!front.length || !rest.length || !foes.length) return undefined;
  const mean = (list: Point[], of: 'x' | 'y') => list.reduce((n, u) => n + u[of], 0) / list.length;
  const [dx, dy] = (['x', 'y'] as const).map((of) => mean(foes, of) - mean(front, of));
  const across = Math.abs(dx) >= Math.abs(dy) ? 'y' : 'x';
  const size = across === 'y' ? state.scenario.height : state.scenario.width;
  const [mid, way] = [mean(front, across), mean(rest, across) >= mean(front, across) ? 1 : -1];
  const fits = (n: number) => n >= 0 && n < size;
  const to = Math.round(fits(mid + way * GUARD.side) ? mid + way * GUARD.side : mid - way * GUARD.side);
  if (!fits(to)) return undefined;
  const at = { x: Math.round(mean(front, 'x')), y: Math.round(mean(front, 'y')) };
  return { front, at: { ...at, [across]: to } };
}

/** Holding the walls when he is inside, in numbers. */
export const INSIDE = {
  /** How far somebody in the streets goes for a wall or a house, and how much cover a good spot has at the least. */
  near: 4,
  cover: 2,
};
/** The enemies who are inside the city. */
function brokenInto({ state, side, foes }: Look): Unit[] {
  const [man] = onFoot(oursInLine(state, side));
  if (!man) return [];
  const city = cityOf(state, side, man);
  return foes.filter((e) => city.has(key(e.x, e.y)));
}

/** The second wall behind a breach, in numbers. */
export const RING = {
  /** How many turns away the men are at the most, and how many stand around one tile of it. */
  turns: 3,
  each: 2,
  /** The strength a wall has left at the most when they get ready behind it: two blows of a ram. */
  soon: 10,
};

/** The city, from the places in it out to its walls: every tile a man on foot can get to without going through a breach. */
function cityOf(state: GameState, side: Side, foot: Unit): Set<string> {
  const { width, height } = state.scenario;
  const to = kept(state, side).map((p) => ({ x: p.x, y: p.y }));
  const seen = new Set(to.map((p) => key(p.x, p.y)));
  for (const p of to)
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = { x: p.x + dx, y: p.y + dy };
      if (n.x < 0 || n.y < 0 || n.x >= width || n.y >= height || seen.has(key(n.x, n.y))) continue;
      const ground = terrainAt(state, n.x, n.y);
      if (ground === 'breach' || ground === 'wall' || !isFinite(TERRAIN[ground].cost[foot.type])) continue;
      seen.add(key(n.x, n.y));
      to.push(n);
    }
  return seen;
}

/** Who stands where around the inside of a breach. Nobody any more once an enemy is in the city. */
function ringOf(look: Look): [Unit, Point][] {
  const { state, side, foes } = look;
  const places = kept(state, side);
  const men = onFoot(oursInLine(state, side)).filter((u) => !onWall(state, u) && !inPersonWith(state.scenario, u) && !places.some((o) => o.x === u.x && o.y === u.y));
  if (!men.length || !places.length) return [];
  const city = cityOf(state, side, men[0]);
  if (foes.some((e) => city.has(key(e.x, e.y)))) return [];
  const spots: { p: Point; hole: string }[] = [];
  const { width, height } = state.scenario;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const ground = terrainAt(state, x, y);
      if (ground !== 'breach' && (ground !== 'wall' || wallLeft(state, { x, y }) > RING.soon)) continue;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (city.has(key(x + dx, y + dy)) && !spots.some((s) => s.p.x === x + dx && s.p.y === y + dy)) spots.push({ p: { x: x + dx, y: y + dy }, hole: key(x, y) });
    }
  const straight = ({ p, hole }: { p: Point; hole: string }) => (hole === key(p.x, p.y - 1) || hole === key(p.x, p.y + 1) || hole === key(p.x - 1, p.y) || hole === key(p.x + 1, p.y) ? 0 : 1);
  const pairs = men.flatMap((u) => spots.map((s) => ({ u, s, far: manhattan(u, s.p) }))).filter((x) => x.far <= UNIT_STATS[x.u.type].move * RING.turns);
  // whoever stands there stays, and those right behind the hole come first
  pairs.sort((a, b) => Number(b.far === 0) - Number(a.far === 0) || straight(a.s) - straight(b.s) || a.far - b.far || (a.u.id < b.u.id ? -1 : 1));
  const all: [Unit, Point][] = [];
  const at = new Map<string, number>();
  for (const { u, s } of pairs) {
    if (all.some(([v, p]) => v === u || (p.x === s.p.x && p.y === s.p.y)) || (at.get(s.hole) ?? 0) >= RING.each) continue;
    at.set(s.hole, (at.get(s.hole) ?? 0) + 1);
    all.push([u, s.p]);
  }
  return all;
}

/** Cavalry takes the guns, in numbers. */
export const CHARGE = {
  /** How many riders it takes and how many go at the most, and how many on foot come behind them, from how near. */
  riders: 2,
  most: 3,
  foot: 2,
  behind: 4,
  /** How near the guns those are who guard them, and how many times as strong as them everybody who goes has to be. */
  guard: 2,
  odds: 1.5,
};

/** The battery the riders can be at this turn, those who charge it, and those who follow. The same one until it is gone, or else the one with the weakest guard. */
function chargeOf(look: Look): { at: Unit; who: Unit[]; foot: Unit[] } | undefined {
  const { state, side, force, foes, care } = look;
  const was = gaveBy(state, side);
  const near = (list: Unit[], e: Unit) => [...list].sort((a, b) => manhattan(a, e) - manhattan(b, e) || (a.id < b.id ? -1 : 1));
  const all = state.units
    .filter((e) => e.side !== side && !e.routed && UNIT_STATS[e.type].guns && !isBoat(e) && !dugIn(state, e))
    .flatMap((at) => {
      const guard = sum(foes.filter((e) => manhattan(e, at) <= CHARGE.guard));
      const who = near(riders(force).filter((u) => !leads(state, u) && manhattan(u, at) <= UNIT_STATS[u.type].move + 1), at).slice(0, CHARGE.most);
      const foot = near(onFoot(force).filter((u) => !leads(state, u) && manhattan(u, at) <= CHARGE.behind), at).slice(0, CHARGE.foot);
      // (guns that nobody guards need nobody on foot to hold them)
      return who.length >= CHARGE.riders && (foot.length || !guard) && sum([...who, ...foot]) >= guard * CHARGE.odds * care ? [{ at, who, foot, guard }] : [];
    });
  return all.find(({ at }) => Object.values(was ?? {}).some((t) => t.place === at.id)) ?? all.sort((a, b) => a.guard - b.guard || (a.at.id < b.at.id ? -1 : 1))[0];
}

/** The massed battery, in numbers. */
export const BATTERY = {
  /** How many guns and how many others it takes, and in how many turns the guns have to be able to fire on average. */
  guns: 2,
  army: 5,
  turns: 2,
  /** How many enemies in fortifications there are at the least, and within how many tiles of the place: in the open the time it takes only helps him. */
  works: 2,
  near: 3,
  /** How many turns there have to be left, for it takes some. */
  left: 12,
  /** An army with an enemy this near to anybody just attacks: to wait then only gives him time. */
  apart: 3,
  /** How far from the enemy the others wait. */
  waits: 4,
  /** The health that is left at the spot on average when the infantry goes in, and how many of the strongest do. */
  worn: 60,
  wave: 4,
  /** How near to the spot a unit counts as standing there. */
  around: 1,
};

/** The guns that go along with an attack: those on wheels, and not at a post. */
const gunsIn = ({ state, side }: Look): Unit[] =>
  state.units.filter((u) => u.side === side && !u.routed && UNIT_STATS[u.type].guns && !isBoat(u) && !isMortar(state, u) && toldToGo(state, u)).sort((a, b) => (a.id < b.id ? -1 : 1));

/** The enemies in fortifications at the place. */
const inWorks = ({ state, place, foes }: Look): Unit[] => foes.filter((e) => dugIn(state, e) && manhattan(e, place) <= BATTERY.near);

/** Who the guns fire at: the same one until he is gone, then whoever they can reach soonest in the fortifications, near the place, or anybody once those are empty. */
function markOf(look: Look): { at: Unit; hp: number; soon: number } | undefined {
  const { state, side, foes, place } = look;
  const guns = gunsIn(look);
  if (!guns.length || !foes.length) return undefined;
  const was = gaveBy(state, side);
  const soonTo = (e: Unit) => guns.reduce((n, g) => n + Math.max(0, manhattan(g, e) - UNIT_STATS[g.type].maxRange) / Math.max(1, UNIT_STATS[g.type].move), 0) / guns.length;
  const score = (e: Unit) => soonTo(e) * 3 + coverAt(state, e.x, e.y) + e.hp / 50 + manhattan(e, place) * 0.2;
  const at = foes.find((e) => guns.some((g) => was?.[g.id]?.as === 'strike' && was[g.id].place === e.id)) ?? (inWorks(look).length ? inWorks(look) : [...foes]).sort((a, b) => score(a) - score(b) || (a.id < b.id ? -1 : 1))[0];
  const there = foes.filter((e) => manhattan(e, at) <= BATTERY.around);
  return { at, hp: there.reduce((n, e) => n + e.hp, 0) / there.length, soon: soonTo(at) };
}

/** Whether a gun of his can fire at the one they are all to fire at. */
const inRange = (look: Look): boolean => {
  const mark = markOf(look);
  return !!mark && gunsIn(look).some((g) => manhattan(g, mark.at) <= UNIT_STATS[g.type].maxRange);
};

/** Seize the heights, in numbers. */
export const HEIGHTS = {
  /** How many units on foot and how many tiles of hill it takes, how near to each other those are, and in how many turns the first of them has to be there. */
  foot: 3,
  hills: 3,
  around: 3,
  turns: 3,
  /** An army with an enemy this near to anybody just attacks, and so does one with fewer turns than this left. */
  apart: 5,
  left: 10,
  /** An enemy this near to a unit of ours means that the fight is on, and one this near to the hills that it is time to go down. */
  met: 2,
  near: 3,
  /** How much of the hills has to be taken before he counts the turns, and how near to them the others wait. */
  up: 0.5,
  behind: 4,
};

/** The tiles of hill around this one, the nearest first. */
function hillsAt({ state }: Look, at: Point): Point[] {
  const { width, height } = state.scenario;
  const list: Point[] = [];
  for (let y = Math.max(0, at.y - HEIGHTS.around); y <= Math.min(height - 1, at.y + HEIGHTS.around); y++)
    for (let x = Math.max(0, at.x - HEIGHTS.around); x <= Math.min(width - 1, at.x + HEIGHTS.around); x++)
      if (manhattan({ x, y }, at) <= HEIGHTS.around && terrainAt(state, x, y) === 'hill') list.push({ x, y });
  return list.sort((a, b) => manhattan(a, at) - manhattan(b, at) || a.y - b.y || a.x - b.x);
}

/** The high ground worth having: where most of his foot has room, soon enough, before the enemy, and not away from him. */
function heights(look: Look): Point | undefined {
  const { state, force, foes } = look;
  const foot = onFoot(force);
  if (!foot.length || !foes.length) return undefined;
  const soon = (list: Unit[], p: Point) => list.reduce((n, u) => Math.min(n, manhattan(u, p) / UNIT_STATS[u.type].move), Infinity);
  const now = foot.map((u) => off(u, foes)).sort((a, b) => a - b)[Math.floor(foot.length / 2)];
  let best: { at: Point; room: number; far: number } | undefined;
  for (let y = 0; y < state.scenario.height; y++)
    for (let x = 0; x < state.scenario.width; x++) {
      const at = { x, y };
      if (terrainAt(state, x, y) !== 'hill') continue;
      const turns = soon(foot, at);
      if (turns > HEIGHTS.turns || turns >= soon(foes, at) || off(at, foes) > now || off(at, foes) <= HEIGHTS.near) continue;
      const room = Math.min(foot.length, hillsAt(look, at).length);
      if (room < HEIGHTS.hills) continue;
      const far = foot.reduce((n, u) => n + manhattan(u, at), 0);
      if (!best || room > best.room || (room === best.room && far < best.far)) best = { at, room, far };
    }
  return best?.at;
}

/** The spoiling attack, in numbers. */
export const SPOIL = {
  /** How many units that can be spared it takes, how near a part of his line is, one in how many of it that is at most, and how many times as strong as it they are. */
  force: 4,
  reach: 6,
  part: 2,
  odds: 1.5,
  /** How near one of ours an enemy has closed with us, how near those are who drive us back, and how many go for one enemy. */
  met: 2,
  near: 3,
  pack: 3,
};
/** How far his line is from the places this side keeps, on average. */
function awayFrom(state: GameState, side: Side): number | undefined {
  const [places, foes] = [kept(state, side), state.units.filter((e) => e.side !== side && inLine(e))];
  return places.length && foes.length ? foes.reduce((n, e) => n + off(e, places), 0) / foes.length : undefined;
}

/** What a commander knows at the start of his turn that he did not know before: what his scouts have seen, and how far off the enemy is. */
export function learn(state: GameState, side: Side, design: Design): void {
  const before = state.designs?.[side];
  const scouts = before?.strategy?.id === 'recon' ? state.units.filter((u) => before.strategy?.who?.includes(u.id)) : [];
  const known = new Set([...(before?.known ?? []), ...state.units.filter((e) => e.side !== side && off(e, scouts) <= RECON.finds).map((e) => e.id)]);
  if (known.size) design.known = [...known];
  const away = awayFrom(state, side);
  if (away !== undefined) design.away = away;
  // an attack that ran and has ended, with the place still not ours, has failed
  const now = before?.plan === 'take' && before.main && before.strategy?.go ? { id: before.strategy.id, place: before.main } : undefined;
  const ran = before?.ran;
  // (one that was only broken off, for a chance that lasts a turn, has not)
  const next = STRATEGIES.find((s) => s.id === now?.id);
  const lost = ran && !(next?.first && next.done) && (ran.id !== now?.id || ran.place !== now.place) && !STRATEGIES.find((s) => s.id === ran.id)?.done && state.objectives.some((o) => o.id === ran.place && o.owner !== side);
  const failed = lost ? { ...before?.failed, [tryOf(ran.id, ran.place)]: (before?.failed?.[tryOf(ran.id, ran.place)] ?? 0) + 1 } : before?.failed;
  if (failed) design.failed = failed;
  if (now) design.ran = now;
}
/** How often an attack may fail at the same place before it is not tried there any more. */
export const TRIES = 2;
const tryOf = (id: string, place: string): string => `${id} ${place}`;

export const STRATEGIES: Strategy[] = [
  {
    // Pin and flank: the foot goes at the enemy's line, and the riders, who wait behind it, then go round him together to the place
    id: 'flank',
    name: 'pin and flank',
    plan: 'take',
    quick: true,
    everyone: true,
    fits: (look) => {
      const { state, place, force, foes, has } = look;
      const less = has === 'flank' ? 1 : 0;
      if (riders(force).length < FLANK.riders - less || onFoot(force).length < FLANK.pinners - less || (!foes.some((e) => manhattan(e, place) <= AROUND) && !(foes.length && riders(force).some((u) => getsDown(state, u))))) return 0;
      if (!less && winsOnWings(look)) return 0;
      // the more of his line stands away from the place, the more there is to go round
      return 0.5 + 0.5 * (sum(foes.filter((e) => manhattan(e, place) > AROUND)) / sum(foes));
    },
    begins: (look) => {
      const { state, place, force, foes, care } = look;
      if (isJoined(look)) return true;
      const foot = onFoot(force);
      const line = foot.reduce((n, u) => n + manhattan(u, place), 0) / foot.length;
      return sum(foes.filter((e) => isPinned(state, e) || manhattan(e, place) > line)) >= (sum(foes) / FLANK.pinned) * care;
    },
    counts: () => true,
    shut: otherEnd,
    tasks: (look, go) => {
      const way = (): Task => ({ place: look.place.id, as: 'flank' });
      return go ? fallUpon(look, riders(look.force), way) : riders(look.force).map((u) => [u, way()]);
    },
  },
  {
    // Break through the middle: the strongest go together at the thinnest stretch of a line that nobody can get around, and the riders go through behind them
    id: 'middle',
    name: 'break through the middle',
    plan: 'take',
    quick: true,
    everyone: true,
    fits: (look) => {
      const { state, force, has, who } = look;
      if (has === 'middle') {
        // until they have broken in, a way around that opens is the better one, if there are riders and foot enough for it (one whose timing is good doesn't call back an assault group that has gone in)
        const was = gaveBy(state, look.side);
        const broken = state.designs?.[look.side]?.strategy?.go || (mannerOf(state, look.side).timing >= GOOD_TIMING && !!who?.some((id) => was?.[id]?.as === 'strike'));
        const round = STRATEGIES.find((s) => s.id === 'flank')!;
        return riders(force).some((u) => !who?.includes(u.id)) && (broken || noWayRound(look) || !round.fits(look)) ? 1 : 0;
      }
      if (force.length < MIDDLE.wedge + MIDDLE.riders || riders(force).length < MIDDLE.riders || !noWayRound(look)) return 0;
      if (winsOnWings(look)) return 0;
      const wedge = wedgeOf(state, force);
      const spot = thinnest(look);
      return spot && sum(wedge) >= spot.strong * MIDDLE.odds * look.care && riders(force).filter((u) => !wedge.includes(u)).length >= MIDDLE.riders ? 1 : 0;
    },
    // (a gap is as good as a worn stretch: nobody is left of those they went for)
    begins: (look) => {
      const { state, side, force, who, care } = look;
      const spot = thinnest(look);
      const was = gaveBy(state, side);
      const wedge = force.filter((u) => who?.includes(u.id));
      return !spot || isJoined({ ...look, who: undefined }) || spot.hp <= MIDDLE.worn / care || (mannerOf(state, side).timing >= GOOD_TIMING && isOpen(look)) || wedge.some((u) => was?.[u.id]?.as === 'strike' && !state.units.some((e) => e.id === was[u.id].place && !e.routed));
    },
    counts: ({ force, foes, who }) => force.some((u) => who?.includes(u.id) && foes.some((e) => manhattan(e, u) <= 2)),
    picks: ({ state, force }) => wedgeOf(state, force).map((u) => u.id),
    tasks: (look, go) => {
      const { state, side, place, force, who } = look;
      const spot = thinnest(look);
      const rest = riders(force).filter((u) => !who?.includes(u.id));
      const bait = !go && drawnOut(state, side) ? rest.filter((u) => !leads(state, u)).sort((a, b) => sum([a]) - sum([b]) || (a.id < b.id ? -1 : 1)).slice(0, Math.min(MIDDLE.bait, rest.length - 1)) : [];
      return [
        ...(go || !look.in || !spot ? [] : force.filter((u) => who?.includes(u.id)).map((u): [Unit, Task] => [u, { place: spot.at.id, as: 'strike' }])),
        ...(go ? fallUpon({ ...look, who: undefined }, rest, () => ({ place: place.id, as: 'flank' })) : rest.map((u): [Unit, Task] => [u, { place: place.id, as: bait.includes(u) ? 'bait' : 'flank' }])),
      ];
    },
  },
  {
    // The oblique order: the near half of the army goes for one end of the enemy's line, and the other half hangs back until that end gives way
    id: 'oblique',
    name: 'oblique order',
    plan: 'take',
    meets: true,
    fits: (look) => {
      const { force, foes, has, who } = look;
      if (has === 'oblique') return force.some((u) => who?.includes(u.id)) ? 0.45 : 0;
      if (force.length < OBLIQUE.army || !foes.length || sum(force) > sum(foes) * OBLIQUE.most || riders(foes).length > riders(force).length) return 0;
      return wingOf(look) ? 0.45 : 0;
    },
    begins: (look) => {
      const { state, side, force, who, care } = look;
      const end = endFor(look);
      const was = gaveBy(state, side);
      return !end || end.hp <= OBLIQUE.worn / care || force.some((u) => who?.includes(u.id) && was?.[u.id]?.as === 'strike' && !state.units.some((e) => e.id === was[u.id].place && !e.routed));
    },
    counts: ({ force, foes, who }) => force.some((u) => who?.includes(u.id) && foes.some((e) => manhattan(e, u) <= 2)),
    picks: (look) => (wingOf(look)?.wing ?? []).map((u) => u.id).sort(),
    tasks: (look, go) => {
      const end = endFor(look);
      if (go || !end) return [];
      return look.force.flatMap((u): [Unit, Task][] => {
        if (!look.who?.includes(u.id)) return [[u, { place: look.place.id, as: 'reserve' }]];
        return look.in && !leads(look.state, u) ? [[u, { place: end.at.id, as: 'strike' }]] : [];
      });
    },
  },
  {
    // Beat them one at a time: a few keep one part of a divided enemy off, and the rest go for the other
    id: 'apart',
    name: 'beat them one at a time',
    plan: 'take',
    meets: true,
    fits: ({ place, force, foes, care, has, who }) => {
      if (has === 'apart') return force.some((u) => who?.includes(u.id)) ? 0.48 : 0;
      if (force.length < APART.army) return 0;
      const groups = groupsOf(foes, force);
      if (groups.length !== 2 || groups.some((g) => sum(g) >= sum(force))) return 0;
      const way = force.reduce((n, u) => n + manhattan(u, place), 0) / force.length;
      return between(force, groups[0]) <= way + APART.detour && sum(bodyOf(force, groups[1])) >= sum(groups[0]) * APART.odds * care ? 0.48 : 0;
    },
    begins: (look) => halvesOf(look, look.force.filter((u) => look.who?.includes(u.id))).length < 2 || (!!look.told && shareLeft(look.state, otherSide(look.side)) <= 0.5),
    counts: ({ force, foes, who }) => force.some((u) => who?.includes(u.id) && foes.some((e) => manhattan(e, u) <= 2)),
    picks: (look) => {
      const [, far] = halvesOf(look, look.force);
      return far ? bodyOf(look.force, far).map((u) => u.id).sort() : [];
    },
    tasks: (look, go) => {
      const { state, place, force, in: goes, who } = look;
      const body = force.filter((u) => who?.includes(u.id));
      const [near] = halvesOf(look, body);
      if (go || !near) return [];
      const sent = new Map<Unit, number>();
      return force.flatMap((u): [Unit, Task][] => {
        if (!who?.includes(u.id)) return [[u, { place: place.id, as: 'reserve' }]];
        const [to] = near.filter((e) => (sent.get(e) ?? 0) < APART.pack).sort((a, b) => manhattan(a, u) - manhattan(b, u) || a.hp - b.hp || (a.id < b.id ? -1 : 1));
        if (!goes || !to || leads(state, u)) return [];
        sent.set(to, (sent.get(to) ?? 0) + 1);
        return [[u, { place: to.id, as: 'strike' }]];
      });
    },
  },
  {
    // Stop in time: an attack that has spent itself holds what it has taken
    id: 'stop',
    name: 'stop in time',
    plan: 'take',
    first: true,
    done: true,
    fits: ({ state, side, foes, has, told }) => {
      if ((!told && !taken(state, side).length) || shareLeft(state, side) > 1 - 1 / STOP.lost) return 0;
      return sum(state.units.filter((u) => u.side === side && inLine(u))) < sum(foes) * (has === 'stop' ? 1 : STOP.odds) ? 1 : 0;
    },
    // (told to do it, he does it once he has lost that many, and with nothing taken he stops where he is)
    begins: ({ state, side, told }) => !told || shareLeft(state, side) <= 1 - 1 / STOP.lost,
    counts: () => false,
    tasks: ({ state, side, force }, go) =>
      !go ? [] : force.map((u) => {
        const [to] = taken(state, side).sort((a, b) => manhattan(a, u) - manhattan(b, u) || (a.id < b.id ? -1 : 1));
        return [u, to ? { place: to.id, as: 'keep' } : back(u)];
      }),
  },
  {
    // The turning movement: a part of the army marches around to a second place, and the others attack when the enemy turns to it
    id: 'turning',
    name: 'turning movement',
    plan: 'take',
    fits: (look) => {
      const { all, has } = look;
      if (has !== 'turning' && (all.length < TURNING.army)) return 0;
      return marchOf(look) ? 0.6 : 0;
    },
    begins: (look) => {
      const march = marchOf(look);
      if (!march) return false;
      // they are there, and he has turned to them: what is left before the first place is no stronger than those who go for it
      const front = look.all.filter((u) => !march.those.includes(u));
      const left = look.foes.filter((e) => manhattan(e, look.place) <= manhattan(e, march.place));
      return arrived(march, look.foes) && sum(front) >= sum(left) * look.care;
    },
    counts: (look) => {
      const march = marchOf(look);
      return !!march && arrived(march, look.foes);
    },
    picks: (look) => marchOf({ ...look, who: undefined })?.those.map((u) => u.id) ?? [],
    tasks: (look, go) => {
      const { place, all, who } = look;
      const march = marchOf(look) ?? marchOf({ ...look, who: undefined });
      if (!march) return [];
      return [...march.those.map((u): [Unit, Task] => [u, { place: march.place.id, as: 'take' }]), ...all.filter((u) => !who?.includes(u.id)).map((u): [Unit, Task] => [u, { place: place.id, as: go ? 'take' : 'reserve' }])];
    },
  },
  {
    // The assault on fortifications: a picked few go in at one spot together, and a second wave close behind them
    id: 'assault',
    name: 'assault on fortifications',
    plan: 'take',
    fits: ({ state, place, force, foes, has, who }) => {
      if (foes.filter((e) => dugIn(state, e) && manhattan(e, place) <= ASSAULT.around).length < (has === 'assault' ? 1 : ASSAULT.works)) return 0;
      if (has === 'assault') return force.some((u) => who?.includes(u.id)) ? 0.49 : 0;
      return force.length >= ASSAULT.army && onFoot(force).filter((u) => !leads(state, u)).length >= ASSAULT.wave + ASSAULT.second ? 0.49 : 0;
    },
    begins: (look) => (breachOf(look)?.hp ?? 0) <= ASSAULT.worn / look.care,
    counts: ({ force, foes, who }) => force.some((u) => !who?.includes(u.id) && off(u, foes) <= 2),
    picks: ({ state, force }) => strongest(onFoot(force).filter((u) => !leads(state, u))).slice(0, ASSAULT.wave + ASSAULT.second).map((u) => u.id),
    tasks: (look, go) => {
      const spot = breachOf(look);
      if (go && !spot) return [];
      return look.force.filter((u) => look.who?.includes(u.id)).map((u) => [u, go ? { place: spot!.at.id, as: 'strike' } : { place: look.place.id, as: 'reserve' }]);
    },
  },
  {
    // The second wall: whoever is not on the wall stands around the inside of a breach, and hits those who come through it
    id: 'ring',
    name: 'second wall behind the breach',
    plan: 'keep',
    early: 'start',
    done: true,
    fits: (look) => (look.state.scenario.walls?.side === look.side && ringOf(look).length ? 0.6 : 0),
    begins: () => false,
    counts: () => false,
    tasks: (look) => ringOf(look).map(([u, p]) => [u, back(p)]),
  },
  {
    // Cavalry takes the guns: riders charge a battery that is badly guarded, and the foot is right behind them
    id: 'charge',
    name: 'cavalry takes the guns',
    plan: 'take',
    meets: true,
    // (it takes a turn or two, and the chance is gone by the next)
    first: true,
    done: true,
    quick: true,
    fits: (look) => (chargeOf(look) ? 0.6 : 0),
    begins: () => true,
    counts: () => true,
    tasks: (look) => {
      const c = chargeOf(look);
      return c ? [...c.who, ...c.foot].map((u) => [u, { place: c.at.id, as: 'strike' }]) : [];
    },
  },
  {
    // The massed battery: all the guns fire at one spot, and the foot waits until there is a gap to go into
    id: 'battery',
    name: 'massed battery',
    fights: true,
    plan: 'take',
    fits: (look) => {
      const { state, force, foes, has } = look;
      const mark = markOf(look);
      if (!mark || !force.length) return 0;
      if (has === 'battery') return 0.495;
      if (state.scenario.turnLimit - state.turn < BATTERY.left) return 0;
      return inWorks(look).length >= BATTERY.works && gunsIn(look).length >= BATTERY.guns && force.length >= BATTERY.army && mark.soon <= BATTERY.turns && !force.some((u) => off(u, foes) <= BATTERY.apart) ? 0.495 : 0;
    },
    begins: (look) => inRange(look) && (markOf(look)?.hp ?? 0) <= BATTERY.worn / look.care,
    counts: (look) => inRange(look),
    tasks: (look, go) => {
      const { state, force, foes } = look;
      const mark = markOf(look);
      if (!mark) return [];
      const fire = gunsIn(look).map((g): [Unit, Task] => [g, { place: mark.at.id, as: 'strike' }]);
      if (!go) {
        // close beside the guns, which would not go up alone
        const given = new Set<string>();
        return [...fire, ...force.map((u): [Unit, Task] => [u, back(spotFor(state, u, u, UNIT_STATS[u.type].move, given, (p) => Math.abs(off(p, foes) - BATTERY.waits) * 10 + manhattan(p, mark.at)))])];
      }
      const wave = strongest(onFoot(force).filter((u) => !leads(state, u))).slice(0, BATTERY.wave);
      return [...fire, ...wave.map((u): [Unit, Task] => [u, { place: mark.at.id, as: 'strike' }])];
    },
  },
  {
    // The reserve strikes: the best units wait until a part of the enemy's line is worn, and then go in there together
    id: 'reserve',
    name: 'reserve strike',
    plan: 'take',
    // a general with a way of his own to keep a reserve does it that way, and whoever needs every man at the front keeps none
    fits: ({ state, side, force, foes, has, who }) => (holdsBack(state, side, force) ? 0 : has === 'reserve' ? (force.some((u) => who?.includes(u.id)) ? 0.4 : 0) : force.length >= RESERVE.army && sum(force) * (1 - 1 / RESERVE.share) >= sum(foes) ? 0.4 : 0),
    begins: (look) => stretches(look).some((s) => isWorn(look, s)),
    // (fresh men are not thrown into a fight that is being lost)
    counts: (look) => stretches(look).length > 0 && sum(look.force) >= sum(look.foes) * RESERVE.odds * look.care,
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
      return strikes(force, foes, COUNTER.pack, COUNTER.reach);
    },
  },
  {
    // Anchor the line: one end of a weaker army's line rests on what nobody rides through, and its riders stand at the other
    id: 'anchor',
    name: 'anchor the line',
    plan: 'keep',
    fits: (look) => {
      const { state, side, force, foes, has } = look;
      if (state.scenario.walls || riders(force).length < (has === 'anchor' ? 1 : ANCHOR.riders)) return 0;
      return sum(foes) > sum(state.units.filter((u) => u.side === side && inLine(u))) && openEnd(look) ? 0.6 : 0;
    },
    begins: () => false,
    counts: () => false,
    tasks: (look) => {
      const end = openEnd(look);
      if (!end) return [];
      return riders(look.force).filter((u) => !look.foes.some((e) => manhattan(e, u) <= 2)).map((u) => [u, { place: end.id, as: 'help' }]);
    },
  },
  {
    // The double envelopment: the middle of the line gives ground, and the wings close behind whoever follows it
    id: 'envelop',
    name: 'double envelopment',
    plan: 'keep',
    trap: true,
    early: 'start',
    able: ({ force, foes }) => foes.length > 0 && onFoot(force).length >= ENVELOP.foot,
    fits: (look) => {
      const { state, side, force, foes, care, has, who } = look;
      if (state.scenario.walls || !foes.length) return 0;
      if (has === 'envelop') {
        if (!force.some((u) => who?.includes(u.id)) || force.length < ENVELOP.foot) return 0;
        return state.designs?.[side]?.strategy?.go && !inRing(look).length ? 0 : 0.65;
      }
      const foot = onFoot(force);
      if (foot.length < ENVELOP.foot || riders(force).length < ENVELOP.riders || riders(force).length <= riders(foes).length || sum(oursInLine(state, side)) < sum(foes) * ENVELOP.odds * care || !foot.some((u) => off(u, foes) <= ENVELOP.reach)) return 0;
      const { along } = ranks(look);
      const ours = onFoot(oursInLine(state, side)).map((u) => along(postOf(u))); // the whole line, with those who stay with a place
      const his = (onFoot(foes).length ? onFoot(foes) : foes).map(along); // his riders on the wings make his line no longer
      return Math.max(...ours) - Math.min(...ours) >= Math.max(...his) - Math.min(...his) + ENVELOP.longer ? 0.65 : 0;
    },
    begins: (look) => sum(comeIn(look)) >= sum(look.foes) / ENVELOP.part,
    counts: () => false,
    picks: (look) => {
      const { row } = ranks(look);
      const n = Math.max(1, Math.floor(row.length / ENVELOP.middle));
      // where it is the weakest already, with somebody on either side: that is where an enemy who looks for a thin spot comes
      const spots = Array.from({ length: row.length - n - 1 }, (_, i) => row.slice(i + 1, i + 1 + n));
      const off = (at: number) => Math.abs(at + 1 + (n - 1) / 2 - (row.length - 1) / 2);
      const [best] = spots.map((those, i) => ({ those, i })).sort((a, b) => sum(a.those) - sum(b.those) || off(a.i) - off(b.i));
      return best.those.map((u) => u.id);
    },
    tasks: (look, go) => {
      const { state, side, force, foes, who } = look;
      const middle = force.filter((u) => who?.includes(u.id));
      const was = gaveBy(state, side);
      // his riders first: until they are gone nobody gets round behind him
      const ride = strikes(riders(force), riders(foes), ENVELOP.pack, ENVELOP.clear);
      const pushed = go || middle.some((u) => was?.[u.id]?.as === 'back' || off(u, foes) <= ENVELOP.pushed);
      if (!pushed || !onFoot(force).length) return ride;
      const { away } = ranks(look);
      const given = new Set<string>();
      const goes = middle.flatMap((u): [Unit, Task][] => {
        // who can give ground in good order does it by itself when he comes, and stays where it has got to
        if (can(u.type, 'givesGround')) return u.x === postOf(u).x && u.y === postOf(u).y ? [] : [[u, back(u)]];
        const to = { x: postOf(u).x + away.x * ENVELOP.gives, y: postOf(u).y + away.y * ENVELOP.gives };
        return [[u, back(spotFor(state, u, postOf(u), ENVELOP.gives, given, (p) => manhattan(p, to)))]];
      });
      if (!go) return [...goes, ...ride];
      const into = inRing(look);
      // the riders close it at the back: those of his on foot who came in last, and whoever is close behind them
      const caught = onFoot(foes).filter((e) => into.includes(e) || off(e, into) <= ENVELOP.tail);
      const depth = (e: Unit) => e.x * away.x + e.y * away.y;
      const last = [...(caught.length ? caught : into)].sort((a, b) => depth(a) - depth(b) || (a.id < b.id ? -1 : 1)).slice(0, Math.max(1, Math.ceil(riders(force).length / 2)));
      const wings = force.filter((u) => !middle.includes(u));
      // and those of the middle who have gone back turn around and strike whoever is upon them
      const gone = middle.filter((u) => was?.[u.id]?.as === 'back' || was?.[u.id]?.as === 'strike' || manhattan(u, postOf(u)) > 0);
      const busy = new Set(ride.map(([u]) => u));
      return [...ride, ...goes.filter(([u]) => !gone.includes(u)), ...strikes(gone, into, ENVELOP.pack, ENVELOP.into), ...strikes(onFoot(wings), into, ENVELOP.pack), ...strikes(riders(wings).filter((u) => !busy.has(u)), last, ENVELOP.pack)];
    },
  },
  {
    // The feigned retreat: a few riders show themselves and fall back, and the others wait for whoever comes after them
    id: 'feint',
    name: 'feigned retreat',
    plan: 'keep',
    trap: true,
    early: 'start',
    able: (look) => look.foes.length > 0 && look.force.length > (look.who ? look.force.filter((u) => look.who!.includes(u.id)).length : lightest(look).length),
    fits: (look) => {
      const { state, side, force, foes, has, who } = look;
      const fit = 0.62 * drawnOut(state, side); // the surer he is, the better
      if (state.scenario.walls || !foes.length || !fit) return 0;
      if (has === 'feint') return force.some((u) => who?.includes(u.id)) && force.some((u) => !who?.includes(u.id)) && !(state.designs?.[side]?.strategy?.go && !followed(look).length) ? fit : 0;
      const out = lightest(look);
      return force.length >= FEINT.force && out.length >= FEINT.riders && out.some((u) => off(u, foes) <= FEINT.reach) ? fit : 0;
    },
    begins: (look) => followed(look).length > 0,
    counts: () => false,
    picks: (look) => lightest(look).map((u) => u.id),
    tasks: (look, go) => {
      const { state, force, foes, who } = look;
      const out = force.filter((u) => who?.includes(u.id));
      const others = force.filter((u) => !who?.includes(u.id));
      const given = new Set<string>();
      if (!go)
        return out.map((u) => {
          const to = nearestOf(riders(foes), u) ?? nearestOf(foes, u)!;
          const p = spotFor(state, u, to, FEINT.shows, given, (q) => Math.abs(manhattan(q, to) - FEINT.shows) * 10 + Math.max(0, FEINT.shows - off(q, foes)) * 10 + manhattan(q, u) / 2);
          return [u, { place: `${p.x},${p.y}`, as: 'bait' }];
        });
      return [
        ...out.map((u): [Unit, Task] => {
          const by = nearestOf(others, u)!;
          return [u, back(spotFor(state, u, by, 3, given, (p) => -off(p, foes)))];
        }),
        ...strikes(others, followed(look), FEINT.pack),
      ];
    },
  },
  {
    // Strike an army halfway over a river: those who are over are beaten while the others cannot help them
    id: 'river',
    name: 'strike an army halfway over a river',
    plan: 'keep',
    early: 'moment',
    able: (look) => !!banks(look),
    fits: (look) => {
      const { state, side, force, foes, care, has } = look;
      if (state.scenario.walls || force.length < (has === 'river' ? 1 : RIVER.force)) return 0;
      const there = banks(look);
      if (!there) return 0;
      // once begun, it goes on until he has his whole army over and more than one crossing behind it, or is too strong for us
      if (has === 'river' && state.designs?.[side]?.strategy?.go)
        return there.over.length && sum(force) >= sum(there.over) * RIVER.still * care && (there.beyond.length || crossingsHeld(look) < RIVER.crossings) ? 0.8 : 0;
      return there.beyond.length && sum(there.over) <= sum(foes) / RIVER.over ? 0.8 : 0;
    },
    begins: (look) => {
      const { over } = banks(look)!;
      return over.length > 0 && sum(look.force) >= sum(over) * RIVER.odds * look.care;
    },
    counts: () => false,
    tasks: (look, go) => (go ? strikes(look.force, banks(look)!.over, RIVER.pack) : []),
  },
  {
    // The delay: the weaker army holds a line until the enemy is about to close with it, and falls back to the next one
    id: 'delay',
    name: 'delay',
    plan: 'keep',
    early: 'start',
    able: ({ state, side }) => kept(state, side).length > 0,
    fits: ({ state, side, force, foes, has, care }) => {
      if (state.scenario.walls || !kept(state, side).length || !winsOnTime(state, side)) return 0;
      const on = has === 'delay';
      if (sum(oursInLine(state, side)) > sum(foes) * (on ? 1 : DELAY.odds) * care) return 0;
      const front = force.filter((u) => {
        const to = behind(state, side, u)!;
        return manhattan(u, to) > DELAY.front && off(u, foes) < off(to, foes);
      });
      return (on ? force.length > 0 : front.length >= DELAY.force) ? 0.7 : 0;
    },
    begins: () => false,
    counts: () => false,
    tasks: ({ state, side, force, foes }) => {
      const given = new Set<string>();
      const was = gaveBy(state, side);
      // the half that is nearest to him goes back past the others, who hold: next turn they are the nearest
      const pressed = force.filter((u) => manhattan(u, behind(state, side, u)!) > DELAY.stand && off(u, foes) <= DELAY.near).sort((a, b) => off(a, foes) - off(b, foes) || (a.id < b.id ? -1 : 1));
      const goes = pressed.slice(0, Math.ceil(pressed.length / 2));
      return force.flatMap((u): [Unit, Task][] => {
        const to = behind(state, side, u)!;
        const gone = was?.[u.id]?.as === 'back';
        if (goes.includes(u))
          return [[u, back(spotFor(state, u, u, DELAY.gives, given, (p) => Math.abs(manhattan(p, to) - Math.max(DELAY.stand, manhattan(u, to) - DELAY.gives)) - coverAt(state, p.x, p.y) / 10))]];
        if (!gone) return []; // still at its post
        given.add(`${u.x},${u.y}`);
        return [[u, back(u)]];
      });
    },
  },
  {
    // Keep out of reach, the "fleet in being": the weaker army keeps out of reach, and near enough to be a danger
    id: 'being',
    name: 'keep out of reach',
    plan: 'keep',
    early: 'start',
    fits: ({ state, side, force, foes, has, care }) => {
      if (state.scenario.walls || !foes.length || kept(state, side).length || !winsOnTime(state, side)) return 0;
      const on = has === 'being';
      return force.length >= (on ? 1 : BEING.force) && sum(oursInLine(state, side)) <= sum(foes) * (on ? 1 : BEING.odds) * care ? 0.7 : 0;
    },
    begins: () => false,
    counts: () => false,
    tasks: (look) => {
      const { state, side, force, foes } = look;
      const given = new Set<string>();
      const was = gaveBy(state, side);
      const [refuge, raid] = [refugeOf(look), raidOf(look)];
      return force.flatMap((u): [Unit, Task][] => {
        if (raid?.those.includes(u)) return [[u, { place: raid.at.id, as: 'strike' }]];
        if (off(u, foes) <= BEING.near) return [[u, back(spotFor(state, u, u, BEING.gives, given, (p) => -off(p, foes) + (refuge ? manhattan(p, refuge) / 2 : 0) - coverAt(state, p.x, p.y) / 10))]];
        if (was?.[u.id]?.as !== 'back') return [];
        given.add(`${u.x},${u.y}`);
        return [[u, back(u)]];
      });
    },
  },
  {
    // The converging advance: a column goes round while the others wait before the place, and both go in together
    id: 'converge',
    name: 'converging advance',
    plan: 'take',
    fits: (look) => {
      const { force, foes, has, who } = look;
      if (has === 'converge') return force.some((u) => who?.includes(u.id)) ? 0.47 : 0;
      if (force.length < CONVERGE.army || !foes.length || riders(force).length >= FLANK.riders || force.some((u) => off(u, foes) <= CONVERGE.met)) return 0;
      return columnOf(look) ? 0.47 : 0;
    },
    begins: ({ state, side, force, foes, who }) => {
      const was = gaveBy(state, side);
      const column = force.filter((u) => who?.includes(u.id));
      const there = (u: Unit): boolean => {
        const [x, y] = (was?.[u.id]?.place ?? '').split(',').map(Number);
        return manhattan(u, { x, y }) <= CONVERGE.there; // (never so for one that has not been sent yet)
      };
      return column.every(there) || column.some((u) => off(u, foes) <= CONVERGE.met);
    },
    counts: () => true,
    picks: (look) => columnOf(look)?.those.map((u) => u.id).sort() ?? [],
    tasks: (look, go) => {
      const { state, side, place, force, who } = look;
      if (go) return [];
      const column = force.filter((u) => who?.includes(u.id));
      const was = state.designs?.[side]?.strategy?.id === 'converge' ? gaveBy(state, side) : undefined;
      const to = columnOf(look)?.to;
      const given = new Set<string>();
      return force.flatMap((u): [Unit, Task][] => {
        if (!column.includes(u)) return [[u, { place: place.id, as: 'reserve' }]];
        const before = was?.[u.id];
        if (before?.as === 'bait') return [[u, before]];
        if (!to) return [];
        const p = spotFor(state, u, to, CONVERGE.there, given, (q) => manhattan(q, to));
        return [[u, { place: `${p.x},${p.y}`, as: 'bait' }]];
      });
    },
  },
  {
    // Reconnaissance in force: a few go up to an enemy who waits, and find out what he is up to before the army goes in
    id: 'recon',
    name: 'reconnaissance in force',
    plan: 'take',
    done: true,
    fits: (look) => {
      const { state, side, force, foes, has, who } = look;
      if (has === 'recon') return foes.length && force.some((u) => who?.includes(u.id)) && !state.designs?.[side]?.strategy?.go ? 0.46 : 0;
      if (look.in || force.length < RECON.army || !foes.length || force.some((u) => off(u, foes) <= RECON.shows)) return 0;
      return sum(foes) >= sum(force) * RECON.odds && foes.filter((e) => dugIn(state, e)).length * 2 < foes.length ? 0.46 : 0;
    },
    begins: ({ force, foes, who }) => force.some((u) => who?.includes(u.id) && off(u, foes) <= RECON.shows),
    counts: () => true,
    picks: ({ state, force }) => strongest(force.filter((u) => !leads(state, u))).reverse().slice(0, RECON.scouts).map((u) => u.id),
    tasks: ({ state, force, foes, who }, go) => {
      if (go || !foes.length) return []; // (who may do nothing else is asked even when nobody is left to look at)
      const given = new Set<string>();
      return force.filter((u) => who?.includes(u.id)).map((u) => {
        const to = nearestOf(foes, u)!;
        const p = spotFor(state, u, to, RECON.shows, given, (q) => Math.abs(manhattan(q, to) - RECON.shows) * 10 + manhattan(q, u) / 2);
        return [u, { place: `${p.x},${p.y}`, as: 'bait' }];
      });
    },
  },
  {
    // Drawing the defenders off: a few show themselves and run, and the others go in when those who keep the place have gone after them
    id: 'draw',
    name: 'draw the defenders off',
    plan: 'take',
    trap: true,
    fits: (look) => {
      const { state, side, force, foes, care, has, who } = look;
      if (has === 'draw') return force.some((u) => who?.includes(u.id)) || state.designs?.[side]?.strategy?.go ? 0.52 : 0;
      const guards = guardsOf(look);
      if (force.length < DRAW.army || guards.length < DRAW.least || guards.filter((e) => dugIn(state, e)).length * 2 >= guards.length) return 0;
      const them = { ...look, who: decoysOf(look).map((u) => u.id) };
      return sum(force) < sum(foes) * DRAW.most * care && sum(waiting(them)) < sum(guards) * DRAW.odds * care ? 0.52 : 0;
    },
    // (told to do it, he shows himself first, even if he could just go in)
    begins: (look) => (!look.told || look.force.some((u) => look.who?.includes(u.id) && off(u, look.foes) <= DRAW.shows)) && sum(waiting(look)) >= sum(guardsOf(look)) * DRAW.odds * look.care,
    counts: ({ force, foes, who }) => force.some((u) => who?.includes(u.id) && off(u, foes) <= DRAW.shows),
    picks: (look) => decoysOf(look).map((u) => u.id),
    tasks: (look, go) => {
      const { state, place, force, foes, who } = look;
      if (go) return [];
      const others = force.filter((u) => !who?.includes(u.id));
      const guards = guardsOf(look);
      const given = new Set<string>();
      return force.map((u): [Unit, Task] => {
        if (!who?.includes(u.id)) return [u, { place: place.id, as: 'reserve' }];
        // with one of them after him he runs, back to the others; or else he shows himself where they are the farthest from
        if (off(u, foes) <= DRAW.chased || !guards.length) return [u, back(spotFor(state, u, u, UNIT_STATS[u.type].move, given, (p) => -Math.min(6, off(p, foes)) * 10 + off(p, others)))];
        const p = spotFor(state, u, nearestOf(guards, u)!, DRAW.shows + 1, given, (q) => Math.abs(off(q, foes) - DRAW.shows) * 10 - Math.min(6, off(q, others)) + manhattan(q, u) / 2);
        return [u, { place: `${p.x},${p.y}`, as: 'bait' }];
      });
    },
  },
  {
    // The diversion: a few threaten a second place, and the others go for the first when he has sent help to it
    id: 'divert',
    name: 'diversion',
    plan: 'take',
    trap: true,
    able: (look) => !!diversionOf(look),
    fits: (look) => {
      const { state, side, all, foes, care, has } = look;
      const d = diversionOf(look);
      // (whoever has to have them all takes the second one, and doesn't only threaten it)
      if (!d || state.scenario.walls || state.scenario.needsAll?.includes(side)) return 0;
      if (has === 'divert') return d.front.length ? 0.53 : 0;
      if (all.length < DIVERT.army || sum(all) < sum(foes) * DIVERT.rest * care) return 0;
      // it takes time, and that is the enemy's while more are still to come for him than for us
      const [his, ours] = [otherSide(side), side].map((whose) => sum(comingFor(state, side, whose).map((c) => c.u)));
      if (his > ours) return 0;
      // whoever can go straight in has no need of it
      return sum(d.front) < sum(d.left) * DIVERT.odds * care ? 0.53 : 0;
    },
    begins: (look) => {
      const d = diversionOf(look);
      return !!d && (isComing({ ...look, foes: d.left }) || (shown(d) && sum(d.front) >= sum(d.left) * DIVERT.odds * look.care));
    },
    counts: () => true, // they may never get there
    picks: (look) => (diversionOf({ ...look, who: undefined })?.those ?? []).map((u) => u.id),
    tasks: (look, go) => {
      const { state, place, foes } = look;
      const d = diversionOf(look);
      // with nobody left to threaten, all of them go in
      if (!d) return look.all.map((u): [Unit, Task] => [u, { place: place.id, as: 'take' }]);
      const given = new Set<string>();
      return [
        // (they keep it up when the others go in, or he would only turn back)
        ...(go ? fallUpon : (_: Look, those: Unit[], or: (u: Unit) => Task) => those.map((u): [Unit, Task] => [u, or(u)]))(look, d.those, (u) => {
          const p = spotFor(state, u, d.at, DIVERT.shows, given, (q) => Math.abs(manhattan(q, d.at) - DIVERT.shows) * 5 + Math.max(0, DIVERT.clear - off(q, foes)) * 10 + manhattan(q, u) / 2);
          return { place: `${p.x},${p.y}`, as: 'bait' };
        }),
        ...d.front.map((u): [Unit, Task] => [u, { place: place.id, as: go ? 'take' : 'reserve' }]),
      ];
    },
  },
  {
    // Go past the strong point: a few watch a place that is too strong, and the others go for another one
    id: 'past',
    name: 'go past the strong point',
    plan: 'take',
    done: true,
    able: (look) => !!wayPast(look),
    fits: (look) => {
      const { state, side, place, all, foes, care, has } = look;
      if (state.scenario.walls || state.scenario.needsAll?.includes(side) || !wayPast(look)) return 0;
      const holding = sum(foes.filter((e) => manhattan(e, place) <= PAST.holds));
      if (sum(all) >= holding * PAST.odds * care) return 0;
      return has === 'past' || (all.length >= PAST.army) ? 0.57 : 0;
    },
    begins: () => true,
    counts: () => true,
    picks: (look) => (wayPast({ ...look, who: undefined })?.watch ?? []).map((u) => u.id),
    tasks: (look) => {
      const way = wayPast(look);
      if (!way) return look.all.map((u): [Unit, Task] => [u, { place: look.place.id, as: 'take' }]);
      return [...way.watch.map((u): [Unit, Task] => [u, { place: look.place.id, as: 'reserve' }]), ...way.those.map((u): [Unit, Task] => [u, { place: way.at.id, as: 'take' }])];
    },
  },
  {
    // Appear behind him: a few riders go far around, and strike from behind when he is in the fight in front
    id: 'behind',
    name: 'appear behind the enemy',
    plan: 'take',
    fits: (look) => {
      const { state, force, foes, has, who } = look;
      if (state.scenario.walls || foes.length < (has === 'behind' ? 1 : BEHIND.foes)) return 0;
      if (has === 'behind') return look.at && force.some((u) => who?.includes(u.id)) && force.some((u) => !who?.includes(u.id)) ? 0.51 : 0;
      const quick = riders(force).filter((u) => !leads(state, u));
      return force.length >= BEHIND.army && quick.length >= BEHIND.riders && force.length - quick.length >= BEHIND.riders && rearOf(look) ? 0.51 : 0;
    },
    able: (look) => riders(look.force).some((u) => !leads(look.state, u)) && (!!look.at || !!rearOf(look)),
    spot: rearOf,
    begins: ({ force, foes, who, at }) => {
      const [round, front] = [force.filter((u) => who?.includes(u.id)), force.filter((u) => !who?.includes(u.id))];
      return !!at && round.some((u) => manhattan(u, at) <= BEHIND.there) && front.filter((u) => off(u, foes) <= BEHIND.near).length >= BEHIND.met;
    },
    counts: ({ force, who, at }) => !!at && force.some((u) => who?.includes(u.id) && manhattan(u, at) <= BEHIND.there),
    picks: ({ state, force }) =>
      riders(force)
        .filter((u) => !leads(state, u))
        .sort((a, b) => UNIT_STATS[b.type].move - UNIT_STATS[a.type].move || (a.id < b.id ? -1 : 1))
        .slice(0, BEHIND.riders)
        .map((u) => u.id),
    tasks: ({ state, force, foes, who, at }, go) => {
      const round = force.filter((u) => who?.includes(u.id));
      if (go || !at) return strikes(round, foes, BEHIND.riders);
      const given = new Set<string>();
      return round.map((u): [Unit, Task] => {
        const p = spotFor(state, u, at, BEHIND.there, given, (q) => manhattan(q, at) - Math.min(BEHIND.far, off(q, foes)) * 2);
        return [u, { place: `${p.x},${p.y}`, as: 'bait' }];
      });
    },
  },
  {
    // Exploit a success: the attack has worked, and the fresh units go straight on before he can form a new line
    id: 'exploit',
    name: 'exploit a success',
    plan: 'take',
    meets: true,
    quick: true,
    done: true,
    fits: (look) => {
      const { state, side, force, foes, care, has } = look;
      if (state.scenario.walls || !foes.length) return 0;
      const fresh = freshOf(force);
      if (has === 'exploit') return fresh.length ? 0.61 : 0;
      const left = shareLeft(state, otherSide(side));
      // (with everybody fresh there is nobody to relieve, and with nobody lost, no success)
      if (fresh.length < EXPLOIT.fresh || fresh.length === force.length || left > EXPLOIT.left || shareLeft(state, side) <= left) return 0;
      return sum(fresh) >= sum(foes) * EXPLOIT.odds * care && sum(freshOf(foes)) < sum(fresh) ? 0.61 : 0;
    },
    begins: () => true,
    counts: () => false,
    tasks: ({ place, force, foes }) => {
      const fresh = freshOf(force);
      const first = strikes(fresh, foes, EXPLOIT.pack);
      const sent = new Set(first.map(([u]) => u));
      return [...first, ...force.filter((u) => !sent.has(u)).map((u): [Unit, Task] => [u, { place: place.id, as: fresh.includes(u) ? 'take' : 'reserve' }])];
    },
  },
  {
    // Hammer and anvil: a few stand across his way out, and the others drive him onto them
    id: 'anvil',
    name: 'hammer and anvil',
    fights: true,
    plan: 'take',
    fits: (look) => {
      const { state, force, foes, care, has, who } = look;
      if (state.scenario.walls || !foes.length) return 0;
      if (has === 'anvil') return look.at && force.some((u) => who?.includes(u.id)) && force.some((u) => !who?.includes(u.id)) ? 0.515 : 0;
      return force.length >= ANVIL.army && foes.length >= ANVIL.foes && sum(force) >= sum(foes) * ANVIL.odds * care && foes.filter((e) => dugIn(state, e)).length * 2 < foes.length && rearOf(look) ? 0.515 : 0;
    },
    able: (look) => (!!look.at || !!rearOf(look)) && look.force.length >= ANVIL.share,
    spot: rearOf,
    begins: (look) => {
      const { force, who, at } = look;
      const those = force.filter((u) => who?.includes(u.id));
      return !!at && (isComing(look) || those.filter((u) => manhattan(u, at) <= ANVIL.there).length * 2 >= those.length);
    },
    counts: () => true, // they may never get there
    picks: ({ state, force }) =>
      force
        .filter((u) => !leads(state, u))
        .sort((a, b) => UNIT_STATS[b.type].move - UNIT_STATS[a.type].move || sum([b]) - sum([a]) || (a.id < b.id ? -1 : 1))
        .slice(0, Math.floor(force.length / ANVIL.share))
        .map((u) => u.id),
    tasks: (look, go) => {
      const { state, place, force, foes, who, at } = look;
      const fallen = new Map(go ? fallUpon(look, force.filter((u) => who?.includes(u.id)), (u) => ({ place: u.id, as: 'bait' })).filter(([, t]) => t.as === 'strike') : []);
      if (!at) return force.map((u): [Unit, Task] => [u, { place: place.id, as: 'take' }]);
      const given = new Set<string>();
      return force.map((u): [Unit, Task] => {
        if (!who?.includes(u.id)) return [u, { place: place.id, as: go ? 'take' : 'reserve' }];
        const now = fallen.get(u);
        if (now) return [u, now];
        // (an army that is not much stronger than he is needs them in the fight first)
        if (sum(force) < sum(foes) * ANVIL.odds && !isJoined(look)) return [u, { place: place.id, as: 'reserve' }];
        const p = spotFor(state, u, at, ANVIL.there, given, (q) => manhattan(q, at) - coverAt(state, q.x, q.y) / 2);
        return [u, { place: `${p.x},${p.y}`, as: 'bait' }];
      });
    },
  },
  {
    // Send his elephants back at him: whoever can throw goes for them, and the others wait until they have run
    id: 'elephants',
    name: 'send his elephants back at him',
    plan: 'take',
    first: true,
    done: true,
    able: ({ foes, has }) => has === 'elephants' || beasts(foes).length > 0,
    fits: ({ state, force, foes, has }) => {
      const men = throwers(force);
      if (state.scenario.walls || men.length < (has === 'elephants' ? 1 : BEASTS.throwers)) return 0;
      // (a single one is no danger to a line)
      const his = beasts(foes);
      return his.length >= (has === 'elephants' ? 1 : BEASTS.least) && his.some((e) => off(e, men) <= BEASTS.reach) ? 0.6 : 0;
    },
    // (when the last of them has run it is over, and something else is picked)
    begins: () => false,
    counts: () => true,
    tasks: ({ place, force, foes }, go) => {
      if (go) return [];
      const first = strikes(throwers(force), beasts(foes), BEASTS.pack, BEASTS.reach);
      const sent = new Set(first.map(([u]) => u));
      return [...first, ...force.filter((u) => !sent.has(u)).map((u): [Unit, Task] => [u, { place: place.id, as: 'reserve' }])];
    },
  },
  {
    // Ambush the help: a part of the army attacks what he will want to save, and the others are waiting for those who come to save it
    id: 'help',
    name: 'ambush the help',
    plan: 'take',
    trap: true,
    done: true,
    able: (look) => !!look.at || !!helpFor(look),
    fits: (look) => {
      const { state, force, foes, has, who } = look;
      if (state.scenario.walls) return 0;
      if (has === 'help') return look.at && force.some((u) => who?.includes(u.id)) && force.some((u) => !who?.includes(u.id)) ? 0.58 : 0;
      const there = helpFor(look);
      if (!there || force.length < HELP_COMES.army || sum(there.help) < sum(foes) / HELP_COMES.part) return 0;
      return sum(force) >= sum(there.held) * HELP_COMES.odds * look.care * 2 ? 0.58 : 0;
    },
    spot: (look) => helpFor(look)?.at,
    begins: ({ foes, at, place }) => !!at && foes.some((e) => manhattan(e, at) <= HELP_COMES.met && manhattan(e, place) > HELP_COMES.holds),
    counts: () => true,
    // (those who are nearest attack the place, as many as it takes, and the others wait)
    picks: (look) => {
      const need = sum(helpFor(look)?.held ?? []) * HELP_COMES.odds * look.care;
      const near = [...look.force].sort((a, b) => manhattan(a, look.place) - manhattan(b, look.place) || (a.id < b.id ? -1 : 1));
      let n = 0;
      for (let has = 0; n < near.length - 1 && has < need; n++) has += sum([near[n]]);
      return near.slice(n).map((u) => u.id);
    },
    tasks: ({ state, place, force, foes, who, at }, go) => {
      const given = new Set<string>();
      const wait = force.filter((u) => who?.includes(u.id));
      const first = go && at ? strikes(wait, foes.filter((e) => manhattan(e, place) > HELP_COMES.holds && manhattan(e, at) <= HELP_COMES.far / 2), HELP_COMES.pack) : [];
      const sent = new Set(first.map(([u]) => u));
      return [
        ...first,
        ...force.filter((u) => !sent.has(u)).map((u): [Unit, Task] => {
          if (go || !at || !wait.includes(u)) return [u, { place: place.id, as: 'take' }];
          const p = spotFor(state, u, at, HELP_COMES.waits, given, (q) => manhattan(q, at) - coverAt(state, q.x, q.y));
          return [u, { place: `${p.x},${p.y}`, as: 'bait' }];
        }),
      ];
    },
  },
  {
    // His army first: with time enough and the stronger army, he goes for the enemy, and the place falls to him afterwards
    id: 'army',
    name: 'his army first',
    plan: 'take',
    done: true,
    fits: ({ state, side, place, force, foes, care, has }) => {
      const left = state.scenario.turnLimit - state.turn;
      if (state.scenario.walls || state.scenario.needsAll?.includes(side) || !foes.length || left < (has === 'army' ? ARMY.last : ARMY.left)) return 0;
      if (has === 'army') return sum(force) >= sum(foes) ? 0.39 : 0;
      if (force.length < ARMY.army || sum(force) < sum(foes) * ARMY.odds * care) return 0;
      const away = foes.filter((e) => manhattan(e, place) > ARMY.holds && !dugIn(state, e));
      return sum(away) * 2 > sum(foes) ? 0.39 : 0;
    },
    begins: () => true,
    counts: () => true,
    tasks: ({ force, foes }) => strikes(force, foes, ARMY.pack),
  },
  {
    // Forcing a crossing: a few threaten one crossing, and the mass goes over at another
    id: 'crossing',
    name: 'force a crossing',
    fights: true,
    plan: 'take',
    done: true,
    able: (look) => !!crossingsFor(look),
    fits: (look) => {
      const { state, force, foes, has } = look;
      if (!foes.length || state.scenario.walls || !force.length) return 0;
      const at = river(look);
      if (!at) return 0;
      // it is done when half of the army is over
      if (has === 'crossing') return at.near.length > at.over.length && crossingsFor(look) ? 0.9 : 0;
      if (force.length < CROSS.army || at.over.length > (at.near.length + at.over.length) / CROSS.over || !foes.some((e) => at.far.has(key(e.x, e.y)))) return 0;
      return crossingsFor(look) ? 0.9 : 0;
    },
    spot: (look) => crossingsFor(look)?.here[0],
    begins: (look) => {
      const ways = crossingsFor(look)!;
      return sum(look.force.filter((u) => !look.who?.includes(u.id))) >= sum(look.foes.filter((e) => off(e, ways.here) <= CROSS.guards)) * CROSS.odds * look.care;
    },
    counts: (look) => look.force.some((u) => look.who?.includes(u.id) && off(u, crossingsFor(look)!.there) <= CROSS.shows + 1),
    // the ones who are nearest to the other crossing
    picks: (look) => {
      const { there } = crossingsFor(look)!;
      return look.force.filter((u) => !leads(look.state, u)).sort((a, b) => off(a, there) - off(b, there) || (a.id < b.id ? -1 : 1)).slice(0, Math.floor(look.force.length / CROSS.share)).map((u) => u.id);
    },
    tasks: (look, go) => {
      const { state, place, force, foes, who } = look;
      const { here, there } = crossingsFor(look)!;
      const { far, over } = river(look)!;
      const given = new Set<string>();
      const spot = (u: Unit, from: Point, reach: number, score: (p: Point) => number): Task => {
        const p = spotFor(state, u, from, reach, given, score);
        return { place: `${p.x},${p.y}`, as: 'bait' };
      };
      const noisy = (u: Unit): Task => spot(u, nearestOf(there, u)!, CROSS.shows + 1, (p) => (far.has(key(p.x, p.y)) || there.some((t) => t.x === p.x && t.y === p.y) ? 100 : 0) + Math.abs(off(p, there) - CROSS.shows) * 10 - coverAt(state, p.x, p.y));
      if (!go) return force.map((u) => [u, who?.includes(u.id) ? noisy(u) : { place: place.id, as: 'reserve' }]);
      return force.map((u): [Unit, Task] => {
        const across = over.includes(u);
        if (!across && who?.includes(u.id)) return [u, noisy(u)];
        // the first ones over take the best cover there is, and the others come up beside them
        return [u, spot(u, nearestOf(here, u)!, CROSS.holds + 1, (p) => (far.has(key(p.x, p.y)) ? 0 : 100) - coverAt(state, p.x, p.y) * (across ? 3 : 1) + Math.abs(off(p, here) - (across ? CROSS.holds : 1)) - Math.min(3, off(p, foes)))];
      });
    },
  },
  {
    // Shifts on the wall: the worn ones on it change places with fresh ones from inside the city
    id: 'shifts',
    name: 'shifts on the wall',
    plan: 'keep',
    early: 'moment',
    fits: (look) => {
      const { state, side, has } = look;
      if (state.scenario.walls?.side !== side) return 0;
      const men = garrison(look);
      const up = men.filter((u) => onWall(state, u)).length;
      return up > 0 && (has === 'shifts' || (men.length >= SHIFTS.foot && up < men.length)) ? 0.5 : 0;
    },
    begins: () => false,
    counts: () => false,
    tasks: (look) => {
      const { state, side, foes } = look;
      const homes = kept(state, side);
      const was = state.designs?.[side]?.strategy?.id === 'shifts' ? gaveBy(state, side) ?? {} : {};
      const men = garrison(look);
      const given = new Set<string>();
      const spot = (as: 'back' | 'bait', p: Point): Task => ({ place: `${p.x},${p.y}`, as });
      const rest = (u: Unit): Task => spot('bait', spotFor(state, u, u, SHIFTS.behind + 1, given, (p) => (onWall(state, p) ? 100 : 0) + (homes.length ? off(p, homes) : 0) / 4 - Math.min(SHIFTS.behind, off(p, foes)) * 5));
      const up = men.filter((u) => onWall(state, u));
      const tasks = new Map<Unit, Task>();
      // who took over a stretch keeps it, and who gave one up rests as long as somebody else is on it
      for (const u of men) {
        const before = was[u.id];
        const at = postOf(u);
        if (onWall(state, u) && before?.as === 'back') tasks.set(u, spot('back', u));
        else if (!onWall(state, u) && before?.as === 'bait' && u.hp <= SHIFTS.worn && up.some((v) => v.x === at.x && v.y === at.y)) tasks.set(u, rest(u));
      }
      const fresh = men.filter((u) => !onWall(state, u) && !tasks.has(u) && off(u, foes) > 1);
      const worn = up.filter((u) => u.hp <= SHIFTS.worn).sort((a, b) => a.hp - b.hp || (a.id < b.id ? -1 : 1));
      for (const u of worn.slice(0, Math.ceil(up.length / SHIFTS.share))) {
        const turns = (v: Unit) => Math.ceil(manhattan(v, u) / UNIT_STATS[v.type].move);
        const [v] = fresh.filter((w) => w.hp >= u.hp + SHIFTS.gain && turns(w) <= SHIFTS.turns && isFinite(groundAt(state, u.x, u.y).cost[w.type])).sort((a, b) => turns(a) - turns(b) || sum([b]) - sum([a]) || (a.id < b.id ? -1 : 1));
        if (!v) continue;
        fresh.splice(fresh.indexOf(v), 1);
        // (he holds the wall until the other one is near enough to take his place in the same turn)
        tasks.set(v, spot('back', u));
        if (turns(v) <= 1) tasks.set(u, rest(u));
      }
      return [...tasks];
    },
  },
  {
    // The center and one wing: the strongest go for the middle of his line and a wing for one end of it, at the same time
    id: 'center',
    name: 'center and one wing',
    plan: 'take',
    fits: (look) => {
      const { state, force, foes, care, has, who } = look;
      if (has === 'center') return force.some((u) => who?.includes(u.id)) ? 0.44 : 0;
      if (force.length < CENTER.army || riders(force).length >= FLANK.riders || !foes.length || sum(force) < sum(foes) * CENTER.least) return 0;
      // (who is strong enough to keep a reserve does that instead)
      if (sum(force) * (1 - 1 / RESERVE.share) >= sum(foes)) return 0;
      const spots = twoSpots(look);
      if (!spots || spots.hp <= CENTER.worn / care) return 0;
      const wing = wingTo(look, spots.end);
      const middle = strongest(force.filter((u) => !wing.includes(u) && !leads(state, u))).slice(0, Math.ceil(force.length / CENTER.middle));
      return sum(wing) >= spots.strong[0] * CENTER.odds * care && sum(middle) >= spots.strong[1] * CENTER.odds * care ? 0.44 : 0;
    },
    begins: (look) => {
      const spots = twoSpots(look);
      return !spots || spots.hp <= CENTER.worn / look.care;
    },
    counts: ({ force, foes }) => force.some((u) => off(u, foes) <= 1),
    picks: (look) => {
      const spots = twoSpots(look);
      return spots ? wingTo(look, spots.end).map((u) => u.id).sort() : [];
    },
    tasks: (look, go) => {
      const spots = twoSpots(look);
      if (go || !look.in || !spots) return [];
      const { state, side, force, who } = look;
      const was = gaveBy(state, side);
      const rest = strongest(force.filter((u) => !who?.includes(u.id) && !leads(state, u)));
      const sent = [...rest.filter((u) => was?.[u.id]?.as === 'strike'), ...rest.filter((u) => was?.[u.id]?.as !== 'strike')].slice(0, Math.ceil(force.length / CENTER.middle));
      // the others go for the place, and keep the rest of his line busy
      return force.flatMap((u): [Unit, Task][] => (who?.includes(u.id) ? [[u, { place: spots.end.id, as: 'strike' }]] : sent.includes(u) ? [[u, { place: spots.middle.id, as: 'strike' }]] : []));
    },
  },
  {
    // The reserve behind the wing: some of the best on foot stand behind the end that his riders will come around, and strike them there
    id: 'hook',
    name: 'reserve behind the wing',
    plan: 'keep',
    early: 'moment',
    done: true,
    able: (look) => !!wingEnd(look) && (!!look.who || onFoot(oursInLine(look.state, look.side)).length >= HOOK.foot),
    fits: (look) => {
      const { state, side, force, foes, has, who } = look;
      if (state.scenario.walls || !wingEnd(look)) return 0;
      if (has === 'hook') return force.some((u) => who?.includes(u.id)) ? 0.57 : 0;
      const [ours, his] = [riders(oursInLine(state, side)).length, riders(foes).length];
      const foot = onFoot(oursInLine(state, side));
      return foot.length >= HOOK.foot && onFoot(force).length >= 2 && his >= HOOK.riders && his >= ours + HOOK.more ? 0.57 : 0;
    },
    begins: (look) => {
      const { at } = wingEnd(look)!;
      const those = look.force.filter((u) => look.who?.includes(u.id));
      return riders(look.foes).some((e) => manhattan(e, at) <= HOOK.near || off(e, those) <= HOOK.near);
    },
    counts: () => false,
    picks: (look) => {
      const { state, side, force } = look;
      const n = Math.max(2, Math.min(HOOK.most, Math.floor(onFoot(oursInLine(state, side)).length / HOOK.share)));
      // the end itself stays where it is
      return strongest(onFoot(force).filter((u) => u !== wingEnd(look)!.at && !leads(state, u))).slice(0, n).map((u) => u.id);
    },
    tasks: (look, go) => {
      const { state, force, foes, who } = look;
      const { at, back: b, out } = wingEnd(look)!;
      const those = force.filter((u) => who?.includes(u.id));
      const strike = go ? strikes(those, riders(foes).filter((e) => manhattan(e, at) <= HOOK.near + 1 || off(e, those) <= HOOK.near), HOOK.pack) : [];
      const sent = new Set(strike.map(([u]) => u));
      const given = new Set<string>();
      const post = postOf(at);
      const to = { x: post.x + b.x * HOOK.behind + out.x, y: post.y + b.y * HOOK.behind + out.y };
      return [...strike, ...those.filter((u) => !sent.has(u)).map((u): [Unit, Task] => [u, back(spotFor(state, u, to, HOOK.behind, given, (p) => manhattan(p, to)))])];
    },
  },
  {
    // The attack in echelon: one part after the other goes in, from one end of the line to the other, and the later ones go where it has thinned out
    id: 'echelon',
    name: 'attack in echelon',
    plan: 'take',
    meets: true,
    fits: (look) => {
      const { force, foes, has, who } = look;
      if (has === 'echelon') return force.some((u) => who?.includes(u.id)) ? 0.43 : 0;
      if (force.length < ECHELON.army || riders(force).length >= FLANK.riders || !foes.length || sum(force) < sum(foes) * ECHELON.least || sum(force) * (1 - 1 / RESERVE.share) >= sum(foes)) return 0;
      const line = lineOf(look);
      const at = line.foes.map(line.along);
      return at.length && Math.max(...at) - Math.min(...at) + 1 >= ECHELON.long ? 0.43 : 0;
    },
    begins: (look) => stepOf(look) >= ECHELON.parts || !partsOf(look)[0].length,
    counts: hasMet,
    picks: (look) => {
      const { state, force } = look;
      const { foes, along } = lineOf(look);
      const row = force.filter((u) => !leads(state, u)).sort((a, b) => along(a) - along(b) || (a.id < b.id ? -1 : 1));
      // from the end where we are the nearest to him
      const size = Math.ceil(row.length / ECHELON.parts);
      const far = (part: Unit[]) => part.reduce((n, u) => n + off(u, foes), 0) / part.length;
      return (far(row.slice(0, size)) <= far(row.slice(-size)) ? row : row.reverse()).map((u) => u.id);
    },
    tasks: (look, go) => {
      if (go || !look.in) return [];
      const { place, foes } = look;
      const step = stepOf(look);
      return partsOf(look).flatMap((part, i): [Unit, Task][] => {
        if (i > step) return part.map((u) => [u, { place: place.id, as: 'reserve' }]);
        if (!i) return strikes(part, foes, ECHELON.pack);
        const near = foes.filter((e) => off(e, part) <= ECHELON.reach);
        const thin = (e: Unit) => sum(foes.filter((f) => manhattan(f, e) <= ECHELON.stretch));
        const [at] = near.sort((a, b) => thin(a) - thin(b) || off(a, part) - off(b, part) || (a.id < b.id ? -1 : 1));
        return at ? strikes(part, foes.filter((f) => manhattan(f, at) <= ECHELON.stretch), ECHELON.pack) : [];
      });
    },
  },
  {
    // The answer to an envelopment: nobody follows the middle that hangs back; two parts go for the wings, and a third waits across from the hollow
    id: 'hollow',
    name: 'answer to an envelopment',
    plan: 'take',
    fits: (look) => {
      const { state, side, force, has } = look;
      if (has === 'hollow') return force.length >= HOLLOW.army / 2 ? 0.95 : 0;
      if (force.length < HOLLOW.army) return 0;
      const his = hollowOf(look);
      return his && (look.thinks === 'envelop' || seesThrough(state, side, his.middle)) ? 0.95 : 0;
    },
    begins: (look) => {
      const his = hollowOf(look);
      if (!his) return true; // there is no hollow any more
      const left = (those: Unit[]) => those.reduce((n, e) => n + e.hp, 0) / those.length;
      return his.ends.some((e) => left(wingAt(look.foes, e)) <= HOLLOW.worn / look.care);
    },
    counts: ({ force, foes }) => force.some((u) => off(u, foes) <= 1),
    // in the order of the line: a third for each wing, and those between them wait
    picks: (look) => {
      const { along } = lineOf(look);
      return [...look.force].sort((a, b) => along(a) - along(b) || (a.id < b.id ? -1 : 1)).map((u) => u.id);
    },
    tasks: (look, go) => {
      const { state, force, foes, who } = look;
      const his = hollowOf(look);
      if (go || !his || !who) return [];
      const third = Math.ceil(who.length / 3);
      const of = (ids: string[]) => force.filter((u) => ids.includes(u.id));
      const given = new Set<string>();
      const waits = of(who.slice(third, -third)).map((u): [Unit, Task] => [u, back(spotFor(state, u, u, UNIT_STATS[u.type].move, given, (p) => Math.abs(Math.min(HOLLOW.waits + 1, off(p, foes)) - HOLLOW.waits) * 10 + off(p, his.middle) / 4))]);
      return [...waits, ...(look.in ? [...strikes(of(who.slice(0, third)), wingAt(foes, his.ends[0]), HOLLOW.pack), ...strikes(of(who.slice(-third)), wingAt(foes, his.ends[1]), HOLLOW.pack)] : [])];
    },
  },
  {
    // Winning on the wings: his best stand in the middle, and get nobody to fight. The weakest come up and only threaten them, and the best beat both ends
    id: 'wings',
    name: 'win on the wings',
    plan: 'take',
    // (only the weakest hang back, and the others go in at once)
    quick: true,
    spares: true,
    fits: (look) => {
      const { force, care, has } = look;
      const his = strongMiddle(look);
      if (!his) return 0;
      if (has === 'wings') return force.length >= WINGS.army / 2 ? 0.56 : 0;
      if (force.length < WINGS.army) return 0;
      const screen = screenOf(look, his);
      if (screen.length < 2) return 0;
      const wings = wingsOf(look, screen.map((u) => u.id), his);
      return wings.every((w, i) => sum(w) >= sum(his.ends[i]) * WINGS.odds * care) ? 0.56 : 0;
    },
    begins: (look) => {
      const { state, side, care } = look;
      const his = strongMiddle(look);
      const was = gaveBy(state, side);
      const left = (those: Unit[]) => those.reduce((n, e) => n + e.hp, 0) / those.length;
      return !his || his.ends.some((e) => left(e) <= WINGS.worn / care) || Object.values(was ?? {}).some((t) => t.as === 'strike' && !state.units.some((e) => e.id === t.place && !e.routed));
    },
    counts: ({ force, foes }) => force.some((u) => off(u, foes) <= 1),
    picks: (look) => {
      const his = strongMiddle(look);
      return his ? screenOf(look, his).map((u) => u.id) : [];
    },
    tasks: (look, go) => {
      const { state, force, foes, who } = look;
      const his = strongMiddle(look);
      if (go || !his || !who) return [];
      const given = new Set<string>();
      // in front of his middle, and no nearer than he could wish
      const threat = force.filter((u) => who.includes(u.id)).map((u): [Unit, Task] => {
        const to = nearestOf(his.middle, u)!;
        return [u, back(spotFor(state, u, u, UNIT_STATS[u.type].move, given, (p) => Math.abs(Math.min(off(p, foes), WINGS.waits + 6) - WINGS.waits) * 10 + (off(p, foes) < WINGS.waits ? 50 : 0) + manhattan(p, to) / 4))];
      });
      return [...threat, ...(look.in ? wingsOf(look, who, his).flatMap((w, i) => strikes(w, his.ends[i], WINGS.pack)) : [])];
    },
  },
  {
    // Strike with the free wing: he has gone for one end of the line, and whoever stands at the other goes for him
    id: 'free',
    name: 'strike with the free wing',
    plan: 'keep',
    early: 'moment',
    done: true,
    fits: (look) => {
      const { state, side, force, foes, care, has, who } = look;
      if (state.scenario.walls || !foes.length) return 0;
      if (has === 'free') return force.some((u) => who?.includes(u.id)) && foes.some((e) => off(e, oursInLine(state, side)) <= FREE.busy) ? 0.61 : 0;
      const found = freeWing(look);
      return found && found.free.length >= FREE.units && sum(found.free) >= (sum(found.busy) / FREE.part) * care ? 0.61 : 0;
    },
    begins: () => true,
    counts: () => false,
    picks: (look) => (freeWing(look)?.free ?? []).map((u) => u.id),
    tasks: ({ state, side, force, foes, who }) => {
      const those = force.filter((u) => who?.includes(u.id));
      // the ones who are in the fight with the others, not whoever is still on his way
      const others = oursInLine(state, side).filter((u) => !who?.includes(u.id));
      return strikes(those, foes.filter((e) => off(e, others) <= FREE.busy), FREE.pack, FREE.reach);
    },
  },
  {
    // The refused flank: he is coming around the end of the line, and it bends back, so that he finds a front there and no side
    id: 'refuse',
    name: 'refused flank',
    plan: 'keep',
    done: true,
    able: (look) => !!look.who || !!turnedEnd(look),
    fits: (look) => {
      if (look.state.scenario.walls) return 0;
      if (look.has === 'refuse') return look.foes.length && look.force.some((u) => look.who?.includes(u.id)) ? 0.56 : 0;
      return turnedEnd(look) ? 0.56 : 0;
    },
    begins: () => false,
    counts: () => false,
    picks: (look) => (turnedEnd(look)?.bend ?? []).map((u) => u.id),
    tasks: (look) => {
      const { state, side, force, foes, who } = look;
      if (!who || !foes.length) return [];
      const { away } = ranks({ ...look, force: onFoot(oursInLine(state, side)) });
      const given = new Set<string>();
      // the last one goes back the furthest, and each of the others a tile less
      return who.flatMap((id, i): [Unit, Task][] => {
        const u = force.find((v) => v.id === id);
        if (!u) return [];
        const deep = who.length - i;
        const to = { x: postOf(u).x + away.x * deep, y: postOf(u).y + away.y * deep };
        return [[u, back(spotFor(state, u, to, 2, given, (p) => manhattan(p, to)))]];
      });
    },
  },
  {
    // Let him scatter first: nobody rushes at an enemy who comes in good order, and all of them go for a part of him that has strayed
    id: 'scatter',
    name: 'let him scatter first',
    plan: 'keep',
    done: true,
    fits: (look) => {
      const { state, side, force, foes, care, has } = look;
      if (state.scenario.walls || !force.length) return 0;
      if (has === 'scatter') return state.designs?.[side]?.strategy?.go && !strays(look).length ? 0 : foes.length ? 0.57 : 0;
      const ours = oursInLine(state, side);
      if (force.length < SCATTER.force || foes.length < SCATTER.foes || sum(ours) >= sum(foes) || sum(ours) < sum(foes) * SCATTER.least * care) return 0;
      return !strays(look).length && ours.every((u) => off(u, foes) > SCATTER.met) ? 0.57 : 0;
    },
    begins: (look) => {
      const those = strays(look);
      return those.length > 0 && sum(look.force.filter((u) => off(u, those) <= SCATTER.reach)) >= sum(those) * SCATTER.odds * look.care;
    },
    counts: () => false,
    tasks: (look, go) => (go ? strikes(look.force, strays(look), SCATTER.pack, SCATTER.reach) : []),
  },
  {
    // Meet him as he comes out: he is on his way through woods or hills, and whoever comes out of them first is struck by everybody
    id: 'edge',
    name: 'meet him as he comes out',
    plan: 'keep',
    done: true,
    able: ({ state }) => state.scenario.map.some((r, y) => [...r].some((_, x) => slows(state, { x, y }))),
    fits: (look) => {
      const { state, force, foes, care, has } = look;
      if (state.scenario.walls || !force.length || !foes.length) return 0;
      const { inside } = comingOut(look);
      if (sum(inside) < sum(foes) / EDGE.inside) return 0;
      if (has === 'edge') return 0.58;
      const open = force.filter((u) => !slows(state, postOf(u)));
      return force.length >= EDGE.force && open.length * 2 > force.length && sum(force) >= sum(foes) * EDGE.least * care && inside.some((e) => off(e, force) <= EDGE.near) ? 0.58 : 0;
    },
    begins: (look) => {
      const { out } = comingOut(look);
      return out.length > 0 && sum(look.force) >= sum(out) * EDGE.odds * look.care;
    },
    counts: () => false,
    tasks: (look, go) => (go ? strikes(look.force, comingOut(look).out, EDGE.pack, EDGE.reach) : []),
  },
  {
    // Strike him as he goes past: the army stands beside his way to the place, and if he marches on, all of it goes for his side
    id: 'passing',
    name: 'strike him as he goes past',
    plan: 'keep',
    early: 'moment',
    done: true,
    fits: (look) => {
      const { state, side, force, foes, care, has } = look;
      if (state.scenario.walls || !force.length || !foes.length) return 0;
      const past = goingPast(look);
      if (has === 'passing') return past.length ? 0.62 : 0;
      const places = kept(state, side);
      if (force.length < PASSING.force || force.some((u) => off(postOf(u), places) < PASSING.aside) || sum(force) < sum(foes) * PASSING.least * care) return 0;
      return past.length && sum(past) >= sum(foes) / PASSING.part ? 0.62 : 0;
    },
    begins: () => true,
    counts: () => false,
    tasks: (look) => strikes(look.force, goingPast(look), PASSING.pack),
  },
  {
    // Hold the crossings lightly: one at each, and half of the army where the ways behind them meet, until somebody comes over
    id: 'lightly',
    name: 'hold the crossings lightly',
    fights: true,
    plan: 'keep',
    early: 'start',
    done: true,
    able: (look) => (heldWays(look)?.ways.length ?? 0) > 0 && look.force.length > 1,
    fits: (look) => {
      const { state, force, has } = look;
      if (state.scenario.walls || force.length < (has === 'lightly' ? 2 : LIGHTLY.force)) return 0;
      const held = heldWays(look);
      if (!held || held.ways.length < LIGHTLY.ways || held.ways.length > LIGHTLY.most) return 0;
      // (as soon as one of them comes over, it is the strike at a river)
      return banks(look)?.over.length ? 0 : 0.82;
    },
    begins: () => false,
    counts: () => false,
    tasks: (look) => {
      const { state, force } = look;
      const held = heldWays(look);
      if (!held) return [];
      const given = new Set<string>();
      const ours = (p: Point, n: number) => (held.bank.has(key(p.x, p.y)) ? n : n + 1000);
      const left = [...force];
      const first = held.ways.flatMap((way): [Unit, Task][] => {
        const [u] = left.sort((a, b) => off(postOf(a), way) - off(postOf(b), way) || (a.id < b.id ? -1 : 1));
        if (!u) return [];
        left.splice(left.indexOf(u), 1);
        return [[u, back(spotFor(state, u, way[0], LIGHTLY.near, given, (p) => ours(p, Math.max(1, off(p, way)) - coverAt(state, p.x, p.y) / 10)))]];
      });
      // (the nearest to the middle, but for those at the crossings; whoever is left over stays at his post)
      const wait = left.sort((a, b) => manhattan(postOf(a), held.middle) - manhattan(postOf(b), held.middle) || (a.id < b.id ? -1 : 1)).slice(0, Math.ceil(force.length / LIGHTLY.share));
      return [...first, ...wait.map((u): [Unit, Task] => [u, back(spotFor(state, u, held.middle, LIGHTLY.around, given, (p) => ours(p, manhattan(p, held.middle))))])];
    },
  },
  {
    // Move the battle to our kind of ground: an army on foot goes into the woods or onto the hills nearby, where his cavalry is slow
    id: 'ground',
    name: 'move to our kind of ground',
    fights: true,
    plan: 'keep',
    early: 'start',
    done: true,
    able: ({ state, force }) => roughFor(state, onFoot(force)).length > 0,
    fits: ({ state, side, force, foes, has }) => {
      const foot = onFoot(force);
      const his = riders(foes);
      if (state.scenario.walls || !his.length || foot.length < (has === 'ground' ? 1 : GROUND.foot)) return 0;
      // (nor for one with elephants: his horses are afraid of them on any ground)
      if (sum(his) < sum(foes) / GROUND.riders || beasts(oursInLine(state, side)).length) return 0;
      if (has === 'ground') return 0.61;
      if (sum(his) < sum(riders(oursInLine(state, side))) * GROUND.odds || force.some((u) => off(u, foes) <= GROUND.clear)) return 0;
      // (who stands well already has no need to move)
      if (foot.filter((u) => slows(state, postOf(u))).length * 2 >= foot.length) return 0;
      return roughFor(state, foot).length >= foot.length ? 0.61 : 0;
    },
    begins: () => false,
    counts: () => false,
    tasks: ({ state, force }) => {
      const foot = onFoot(force);
      const given = new Set<string>();
      const spots = new Set(roughFor(state, foot).map((p) => key(p.x, p.y)));
      return foot.map((u): [Unit, Task] => [u, back(spotFor(state, u, postOf(u), GROUND.near, given, (p) => (spots.has(key(p.x, p.y)) ? 0 : 20) + manhattan(p, postOf(u)) - coverAt(state, p.x, p.y) / 2))]);
    },
  },
  {
    // Hold the walls when he is inside: whoever is on the wall stays there, and the others get off the streets
    id: 'inside',
    name: 'hold the walls when he is inside',
    plan: 'keep',
    early: 'start',
    done: true,
    able: (look) => !!look.state.scenario.walls && brokenInto(look).length > 0,
    fits: (look) => (look.state.scenario.walls?.side === look.side && brokenInto(look).length && garrison(look).length ? 0.65 : 0),
    begins: () => false,
    counts: () => false,
    tasks: (look) => {
      const { state, side } = look;
      const homes = kept(state, side);
      const men = garrison(look).filter((u) => !homes.some((o) => o.x === u.x && o.y === u.y));
      const up = men.filter((u) => onWall(state, u));
      const given = new Set(up.map((u) => `${u.x},${u.y}`));
      const good = (p: Point) => onWall(state, p) || coverAt(state, p.x, p.y) >= INSIDE.cover;
      return [...up.map((u): [Unit, Task] => [u, back(u)]), ...men.filter((u) => !up.includes(u)).map((u): [Unit, Task] => [u, back(spotFor(state, u, u, INSIDE.near, given, (p) => (good(p) ? 0 : 10) + manhattan(p, u)))])];
    },
  },
  {
    // The mobile defense: some hold the enemy and give ground, and once he has come forward the others strike him, all of them together
    id: 'mobile',
    name: 'mobile defense',
    plan: 'keep',
    early: 'start',
    fits: (look) => {
      const { state, side, force, foes, care, has, who } = look;
      if (state.scenario.walls || !foes.length || force.length < (has === 'mobile' ? 2 : MOBILE.force)) return 0;
      const ours = oursInLine(state, side);
      if (sum(ours) < sum(foes) * MOBILE.least * care) return 0;
      if (has === 'mobile') return force.some((u) => who?.includes(u.id)) && force.some((u) => !who?.includes(u.id)) && !(state.designs?.[side]?.strategy?.go && !forward(look).length) ? 0.6 : 0;
      if (sum(ours) > sum(foes) * MOBILE.most || pace(force) < pace(foes) || !onFoot(force).length || ours.some((u) => off(u, foes) <= MOBILE.clear)) return 0;
      // (whose foot can give ground in good order draws him in where it stands)
      if (force.some((u) => can(u.type, 'givesGround'))) return 0;
      // (not for an army that has one spot to keep, or good ground to stand on)
      const places = kept(state, side);
      if (places.length && force.reduce((n, u) => n + off(postOf(u), places), 0) / force.length <= MOBILE.front) return 0;
      return force.filter((u) => coverAt(state, postOf(u).x, postOf(u).y) <= MOBILE.open).length * 2 > force.length ? 0.6 : 0;
    },
    begins: (look) => {
      return sum(forward(look)) >= sum(look.foes) / MOBILE.part && sum(look.force.filter((u) => look.who?.includes(u.id))) >= sum(exposed(look)) * MOBILE.odds * look.care;
    },
    counts: () => false,
    picks: ({ state, force }) => {
      const able = force.filter((u) => !leads(state, u));
      return [...able].sort((a, b) => UNIT_STATS[b.type].move - UNIT_STATS[a.type].move || sum([b]) - sum([a]) || (a.id < b.id ? -1 : 1)).slice(0, Math.floor(force.length / MOBILE.share)).map((u) => u.id);
    },
    tasks: (look, go) => {
      const { state, force, foes, who } = look;
      if (go) {
        const first = strikes(force, exposed(look), MOBILE.pack);
        const sent = new Set(first.map(([u]) => u));
        return [...first, ...strikes(force.filter((u) => !sent.has(u)), forward(look), MOBILE.pack)];
      }
      if (!onFoot(force).length) return [];
      const { away } = ranks(look);
      const given = new Set<string>();
      const front = force.filter((u) => !who?.includes(u.id));
      const was = state.designs?.[look.side]?.tasks;
      const pushed = front.some((u) => off(u, foes) <= MOBILE.pushed || was?.[u.id]?.as === 'back');
      return force.flatMap((u): [Unit, Task][] => {
        const far = who?.includes(u.id) ? MOBILE.behind : pushed ? MOBILE.gives : 0;
        if (!far) return [];
        const to = { x: postOf(u).x + away.x * far, y: postOf(u).y + away.y * far };
        return [[u, back(spotFor(state, u, postOf(u), far, given, (p) => manhattan(p, to)))]];
      });
    },
  },
  {
    // Hold the narrows: a much weaker army fills the only way through, where no more of the enemy can fight than fit in
    id: 'narrows',
    name: 'hold the narrows',
    plan: 'keep',
    early: 'start',
    able: (look) => !!narrows(look),
    fits: (look) => {
      const { state, side, force, foes, care, has } = look;
      if (state.scenario.walls || !onFoot(force).length) return 0;
      if (has !== 'narrows' && sum(oursInLine(state, side)) * NARROWS.odds > sum(foes) * care) return 0;
      const found = narrows(look);
      if (!found) return 0;
      if (has === 'narrows') return 0.75;
      if (force.length < found.gap.length * NARROWS.ranks || onFoot(force).length < found.gap.length) return 0;
      // he has to be there before the enemy
      const soon = (list: Unit[], p: Point) => list.reduce((n, u) => Math.min(n, manhattan(u, p) / UNIT_STATS[u.type].move), Infinity);
      return found.gap.every((p) => soon(onFoot(force), p) <= soon(foes, p)) ? 0.75 : 0;
    },
    begins: () => false,
    counts: () => false,
    tasks: (look) => {
      const { state, force } = look;
      const { gap, behind: ground } = narrows(look)!;
      const given = new Set(gap.map((p) => `${p.x},${p.y}`));
      const there = (p: Point) => force.find((u) => u.x === p.x && u.y === p.y);
      // whoever stands in it stays, and the best on foot fill what is open
      const best = strongest(onFoot(force).filter((u) => !gap.some((p) => p.x === u.x && p.y === u.y)));
      const holders = gap.flatMap((p): [Unit, Task][] => {
        const u = there(p) ?? best.shift();
        return u ? [[u, back(p)]] : [];
      });
      const held = new Set(holders.map(([u]) => u));
      return [...holders, ...force.filter((u) => !held.has(u)).map((u): [Unit, Task] => {
        const near = nearestOf(gap, u)!;
        return [u, back(spotFor(state, u, near, 4, given, (p) => (ground.has(key(p.x, p.y)) ? 0 : 100) + off(p, gap)))];
      })];
    },
  },
  {
    // Wait behind the crest: the foot stands behind the hills, out of the fire of his guns, and goes for whoever comes up to the top
    id: 'crest',
    name: 'wait behind the crest',
    plan: 'keep',
    early: 'start',
    done: true,
    fits: (look) => {
      const { state, side, foes, has } = look;
      if (state.scenario.walls) return 0;
      const ours = crests(look);
      const hills = ours.map((c) => c.hill);
      if (has === 'crest') return ours.length && (!state.designs?.[side]?.strategy?.go || foes.some((e) => off(e, hills) <= CREST.near)) ? 0.58 : 0;
      return ours.length >= CREST.foot && gunsOf(state, otherSide(side)) >= Math.max(CREST.guns, gunsOf(state, side)) && !foes.some((e) => off(e, hills) <= CREST.clear) ? 0.58 : 0;
    },
    begins: (look) => {
      const hills = crests(look).map((c) => c.hill);
      return look.foes.some((e) => off(e, hills) <= CREST.up);
    },
    counts: () => false,
    tasks: (look, go) => {
      const ours = crests(look);
      const hills = ours.map((c) => c.hill);
      const strike = go ? strikes(ours.map((c) => c.u), look.foes.filter((e) => off(e, hills) <= CREST.near), CREST.pack) : [];
      const sent = new Set(strike.map(([u]) => u));
      // the guns, the riders and the light ones without a hill stay where they are, and wear him down as he comes
      return [...strike, ...ours.filter((c) => !sent.has(c.u)).map((c): [Unit, Task] => [c.u, back(c.to)])];
    },
  },
  {
    // The spoiling attack: those who keep a place hit an army that is still gathering, and go back to their posts
    id: 'spoil',
    name: 'spoiling attack',
    plan: 'keep',
    early: 'start',
    fits: (look) => {
      const { state, side, force, foes, care, has } = look;
      if (state.scenario.walls || !foes.length) return 0;
      const before = state.designs?.[side];
      if (has === 'spoil') return force.some((u) => (before?.strategy?.go ? manhattan(u, postOf(u)) > 2 : true)) ? 0.64 : 0;
      if (force.length < SPOIL.force || before?.away === undefined || awayFrom(state, side)! < before.away - 0.5) return 0;
      if (oursInLine(state, side).some((u) => off(u, foes) <= SPOIL.met)) return 0;
      const front = foes.filter((e) => off(e, force) <= SPOIL.reach);
      const quick = force.filter((u) => front.some((e) => keepsUp(u, e)));
      return front.length && sum(front) <= sum(foes) / SPOIL.part && sum(quick) >= sum(front) * SPOIL.odds * care ? 0.64 : 0;
    },
    begins: ({ force, foes }) => !foes.some((e) => off(e, force) <= SPOIL.reach) || sum(foes.filter((e) => off(e, force) <= SPOIL.near)) >= sum(force),
    counts: () => true,
    tasks: ({ state, force, foes }, go) => {
      if (!go) return strikes(force, foes, SPOIL.pack, SPOIL.reach, keepsUp);
      const given = new Set<string>();
      return force.filter((u) => manhattan(u, postOf(u)) > 2).map((u) => [u, back(spotFor(state, u, postOf(u), 1, given, (p) => manhattan(p, postOf(u))))]);
    },
  },
  {
    // The advance guard: those in front stop on the best ground there is, and the others gather on one side of them and attack from there
    id: 'guard',
    name: 'advance guard',
    plan: 'fight',
    done: true,
    able: (look) => !!guardOf(look),
    fits: (look) => {
      const { state, force, foes, has, who } = look;
      if (state.scenario.exit || state.turn > (state.scenario.annihilation?.ordersEnd ?? Infinity) || !foes.length) return 0;
      if (has === 'guard') return look.at && force.some((u) => who?.includes(u.id)) && force.some((u) => !who?.includes(u.id)) ? 0.6 : 0;
      if (force.length < GUARD.army || state.scenario.turnLimit - state.turn < GUARD.left) return 0;
      const far = force.map((u) => off(u, foes)).sort((a, b) => a - b);
      return far[0] <= GUARD.near && far[0] > GUARD.met && far[far.length - 1] - far[0] >= GUARD.strung && guardOf(look) ? 0.6 : 0;
    },
    spot: (look) => guardOf(look)?.at,
    begins: ({ force, who, at }) => {
      const rest = force.filter((u) => !who?.includes(u.id));
      return !!at && rest.filter((u) => manhattan(u, at) <= GUARD.there).length >= rest.length * GUARD.up;
    },
    counts: () => true,
    picks: (look) => (guardOf(look)?.front ?? []).map((u) => u.id),
    tasks: ({ state, force, who, at }, go) => {
      if (go || !at) return [];
      const given = new Set<string>();
      return force.map((u): [Unit, Task] => {
        if (who?.includes(u.id)) return [u, back(spotFor(state, u, u, GUARD.ground, given, (p) => manhattan(p, u) / 2 - coverAt(state, p.x, p.y)))];
        const p = spotFor(state, u, at, GUARD.there, given, (q) => manhattan(q, at));
        return [u, { place: `${p.x},${p.y}`, as: 'bait' }];
      });
    },
  },
  {
    // Seize the heights: an army that only has to beat the enemy takes the high ground between them first, and attacks down from it
    id: 'heights',
    name: 'seize the heights',
    plan: 'fight',
    done: true,
    able: (look) => !!(look.at ?? heights(look)),
    fits: (look) => {
      const { state, force, foes, has } = look;
      // (past that turn nobody waits for anything any more)
      if (state.scenario.exit || state.turn > (state.scenario.annihilation?.ordersEnd ?? Infinity) || !foes.length || !force.length) return 0;
      if (has === 'heights') return look.at ? 0.7 : 0;
      // with the enemy within reach there is no time for it, nor in a battle that is soon over
      if (state.scenario.turnLimit - state.turn < HEIGHTS.left) return 0;
      return onFoot(force).length >= HEIGHTS.foot && !force.some((u) => off(u, foes) <= HEIGHTS.apart) && heights(look) ? 0.7 : 0;
    },
    spot: heights,
    begins: (look) => {
      const hills = hillsAt(look, look.at!);
      return !hills.length || look.foes.some((e) => off(e, hills) <= HEIGHTS.near) || look.force.some((u) => off(u, look.foes) <= HEIGHTS.met);
    },
    counts: (look) => {
      const hills = hillsAt(look, look.at!);
      const wanted = Math.min(hills.length, onFoot(look.force).length);
      return hills.filter((p) => look.force.some((u) => u.x === p.x && u.y === p.y)).length >= wanted * HEIGHTS.up;
    },
    tasks: (look, go) => {
      if (go) return [];
      const { state, side, force, foes } = look;
      const hills = hillsAt(look, look.at!);
      const given = new Set(hills.map((p) => `${p.x},${p.y}`));
      // whoever stands on one stays, and the nearest on foot take what is open. He who leads and fights himself is kept for the attack
      const foot = onFoot(force).filter((u) => !leads(state, u));
      const there = (p: Point) => foot.find((u) => u.x === p.x && u.y === p.y);
      const up: [Unit, Task][] = hills.flatMap((p) => (there(p) ? [[there(p)!, back(p)] as [Unit, Task]] : []));
      const placed = new Set(up.map(([u]) => u));
      for (const p of hills) {
        const u = there(p) ? undefined : nearestOf(foot.filter((v) => !placed.has(v)), p);
        if (!u) continue;
        up.push([u, back(p)]);
        placed.add(u);
      }
      // the guns have no part of their own in an attack, and would go on alone
      const others = [...force, ...state.units.filter((u) => u.side === side && !u.routed && UNIT_STATS[u.type].guns && toldToGo(state, u) && !force.includes(u))].filter((u) => !placed.has(u));
      const front = off(look.at!, foes);
      return [...up, ...others.map((u): [Unit, Task] => [u, back(spotFor(state, u, look.at!, HEIGHTS.behind, given, (p) => off(p, hills) + (off(p, foes) < front ? HEIGHTS.behind * 2 : 0)))])];
    },
  },
];

/** How many turns more than he waits for his army (Manner) a general waits for the moment of the second part. Then it begins anyway: better late than never. */
export const LONGER = 1;
/** And how many more for each turn of his patience, with the best timing: whoever has none misses his moment all the same. */
export const FOR_THE_MOMENT = 1.5;
/** How long this side's general waits for the trigger, and what comes on top of the usual never more than a quarter of the turns that are left. */
function waits(state: GameState, side: Side): number {
  const { patience, timing } = mannerOf(state, side);
  return patience + LONGER + Math.min(Math.round(timing * patience * FOR_THE_MOMENT), Math.floor((state.scenario.turnLimit - state.turn) / 4));
}

/** More than anything can fit, for what he was told to do. */
const TOLD = 10;
/** As the opening of a commander who may have no other: none at all, everybody by the simple rules (the arena). */
export const NO_STRATEGY = 'none';

/** Picks what fits best, or goes on with what has begun, and gives those who do its second part their task. */
/** Whether an army that only goes for the enemy has the time to do it by a plan: not when he is getting away, or a fight to the end has gone on for too long. */
const mayForm = (state: GameState): boolean => !state.scenario.exit && state.turn <= (state.scenario.annihilation?.ordersEnd ?? Infinity);
/** An army that has no place to take goes for the enemy instead, and its place is the middle of him. */
const asMet = (tasks: [Unit, Task][]): [Unit, Task][] => tasks.map(([u, t]) => [u, t.as === 'take' && !t.place ? { place: '', as: 'fight' } : t]);

/** Those that fitted while somebody asked (`fitting`). */
let noted: Set<string> | null = null;
/** Every strategy that a commander had to choose from while he made up his mind in `think`, and not only the one he took. */
export function fitting(think: () => void): Set<string> {
  const all = (noted = new Set<string>());
  try {
    think();
  } finally {
    noted = null;
  }
  return all;
}

export function pickStrategy(state: GameState, side: Side, design: Design, place: Point & { id: string }, force: Unit[], early = false, hurry = false, kept: Unit[] = []): Strategy | undefined {
  const was = state.designs?.[side];
  // (one for the attack means nothing to an army that keeps what it has, nor the other way around)
  const before = was?.plan === design.plan && (was.main ?? '') === place.id && !was.strategy?.idle ? was.strategy : undefined;
  // what he was told to begin with he keeps to until its second part has begun, or as long as it can be done
  const only = !!state.scenario.oneStrategy?.[side];
  const opening = state.scenario.opening?.[side] ?? (only ? was?.first : undefined);
  const told = opening !== undefined && (only || !was || was.strategy?.id === opening) ? STRATEGIES.find((s) => s.id === opening) : undefined;
  if (only && opening === NO_STRATEGY) return undefined;
  const held = told && !was?.strategy?.go && (!was || was.strategy?.id === opening);
  if (told && (held || only) && early && !told.early) return undefined;
  // what has begun is not given up for one that would only wait
  if (early && before?.go && !STRATEGIES.find((s) => s.id === before.id)?.early) return undefined;
  // whom he keeps back has no part in a strategy, but for one that says itself who stays behind (`spares`)
  const all = state.units.filter((u) => u.side === side && design.tasks[u.id]?.as === 'take' && !kept.includes(u));
  const foes = state.units.filter((e) => e.side !== side && inLine(e));
  const middle = (of: 'x' | 'y') => Math.round(foes.reduce((n, e) => n + e[of], 0) / Math.max(1, foes.length));
  const look: Look = { state, side, place: design.plan === 'fight' ? { id: '', x: middle('x'), y: middle('y') } : place, force: force.filter((u) => !kept.includes(u)), all, foes, care: mannerOf(state, side).odds / USUAL.odds, in: design.go, thinks: actsOn(state, side, design.hunch), has: before?.id, who: before?.who, at: before?.at };
  // what he thinks the other side is up to counts for what fits at all, but not against what has begun
  // (who may have no other begins his again when it has run its course, if it can still be done)
  let again = false;
  const fitOf = (s: Strategy): number => {
    const mine = s.id === before?.id;
    const his = { ...look, ...(s.spares ? { force, all: [...all, ...kept] } : {}), ...(s === told ? { told: true } : {}) };
    if (s === told && held) return !s.able || s.able(his) ? TOLD : 0;
    const fit = s.fits(mine ? his : { ...his, who: undefined, at: undefined });
    if (s === told && only && fit <= 0 && (!s.able || s.able(his))) {
      again = true;
      return TOLD;
    }
    return (fit > 0 && !(mine && before.go) ? Math.max(0, fit + sway(look.thinks, s.id)) : fit) + (mine ? mannerOf(state, side).keeps : 0);
  };
  // (those who were put aside for one strategy mean nothing to another)
  const [best] = STRATEGIES.filter((s) => !(only && told && s !== told)).filter((s) => (s.plan === design.plan || (!!s.meets && design.plan === 'fight' && (s.quick || mayForm(state)))) && !!s.early === early && (!hurry || s.quick || (only && s === told) || (s.id === before?.id && before.go)) && (s.id === before?.id || (only && s === told) || (design.failed?.[tryOf(s.id, place.id)] ?? 0) < TRIES)).map((s) => ({ s, fit: fitOf(s) }))
    .filter((x) => x.fit > (x.s.id === before?.id ? mannerOf(state, side).keeps : 0) && (noted?.add(x.s.id), true))
    .sort((a, b) => Number(!!b.s.first) - Number(!!a.s.first) || b.fit - a.fit);
  if (!best) return undefined;
  if (best.s === told) look.told = true;
  if (best.s.spares) Object.assign(look, { force, all: [...all, ...kept] });
  const same = best.s.id === before?.id && !again ? before : undefined;
  look.at = same ? same.at : best.s.spot?.(look);
  look.who = same ? same.who : best.s.picks?.(look);
  if (best.s.picks && !look.who?.length) return undefined;
  const since = same?.since && (same.go || best.s.counts(look)) ? same.since : state.turn;
  const go = !!same?.go || (best.s.counts(look) && state.turn - since >= waits(state, side)) || best.s.begins(look) || (design.plan === 'take' && caught(state, side, force));
  const shut = same?.go ? same.shut : best.s.shut?.(look);
  design.strategy = { id: best.s.id, since, go, ...(look.who ? { who: look.who } : {}), ...(shut ? { shut } : {}), ...(look.at ? { at: look.at } : {}) };
  design.strategy.tasks = Object.fromEntries((asMet(best.s.fights ? fightBack(look.foes, best.s.tasks(look, go)) : best.s.tasks(look, go))).map(([u, task]) => [u.id, task]));
  Object.assign(design.tasks, design.strategy.tasks);
  if (only) design.first ??= best.s.id;
  return best.s;
}
