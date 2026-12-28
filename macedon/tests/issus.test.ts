// Issus: the sea, the stream and the bank behind it, and what ends it.

import { describe, expect, it } from 'vitest';
import { inPersonWith } from '@core/engine/history';
import { checkVictory, createGame, endTurn, parseMap, STANDARD_RULES } from '@core/engine/rules';
import type { GameState } from '@core/engine/types';
import { ISSUS } from '@setting/scenario/issus';
import { TERRAIN } from '@setting/units';

const game = (): GameState => createGame({ ...ISSUS, advanced: [...STANDARD_RULES] }, 333);
const orders = [...ISSUS.briefing.macedon, ...ISSUS.briefing.persia];

describe('the ground at Issus', () => {
  const map = parseMap(ISSUS);
  it('has the sea along the top, which nobody can ride round', () => {
    expect(map[0].every((t) => t === 'water')).toBe(true);
    for (const type of new Set(ISSUS.units.map((u) => u.type))) expect(TERRAIN.water.cost[type], type).toBe(Infinity);
  });
  it('has a stream that can be waded from the sea to the mountains, at the cost the orders give', () => {
    expect(map.slice(1).every((row) => row[12] === 'ford')).toBe(true);
    for (const type of new Set(ISSUS.units.map((u) => u.type))) expect(TERRAIN.ford.cost[type], type).toBe(2);
    expect(orders.filter((l) => l.includes("takes 2 of a unit's movement")).length).toBeGreaterThanOrEqual(1);
  });
  it('has a bank that is steep in the middle, with two stockades, and level at both ends', () => {
    const bank = map.map((row) => row[13]);
    expect(bank.slice(1, 4).every((t) => t === 'plain')).toBe(true);
    expect(bank.slice(4, 11).filter((t) => t === 'fort').length).toBe(2);
    expect(bank.slice(4, 11).filter((t) => t === 'hill').length).toBe(5);
    expect(bank.slice(11, 13).every((t) => t === 'plain')).toBe(true);
    // what the orders say of them
    expect(TERRAIN.hill.defense).toBe(2);
    expect(TERRAIN.fort.defense).toBe(3);
    expect(TERRAIN.fort.cost.lancer).toBeGreaterThan(TERRAIN.plain.cost.lancer);
    expect(Number.isFinite(TERRAIN.fort.cost.lancer)).toBe(true);
  });
  it('puts the hired Greeks on the steep bank and the stockades, and the Great King behind them', () => {
    const s = game();
    for (const u of s.units.filter((v) => v.type === 'hoplite' && v.side === 'persia')) expect(['hill', 'fort'], u.id).toContain(map[u.y][u.x]);
    const king = s.units.find((u) => u.id === 'p_kinsmen')!;
    expect([king.x, king.y]).toEqual([ISSUS.objectives[0].x, ISSUS.objectives[0].y]);
    expect(inPersonWith(ISSUS, king)?.name).toBe('Darius');
    expect(inPersonWith(ISSUS, s.units.find((u) => u.id === 'm_royal')!)?.name).toBe('Alexander');
  });
  it('has Persians on the mountainside behind the Macedonian right wing', () => {
    const s = game();
    const line = Math.max(...s.units.filter((u) => u.side === 'macedon').map((u) => u.x));
    for (const id of ['p_hill1', 'p_hill2']) {
      const u = s.units.find((v) => v.id === id)!;
      expect(map[u.y][u.x], id).toBe('hill');
      expect(u.x, id).toBeLessThan(12);
      expect(u.x, id).toBeGreaterThanOrEqual(line);
    }
  });
});

describe('how Issus ends', () => {
  it('begins undecided, the Macedonians first', () => {
    const s = game();
    checkVictory(s);
    expect(s.result).toBeNull();
    expect(s.active).toBe('macedon');
  });
  it('is won by the Great King when it is dark and he is still in his chariot, on the turn the orders name', () => {
    const s = game();
    for (let i = 0; i < 2 * ISSUS.turnLimit + 2 && !s.result; i++) endTurn(s);
    expect(s.result?.winner).toBe('persia');
    expect(s.result?.detail).toContain(ISSUS.nightfall);
    for (const side of ['macedon', 'persia'] as const) expect(ISSUS.briefing[side].join(' ')).toContain(`end of turn ${ISSUS.turnLimit},`);
  });
  it("is lost by the Great King at once when the King's Kinsmen rout or are destroyed", () => {
    const routed = game();
    routed.units.find((u) => u.id === 'p_kinsmen')!.routed = true;
    checkVictory(routed);
    expect(routed.result?.winner).toBe('macedon');
    expect(routed.result?.detail).toContain(ISSUS.heart!.persia!.lost);
    const gone = game();
    gone.units = gone.units.filter((u) => u.id !== 'p_kinsmen');
    checkVictory(gone);
    expect(gone.result?.winner).toBe('macedon');
  });
});
