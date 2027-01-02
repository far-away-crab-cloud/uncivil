// The arena: two commanders with the same few units on a plain field, as often as the player likes (src/war/arena.ts).
import { describe, expect, it } from 'vitest';
import { mannerIn, mannerFor, TRAIT_IDS } from '../src/engine/manner';
import { performAction } from '../src/engine/actions';
import { nextAIAction } from '../src/engine/ai';
import { inPersonWith } from '../src/engine/history';
import { capture, endTurn, followUnits, holdsAll } from '../src/engine/rules';
import { otherSide, SIDES } from '../src/engine/sides';
import type { Scenario, Unit } from '../src/engine/types';
import { TERRAIN, UNIT_STATS } from '@setting/units';
import { MANNERS } from '@setting/scenario/manners';
import {
  ARENA, goalsLeft, arenaBattle, arenaChiefs, chiefsBy, listedAs, asPeople, peopleIn, peoples, defencesFor, choiceIn, tellAnew, kindsByEra, arenaGame, arenaKinds, type Army, FORMATIONS, HIGH, levelsOf, lineUp, newRun, nextGame, openingsOf, strategiesFor, place, PLAIN_CHIEFS, playHidden,
  gamesOf, OWN_CHOICE, pairOf, readSetup, resultOf, scoreOf, seriesOf, tableOf, tableText, triesIn, type Setup, THE_FLAG, tidy, unitsOf, usualSetup, WIDE, withLevel,
} from '../src/war/arena';
import { arenaLink, askedArena } from '../src/arenaLink';
import { createGame as createBattle } from '../src/engine/rules';
import { NO_STRATEGY, STRATEGIES } from '../src/engine/strategies';
import { endOf, Recorder } from '../src/replay';
import { readReplay, replayFile, replayOk } from '../src/replays';
import { ERAS } from '../src/war/eras';
import { endingOf } from '../src/war/arenaPlay';

const usual = usualSetup();
const withArmy = (i: 0 | 1, part: Partial<Army>, setup: Setup = usual): Setup => ({ ...setup, armies: setup.armies.map((a, n) => (n === i ? { ...a, ...part } : a)) as [Army, Army] });
const at = (b: Scenario, side: string) => b.units.filter((w) => w.side === side).map((w) => `${w.type} ${w.x},${w.y}`).sort();
const across = (b: Scenario, side: string) => b.units.filter((w) => w.side === side).map((w) => `${w.type} ${WIDE - 1 - w.x},${w.y}`).sort();

describe('the arena as it begins', () => {
  it('has five of one kind and three of another on both sides, across from each other, and a flag behind each', () => {
    const b = arenaBattle(usual, 0);
    for (const side of SIDES) expect(b.units.filter((w) => w.side === side)).toHaveLength(8);
    expect(at(b, SIDES[0])).toEqual(across(b, SIDES[1]));
    expect(b.objectives).toHaveLength(2);
    for (const side of SIDES) expect(b.objectives.filter((o) => o.owner === side && o.capturedBy === otherSide(side))).toHaveLength(1);
  });

  it('has two commanders of the game to begin with', () => {
    for (const a of usual.armies) expect(MANNERS[a.chief]).toBeDefined();
  });

  it('has no commander on the field', () => {
    const b = arenaBattle(usual, 0);
    const s = arenaGame(usual, 1, 0);
    for (const unit of s.units) expect(inPersonWith(b, unit)).toBeFalsy();
  });
});

describe('the goals', () => {
  it('can be to destroy the other army, a flag or a marked unit, and another one for each side', () => {
    const b = arenaBattle(withArmy(0, { goal: 'unit', health: 50 }, withArmy(1, { goal: 'flag', points: 400 }, { ...usual, mirror: false })), 0);
    const [hunted, flag] = [b.objectives.find((o) => o.capturedBy === SIDES[0])!, b.objectives.find((o) => o.capturedBy === SIDES[1])!];
    expect(b.units.find((w) => w.id === hunted.unit)).toMatchObject({ side: SIDES[1], hp: 50 });
    expect(flag).toMatchObject({ owner: SIDES[0], whole: 400 });
    expect(flag.unit).toBeUndefined();
    const none = { ...withArmy(0, { goal: 'destroy' }, withArmy(1, { goal: 'destroy' })) };
    expect(arenaBattle(none, 0).objectives).toHaveLength(0);
  });

  it('follows a marked unit with its objective', () => {
    const s = arenaGame(withArmy(0, { goal: 'unit' }), 1, 0);
    const goal = s.objectives.find((o) => o.unit)!;
    const unit = s.units.find((w) => w.id === goal.unit)!;
    unit.y += 1;
    followUnits(s);
    expect([goal.x, goal.y]).toEqual([unit.x, unit.y]);
  });
});

describe('drawing up', () => {
  const sizes = [[1, 0, 0], [5, 3, 0], [12, 12, 12]];
  it.each(Object.keys(FORMATIONS))('puts everybody on a tile of their own on their own half: %s', (formation) => {
    for (const size of sizes) {
      const groups = usual.armies[0].groups.map((g, k) => ({ ...g, n: size[k] }));
      const places = lineUp(withArmy(0, { formation, groups }), 0);
      expect(places).toHaveLength(size.reduce((a, b) => a + b));
      expect(new Set(places.map((p) => `${p.x},${p.y}`)).size).toBe(places.length);
      for (const p of places) {
        expect(p.x).toBeGreaterThanOrEqual(0);
        expect(p.x).toBeLessThan(WIDE / 2);
        expect(p.y).toBeGreaterThanOrEqual(0);
        expect(p.y).toBeLessThan(HIGH);
      }
    }
  });

  it('moves a unit and a flag to another tile, and the same on the other side when mirrored', () => {
    const who = lineUp(usual, 0)[0].id;
    const moved = place(place(usual, 0, who, { x: 7, y: 1 })!, 0, THE_FLAG, { x: 3, y: 11 })!;
    const b = arenaBattle(moved, 0);
    expect(b.units.some((w) => w.side === SIDES[0] && w.x === 7 && w.y === 1)).toBe(true);
    expect(at(b, SIDES[0])).toEqual(across(b, SIDES[1]));
    expect(new Set(b.objectives.map((o) => `${o.x},${o.y}`))).toEqual(new Set([`${WIDE - 4},11`, '3,11']));
    expect(arenaBattle(tidy(moved), 0).units).toEqual(arenaBattle(usual, 0).units);
  });

  it('leaves the other army alone without the mirror', () => {
    const apart = { ...usual, mirror: false };
    const moved = place(apart, 0, lineUp(apart, 0)[0].id, { x: 7, y: 1 })!;
    expect(at(arenaBattle(moved, 0), SIDES[1])).toEqual(at(arenaBattle(apart, 0), SIDES[1]));
  });

  it('puts nobody on the enemy half, or on a tile that is taken', () => {
    const [one, two] = lineUp(usual, 0);
    expect(place(usual, 0, one.id, { x: WIDE - 3, y: 1 })).toBeNull();
    expect(place(usual, 0, one.id, { x: two.x, y: two.y })).toBeNull();
  });
});

describe('the units', () => {
  it('are called by what they are, each with a name of its own', () => {
    const setup = usualSetup();
    const [kind] = setup.armies[0].groups.map((g) => g.kind);
    setup.armies[0].groups = [{ kind, n: 2 }, { kind, n: 1 }];
    const names = arenaBattle(setup, 0).units.map((u) => u.name);
    expect(new Set(names).size).toBe(names.length);
    for (const n of ['1st', '2nd', '3rd']) expect(names.filter((name) => name.endsWith(`'s ${n} ${UNIT_STATS[kind].label}`))).toHaveLength(2);
  });
});

describe('Same stats', () => {
  const all = arenaKinds().slice(0, 6);
  const setup = { ...withArmy(1, { groups: all.slice(3).map((kind) => ({ kind, n: 2 })), people: undefined }, withArmy(0, { groups: all.slice(0, 3).map((kind) => ({ kind, n: 2 })), people: undefined })), mirror: false, same: true };
  const [ours, theirs] = [0, 1].map((i) => createBattle(arenaBattle(setup, 0), 1).units.filter((u) => u.side === SIDES[i]));

  it('makes every line of the second army fight as the same line of the first', () => {
    const fights = ({ id, type, hp, quality, order }: Unit) => ({ id: id.slice(2), type, hp, quality, order });
    expect(theirs.map(fights)).toEqual(ours.map(fights));
  });

  it('and leaves it its own looks and names', () => {
    expect(new Set(theirs.map((u) => u.dress))).toEqual(new Set(all.slice(3)));
    for (const u of theirs) expect(u.name).toContain(UNIT_STATS[u.dress!].label);
    expect(ours.some((u) => u.dress)).toBe(false);
  });

  it('comes along in a link, and is left alone by a mirror', () => {
    expect(readSetup(JSON.parse(JSON.stringify(setup))).same).toBe(true);
    expect(arenaBattle({ ...setup, mirror: true }, 0).units.some((u) => u.dress)).toBe(false);
  });
});

describe('what is left of the goals', () => {
  const marks = (goal: Army['goal']) => withArmy(1, { goal }, withArmy(0, { goal }));
  it('is the points of a flag, and the health of a marked unit', () => {
    const flags = arenaGame(usual, 1, 0);
    flags.objectives.find((o) => o.id === 'flag-0')!.capturePoints -= 30;
    const [one, two] = goalsLeft(flags);
    expect(one).toEqual({ what: 'Flag', left: two!.whole - 30, whole: two!.whole });
    expect(two!.left).toBe(two!.whole);
    const units = arenaGame(marks('unit'), 1, 0);
    const marked = units.units.find((u) => u.id === units.objectives.find((o) => o.id === 'unit-1')!.unit)!;
    marked.hp = 40;
    expect(goalsLeft(units)[1]).toMatchObject({ what: 'Marked unit', left: 40 });
    units.units = units.units.filter((u) => u !== marked);
    expect(goalsLeft(units)[1]!.left).toBe(0);
  });
  it('is nothing to tell where everything has to be beaten', () => {
    expect(goalsLeft(arenaGame(marks('destroy'), 1, 0))).toEqual([null, null]);
  });
});

describe('a replay of a game', () => {
  it('is kept in a file, and plays out as the game did', async () => {
    const setup = { ...usual, turns: 4 };
    const state = arenaGame(setup, 5, 1);
    const recorder = new Recorder(state, { battle: ARENA, mode: 'watch', arena: { setup, game: 1 }, annihilation: false, advanced: [], build: '' });
    while (!state.result && state.turn <= 3) {
      for (let a = nextAIAction(state); a && !state.result; a = nextAIAction(state)) {
        const told = structuredClone(a);
        performAction(state, a);
        recorder.note(state, 'a', told);
      }
      if (state.result) break;
      endTurn(state);
      recorder.note(state, 'e');
    }
    const back = await readReplay(replayFile(recorder.finish(state.result, 1)).text);
    if (typeof back === 'string') throw new Error(back);
    const end = endOf(back)!;
    const stands = (s: typeof state) => s.units.map(({ id, x, y, hp }) => `${id} ${x},${y} ${hp}`);
    expect(stands(end)).toEqual(stands(state));
    expect(end.turn).toBe(state.turn);
    expect(replayOk({ ...back, arena: undefined })).toBe(false);
  }, 30_000);
});

describe('the commanders', () => {
  it('are three plain ones and then everybody with traits', () => {
    const ids = arenaChiefs().map((c) => c.id);
    expect(ids.slice(0, 3)).toEqual(Object.keys(PLAIN_CHIEFS));
    expect(ids).toEqual(expect.arrayContaining(Object.keys(MANNERS)));
  });

  it('are listed by the name they are known by, the plain ones first, or by a trait, the most first', () => {
    expect(['Strong', 'Ann B. Cobb', 'Earl Van Dyke', 'King Ned', 'The Duke of York', 'Ned the Great', 'Balian of Ibelin'].map(listedAs)).toEqual(
      ['Strong', 'Cobb, Ann B.', 'Van Dyke, Earl', 'Ned, King', 'York, The Duke of', 'Ned the Great', 'Balian of Ibelin']);
    const all = chiefsBy();
    expect(all.slice(0, 3).map((c) => c.id)).toEqual(Object.keys(PLAIN_CHIEFS));
    const names = all.slice(3).map((c) => c.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    const levels = chiefsBy('odds').map((c) => Number(c.tag));
    expect(levels).toHaveLength(arenaChiefs().length);
    expect(levels).toEqual([...levels].sort((a, b) => b - a));
  });

  it('can be changed for the arena, and are as before everywhere else', () => {
    const id = Object.keys(MANNERS).find((c) => MANNERS[c].odds < 5)!;
    const was = { ...MANNERS[id] };
    const army = withLevel({ ...usual.armies[0], chief: id }, 'odds', 1);
    expect(levelsOf(army).odds).toBe(was.odds + 1);
    expect(MANNERS[id]).toEqual(was);
    const b = arenaBattle(withArmy(0, army), 0);
    expect(mannerIn(b, SIDES[0]).odds).not.toBe(mannerFor(id).odds);
    expect(mannerIn({ chief: b.chief }, SIDES[0])).toEqual(mannerFor(b.chief?.[SIDES[0]]));
    expect(withLevel(army, 'odds', -1).levels).toBeUndefined();
  });

  it('have no trait below 1 or above 5', () => {
    let army = usual.armies[0];
    for (let i = 0; i < 6; i++) for (const t of TRAIT_IDS) army = withLevel(army, t, 1);
    expect(Object.values(levelsOf(army)).every((l) => l === 5)).toBe(true);
  });
});

describe('the kinds of unit', () => {
  it('can all walk on its ground', () => {
    const s = arenaGame(usual, 1, 0);
    for (const kind of arenaKinds()) for (const row of s.terrain) for (const t of row) expect(TERRAIN[t].cost[kind], `${kind} on ${t}`).toBeGreaterThan(0);
  });

  it('are of every era, and can play', () => {
    const all = kindsByEra();
    expect(all.length).toBe(ERAS.length);
    expect(new Set(arenaKinds()).size).toBe(arenaKinds().length);
    for (const { types } of all) expect(new Set(types).size).toBe(types.length);
    for (const kind of arenaKinds()) {
      const groups = [{ kind, n: 4 }, ...usual.armies[0].groups.slice(1)];
      expect(playHidden(withArmy(0, { groups }, { ...usual, turns: 2 }), 1, 0).turns, kind).toBeGreaterThan(1);
    }
  });
});

describe('the strategy to begin with', () => {
  const start = (part: Partial<Army>, setup = usual) => openingsOf(withArmy(0, part, setup))[0].id;

  it('is his own choice, or the one he is told', () => {
    const own = start({});
    const other = strategiesFor('take').map((s) => s.id).filter((id) => id !== own && start({ opening: id }) === id);
    expect(other.length).toBeGreaterThan(5);
  });

  it('can be one for an army that only keeps its flag, or only fights', () => {
    const keeps = withArmy(0, { goal: 'destroy' }, { ...usual, mirror: false });
    for (const setup of [keeps, withArmy(1, { goal: 'destroy' }, keeps)]) {
      const { plan } = openingsOf(setup)[0];
      expect(plan).not.toBe('take');
      expect(strategiesFor(plan).some((s) => start({ opening: s.id }, setup) === s.id)).toBe(true);
    }
  });

  it('stays the only one if he may not switch', () => {
    const strategies = (only: boolean) => {
      const s = arenaGame(withArmy(0, { only }, { ...usual, turns: 15 }), 5, 0);
      const had = new Set<string>();
      for (let n = 0; !s.result && n < 5000; n++) {
        const act = nextAIAction(s);
        if (!act || !performAction(s, act).ok) endTurn(s);
        const now = s.designs?.[SIDES[0]]?.strategy?.id;
        if (now) had.add(now);
      }
      return had;
    };
    expect(strategies(true).size).toBe(1);
  });

  /** What he goes by on each of his turns of a game, as long as he has units enough to share out. */
  const courseOf = (setup: Setup, game: number) => {
    const s = createBattle(arenaBattle(setup, game), 50 + game);
    const had: (string | undefined)[] = [];
    for (let n = 0; !s.result && n < 5000; n++) {
      const act = nextAIAction(s);
      if (act && performAction(s, act).ok) continue;
      if (s.active === SIDES[0] && s.units.filter((v) => v.side === SIDES[0] && !v.routed).length >= 6) had.push(s.designs?.[SIDES[0]]?.strategy?.id);
      endTurn(s);
    }
    return had;
  };

  it('can be one for the defense though he has a flag to take, if he may have no other', () => {
    const mobile = withArmy(0, { opening: 'mobile', only: true }, { ...usual, turns: 12 });
    expect(openingsOf(mobile)[0]).toEqual({ plan: 'keep', id: 'mobile' });
    for (const game of [0, 1]) expect(new Set(courseOf(mobile, game)), `game ${game + 1}`).toEqual(new Set(['mobile']));
    expect(defencesFor(mobile, 0).some((s) => s.id === 'mobile')).toBe(true);
    // (without a place of his own there is nothing to defend)
    expect(defencesFor(withArmy(1, { goal: 'destroy' }, { ...usual, mirror: false }), 0)).toEqual([]);
  });

  it('is among those he might pick, when he picks it himself', () => {
    const { might } = choiceIn(createBattle(arenaBattle(withArmy(0, { opening: 'oblique', only: true }), 0), 1), 0);
    expect(might).toContain(start({}));
    expect(might.size).toBeLessThan(strategiesFor('take').length);
  });

  it('can be another from the middle of a battle on', () => {
    const s = createBattle(arenaBattle(usual, 0), 50);
    const play = (until: number) => {
      for (let n = 0; !s.result && s.turn < until && n < 5000; n++) {
        const act = nextAIAction(s);
        if (!act || !performAction(s, act).ok) endTurn(s);
      }
      return s.designs?.[SIDES[0]]?.strategy?.id;
    };
    expect(play(3)).not.toBe('mobile');
    tellAnew(s, withArmy(0, { opening: 'mobile', only: true }), 0);
    expect(play(5)).toBe('mobile');
    tellAnew(s, withArmy(0, { opening: NO_STRATEGY, only: true }), 0);
    expect(play(7)).toBeUndefined();
  });

  it('can be none at all', () => {
    const none = withArmy(0, { opening: NO_STRATEGY, only: true }, { ...usual, turns: 8 });
    expect(new Set(courseOf(none, 0))).toEqual(new Set([undefined]));
    expect(readSetup(JSON.parse(JSON.stringify(none))).armies[0].opening).toBe(NO_STRATEGY);
  });

  it('is the same in every game for one who may not switch, though nobody told him which', () => {
    const setup = withArmy(0, { only: true });
    const [{ id }] = openingsOf(setup);
    for (const game of [0, 1, 2, 3]) expect(arenaBattle(setup, game).opening?.[SIDES[0]]).toBe(id);
    expect(arenaBattle(usual, 0).opening?.[SIDES[0]]).toBeUndefined();
  });

  it('is not dropped when there is no time for it, by one who may not switch', () => {
    for (const opening of ['oblique', 'reserve']) expect(new Set(courseOf(withArmy(0, { opening, only: true }, { ...usual, turns: 10 }), 0)), opening).toEqual(new Set([opening]));
  });

  it('begins again when it has run its course, for one who may not switch', () => {
    const keeps = withArmy(0, { goal: 'destroy', opening: 'mobile', only: true }, { ...usual, mirror: false, turns: 12 });
    for (const game of [0, 2]) expect(new Set(courseOf(keeps, game)), `game ${game + 1}`).toEqual(new Set(['mobile']));
  });

  it('leaves one who may not switch something to do when none of the enemy is left', () => {
    for (const { id } of STRATEGIES) {
      const s = arenaGame(withArmy(0, { opening: id, only: true }), 1, 0);
      followUnits(s);
      s.units = s.units.filter((u) => u.side === s.active);
      for (let n = 0; n < 40 && !s.result; n++) {
        const act = nextAIAction(s);
        if (!act || !performAction(s, act).ok) endTurn(s);
      }
    }
  });
});

describe('all strategies, one after the other', () => {
  const few: Setup = { ...usual, games: 2, turns: 3, seed: 5 };
  const one = withArmy(0, { all: true }, withArmy(1, { opening: 'middle', only: true }, few));
  const both = withArmy(1, { all: true }, withArmy(0, { all: true }, few));

  it('begin with his own choice and none, and leave out those that cannot be done here', () => {
    const [his, other] = seriesOf(one);
    expect(other).toBeNull();
    expect(his!.slice(0, 2)).toEqual([OWN_CHOICE, NO_STRATEGY]);
    expect(his).toContain('oblique');
    expect(his).toContain('mobile');
    expect(his).not.toContain('river'); // there is none
    expect(new Set(his).size).toBe(his!.length);
    expect(gamesOf(one)).toBe(2 * his!.length);
    expect(gamesOf(few)).toBe(2);
  });

  it('are played for the whole number of games each, and he keeps to all but his own choice', () => {
    const [his] = seriesOf(one);
    expect([0, 1, 2, 3, 4].map((g) => triesIn(one, g)[0])).toEqual([his![0], his![0], his![1], his![1], his![2]]);
    const told = (g: number) => { const b = arenaBattle(one, g); return [b.opening?.[SIDES[0]], b.oneStrategy?.[SIDES[0]], b.opening?.[SIDES[1]], b.oneStrategy?.[SIDES[1]]]; };
    expect(told(0)).toEqual([undefined, false, 'middle', true]);
    expect(told(2)).toEqual([NO_STRATEGY, true, 'middle', true]);
    expect(told(4)).toEqual([his![2], true, 'middle', true]);
  });

  it('have the same luck, ends and first moves each', () => {
    const games = [0, 2, 4].map((g) => arenaGame(one, 5000, g));
    for (const s of games) expect([s.rngState, s.scenario.firstSide, s.units.map((u) => [u.x, u.y])]).toEqual([games[0].rngState, games[0].scenario.firstSide, games[0].units.map((u) => [u.x, u.y])]);
  });

  it('meet each of the other\'s if both go through them', () => {
    const [a, b] = seriesOf(both);
    expect(gamesOf(both)).toBe(2 * a!.length * b!.length);
    const pairs = Array.from({ length: gamesOf(both) }, (_, g) => triesIn(both, g, seriesOf(both)).join(' v '));
    expect(new Set(pairs).size).toBe(a!.length * b!.length);
  });

  it('come in another order if he wants it, the same with the same number for the luck', () => {
    const shuffled = withArmy(0, { all: true, mixed: true }, one);
    const order = (seed: number) => seriesOf(newRun({ ...shuffled, seed }).setup)[0]!;
    expect(order(5)).toEqual(order(5));
    expect(order(5)).not.toEqual(order(6));
    expect([...order(5)].sort()).toEqual([...seriesOf(one)[0]!].sort());
    expect(seriesOf(newRun(one).setup)[0]).toEqual(seriesOf(one)[0]);
  });

  it('are counted in a table', () => {
    const run = newRun(both);
    const [a, b] = seriesOf(both);
    const game = (i: number, k: number, n: number) => (i * b!.length + k) * 2 + n;
    const won = (g: number, winner: 0 | 1 | null) => run.results.push({ game: g, winner, first: 0, turns: 5, how: 'objective' });
    won(game(0, 0, 0), 0);
    won(game(0, 0, 1), null);
    won(game(2, 1, 0), 1);
    const { lists, pairs } = tableOf(run);
    expect(pairs.get(pairOf(a![0], b![0]))).toMatchObject({ won: 1, lost: 0, drawn: 1, share: 75 });
    expect(pairs.get(pairOf(a![2], b![1]))).toMatchObject({ won: 0, lost: 1, drawn: 0, share: 0 });
    expect(lists[0]![0]).toMatchObject({ id: a![0], share: 75 });
    expect(lists[1]![0]).toMatchObject({ id: b![1], won: 1, share: 100 });
    expect(tableText(run, ['A', 'B']).split('\n')).toHaveLength(1 + a!.length * b!.length);
    expect(tableText(newRun(one), ['A', 'B']).split('\n')).toHaveLength(1 + seriesOf(one)[0]!.length);
  });

  it('are kept with the setup and go with its link', () => {
    const set = withArmy(0, { all: true, mixed: true }, few);
    expect(askedArena(arenaLink(newRun(set).setup))).toEqual(readSetup(set));
    expect(readSetup(set).armies[0]).toMatchObject({ all: true, mixed: true });
  });
});

describe('the games', () => {
  // few units close together and few turns: what is asked here is not who wins
  const short: Setup = { ...usual, turns: 10, seed: 7, games: 4 };

  it('go the same way again with the same number for the luck', () => {
    const [a, b] = [newRun(short), newRun(short)].map((run) => playHidden(short, run.seed, 1));
    expect(a).toEqual(b);
    expect(newRun({ ...short, seed: 8 }).seed).not.toBe(newRun(short).seed);
  });

  it('let each side begin in turn, or always the same one', () => {
    const firsts = (setup: Setup) => [0, 1, 2, 3].map((g) => arenaBattle(setup, g).firstSide);
    expect(new Set(firsts(usual)).size).toBe(2);
    for (const i of [0, 1] as const) expect(new Set(firsts({ ...usual, first: i }))).toEqual(new Set([SIDES[i]]));
  });

  it('are a draw when the time is over', () => {
    const s = arenaGame({ ...usual, turns: 10 }, 1, 0);
    s.turn = s.scenario.turnLimit;
    endTurn(s);
    endTurn(s);
    expect(s.result).toMatchObject({ reason: 'turnLimit' });
    expect(resultOf(usual, 0, endingOf(s)).winner).toBeNull();
  });

  it('are counted for the commander, whichever end he had', () => {
    const score = scoreOf([0, 1, null].map((winner, game) => ({ game, winner, turns: 10, first: 0, how: 'objective' })) as Parameters<typeof scoreOf>[0]);
    expect(score).toMatchObject({ games: 3, won: [1, 1], draws: 1, share: [50, 50], turns: 10 });
  });

  it('go on from the next one', () => {
    const run = newRun(short, true);
    expect(nextGame(run)).toBe(0);
    run.results.push(playHidden(short, run.seed, 0));
    expect(nextGame(run)).toBe(1);
  });
});

describe('what is kept of a setup', () => {
  it('comes back as it was', () => {
    const mine = { ...withArmy(0, withLevel({ ...usual.armies[0], formation: 'wedge', goal: 'unit' }, 'reserve', 1)), mirror: false, games: 50 };
    expect(readSetup(JSON.parse(JSON.stringify(mine)))).toEqual(mine);
  });

  it('goes into an address and comes out of it', () => {
    const mine = { ...place(withArmy(1, withLevel({ ...usual.armies[1], goal: 'destroy', opening: STRATEGIES[0].id, only: true }, 'losses', 1)), 0, THE_FLAG, { x: 3, y: 2 })!, mirror: false, seed: 9, games: 200 };
    const link = arenaLink(mine);
    expect(link).toMatch(/^\?arena=[\w-]+$/);
    expect(askedArena(link)).toEqual(JSON.parse(JSON.stringify(mine)));
    expect(askedArena(arenaLink(usual))).toEqual(usual);
    for (const broken of ['?arena=', '?arena=%%%', link.slice(0, -9)]) expect(askedArena(broken)).toEqual(usual);
    expect(askedArena('?battle=x')).toBeNull();
  });

  it('is the usual one when it makes no sense', () => {
    for (const bad of [null, 'x', {}, withArmy(0, { chief: 'nobody at all' }), withArmy(1, { formation: 'heap' }), withArmy(0, { points: 7 }), withArmy(0, { chief: 'constructor' }), withArmy(1, { formation: 'toString' })]) expect(readSetup(bad)).toEqual(usual);
  });

  it('takes nothing that the game does not know, and no number it cannot play', () => {
    const odd = { ...usual, turns: 1e9, games: 0.5, seed: -1, ground: '__proto__', speed: 'warp', first: 7, mirror: 'yes', more: 'x', armies: usual.armies.map((a) => ({ ...a, hair: 'red', flag: { x: 99, y: 0 }, places: { '0-0': { x: 2, y: 3, z: 1 }, '0-1': { x: -1, y: 0 }, nobody: { x: 1, y: 1 } } })) };
    expect(readSetup(odd)).toStrictEqual({ ...usual, armies: usual.armies.map((a) => ({ ...a, places: { '0-0': { x: 2, y: 3 } } })) });
  });

  it('has only kinds that can fight on a plain', () => {
    expect(arenaKinds().length).toBeGreaterThan(5);
    expect(unitsOf(usual, 0)).toMatchObject({ groups: usual.armies[0].groups });
  });
});

describe('when each army has taken the flag of the other', () => {
  /** Both flags fall, that of the second to move first or last, and the turns end. */
  const fought = (first: 0 | 1, old = false) => {
    const s = createBattle(arenaBattle({ ...usual, first }, 0), 1);
    if (old) s.scenario.oldTaken = true;
    for (const side of [SIDES[first], otherSide(SIDES[first])]) {
      const o = s.objectives.find((q) => q.capturedBy === side)!;
      const u = s.units.find((v) => v.side === side)!;
      Object.assign(u, { x: o.x, y: o.y });
      capture(s, u, true);
      if (side === SIDES[first]) endTurn(s);
    }
    const holds = holdsAll(s);
    endTurn(s);
    return { holds, winner: s.result?.winner };
  };

  it.each([0, 1] as const)('the one that did it first wins, and it does not matter which of the two that is (%i)', (first) => {
    expect(fought(first)).toEqual({ holds: SIDES[first], winner: SIDES[first] });
  });

  it('is as it was in an older replay', () => {
    expect(fought(1, true).holds).toBe(SIDES[0]);
  });
});

describe('whose army it is', () => {
  const put = (id: string, i: 0 | 1 = 0, setup: Setup = usual): Setup => ({ ...setup, armies: setup.armies.map((a, n) => (n === i ? asPeople(a, id) : a)) as [Army, Army] });

  it('is the first there is to begin with, and every army has three kinds that can fight here', () => {
    expect(peopleIn(usual.armies[0])).toEqual({ name: peoples()[0].name, mixed: false });
    for (const p of peoples()) {
      expect(p.kinds.every((k) => arenaKinds().includes(k)), p.id).toBe(true);
      expect(p.had.has(p.kinds[0]), p.id).toBe(true);
    }
    expect(new Set(peoples().map((p) => p.id)).size).toBe(peoples().length);
  });

  it('puts the kinds of another on the lines, as many of each as before', () => {
    for (const p of peoples()) {
      const army = put(p.id).armies[0];
      expect(army.groups.map((g) => g.kind), p.id).toEqual(p.kinds);
      expect(army.groups.map((g) => g.n)).toEqual(usual.armies[0].groups.map((g) => g.n));
      const b = arenaBattle(put(p.id), 0);
      for (const side of SIDES) expect(b.units.filter((w) => w.side === side), p.id).toHaveLength(8);
    }
  });

  it('lets any line be changed after that, and says so', () => {
    const last = peoples().at(-1)!;
    const army = put(last.id).armies[0];
    const own = arenaKinds().find((k) => !last.had.has(k));
    if (!own) return;
    const mixed = { ...army, groups: army.groups.map((g, i) => (i === 1 ? { ...g, kind: own } : g)) };
    expect(peopleIn(mixed)).toEqual({ name: last.name, mixed: true });
    const b = arenaBattle(withArmy(0, mixed), 0);
    expect(b.units.filter((w) => w.side === SIDES[0] && w.type === own)).toHaveLength(3);
  });

  it('goes with the setup, also in a link, and a name nobody has is left out', () => {
    const last = peoples().at(-1)!.id;
    expect(readSetup(JSON.parse(JSON.stringify(put(last)))).armies[0].people).toBe(last);
    expect(readSetup({ ...usual, armies: [{ ...usual.armies[0], people: 'nobody' }, usual.armies[1]] }).armies[0].people).toBeUndefined();
  });
});
