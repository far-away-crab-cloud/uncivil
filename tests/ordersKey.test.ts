// The key to Show commander orders says what every word on a unit means (src/ui/orderWords.ts).
import { describe, expect, it } from 'vitest';
import type { Design } from '../src/engine/types';
import { TASKS } from '../src/replay';
import { LINES_KEY, type Mark, ORDER_PARTS, type OrderPart, orderWord, shownOf, WORDS_KEY } from '../src/ui/orderWords';
import { getOrderPart, setOrderPart } from '../src/ui/settings';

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
    expect(LINES_KEY.map((l) => l.kind)).toEqual(['goes', 'waits', 'next', 'attacks']);
  });
});

describe('The boxes under Show commander orders', () => {
  const [to, next, target] = [{ x: 5, y: 1 }, { x: 2, y: 1 }, { x: 1, y: 2 }];
  const mark = (word: string) => ({ unit: { x: 1, y: 1 }, word, to, next, target }) as unknown as Mark;
  const only = (...parts: OrderPart[]) => (part: OrderPart) => parts.includes(part);

  it('are one for each kind of line and one for the words, all off at first', () => {
    expect(ORDER_PARTS.map((p) => p.part)).toEqual([...LINES_KEY.map((l) => l.kind), 'words']);
    expect(ORDER_PARTS.filter((p) => getOrderPart(p.part))).toEqual([]);
  });

  it('turn on by themselves', () => {
    setOrderPart('next', true);
    expect(ORDER_PARTS.filter((p) => getOrderPart(p.part)).map((p) => p.part)).toEqual(['next']);
    setOrderPart('next', false);
    expect(getOrderPart('next')).toBe(false);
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
