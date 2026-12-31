// Mikatagahara: what is its own. What every battle of these wars has to have is checked in okehazama.test.ts.

import { expect, it } from 'vitest';
import { performAction } from '@core/engine/actions';
import { createGame, holdsAll } from '@core/engine/rules';
import { MIKATAGAHARA } from '../src/scenario/mikatagahara';
import { everyone } from '../src/scenario/people';

it.each([['t_ieyasu', 'k_yamagata', 'warlord'], ['k_shingen', 't_honda', 'unifier']])('is over when the general of %s is dead', (general, by, winner) => {
  const s = createGame(MIKATAGAHARA, 1);
  const [lord, enemy] = [general, by].map((id) => s.units.find((u) => u.id === id)!);
  s.units = s.units.filter((u) => u === enemy || u.x !== lord.x + 1 || u.y !== lord.y);
  Object.assign(enemy, { x: lord.x + 1, y: lord.y });
  lord.hp = 1;
  s.active = enemy.side;
  performAction(s, { unitId: enemy.id, to: { x: enemy.x, y: enemy.y }, then: 'attack', targetId: lord.id });
  expect(s.result?.winner).toBe(winner);
});

it('is won with the slope, and lost with the castle', () => {
  for (const [id, owner] of [['hoda', 'unifier'], ['hamamatsu', 'warlord']] as const) {
    const s = createGame(MIKATAGAHARA, 1);
    Object.assign(s.objectives.find((o) => o.id === id)!, { owner, capturePoints: 0 });
    expect(holdsAll(s)).toBe(owner);
  }
});

it('has one Ieyasu, who was seventeen at Okehazama', () => {
  const him = everyone().filter((p) => p.wikipedia?.endsWith('Tokugawa_Ieyasu'));
  expect(him).toHaveLength(1);
  expect([him[0].character.name, him[0].character.face]).toEqual(['Tokugawa Ieyasu', 'ieyasu-1600']);
  expect(him[0].about.length).toBeGreaterThan(1);
});
