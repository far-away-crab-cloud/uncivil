// Seven Pines: three Confederate brigades that were on the field, and that the battle left out; and what the Confederates have to take.
import { describe, expect, it } from 'vitest';
import { capture, createGame, endTurn, holdsAll, shielded, STANDARD_RULES } from '../src/engine/rules';
import type { GameState } from '../src/engine/types';
import { battleAsSaved, Player, Recorder, type Replay } from '../src/replay';
import { COMMANDS, everyUnit } from '@setting/scenario/command';
import { findBattle } from '@setting/scenario/index';
import { menOf } from '@setting/scenario/men';
import { SEVEN_PINES_HISTORY } from '@setting/scenario/sevenpinesHistory';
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

describe('the goal at Seven Pines', () => {
  const game = () => createGame({ ...battle, advanced: [...STANDARD_RULES] }, 1);
  const put = (s: GameState, id: string, place: string) => {
    const o = s.objectives.find((q) => q.id === place)!;
    s.units = s.units.filter((u) => u.x !== o.x || u.y !== o.y);
    const u = s.units.find((v) => v.id === id)!;
    Object.assign(u, { x: o.x, y: o.y, hp: 100 });
    return u;
  };

  it('is the crossroads at Seven Pines and Fair Oaks Station, both for the Confederates to take, and no longer the station behind them', () => {
    expect(battle.objectives.map((o) => [o.name, o.x, o.y, o.owner, o.capturedBy])).toEqual([
      ['Seven Pines', 13, 10, 'union', 'confederate'],
      ['Fair Oaks Station', 11, 5, 'union', 'confederate'],
    ]);
    expect(battle.needsAll).toEqual(['confederate']);
    expect(battle.labels.map((l) => l.text)).toContain("Savage's Station");
  });

  it('sends no Confederate ahead past the fighting, and keeps a Union brigade back for each place', () => {
    const orders = [...all(), battle.edge!.confederate.unit].filter((u) => u.side === 'confederate' && u.order?.kind === 'attack').map((u) => u.order);
    expect(orders.length).toBeGreaterThan(15);
    expect(orders.filter((o) => o?.kind === 'attack' && o.press)).toEqual([]);
    const keptFor = (id: string) => { const o = all().find((u) => u.id === id)!.order; return o?.kind === 'defend' ? o.reserveFor : null; };
    expect([keptFor('u_meagher'), keptFor('u_birney')]).toEqual(['fairoaks', 'crossroads']);
  });

  it('lets the Union army break once one of the two is under 20/20, and not before', () => {
    const s = game();
    expect(shielded(s, 'union')).toBe(true);
    capture(s, put(s, 'c_garland', 'crossroads'));
    expect(s.objectives.map((o) => o.capturePoints)).toEqual([10, 20]);
    expect(shielded(s, 'union')).toBe(false);
  });

  it('is not won with one of the two: the Confederates have to hold both', () => {
    const s = game();
    capture(s, put(s, 'c_garland', 'crossroads'), true);
    expect([s.objectives[0].owner, holdsAll(s)]).toEqual(['confederate', null]);
    capture(s, put(s, 'c_rodes', 'fairoaks'), true);
    expect(holdsAll(s)).toBe('confederate');
  });
});

describe('a replay of Seven Pines from before level 36', () => {
  const record = new Recorder(start(battle, 'standard', 1), { battle: battle.id, mode: 'watch', annihilation: false, advanced: [], build: 'test' }).finish(null, 1);
  const then = (fires: number) => new Player({ ...record, fires: fires as Replay['fires'] }).begin()!.scenario;

  it('is played without the three brigades', () => {
    const ids = (fires: number) => all(then(fires)).filter((u) => NEW.includes(u.id)).map((u) => u.id);
    expect([ids(35), ids(36), ids(37)]).toEqual([[], NEW, NEW]);
  });
});

describe('a replay of Seven Pines from before level 37', () => {
  const record = new Recorder(start(battle, 'standard', 1), { battle: battle.id, mode: 'watch', annihilation: false, advanced: [], build: 'test' }).finish(null, 1);
  const then = (fires: number) => new Player({ ...record, fires: fires as Replay['fires'] }).begin()!.scenario;

  it("has Savage's Station as the one objective, the Confederates pressing on for it and two Union brigades kept back for it", () => {
    for (const level of [35, 36]) {
      const sc = then(level);
      expect(sc.objectives.map((o) => [o.id, o.x, o.y])).toEqual([['savage', 20, 6]]);
      expect(sc.needsAll).toBeUndefined();
      const garland = sc.units.find((u) => u.id === 'c_garland')!.order;
      expect(garland).toMatchObject({ kind: 'attack', press: 4, halt: { from: 8, until: 9 } });
      const kept = all(sc).filter((u) => ['u_meagher', 'u_birney'].includes(u.id)).map((u) => (u.order?.kind === 'defend' ? u.order.reserveFor : null));
      expect(kept).toEqual(['savage', 'savage']);
      expect(sc.nightfall).toContain("Savage's Station");
    }
    expect(then(37).objectives.map((o) => o.id)).toEqual(['crossroads', 'fairoaks']);
  });

  it('and so has a battle that was saved then and goes on now: by its replay so far, or by its objectives if it has none', () => {
    const saved = (ids: string[], fires?: number) => ({ state: { objectives: ids.map((id) => ({ id })) }, replay: fires ? { ...record, fires: fires as Replay['fires'] } : undefined });
    const goal = (ids: string[], fires?: number) => battleAsSaved(battle, saved(ids, fires)).objectives.map((o) => o.id);
    expect([goal(['savage'], 36), goal(['savage']), goal(['crossroads', 'fairoaks'], 37), goal(['crossroads', 'fairoaks'])]).toEqual([['savage'], ['savage'], ['crossroads', 'fairoaks'], ['crossroads', 'fairoaks']]);
    const hood = (fires: number) => all(battleAsSaved(battle, saved(['savage'], fires))).some((u) => u.id === 'c_hood');
    expect([hood(35), hood(36)]).toEqual([false, true]);
  });
});
