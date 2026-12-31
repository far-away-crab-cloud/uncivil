// Antietam: the Confederate brigades are small, as they were after the march into Maryland.

import { describe, expect, it } from 'vitest';
import { createGame, STANDARD_RULES } from '../src/engine/rules';
import type { Scenario, UnitSpec } from '../src/engine/types';
import { battleBefore } from '../src/replay';
import { findBattle } from '@setting/scenario/index';
import { unitRow } from '../src/ui/unitRow';

const battle = () => findBattle('antietam-1862')!;
const everyone = (sc: Scenario): UnitSpec[] => [...sc.units, ...sc.reinforcements.flatMap((r) => r.units)];
const brigades = (sc: Scenario) => everyone(sc).filter((u) => u.side === 'confederate' && u.type === 'infantry');
const health = (us: UnitSpec[]) => us.reduce((a, u) => a + (u.hp ?? 100), 0);

describe('Antietam', () => {
  it('has Confederate brigades at 8.5 of 10, the smallest at 6.5, and Union brigades at 10', () => {
    const sc = battle();
    expect(brigades(sc).map((u) => u.hp ?? 100).sort((a, b) => a - b)).toEqual([...Array(4).fill(65), ...Array(17).fill(85)]);
    expect(everyone(sc).filter((u) => u.side === 'union' && u.type === 'infantry').every((u) => u.hp === undefined)).toBe(true);
    // the Union's infantry is the larger by about a quarter (in the real battle it was larger still)
    const union = health(everyone(sc).filter((u) => u.side === 'union' && u.type === 'infantry'));
    expect(union / health(brigades(sc))).toBeGreaterThan(1.15);
    // and the brigade that a won Chantilly brings is as small as the smallest
    expect(sc.edge!.confederate.unit.hp).toBe(65);
  });

  it('says why on each card', () => {
    const s = createGame({ ...battle(), advanced: [...STANDARD_RULES] }, 1);
    const note = (id: string) => unitRow(s, s.units.find((u) => u.id === id)!).notes[0];
    expect(note('c_douglass')).toBe('Starts at 85 health: many men fell out on the march into Maryland');
    expect(note('c_grigsby')).toBe('Starts at 65 health: shrunk to a few hundred men');
    expect(unitRow(s, s.units.find((u) => u.id === 'u_gibbon')!).notes.join()).not.toContain('Starts at');
    expect(battle().briefing.confederate[0]).toContain('Your brigades are small: many of your men fell out on the march into Maryland.');
  });

  it('has them at 10 of 10 and the smallest at 7.5 in a replay or a saved battle from before 0.24.17', () => {
    const then = battleBefore(battle(), 41);
    expect(brigades(then).map((u) => u.hp ?? 100).sort((a, b) => a - b)).toEqual([...Array(4).fill(75), ...Array(17).fill(100)]);
    expect(then.under).toBeUndefined();
    expect(then.edge!.confederate.unit.hp).toBe(75);
    expect(health(brigades(battleBefore(battle(), 42)))).toBe(health(brigades(battle())));
  });
});
