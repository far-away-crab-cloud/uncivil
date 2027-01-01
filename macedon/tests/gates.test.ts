// The Persian Gates: the cliffs, the wall and the path round it, and what ends it.

import { describe, expect, it } from 'vitest';
import { inPersonWith } from '@core/engine/history';
import { checkVictory, createGame, endTurn, key, parseMap, reachableTiles, STANDARD_RULES } from '@core/engine/rules';
import type { GameState } from '@core/engine/types';
import { GATES } from '@setting/scenario/gates';
import { TERRAIN } from '@setting/units';

const game = (): GameState => createGame({ ...GATES, advanced: [...STANDARD_RULES] }, 330);

describe('the ground at the Persian Gates', () => {
  const map = parseMap(GATES);
  it('has mountains and cliffs that no kind of unit can cross, and nobody standing on one', () => {
    const steep = ['rock', 'mountain'] as const;
    for (const t of steep) expect(map.flat(), t).toContain(t);
    expect(map.flat().filter((t) => (steep as readonly string[]).includes(t)).length).toBeGreaterThan(80);
    for (const type of new Set(GATES.units.map((u) => u.type))) for (const t of steep) expect(TERRAIN[t].cost[type], `${type} ${t}`).toBe(Infinity);
    for (const u of GATES.units) expect(steep, u.id).not.toContain(map[u.y][u.x]);
  });
  it('has a gorge three tiles wide with the wall right across it, as the orders say', () => {
    const open = map.map((row, y) => (!['rock', 'mountain', 'hill'].includes(row[12]) ? y : -1)).filter((y) => y >= 0);
    expect(open).toEqual([6, 7, 8]);
    for (const y of open) expect(map[y][12]).toBe('fort');
    expect(TERRAIN.fort.defense).toBe(3);
    expect(TERRAIN.hill.defense).toBe(3);
    expect(TERRAIN.hill.cost.pike).toBe(2);
    for (const side of ['macedon', 'persia'] as const) expect(GATES.briefing[side].join(' ')).toContain('three tiles wide');
  });
  it('lets nobody from in front of the wall reach the camp on the first turn, and the column from the path reach the valley behind it', () => {
    const s = game();
    const reach = (id: string) => reachableTiles(s, s.units.find((u) => u.id === id)!);
    for (const id of ['m_craterus', 'm_meleager', 'm_campHorse']) for (const k of reach(id).keys()) expect(Number(k.split(',')[0]), id).toBeLessThan(12);
    expect([...reach('m_royal').keys()].some((k) => Number(k.split(',')[1]) >= 4)).toBe(true);
    expect(key(0, 0)).toBe('0,0');
  });
  it('has the men of the wall and of the heights in front, and the column behind them', () => {
    const s = game();
    expect(s.units.filter((u) => u.side === 'persia' && map[u.y][u.x] === 'fort').length).toBe(3);
    expect(s.units.filter((u) => u.side === 'persia' && map[u.y][u.x] === 'hill').length).toBe(4);
    expect(s.units.filter((u) => u.side === 'macedon' && u.x > 12).length).toBe(7);
    expect(inPersonWith(GATES, s.units.find((u) => u.id === 'm_royal')!)?.name).toBe('Alexander');
    expect(inPersonWith(GATES, s.units.find((u) => u.id === 'p_horse')!)?.name).toBe('Ariobarzanes');
  });
});

describe('how the Persian Gates end', () => {
  it('begins undecided, the Macedonians first', () => {
    const s = game();
    checkVictory(s);
    expect(s.result).toBeNull();
    expect(s.active).toBe('macedon');
  });
  it('is won by the Persians when the sun is high and they still hold their camp, on the turn the orders name', () => {
    const s = game();
    for (let i = 0; i < 2 * GATES.turnLimit + 2 && !s.result; i++) endTurn(s);
    expect(s.result?.winner).toBe('persia');
    expect(s.result?.detail).toContain(GATES.nightfall);
    for (const side of ['macedon', 'persia'] as const) expect(GATES.briefing[side].join(' ')).toContain(`end of turn ${GATES.turnLimit},`);
  });
  it('is won by the Macedonians when the Persians break, which they cannot before the camp is being taken', () => {
    const s = game();
    s.units = s.units.filter((u) => u.side === 'macedon' || u.id === 'p_wall1');
    checkVictory(s);
    expect(s.result).toBeNull();
    s.objectives[0].capturePoints -= 1;
    checkVictory(s);
    expect(s.result?.winner).toBe('macedon');
  });
});
