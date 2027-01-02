// What a computer's general thinks the other side is up to. He never looks into its orders: he goes by signs on the map, and may read one
// wrongly. STRATEGIES.md, What he thinks the other side is doing, says how.

import { inLine } from './commander';
import { can } from './kinds';
import { mannerIn, TRAITS, USUAL, type Way } from './manner';
import { forBoth, otherSide } from './sides';
import type { GameState, Hunch, Point, Side, Unit } from './types';

/** What there is to see: his middle hangs back, his line goes back, his riders are out beyond our end, his weight is in the middle, or on one wing. */
export type Sign = 'hollow' | 'back' | 'round' | 'middle' | 'wing';

/** The signs in numbers. */
export const SIGNS = {
  /** How many the enemy has in his line at the least. */
  line: 6,
  /** How far back his middle third is beside both ends, in tiles. */
  deep: 2,
  /** How far his units have gone back since last turn, on average, in tiles. */
  back: 1,
  /** How many riders are beyond the end of our line, and how far. */
  riders: 3,
  beyond: 2,
  /** The share of his strength in one third of the length of his line. */
  weight: 0.6,
  /** After how many turns without it a sign is a new one again: lines sway in a fight, and that tells nobody anything. */
  gone: 3,
  /** Within how many tiles of a place of his, and how many enemies there have to be at the least. */
  near: 3,
  there: 3,
};
/** The odds that a sign is read right: with no judgment, how much the best adds, and the share that full overconfidence takes off. */
export const READS = { least: 0.35, more: 0.6, vain: 0.6 };
/** How sure he gets for each turn that he sees the sign: with no judgment, how much the best adds, and the most there is. */
export const SURE = { least: 0.2, more: 0.3, most: 0.95 };
/** How sure he has to be before he acts on it, for each time his strength that he wants before he attacks (Manner.odds). */
export const ACTS = 1 / 3;

/** What each sign means to one who reads it right, and to one who does not. */
export const READINGS: Record<Sign, { right: string; wrong: string }> = {
  hollow: { right: 'envelop', wrong: 'weak' },
  back: { right: 'feint', wrong: 'leaves' },
  round: { right: 'flank', wrong: 'holds' },
  middle: { right: 'middle', wrong: 'holds' },
  wing: { right: 'wing', wrong: 'middle' },
};

/** Everything he can think: how the banner says it, after "the Romans are", and what it adds to how well strategies of his own fit, or takes off. */
export const HUNCHES: Record<string, { says: string; sways: Record<string, number> }> = {
  envelop: { says: 'trying to surround him', sways: { flank: 0.1, middle: -0.3 } },
  weak: { says: 'weak in the middle', sways: { middle: 0.2 } },
  feint: { says: 'only pretending to retreat', sways: { recon: 0.2, anchor: 0.2, counter: -0.3 } },
  leaves: { says: 'in retreat', sways: { flank: 0.2, middle: 0.1, counter: 0.2 } },
  flank: { says: 'coming around his wing', sways: { hook: 0.3, anchor: 0.1, turning: -0.2 } },
  middle: { says: 'massing to break through the middle', sways: { envelop: 0.2, mobile: 0.2 } },
  wing: { says: 'putting their weight on one wing', sways: { hook: 0.2, flank: 0.2, spoil: 0.1 } },
  /** Nothing to read here: he sees it. `{place}` is the objective. */
  place: { says: 'trying to take {place}', sways: {} },
  holds: { says: 'only holding their ground', sways: { battery: 0.1, turning: 0.1, hook: -0.2 } },
};

/** The enemies that this side's general can see: all of them, as long as nothing is hidden on the map. Every sign goes by these alone. */
const seenBy = (state: GameState, side: Side): Unit[] => state.units.filter((e) => e.side !== side && inLine(e));

const mean = (list: Unit[], of: (u: Unit) => number): number => list.reduce((n, u) => n + of(u), 0) / list.length;

/** How two lines face each other, along the longer way between them: how deep on the map and how far along the line a place is, which way the enemy is, and his units from one end to the other. */
function facing(foes: Unit[], ours: Unit[]) {
  const [dx, dy] = [mean(foes, (u) => u.x) - mean(ours, (u) => u.x), mean(foes, (u) => u.y) - mean(ours, (u) => u.y)];
  const across = Math.abs(dx) >= Math.abs(dy);
  const [deep, along, way] = across ? [(p: Point) => p.x, (p: Point) => p.y, Math.sign(dx) || 1] : [(p: Point) => p.y, (p: Point) => p.x, Math.sign(dy) || 1];
  return { deep, along, way, across, row: [...foes].sort((a, b) => along(a) - along(b) || (a.id < b.id ? -1 : 1)) };
}

/**
 * Where he expects the enemy's units to go, if what he thinks (an id of HUNCHES) is right. For whoever reads his orders: he does not go by it himself.
 * Only of units that he can see. One that he expects to stay goes to where it is.
 */
export function expects(state: GameState, side: Side, id: string | undefined, at?: string): { unit: Unit; to: Point }[] {
  const foes = seenBy(state, side);
  const ours = state.units.filter((u) => u.side === side && inLine(u));
  if (!id || !foes.length || !ours.length) return [];
  const { deep, along, way, across, row } = facing(foes, ours);
  const { width, height } = state.scenario;
  const within = (n: number, a: number, b: number) => Math.min(Math.max(n, Math.min(a, b)), Math.max(a, b));
  const place = (d: number, a: number): Point => {
    const [x, y] = across ? [d, a] : [a, d];
    return { x: within(Math.round(x), 0, width - 1), y: within(Math.round(y), 0, height - 1) };
  };
  const [line, from, to] = [mean(ours, deep), Math.min(...ours.map(along)), Math.max(...ours.map(along))];
  const wide = (to - from) / 3;
  const third = Math.floor(row.length / 3);
  const [first, middle, last] = [row.slice(0, third), row.slice(third, row.length - third), row.slice(row.length - third)];
  // to behind our line, around its near end or its far one, beside each other
  const round = (units: Unit[], end: number) => units.map((unit, i) => ({ unit, to: place(line - (1 + (i % 3)) * way, end) }));
  const hp = (units: Unit[]) => units.reduce((n, u) => n + u.hp, 0);
  switch (id) {
    case 'place': {
      const o = state.objectives.find((p) => p.id === at);
      return o ? foes.filter((e) => Math.max(Math.abs(e.x - o.x), Math.abs(e.y - o.y)) <= 2 * SIGNS.near && (e.x !== o.x || e.y !== o.y)).map((unit) => ({ unit, to: { x: o.x, y: o.y } })) : [];
    }
    case 'envelop':
      return [...round(first, from - 1), ...round(last, to + 1)];
    case 'flank': {
      const riders = foes.filter((e) => can(e.type, 'rides'));
      return [...round(riders.filter((e) => along(e) < from), from), ...round(riders.filter((e) => along(e) > to), to)];
    }
    case 'holds':
      return foes.map((unit) => ({ unit, to: { x: unit.x, y: unit.y } }));
    case 'middle':
      return middle.map((unit) => ({ unit, to: place(line - way, within(along(unit), from + wide, to - wide)) }));
    case 'wing': {
      const near = hp(first) >= hp(last);
      return (near ? first : last).map((unit) => ({ unit, to: place(line, near ? within(along(unit), from, from + wide) : within(along(unit), to - wide, to)) }));
    }
    case 'feint':
    case 'leaves':
      return row.map((unit) => ({ unit, to: place(deep(unit) + 3 * way, along(unit)) })).filter(({ unit, to: t }) => t.x !== unit.x || t.y !== unit.y);
    default:
      return [];
  }
}

/** The signs there are this turn, the most telling first. `was`: where his units stood last turn. */
export function signsOf(state: GameState, side: Side, was?: Hunch['stood']): Sign[] {
  const foes = seenBy(state, side);
  const ours = state.units.filter((u) => u.side === side && inLine(u));
  if (foes.length < SIGNS.line || !ours.length) return [];
  const { deep, along, way, row } = facing(foes, ours);
  const out: Sign[] = [];

  const third = Math.floor(row.length / 3);
  const middle = row.slice(third, -third);
  // (most of the middle, not one of them on a hill behind the line)
  const back = (part: Unit[]) => middle.filter((e) => (deep(e) - mean(part, deep)) * way >= SIGNS.deep).length > middle.length / 2;
  if (back(row.slice(0, third)) && back(row.slice(-third))) out.push('hollow');

  // (only those who are still there: the loss of his front rank is no retreat)
  const still = foes.filter((e) => was?.[e.id]);
  if (still.length >= SIGNS.line && mean(still, (e) => (deep(e) - deep({ x: was![e.id][0], y: was![e.id][1] })) * way) >= SIGNS.back) out.push('back');

  const [from, to] = [Math.min(...ours.map(along)), Math.max(...ours.map(along))];
  const out_ = foes.filter((e) => can(e.type, 'rides'));
  if ([out_.filter((e) => along(e) <= from - SIGNS.beyond), out_.filter((e) => along(e) >= to + SIGNS.beyond)].some((l) => l.length >= SIGNS.riders)) out.push('round');

  const [first, last] = [along(row[0]), along(row[row.length - 1])];
  const all = row.reduce((n, e) => n + e.hp, 0);
  const share = [0, 0, 0];
  for (const e of row) share[Math.min(2, Math.floor(((along(e) - first) * 3) / (last - first + 1)))] += e.hp / all;
  if (share[1] >= SIGNS.weight) out.push('middle');
  else if (Math.max(share[0], share[2]) >= SIGNS.weight) out.push('wing');
  return out;
}

/** His judgment here, 0 to 1. A general whom nobody has rated has that of the middle level. */
const judges = (way: Way): number => (way === USUAL ? TRAITS.sees.levels[2] : way.sees);
export const readsRight = (way: Way): number => (READS.least + READS.more * judges(way)) * (1 - READS.vain * way.confidence);
const surer = (way: Way): number => SURE.least + SURE.more * judges(way);

/** A number from 0 to 1 that goes by the battle's own luck, without taking anything from it. */
export function roll(state: GameState, side: Side, sign: Sign | 'moment' | 'go'): number {
  let h = (state.rngState ^ (state.turn * 0x9e3779b1)) | 0;
  for (const c of side + sign) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  return ((h ^ (h >>> 13)) >>> 0) / 2 ** 32;
}

/** The objective of his that the enemy is after: one of them stands on it, or several are close to it, however many of his own are there. The one with the most of them, if there are several. */
export function wanted(state: GameState, side: Side): string | undefined {
  const foes = seenBy(state, side);
  return state.objectives
    .filter((o) => o.owner === side && o.capturedBy !== side)
    .map((o) => ({ id: o.id, far: foes.map((u) => Math.max(Math.abs(u.x - o.x), Math.abs(u.y - o.y))).filter((d) => d <= SIGNS.near) }))
    .filter(({ far }) => far.length >= SIGNS.there || far.includes(0))
    .sort((a, b) => Number(b.far.includes(0)) - Number(a.far.includes(0)) || b.far.length - a.far.length)[0]?.id;
}

/** What his judgment does for his objectives: how many turns off he notices an enemy unit, with none and what the best adds; and how much stronger than it is he takes one that comes, with none. */
export const WARY = { least: 1, more: 4, panic: 0.75, home: 0.25, late: 1, vain: 0.6 };
/** The share of his attackers he brings back to his objectives at the most: from `home` with no judgment to all of them with the best, if it takes that many. */
export const atHome = (state: GameState, side: Side): number => WARY.home + (1 - WARY.home) * judges(mannerIn(state.scenario, side)) ** 3;

/** Which of his objectives each enemy unit makes for: the one it has come nearest to since last turn. One that stood still makes for what it did before. */
function headsOf(state: GameState, side: Side, last: Hunch | undefined): Record<string, string> {
  const places = state.objectives.filter((o) => o.owner === side && o.capturedBy !== side);
  const out: Record<string, string> = {};
  for (const e of places.length ? seenBy(state, side) : []) {
    const was = last?.stood[e.id];
    const far = (o: Point, x: number, y: number) => Math.abs(x - o.x) + Math.abs(y - o.y);
    // one that has only just come into sight: as far as he can tell, it is after the nearest
    if (!was) {
      out[e.id] = [...places].sort((a, b) => far(a, e.x, e.y) - far(b, e.x, e.y) || (a.id < b.id ? -1 : 1))[0].id;
      continue;
    }
    const [to] = places.map((o) => ({ id: o.id, by: far(o, ...was) - far(o, e.x, e.y), left: far(o, e.x, e.y) })).sort((a, b) => b.by - a.by || a.left - b.left || (a.id < b.id ? -1 : 1));
    if (to.by > 0) out[e.id] = to.id;
    else if (e.x === was[0] && e.y === was[1] && last.heads?.[e.id]) out[e.id] = last.heads[e.id];
  }
  return out;
}

/**
 * How much of an enemy unit's strength he reckons with at one of his objectives, which it could be at in so many turns. With good judgment he notices it early,
 * and tells one that makes for the place from one that only could. With poor judgment he notices it late, counts everybody near, and is frightened of more than there is.
 */
export function reckons(state: GameState, side: Side, e: Unit, place: string, turns: number, hunch: Hunch | undefined): number {
  const way = mannerIn(state.scenario, side);
  const judgment = judges(way);
  if (turns > WARY.least + WARY.more * judgment) return 0;
  // (who is too sure of himself does not think that it will come to that)
  return (hunch?.heads?.[e.id] === place || turns <= 1 ? 1 + WARY.panic * (1 - judgment) : 1 - judgment) * (1 - WARY.vain * way.confidence);
}

/** Who reads the signs: whether rightly, and how much surer he gets for each turn that he sees one. */
interface Reader { right: (sign: Sign) => boolean; surer: number }

/** What he thinks this turn: what he thought before, a little surer if he still sees why, or something else when there is a new sign. */
export function guess(state: GameState, side: Side): Hunch {
  const known = state.designs?.[side];
  if (known?.hunch && known.turn === state.turn) return known.hunch;
  const way = mannerIn(state.scenario, side);
  return think(state, side, known?.hunch, { right: (sign) => roll(state, side, sign) < readsRight(way), surer: surer(way) });
}

/**
 * At the end of its turn, what an army that no computer leads looks like it is doing. Nobody can ask the player, so it is read from the same signs,
 * by someone who never takes one for another and gets as sure as a general of middling judgment.
 */
export function look(state: GameState, side: Side): void {
  if (state.designs?.[side]) return;
  const seen = think(state, otherSide(side), state.looks?.[side], { right: () => true, surer: surer(USUAL) });
  state.looks = forBoth((s) => (s === side ? seen : state.looks?.[s]));
}

function think(state: GameState, side: Side, last: Hunch | undefined, reader: Reader): Hunch {
  const at = wanted(state, side);
  // (he goes on reading the signs meanwhile, and that is what he thinks again once they are gone from there)
  const before = last?.id === 'place' ? { sure: 0, ...last.was, seen: last.seen, stood: last.stood } : last;
  const read = { ...readSigns(state, side, before, reader), heads: headsOf(state, side, last) };
  return at ? { ...read, id: 'place', sign: undefined, sure: SURE.most, at, ...(read.id ? { was: { id: read.id, sign: read.sign, sure: read.sure } } : {}) } : read;
}

function readSigns(state: GameState, side: Side, before: Hunch | undefined, reader: Reader): Hunch {
  const signs = signsOf(state, side, before?.stood);
  const stood: Hunch['stood'] = Object.fromEntries(seenBy(state, side).map((e) => [e.id, [e.x, e.y]]));
  const fresh = signs.find((s) => !(state.turn - (before?.seen[s] ?? -Infinity) <= SIGNS.gone));
  const seen = { ...before?.seen, ...Object.fromEntries(signs.map((s) => [s, state.turn])) };
  if (fresh) {
    const id = READINGS[fresh][reader.right(fresh) ? 'right' : 'wrong'];
    // (a second sign of the same thing makes him surer of it)
    return { id, sign: fresh, sure: Math.min(SURE.most, (before?.id === id ? before.sure : 0) + reader.surer), seen, stood };
  }
  if (!before?.id) return { sure: 0, seen, stood };
  return { ...before, sure: Math.min(SURE.most, before.sure + (signs.includes(before.sign as Sign) ? reader.surer : 0)), seen, stood };
}

/** What he acts on: what he thinks, once he is sure enough for a man as careful as he is. That they are after a place tells him nothing about how, so there it is what the signs say. */
export const actsOn = (state: GameState, side: Side, hunch: Hunch | undefined): string | undefined => {
  const h = hunch?.id === 'place' ? hunch.was : hunch;
  return h?.id && h.sure >= mannerIn(state.scenario, side).odds * ACTS ? h.id : undefined;
};

/** What that adds to how well one of his strategies fits. */
export const sway = (thinks: string | undefined, strategy: string): number => HUNCHES[thinks ?? '']?.sways[strategy] ?? 0;
