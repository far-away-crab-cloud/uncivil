// The strategies a commander can pick from (src/engine/strategies.ts), on open fields made for them.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { performAction } from '../src/engine/actions';
import { nextAIAction } from '../src/engine/ai';
import { AROUND, LURE, mannerOf, USUAL } from '../src/engine/commander';
import { FOOT, kindsThat } from '../src/engine/kinds';
import { manhattan } from '../src/engine/rules';
import { otherSide, SIDE, SIDES } from '../src/engine/sides';
import { COUNTER, FLANK, LONGER, MIDDLE, RESERVE, STAY_BEHIND, STRATEGIES } from '../src/engine/strategies';
import type { GameState, Scenario, Side, UnitSpec } from '../src/engine/types';
import { orderLine, orderWord } from '../src/ui/orderWords';
import { MANNERS } from '@setting/scenario/manners';
import { ROSTER_ORDER } from '@setting/units';
import { field, the, u } from './field';

const [US, THEM] = SIDES;
// (of the war that the test runs with)
const RIDER = kindsThat('rides').find((k) => ROSTER_ORDER.includes(k))!;
const man = (id: string, side: Side, x: number, y: number) => u(id, side, x, y, FOOT);
const row = Array.from({ length: 13 }, () => '.'.repeat(24));
const hill = { id: 'hill', name: 'hill', x: 20, y: 6, owner: THEM, capturedBy: US };
const guard = (id: string, x: number, y: number): UnitSpec => ({ ...man(id, THEM, x, y), order: { kind: 'hold', radius: 0 } });
const foot = (x: number) => [0, 1, 2, 3, 4].map((i) => man(`f${i}`, US, x, 4 + i));
const riders = (x: number, y: number, n = 3) => [0, 1, 2].slice(0, n).map((i) => u(`r${i}`, US, x - i, y, RIDER));
/** His line across the way to the hill, and one unit on the hill. */
const line = (x: number) => [...[0, 1, 2, 3, 4].map((i) => guard(`g${i}`, x, 4 + i)), guard('last', 20, 6)];
const battle = (units: UnitSpec[], more: Partial<Scenario> = {}) => field(row, units, { objectives: [hill], turnLimit: 20, firstSide: US, routThreshold: { [US]: 0, [THEM]: 0 } as Record<Side, number>, ...more });
const design = (s: GameState) => {
  nextAIAction(s);
  return s.designs![s.active]!;
};
const turn = (s: GameState) => {
  for (let a = nextAIAction(s); a; a = nextAIAction(s)) performAction(s, a);
};
const flankers = (s: GameState) => Object.entries(design(s).tasks).filter(([, t]) => t.as === 'flank').map(([id]) => id).sort();

describe('Pin and flank', () => {
  it('is picked with enough foot and riders, who wait until the line is pinned', () => {
    const s = battle([...foot(3), ...riders(3, 11), ...line(14)]);
    expect(design(s).strategy).toEqual({ id: 'flank', go: false, since: 1 });
    expect(flankers(s)).toEqual(['r0', 'r1', 'r2']);
  });

  it('is not picked without enough of both, or with nobody on the place', () => {
    expect(design(battle([...foot(3), ...riders(3, 11, 2), ...line(14)])).strategy).toBeUndefined();
    expect(design(battle([...foot(3).slice(0, 3), ...riders(3, 11), ...line(14)])).strategy).toBeUndefined();
    expect(design(battle([...foot(3), ...riders(3, 11), ...line(14).slice(0, 5)])).strategy?.id).not.toBe('flank');
  });

  it('sends the riders round the line, together, once it is pinned', () => {
    const s = battle([...foot(13), ...riders(12, 11), ...line(14)]);
    expect(design(s).strategy).toEqual({ id: 'flank', go: true, since: 1 });
    const off = ['r0', 'r1', 'r2'].map((id) => manhattan(the(s, id), hill));
    turn(s);
    ['r0', 'r1', 'r2'].forEach((id, i) => expect(manhattan(the(s, id), hill), id).toBeLessThan(off[i]));
    expect(manhattan(the(s, 'r0'), the(s, 'r1'))).toBeLessThanOrEqual(3);
  });

  it('does not keep the riders waiting for ever', () => {
    const s = battle([...foot(3), ...riders(3, 11), ...line(14)]);
    s.designs = { [US]: { turn: 3, plan: 'take', main: 'hill', go: true, since: 1, sent: 0, tasks: {}, strategy: { id: 'flank', go: false, since: 1 } } };
    s.turn = 4;
    expect(design(s).strategy).toEqual({ id: 'flank', go: true, since: 1 });
  });

  it('goes on with one rider fewer', () => {
    const s = battle([...foot(3), ...riders(3, 11, 2), ...line(14)]);
    s.designs = { [US]: { turn: 1, plan: 'take', main: 'hill', go: true, since: 1, sent: 0, tasks: {}, strategy: { id: 'flank', go: true, since: 1 } } };
    s.turn = 2;
    expect(design(s).strategy).toEqual({ id: 'flank', go: true, since: 1 });
    expect(flankers(s)).toEqual(['r0', 'r1']);
  });

  it('is named in the orders of the commander', () => {
    const s = battle([...foot(3), ...riders(3, 11), ...line(14)]);
    const d = design(s);
    expect(orderLine(s, US, d)).toBe(`${SIDE[US].name} commander: ${d.go ? 'take' : 'assemble for'} hill. Strategy: pin and flank (5 to attack, 3 to flank later)`);
    expect([orderWord(d, d.tasks.r0), orderWord({ ...d, strategy: { id: 'flank', go: true, since: 1 } }, d.tasks.r0)]).toEqual(['Assemble', 'Flank']);
  });
});

describe('Pin and flank, for those with a post', () => {
  const post = (spec: UnitSpec): UnitSpec => ({ ...spec, order: { kind: 'defend', x: spec.x, y: spec.y, radius: 2 } });
  const north = [post(u('n0', US, 3, 0, RIDER)), post(u('n1', US, 2, 0, RIDER)), post(man('n2', US, 1, 0))];

  it('calls them all in, the riders to go around too', () => {
    const { tasks } = design(battle([...foot(3), ...riders(3, 11), ...north, ...line(14)]));
    expect(['n0', 'n1', 'n2'].map((id) => tasks[id]?.as)).toEqual(['flank', 'flank', 'take']);
  });

  it('does not wait for the turn that the battle named', () => {
    const later = north.map((n) => ({ ...n, order: { ...n.order, untilTurn: 6 } as UnitSpec['order'] }));
    const { tasks } = design(battle([...foot(3), ...riders(3, 11), ...later, ...line(14)]));
    expect(tasks.n0?.as).toBe('flank');
  });

  it('leaves them where they are in historical mode', () => {
    const s = battle([...foot(3), ...riders(3, 11), ...north, ...line(14)]);
    s.asOrdered = true;
    const { strategy, tasks } = design(s);
    expect(strategy?.id).toBe('flank');
    expect([tasks.n0, tasks.n1, tasks.n2]).toEqual([undefined, undefined, undefined]);
  });

  it('goes around both ends', () => {
    const s = battle([...foot(13), ...riders(12, 12), post(u('n0', US, 12, 0, RIDER)), post(u('n1', US, 11, 0, RIDER)), ...line(14)]);
    turn(s);
    expect(the(s, 'r0').y).toBeGreaterThan(6);
    expect(the(s, 'n0').y).toBeLessThan(6);
    expect(the(s, 'n0').x).toBeGreaterThan(12);
  });

  it('leaves somebody at a place of ours', () => {
    const camp = { id: 'camp', name: 'camp', x: 1, y: 0, owner: US, capturedBy: THEM };
    const { tasks } = design(battle([...foot(8), ...riders(8, 11), ...north, ...line(14)], { objectives: [hill, camp] }));
    expect(['n0', 'n1', 'n2'].filter((id) => !tasks[id])).toHaveLength(1);
  });
});

describe('Breaking through the middle', () => {
  // from the top of the map to the bottom, two thick but for one spot
  const wall = [0, 2, 4, 6, 8, 10, 12].flatMap((y) => [guard(`w${y}`, 14, y), ...(y === 4 ? [] : [guard(`v${y}`, 15, y)])]);
  const strong = [2, 3, 4, 5].map((y) => man(`s${y}`, US, 12, y));
  const weak = [0, 1, 2].map((i) => u(`r${i}`, US, 9, 3 + i, RIDER, 60 + i));
  const army = (more: UnitSpec[] = []) => battle([...strong, ...weak, ...wall, guard('last', 20, 6), ...more]);

  it('is picked for a line that nobody can get around, and goes for the thin spot', () => {
    const { strategy, tasks } = design(army());
    expect(strategy).toMatchObject({ id: 'middle', go: false, who: ['s2', 's3', 's4', 's5'] });
    expect(['r0', 'r1', 'r2'].map((id) => tasks[id].as)).toEqual(['flank', 'flank', 'flank']);
  });

  it('is not picked where there is a way around', () => {
    expect(design(battle([...strong, ...weak, ...line(14)])).strategy?.id).not.toBe('middle');
  });

  it('sends the riders through once the spot is worn', () => {
    const s = army();
    for (const e of s.units) if (e.side === THEM) e.hp = 50;
    const d = design(s);
    expect(d.strategy).toMatchObject({ id: 'middle', go: true });
    expect(orderWord(d, d.tasks.r0)).toBe('Break through');
  });
});

describe('A general who is sure of himself', () => {
  const sure = (id: string | undefined, more: UnitSpec[] = []) =>
    battle([...foot(3), ...riders(5, 11), ...more, u('lone', THEM, 9, 12, RIDER), guard('last', 20, 6)], id ? { chief: { [US]: id } } : {});
  const chasers = (s: GameState) => Object.values(design(s).tasks).filter((t) => t.as === 'strike' && t.place === 'lone').length;
  const known = Object.keys(MANNERS).find((id) => MANNERS[id].confidence);

  it.runIf(known)('asks for lower odds the more he outnumbers the enemy, and rides after a bait', () => {
    expect(mannerOf(sure(known), US).odds).toBeLessThan(USUAL.odds);
    expect(chasers(sure(known))).toBeGreaterThanOrEqual(LURE.pack);
    expect(chasers(sure(undefined))).toBe(0);
  });
});

describe('The reserve strike', () => {
  const eight = (x: number) => Array.from({ length: 8 }, (_, i) => man(`f${i}`, US, x, 2 + i));

  it('keeps the best quarter back, and the same ones for as long as it takes', () => {
    const s = battle([...eight(3), ...line(14)]);
    const d = design(s);
    expect([d.strategy?.id, d.strategy?.go, d.strategy?.who?.length]).toEqual(['reserve', false, 2]);
    expect(Object.values(d.tasks).filter((t) => t.as === 'reserve')).toHaveLength(2);
    s.turn = 5; // nobody has met the enemy yet: the turns of waiting have not begun
    expect(design(s).strategy).toMatchObject({ go: false, who: d.strategy!.who });
    expect(design(battle([...eight(3).slice(0, 7), ...line(14)])).strategy).toBeUndefined();
    // nor when he needs every man at the front
    expect(design(battle([...eight(3), ...line(14), guard('more', 15, 6)])).strategy).toBeUndefined();
  });

  it('strikes together where the line is worn', () => {
    const units = [...eight(13).slice(1, 7).map((x, i) => ({ ...x, id: `f${i}`, name: `f${i}` })), man('f6', US, 9, 5), man('f7', US, 9, 6), ...line(14).map((g) => (['g0', 'g1'].includes(g.id) ? { ...g, hp: 40 } : g))];
    const s = battle(units);
    const { strategy, tasks } = design(s);
    expect(strategy).toMatchObject({ id: 'reserve', go: true, who: ['f6', 'f7'] });
    expect(tasks.f6).toEqual(tasks.f7);
    expect(tasks.f6.as).toBe('strike');
    expect(['g0', 'g1']).toContain(tasks.f6.place);
    const off = manhattan(the(s, 'f6'), the(s, tasks.f6.place));
    const at = { ...the(s, tasks.f6.place) };
    turn(s);
    expect(manhattan(the(s, 'f6'), at)).toBeLessThan(off);
  });
});

describe('The counterstroke', () => {
  const camp = { id: 'camp', name: 'camp', x: 20, y: 6, owner: US, capturedBy: THEM };
  const holders = [2, 4, 6, 8, 10].map((y, i) => ({ ...man(`h${i}`, US, 18, y), order: { kind: 'defend', x: 18, y, radius: 1 } as const }));
  const comers = [4, 6, 8].map((y) => man(`e${y}`, THEM, 13, y));
  const kept = (fielded: number) => {
    const s = battle([...holders, man('at', US, 20, 6), ...comers], { objectives: [camp] });
    s.fielded[THEM] = fielded;
    return s;
  };

  it('waits while the enemy is fresh, and says so', () => {
    const s = kept(300);
    const d = design(s);
    expect([d.plan, d.strategy?.id, d.strategy?.go]).toEqual(['keep', 'counter', false]);
    expect(orderLine(s, US, d)).toContain('hold the ground. Strategy: counterstroke');
  });

  it('goes over to the attack once he is spent, but for whoever keeps the place', () => {
    const s = kept(600);
    const d = design(s);
    expect(d.strategy?.go).toBe(true);
    expect(Object.values(d.tasks).filter((t) => t.as === 'strike').length).toBeGreaterThanOrEqual(3);
    expect(d.tasks.at).toBeUndefined();
    expect(orderLine(s, US, d)).toContain('counterattack. Strategy: counterstroke');
    turn(s);
    expect(holders.filter((h) => the(s, h.id).x < 18).length).toBeGreaterThanOrEqual(3);
  });
});

describe('A commander who fights in person', () => {
  const king = (hp: number, more: UnitSpec[] = []) =>
    battle([u('king', US, 8, 6, RIDER, hp), ...more, ...[4, 5, 6, 7, 8].map((y) => man(`e${y}`, otherSide(US), 14, y))], {
      characters: [{ id: 'k', name: 'King', title: '', side: US, face: '', units: ['king'], inPerson: true }],
      objectives: [{ ...hill, x: 15 }],
    });
  const near = (s: GameState) => Math.min(...s.units.filter((v) => v.side === THEM).map((v) => manhattan(v, the(s, 'king'))));

  it('falls back when he is badly hurt', () => {
    const s = king(30);
    const before = near(s);
    turn(s);
    expect(near(s)).toBeGreaterThanOrEqual(before);
  });
});

describe('A rider who has come round and finds no room beside the enemy on the place', () => {
  const full = (beside: number) => {
    const ring = [[19, 6], [21, 6], [20, 5], [20, 7]].slice(0, beside).map(([x, y], i) => man(`b${i}`, US, x, y));
    const s = battle([guard('last', 20, 6), guard('other', 22, 7), ...ring, u('late', US, 19, 8, RIDER)]);
    s.designs = { [US]: { turn: 1, plan: 'take', main: 'hill', go: true, since: 1, sent: 0, tasks: { late: { place: 'hill', as: 'flank' } }, strategy: { id: 'flank', go: true, since: 1 } } };
    for (const v of s.units) v.acted = v.id !== 'late';
    return nextAIAction(s);
  };

  it('fights somebody else around it and does not stand and wait', () => {
    expect(full(4)).toMatchObject({ unitId: 'late', then: 'attack', targetId: 'other' });
  });

  it('goes for the one on the place while there is room', () => {
    expect(full(3)).toMatchObject({ unitId: 'late', then: 'attack', targetId: 'last' });
  });
});

describe('STRATEGIES.md and the game', () => {
  const book = readFileSync('STRATEGIES.md', 'utf8').replace(/\r\n/g, '\n');

  it('have the same strategies', () => {
    const inGame = book.slice(book.indexOf('\n## In the game\n'), book.indexOf('\n## What the books say\n'));
    expect([...inGame.matchAll(/^### (.+)$/gm)].map((m) => m[1].toLowerCase())).toEqual(STRATEGIES.map((s) => s.name));
  });

  it.each([
    `after ${USUAL.patience + LONGER} turns of waiting at most`,
    `at least ${FLANK.riders} units of riders and ${FLANK.pinners} on foot`,
    `an enemy within ${AROUND} tiles of the place`,
    `a ${['', '', 'half', 'third', 'quarter'][FLANK.pinned]} of his line, by strength`,
    `a tile within ${FLANK.near} of an enemy counts as ${FLANK.way.near} tiles longer, ${FLANK.way.pinned} where he is pinned, and the one he stands on ${FLANK.way.on}`,
    `within ${FLANK.apart} tiles of each other (each tile more costs ${FLANK.straying} points)`,
    `is worth ${FLANK.early} points less to the riders`,
    `at least ${MIDDLE.wedge + MIDDLE.riders} units that go for the place, ${MIDDLE.riders} of them riders`,
    `the ${MIDDLE.wedge} are ${MIDDLE.odds} times as strong as an enemy there and those within ${MIDDLE.stretch} tiles of him`,
    `at that spot have ${MIDDLE.worn} health or less`,
    `the ${MIDDLE.bait} lightest units of riders`,
    `more than ${LURE.apart} tiles away from their foot`,
    `${LURE.pack} units for each and more the more he outnumbers him, if they are within ${LURE.reach} tiles`,
    `${RESERVE.army} units or more that go for the place`,
    `one unit in ${RESERVE.share}, the strongest`,
    `have ${RESERVE.worn} health or less on average`,
    `at least ${COUNTER.force} units that can be spared`,
    `has lost a ${['', '', 'half', 'third', 'quarter'][COUNTER.lost]} of his army`,
    `our line is ${COUNTER.odds} times as strong as his`,
    `One in ${STAY_BEHIND} of those within a turn of a place stays`,
    `no more than ${COUNTER.reach} tiles off, and no more than ${COUNTER.pack} go for the same one`,
  ])('agree that: %s', (fact) => {
    expect(book.includes(fact), `STRATEGIES.md no longer says "${fact}", which is what the code does`).toBe(true);
  });
});
