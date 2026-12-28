// Gettysburg: four Union brigades of the second day that the battle left out, three of them from the Wheatfield.
import { describe, expect, it } from 'vitest';
import { createGame, endTurn, STANDARD_RULES } from '../src/engine/rules';
import type { GameState } from '../src/engine/types';
import { Player, Recorder, type Replay } from '../src/replay';
import { GETTYSBURG_HISTORY } from '@setting/scenario/gettysburgHistory';
import { findBattle } from '@setting/scenario/index';
import { menOf } from '@setting/scenario/men';
import { start } from './playOut';

const battle = findBattle('gettysburg-1863')!;
const NEW = ['u_cross', 'u_detrobriand', 'u_sweitzer', 'u_candy'];
const all = (sc = battle) => [...sc.units, ...sc.reinforcements.flatMap((r) => r.units)];
const until = (s: GameState, turn: number, side: 'union' | 'confederate') => {
  while (s.turn < turn || s.active !== side) endTurn(s);
};

describe('Gettysburg', () => {
  it('brings the four brigades on with the rest of the army on turn 7, at full strength', () => {
    const s = createGame({ ...battle, advanced: [...STANDARD_RULES] }, 1);
    until(s, 6, 'union');
    expect(s.units.filter((u) => NEW.includes(u.id))).toEqual([]);
    until(s, 7, 'union');
    expect(s.units.filter((u) => NEW.includes(u.id)).map((u) => [u.name, u.hp])).toEqual([
      ['1st Brigade (Cross)', 100],
      ['3rd Brigade (de Trobriand)', 100],
      ['2nd Brigade (Sweitzer)', 100],
      ['1st Brigade (Candy)', 100],
    ]);
  });

  it('knows how many men each had, and where each really went', () => {
    expect(NEW.map((id) => menOf(battle.id, { id })?.men)).toEqual([850, 1390, 1420, 1800]);
    for (const id of NEW) expect(GETTYSBURG_HISTORY.units[id]?.track[0].turn, id).toBe(7);
  });

  it('has 24 units of Union infantry to 25 Confederate ones, and their commanders lead them', () => {
    const foot = (side: string) => all().filter((u) => u.side === side && u.type === 'infantry').length;
    expect([foot('union'), foot('confederate')]).toEqual([24, 25]);
    const leads = (who: string) => battle.characters.find((c) => c.id === who)!.units;
    expect(leads('hancock')).toContain('u_cross');
    expect(leads('birney')).toContain('u_detrobriand');
    expect(leads('sykes')).toContain('u_sweitzer');
    expect(leads('geary')).toContain('u_candy');
  });

  it('leaves de Trobriand out of the march General Sickles orders: the brigade is already in the Wheatfield', () => {
    expect(Object.keys(battle.errand!.units)).toEqual(['u_graham', 'u_carr', 'u_ward']);
  });
});

describe('a replay of Gettysburg from before level 34', () => {
  const record = new Recorder(start(battle, 'standard', 1), { battle: battle.id, mode: 'watch', annihilation: false, advanced: [], build: 'test' }).finish(null, 1);
  const then = (fires: number) => new Player({ ...record, fires: fires as Replay['fires'] }).begin()!.scenario;

  it('is played without the four brigades', () => {
    const ids = (fires: number) => all(then(fires)).filter((u) => NEW.includes(u.id)).map((u) => u.id);
    expect([ids(33), ids(34)]).toEqual([[], NEW]);
  });
});
