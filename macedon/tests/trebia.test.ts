// The Trebia: who gets away, the ambush, what the orders promise, and how it ends.

import { describe, expect, it } from 'vitest';
import { nextAIAction } from '@core/engine/ai';
import { performAction } from '@core/engine/actions';
import { inPersonWith } from '@core/engine/history';
import { can } from '@core/engine/kinds';
import { comingArrivals, createGame, endTurn, escape, getUnit, isKeyUnit, parseMap, STANDARD_RULES } from '@core/engine/rules';
import type { GameState } from '@core/engine/types';
import { why } from '@core/engine/why';
import { armyTree } from '@core/war/armyTree';
import { LEGIONS, TREBIA } from '@setting/scenario/trebia';

const game = (): GameState => createGame({ ...TREBIA, advanced: [...STANDARD_RULES] }, 218);
const orders = (side: 'macedon' | 'persia') => TREBIA.briefing[side].join(' ');
const exit = TREBIA.exit!;

describe('the field', () => {
  it('has the river behind the Romans, and Hannibal between them and the road off the map', () => {
    const map = parseMap(TREBIA);
    for (const u of TREBIA.units.filter((v) => v.side === 'macedon')) expect(map[u.y].slice(0, u.x), u.name).toContain('water');
    expect(map[6][exit.x]).toBe('road');
    expect(exit.rows).toEqual([4, 8]);
    const front = Math.max(...TREBIA.units.filter((v) => v.side === 'macedon').map((u) => u.x));
    for (const u of TREBIA.units.filter((v) => v.side === 'persia')) expect(u.x, u.name).toBeGreaterThan(front);
    expect(new Set(TREBIA.units.map((u) => `${u.x},${u.y}`)).size).toBe(TREBIA.units.length);
  });
  it('has both generals in person', () => {
    expect(inPersonWith(TREBIA, TREBIA.units.find((u) => u.id === 'm_sempronius')!)?.name).toBe('Sempronius');
    expect(inPersonWith(TREBIA, TREBIA.units.find((u) => u.id === 'p_hannibal')!)?.name).toBe('Hannibal');
  });
});

describe('what the orders say', () => {
  it('is so: how many must get away, the cold, the last turn and the ambush', () => {
    const s = game();
    expect(TREBIA.units.filter((u) => ['legion', 'triarii'].includes(u.type)).map((u) => u.id).sort()).toEqual([...LEGIONS].sort());
    expect(s.units.filter((u) => isKeyUnit(s, u))).toHaveLength(LEGIONS.length);
    expect(orders('macedon')).toContain(`If ${exit.need} of your ${LEGIONS.length} legionary`);
    expect(orders('persia')).toContain(`before ${exit.need} of the ${LEGIONS.length} legionary`);
    const romans = TREBIA.units.filter((u) => u.side === 'macedon');
    expect(new Set(romans.map((u) => u.hp)).size).toBe(1);
    for (const side of ['macedon', 'persia'] as const) {
      expect(orders(side)).toContain(`start at ${romans[0].hp} health`);
      expect(orders(side)).toContain(`the end of turn ${TREBIA.turnLimit}`);
    }
    expect(orders('persia')).toContain(`on turn ${TREBIA.reinforcements[0].turn}`);
  });
  it('does not tell the Romans of the ambush by name', () => {
    expect(orders('macedon')).not.toContain('Mago');
  });
});

describe('the ambush', () => {
  it('is kept from a player who leads the Romans, until it comes', () => {
    const s = game();
    const [mago] = TREBIA.reinforcements;
    const listed = (reader: 'macedon' | 'persia' | null) => armyTree(s, 'persia', null, reader).some((r) => r.kind === 'unit' && r.unit.id === 'p_mago');
    while (s.turn < mago.turn - 1) endTurn(s);
    for (const reader of ['persia', null] as const) {
      expect(comingArrivals(s, reader)).toHaveLength(1);
      expect(why(s, null, reader).join(' ')).toContain('on the way');
      expect(listed(reader)).toBe(true);
    }
    expect(comingArrivals(s, 'macedon')).toEqual([]);
    expect(why(s, null, 'macedon').join(' ')).not.toContain('on the way');
    expect(listed('macedon')).toBe(false);
    while (!getUnit(s, 'p_mago')) endTurn(s);
    expect(listed('macedon')).toBe(true);
  });
  it('comes out of the stream bed, behind where the Romans started', () => {
    const [mago] = TREBIA.reinforcements;
    for (const u of mago.units) {
      expect(TREBIA.map[u.y][u.x], u.name).toMatch(/[f.]/);
      expect(u.y).toBeGreaterThanOrEqual(11);
    }
    const s = game();
    while (s.turn < mago.turn || s.active !== 'persia') endTurn(s);
    expect(getUnit(s, 'p_mago')).toBeDefined();
    expect(TREBIA.events.some((e) => e.id === mago.eventId)).toBe(true);
  });
});

describe('how it ends', () => {
  it('is won by Rome when enough legions are away, and horsemen do not count', () => {
    const s = game();
    escape(s, getUnit(s, 'm_horse1')!);
    for (const id of LEGIONS.slice(0, exit.need - 1)) escape(s, getUnit(s, id)!);
    expect(s.result).toBeNull();
    escape(s, getUnit(s, LEGIONS[exit.need - 1])!);
    expect(s.result?.winner).toBe('macedon');
  });
  it('is won by Hannibal when it gets dark', () => {
    const s = game();
    for (let i = 0; i < TREBIA.turnLimit * 2 && !s.result; i++) endTurn(s);
    expect(s.result?.winner).toBe('persia');
  });
});

describe('the computer as the Romans', () => {
  it('takes the legions toward the road', () => {
    const s = game();
    const mean = () => { const l = s.units.filter((u) => LEGIONS.includes(u.id)); return l.reduce((a, u) => a + u.x, 0) / l.length; };
    const before = mean();
    for (let n = 0; n < 4 && !s.result; n++) {
      if (s.active === 'macedon') for (let i = 0; i < 200 && !s.result; i++) {
        const a = nextAIAction(s);
        if (!a) break;
        performAction(s, a);
      }
      endTurn(s);
    }
    expect(mean()).toBeGreaterThan(before + 3);
  });
  it('has nobody but Hannibal\'s warriors who can give ground in front of it', () => {
    expect(TREBIA.units.filter((u) => u.side === 'persia' && can(u.type, 'givesGround'))).toHaveLength(4);
  });
});
