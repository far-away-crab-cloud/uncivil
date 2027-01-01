// The key to Show commander orders says what every word on a unit means (src/ui/orderWords.ts).
import { describe, expect, it } from 'vitest';
import { SIDES } from '../src/engine/sides';
import type { Design, GameState } from '../src/engine/types';
import { TASKS } from '../src/replay';
import { STRATEGIES } from '../src/engine/strategies';
import { STRATEGY_TIPS } from '../src/ui/strategyTips';
import { barUnder, fitAtEnd, headOf, LINES_KEY, type Mark, ORDER_PARTS, type OrderPart, type Orders, ordersOf, orderParts, orderWord, pageLines, shownOf, unitOfHead, WORDS_KEY } from '../src/ui/orderWords';
import { getCommanderOrders, getOrderPart, getOrdersOpen, reloadOptions, setCommanderOrders, setOrdersOpen, setOrderPart } from '../src/ui/settings';

describe('The key to the orders', () => {
  const known = WORDS_KEY.map(([word]) => word);

  it('has every word that a commander can put on a unit, once', () => {
    for (const as of TASKS)
      for (const go of [true, false])
        for (const id of ['flank', 'middle', 'crossing', 'narrows', 'shifts'])
          for (const place of ['hill', 'mill']) {
            const design = { turn: 1, plan: 'take', main: 'hill', go, tasks: {}, strategy: { id, go, since: 1 } } as unknown as Design;
            expect(known).toContain(orderWord(design, { as, place }));
          }
    expect(known).toEqual(expect.arrayContaining(['Attack', 'Leave', 'Hold', 'Help'])); // those of the battle's own orders
    expect(new Set(known).size).toBe(known.length);
  });

  it('says what each kind of line is', () => {
    expect(LINES_KEY.map((l) => l.kind)).toEqual(['goes', 'waits', 'next', 'attacks', 'guess']);
  });
});

describe('The note at the name of a strategy', () => {
  it('is there for every strategy, and short enough to read at a glance', () => {
    expect(Object.keys(STRATEGY_TIPS).sort()).toEqual(STRATEGIES.map((s) => s.id).sort());
    for (const tip of Object.values(STRATEGY_TIPS)) expect(tip.length, tip).toBeLessThanOrEqual(150);
  });
});

describe('The line about the whole army in a video', () => {
  it('is under a low map, and at the top of one that goes down to the edge of the screen', () => {
    expect([12, 13, 14, 15].map((rows) => barUnder(rows) !== null)).toEqual([true, true, true, false]);
  });
});

describe('The page of his orders', () => {
  it('opens when the orders are turned on, stays shut when it was shut after that, and is remembered', () => {
    localStorage.clear();
    reloadOptions();
    expect(getOrdersOpen()).toBe(false);
    setCommanderOrders(true);
    expect(getOrdersOpen()).toBe(true);
    setOrdersOpen(false);
    reloadOptions();
    expect([getCommanderOrders(), getOrdersOpen()]).toEqual([true, false]);
    setOrdersOpen(true);
    reloadOptions();
    expect(getOrdersOpen()).toBe(true);
    localStorage.clear();
    reloadOptions();
  });

  const [US, THEM] = SIDES;
  const state = { objectives: [], units: [], scenario: { chief: { [US]: 'x' }, characters: [{ id: 'x', name: 'General Ex' }] } } as unknown as GameState;
  const orders = (more: Partial<Orders>): Orders => ({ line: '', groups: [], marks: [], guesses: [], parts: { about: '', aim: 'take hill', strategy: { id: 'flank', name: 'pin and flank' }, groups: [{ says: '2 to attack', who: ['a', 'b'] }] }, ...more });
  const says = (side: typeof US, o: Orders | null) => pageLines(state, side, o).map((l) => `${l.kind}: ${l.says}`);

  it('names the general, what he is about with his strategy and its note, and each part of the army', () => {
    const lines = pageLines(state, US, orders({}));
    expect(lines.slice(0, 4)).toEqual([{ kind: 'head', says: 'General Ex (off map)' }, { kind: 'text', says: 'Take hill.' }, { kind: 'strategy', id: 'flank', says: 'Pin and flank', tip: STRATEGY_TIPS.flank }, { kind: 'group', says: '2 to attack' }]);
  });

  it('says what he thinks and how sure he is, and what the enemy really does only where that is known', () => {
    const hunch = { says: 'they are in retreat', sure: 'confidence 30%' };
    expect(says(US, orders({ hunch })).slice(4)).toEqual(['head: What he thinks the enemy is doing', 'text: They are in retreat (confidence 30%).']);
    expect(says(US, orders({ hunch, really: { aim: 'hold the ground' } })).slice(6)).toEqual(['head: What the enemy is really doing', 'text: Hold the ground.', 'quiet: No strategy']);
    expect(says(US, orders({}))[5]).toMatch(/^quiet: No idea what the .+ army is doing\.$/);
    // also where he has no idea himself
    expect(says(US, orders({ really: { aim: 'hold the ground' } })).slice(6)).toEqual(['head: What the enemy is really doing', 'text: Hold the ground.', 'quiet: No strategy']);
  });

  it('says what an army led by a player seems to be doing, under the orders or for both players alone', () => {
    const [mine, yours] = [{ side: US, says: 'coming around', sure: 'confidence 44%' }, { side: THEM }];
    expect(says(US, orders({ looks: [yours] })).slice(-2)).toEqual([expect.stringMatching(/^head: What .+ seems? to be doing$/), "quiet: Can't tell yet."]);
    const both = says(US, orders({ parts: undefined, looks: [mine, yours] }));
    expect(both).toEqual([expect.stringMatching(/^head: What .+ seems? to be doing$/), 'text: Coming around (confidence 44%).', expect.stringMatching(/^head: What .+ seems? to be doing$/), "quiet: Can't tell yet.", expect.stringMatching(/^quiet: Guessed/)]);
  });

  it('is about the side to move until a commander is picked, and then about that one', () => {
    const all = () => true;
    expect(SIDES.map((active) => ordersOf(active, SIDES, all))).toEqual([...SIDES]);
    expect(SIDES.map((active) => ordersOf(active, SIDES, all, THEM))).toEqual([THEM, THEM]);
    // also before he has given any
    expect(ordersOf(US, SIDES, (s) => s === US, THEM)).toBe(THEM);
    expect(ordersOf(US, SIDES, (s) => s === THEM)).toBe(THEM);
    // nobody can be picked but those a computer leads
    expect(ordersOf(US, [THEM], all, US)).toBe(THEM);
    expect(ordersOf(US, [], all)).toBeUndefined();
  });

  it('finds the general on the map, and says so where he is not on it', () => {
    const at = (who: object, ...units: object[]) => {
      const s = { units, scenario: { chief: { [US]: 'x' }, characters: [{ id: 'x', name: 'General Ex', ...who }] } } as unknown as GameState;
      return [unitOfHead(s, US)?.id, headOf(s, US)];
    };
    const [a, b, foe] = [{ id: 'a', side: US }, { id: 'b', side: US }, { id: 'c', side: THEM }];
    expect(at({ units: ['b'] }, a, b, foe)).toEqual(['b', 'General Ex']);
    expect(at({ at: 'a' }, a, b, foe)).toEqual(['a', 'General Ex']);
    expect(at({ at: { x: 1, y: 1 } }, a, b, foe)).toEqual([undefined, 'General Ex (off map)']);
    expect(at({ units: ['b'] }, a, foe)).toEqual([undefined, 'General Ex (off map)']); // his own unit is lost
  });

  it('has a heading for an army whose battle names no general, before his first orders too', () => {
    expect(says(THEM, null)).toEqual([expect.stringMatching(/^head: .+ commander$/), expect.stringMatching(/^quiet: No orders yet\./)]);
  });
});

describe('The boxes under Show commander orders', () => {
  const [to, next, target] = [{ x: 5, y: 1 }, { x: 2, y: 1 }, { x: 1, y: 2 }];
  const mark = (word: string) => ({ unit: { x: 1, y: 1 }, word, to, next, target }) as unknown as Mark;
  const only = (...parts: OrderPart[]) => (part: OrderPart) => parts.includes(part);

  it('are one for each kind of line and one for the words, none ticked at first', () => {
    expect(ORDER_PARTS.map((p) => p.part)).toEqual([...LINES_KEY.map((l) => l.kind), 'words']);
    expect(ORDER_PARTS.some((p) => getOrderPart(p.part))).toBe(false);
  });

  it('are ticked by themselves, and stay as they are when the orders are turned off and on', () => {
    const ticked = () => ORDER_PARTS.map((p) => p.part).filter(getOrderPart);
    setCommanderOrders(true);
    expect(ticked()).toEqual([]);
    setOrderPart('attacks', true);
    setCommanderOrders(false);
    setCommanderOrders(true);
    expect(ticked()).toEqual(['attacks']);
    setOrderPart('attacks', false);
    setCommanderOrders(false);
  });

  it('are remembered, and so is the option', () => {
    localStorage.clear();
    setCommanderOrders(true);
    setOrderPart('attacks', true);
    setOrderPart('words', true);
    reloadOptions();
    expect([getCommanderOrders(), ...ORDER_PARTS.map((p) => p.part).filter(getOrderPart)]).toEqual([true, 'attacks', 'words']);
    localStorage.clear();
    reloadOptions();
    expect([getCommanderOrders(), ORDER_PARTS.some((p) => getOrderPart(p.part))]).toEqual([false, false]);
  });

  it('show their own marks and no others', () => {
    expect(shownOf(mark('Take'), only())).toEqual({ word: false });
    expect(shownOf(mark('Take'), only('goes'))).toEqual({ line: 'goes', word: false });
    expect(shownOf(mark('Take'), only('waits'))).toEqual({ word: false });
    expect(shownOf(mark('Hold'), only('goes', 'waits'))).toEqual({ line: 'waits', word: false });
    expect(shownOf(mark('Assemble'), only('next'))).toEqual({ next, word: false });
    expect(shownOf(mark('Take'), only('attacks', 'words'))).toEqual({ target, word: true });
    expect(shownOf({ ...mark('Hold'), to: undefined }, only('waits'))).toEqual({ word: false });
  });
});

describe('The line about the whole army', () => {
  const state = { objectives: [{ id: 'hill', name: 'hill' }], scenario: { objectives: [] }, units: [] } as unknown as GameState;
  const design = {
    turn: 1, plan: 'take', main: 'hill', go: true, strategy: { id: 'flank', go: true, since: 1 },
    tasks: { a: { place: 'hill', as: 'take' }, b: { place: 'hill', as: 'take' }, c: { place: 'hill', as: 'flank' }, d: { place: 'x', as: 'strike' }, e: { place: 'y', as: 'strike' }, f: { place: 'hill', as: 'support' } },
    breaks: { who: ['e'] },
  } as unknown as Design;

  it('knows which units each part of it speaks of, every one in one part only', () => {
    const { groups } = orderParts(state, design);
    expect(groups).toEqual([
      { says: '2 to attack', who: ['a', 'b'] },
      { says: '1 to flank', who: ['c'] },
      { says: '1 to break out', who: ['e'] },
      { says: '1 to strike', who: ['d'] },
    ]);
  });

  it('does not name the bait of a trap to whoever fights against it', () => {
    const trap = { ...design, plan: 'keep', main: null, breaks: undefined, strategy: { id: 'feint', go: false, since: 1 }, tasks: { a: { place: '1,1', as: 'bait' } } } as unknown as Design;
    expect(orderParts(state, trap, true)).toEqual({ about: 'hold the ground', aim: 'hold the ground', groups: [] });
  });
});

it('scrolls far enough for its last row to be seen, whatever the rows are high', () => {
  expect(fitAtEnd([30, 30, 30], 100)).toBe(3);
  expect(fitAtEnd([20, 20, 20, 50, 40], 100)).toBe(2);
  expect(fitAtEnd([20, 200], 100)).toBe(1);
});
