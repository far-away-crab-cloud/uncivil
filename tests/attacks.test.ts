// The commander's plan of attack: whom the units of a side go for, planned together (src/engine/groups.ts, src/engine/army.ts).
import { describe, expect, it } from 'vitest';
import { performAction } from '../src/engine/actions';
import { nextAIAction } from '../src/engine/ai';
import { otherSide } from '../src/engine/sides';
import type { AIOrder, GameState, Side, UnitSpec } from '../src/engine/types';
import { marksOf, underUnit } from '../src/ui/orderWords';
import { SIDES } from '../src/engine/sides';
import { field, the, u } from './field';

const open = Array.from({ length: 7 }, () => '.'.repeat(16));
const hold: AIOrder = { kind: 'hold', radius: 0 };
/** Three of ours who hold a line, within reach of two enemies: `weak`, whom two of them can destroy, and `strong`. */
const line = (side: Side): GameState => {
  const foe = otherSide(side);
  const mine = (id: string, x: number, y: number): UnitSpec => ({ ...u(id, side, x, y), order: hold });
  const s = field(open, [mine('a', 5, 2), mine('b', 5, 3), mine('c', 5, 4), { ...u('strong', foe, 7, 4), order: hold }, u('weak', foe, 6, 3, 'infantry', 45)], { objectives: [{ id: 'hill', name: 'hill', x: 15, y: 0, owner: foe, capturedBy: side }] });
  s.active = side;
  s.computer = side;
  s.difficulty = 'normal';
  return s;
};
const targets = (s: GameState) => s.designs![s.active]!.targets!;

describe.each(SIDES)('The plan of attack of the computer as %s', (side) => {
  it('has as many go for an enemy as it takes to destroy him, and they do it one after the other', () => {
    const s = line(side);
    const first = nextAIAction(s)!;
    const plan = targets(s);
    expect(Object.values(plan).filter((id) => id === 'weak').length).toBeGreaterThanOrEqual(2);
    expect(first).toMatchObject({ then: 'attack', targetId: 'weak' });
    performAction(s, first);
    if (s.units.some((x) => x.id === 'weak' && !x.routed)) expect(nextAIAction(s)).toMatchObject({ then: 'attack', targetId: 'weak' });
  });

  it('is made again after each attack: whoever is no longer needed goes for somebody else', () => {
    const s = line(side);
    performAction(s, nextAIAction(s)!);
    s.units = s.units.filter((x) => x.id !== 'weak');
    nextAIAction(s);
    const left = s.units.filter((x) => x.side === side && !x.acted).map((x) => x.id);
    expect(left.length).toBeGreaterThan(0);
    for (const id of left) expect([undefined, 'strong']).toContain(targets(s)[id]);
  });

  it('leaves riders who could get down out of the attack on whoever stands on a place to take, if the others are enough', () => {
    const foe = otherSide(side);
    const hill = { id: 'hill', name: 'hill', x: 6, y: 3, owner: foe, capturedBy: side };
    // the rider stands where he would do as well as the others
    const s = field(open, [u('rider', side, 5, 3, 'cavalry'), u('a', side, 6, 2), u('b', side, 6, 4), { ...u('weak', foe, 6, 3, 'infantry', 45), order: hold }], { objectives: [hill], advanced: ['dismount'] });
    s.active = side;
    s.computer = side;
    s.difficulty = 'normal';
    nextAIAction(s);
    expect(Object.entries(targets(s)).filter(([, id]) => id === 'weak').map(([id]) => id)).toEqual(expect.arrayContaining(['a', 'b']));
    for (let n = 0; n < 2; n++) {
      const act = nextAIAction(s)!;
      expect(act.unitId).not.toBe('rider');
      performAction(s, act);
    }
    s.units = s.units.filter((x) => x.id !== 'weak');
    expect(nextAIAction(s)).toMatchObject({ unitId: 'rider', then: 'work', work: 'dismount', to: { x: 6, y: 3 } });
  });

  it('has riders get down on a place they keep, once the enemy comes near and before he is there', () => {
    const foe = otherSide(side);
    const ridge = { id: 'ridge', name: 'ridge', x: 1, y: 3, owner: side, capturedBy: foe };
    const at = (x: number) => {
      const s = field(open, [u('rider', side, 1, 3, 'cavalry'), u('foe', foe, x, 3)], { objectives: [ridge], advanced: ['dismount'] });
      s.active = side;
      return nextAIAction(s);
    };
    expect(at(6)).toMatchObject({ unitId: 'rider', then: 'work', work: 'dismount', to: { x: 1, y: 3 } });
    for (const x of [2, 3, 14]) expect(at(x)?.then, `${x}`).not.toBe('work');
  });

  it('uses none of the luck of the battle, and says the same when asked again', () => {
    const s = line(side);
    const luck = s.rngState;
    const first = nextAIAction(s);
    const plan = { ...targets(s) };
    expect(nextAIAction(s)).toEqual(first);
    expect(targets(s)).toEqual(plan);
    expect(s.rngState).toBe(luck);
  });

  it('can be read on the map: whom each unit goes for, and then whom it went for, while he is there', () => {
    const s = line(side);
    const first = nextAIAction(s)!;
    const aim = (id: string) => marksOf(s, side)!.marks.find((m) => m.unit.id === id)!.target;
    expect(aim(first.unitId)).toEqual({ x: the(s, 'weak').x, y: the(s, 'weak').y });
    // under the unit it says so beside its order, but not twice
    const mark = marksOf(s, side)!.marks.find((m) => m.unit.id === first.unitId)!;
    expect(['Take', 'Attack'].map((word) => underUnit({ ...mark, word }))).toEqual(['Take,\nattacking', 'Attack']);
    expect(underUnit({ ...mark, word: 'Take', target: undefined })).toBe('Take');
    // one who is to assemble says so while he still comes up, and that he waits once he is there
    const up = { ...mark, word: 'Assemble', target: undefined };
    expect([underUnit({ ...up, next: { x: 1, y: 1 } }), underUnit({ ...up, next: undefined }), underUnit({ ...mark, word: 'Assemble', next: undefined })]).toEqual(['Assemble', 'Waiting', 'Assemble,\nattacking']);
    performAction(s, first);
    if (s.units.some((x) => x.id === 'weak')) expect(aim(first.unitId)).toEqual({ x: the(s, 'weak').x, y: the(s, 'weak').y });
    s.units = s.units.filter((x) => x.id !== 'weak');
    expect(aim(first.unitId)).toBeUndefined();
  });

  it('is not made on Easy, where each unit chooses for itself, but whom it attacked is still shown', () => {
    const s = line(side);
    s.difficulty = 'easy';
    const first = nextAIAction(s)!;
    expect(first.then).toBe('attack');
    expect(targets(s)).toEqual({ [first.unitId]: first.targetId });
  });
});

describe.each(SIDES)('A tile that two of them want, the computer as %s', (side) => {
  /** What each of the two does in its turn: `b` stands nearer, and `a` has only one place that it could fire from. */
  const turn = (map: string[], a: [number, number], b: [number, number], e: [number, number], hp: number): string[] => {
    const foe = otherSide(side);
    const s = field(map, [u('a', side, ...a), u('b', side, ...b), { ...u('e', foe, ...e, 'infantry', hp), order: hold }], { objectives: [{ id: 'hill', name: 'hill', x: e[0], y: e[1], owner: foe, capturedBy: side }] });
    s.active = side;
    s.computer = side;
    s.difficulty = 'normal';
    const done: string[] = [];
    for (let x = nextAIAction(s); x; x = nextAIAction(s)) {
      done.push(`${x.unitId} ${x.then}`);
      performAction(s, x);
    }
    return done;
  };
  it.each([
    [['wf.w.....', '.f....f..', 'wf.ffw...', '....f.w.w', '...w....w'], [6, 1], [5, 1], [4, 4], 40],
    [['f..fwwww.', 'ww.f.f.w.', '..wwfw..w', 'f.f.fwf..', 'w.wf.f...'], [5, 4], [0, 2], [2, 1], 100],
  ] as [string[], [number, number], [number, number], [number, number], number][])('goes to the one who has no other, so that both attack: %#', (...it) => {
    expect(turn(...it).sort()).toEqual(['a attack', 'b attack']);
  });
});
