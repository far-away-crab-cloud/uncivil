// What the engine once gave to every game and belongs to one: the famous commanders (Alexander had the advantage of a Confederate gunner of the
// same name) and the news of New Changes.
import { expect, it } from 'vitest';
import { GAME_NEWS } from '@core/engine/rules';
import { BONUSES, leadBase } from '@core/engine/bonus';
import { BATTLES, TUTORIAL } from '@setting/scenario';

it('the box New Changes tells nothing of the other game', () => {
  expect(GAME_NEWS.filter((n) => /rifle|Potomac|Virginia|Signal Corps|guns/i.test(n.name + n.text))).toEqual([]);
});

it('nobody has an advantage that no battle of this game gives them', () => {
  expect(BONUSES).toEqual({});
  for (const b of [TUTORIAL, ...BATTLES]) {
    const c = b.characters.find((x) => x.id === 'alexander');
    if (c) expect(leadBase(c), b.id).toBeGreaterThanOrEqual(2);
  }
});
