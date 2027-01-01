// Chaeronea: the river, the hills, the Greeks as the second side, and what ends it.

import { describe, expect, it } from 'vitest';
import { inPersonWith } from '@core/engine/history';
import { checkVictory, createGame, endTurn, parseMap, STANDARD_RULES } from '@core/engine/rules';
import { sideIn, SIDE } from '@core/engine/sides';
import type { GameState } from '@core/engine/types';
import { battlesIn } from '@core/war/campaigns';
import { CHAERONEA } from '@setting/scenario/chaeronea';
import { OPENING } from '@setting/scenario/papers';
import { TERRAIN } from '@setting/units';

const game = (): GameState => createGame({ ...CHAERONEA, advanced: [...STANDARD_RULES] }, 338);

describe('the ground at Chaeronea', () => {
  const map = parseMap(CHAERONEA);
  it('has the river along the top and the mountains along the bottom, so that the line cannot be gone round', () => {
    expect(map[0].every((t) => t === 'water')).toBe(true);
    expect(map[12].every((t) => t === 'mountain')).toBe(true);
    expect(map.flat()).toContain('hill');
    for (const type of new Set(CHAERONEA.units.map((u) => u.type))) for (const t of ['water', 'mountain'] as const) expect(TERRAIN[t].cost[type], `${type} ${t}`).toBe(Infinity);
    expect(TERRAIN.hill.defense).toBe(3);
    for (const side of ['macedon', 'persia'] as const) expect(CHAERONEA.briefing[side].join(' ')).toContain('A unit on a hill has 2 stars of cover');
  });
  it('has a Greek line from the river to the hills, with the Sacred Band by the river and the Athenians by the town', () => {
    const s = game();
    const line = s.units.filter((u) => u.side === 'persia' && u.x === 13).map((u) => u.y).sort((a, b) => a - b);
    expect(line).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(s.units.find((u) => u.id === 'p_sacred')!.y).toBe(1);
    expect(s.units.find((u) => u.id === 'p_athens3')!.y).toBe(10);
    expect(map[11][13]).toBe('town');
  });
  it('has the king on the right and his son on the left, each with his own unit', () => {
    const s = game();
    const philip = s.units.find((u) => u.id === 'm_guards')!;
    const alexander = s.units.find((u) => u.id === 'm_companions')!;
    expect(inPersonWith(CHAERONEA, philip)?.name).toBe('Philip');
    expect(inPersonWith(CHAERONEA, alexander)?.name).toBe('Alexander');
    expect(alexander.y).toBeLessThan(philip.y);
  });
});

describe('the sides at Chaeronea', () => {
  it('are Macedonians and Greeks', () => {
    expect(sideIn(CHAERONEA, 'macedon')).toBe(SIDE.macedon);
    expect(sideIn(CHAERONEA, 'persia').name).toBe('Greek');
  });
  it('are never called Persian in what the player reads of this battle', () => {
    const lines = [CHAERONEA.blurb, CHAERONEA.nightfall ?? '', ...CHAERONEA.briefing.macedon, ...CHAERONEA.briefing.persia, ...CHAERONEA.events.flatMap((e) => (Array.isArray(e.lines) ? e.lines.map((l) => l.text) : [])), ...CHAERONEA.units.map((u) => `${u.name} ${u.leader}`)];
    for (const l of lines) expect(l).not.toMatch(/Persian|Great King/);
  });
});

describe('how Chaeronea ends', () => {
  it('begins undecided, the Macedonians first', () => {
    const s = game();
    checkVictory(s);
    expect(s.result).toBeNull();
    expect(s.active).toBe('macedon');
  });
  it('is won by the Greeks when they still hold the road on the turn the orders name', () => {
    const s = game();
    for (let i = 0; i < 2 * CHAERONEA.turnLimit + 2 && !s.result; i++) endTurn(s);
    expect(s.result?.winner).toBe('persia');
    expect(s.result?.detail).toContain(CHAERONEA.nightfall);
    for (const side of ['macedon', 'persia'] as const) expect(CHAERONEA.briefing[side].join(' ')).toContain(`end of turn ${CHAERONEA.turnLimit},`);
  });
});

describe('the campaign', () => {
  it('begins at Chaeronea, and so does what is read out as it opens', () => {
    for (const plan of ['alexander', 'darius']) expect(battlesIn(plan)[0].id, plan).toBe(CHAERONEA.id);
    expect(OPENING.battle).toBe(CHAERONEA.id);
  });
});
