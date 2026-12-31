// Sekigahara: what is its own. How those who wait make up their minds is checked in tests/wavering.test.ts.

import { expect, it } from 'vitest';
import { createGame, endTurn } from '@core/engine/rules';
import type { GameState } from '@core/engine/types';
import { SEKIGAHARA } from '../src/scenario/sekigahara';

const sideOf = (s: GameState, id: string) => s.units.find((u) => u.id === id)!.side;
/** The battle at the start of this turn, with nobody moved, and these units at half strength. */
const at = (turn: number, hurt: string) => {
  const s = createGame(SEKIGAHARA, 1);
  for (const u of s.units) if (!u.waits && u.side === hurt) u.hp = 50;
  while (s.turn < turn && !s.result) endTurn(s);
  return s;
};

it('has nine units who wait, in three contingents of the West', () => {
  const s = createGame(SEKIGAHARA, 1);
  expect(s.units.filter((u) => u.waits)).toHaveLength(9);
  expect(new Set(s.units.filter((u) => u.waits).map((u) => u.side))).toEqual(new Set(['warlord']));
  expect(SEKIGAHARA.wavering!.flatMap((c) => c.units).every((id) => s.units.some((u) => u.id === id))).toBe(true);
});

it('sends Kobayakawa over to an East that is ahead, and leaves the Mori at their lunch', () => {
  const s = at(8, 'warlord');
  expect(sideOf(s, 'k_hideaki')).toBe('unifier');
  expect(sideOf(s, 'w_wakisaka')).toBe('unifier');
  expect(s.units.find((u) => u.id === 'm_hidemoto')).toMatchObject({ side: 'warlord', waits: true });
  expect(s.firedEvents.has('hideaki_over')).toBe(true);
  expect(s.firedEvents.has('mori_come')).toBe(false);
});

it('has them all fight for a West that is ahead', () => {
  const s = at(8, 'unifier');
  for (const id of ['k_hideaki', 'w_ogawa', 'm_hidemoto']) expect(s.units.find((u) => u.id === id)).toMatchObject({ side: 'warlord' });
  expect(s.units.some((u) => u.waits)).toBe(false);
  expect(s.firedEvents.has('hideaki_joins')).toBe(true);
  expect(s.firedEvents.has('mori_come')).toBe(true);
});
