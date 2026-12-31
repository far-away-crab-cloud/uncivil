// The key to Show commander orders says what every word on a unit means (src/ui/orderWords.ts).
import { describe, expect, it } from 'vitest';
import type { Design, GameState } from '../src/engine/types';
import { TASKS } from '../src/replay';
import { STRATEGIES } from '../src/engine/strategies';
import { STRATEGY_TIPS } from '../src/ui/strategyTips';
import { barUnder, fitAtEnd, strategyIn, groupSpans, LINES_KEY, type Mark, ORDER_PARTS, type OrderPart, orderParts, orderWord, shownOf, WORDS_KEY } from '../src/ui/orderWords';
import { getOrderPart, getOrdersFolded, setCommanderOrders, setOrdersFolded, setOrderPart } from '../src/ui/settings';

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

  it('is found by the name, in what the army is about and in what the other side is really doing', () => {
    for (const { id, name } of STRATEGIES) {
      expect(strategyIn(`Their commander: take the camp. Strategy: ${name} (3 to attack)`)?.id).toBe(id);
      expect(strategyIn(`Thinks they are in retreat (a guess) : really - ${name}`)?.id).toBe(id);
    }
    expect(strategyIn('Their commander: hold the ground')).toBeUndefined();
    expect(strategyIn('Thinks they are in retreat (sure) : really - hold the ground, no strategy')).toBeUndefined();
  });
});

describe('The line about the whole army', () => {
  it('is at the top of every map against the computer, and under a low one for whoever watches', () => {
    expect(barUnder(13)).toBeGreaterThan(0);
    expect(barUnder(15)).toBeNull();
    expect([12, 13, 14, 15].map((rows) => barUnder(rows, true))).toEqual([null, null, null, null]);
  });
});

describe('The line folded away', () => {
  it('is back when the orders are turned on', () => {
    expect(getOrdersFolded()).toBe(false);
    setOrdersFolded(true);
    setCommanderOrders(false);
    expect(getOrdersFolded()).toBe(true);
    setCommanderOrders(true);
    expect(getOrdersFolded()).toBe(false);
    setCommanderOrders(false);
  });
});

describe('The boxes under Show commander orders', () => {
  const [to, next, target] = [{ x: 5, y: 1 }, { x: 2, y: 1 }, { x: 1, y: 2 }];
  const mark = (word: string) => ({ unit: { x: 1, y: 1 }, word, to, next, target }) as unknown as Mark;
  const only = (...parts: OrderPart[]) => (part: OrderPart) => parts.includes(part);

  it('are one for each kind of line and one for the words, all ticked at first', () => {
    expect(ORDER_PARTS.map((p) => p.part)).toEqual([...LINES_KEY.map((l) => l.kind), 'words']);
    expect(ORDER_PARTS.every((p) => getOrderPart(p.part))).toBe(true);
  });

  it('turn off by themselves, and are all ticked again when the orders are turned on', () => {
    const ticked = () => ORDER_PARTS.map((p) => p.part).filter(getOrderPart);
    setOrderPart('next', false);
    expect(ticked()).toEqual(['goes', 'waits', 'attacks', 'guess', 'words']);
    setCommanderOrders(false);
    expect(ticked()).toHaveLength(5);
    setCommanderOrders(true);
    expect(ticked()).toHaveLength(6);
    setCommanderOrders(false);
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
  const state = { objectives: [{ id: 'hill', name: 'hill' }], scenario: {}, units: [] } as unknown as GameState;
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

  it('finds the parts again where they are written, also where one runs over into the next row', () => {
    const { groups } = orderParts(state, design);
    // (the name of an objective may hold the same words)
    const rows = ['Commander: take 2 to attack hill (2 to ', 'attack, 1 to flank, 1 to break out,', '1 to strike)'];
    const spans = groupSpans(rows, groups);
    for (const { says } of groups) expect(spans.filter((x) => x.group.says === says).sort((x, y) => x.row - y.row).map((x) => rows[x.row].slice(x.from, x.to)).join(' ')).toBe(says);
    expect(spans.find((x) => x.group.says === '2 to attack' && x.row === 0)!.from).toBe(rows[0].lastIndexOf('2 to'));
  });

  it('does not name the bait of a trap to whoever fights against it', () => {
    const trap = { ...design, plan: 'keep', main: null, breaks: undefined, strategy: { id: 'feint', go: false, since: 1 }, tasks: { a: { place: '1,1', as: 'bait' } } } as unknown as Design;
    expect(orderParts(state, trap, true)).toEqual({ about: 'hold the ground', groups: [] });
  });
});

it('scrolls far enough for its last row to be seen, whatever the rows are high', () => {
  expect(fitAtEnd([30, 30, 30], 100)).toBe(3);
  expect(fitAtEnd([20, 20, 20, 50, 40], 100)).toBe(2);
  expect(fitAtEnd([20, 200], 100)).toBe(1);
});
