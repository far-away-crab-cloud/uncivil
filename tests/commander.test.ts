// The head of the computer's army: where it goes, who goes, and when (src/engine/commander.ts).
import { describe, expect, it } from 'vitest';
import { performAction } from '../src/engine/actions';
import { nextAIAction } from '../src/engine/ai';
import { mannerOf, setCommander, USUAL } from '../src/engine/commander';
import { packState, unpackState } from '../src/engine/keep';
import { endTurn, manhattan } from '../src/engine/rules';
import { otherSide, SIDE } from '../src/engine/sides';
import type { GameState, Scenario, Side, UnitSpec } from '../src/engine/types';
import { orderLine, orderWord } from '../src/ui/orderWords';
import { MANNERS } from '@setting/scenario/manners';
import { BATTLES } from '@setting/scenario/index';
import { SIDES } from '@setting/sides';
import { field, the, u } from './field';

const [US, THEM] = SIDES;
const open = (w: number, h = 7) => Array.from({ length: h }, () => '.'.repeat(w));
const goal = (id: string, x: number, y: number, owner: Side = THEM) => ({ id, name: id, x, y, owner, capturedBy: otherSide(owner) });
const guard = (id: string, x: number, y: number): UnitSpec => ({ ...u(id, THEM, x, y), order: { kind: 'hold', radius: 0 } });
const battle = (w: number, units: UnitSpec[], more: Partial<Scenario>) => field(open(w), units, { turnLimit: 16, ...more });
/** What the side to move means to do, once it has chosen its first action. */
const design = (s: GameState) => {
  nextAIAction(s);
  return s.designs![s.active]!;
};
const turn = (s: GameState) => {
  for (let a = nextAIAction(s); a; a = nextAIAction(s)) performAction(s, a);
};

describe("The computer's commander", () => {
  it('sends the army for one place together, the nearer of two alike', () => {
    const d = design(battle(24, ['a', 'b', 'c'].map((id, i) => u(id, US, 10, 2 + i)), { objectives: [goal('far', 23, 3), goal('near', 3, 3)] }));
    expect(d.main).toBe('near');
    expect(Object.values(d.tasks)).toEqual([1, 2, 3].map(() => ({ place: 'near', as: 'take' })));
  });

  it('goes for the farther one if the battle says that is what the army came for', () => {
    expect(design(battle(24, ['a', 'b', 'c'].map((id, i) => u(id, US, 10, 2 + i)), { objectives: [{ ...goal('far', 23, 3), worth: 5 }, goal('near', 3, 3)] })).main).toBe('far');
  });

  it('goes for the place that hardly anyone holds, of two as near', () => {
    const d = design(battle(21, [...['a', 'b', 'c'].map((id, i) => u(id, US, 10, 2 + i)), guard('g1', 1, 3), guard('g2', 1, 2), guard('g3', 1, 4), guard('g4', 2, 3)], { objectives: [goal('held', 0, 3), goal('empty', 20, 3)] }));
    expect(d.main).toBe('empty');
  });

  const strung = () =>
    battle(24, [u('first', US, 8, 3), u('second', US, 0, 2), u('third', US, 0, 3), u('fourth', US, 0, 4), guard('g1', 14, 3), guard('g2', 14, 2)], { objectives: [goal('hill', 14, 3)] });

  it('waits for the others out of reach of the enemy, and then goes in', () => {
    const s = strung();
    turn(s);
    expect(s.designs![US]!.go).toBe(false);
    // the enemy moves 3 and shoots 2
    expect(manhattan(the(s, 'first'), the(s, 'g1'))).toBeGreaterThan(5);
    endTurn(s);
    for (let n = 0; n < 200 && !s.result && !(s.active === US && s.designs![US]!.go); n++) {
      const a = nextAIAction(s);
      if (a) performAction(s, a);
      else endTurn(s);
    }
    expect(s.designs![US]!.go).toBe(true);
    expect(s.turn).toBeLessThanOrEqual(6);
  });

  it('can be read on the map: a word for each unit, and a line for the army', () => {
    const s = strung();
    const d = design(s);
    expect([orderWord(d, { place: 'hill', as: 'take' }), orderWord({ ...d, go: true }, { place: 'hill', as: 'take' }), orderWord(d, { place: 'x', as: 'keep' }), orderWord(d, { place: 'hill', as: 'reserve' })]).toEqual(['Gather', 'Take', 'Hold', 'Reserve']);
    expect(orderLine(s, US, d)).toBe(`${SIDE[US].name} commander: gather for hill (4 to attack)`);
  });

  it('does not wait with hardly any time left', () => {
    const s = strung();
    s.turn = 13;
    expect(design(s).go).toBe(true);
  });

  it('keeps enough of them back for a place of its own that is in danger, and no more than a third', () => {
    const units = [...[0, 1, 2, 3, 4, 5].map((i) => u(`a${i}`, US, 6, i)), u('raider', THEM, 1, 3), guard('g', 20, 3)];
    const d = design(battle(24, units, { objectives: [goal('hill', 20, 3), goal('camp', 3, 3, US)] }));
    const kept = Object.values(d.tasks).filter((t) => t.as === 'keep');
    expect(kept.length).toBeGreaterThan(0);
    expect(kept.length).toBeLessThanOrEqual(2);
    expect(kept.every((t) => t.place === 'camp')).toBe(true);
  });

  it('goes for all its places at once when it has to have them all', () => {
    const units = [...[0, 1, 2, 3, 4, 5].map((i) => u(`a${i}`, US, i % 2 ? 8 : 14, i)), ...[1, 2, 3, 4].map((i) => guard(`g${i}`, 1, i)), ...[1, 2, 3, 4].map((i) => guard(`h${i}`, 22, i))];
    const places = (needsAll?: Side[]) => new Set(Object.values(design(battle(24, units, { objectives: [goal('west', 1, 3), goal('east', 22, 3)], needsAll })).tasks).map((t) => t.place)).size;
    expect([places(), places([US])]).toEqual([1, 2]);
  });

  it('gives no task to a unit with orders of its own', () => {
    const post: UnitSpec = { ...u('post', US, 1, 2), order: { kind: 'hold', radius: 1 } };
    expect(Object.keys(design(battle(16, [u('a', US, 3, 4), post], { objectives: [goal('hill', 12, 3)] })).tasks)).toEqual(['a']);
  });

  it('leaves alone a side with nothing to take, and a fight to the end', () => {
    const s = battle(16, [u('a', US, 2, 4), u('b', THEM, 9, 4)], { objectives: [goal('hill', 12, 3)] });
    turn(s);
    endTurn(s);
    nextAIAction(s);
    expect(Object.keys(s.designs!)).toEqual([US]);
  });

  it('is kept with a saved battle, and uses none of its luck', () => {
    const s = strung();
    const luck = s.rngState;
    const d = design(s);
    expect(s.rngState).toBe(luck);
    const again = strung();
    unpackState(again, packState(s));
    expect(again.designs![US]).toEqual(d);
    expect(nextAIAction(again)).toEqual(nextAIAction(s));
  });

  it('can be switched off, for measuring', () => {
    setCommander(false);
    try {
      const s = strung();
      nextAIAction(s);
      expect(s.designs).toBeUndefined();
    } finally {
      setCommander(true);
    }
  });
});

describe('How a general leads', () => {
  it('sets whether the army waits: one who wants more men for it waits where another goes in', () => {
    const led = (chief: string) => {
      const s = battle(24, [u('a', US, 8, 2), u('b', US, 8, 4), u('c', US, 0, 3), guard('g1', 14, 3)], { objectives: [goal('hill', 14, 3)], chief: { [US]: chief } });
      return design(s).go;
    };
    expect([led('hood'), led('mcclellan')]).toEqual([true, false]);
  });

  it('is the usual way without a name, and every battle that names one names somebody in it who has a way of his own', () => {
    expect(mannerOf(battle(9, [u('a', US, 1, 1)], {}), US)).toEqual(USUAL);
    for (const b of BATTLES)
      for (const side of SIDES) {
        const id = b.chief?.[side];
        if (!id) continue;
        expect(MANNERS[id], `${b.id}: ${id}`).toBeDefined();
        expect(b.characters.find((c) => c.id === id)?.side, `${b.id}: ${id}`).toBe(side);
      }
  });
});
