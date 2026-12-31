// What a computer's general thinks the other side is up to. He never looks into its orders: he goes by signs on the map, and may read one
// wrongly. STRATEGIES.md, What he thinks the other side is doing, says how.

import { inLine } from './commander';
import { can } from './kinds';
import { mannerFor, TRAITS, USUAL, type Way } from './manner';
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
  holds: { says: 'only holding their ground', sways: { battery: 0.1, turning: 0.1, hook: -0.2 } },
};

/** The enemies that this side's general can see: all of them, as long as nothing is hidden on the map. Every sign goes by these alone. */
const seenBy = (state: GameState, side: Side): Unit[] => state.units.filter((e) => e.side !== side && inLine(e));

const mean = (list: Unit[], of: (u: Unit) => number): number => list.reduce((n, u) => n + of(u), 0) / list.length;

/** The signs there are this turn, the most telling first. `was`: where his units stood last turn. */
export function signsOf(state: GameState, side: Side, was?: Hunch['stood']): Sign[] {
  const foes = seenBy(state, side);
  const ours = state.units.filter((u) => u.side === side && inLine(u));
  if (foes.length < SIGNS.line || !ours.length) return [];
  const [dx, dy] = [mean(foes, (u) => u.x) - mean(ours, (u) => u.x), mean(foes, (u) => u.y) - mean(ours, (u) => u.y)];
  // the lines face each other along the longer way between them
  const [deep, along, way] = Math.abs(dx) >= Math.abs(dy) ? [(p: Point) => p.x, (p: Point) => p.y, Math.sign(dx) || 1] : [(p: Point) => p.y, (p: Point) => p.x, Math.sign(dy) || 1];
  const out: Sign[] = [];

  const row = [...foes].sort((a, b) => along(a) - along(b) || (a.id < b.id ? -1 : 1));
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
function roll(state: GameState, side: Side, sign: Sign): number {
  let h = (state.rngState ^ (state.turn * 0x9e3779b1)) | 0;
  for (const c of side + sign) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  return ((h ^ (h >>> 13)) >>> 0) / 2 ** 32;
}

/** What he thinks this turn: what he thought before, a little surer if he still sees why, or something else when there is a new sign. */
export function guess(state: GameState, side: Side): Hunch {
  const known = state.designs?.[side];
  const before = known?.hunch;
  if (before && known.turn === state.turn) return before;
  const way = mannerFor(state.scenario.chief?.[side]);
  const signs = signsOf(state, side, before?.stood);
  const stood: Hunch['stood'] = Object.fromEntries(seenBy(state, side).map((e) => [e.id, [e.x, e.y]]));
  const fresh = signs.find((s) => !(state.turn - (before?.seen[s] ?? -Infinity) <= SIGNS.gone));
  const seen = { ...before?.seen, ...Object.fromEntries(signs.map((s) => [s, state.turn])) };
  if (fresh) {
    const id = READINGS[fresh][roll(state, side, fresh) < readsRight(way) ? 'right' : 'wrong'];
    // (a second sign of the same thing makes him surer of it)
    return { id, sign: fresh, sure: Math.min(SURE.most, (before?.id === id ? before.sure : 0) + surer(way)), seen, stood };
  }
  if (!before?.id) return { sure: 0, seen, stood };
  return { ...before, sure: Math.min(SURE.most, before.sure + (signs.includes(before.sign as Sign) ? surer(way) : 0)), seen, stood };
}

/** What he acts on: what he thinks, once he is sure enough for a man as careful as he is. */
export const actsOn = (state: GameState, side: Side, hunch: Hunch | undefined): string | undefined =>
  hunch?.id && hunch.sure >= mannerFor(state.scenario.chief?.[side]).odds * ACTS ? hunch.id : undefined;

/** What that adds to how well one of his strategies fits. */
export const sway = (thinks: string | undefined, strategy: string): number => HUNCHES[thinks ?? '']?.sways[strategy] ?? 0;
