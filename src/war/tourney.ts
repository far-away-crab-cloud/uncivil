// A tournament in the arena: many strategies, commanders, kinds of unit or formations against each other, with everything else the same for both
// sides. The arena's own setup says what that is: its first army is the one both sides have. Who meets whom comes from the results so far, so that
// a tournament that was put away can go on. The games are played out of sight (arenaWorker.ts), and src/ui/tourneyPage.ts shows the table.

import { type Levels, TRAIT_IDS, TRAITS } from '../engine/manner';
import { SIDES } from '../engine/sides';
import type { Scenario } from '../engine/types';
import { addUse, type Army, arenaBattle, type Uses, usesText, arenaChiefs, FORMATIONS, kindsByEra, levelsOf, luckOf, MOST_OF_A_KIND, nameOfTry, type Setup, seriesOf } from './arena';
import type { Ending, Used } from './arenaPlay';
import { ERAS, eraOf } from './eras';
import { BATTLES } from '@setting/scenario/index';
import { UNIT_STATS } from '@setting/units';

/** What is compared: everything else is the same for both. */
export type Field = 'strategies' | 'chiefs' | 'kinds' | 'formations' | 'levels';
export const FIELDS: Record<Field, { name: string; help: string }> = {
  strategies: { name: 'Strategies', help: 'Both sides have the first commander, and each keeps to one strategy from the first turn to the last.' },
  chiefs: { name: 'Commanders', help: 'Both sides have the same army. Each commander picks his strategies himself, unless the first army has one it can\'t switch.' },
  kinds: { name: 'Kinds of unit', help: 'Each side has as many units as the first army, all of one kind.' },
  formations: { name: 'Formations', help: 'Both sides have the same units, each in its own formation.' },
  levels: { name: 'Levels of a trait', help: 'The first commander against himself, with one trait from 1 to 5.' },
};
/** Who meets whom. */
export type Kind = 'swiss' | 'all' | 'one';
export const KINDS: Record<Kind, { name: string; help: string }> = {
  swiss: { name: 'Swiss', help: 'In each round everybody meets somebody who has done as well so far, and nobody twice.' },
  all: { name: 'Round robin', help: 'Everybody meets everybody.' },
  one: { name: 'One against all', help: 'The one you pick meets each of the others.' },
};
export const ROUNDS = [3, 5, 7, 9, 11, 13, 15];
/** Games for each pair: in fours, so that both have each end as often, and move first from it as often. */
export const GAMES_A_PAIR = [4, 8, 12, 20, 40, 100];

export interface Plan {
  what: Field;
  kind: Kind;
  rounds: number;
  games: number;
  /** Who meets all the others, in One against all. */
  one?: string;
  /** Which trait, for its levels. */
  trait?: keyof Levels;
  /** Only commanders or kinds of unit of this era, by its short name. Missing: all. */
  era?: string;
  /** Everybody also meets himself, once. It counts for nothing: it shows what luck and the sides do between two who are equal. */
  self?: boolean;
}
export const usualPlan = (): Plan => ({ what: 'strategies', kind: 'swiss', rounds: 7, games: 8 });

/** A plan as it was kept, as far as it is still known. */
export function readPlan(kept: unknown): Plan {
  const p = { ...usualPlan(), ...(kept && typeof kept === 'object' ? (kept as Partial<Plan>) : {}) };
  const fits = FIELDS[p.what] && KINDS[p.kind] && ROUNDS.includes(p.rounds) && GAMES_A_PAIR.includes(p.games) && (!p.trait || TRAIT_IDS.includes(p.trait)) && (!p.era || erasOf(p.what).includes(p.era));
  return fits ? { ...p, self: p.self === true || undefined } : usualPlan();
}

export interface Entrant {
  id: string;
  name: string;
}
/** What two did against each other, as the first of them sees it. */
export interface Meeting {
  a: string;
  b: string;
  round: number;
  won: number;
  lost: number;
  drawn: number;
}
export interface Tourney {
  plan: Plan;
  setup: Setup;
  seed: number;
  entrants: Entrant[];
  /** In the order they are played. */
  meetings: Meeting[];
  /** What each has gone by: in how many of his games, and how many of those he won. */
  uses: Record<string, Record<string, { games: number; won: number }>>;
  /** Who had nobody to meet in a round, with an odd number of them: it counts as won. */
  byes: { id: string; round: number }[];
  going: boolean;
}

export const playedIn = (m: Meeting): number => m.won + m.lost + m.drawn;

/** The eras somebody can be picked from, by their short names. */
export const erasOf = (what: Field): string[] => (what === 'chiefs' ? ERAS.map((e) => e.short) : what === 'kinds' && ERAS.length ? kindsByEra().map((e) => e.era) : []);
/** Who led or fought in a battle of this era. */
const menOf = (era: string): Set<string> => new Set(BATTLES.filter((b) => ERAS.find((e) => e.id === eraOf(b.id))?.short === era).flatMap((b) => b.characters.map((c) => c.id)));

/** Everybody who can take part in this arena. */
export function entrantsOf(plan: Plan, setup: Setup): Entrant[] {
  if (plan.what === 'strategies') {
    const both = { ...bothAs(setup), armies: bothAs(setup).armies.map((a) => ({ ...a, opening: undefined, only: undefined })) as [Army, Army] };
    const [one] = seriesOf({ ...both, armies: [{ ...both.armies[0], all: true }, both.armies[1]] });
    return one!.map((id) => ({ id: id || OWN, name: nameOfTry(id) }));
  }
  if (plan.what === 'chiefs') {
    const men = plan.era ? menOf(plan.era) : null;
    return arenaChiefs().filter((c) => !men || men.has(c.id)).map(({ id, name }) => ({ id, name }));
  }
  if (plan.what === 'kinds') return [...new Set(kindsByEra().filter((e) => !plan.era || e.era === plan.era).flatMap((e) => e.types))].map((id) => ({ id, name: UNIT_STATS[id].label }));
  if (plan.what === 'formations') return Object.entries(FORMATIONS).map(([id, { name }]) => ({ id, name }));
  return [1, 2, 3, 4, 5].map((n) => ({ id: `${n}`, name: `${TRAITS[plan.trait ?? TRAIT_IDS[0]].name} ${n}` }));
}
/** His own choice, which has no id in the arena. */
const OWN = 'own';

/** The arena's setup with the first army on both sides, each set up by itself. */
function bothAs(setup: Setup): Setup {
  const one: Army = { ...setup.armies[0], all: undefined, mixed: undefined };
  return { ...setup, armies: [one, { ...one }], mirror: false, same: undefined, swap: true, first: 'turns' };
}

/** An army as this one brings it. */
function as(army: Army, { what, trait }: Plan, id: string): Army {
  if (what === 'strategies') return id === OWN ? { ...army, opening: undefined, only: undefined } : { ...army, opening: id, only: true };
  if (what === 'chiefs') return { ...army, chief: id, levels: undefined };
  if (what === 'formations') return { ...army, formation: id, places: {} };
  if (what === 'levels') return { ...army, levels: { ...levelsOf(army), [trait ?? TRAIT_IDS[0]]: Number(id) } };
  const many = Math.min(MOST_OF_A_KIND, army.groups.reduce((n, g) => n + g.n, 0));
  return { ...army, people: undefined, places: {}, groups: army.groups.map((g, i) => ({ kind: i ? g.kind : (id as Army['groups'][number]['kind']), n: i ? 0 : many })) };
}

/** One game of a pair: its battle and its luck, which every pair has alike. Against himself each has luck of his own: with the same, much the same game would be counted for everybody. */
export function gameOf(t: Tourney, m: Pick<Meeting, 'a' | 'b'>, game: number): { battle: Scenario; luck: number } {
  const both = bothAs(t.setup);
  const setup = { ...both, armies: [as(both.armies[0], t.plan, m.a), as(both.armies[1], t.plan, m.b)] as [Army, Army] };
  const own = isSelf(m) ? 1e6 * (1 + t.entrants.findIndex((e) => e.id === m.a)) : 0;
  return { battle: arenaBattle(setup, game), luck: luckOf(t.seed + own, game) };
}

export function newTourney(plan: Plan, setup: Setup, entrants = entrantsOf(plan, setup)): Tourney {
  const t: Tourney = { plan, setup, seed: setup.seed ? setup.seed * 1000 : 1 + Math.floor(Math.random() * 1e9), entrants, meetings: [], uses: {}, byes: [], going: true };
  const meet = (a: string, b: string, round: number) => t.meetings.push({ a, b, round, won: 0, lost: 0, drawn: 0 });
  const ids = entrants.map((e) => e.id);
  if (plan.kind === 'one') for (const id of ids) { if (id !== (plan.one ?? ids[0])) meet(plan.one ?? ids[0], id, 1); }
  else if (plan.kind === 'all') ids.forEach((a, i) => { for (const b of ids.slice(i + 1)) meet(a, b, 1); });
  else pairUp(t);
  if (plan.self) t.meetings.unshift(...(plan.kind === 'one' ? [plan.one ?? ids[0]] : ids).map((id) => ({ a: id, b: id, round: 1, won: 0, lost: 0, drawn: 0 })));
  return t;
}
/** Somebody against himself. */
const isSelf = (m: Pick<Meeting, 'a' | 'b'>): boolean => m.a === m.b;

/** How many rounds there are at the most: nobody meets anybody twice. */
export const roundsOf = ({ plan, entrants: { length: n } }: Pick<Tourney, 'plan' | 'entrants'>): number => (plan.kind === 'swiss' ? Math.min(plan.rounds, Math.max(1, n % 2 ? n : n - 1)) : 1);
export const roundNow = (t: Tourney): number => Math.max(0, ...t.meetings.map((m) => m.round));
const over = (t: Tourney): boolean => t.meetings.every((m) => playedIn(m) >= t.plan.games);
export const isDone = (t: Tourney): boolean => over(t) && roundNow(t) >= roundsOf(t);
/** How many games it takes in all. */
export const gamesIn = (t: Tourney): number => t.plan.games * (t.plan.kind === 'swiss' ? roundsOf(t) * Math.floor(t.entrants.length / 2) + t.meetings.filter(isSelf).length : t.meetings.length);

/** The next round of a Swiss: from the top of the ranking down, each with the nearest below whom he has not met. */
function pairUp(t: Tourney): void {
  const round = roundNow(t) + 1;
  const met = new Set(t.meetings.flatMap((m) => [`${m.a} ${m.b}`, `${m.b} ${m.a}`]));
  let left = rankingOf(t).map((r) => r.id);
  // in the first round nobody has a rank yet, and the list is by name: the luck of the tournament mixes it
  if (round === 1) left = left.map((id, i) => ({ id, by: Math.imul((t.seed ^ (i + 1)) >>> 0, 2654435761) >>> 0 })).sort((a, b) => a.by - b.by).map((e) => e.id);
  if (left.length % 2) {
    const rests = [...left].reverse().find((id) => !t.byes.some((b) => b.id === id)) ?? left.at(-1)!;
    t.byes.push({ id: rests, round });
    left = left.filter((id) => id !== rests);
  }
  // (a way back out of a corner, but not for ever: after that somebody meets a second time)
  let tries = 20000;
  const pairs = (ids: string[]): [string, string][] | null => {
    if (!ids.length) return [];
    for (const b of ids.slice(1)) {
      if (met.has(`${ids[0]} ${b}`) || tries-- < 0) continue;
      const rest = pairs(ids.slice(1).filter((id) => id !== b));
      if (rest) return [[ids[0], b], ...rest];
    }
    return null;
  };
  const made = pairs(left) ?? left.flatMap((id, i): [string, string][] => (i % 2 ? [] : [[id, left[i + 1]]]));
  for (const [a, b] of made) t.meetings.push({ a, b, round, won: 0, lost: 0, drawn: 0 });
}

/** Which of the two won, or null for a draw. */
export const winnerOf = ({ winner }: Ending): 0 | 1 | null => (winner === null ? null : (SIDES.indexOf(winner) as 0 | 1));

/** Counts a game, and pairs up the next round when it was the last of this one. */
export function count(t: Tourney, meeting: number, winner: 0 | 1 | null, used?: Used): void {
  const m = t.meetings[meeting];
  if (used && !isSelf(m))
    for (const i of [0, 1] as const) {
      const id = i ? m.b : m.a;
      const uses: Uses = new Map(Object.entries(t.uses[id] ?? {}));
      addUse(uses, used[SIDES[i]] ?? {}, winner === null ? 0.5 : Number(winner === i));
      t.uses[id] = Object.fromEntries(uses);
    }
  m[winner === null ? 'drawn' : winner ? 'lost' : 'won']++;
  if (!over(t)) return;
  if (roundNow(t) < roundsOf(t)) pairUp(t);
  else t.going = false;
}

/** The games still to be given out, `given` being how many of each meeting are being played or have been. */
export function nextOf(t: Tourney, given: ReadonlyMap<number, number>): { meeting: number; game: number } | null {
  for (let i = 0; i < t.meetings.length; i++) {
    const n = Math.max(given.get(i) ?? 0, playedIn(t.meetings[i]));
    if (n < t.plan.games) return { meeting: i, game: n };
  }
  return null;
}

export interface Rank extends Entrant {
  /** 1 for a game won and a half for a draw. */
  points: number;
  games: number;
  /** Points out of 100, and null before the first game. */
  share: number | null;
  /** The points of everybody he has met, which decides between two with as many: whoever had the harder games is first. */
  hard: number;
}
/** Everybody, the best first. In a Swiss by points, and otherwise by share, which is the same once all is played. */
export function rankingOf(t: Tourney): Rank[] {
  const of = new Map(t.entrants.map((e) => [e.id, { ...e, points: 0, games: 0, share: null as number | null, hard: 0 }]));
  const meetings = t.meetings.filter((m) => !isSelf(m));
  for (const m of meetings) {
    const n = playedIn(m);
    const [a, b] = [of.get(m.a)!, of.get(m.b)!];
    a.points += m.won + m.drawn / 2;
    b.points += m.lost + m.drawn / 2;
    a.games += n;
    b.games += n;
  }
  for (const r of of.values()) if (r.games) r.share = (100 * r.points) / r.games;
  // (once the round is over: nobody leads for having had nobody to meet)
  for (const { id, round } of t.byes) if (t.meetings.every((m) => m.round > round || playedIn(m) >= t.plan.games)) of.get(id)!.points += t.plan.games;
  const points = new Map([...of].map(([id, r]) => [id, r.points]));
  for (const m of meetings) {
    if (!playedIn(m)) continue;
    of.get(m.a)!.hard += points.get(m.b)!;
    of.get(m.b)!.hard += points.get(m.a)!;
  }
  const by = (r: Rank) => (t.plan.kind === 'swiss' ? r.points : (r.share ?? -1));
  return [...of.values()].sort((a, b) => by(b) - by(a) || b.hard - a.hard || a.name.localeCompare(b.name));
}

/** What the one did against the other, out of 100, and null where they have not met. Against himself it is what the first army made. */
export function shareOf(t: Tourney, a: string, b: string): { share: number; games: number } | null {
  let [points, games] = [0, 0];
  for (const m of t.meetings) {
    if (m.a === a && m.b === b) points += m.won + m.drawn / 2;
    else if (m.a === b && m.b === a) points += m.lost + m.drawn / 2;
    else continue;
    games += playedIn(m);
  }
  return games ? { share: (100 * points) / games, games } : null;
}

/** What the first army made in all the games of somebody against himself, out of 100, and null before the first. About 50 if neither side has an advantage. */
export function selfShare(t: Tourney): { share: number; games: number } | null {
  const own = t.meetings.filter(isSelf);
  const games = own.reduce((n, m) => n + playedIn(m), 0);
  return games ? { share: (100 * own.reduce((n, m) => n + m.won + m.drawn / 2, 0)) / games, games } : null;
}

/** How likely luck alone is to bring two equals at least this far apart. Draws say nothing either way. */
export function chanceOf(won: number, lost: number): number {
  const n = won + lost;
  // (in logarithms: half to the power of a thousand games is too small for a number)
  let [term, sum] = [n * Math.log(0.5), 0];
  for (let k = 0; k <= Math.min(won, lost); k++) {
    sum += Math.exp(term);
    term += Math.log((n - k) / (k + 1));
  }
  return Math.min(1, 2 * sum);
}
const LUCK = 0.05;

export interface SelfCheck {
  /** Whose games against himself are further from even than luck explains. */
  flagged: Set<string>;
  /** Whether all of them together are, or null while some are still to be played. */
  all: boolean | null;
  /** Whether there are enough games a pair to flag anybody, even if the same army won every one. */
  enough: boolean;
}
/**
 * Whether two who are equal come out even. Of a hundred rows five would be past the usual limit by luck alone, so the limit for a row is the stricter the
 * more rows there are: in 19 tables of 20 luck flags none. Only whoever has played all his games is judged, since a run in the first few means nothing.
 */
export function selfCheck(t: Tourney): SelfCheck {
  const own = t.meetings.filter(isSelf);
  const limit = LUCK / Math.max(1, own.length);
  const done = own.filter((m) => playedIn(m) >= t.plan.games);
  const sum = (of: 'won' | 'lost') => own.reduce((n, m) => n + m[of], 0);
  return {
    flagged: new Set(done.filter((m) => chanceOf(m.won, m.lost) < limit).map((m) => m.a)),
    all: done.length < own.length || !own.length ? null : chanceOf(sum('won'), sum('lost')) < LUCK,
    enough: chanceOf(t.plan.games, 0) < limit,
  };
}

/** What this one went by, in words, unless he was kept to one thing. */
export function usesIn(t: Tourney, id: string): string {
  const games = rankingOf(t).find((r) => r.id === id)?.games ?? 0;
  const kept = t.plan.what === 'strategies' ? id !== OWN : !!t.setup.armies[0].only;
  return kept ? '' : usesText(new Map(Object.entries(t.uses[id] ?? {})), games);
}

/** The cross table to paste into a spreadsheet, the best first. */
export function crossText(t: Tourney): string {
  const ranks = rankingOf(t);
  const head = ['', 'Name', 'Points', 'Games', '%', ...ranks.map((_, i) => `${i + 1}`)];
  const lines = ranks.map((r, i) => [`${i + 1}`, r.name, `${r.points}`, `${r.games}`, r.share?.toFixed(1) ?? '', ...ranks.map((o) => shareOf(t, r.id, o.id)?.share.toFixed(0) ?? (o === r ? 'x' : ''))]);
  return [head, ...lines].map((l) => l.join('\t')).join('\n');
}

/** A tournament as it was kept, or null where it has something that is not known any more. */
export function readTourney(kept: unknown): Tourney | null {
  const t = kept as Tourney | null;
  if (!t || typeof t !== 'object' || !t.plan || !FIELDS[t.plan.what] || !KINDS[t.plan.kind] || !Array.isArray(t.entrants) || !Array.isArray(t.meetings) || !Array.isArray(t.byes) || !t.uses) return null;
  const known = new Set(entrantsOf(t.plan, t.setup).map((e) => e.id));
  return t.entrants.every((e) => known.has(e.id)) ? { ...t, going: false } : null;
}
