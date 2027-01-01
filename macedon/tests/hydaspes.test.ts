// The Hydaspes: the river, the soft ground, a battle that names its own sides, and what ends it.

import { describe, expect, it } from 'vitest';
import { inPersonWith } from '@core/engine/history';
import { checkVictory, createGame, endTurn, parseMap, STANDARD_RULES } from '@core/engine/rules';
import { sideIn, SIDE } from '@core/engine/sides';
import type { GameState } from '@core/engine/types';
import { HYDASPES } from '@setting/scenario/hydaspes';
import { TERRAIN } from '@setting/units';

const game = (): GameState => createGame({ ...HYDASPES, advanced: [...STANDARD_RULES] }, 326);
const everyone = [...HYDASPES.units, ...HYDASPES.reinforcements.flatMap((r) => r.units)];

describe('the ground at the Hydaspes', () => {
  const map = parseMap(HYDASPES);
  it('has the river along the bottom, crossed only at the ford', () => {
    for (const y of [11, 12]) expect(map[y].map((t, x) => (t === 'ford' ? x : -1)).filter((x) => x >= 0)).toEqual([16, 17]);
    for (const y of [11, 12]) expect(map[y].filter((t) => t !== 'ford').every((t) => t === 'water')).toBe(true);
    for (const type of new Set(everyone.map((u) => u.type))) expect(TERRAIN.water.cost[type], type).toBe(Infinity);
  });
  it('has soft ground all along the bank, which chariots cannot cross, as the orders say', () => {
    expect(map[10].every((t) => t === 'mud')).toBe(true);
    expect(TERRAIN.mud.cost.chariot).toBe(Infinity);
    for (const type of ['pike', 'lancer', 'elephant'] as const) expect(TERRAIN.mud.cost[type], type).toBeGreaterThan(TERRAIN.plain.cost[type]);
    for (const u of everyone.filter((v) => v.type === 'chariot')) expect(map[u.y][u.x], u.id).not.toBe('mud');
    for (const side of ['macedon', 'persia'] as const) expect(HYDASPES.briefing[side].join(' ')).toContain('cannot cross');
  });
  it('puts nobody in the river, and Craterus on the ford on the turn the orders give', () => {
    for (const u of HYDASPES.units) expect(map[u.y][u.x], u.id).not.toBe('water');
    const [craterus] = HYDASPES.reinforcements;
    for (const u of craterus.units) expect(map[u.y][u.x], u.id).toBe('ford');
    for (const side of ['macedon', 'persia'] as const) expect(HYDASPES.briefing[side].join(' ')).toContain(`on turn ${craterus.turn},`);
    expect(HYDASPES.events.some((e) => e.id === craterus.eventId)).toBe(true);
  });
  it('has the elephants in front of the foot, and Porus behind them, who is the objective', () => {
    const s = game();
    const front = Math.min(...s.units.filter((u) => u.side === 'persia' && (u.type === 'levy' || u.type === 'archer')).map((u) => u.x));
    for (const id of ['p_elephants1', 'p_elephants2', 'p_elephants3']) expect(s.units.find((u) => u.id === id)!.x, id).toBeLessThan(front);
    const porus = s.units.find((u) => u.id === 'p_porus')!;
    expect([porus.x, porus.y]).toEqual([HYDASPES.objectives[0].x, HYDASPES.objectives[0].y]);
    expect(HYDASPES.objectives[0].unit).toBe('p_porus');
    expect(inPersonWith(HYDASPES, porus)?.name).toBe('Porus');
    expect(inPersonWith(HYDASPES, s.units.find((u) => u.id === 'm_royal')!)?.name).toBe('Alexander');
  });
});

describe('the sides at the Hydaspes', () => {
  it('are Macedonians and Indians, with the marks of the war', () => {
    expect(sideIn(HYDASPES, 'macedon')).toBe(SIDE.macedon);
    const indians = sideIn(HYDASPES, 'persia');
    expect(indians.name).toBe('Indian');
    expect(indians.look).toBe(SIDE.persia.look);
  });
  it('are never called Persian in what the player reads of this battle', () => {
    const lines = [HYDASPES.blurb, HYDASPES.nightfall ?? '', ...HYDASPES.briefing.macedon, ...HYDASPES.briefing.persia, ...HYDASPES.events.flatMap((e) => (Array.isArray(e.lines) ? e.lines.map((l) => l.text) : [])), ...everyone.map((u) => `${u.name} ${u.leader}`)];
    for (const l of lines) expect(l).not.toMatch(/Persian|Great King/);
  });
});

describe('how the Hydaspes ends', () => {
  it('begins undecided, the Macedonians first', () => {
    const s = game();
    checkVictory(s);
    expect(s.result).toBeNull();
    expect(s.active).toBe('macedon');
  });
  it('is won by Porus when he is still fighting on the turn the orders name, and says so of the Indians', () => {
    const s = game();
    for (let i = 0; i < 2 * HYDASPES.turnLimit + 2 && !s.result; i++) endTurn(s);
    expect(s.result?.winner).toBe('persia');
    expect(s.result?.detail).toContain(HYDASPES.nightfall);
    expect(s.result?.detail).not.toContain('Persian');
    for (const side of ['macedon', 'persia'] as const) expect(HYDASPES.briefing[side].join(' ')).toContain(`end of turn ${HYDASPES.turnLimit},`);
  });
  it("is lost by Porus when his elephant is destroyed, and not when it is only routed", () => {
    const routed = game();
    routed.units.find((u) => u.id === 'p_porus')!.routed = true;
    checkVictory(routed);
    expect(routed.result).toBeNull();
    const gone = game();
    gone.units = gone.units.filter((u) => u.id !== 'p_porus');
    checkVictory(gone);
    expect(gone.result?.winner).toBe('macedon');
    expect(gone.result?.detail).toContain(HYDASPES.heart!.persia!.lost);
  });
});
