// Line relief: a fresh unit of a legion takes the place of a worn one next to it (src/engine/works.ts), and the computer uses it.

import { describe, expect, it } from 'vitest';
import { nextAIAction } from '@core/engine/ai';
import { can } from '@core/engine/kinds';
import { createGame, getUnit, STANDARD_RULES } from '@core/engine/rules';
import type { GameState, Scenario, UnitSpec } from '@core/engine/types';
import { doWork, workOptions, workTiles } from '@core/engine/works';
import { ZAMA } from '@setting/scenario/zama';

const unit = (id: string, type: UnitSpec['type'], x: number, y: number, more: Partial<UnitSpec> = {}): UnitSpec => ({ id, side: 'macedon', type, name: id, leader: 'Nobody', x, y, ...more });
const field = (...units: UnitSpec[]): Scenario => ({ ...ZAMA, id: 'field', map: Array.from({ length: 13 }, () => '.'.repeat(22)), objectives: [{ ...ZAMA.objectives[0] }], reinforcements: [], events: [], characters: [], units });
const game = (...units: UnitSpec[]): GameState => createGame({ ...field(...units), advanced: [...STANDARD_RULES] }, 1);
const foe = unit('foe', 'warband', 11, 5, { side: 'persia' });
const offers = (s: GameState, id: string) => { const u = getUnit(s, id)!; return workTiles(s, u, u, 'relieve'); };

describe('relief', () => {
  it('is for legionaries and triarii alone', () => {
    for (const type of ['legion', 'triarii'] as const) expect(can(type, 'relieves')).toBe(true);
    for (const type of ['pike', 'hoplite', 'guard', 'warband', 'lancer', 'hero'] as const) expect(can(type, 'relieves')).toBe(false);
  });

  it('changes the places of the two, though the worn one has attacked, and both are done for the turn', () => {
    const s = game(unit('front', 'legion', 10, 5, { hp: 40, order: { kind: 'hold', radius: 0 } }), unit('back', 'triarii', 9, 5), foe);
    const [front, back] = [getUnit(s, 'front')!, getUnit(s, 'back')!];
    front.acted = front.moved = true;
    expect(workOptions(s, back, back).map((w) => w.kind)).toContain('relieve');
    doWork(s, back, 'relieve', { x: 10, y: 5 });
    expect([back.x, back.y, front.x, front.y]).toEqual([10, 5, 9, 5]);
    expect([back.acted, back.moved, front.acted, front.moved]).toEqual([true, true, true, true]);
    // the order of the place goes with the place
    expect(back.order).toEqual({ kind: 'hold', radius: 0 });
    expect(front.order).not.toEqual(back.order);
    expect(s.log.join(' ')).toContain('back relieves front');
  });

  it('is not offered for a fresher unit, one that has run, one of another kind, or one that is not next to it', () => {
    const s = game(unit('back', 'legion', 9, 5, { hp: 70 }), unit('fresher', 'legion', 10, 5), unit('other', 'hoplite', 8, 5, { hp: 20 }), unit('gone', 'legion', 9, 4, { hp: 20 }), unit('far', 'legion', 9, 8, { hp: 20 }), foe);
    getUnit(s, 'gone')!.routed = true;
    expect(offers(s, 'back')).toEqual([]);
    getUnit(s, 'gone')!.routed = false;
    expect(offers(s, 'back')).toEqual([{ x: 9, y: 4 }]);
    getUnit(s, 'back')!.acted = true;
    expect(offers(s, 'back')).toEqual([]);
  });

  it('is what the computer does with a worn unit in the front line that has done its work', () => {
    const s = game(unit('front', 'legion', 10, 5, { hp: 40 }), unit('back', 'legion', 8, 5, { order: { kind: 'defend', x: 8, y: 5, radius: 1 } }), foe);
    const front = getUnit(s, 'front')!;
    front.acted = front.moved = true;
    const action = nextAIAction(s);
    expect(action).toMatchObject({ unitId: 'back', then: 'work', work: 'relieve', at: { x: 10, y: 5 } });
  });
});
