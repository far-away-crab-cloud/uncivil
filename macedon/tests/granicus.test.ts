// The Granicus: its river and its bank, and what ends it.

import { describe, expect, it } from 'vitest';
import { inPersonWith } from '@core/engine/history';
import { checkVictory, createGame, endTurn, parseMap, STANDARD_RULES } from '@core/engine/rules';
import type { GameState } from '@core/engine/types';
import { GRANICUS } from '@setting/scenario/granicus';
import { TERRAIN } from '@setting/units';

const game = (): GameState => createGame({ ...GRANICUS, advanced: [...STANDARD_RULES] }, 334);

describe('the ground at the Granicus', () => {
  const map = parseMap(GRANICUS);
  it('has a river that can be waded everywhere but at its two ends', () => {
    const river = map.map((row) => row[10]);
    expect(river[0]).toBe('river');
    expect(river.at(-1)).toBe('river');
    expect(river.slice(1, -1).every((t) => t === 'ford')).toBe(true);
  });
  it('has a far bank that is high ground, but for the two low places the orders name: rows four and nine', () => {
    const low = map.map((row, y) => (y > 0 && y < 14 && row[11] !== 'hill' ? y : -1)).filter((y) => y >= 0);
    expect(low).toEqual([4, 9]);
    expect(TERRAIN.hill.defense).toBe(3);
    expect(TERRAIN.ford.defense).toBe(0);
    for (const line of [...GRANICUS.briefing.macedon, ...GRANICUS.briefing.persia]) if (line.includes('stars of cover')) expect(line).toContain('2 stars');
  });
  it('costs every kind in the battle 2 of its movement to wade, as the orders say', () => {
    for (const type of new Set(GRANICUS.units.map((u) => u.type))) expect(TERRAIN.ford.cost[type], type).toBe(2);
  });
  it('puts the satraps on the bank and nobody in the water', () => {
    const s = game();
    expect(s.units.filter((u) => u.x === 10)).toEqual([]);
    expect(s.units.filter((u) => u.side === 'persia' && u.x === 11).length).toBeGreaterThanOrEqual(8);
  });
});

describe('how the Granicus ends', () => {
  it('begins undecided, the Macedonians first, with Alexander in the Royal Squadron', () => {
    const s = game();
    checkVictory(s);
    expect(s.result).toBeNull();
    expect(s.active).toBe('macedon');
    expect(inPersonWith(GRANICUS, s.units.find((u) => u.id === 'm_royal')!)?.name).toBe('Alexander');
  });
  it('is won by the satraps when it is dark and they still hold the ridge, on the turn the orders name', () => {
    const s = game();
    for (let i = 0; i < 2 * GRANICUS.turnLimit + 2 && !s.result; i++) endTurn(s);
    expect(s.result?.winner).toBe('persia');
    expect(s.result?.detail).toContain(GRANICUS.nightfall);
    for (const side of ['macedon', 'persia'] as const) expect(GRANICUS.briefing[side].join(' ')).toContain(`end of turn ${GRANICUS.turnLimit},`);
  });
  it('is won by the Macedonians when the satraps break, which they cannot before the ridge is being taken', () => {
    const s = game();
    // all but one unit of theirs is gone, and that one is hurt: under a fifth of what they began with
    s.units = s.units.filter((u) => u.side === 'macedon' || u.id === 'p_greeks1');
    // an army that wins by lasting until dark does not break while its objective is untouched
    checkVictory(s);
    expect(s.result).toBeNull();
    s.objectives[0].capturePoints -= 1;
    checkVictory(s);
    expect(s.result?.winner).toBe('macedon');
  });
});
