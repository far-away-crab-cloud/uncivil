// Nagashino: the fence, and the places each side needs. What every battle of these wars has to have is checked in okehazama.test.ts.

import { expect, it } from 'vitest';
import { createGame, holdsAll, reachableTiles, targetsFrom } from '@core/engine/rules';
import { NAGASHINO } from '../src/scenario/nagashino';

const alone = (id: string, x: number, y: number) => {
  const s = createGame(NAGASHINO, 1);
  const u = s.units.find((v) => v.id === id)!;
  Object.assign(u, { x, y });
  s.units = [u];
  s.active = u.side;
  return { s, u };
};

it('has a fence that men climb and horses do not', () => {
  const walks = (id: string) => { const { s, u } = alone(id, 7, 6); return [...reachableTiles(s, u).values()].some((t) => t.x === 6 && t.y === 6); };
  expect(walks('k_yamagatafoot')).toBe(true);
  expect(walks('k_yamagata')).toBe(false);
});

it('has gunners who shoot over the fence', () => {
  const s = createGame(NAGASHINO, 1);
  const [gun, enemy] = ['o_maeda', 'k_naito'].map((id) => s.units.find((u) => u.id === id)!);
  Object.assign(enemy, { x: 7, y: gun.y });
  s.units = [gun, enemy];
  expect(targetsFrom(s, gun, gun).map((u) => u.id)).toContain('k_naito');
});

it('is won with both places, and not with one', () => {
  for (const [first, second, side] of [['tobigasu', 'katsuyoris', 'unifier'], ['nagashino', 'chausuyama', 'warlord']] as const) {
    const s = createGame(NAGASHINO, 1);
    const take = (id: string) => Object.assign(s.objectives.find((o) => o.id === id)!, { owner: side, capturePoints: 0 });
    take(first);
    expect(holdsAll(s)).toBe(null);
    take(second);
    expect(holdsAll(s)).toBe(side);
  }
});
