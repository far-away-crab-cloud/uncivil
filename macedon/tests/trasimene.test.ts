// Lake Trasimene: where everybody stands, the mist, what the orders promise, and how it ends.

import { describe, expect, it } from 'vitest';
import { inPersonWith } from '@core/engine/history';
import { checkVictory, comingArrivals, createGame, endTurn, getUnit, parseMap, STANDARD_RULES } from '@core/engine/rules';
import type { GameState } from '@core/engine/types';
import { preciousUnit } from '@core/ui/goalLine';
import { GAUGAMELA } from '@setting/scenario/gaugamela';
import { TRASIMENE } from '@setting/scenario/trasimene';

const game = (): GameState => createGame({ ...TRASIMENE, advanced: [...STANDARD_RULES] }, 217);
const orders = (side: 'macedon' | 'persia') => TRASIMENE.briefing[side].join(' ');
const of = (side: 'macedon' | 'persia') => TRASIMENE.units.filter((u) => u.side === side);

describe('the trap', () => {
  it('has the Romans in a long column between the hills and the lake, and nobody of theirs on a hill', () => {
    const map = parseMap(TRASIMENE);
    const xs = of('macedon').map((u) => u.x);
    const ys = of('macedon').map((u) => u.y);
    expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(2 * (Math.max(...ys) - Math.min(...ys)));
    for (const u of of('macedon')) expect(['road', 'plain'], u.name).toContain(map[u.y][u.x]);
    expect(map.at(-1)!.every((t) => t === 'water')).toBe(true);
    expect(new Set(TRASIMENE.units.map((u) => `${u.x},${u.y}`)).size).toBe(TRASIMENE.units.length);
    for (const u of TRASIMENE.units) expect(map[u.y][u.x], u.name).not.toBe('water');
  });
  it('has Hannibal ahead of them and Maharbal behind, whom the Romans are not told of', () => {
    const [horse] = TRASIMENE.reinforcements;
    expect(Math.min(...horse.units.map((u) => u.x))).toBeLessThan(Math.min(...of('macedon').map((u) => u.x)));
    expect(TRASIMENE.units.find((u) => u.id === 'p_hannibal')!.x).toBeGreaterThan(Math.max(...of('macedon').map((u) => u.x)));
    const s = game();
    expect(comingArrivals(s, 'persia')).toHaveLength(1);
    expect(comingArrivals(s, 'macedon')).toEqual([]);
    expect(orders('macedon')).not.toContain('Maharbal');
    while (s.turn < horse.turn) endTurn(s);
    expect(getUnit(s, 'p_maharbal')).toBeDefined();
  });
  it('has both generals in person', () => {
    expect(inPersonWith(TRASIMENE, TRASIMENE.units.find((u) => u.id === 'm_flaminius')!)?.name).toBe('Flaminius');
    expect(inPersonWith(TRASIMENE, TRASIMENE.units.find((u) => u.id === 'p_hannibal')!)?.name).toBe('Hannibal');
  });
});

describe('what the orders say', () => {
  it('is so: the mist, the last turn, who moves first and when the horse comes', () => {
    for (const side of ['macedon', 'persia'] as const) {
      expect(orders(side)).toContain(`the end of turn ${TRASIMENE.turnLimit}`);
      expect(orders(side)).toContain(`${Math.round(TRASIMENE.dark!.cut * 100)}% less damage`);
    }
    expect(TRASIMENE.dark!.until).toBe(TRASIMENE.turnLimit);
    expect(TRASIMENE.firstSide).toBe('persia');
    expect(orders('persia')).toContain(`on turn ${TRASIMENE.reinforcements[0].turn}`);
  });
});

describe('the objective box', () => {
  it('names the consul, whom Rome cannot lose, and no commander where there is a place to take', () => {
    expect(preciousUnit(TRASIMENE)).toEqual({ side: 'macedon', unit: 'm_flaminius', name: "Flaminius's Escort", who: 'Flaminius' });
    expect(preciousUnit({ ...TRASIMENE, annihilation: { ordersEnd: 0 } })).toBeNull();
    expect(preciousUnit(GAUGAMELA)).toBeNull();
  });
});

describe('how it ends', () => {
  it('is lost by Rome with its consul', () => {
    const s = game();
    s.units = s.units.filter((u) => u.id !== 'm_flaminius');
    checkVictory(s);
    expect(s.result?.winner).toBe('persia');
    expect(s.result?.detail).toContain('Flaminius');
  });
  it('is won by Rome when the mist lifts', () => {
    const s = game();
    for (let i = 0; i < TRASIMENE.turnLimit * 2 && !s.result; i++) endTurn(s);
    expect(s.result?.winner).toBe('macedon');
  });
});
