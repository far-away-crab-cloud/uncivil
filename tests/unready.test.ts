// Units that are not ready for an attack do not fire back on the enemy's turns a battle names (Scenario.unready).
import { describe, expect, it } from 'vitest';
import { attack, canCounter, endTurn, forecast, isUnready, takesNoOrders } from '../src/engine/rules';
import { BATTLES } from '@setting/scenario/index';
import { unitRow } from '../src/ui/unitRow';
import { field, the, u } from './field';

const open = (w: number, h = 3) => Array.from({ length: h }, () => '.'.repeat(w));
/** The Union moves first. Its unit `a` is not ready on the Confederates' turn 2. */
const camp = () =>
  field(open(5), [u('a', 'union', 1, 1), u('ready', 'union', 3, 0), u('b', 'confederate', 2, 1), u('c', 'confederate', 3, 1)], { unready: { units: ['a'], from: 2, until: 2, why: 'Not ready for an attack' } });

describe('a unit that is not ready for an attack', () => {
  it('fires back as usual before the turn named', () => {
    const s = camp();
    endTurn(s);
    expect(s).toMatchObject({ turn: 1, active: 'confederate' });
    expect(isUnready(s, the(s, 'a'))).toBe(false);
    expect(forecast(s, the(s, 'b'), the(s, 'a'), the(s, 'b')).canCounter).toBe(true);
  });

  it('does not fire back on the enemy\'s turn named, and the forecast says so', () => {
    const s = camp();
    endTurn(s);
    endTurn(s);
    endTurn(s);
    expect(s).toMatchObject({ turn: 2, active: 'confederate' });
    expect(isUnready(s, the(s, 'a'))).toBe(true);
    expect(forecast(s, the(s, 'b'), the(s, 'a'), the(s, 'b')).canCounter).toBe(false);
    const before = the(s, 'b').hp;
    attack(s, the(s, 'b'), the(s, 'a'));
    expect(the(s, 'b').hp).toBe(before);
    expect(the(s, 'a').hp).toBeLessThan(100);
    // a unit that is not named does
    expect(canCounter(s, the(s, 'c'), the(s, 'c'), the(s, 'ready'))).toBe(true);
  });

  it('sits out its own turns until the attack has come', () => {
    const s = camp();
    expect(the(s, 'a')).toMatchObject({ moved: true, acted: true });
    expect(the(s, 'ready').moved).toBeFalsy();
    // its card does not say that it has been given an order
    expect(unitRow(s, the(s, 'a')).notes.join(' ')).not.toContain('Done this turn');
    endTurn(s);
    endTurn(s);
    expect(s).toMatchObject({ turn: 2, active: 'union' });
    expect(takesNoOrders(s, the(s, 'a'))).toBe(true);
    expect(the(s, 'a')).toMatchObject({ moved: true, acted: true });
    endTurn(s);
    endTurn(s);
    expect(s).toMatchObject({ turn: 3, active: 'union' });
    expect(the(s, 'a')).toMatchObject({ moved: false, acted: false });
    expect(forecast(s, the(s, 'a'), the(s, 'b'), the(s, 'a')).canCounter).toBe(true);
  });

  it('is ready again after the last turn named', () => {
    const s = camp();
    for (let i = 0; i < 5; i++) endTurn(s);
    expect(s).toMatchObject({ turn: 3, active: 'confederate' });
    expect(canCounter(s, the(s, 'b'), the(s, 'b'), the(s, 'a'))).toBe(true);
  });
});

describe('Chancellorsville', () => {
  const b = BATTLES.find((x) => x.id === 'chancellorsville-1863')!;

  it('catches four brigades of the Eleventh Corps on the turn Jackson comes in, and the next', () => {
    const first = Math.min(...b.reinforcements.filter((r) => r.side === 'confederate').map((r) => r.turn));
    expect(b.unready).toMatchObject({ from: first, until: first + 1 });
    for (const id of b.unready!.units) expect(b.units.find((x) => x.id === id)).toMatchObject({ side: 'union', type: 'infantry' });
  });

  it('starts the Eleventh Corps at full health, and tells both sides who is caught', () => {
    for (const id of ['u_vongilsa', 'u_mclean', 'u_schimmel', 'u_krzy', 'u_buschbeck']) expect(b.units.find((x) => x.id === id)!.hp ?? 100).toBe(100);
    for (const side of ['union', 'confederate'] as const) expect(b.briefing[side].join(' ')).toMatch(/von Gilsa, McLean, Schimmelfennig and Krzyzanowski (take no orders before|stay where they are until) turn 6, and cannot fire back when/);
  });
});
