// The Metaurus: the hill that nobody can climb, the way round it, what the orders promise, and how it ends.

import { describe, expect, it } from 'vitest';
import { nextAIAction } from '@core/engine/ai';
import { performAction } from '@core/engine/actions';
import { inPersonWith } from '@core/engine/history';
import { createGame, endTurn, getUnit, parseMap, STANDARD_RULES } from '@core/engine/rules';
import type { GameState } from '@core/engine/types';
import { METAURUS } from '@setting/scenario/metaurus';

const game = (): GameState => createGame({ ...METAURUS, advanced: [...STANDARD_RULES] }, 207);
const orders = (side: 'macedon' | 'persia') => METAURUS.briefing[side].join(' ');
const unit = (id: string) => METAURUS.units.find((u) => u.id === id)!;
const NERO = METAURUS.units.filter((u) => u.leader === 'Nero');

describe('the field', () => {
  it('has a bank that nobody can climb between Nero and the Gauls, and the river behind Hasdrubal', () => {
    const map = parseMap(METAURUS);
    for (const id of ['p_gauls1', 'p_gauls2']) {
      const u = unit(id);
      expect(map[u.y].slice(0, u.x), u.name).toContain('rock');
    }
    for (const row of map) expect(row.at(-1)).toBe('water');
    expect(NERO).toHaveLength(4);
    for (const u of NERO) expect(u.y, u.name).toBeGreaterThan(Math.max(...METAURUS.units.filter((v) => v.side === 'macedon' && v.leader !== 'Nero').map((v) => v.y)));
    expect(new Set(METAURUS.units.map((u) => `${u.x},${u.y}`)).size).toBe(METAURUS.units.length);
    for (const u of METAURUS.units) expect(['water', 'rock'], u.name).not.toContain(map[u.y][u.x]);
  });
  it('has Nero and Hasdrubal in person', () => {
    expect(inPersonWith(METAURUS, unit('m_nero'))?.name).toBe('Nero');
    expect(inPersonWith(METAURUS, unit('p_hasdrubal'))?.name).toBe('Hasdrubal');
  });
});

describe('what the orders say', () => {
  it('is so: who is tired, who is asleep, and the last turn', () => {
    const tired = METAURUS.units.filter((u) => u.under === 'marched all night');
    expect(new Set(tired.map((u) => u.hp)).size).toBe(1);
    for (const side of ['macedon', 'persia'] as const) {
      expect(orders(side)).toContain(`starts at ${tired[0].hp} health`);
      expect(orders(side)).toContain(`start at ${unit('p_sleepers').hp}`);
      expect(orders(side)).toContain(`the end of turn ${METAURUS.turnLimit}`);
    }
  });
});

describe('the computer as Nero', () => {
  it('takes his men round behind the army to the other end of the line', () => {
    const s = game();
    // the most of them that were there at the end of a turn: once they have come round, they go where the fight is
    let there = 0;
    for (let n = 0; n < 8 && !s.result; n++) {
      if (s.active === 'macedon') for (let i = 0; i < 200 && !s.result; i++) {
        const a = nextAIAction(s);
        if (!a) break;
        performAction(s, a);
      }
      there = Math.max(there, NERO.map((u) => getUnit(s, u.id)).filter((u) => u && u.y <= 5).length);
      endTurn(s);
    }
    expect(there).toBeGreaterThanOrEqual(3);
  });
});

describe('how it ends', () => {
  it('is won by Hasdrubal when it gets dark and he has his camp', () => {
    const s = game();
    for (let i = 0; i < METAURUS.turnLimit * 2 && !s.result; i++) endTurn(s);
    expect(s.result?.winner).toBe('persia');
  });
});
