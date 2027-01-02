// The arena's tables kept: saved to a file and read back, and how a run did against an earlier one. What is kept is the table and not its games,
// of which there can be thousands.

import { type Run, type Setup, type Table, type Tried, nameOfTry, tableOf } from './arena';
import { rankingOf, readTourney, type Tourney } from './tourney';

/** An id, and the games won, lost and drawn. */
type Row = [id: string, won: number, lost: number, drawn: number];

/** How every strategy did in a run, as it is written to a file. */
export interface Kept {
  kept: 'strategies';
  when: string;
  names: [string, string];
  games: number;
  setup: Setup;
  lists: (Row[] | null)[];
  pairs: Row[];
}

/** An earlier result to hold a new one against: for each army, or for a tournament's one list, what everybody made and in how many games. */
export interface Past {
  when: string;
  games: number;
  lists: (Map<string, Made> | null)[];
  pairs: Map<string, Made>;
}
interface Made {
  share: number;
  games: number;
}

const rowOf = ({ id, won, lost, drawn }: Tried): Row => [id, won, lost, drawn];
const played = (r: { won: number; lost: number; drawn: number }): number => r.won + r.lost + r.drawn;

export function keep(run: Run, names: readonly string[], when = new Date()): Kept {
  const { lists, pairs } = tableOf(run);
  return {
    kept: 'strategies', when: when.toISOString(), names: [names[0], names[1]], games: run.results.length, setup: run.setup,
    lists: lists.map((l) => l && l.map(rowOf)),
    pairs: [...pairs].map(([key, p]) => [key, p.won, p.lost, p.drawn]),
  };
}

const isRow = (r: unknown): r is Row => Array.isArray(r) && r.length === 4 && typeof r[0] === 'string' && r.slice(1).every((n) => Number.isInteger(n) && n >= 0);
const isDate = (d: unknown): d is string => typeof d === 'string' && !Number.isNaN(Date.parse(d));

/** What was kept, or null where it is something else or not whole. */
export function readKept(what: unknown): Kept | null {
  const k = what as Kept | null;
  if (!k || typeof k !== 'object' || k.kept !== 'strategies' || !isDate(k.when) || !Number.isInteger(k.games) || !k.setup) return null;
  if (!Array.isArray(k.names) || k.names.length !== 2 || !k.names.every((n) => typeof n === 'string')) return null;
  if (!Array.isArray(k.lists) || k.lists.length !== 2 || !k.lists.some(Boolean) || !k.lists.every((l) => l === null || (Array.isArray(l) && l.every(isRow)))) return null;
  return Array.isArray(k.pairs) && k.pairs.every(isRow) ? k : null;
}

/** The same as a table to look at. */
export function tableFrom(k: Kept): Table {
  const tried = ([id, won, lost, drawn]: Row, name: string): Tried => {
    const n = won + lost + drawn;
    return { id, name, won, lost, drawn, share: n ? (100 * (won + drawn / 2)) / n : null };
  };
  return {
    lists: k.lists.map((l) => l && l.map((r) => tried(r, nameOfTry(r[0])))),
    pairs: new Map(k.pairs.map(([key, ...n]) => {
      const first = key.split(' v ')[0];
      return [key, tried([first, ...n], nameOfTry(first))];
    })),
  };
}

const madeIn = (rows: Iterable<[string, Tried]>): Map<string, Made> => {
  const made = new Map<string, Made>();
  for (const [key, t] of rows) if (t.share !== null) made.set(key, { share: t.share, games: played(t) });
  return made;
};
export function pastOf(k: Kept): Past {
  const { lists, pairs } = tableFrom(k);
  return { when: k.when, games: k.games, lists: lists.map((l) => l && madeIn(l.map((t) => [t.id, t]))), pairs: madeIn(pairs) };
}
/** A tournament that was saved, with the day it was, or null where it is something else. */
export function readCup(what: unknown): { when: string; tourney: Tourney } | null {
  const k = what as { when?: unknown; tourney?: unknown } | null;
  const tourney = k && typeof k === 'object' ? readTourney(k.tourney) : null;
  return tourney && isDate(k!.when) ? { when: k!.when, tourney } : null;
}
/** A tournament as something to hold the next one against, or null before its first game. */
export function pastOfTourney(t: Tourney, when: string): Past | null {
  const ranks = rankingOf(t).filter((r) => r.share !== null);
  return ranks.length ? { when, games: ranks.reduce((n, r) => n + r.games, 0) / 2, lists: [new Map(ranks.map((r) => [r.id, { share: r.share!, games: r.games }]))], pairs: new Map() } : null;
}

/** How much better or worse one did than before, out of 100, and whether that is more than luck is likely to do in so many games. Null where there is nothing to compare. */
export function changeOf(now: { share: number | null; games: number }, was: Made | undefined): { by: number; sure: boolean } | null {
  if (now.share === null || !was) return null;
  const by = now.share - was.share;
  // two times the spread of the difference: of changes that are nothing but luck, one in twenty is larger
  const spread = (m: Made) => (Math.max(0.05, (m.share / 100) * (1 - m.share / 100)) / m.games) * 1e4;
  return { by, sure: Math.abs(by) > 2 * Math.sqrt(spread({ share: now.share, games: now.games }) + spread(was)) };
}
/** The change as it is written: +5, -3 or 0. */
export const signed = (by: number): string => {
  const n = Math.round(by);
  return n > 0 ? `+${n}` : n < 0 ? `-${-n}` : '0';
};
/** "Jan 1, 18:40", where the player is. */
export const dayOf = (when: string): string => new Date(when).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });
