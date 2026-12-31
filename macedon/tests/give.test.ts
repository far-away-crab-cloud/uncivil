// Giving ground: a unit steps back before an attack on its front, and the attacker goes after it (src/engine/morale.ts).

import { describe, expect, it } from 'vitest';
import { performAction } from '@core/engine/actions';
import { nextAIAction } from '@core/engine/ai';
import { believed, LOOKS_SOFT, tempted, TEMPTING } from '@core/engine/belief';
import { can } from '@core/engine/kinds';
import { attackWorth, guardTarget, outlook } from '@core/engine/targets';
import { GIVE_CUT, givesTo } from '@core/engine/morale';
import { createGame, endTurn, forecast, getUnit, STANDARD_RULES } from '@core/engine/rules';
import type { GameState, Scenario, UnitSpec } from '@core/engine/types';
import { workOptions } from '@core/engine/works';
import { stampFor, unitRow } from '@core/ui/unitRow';
import { ZAMA } from '@setting/scenario/zama';

const unit = (id: string, side: UnitSpec['side'], type: UnitSpec['type'], x: number, y: number, more: Partial<UnitSpec> = {}): UnitSpec => ({ id, side, type, name: id, leader: 'Nobody', x, y, ...more });
/** The Gauls of the second side, with the first side to move once they have been told to give ground. */
function game(units: UnitSpec[], yields = true): GameState {
  const field: Scenario = { ...ZAMA, id: 'field', map: Array.from({ length: 13 }, () => '.'.repeat(22)), objectives: [{ ...ZAMA.objectives[0] }], reinforcements: [], events: [], characters: [], chief: {}, units, firstSide: 'persia' };
  const s = createGame({ ...field, advanced: [...STANDARD_RULES] }, 1);
  const gauls = getUnit(s, 'gauls')!;
  gauls.facing = 'w';
  if (yields) expect(performAction(s, { unitId: 'gauls', to: { x: 10, y: 5 }, then: 'work', work: 'give', at: { x: 10, y: 5 } }).work).toBeTruthy();
  endTurn(s);
  return s;
}
const gauls = unit('gauls', 'persia', 'warband', 10, 5);
const legion = unit('legion', 'macedon', 'legion', 9, 5);
const at = (s: GameState, id: string) => { const u = getUnit(s, id)!; return [u.x, u.y]; };
const strike = (s: GameState, id = 'legion', target = 'gauls') => { const u = getUnit(s, id)!; return performAction(s, { unitId: id, to: { x: u.x, y: u.y }, then: 'attack', targetId: target }); };

describe('giving ground', () => {
  it('is for warriors alone, and ends the turn of the unit', () => {
    for (const type of ['legion', 'triarii', 'hoplite', 'pike', 'levy'] as const) expect(can(type, 'givesGround'), type).toBe(false);
    const s = createGame({ ...ZAMA, advanced: [...STANDARD_RULES] }, 1);
    expect(can('warband', 'givesGround')).toBe(true);
    const u = s.units.find((v) => v.type === 'warband')!;
    expect(workOptions(s, u, u).map((o) => o.kind)).toContain('give');
  });

  it('takes less from an attack on its front, goes back a tile, and has the attacker on the tile it left', () => {
    const [soft, hard] = [game([gauls, legion]), game([gauls, legion], false)];
    const f = (s: GameState) => forecast(s, getUnit(s, 'legion')!, getUnit(s, 'gauls')!, { x: 9, y: 5 }).maxDamage;
    expect(Math.abs(f(soft) / f(hard) - (1 - GIVE_CUT))).toBeLessThan(0.04);
    const hit = strike(soft).attack!;
    expect(hit.gave).toEqual({ from: { x: 10, y: 5 }, to: { x: 11, y: 5 }, followed: true });
    expect(hit.morale).toBeUndefined();
    expect(hit.counter).toBeGreaterThan(0);
    expect([at(soft, 'gauls'), at(soft, 'legion')]).toEqual([[11, 5], [10, 5]]);
    // and he looks the way he went
    expect(getUnit(soft, 'legion')!.facing).toBe('e');
    expect(soft.log.join(' ')).toContain('gives ground and draws it on');
  });

  it('looks weak to a computer that means to attack it, and to nobody else', () => {
    const [soft, hard] = [game([gauls, legion]), game([gauls, legion], false)];
    const mean = (s: GameState, f = believed) => { const { minDamage, maxDamage } = f(s, getUnit(s, 'legion')!, getUnit(s, 'gauls')!, { x: 9, y: 5 }); return (minDamage + maxDamage) / 2; };
    expect(mean(soft) / mean(hard, forecast)).toBeCloseTo(LOOKS_SOFT, 1);
    expect(mean(hard)).toBe(mean(hard, forecast));
    const worth = (s: GameState, fooled: boolean) => attackWorth(outlook(s, getUnit(s, 'legion')!, fooled), getUnit(s, 'gauls')!, { x: 9, y: 5 }).worth;
    expect(worth(soft, true)).toBeGreaterThan(worth(soft, false));
    expect([soft, hard].map((s) => tempted(s, getUnit(s, 'legion')!, getUnit(s, 'gauls')!, { x: 9, y: 5 }))).toEqual([TEMPTING, 0]);
    // a unit on guard is its player's, and no general of the computer's is deceived for it
    const two = game([gauls, unit('levy', 'persia', 'levy', 9, 6, { hp: 60 }), legion]);
    const [guard, by] = [getUnit(two, 'legion')!, (fooled: boolean) => ['gauls', 'levy'].sort((p, q) => worthOf(q, fooled) - worthOf(p, fooled))[0]];
    const worthOf = (id: string, fooled: boolean) => attackWorth(outlook(two, guard, fooled), getUnit(two, id)!, { x: 9, y: 5 }).worth;
    guard.guard = true;
    expect([by(true), by(false), guardTarget(two, guard)?.id]).toEqual(['gauls', 'levy', 'levy']);
    // and the blow itself does what it does
    expect(strike(soft).attack!.damage).toBeLessThan(mean(hard, forecast));
  });

  it('goes on doing it all turn long, and is over at its side\'s next turn', () => {
    const s = game([gauls, legion, unit('second', 'macedon', 'legion', 10, 4)]);
    strike(s);
    expect(at(s, 'gauls')).toEqual([11, 5]);
    performAction(s, { unitId: 'second', to: { x: 11, y: 4 }, then: 'wait' });
    expect(getUnit(s, 'gauls')!.yields).toBe(true);
    endTurn(s);
    expect(getUnit(s, 'gauls')!.yields).toBeUndefined();
  });

  it('does not help from a distance, at its side, or with nowhere to go', () => {
    const s = game([gauls, legion, unit('north', 'macedon', 'legion', 10, 4), unit('velites', 'macedon', 'javelin', 8, 5)]);
    const g = getUnit(s, 'gauls')!;
    expect(givesTo(s, { x: 9, y: 5 }, g)).toEqual({ x: 11, y: 5 });
    expect(givesTo(s, { x: 8, y: 5 }, g)).toBeNull();
    expect(givesTo(s, { x: 10, y: 4 }, g)).toBeNull(); // though it would turn to face it
    const shut = game([gauls, legion, ...([[11, 5], [10, 4], [10, 6]] as const).map(([x, y], i) => unit(`wall${i}`, 'macedon', 'legion', x, y))]);
    expect(givesTo(shut, { x: 9, y: 5 }, getUnit(shut, 'gauls')!)).toBeNull();
    expect(strike(shut).attack!.gave).toBeUndefined();
    expect(at(shut, 'legion')).toEqual([9, 5]);
  });

  it('is no help at its side, though it turns to face the attack, and still is before the next one on its front', () => {
    const units = [gauls, unit('north', 'macedon', 'legion', 10, 4), unit('later', 'macedon', 'legion', 14, 4)];
    const facing = (s: GameState) => (Object.assign(getUnit(s, 'gauls')!, { facing: 'w' }), s);
    const [soft, hard] = [facing(game(units)), facing(game(units, false))];
    const [a, b] = [soft, hard].map((s) => strike(s, 'north').attack!);
    expect(a.turned).toBe(true);
    expect(a.gave).toBeUndefined();
    expect(a.damage).toBe(b.damage);
    const g = getUnit(soft, 'gauls')!;
    expect(g.facing).toBe('n');
    // in a replay from before, it gave ground
    const old = facing(game(units));
    old.scenario = { ...old.scenario, oldGive: true };
    expect(strike(old, 'north').attack!.gave).toBeDefined();
    // the one in front of it now is met as ever
    Object.assign(g, { hp: 100 });
    delete g.pinned;
    delete g.routed;
    g.yields = true;
    expect(givesTo(soft, { x: g.x, y: g.y - 1 }, g)).not.toBeNull();
    expect(givesTo(soft, { x: g.x - 1, y: g.y }, g)).toBeNull();
  });

  it('is said on its card', () => {
    const s = game([gauls, legion]);
    const g = getUnit(s, 'gauls')!;
    expect(unitRow(s, g).notes.join(' ')).toContain('Gives ground');
    // whoever fights it is not told
    expect(unitRow(s, g, false).notes.join(' ')).not.toContain('Gives ground');
    expect(stampFor(s, g)).toBeNull();
  });

  it('is what the computer does in historical mode with a unit that has the order for it, while an enemy is near, and until the turn it says', () => {
    const order = { kind: 'hold', radius: 0, give: 2 } as const;
    const s = game([{ ...gauls, order }, legion], false);
    s.asOrdered = true;
    endTurn(s);
    expect(nextAIAction(s)).toMatchObject({ unitId: 'gauls', then: 'work', work: 'give', at: { x: 10, y: 5 } });
    s.turn = 3;
    expect(nextAIAction(s)?.work).toBeUndefined();
    const far = game([{ ...gauls, order }, unit('legion', 'macedon', 'legion', 1, 5)], false);
    far.asOrdered = true;
    endTurn(far);
    expect(nextAIAction(far)?.work).toBeUndefined();
  });
});
