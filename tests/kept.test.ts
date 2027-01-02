// The arena's tables kept in a file, and a run held against an earlier one (src/war/kept.ts); and what a commander went by when he was free to choose.
import { describe, expect, it } from 'vitest';
import { createGame } from '../src/engine/rules';
import { SIDES } from '../src/engine/sides';
import { NO_STRATEGY } from '../src/engine/strategies';
import { arenaBattle, newRun, OWN_CHOICE, pairOf, type Result, type Run, seriesOf, tableOf, tableText, triesIn, usesOf, usesText, usualSetup } from '../src/war/arena';
import { noteUsed, type Used } from '../src/war/arenaPlay';
import { crewSize } from '../src/war/crew';
import { changeOf, keep, pastOf, pastOfTourney, readCup, readKept, signed, tableFrom } from '../src/war/kept';
import { count, newTourney, usesIn, usualPlan } from '../src/war/tourney';

const usual = usualSetup();
const names = ['Ann', 'Ben'];
/** A run in which the first army, or both, go through all strategies: the first wins as often as `wins` says. */
const ran = (games: number, wins: (game: number) => 0 | 1 | null, both = false): Run => {
  const run = newRun({ ...usual, seed: 3, games: 4, armies: [{ ...usual.armies[0], all: true }, { ...usual.armies[1], all: both || undefined }] });
  for (let g = 0; g < games; g++) run.results.push({ game: g, winner: wins(g), first: 0, turns: 5, how: 'objective' });
  return run;
};
const again = (k: unknown): unknown => JSON.parse(JSON.stringify(k));

describe('a table in a file', () => {
  it.each([false, true])('comes back as it was (both go through all: %s)', (both) => {
    const run = ran(60, (g) => ([0, 1, null] as const)[g % 3], both);
    const back = readKept(again(keep(run, names)))!;
    expect(back.names).toEqual(names);
    expect(back.games).toBe(60);
    expect(tableFrom(back)).toEqual(tableOf(run));
    expect(tableText(tableFrom(back), names)).toBe(tableText(run, names));
  });
  it('is nothing if it is something else', () => {
    const good = again(keep(ran(4, () => 0), names)) as object;
    for (const bad of [null, 5, 'x', [], {}, { ...good, kept: 'x' }, { ...good, when: 'soon' }, { ...good, names: ['Ann'] }, { ...good, lists: [null, null] }, { ...good, pairs: [['a', 1]] }, { ...good, lists: [[['a', -1, 0, 0]], null] }]) expect(readKept(bad)).toBeNull();
  });
});

describe('a run held against an earlier one', () => {
  it('has the difference for each strategy and each pair, and none for what was not played', () => {
    const was = ran(300, () => 1, true);
    const past = pastOf(readKept(again(keep(was, names)))!);
    const [first, second] = triesIn(was.setup, 0, seriesOf(was.setup));
    expect(past.pairs.get(pairOf(first!, second!))).toEqual({ share: 0, games: 4 });
    expect(changeOf({ share: 75, games: 4 }, past.pairs.get(pairOf(first!, second!)))?.by).toBe(75);
    expect(changeOf({ share: null, games: 0 }, past.lists[0]!.get(first!))).toBeNull();
    expect(changeOf({ share: 50, games: 4 }, past.lists[0]!.get('nobody'))).toBeNull();
  });
  it('says when it is more than luck', () => {
    expect(changeOf({ share: 60, games: 50 }, { share: 50, games: 50 })?.sure).toBe(false);
    expect(changeOf({ share: 60, games: 1000 }, { share: 50, games: 1000 })?.sure).toBe(true);
    expect(changeOf({ share: 100, games: 2 }, { share: 0, games: 2 })?.sure).toBe(true);
    expect([4.6, -3.2, 0.3, -0.3].map(signed)).toEqual(['+5', '-3', '0', '0']);
  });
});

describe('a tournament in a file', () => {
  it('comes back, and the next can be held against it', () => {
    const t = newTourney({ ...usualPlan(), kind: 'swiss', games: 4 }, { ...usual, seed: 7 });
    expect(pastOfTourney(t, '2027-01-01T12:00:00Z')).toBeNull();
    for (let n = 0; n < 4; n++) count(t, 0, n ? 0 : 1);
    const { tourney, when } = readCup(again({ when: '2027-01-01T12:00:00Z', tourney: t }))!;
    expect(tourney).toEqual({ ...t, going: false });
    const past = pastOfTourney(tourney, when)!;
    expect(past.games).toBe(4);
    expect(past.lists[0]!.get(t.meetings[0].a)).toEqual({ share: 75, games: 4 });
    expect([readCup({ tourney: t }), readCup(null), readCup({ when, tourney: {} })]).toEqual([null, null, null]);
  });
});

describe('the games out of sight', () => {
  it('leave a thread for the screen, and always play', () => {
    expect([1, 2, 8, 16, 64].map((n) => crewSize(n))).toEqual([1, 1, 7, 15, 24]);
  });
});

describe('what he went by, free to choose', () => {
  it('is noted for the side to move, no strategy too', () => {
    const state = createGame(arenaBattle({ ...usual, seed: 3 }, 0), 1);
    const used: Used = {};
    noteUsed(used, state);
    state.designs = { [state.active]: { strategy: { id: 'some', idle: false } } } as never;
    noteUsed(used, state);
    noteUsed(used, state);
    expect(used).toEqual({ [state.active]: { [NO_STRATEGY]: 1, some: 2 } });
  });
  it('is told with the most used first, in how many games, and how many of those he won', () => {
    const game = (winner: 0 | 1 | null, ...ids: string[]): Result => ({ game: 0, winner, first: 0, turns: 5, how: 'objective', used: [Object.fromEntries(ids.map((id) => [id, 3])), {}] });
    const results = [game(0, 'x', 'y'), game(1, 'x'), game(null, 'x'), game(0, 'y')];
    expect(usesText(usesOf(results, 0), 4).split('\n').slice(1)).toEqual(['X: 75%, won 50%', 'Y: 50%, won 100%']);
    expect(usesText(usesOf(results, 1), 4)).toBe('');
    expect(usesText(new Map(), 0)).toBe('');
  });
  it('is told in a tournament too, but only of who was free', () => {
    const t = newTourney({ ...usualPlan(), kind: 'one', one: 'own', games: 4 }, { ...usual, seed: 7 });
    count(t, 0, 0, { [SIDES[0]]: { x: 2 }, [SIDES[1]]: { y: 2 } });
    expect(usesIn(t, 'own')).toContain('X: 100%, won 100%');
    expect(usesIn(t, t.meetings[0].b)).toBe('');
    expect(OWN_CHOICE).not.toBe('own');
  });
});
