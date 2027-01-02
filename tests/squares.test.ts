// Squares (src/engine/squares.ts): an army whose battle says so has no sides and no rear, stops a charge, and is a big target for guns.
import { describe, expect, it } from 'vitest';
import { UNIT_STATS } from '../src/engine/data';
import { can } from '../src/engine/kinds';
import { angleOf } from '../src/engine/facing';
import { chargeBonus, createGame, STANDARD_RULES } from '../src/engine/rules';
import { SQUARE_GUNS, SQUARE_HORSE, squareFactor } from '../src/engine/squares';
import { otherSide } from '../src/engine/sides';
import type { Scenario, Side, UnitType } from '../src/engine/types';
import { BATTLES } from '@setting/scenario/index';

const kinds = Object.keys(UNIT_STATS) as UnitType[];
const foot = kinds.find((k) => UNIT_STATS[k].canCapture && UNIT_STATS[k].maxRange && !can(k, 'rides') && !can(k, 'sails'))!;
const horse = kinds.find((k) => can(k, 'rides') && UNIT_STATS[k].maxRange)!;
const guns = kinds.find((k) => UNIT_STATS[k].guns && !can(k, 'sails'))!;

/** One unit on foot with its front to the north, a rider behind it who has ridden up, and guns. */
function field(squares: boolean) {
  const from = BATTLES[0];
  const side: Side = from.firstSide;
  const foe = otherSide(side);
  const unit = (id: string, sd: Side, type: UnitType, x: number, y: number) => ({ id, side: sd, type, name: id, leader: '', x, y });
  const sc = {
    ...from, id: 'test', width: 10, height: 10, map: Array.from({ length: 10 }, () => '..........'), labels: [], objectives: [], reinforcements: [], events: [], quality: undefined, advanced: [...STANDARD_RULES],
    units: [unit('rider', side, horse, 5, 6), unit('guns', side, guns, 5, 8), unit('foot', foe, foot, 5, 5)],
    ...(squares && { squares: [foe] }),
  } as unknown as Scenario;
  const s = createGame(sc, 1);
  const at = (id: string) => s.units.find((u) => u.id === id)!;
  Object.assign(at('foot'), { facing: 'n', faced: true });
  at('rider').began = { x: 5, y: 9 };
  return { s, at };
}

describe('squares', () => {
  it('have no rear, and no charge goes home on them', () => {
    const line = field(false);
    const square = field(true);
    expect(line.at('foot').square).toBeUndefined();
    expect(angleOf(line.s, line.at('rider'), line.at('foot'))).toBe('rear');
    expect(square.at('foot').square).toBe(true);
    expect(angleOf(square.s, square.at('rider'), square.at('foot'))).toBeNull();
    expect(chargeBonus(square.s, square.at('rider'), square.at('foot'))).toBe(0);
  });

  it('are formed by men on foot of the side that the battle names, and by nobody else', () => {
    const { at } = field(true);
    expect(at('rider').square).toBeUndefined();
    expect(at('guns').square).toBeUndefined();
  });

  it('are hit less by horse and more by guns, until they break', () => {
    const { at } = field(true);
    const target = at('foot');
    expect(squareFactor(at('rider'), target)).toBe(1 - SQUARE_HORSE);
    expect(squareFactor(at('guns'), target)).toBe(1 + SQUARE_GUNS);
    target.routed = true;
    expect(squareFactor(at('rider'), target)).toBe(1);
  });
});
