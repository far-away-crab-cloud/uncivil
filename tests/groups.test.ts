// Attacks by several units together, played through before anyone moves (src/engine/groups.ts).
import { describe, expect, it } from 'vitest';
import { performAction } from '../src/engine/actions';
import { nextAIAction } from '../src/engine/ai';
import { type Candidate, choiceKey, type Choices } from '../src/engine/army';
import { angleOf } from '../src/engine/facing';
import { groupsFor, MOST, without } from '../src/engine/groups';
import { FOOT } from '../src/engine/kinds';
import { otherSide, SIDES } from '../src/engine/sides';
import type { AIOrder, GameState, Side } from '../src/engine/types';
import { field, the, u } from './field';

const open = Array.from({ length: 9 }, () => '.'.repeat(12));
const hold: AIOrder = { kind: 'hold', radius: 0 };

/** An enemy who stands alone in the open and looks at `a`; `b` can come at him from any side. */
const set = (side: Side, hp = 100): GameState => {
  const foe = otherSide(side);
  const s = field(open, [u('a', side, 4, 4), u('b', side, 5, 2), { ...u('e', foe, 6, 4, FOOT, hp), order: hold }, { ...u('far', foe, 11, 8), order: hold }], { advanced: ['facing', 'reprisal', 'morale'] });
  Object.assign(s, { active: side, computer: side, difficulty: 'normal' });
  the(s, 'e').facing = 'w';
  return s;
};
/** Everything that a unit could do to `e` from the tiles beside him, all of it worth as much. */
const ways = (id: string, score: number, tiles: [number, number][]): Choices =>
  new Map(tiles.map(([x, y]): [string, Candidate] => {
    const action = { unitId: id, to: { x, y }, then: 'attack' as const, targetId: 'e' };
    return [choiceKey(action), { action, score }];
  }));
const beside: [number, number][] = [[5, 4], [7, 4], [6, 3], [6, 5]];

describe.each(SIDES)('A group of %s', (side) => {
  it('opens on one side of the enemy, and the next strikes him where he has turned his back', () => {
    const s = set(side);
    const army = [{ u: the(s, 'a'), choices: ways('a', 5, beside) }, { u: the(s, 'b'), choices: ways('b', 5, beside) }];
    const [g] = groupsFor(s, army, new Map());
    expect(g.target).toBe('e');
    const [first, second] = g.steps.map((c) => c.action.to);
    // straight across from each other
    expect([first.x + second.x, first.y + second.y]).toEqual([12, 8]);
  });

  it('leaves the only tile to the one who has no other, and gains though he would do little by himself', () => {
    const s = set(side);
    const army = [{ u: the(s, 'a'), choices: ways('a', 1, [[5, 4]]) }, { u: the(s, 'b'), choices: ways('b', 5, [[5, 4], [7, 4]]) }];
    const [g] = groupsFor(s, army, new Map());
    // (whoever opens, the other is behind him)
    expect(Object.fromEntries(g.steps.map((c) => [c.action.unitId, c.action.to.x]))).toEqual({ a: 5, b: 7 });
  });

  it('is not made where each does better by himself', () => {
    const s = set(side);
    const army = ['a', 'b'].map((id) => ({ u: the(s, id), choices: ways(id, 5, beside) }));
    const better = new Map(['a', 'b'].map((id): [string, Candidate] => [id, { action: { unitId: id, to: { x: 1, y: 1 }, then: 'capture' }, score: 500 }]));
    expect(groupsFor(s, army, better)).toEqual([]);
    expect(groupsFor(s, army.slice(0, 1), new Map())).toEqual([]);
  });

  it('leaves no unit and no tile to two, and the rest to the others', () => {
    const s = set(side);
    s.units.push(...['c', 'd', 'f'].map((id) => ({ ...structuredClone(the(s, 'b')), id })));
    const army = ['a', 'b', 'c', 'd', 'f'].map((id) => ({ u: the(s, id), choices: ways(id, 5, beside) }));
    const groups = groupsFor(s, army, new Map());
    const steps = groups.flatMap((g) => g.steps.map((c) => c.action));
    expect(steps.length).toBeLessThanOrEqual(MOST);
    expect(new Set(steps.map((x) => x.unitId)).size).toBe(steps.length);
    expect(new Set(steps.map((x) => `${x.to.x},${x.to.y}`)).size).toBe(steps.length);
    const rest = without(army, groups);
    expect(rest.length).toBe(army.length - steps.length);
    for (const { choices } of rest) expect(choices.size).toBe(beside.length - steps.length);
  });
});

describe.each(SIDES)('The computer as %s', (side) => {
  it('has the second of two strike from behind, in a turn that is played', () => {
    const s = set(side);
    const first = nextAIAction(s)!;
    expect(first).toMatchObject({ then: 'attack', targetId: 'e' });
    performAction(s, first);
    const e = s.units.find((x) => x.id === 'e' && !x.routed);
    if (!e || Math.abs(e.x - 6) + Math.abs(e.y - 4)) return; // (he has run from the first)
    const second = nextAIAction(s)!;
    expect(second).toMatchObject({ then: 'attack', targetId: 'e' });
    expect(angleOf(s, second.to, e)).toBe('rear');
  });

  it('does not play them through on Easy', () => {
    const s = set(side);
    s.difficulty = 'easy';
    nextAIAction(s);
    expect(Object.keys(s.designs![side]!.targets!)).toHaveLength(1);
  });
});
