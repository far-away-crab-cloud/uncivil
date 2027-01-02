// Riders of this war who get off their horses: all of them, but not a hero, and nobody from a chariot or an elephant.
import { describe, expect, it } from 'vitest';
import { performAction } from '@core/engine/actions';
import { nextAIAction } from '@core/engine/ai';
import { createGame, endTurn, getUnit } from '@core/engine/rules';
import type { GameState, Scenario, UnitSpec } from '@core/engine/types';
import { workOptions } from '@core/engine/works';
import { ZAMA } from '@setting/scenario/zama';
import { UNIT_STATS, type UnitType } from '../src/units';

const unit = (id: string, type: UnitType, x: number, y: number, side: 'macedon' | 'persia' = 'macedon'): UnitSpec => ({ id, side, type, name: id, leader: 'Nobody', x, y });
const objectives: Scenario['objectives'] = [{ id: 'camp', name: 'The camp', x: 5, y: 2, owner: 'persia', capturedBy: 'macedon' }];
/** One unit of riders, a place that nobody guards, and an enemy on foot far away. */
const riders = (type: UnitType): GameState =>
  createGame({ ...ZAMA, id: 'field', width: 14, height: 5, map: Array.from({ length: 5 }, () => '.'.repeat(14)), objectives, reinforcements: [], events: [], characters: [], firstSide: 'macedon', units: [unit('a', type, 0, 2), unit('foe', 'hoplite', 13, 4, 'persia')], advanced: ['dismount'] }, 1);
const the = (s: GameState, id: string) => getUnit(s, id)!;

describe('Horsemen on foot', () => {
  it('are all cavalry, and no hero, chariot or elephant', () => {
    const able = (Object.keys(UNIT_STATS) as UnitType[]).filter((t) => workOptions(riders(t), the(riders(t), 'a'), { x: 1, y: 2 }).some((o) => o.kind === 'dismount'));
    expect(able).toEqual(['lancer', 'lighthorse', 'horsearcher']);
  });

  it('are what the computer sends to a place that nobody guards, and they take it', () => {
    const s = riders('lancer');
    const a = nextAIAction(s)!;
    expect(a).toMatchObject({ unitId: 'a', then: 'work', work: 'dismount', to: { x: 5, y: 2 } });
    performAction(s, a);
    expect(the(s, 'a').type).toBe('trooper');
    endTurn(s);
    endTurn(s);
    expect(nextAIAction(s)).toMatchObject({ unitId: 'a', then: 'capture' });
  });
});
