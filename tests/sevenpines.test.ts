// Seven Pines: three Confederate brigades that were on the field, and that the battle left out.
import { describe, expect, it } from 'vitest';
import { createGame, endTurn, STANDARD_RULES } from '../src/engine/rules';
import type { GameState } from '../src/engine/types';
import { Player, Recorder, type Replay } from '../src/replay';
import { COMMANDS, everyUnit } from '../src/scenario/command';
import { findBattle } from '../src/scenario/index';
import { menOf } from '../src/scenario/men';
import { SEVEN_PINES_HISTORY } from '../src/scenario/sevenpinesHistory';
import { start } from './playOut';

const battle = findBattle('seven-pines-1862')!;
const NEW = ['c_hood', 'c_pryor', 'c_colston'];
const all = (sc = battle) => [...sc.units, ...sc.reinforcements.flatMap((r) => r.units)];
const until = (s: GameState, turn: number, side: 'union' | 'confederate') => {
  while (s.turn < turn || s.active !== side) endTurn(s);
};
const here = (s: GameState) => s.units.filter((u) => NEW.includes(u.id)).map((u) => [u.name, u.hp]);

describe('Seven Pines', () => {
  it("brings Hood's brigade on with Whiting on turn 4, and Pryor's and Colston's with Wilcox on turn 7, at full strength", () => {
    const s = createGame({ ...battle, advanced: [...STANDARD_RULES] }, 1);
    until(s, 3, 'confederate');
    expect(here(s)).toEqual([]);
    until(s, 4, 'confederate');
    expect(here(s)).toEqual([['Texas Brigade (Hood)', 100]]);
    until(s, 7, 'confederate');
    expect(here(s).map((u) => u[0])).toEqual(['Texas Brigade (Hood)', "Pryor's Brigade", "Colston's Brigade"]);
    expect(s.units.filter((u) => ['c_pryor', 'c_colston'].includes(u.id)).map((u) => u.hp)).toEqual([100, 100]);
  });

  it('knows how many men each had, and where each really went', () => {
    expect(NEW.map((id) => menOf(battle.id, { id })?.men)).toEqual([2396, 2601, 1799]);
    expect(NEW.map((id) => SEVEN_PINES_HISTORY.units[id]?.track[0].turn)).toEqual([4, 7, 7]);
    expect(SEVEN_PINES_HISTORY.units.c_colston.uncertain).toBe(true);
  });

  it('has 17 brigades of infantry on each side, and their commanders lead them', () => {
    const foot = (side: string) => all().filter((u) => u.side === side && u.type === 'infantry').length;
    expect([foot('confederate'), foot('union')]).toEqual([17, 17]);
    const leads = (who: string) => battle.characters.find((c) => c.id === who)!.units;
    expect(leads('whiting')).toContain('c_hood');
    expect(leads('longstreet')).toEqual(expect.arrayContaining(['c_pryor', 'c_colston']));
    expect(COMMANDS[battle.id].flatMap(everyUnit)).toEqual(expect.arrayContaining(NEW));
  });
});

describe('a replay of Seven Pines from before level 36', () => {
  const record = new Recorder(start(battle, 'standard', 1), { battle: battle.id, mode: 'watch', annihilation: false, advanced: [], build: 'test' }).finish(null, 1);
  const then = (fires: number) => new Player({ ...record, fires: fires as Replay['fires'] }).begin()!.scenario;

  it('is played without the three brigades', () => {
    const ids = (fires: number) => all(then(fires)).filter((u) => NEW.includes(u.id)).map((u) => u.id);
    expect([ids(35), ids(36)]).toEqual([[], NEW]);
  });
});
