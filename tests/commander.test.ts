// The head of the computer's army: where it goes, who goes, and when (src/engine/commander.ts).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { performAction } from '../src/engine/actions';
import { nextAIAction, planUnit, settleDesign } from '../src/engine/ai';
import { calledTo, caught, comingFor, HELP, mannerOf, PRECIOUS, preciousWay, isMoment, late, FAILED } from '../src/engine/commander';
import { DRAWS_BACK, drawsBack } from '../src/engine/tenacity';
import { mannerFor, TRAIT_IDS, TRAITS, USUAL, type Level, type Levels } from '../src/engine/manner';
import { packState, unpackState } from '../src/engine/keep';
import { createGame, endTurn, manhattan, STANDARD_RULES } from '../src/engine/rules';
import { otherSide, SIDE } from '../src/engine/sides';
import type { Character, GameState, Scenario, Side, UnitSpec } from '../src/engine/types';
import { marksOf, orderLine, orderWord } from '../src/ui/orderWords';
import { MANNERS } from '@setting/scenario/manners';
import { BATTLES } from '@setting/scenario/index';
import { enterEra, SIDES } from '../src/engine/sides';
import { field, parts, the, u } from './field';

const [US, THEM] = SIDES;
const open = (w: number, h = 7) => Array.from({ length: h }, () => '.'.repeat(w));
const goal = (id: string, x: number, y: number, owner: Side = THEM) => ({ id, name: id, x, y, owner, capturedBy: otherSide(owner) });
const guard = (id: string, x: number, y: number): UnitSpec => ({ ...u(id, THEM, x, y), order: { kind: 'hold', radius: 0 } });
const battle = (w: number, units: UnitSpec[], more: Partial<Scenario>) => field(open(w), units, { turnLimit: 16, ...more });
/** What the side to move means to do, once it has chosen its first action. */
const design = (s: GameState) => {
  nextAIAction(s);
  return parts(s.designs![s.active]!);
};
const turn = (s: GameState) => {
  for (let a = nextAIAction(s); a; a = nextAIAction(s)) performAction(s, a);
};

/** A general of ours who is in the middle of everything but for these. */
const led = (levels: Partial<Levels>): Pick<Scenario, 'manners'> => ({ manners: { [US]: { ...Object.fromEntries(TRAIT_IDS.map((id) => [id, 3])), reserve: 1, confidence: 1, ...levels } as Levels } });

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

  it('reckons with those who can be back at a place before it is captured', () => {
    const places = (whole?: number) => ['a', 'b'].map((id, i) => ({ ...goal(id, 1 + 20 * i, 1), ...(whole ? { whole } : {}) }));
    // two turns from the one, and nobody near the other
    const back = [0, 1, 2].map((i) => guard(`g${i}`, i, 9));
    const main = (whole?: number) => design(field(open(23, 12), [...['x', 'y', 'z'].map((id, i) => u(id, US, 11, i)), ...back], { turnLimit: 16, objectives: places(whole) })).main;
    expect(main(300)).toBe('b');
    expect(main()).toBe('a');
  });

  it('holds the place that wins the battle once it is taken, and sends nobody to another', () => {
    const s = battle(24, [...[1, 2, 3, 4].map((y) => u(`a${y}`, US, 10, y)), u('by', US, 9, 2), ...[1, 2, 3].map((y) => u(`e${y}`, THEM, 14, y))], { objectives: [goal('hill', 10, 2), goal('depot', 20, 3)] });
    nextAIAction(s);
    Object.assign(s.objectives[0], { owner: US, capturePoints: 0 });
    const { main, tasks } = design(s);
    expect(main).toBe('hill');
    expect(Object.values(tasks)).toEqual(Object.values(tasks).map(() => ({ place: 'hill', as: 'keep' })));
    expect(orderLine(s, US, s.designs![US]!)).toContain('hold hill, which wins the battle');
    // and it is not worked out anew with every move
    const known = s.designs![US];
    nextAIAction(s);
    expect(s.designs![US]).toBe(known);
    // where it needs both, it goes on for the other
    const both = battle(24, [1, 2, 3, 4].map((y) => u(`a${y}`, US, 10, y)), { objectives: [{ ...goal('hill', 10, 2), owner: THEM }, goal('depot', 20, 3)], needsAll: [US] });
    Object.assign(both.objectives[0], { owner: US, capturePoints: 0 });
    expect(design(both).main).toBe('depot');
  });

  const strung = () =>
    battle(24, [u('first', US, 6, 3), u('second', US, 0, 2), u('third', US, 0, 3), u('fourth', US, 0, 4), guard('g1', 14, 3), guard('g2', 14, 2)], { objectives: [goal('hill', 14, 3)] });

  it('waits for the others out of reach of the enemy, and then goes in', () => {
    const s = strung();
    turn(s);
    expect(s.designs![US]!.go).toBe(false);
    // the enemy moves 4 and shoots 2
    expect(manhattan(the(s, 'first'), the(s, 'g1'))).toBeGreaterThan(6);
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
    expect([orderWord(d, { place: 'hill', as: 'take' }), orderWord({ ...d, go: true }, { place: 'hill', as: 'take' }), orderWord(d, { place: 'x', as: 'keep' }), orderWord(d, { place: 'hill', as: 'reserve' })]).toEqual(['Assemble', 'Take', 'Hold', 'Reserve']);
    expect(orderLine(s, US, d)).toBe(`${SIDE[US].name} commander: assemble for hill (4 to attack)`);
  });

  it('shows about where those who assemble move next, and leaves the battle as it is', () => {
    const s = strung();
    design(s);
    const before = JSON.stringify([s.units, s.designs, s.rngState]);
    const spots = new Map(marksOf(s, US)!.marks.map((m) => [m.unit.id, m.next]));
    expect(JSON.stringify([s.units, s.designs, s.rngState])).toBe(before);
    expect(spots.get('second')).toBeDefined();
    for (const id of ['second', 'third', 'fourth']) expect(manhattan(spots.get(id) ?? the(s, id), { x: 14, y: 3 })).toBeLessThan(manhattan(the(s, id), { x: 14, y: 3 }));
    expect(spots.has('g1')).toBe(false);
    const rings = [...spots.values()].flatMap((p) => (p ? [`${p.x},${p.y}`] : []));
    expect(new Set(rings).size).toBe(rings.length);
  });

  describe('and those who are still to come', () => {
    const three = [2, 3, 4].map((y) => u(`a${y}`, US, 12, y));
    const held = [2, 3, 4].map((y) => guard(`g${y}`, 16, y));
    const more = (side: Side, turnNo: number, x: number, secret?: true) => ({ turn: turnNo, side, secret, units: [1, 2, 4, 5].map((y) => u(`${side}${turnNo}${y}`, side, x, y)) });
    /** Three stand before three, and have waited as long as they usually would. */
    const facing = (reinforcements: Scenario['reinforcements']) => {
      const s = battle(24, [...three, ...held], { objectives: [goal('hill', 16, 3)], turnLimit: 24, firstSide: US, reinforcements });
      s.turn = 1 + USUAL.patience;
      s.designs = { [US]: { turn: s.turn - 1, plan: 'take', main: 'hill', go: false, near: true, since: 1, sent: 300, tasks: {} } };
      return s;
    };

    it('waits a little longer for men of its own who make it strong enough, and not for those who come too late', () => {
      expect(design(facing([])).go).toBe(true);
      expect(design(facing([more(US, 5, 9)])).go).toBe(false);
      expect(design(facing([more(US, 4 + USUAL.patience + HELP, 9)])).go).toBe(true);
    });

    it('goes in before help reaches the enemy, but not if that is kept secret', () => {
      const fresh = (secret?: true) => {
        const s = facing([more(THEM, 5, 19, secret)]);
        s.units.filter((x) => x.side === THEM).forEach((x) => (x.hp = 50));
        // one of ours is still far behind, so that the army would wait for it
        Object.assign(the(s, 'a4'), { x: 2 });
        s.designs![US]!.since = s.turn;
        return design(s).go;
      };
      expect([fresh(), fresh(true)]).toEqual([true, false]);
    });

    it('knows what the arrows on the map say, and no more', () => {
      const s = battle(24, three, { firstSide: US, turnLimit: 24, reinforcements: [more(THEM, 3, 20), more(THEM, 4, 2, true), more(US, 5, 5), more(US, 12, 8)] });
      expect(comingFor(s, US, THEM).map((c) => c.turns)).toEqual([2, 2, 2, 2]);
      expect(comingFor(s, US, US).map((c) => c.turns)).toEqual([4, 4, 4, 4]);
      expect(comingFor(s, THEM, THEM)).toHaveLength(8);
    });
  });

  it('does not wait with hardly any time left', () => {
    const s = strung();
    s.turn = 13;
    expect(design(s).go).toBe(true);
  });

  it('keeps enough of them back for a place of its own that is in danger, and goes on with the others', () => {
    const units = [...[0, 1, 2, 3, 4, 5].map((i) => u(`a${i}`, US, 6, i)), u('raider', THEM, 1, 3), guard('g', 20, 3)];
    const d = design(battle(24, units, { objectives: [goal('hill', 20, 3), goal('camp', 3, 3, US)] }));
    const kept = Object.values(d.tasks).filter((t) => t.as === 'keep');
    expect(kept.length).toBeGreaterThan(0);
    expect(kept.length).toBeLessThanOrEqual(2);
    expect(kept.every((t) => t.place === 'camp')).toBe(true);
  });

  it('brings back more of them the better his judgment, when the whole army comes for it', () => {
    const kept = (sees: Level) => {
      const units = [...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => u(`a${i}`, US, 6, i)), ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => u(`b${i}`, THEM, 5 - (i % 2), 8 + Math.floor(i / 2)))];
      return Object.values(design(field(open(24, 16), units, { turnLimit: 16, objectives: [goal('hill', 22, 3), goal('camp', 3, 7, US)], ...led({ sees }) })).tasks).filter((t) => t.as === 'keep').length;
    };
    const all = ([1, 2, 3, 4, 5] as const).map(kept);
    expect(all).toEqual([...all].sort((a, b) => a - b));
    expect(all[4]).toBeGreaterThan(all[0]);
  });

  it('sees less of who comes for it the surer he is of himself', () => {
    const kept = (confidence: Level) => {
      const units = [...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => u(`a${i}`, US, 6, i)), ...[0, 1, 2, 3, 4].map((i) => u(`b${i}`, THEM, 5 - (i % 2), 8 + Math.floor(i / 2)))];
      return Object.values(design(field(open(24, 16), units, { turnLimit: 16, objectives: [goal('hill', 22, 3), goal('camp', 3, 7, US)], ...led({ sees: 5, confidence }) })).tasks).filter((t) => t.as === 'keep').length;
    };
    expect(kept(5)).toBeLessThan(kept(1));
  });

  it('brings more of them back with a reserve, and nobody from the attack without need', () => {
    const kept = (reserve: Level, y: number) => {
      const units = [...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => u(`a${i}`, US, 6, i)), ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => u(`b${i}`, THEM, y > 20 ? 23 : 5 - (i % 2), y > 20 ? i : y + Math.floor(i / 2)))];
      return Object.values(design(field(open(24, 16), units, { turnLimit: 16, objectives: [goal('hill', 22, 3), goal('camp', 3, 7, US)], ...led({ reserve }) })).tasks).filter((t) => t.as === 'keep').length;
    };
    expect(kept(5, 8)).toBeGreaterThan(kept(1, 8));
    expect(kept(5, 99)).toBe(0);
  });

  it('counts as danger to such a place whoever gets there before the attackers are back, and nobody else', () => {
    // he is almost three turns from the camp, and they are about three turns from it, or one
    const kept = (x: number, odds?: Level, y = 9) => {
      const units = [...[0, 1, 2, 3, 4, 5].map((i) => u(`a${i}`, US, x, i)), u('raider', THEM, 3, y)];
      const d = design(field(open(24, 16), units, { turnLimit: 16, objectives: [goal('hill', 22, 3), goal('camp', 3, 3, US)], ...(odds ? led({ odds, sees: 5 }) : {}) }));
      return Object.values(d.tasks).filter((t) => t.as === 'keep').length;
    };
    expect(kept(12)).toBe(2); // he takes the one who comes for more than it is
    expect(kept(5, undefined, 14)).toBe(0);
    // who judges it right sends one, which is enough: whoever comes has to attack him. And that does not go by how careful he is
    expect([kept(12, 1), kept(12, 5)]).toEqual([1, 1]);
    // but for one who would be there about when the army is at the hill, nobody turns around: that one has to
    expect([kept(12, undefined, 15), kept(17)]).toEqual([0, 0]);
  });

  it('goes for all its places at once when it has to have them all, and is too small for a strategy', () => {
    const units = [...[0, 1, 2, 3].map((i) => u(`a${i}`, US, i % 2 ? 8 : 14, i)), ...[1, 2, 3, 4].map((i) => guard(`g${i}`, 1, i)), ...[1, 2, 3, 4].map((i) => guard(`h${i}`, 22, i))];
    const places = (needsAll?: Side[]) => new Set(Object.values(design(battle(24, units, { objectives: [goal('west', 1, 3), goal('east', 22, 3)], needsAll })).tasks).map((t) => t.place).filter((id) => ['west', 'east'].includes(id))).size;
    expect([places(), places([US])]).toEqual([1, 2]);
  });

  it('gives no task to a unit with orders of its own', () => {
    const post: UnitSpec = { ...u('post', US, 1, 2), order: { kind: 'hold', radius: 1 } };
    expect(Object.keys(design(battle(16, [u('a', US, 3, 4), post], { objectives: [goal('hill', 12, 3)] })).tasks)).toEqual(['a']);
  });

  it('is kept with a saved battle, and uses none of its luck', () => {
    const s = strung();
    const luck = s.rngState;
    const d = design(s);
    expect(s.rngState).toBe(luck);
    const again = strung();
    unpackState(again, packState(s));
    expect(parts(again.designs![US]!)).toEqual(d);
    expect(nextAIAction(again)).toEqual(nextAIAction(s));
  });

});

describe('The commander of an army that has nothing to take', () => {
  /** Their lines: a place to keep in the middle, and a post far off on either side of it. */
  const lines = (comers: UnitSpec[], more: Partial<Scenario> = {}) => {
    const s = battle(24, [...comers, guard('middle', 12, 6), guard('west', 1, 6), guard('east', 22, 6)], { objectives: [goal('hill', 12, 6)], ...more });
    s.active = THEM;
    return s;
  };

  it('holds the posts of the battle while the enemy comes the way they were meant for', () => {
    const d = design(lines([u('a', US, 1, 0), u('b', US, 12, 0), u('c', US, 22, 0)]));
    expect([d.plan, d.tasks]).toEqual(['keep', {}]);
  });

  it('calls those whose posts he has passed by to where he is, and they go', () => {
    const s = lines([u('a', US, 11, 1), u('b', US, 12, 1), u('c', US, 13, 1), u('d', US, 14, 1)]);
    const d = design(s);
    expect(d.tasks).toEqual({ west: { place: 'hill', as: 'help' }, east: { place: 'hill', as: 'help' } });
    expect(calledTo(s, the(s, 'west'))).toMatchObject({ x: 12, y: 6 });
    const off = manhattan(the(s, 'west'), { x: 12, y: 6 });
    turn(s);
    expect(manhattan(the(s, 'west'), { x: 12, y: 6 })).toBeLessThan(off);
  });

  it('leaves whoever was called to a place there while the enemy is about it, and does not send him to and fro', () => {
    // one of them is at the western post again, and the others are still at the hill
    const s = lines([u('a', US, 1, 2), u('b', US, 12, 1), u('c', US, 13, 1)]);
    Object.assign(the(s, 'west'), { x: 9, y: 6 });
    expect(design(s).tasks.west).toBeUndefined();
    const called = lines([u('a', US, 1, 2), u('b', US, 12, 1), u('c', US, 13, 1)]);
    Object.assign(the(called, 'west'), { x: 9, y: 6 });
    called.designs = { [THEM]: { plan: 'keep', go: false, since: 1, tasks: { west: { place: 'hill', as: 'help' } } } };
    expect(design(called).tasks.west).toEqual({ place: 'hill', as: 'help' });
  });

  it('sends them back when he turns to their posts again', () => {
    const s = lines([u('a', US, 1, 2), u('b', US, 12, 1), u('c', US, 2, 1), u('d', US, 3, 1)]);
    Object.assign(the(s, 'west'), { x: 4, y: 6 });
    expect(design(s).tasks.west).toBeUndefined();
  });

  /** Two places to keep, 12 tiles apart, two units at the first and one at the second, and all the enemy at the second. */
  const two = (order?: UnitSpec['order']) => {
    const hold = (id: string, x: number, y: number) => ({ ...guard(id, x, y), ...(order ? { order } : {}) });
    const s = battle(24, [u('a', US, 14, 1), u('b', US, 15, 1), u('c', US, 16, 1), hold('h1', 6, 6), hold('h2', 5, 6), guard('j1', 16, 6)], { objectives: [goal('hill', 4, 5), goal('junction', 16, 5)] });
    s.active = THEM;
    return s;
  };

  it('takes from one place to keep for another, if the enemy has gone past the first', () => {
    expect(design(two()).tasks).toEqual({ h1: { place: 'junction', as: 'help' }, h2: { place: 'junction', as: 'help' } });
  });

  it('brings up a reserve for a place, but nobody whose orders have a second part', () => {
    const wait = { kind: 'defend', x: 5, y: 6, radius: 1, untilTurn: 9 } as const;
    expect(Object.keys(design(two(wait)).tasks)).toEqual(['h1', 'h2']);
    expect(design(two({ ...wait, then: { kind: 'defend', x: 4, y: 3, radius: 1 } })).tasks).toEqual({});
  });

  it('strikes an enemy who has come forward alone, with two or three together', () => {
    const units = [u('alone', US, 6, 3), u('rest', US, 23, 0), guard('g1', 3, 2), guard('g2', 3, 3), guard('g3', 3, 4)];
    const s = battle(24, units, { objectives: [goal('hill', 1, 3)] });
    s.active = THEM;
    expect(Object.values(design(s).tasks)).toEqual([1, 2, 3].map(() => ({ place: 'alone', as: 'strike' })));
    // not where another could come at the posts they leave
    const two = battle(24, [...units, u('mate', US, 7, 3)], { objectives: [goal('hill', 1, 3)] });
    two.active = THEM;
    expect(Object.values(design(two).tasks).filter((t) => t.as === 'strike')).toEqual([]);
  });

  it('gathers an army that has no place to take or to keep, and then goes for the enemy', () => {
    const s = battle(24, [u('a', US, 14, 3), u('b', US, 1, 2), u('c', US, 1, 3), u('d', US, 1, 4), u('foe', THEM, 21, 3)], {});
    const d = design(s);
    expect([d.plan, d.go]).toEqual(['fight', false]);
    expect(new Set(Object.values(d.tasks).map((t) => t.as))).toEqual(new Set(['fight']));
    expect(design(battle(24, [u('a', US, 14, 3), u('b', US, 13, 2), u('foe', THEM, 21, 3)], {})).go).toBe(true);
  });

  it('can be read on the map, posts and all', () => {
    const s = lines([u('a', US, 11, 1), u('b', US, 12, 1), u('c', US, 13, 1), u('d', US, 14, 1)]);
    // he says nothing before his first turn
    expect(marksOf(s, THEM)).toBeNull();
    // but whoever fights against him has the line from the start, and is told when he has no idea
    expect(marksOf(s, THEM, true)).toMatchObject({ line: `${SIDE[THEM].name} commander: no orders yet`, marks: [], guesses: [] });
    design(s);
    s.designs![THEM] = { ...s.designs![THEM]!, hunch: undefined };
    expect(marksOf(s, THEM, true)!.thinks).toMatch(/^Can't tell what .+ (is|are) doing$/);
    expect(marksOf(s, THEM)!.thinks).toBeUndefined();
    const said = marksOf(s, THEM)!;
    expect(said.line).toBe(`${SIDE[THEM].name} commander: hold the ground (2 sent to help)`);
    expect(said.marks.map((m) => [m.unit.id, m.word])).toEqual([['middle', 'Hold'], ['west', 'Help'], ['east', 'Help']]);
  });

  it('is there for both sides of every battle', () => {
    for (const b of BATTLES)
      for (const side of SIDES) {
        const s = createGame({ ...b, advanced: [...STANDARD_RULES] }, 1);
        s.active = side;
        settleDesign(s);
        expect(s.designs?.[side]?.plan, `${b.id}: ${side}`).toBeDefined();
      }
  });
});

describe('An army within the reach of the enemy', () => {
  const camp = goal('camp', 0, 6, US);
  const army = (far: number, theirs = [camp]) => battle(24, [u('a', US, 8, 2), u('b', US, 8, 3), u('c', US, 8, 4), u('d', US, 0, 3), ...[1, 2, 3, 4, 5].map((y) => guard(`g${y}`, far, y))], { objectives: [goal('hill', far, 3), ...theirs], chief: { [US]: 'mcclellan' } });
  const force = (s: GameState) => s.units.filter((v) => v.side === US);
  it('is caught once three quarters of it can be hit where they stand', () => {
    expect(caught(army(10), US, force(army(10)))).toBe(true);
    expect(caught(army(22), US, force(army(22)))).toBe(false);
    const half = army(10);
    expect(caught(half, US, force(half).filter((v) => ['a', 'd'].includes(v.id)))).toBe(false);
  });
  it('is not caught by an enemy who has no place to take, and need not come', () => {
    expect(caught(army(10, []), US, force(army(10, [])))).toBe(false);
  });
  it('does not wait for the rest of it, which would only give the enemy the first blow', () => {
    // (with the best timing, for others may see it a turn late, and with nobody called back to the camp)
    const sharp = (far: number) => {
      const s = army(far);
      Object.assign(s.scenario, led({ timing: 5, odds: 5, patience: 5, sees: 1 }));
      return s;
    };
    expect(design(sharp(10)).go).toBe(true);
    expect(design(sharp(16)).go).toBe(false);
  });
});

describe('The moment to strike', () => {
  /** Six stand before two of the enemy, whose other four are far behind, and want more men than they have for the whole of them. */
  const split = (timing: Level, turn = 1) => {
    const s = battle(24, [...[1, 2, 3, 4, 5, 6].map((y) => u(`a${y}`, US, 9, y)), ...[3, 4].map((y) => guard(`g${y}`, 13, y)), ...[2, 3, 4, 5].map((y) => guard(`h${y}`, 21, y))], { objectives: [goal('hill', 21, 3)], ...led({ timing }) });
    s.turn = turn;
    return s;
  };
  const force = (s: GameState) => s.units.filter((v) => v.side === US);
  const often = (timing: Level, asks: (s: GameState) => boolean) => Array.from({ length: 60 }, (_, i) => asks(split(timing, 1 + i))).filter(Boolean).length;

  it('is when a part of the enemy can be beaten before the others help it, and goes unseen with no timing', () => {
    expect(often(5, (s) => isMoment(s, US, force(s)))).toBe(60);
    expect(often(1, (s) => isMoment(s, US, force(s)))).toBe(0);
    const some = often(3, (s) => isMoment(s, US, force(s)));
    expect(some).toBeGreaterThan(0);
    expect(some).toBeLessThan(60);
  });

  it('is not when they all stand together', () => {
    const s = split(5);
    for (const e of s.units) if (e.id.startsWith('h')) e.x = 14;
    for (const e of force(s)) e.hp = 60;
    expect(isMoment(s, US, force(s))).toBe(false);
  });

  it('is missed by a turn or more the poorer his timing, and never with the best', () => {
    const [good, fair, poor] = ([5, 3, 1] as const).map((t) => often(t, (s) => late(s, US)));
    expect(good).toBe(0);
    expect(fair).toBeGreaterThan(0);
    expect(poor).toBeGreaterThan(fair);
  });

  it('is nothing to a general nobody has rated: he goes when his plan says so', () => {
    const s = split(3);
    delete s.scenario.manners;
    expect([isMoment(s, US, force(s)), late(s, US)]).toEqual([false, false]);
  });
});

describe('An attack that goes badly', () => {
  /** Seven have gone in against six on the hill, and since then have lost this share, the enemy nothing. */
  const fight = (losses: Level, lost: number, turn = 5) => {
    const s = battle(24, [...[0, 1, 2, 3, 4, 5, 6].map((y) => u(`a${y}`, US, 9, y)), ...[1, 2, 3, 4, 5, 6].map((y) => guard(`g${y}`, 14, y))], { objectives: [goal('hill', 14, 3)], ...led({ losses, timing: 1 }) });
    s.turn = turn;
    for (const v of s.units) if (v.side === US) v.hp = 100 * (1 - lost);
    s.designs = { [US]: { turn: turn - 1, plan: 'take', main: 'hill', go: true, since: 1, sent: 700, began: [700, 600], tasks: {} } };
    return design(s);
  };

  it('is called off for some turns, the sooner the less stubborn he is, and never by the most stubborn', () => {
    expect(fight(1, 0.5)).toMatchObject({ go: false, off: 5 + FAILED.rest });
    expect(fight(1, 0.5).strategy).toBeUndefined();
    expect(fight(5, 0.5)).toMatchObject({ go: true });
    expect(fight(5, 0.5).off).toBeUndefined();
  });

  it('goes on in the last turns', () => {
    expect(fight(1, 0.5, 15).go).toBe(true);
  });
});

describe('How a general leads', () => {
  it('sets whether the army waits: one who wants more men for it waits where another goes in', () => {
    const goes = (odds: Level) => {
      const s = battle(24, [u('a', US, 8, 2), { ...u('b', US, 8, 4), hp: 70 }, u('c', US, 0, 3), guard('g1', 14, 3)], { objectives: [goal('hill', 14, 3)], ...led({ odds, timing: 5 }) });
      return design(s).go;
    };
    expect([goes(1), goes(5)]).toEqual([true, false]);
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

describe('What a commander is like', () => {
  it('has every trait for everybody who is rated, from 1 to 5, and each level goes the same way as the one before', () => {
    for (const [id, levels] of Object.entries(MANNERS)) {
      expect(new Set(Object.keys(levels)), id).toEqual(new Set(TRAIT_IDS));
      for (const t of TRAIT_IDS) {
        expect([1, 2, 3, 4, 5], `${id}: ${t}`).toContain(levels[t]);
        expect(mannerFor(id)[t], `${id}: ${t}`).toBe(TRAITS[t].levels[levels[t] - 1]);
      }
    }
    for (const t of TRAIT_IDS) expect([1, -1], t).toContain(new Set(TRAITS[t].levels.slice(1).map((n, i) => Math.sign(n - TRAITS[t].levels[i]))).size === 1 ? Math.sign(TRAITS[t].levels[4] - TRAITS[t].levels[0]) : 0);
    expect(mannerFor('nobody')).toEqual(USUAL);
  });

  const [timid, firm] = [(n: number) => n < 4, (n: number) => n === Infinity].map((is) => Object.keys(MANNERS).find((id) => is(mannerFor(id).tenacity)));
  it.runIf(timid && firm)('has him draw back with those beside him when too many come near him in person, or stay', () => {
    const led = (id: string, foes: number) => {
      const him = { id, name: id, title: 'General', side: US, face: id, inPerson: true, units: ['own'] } as unknown as Character;
      const more = Array.from({ length: foes }, (_, i) => u(`e${i}`, THEM, 12 + (i % 3), 1 + Math.floor(i / 3)));
      return battle(24, [u('own', US, 11, 2), u('by', US, 10, 2), u('far', US, 2, 2), ...more], { objectives: [goal('hill', 20, 3)], chief: { [US]: id }, characters: [him] });
    };
    expect(drawsBack(led(timid!, 0), US)).toBeUndefined();
    expect(drawsBack(led(firm!, 7), US)).toBeUndefined();
    const s = led(timid!, 7);
    // (three of the enemy are within two tiles of him, or more)
    expect(drawsBack(s, US)?.id).toBe('own');
    const { tasks } = design(s);
    for (const id of ['own', 'by']) {
      expect(tasks[id].as, id).toBe('back');
      const [x, y] = tasks[id].place.split(',').map(Number);
      const was = s.units.find((v) => v.id === id)!;
      expect(Math.abs(x - was.x) + Math.abs(y - was.y), id).toBeLessThanOrEqual(DRAWS_BACK.far);
      expect(x, id).toBeLessThan(was.x);
    }
    expect(tasks.far.as).not.toBe('back');
  });

  it('has one whose loss loses the battle leave his post to fight only if he is sure of himself and nearly nobody can hit him there', () => {
    const sure = (is: (n: number) => boolean) => Object.keys(MANNERS).find((id) => is(mannerFor(id).confidence));
    const led = (id: string | undefined, foes: UnitSpec[]) => {
      const friends = [4, 5, 6, 7, 8].map((y) => u(`f${y}`, US, 1, y));
      const s = field(open(24, 10), [{ ...u('own', US, 8, 2), order: { kind: 'hold', radius: 0 } }, ...friends, ...foes], { turnLimit: 16, heart: { [US]: { unit: 'own', lost: 'lost' } }, ...(id ? { chief: { [US]: id } } : {}) });
      return { s, way: preciousWay(s, US), plan: planUnit(s, s.units.find((v) => v.id === 'own')!) };
    };
    const weak = () => [{ ...u('weak', THEM, 11, 2), hp: 10 }];
    const many = () => [...weak(), ...[1, 2, 3].map((y) => u(`e${y}`, THEM, 13, y))];
    for (const id of [undefined, ...Object.keys(MANNERS)]) {
      const { strays, minds } = led(id, weak()).way;
      expect(strays, id).toBeLessThanOrEqual(PRECIOUS.strays);
      expect(minds, id).toBeGreaterThanOrEqual(PRECIOUS.minds[0]);
      const { plan } = led(id, many());
      if (plan.then === 'attack') expect(manhattan(plan.to, { x: 8, y: 2 }), id).toBe(0);
    }
    const [bold, modest] = [sure((n) => n === 1), sure((n) => n === 0)];
    if (bold) expect(led(bold, weak()).way.strays).toBe(PRECIOUS.strays);
    if (modest) expect(led(modest, weak()).way.strays).toBe(0);
    // however sure of himself he is, not while the enemy is the stronger
    if (bold) expect(led(bold, [...many(), ...[4, 5, 6, 7, 8].map((y) => u(`g${y}`, THEM, 20, y))]).way.strays).toBe(0);
  });

  it('is told in TRAITS.md, by the names on the pages', () => {
    const text = readFileSync('TRAITS.md', 'utf8');
    for (const t of TRAIT_IDS) expect(text, t).toContain(`| ${TRAITS[t].name} | ${TRAITS[t].levels.join(', ')} |`);
  });
});

describe('Nobody is without a commander', () => {
  it.each(BATTLES.map((b) => [b.id, b] as const))('%s: every unit of both sides has its orders from him, those still to come too', (_, b) => {
    enterEra(b.firstSide);
    for (const side of SIDES) {
      const s = createGame({ ...b, advanced: [...STANDARD_RULES] }, 1);
      s.units.push(...createGame({ ...b, units: b.reinforcements.flatMap((r) => r.units), reinforcements: [] }, 1).units);
      s.active = side;
      settleDesign(s);
      const without = () => s.units.filter((x) => x.side === side && !s.designs?.[side]?.tasks[x.id]);
      // only those who have not made up their minds whose side they are on have none, and they have theirs as soon as they do (wavering.ts)
      expect(without().filter((x) => !x.waits).map((x) => x.id)).toEqual([]);
      for (const x of s.units) delete x.waits;
      settleDesign(s);
      expect(without().map((x) => x.id)).toEqual([]);
    }
  });

  it('gives orders to whoever comes up after he has made his plan', () => {
    const s = battle(16, [u('a', US, 3, 4)], { objectives: [goal('hill', 12, 3)] });
    settleDesign(s);
    s.units.push({ ...s.units[0], id: 'late', x: 1, y: 1 });
    settleDesign(s);
    expect(s.designs![US]!.tasks.late).toBeDefined();
  });
});
