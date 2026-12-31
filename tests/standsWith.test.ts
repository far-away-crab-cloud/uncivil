// Which unit flashes when the portrait of a commander is pointed at: the one that he is with, if he is on the field.
import { expect, it } from 'vitest';
import { commanderOf } from '../src/engine/bonus';
import { inPersonWith } from '../src/engine/history';
import { createGame } from '../src/engine/rules';
import { chainOver, seatOf, standsWith } from '../src/war/command';
import { getChainShown } from '../src/ui/settings';
import { BATTLES } from '@setting/scenario/index';

it('finds a unit of his own side for every commander on the field, and the one he leads in person if there is one', () => {
  let found = 0;
  for (const b of BATTLES) {
    const s = createGame(b, 1);
    for (const u of s.units) {
      const ch = commanderOf(s, u);
      const his = ch && standsWith(s, ch, u);
      if (!his) continue;
      found++;
      expect(his.side, `${b.id} ${ch.name}`).toBe(u.side);
      const own = s.units.find((k) => inPersonWith(b, k)?.id === ch.id);
      if (own && !ch.at) expect(his.id, `${b.id} ${ch.name}`).toBe(own.id);
    }
  }
  expect(found).toBeGreaterThan(100);
});

it('finds nobody once the unit that he leads in person is gone, but where the stars of his command have gone to', () => {
  for (const b of BATTLES) {
    const s = createGame(b, 1);
    const own = s.units.find((k) => inPersonWith(b, k) && !inPersonWith(b, k)!.at);
    if (!own) continue;
    const ch = inPersonWith(b, own)!;
    s.units = s.units.filter((u) => u !== own);
    const left = s.units.find((u) => commanderOf(s, u)?.id === ch.id);
    const his = left && standsWith(s, ch, left);
    if (his) expect(chainOver(s, left.id).map((c) => seatOf(s, c))).toContain(his);
  }
});

it('leaves the arrows and the stars of the chain of command out unless they are asked for', () => {
  expect(getChainShown()).toBe(false);
});
