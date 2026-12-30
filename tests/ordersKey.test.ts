// The key to Show commander orders says what every word on a unit means (src/ui/orderWords.ts).
import { describe, expect, it } from 'vitest';
import type { Design } from '../src/engine/types';
import { TASKS } from '../src/replay';
import { LINES_KEY, orderWord, WORDS_KEY } from '../src/ui/orderWords';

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
