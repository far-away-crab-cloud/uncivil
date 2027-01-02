// A tournament in the arena: who meets whom, what both sides have, and the table (src/war/tourney.ts).
import { describe, expect, it } from 'vitest';
import { SIDES } from '../src/engine/sides';
import { usualSetup } from '../src/war/arena';
import { chanceOf, count, crossText, type Entrant, entrantsOf, type Field, FIELDS, gameOf, gamesIn, isDone, newTourney, nextOf, type Plan, playedIn, rankingOf, readPlan, readTourney, selfCheck, selfShare, shareOf, type Tourney, usualPlan } from '../src/war/tourney';

const setup = { ...usualSetup(), seed: 7 };
const some = (n: number): Entrant[] => Array.from({ length: n }, (_, i) => ({ id: `e${String(i).padStart(3, '0')}`, name: `E${String(i).padStart(3, '0')}` }));
const plan = (part: Partial<Plan>): Plan => ({ ...usualPlan(), what: 'strategies', games: 4, ...part });
/** Played to its end, the one with the lower number winning every game. */
const played = (t: Tourney): Tourney => {
  for (let next = nextOf(t, new Map()); next; next = nextOf(t, new Map())) {
    const m = t.meetings[next.meeting];
    count(t, next.meeting, m.a < m.b ? 0 : 1);
  }
  return t;
};

describe('who meets whom', () => {
  it.each([8, 9, 40, 104])('in a Swiss of %i: nobody twice, and everybody in every round or with a bye', (n) => {
    const t = played(newTourney(plan({ kind: 'swiss', rounds: 5 }), setup, some(n)));
    expect(new Set(t.meetings.map((m) => [m.a, m.b].sort().join(' '))).size).toBe(t.meetings.length);
    for (let round = 1; round <= 5; round++) {
      const there = [...t.meetings.filter((m) => m.round === round).flatMap((m) => [m.a, m.b]), ...t.byes.filter((b) => b.round === round).map((b) => b.id)];
      expect(new Set(there).size).toBe(n);
      expect(there).toHaveLength(n);
    }
    expect(new Set(t.byes.map((b) => b.id)).size).toBe(t.byes.length);
    expect(rankingOf(t)[0].id).toBe('e000');
    expect([isDone(t), t.going, t.meetings.reduce((s, m) => s + playedIn(m), 0)]).toEqual([true, false, gamesIn(t)]);
  });

  it('has no more rounds than there are others to meet', () => {
    const t = played(newTourney(plan({ kind: 'swiss', rounds: 15 }), setup, some(4)));
    expect(t.meetings).toHaveLength(6);
  });

  it('in a round robin is each with each, and the ranking is right', () => {
    const t = played(newTourney(plan({ kind: 'all' }), setup, some(6)));
    expect(t.meetings).toHaveLength(15);
    expect(rankingOf(t).map((r) => r.id)).toEqual(some(6).map((e) => e.id));
    expect([shareOf(t, 'e000', 'e003'), shareOf(t, 'e003', 'e000'), shareOf(t, 'e003', 'e003')]).toEqual([{ share: 100, games: 4 }, { share: 0, games: 4 }, null]);
  });

  it('in one against all is the one with each of the others', () => {
    const t = newTourney(plan({ kind: 'one', one: 'e002' }), setup, some(6));
    expect(t.meetings.map((m) => [m.a, m.b])).toEqual(['e000', 'e001', 'e003', 'e004', 'e005'].map((b) => ['e002', b]));
  });

  it('goes on with the next game that nobody plays yet', () => {
    const t = newTourney(plan({ kind: 'all' }), setup, some(3));
    expect(nextOf(t, new Map())).toEqual({ meeting: 0, game: 0 });
    expect(nextOf(t, new Map([[0, 3]]))).toEqual({ meeting: 0, game: 3 });
    expect(nextOf(t, new Map([[0, 4]]))).toEqual({ meeting: 1, game: 0 });
    expect(nextOf(t, new Map([[0, 4], [1, 4], [2, 4]]))).toBeNull();
  });
});

describe('with Play self', () => {
  it.each([['swiss', 8], ['swiss', 9], ['all', 6]] as const)('in a %s of %i everybody meets himself once, and the ranking is as without', (kind, n) => {
    const [t, without] = [true, undefined].map((self) => played(newTourney(plan({ kind, rounds: 3, self }), setup, some(n))));
    expect(t.meetings.filter((m) => m.a === m.b).map((m) => m.a).sort()).toEqual(some(n).map((e) => e.id));
    expect(t.meetings.filter((m) => m.a !== m.b)).toEqual(without.meetings);
    expect(rankingOf(t)).toEqual(rankingOf(without));
    expect(gamesIn(t)).toBe(gamesIn(without) + 4 * n);
    expect([isDone(t), t.meetings.reduce((s, m) => s + playedIn(m), 0)]).toEqual([true, gamesIn(t)]);
  });

  it('in one against all only the one meets himself', () => {
    const t = newTourney(plan({ kind: 'one', one: 'e002', self: true }), setup, some(4));
    expect(t.meetings.filter((m) => m.a === m.b).map((m) => m.a)).toEqual(['e002']);
  });

  it('shows what the first army made, in the table and in all', () => {
    const t = newTourney(plan({ kind: 'all', self: true }), setup, some(3));
    expect(selfShare(t)).toBeNull();
    for (const winner of [0, 0, 0, 1] as const) count(t, 0, winner);
    for (const winner of [1, 1, null, null] as const) count(t, 1, winner);
    expect([shareOf(t, 'e000', 'e000'), shareOf(t, 'e001', 'e001'), shareOf(t, 'e002', 'e002')]).toEqual([{ share: 75, games: 4 }, { share: 25, games: 4 }, null]);
    expect(selfShare(t)).toEqual({ share: 50, games: 8 });
    expect(crossText(t).split('\n').slice(1).map((l, i) => l.split('\t')[5 + i])).toEqual(['75', '25', 'x']);
  });

  it('knows how far luck goes', () => {
    expect(chanceOf(5, 5)).toBe(1);
    expect(chanceOf(0, 0)).toBe(1);
    expect(chanceOf(4, 0)).toBeCloseTo(0.125, 10);
    expect(chanceOf(8, 2)).toBeCloseTo(112 / 1024, 10);
    expect(chanceOf(2, 8)).toBeCloseTo(112 / 1024, 10);
    expect(chanceOf(60, 40)).toBeCloseTo(0.0569, 4);
    expect(chanceOf(1040, 1040)).toBeCloseTo(1, 6);
  });

  /** Each against himself, with so many of his 40 games won by the first army. */
  const against = (wins: number[], games = 40) => {
    const t = newTourney(plan({ kind: 'all', games, self: true }), setup, some(wins.length));
    wins.forEach((won, i) => { for (let g = 0; g < games; g++) count(t, i, g < won ? 0 : 1); });
    return t;
  };

  it('flags whoever is further from even than luck explains, either way, and nobody else', () => {
    const check = selfCheck(against([20, 26, 31, 9, 14]));
    expect([...check.flagged]).toEqual(['e002', 'e003']);
    expect([check.all, check.enough]).toEqual([false, true]);
  });

  it('sees a lean in all of them together that no row shows alone', () => {
    const check = selfCheck(against([25, 25, 25, 25, 25, 25]));
    expect([check.flagged.size, check.all]).toEqual([0, true]);
  });

  it('judges nobody before all his games are played, or when they are too few', () => {
    const t = newTourney(plan({ kind: 'all', games: 40, self: true }), setup, some(3));
    for (let g = 0; g < 39; g++) count(t, 0, 0);
    expect([selfCheck(t).flagged.size, selfCheck(t).all]).toEqual([0, null]);
    count(t, 0, 0);
    expect([...selfCheck(t).flagged]).toEqual(['e000']);
    expect([selfCheck(against([4, 4, 4], 4)).flagged.size, selfCheck(against([4, 4, 4], 4)).enough]).toEqual([0, false]);
  });

  it('gives each of them luck of his own', () => {
    const p = plan({ kind: 'all', self: true });
    const t = newTourney(p, setup);
    const lucks = t.meetings.filter((m) => m.a === m.b).flatMap((m) => [0, 1, 2, 3].map((g) => gameOf(t, m, g).luck));
    expect(new Set(lucks).size).toBe(4 * t.entrants.length);
  });

  it('is off unless it was ticked, and is kept', () => {
    expect([readPlan(null).self, readPlan({ self: true }).self]).toEqual([undefined, true]);
  });
});

describe('what is compared', () => {
  const two = (what: Field) => {
    const p = plan({ what, kind: 'all', trait: 'timing' });
    const all = entrantsOf(p, setup);
    const t = newTourney(p, setup, all);
    return { all, t, battle: gameOf(t, { a: all[1].id, b: all.at(-1)!.id }, 0).battle };
  };

  it.each(Object.keys(FIELDS) as Field[])('%s: the same number of units for both, and nobody is there twice', (what) => {
    const { all, battle } = two(what);
    expect(new Set(all.map((e) => e.id)).size).toBe(all.length);
    expect(all.length).toBeGreaterThan(3);
    const [one, other] = SIDES.map((s) => battle.units.filter((u) => u.side === s).length);
    expect(one).toBe(other);
    expect(one).toBe(8);
  });

  it('strategies: each keeps to its own, led by the same commander', () => {
    const { all, battle } = two('strategies');
    expect(SIDES.map((s) => battle.opening![s])).toEqual([all[1].id, all.at(-1)!.id]);
    expect(SIDES.map((s) => battle.oneStrategy![s])).toEqual([true, true]);
    expect(battle.manners![SIDES[0]]).toEqual(battle.manners![SIDES[1]]);
  });

  it('commanders and levels: only he differs, or only the trait', () => {
    const chiefs = two('chiefs');
    expect(SIDES.map((s) => chiefs.battle.chief![s])).toEqual([chiefs.all[1].id, chiefs.all.at(-1)!.id]);
    const { battle } = two('levels');
    const [a, b] = SIDES.map((s) => battle.manners![s] as unknown as Record<string, number>);
    expect(Object.keys(a).filter((k) => a[k] !== b[k])).toEqual(['timing']);
  });

  it('kinds: a whole army of each', () => {
    const { all, battle } = two('kinds');
    expect(SIDES.map((s) => [...new Set(battle.units.filter((u) => u.side === s).map((u) => u.type))])).toEqual([[all[1].id], [all.at(-1)!.id]]);
  });

  it('gives both each end as often in four games, and the first move', () => {
    const { t, all } = two('strategies');
    const seen = [0, 1, 2, 3].map((g) => {
      const { battle } = gameOf(t, { a: all[0].id, b: all[1].id }, g);
      return `${battle.units.find((u) => u.side === SIDES[0])!.x < battle.width / 2} ${battle.firstSide === SIDES[0]}`;
    });
    expect(new Set(seen).size).toBe(4);
  });
});

describe('who has nobody to meet', () => {
  it('gets the points when the round is over, and not before', () => {
    const t = newTourney(plan({ kind: 'swiss', rounds: 3 }), setup, some(5));
    const { id } = t.byes[0];
    const points = () => rankingOf(t).find((r) => r.id === id)!.points;
    expect(points()).toBe(0);
    for (let i = 0; i < 8; i++) {
      expect(points()).toBe(0);
      count(t, Math.floor(i / 4), 0);
    }
    expect(t.byes).toHaveLength(2); // the next round is paired up
    expect(points()).toBe(4);
  });
});

describe('a tournament that was put away', () => {
  it('goes on as it was, and is left out if it has somebody nobody knows', () => {
    const p = plan({ kind: 'swiss', rounds: 3 });
    const t = newTourney(p, setup);
    count(t, 0, 0);
    const back = readTourney(JSON.parse(JSON.stringify(t)))!;
    expect(back).toEqual({ ...t, going: false });
    expect(played(back).meetings).toEqual(played(t).meetings);
    expect(readTourney({ ...t, entrants: [...t.entrants, { id: 'nobody', name: 'Nobody' }] })).toBeNull();
    expect(readTourney('?')).toBeNull();
  });

  it('can be copied as a table, the best first', () => {
    const lines = crossText(played(newTourney(plan({ kind: 'all' }), setup, some(3)))).split('\n').map((l) => l.split('\t'));
    expect(lines).toEqual([['', 'Name', 'Points', 'Games', '%', '1', '2', '3'], ['1', 'E000', '8', '8', '100.0', 'x', '100', '100'], ['2', 'E001', '4', '8', '50.0', '0', 'x', '100'], ['3', 'E002', '0', '8', '0.0', '0', '0', 'x']]);
  });
});
