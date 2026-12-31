// An order from above that nobody can countermand (Scenario.errand): the units it names take no other orders, and march off by themselves.
import { describe, expect, it } from 'vitest';
import { performAction } from '../src/engine/actions';
import { nextAIAction } from '../src/engine/ai';
import { TERRAIN } from '../src/engine/data';
import { arrived, errandFor } from '../src/engine/errand';
import { awaitsOrders, endTurn, takesNoOrders, terrainAt } from '../src/engine/rules';
import type { GameState, Scenario } from '../src/engine/types';
import { Player, Recorder } from '../src/replay';
import { BATTLES, findBattle } from '@setting/scenario/index';
import { unitRow } from '../src/ui/unitRow';
import { field, the, u } from './field';
import { start } from './playOut';

const open = (w: number, h = 3) => Array.from({ length: h }, () => '.'.repeat(w));
const order = (more: Partial<NonNullable<Scenario['errand']>> = {}): Partial<Scenario> => ({ errand: { side: 'union', units: { a: { x: 9, y: 1 } }, from: 2, until: 3, why: 'Ordered to the far end by the general', ...more } });
/** The Union moves first: `a` is sent to the far end on turns 2 and 3. The enemy is far off. */
const line = (more: Partial<Scenario> = order()) => field(open(16), [u('a', 'union', 1, 1), u('b', 'union', 1, 0), u('c', 'confederate', 15, 2)], more);
const turns = (s: GameState, n: number) => Array.from({ length: n }, () => endTurn(s));

describe('a unit that the battle sends somewhere', () => {
  it('takes orders as usual before the turn named', () => {
    const s = line();
    expect(the(s, 'a')).toMatchObject({ moved: false, acted: false });
    expect(the(s, 'a').errand).toBeUndefined();
    expect(awaitsOrders(s, the(s, 'a'))).toBe(true);
    expect(performAction(s, { unitId: 'a', to: { x: 2, y: 1 }, then: 'wait' }).ok).toBe(true);
  });

  it('takes no orders on the turns named: not from the player, and not from the computer', () => {
    const s = line();
    the(s, 'a').guard = true;
    turns(s, 2);
    expect(s).toMatchObject({ turn: 2, active: 'union' });
    const a = the(s, 'a');
    expect(a).toMatchObject({ errand: { x: 9, y: 1 }, moved: true, acted: true });
    expect(a.guard).toBeUndefined(); // the order from above replaces its own
    expect(takesNoOrders(s, a)).toBe(true);
    expect(awaitsOrders(s, a)).toBe(false);
    expect(performAction(s, { unitId: 'a', to: { x: 2, y: 1 }, then: 'wait' }).ok).toBe(false);
    expect(unitRow(s, a).notes).not.toContain('Done this turn');
    for (let act = nextAIAction(s); act; act = nextAIAction(s)) {
      expect(act.unitId).not.toBe('a');
      performAction(s, act);
    }
    expect([a.x, a.y]).toEqual([1, 1]);
    expect(the(s, 'b')).toMatchObject({ acted: true }); // the others did as they liked
    expect(the(s, 'b').errand).toBeUndefined();
  });

  it('marches as far as it can toward its place each time its side ends the turn, and is free once the turns are over', () => {
    const s = line(order({ units: { a: { x: 11, y: 1 } } }));
    turns(s, 2);
    const a = the(s, 'a');
    const info = endTurn(s);
    expect(info.marched).toEqual([{ id: 'a', path: [{ x: 2, y: 1 }, { x: 3, y: 1 }, { x: 4, y: 1 }, { x: 5, y: 1 }] }]); // infantry goes 4 tiles of open field
    expect([a.x, a.y]).toEqual([5, 1]);
    expect(a.errand).toBeUndefined(); // it is the enemy's turn
    expect(s.log.at(-1)).toBe('a marches off, as ordered.');
    endTurn(s);
    expect(s).toMatchObject({ turn: 3, active: 'union' });
    expect(a).toMatchObject({ errand: { x: 11, y: 1 }, acted: true });
    expect(endTurn(s).marched![0].path.at(-1)).toEqual({ x: 9, y: 1 });
    endTurn(s);
    expect(s).toMatchObject({ turn: 4, active: 'union' });
    expect(a).toMatchObject({ moved: false, acted: false }); // not there yet, but the order has run out
    expect(a.errand).toBeUndefined();
    expect(endTurn(s).marched).toBeUndefined();
    expect([a.x, a.y]).toEqual([9, 1]);
  });

  it('is free as soon as it is there, and is not marched back if it leaves again', () => {
    const s = line(order({ units: { a: { x: 3, y: 1 } } }));
    turns(s, 2);
    endTurn(s);
    expect([the(s, 'a').x, the(s, 'a').y]).toEqual([3, 1]);
    endTurn(s);
    expect(s).toMatchObject({ turn: 3, active: 'union' });
    expect(the(s, 'a')).toMatchObject({ moved: false, acted: false });
    expect(performAction(s, { unitId: 'a', to: { x: 5, y: 1 }, then: 'wait' }).ok).toBe(true);
    expect(endTurn(s).marched).toBeUndefined();
    expect([the(s, 'a').x, the(s, 'a').y]).toEqual([5, 1]);
  });

  it('has arrived beside its place if somebody else stands there', () => {
    const s = field(open(12), [u('a', 'union', 1, 1), u('b', 'union', 3, 1), u('c', 'confederate', 11, 2)], order({ units: { a: { x: 3, y: 1 } }, from: 1 }));
    expect(arrived(s, the(s, 'a'), { x: 3, y: 1 })).toBe(false);
    expect(the(s, 'a').errand).toEqual({ x: 3, y: 1 }); // from the first turn of the battle
    endTurn(s);
    expect([the(s, 'a').x, the(s, 'a').y]).toEqual([2, 1]);
    expect(arrived(s, the(s, 'a'), { x: 3, y: 1 })).toBe(true);
    endTurn(s);
    expect(the(s, 'a').errand).toBeUndefined();
  });

  it('is nobody on the other side, nobody else, a routed unit, or anybody where history is shown as it went', () => {
    const s = line();
    turns(s, 2);
    expect(errandFor(s, the(s, 'b'))).toBeNull();
    expect(errandFor(s, the(s, 'c'))).toBeNull();
    expect(errandFor(s, { ...the(s, 'a'), routed: true })).toBeNull();
    const shown = line({ ...order(), asItWas: true });
    turns(shown, 2);
    expect(the(shown, 'a').errand).toBeUndefined();
    expect(the(shown, 'a')).toMatchObject({ moved: false, acted: false });
  });
});

describe('Chickamauga', () => {
  const b = findBattle('chickamauga-1863')!;
  const all = [...b.units, ...b.reinforcements.flatMap((r) => r.units)];

  it("sends General Wood's two brigades out of the line on turns 10 and 11, to places that infantry can stand on", () => {
    expect(b.errand).toMatchObject({ side: 'union', from: 10, until: 11 });
    expect(Object.keys(b.errand!.units)).toEqual(b.characters.find((c) => c.id === 'woodt')!.units);
    const s = start(b, 'standard', 1);
    for (const [id, to] of Object.entries(b.errand!.units)) {
      expect(all.find((x) => x.id === id)).toMatchObject({ side: 'union', type: 'infantry' });
      expect(Number.isFinite(TERRAIN[terrainAt(s, to.x, to.y)].cost.infantry)).toBe(true);
      expect(Math.max(...b.reinforcements.filter((r) => r.units.some((x) => x.id === id)).map((r) => r.turn))).toBeLessThan(b.errand!.from);
    }
    const { lines } = b.events.find((e) => e.id === 'the_march')!;
    expect(Array.isArray(lines) && lines[0].text).toContain('turns 10 and 11');
  });

  it('holds them to it when the computer leads the Union, and says so only if they are still there to go', () => {
    // the first game that lasts until then: many are over before
    let s = start(b, 'standard', 1);
    let told = false;
    for (let seed = 1; seed <= 20; seed++) {
      s = start(b, 'standard', seed);
      while (!s.result && !(s.turn === 10 && s.active === 'union')) {
        for (let a = nextAIAction(s); a && !s.result; a = s.result ? null : nextAIAction(s)) performAction(s, a);
        if (!s.result) told = endTurn(s).events.some((e) => e.id === 'the_march');
      }
      if (!s.result) break;
    }
    expect(s).toMatchObject({ turn: 10, active: 'union' });
    const sent = s.units.filter((x) => x.errand);
    expect(sent.map((x) => x.id).sort()).toEqual(['u_buell', 'u_harker'].filter((id) => s.units.some((x) => x.id === id && !x.routed && !arrived(s, x, b.errand!.units[id]))));
    expect(told).toBe(sent.length > 0);
    const before = sent.map((x) => [x.x, x.y]);
    for (let a = nextAIAction(s); a && !s.result; a = s.result ? null : nextAIAction(s)) {
      expect(sent.map((x) => x.id)).not.toContain(a.unitId);
      performAction(s, a);
    }
    expect(sent.map((x) => [x.x, x.y])).toEqual(before);
    const went = s.result ? [] : endTurn(s).marched ?? [];
    for (const m of went) expect(Object.keys(b.errand!.units)).toContain(m.id);
  });

  it('is replayed without the order if it was fought before there was one', () => {
    const record = new Recorder(start(b, 'standard', 1), { battle: b.id, mode: 'watch', annihilation: false, advanced: [], build: 'test' }).finish(null, 1);
    expect(record.fires).toBe(67);
    expect(new Player(record).begin()!.scenario.errand).toEqual(b.errand);
    expect(new Player({ ...record, fires: 24 }).begin()!.scenario.errand).toBeUndefined();
  });

  it('is one of the battles with such an order', () => {
    // any war may have more of them
    expect(BATTLES.filter((x) => x.errand).map((x) => x.id)).toEqual(expect.arrayContaining(['chickamauga-1863', 'crater-1864', 'gettysburg-1863']));
  });
});

describe("General Sickles's move at Gettysburg", () => {
  const g = findBattle('gettysburg-1863')!;
  const ids = ['u_graham', 'u_carr', 'u_ward'];
  /** The battle at the start of the Union's turn 7, nobody having done anything. */
  const turn7 = (sc: Scenario = g) => {
    const s = start(sc, 'standard', 1);
    while (!(s.turn === 7 && s.active === 'union')) endTurn(s);
    return s;
  };

  it('holds his three brigades from the turn they come on, and says so then', () => {
    const s = start(g, 'standard', 1);
    let told: string[] = [];
    while (!(s.turn === 7 && s.active === 'union')) told = endTurn(s).events.map((e) => e.id);
    expect(told).toEqual(expect.arrayContaining(['sickles', 'sickles_moves']));
    expect(told.indexOf('sickles')).toBeLessThan(told.indexOf('sickles_moves'));
    expect(s.units.filter((x) => x.errand).map((x) => x.id).sort()).toEqual([...ids].sort());
    for (const id of ids) expect([the(s, id).acted, takesNoOrders(s, the(s, id))]).toEqual([true, true]);
    // the others who came on with them take orders as usual
    expect(the(s, 'u_vincent').acted).toBe(false);
  });

  it('marches them forward when the Union turn ends: to the Peach Orchard, the road north of it and the Den, as it was', () => {
    const s = turn7();
    const went = endTurn(s).marched!.map((m) => m.id).sort();
    expect(went).toEqual([...ids].sort());
    expect(ids.map((id) => [the(s, id).x, the(s, id).y])).toEqual([[8, 10], [9, 9], [10, 12]]);
    // where the History of the battle has them on that turn
    for (const id of ids) expect(g.history!.units[id].track.find((t) => t.turn === 7)).toMatchObject({ x: the(s, id).x, y: the(s, id).y });
    expect(s.log.some((l) => l.endsWith('moves forward of the line, as General Sickles wants.'))).toBe(true);
  });

  it('gives them back once they are there', () => {
    const s = turn7();
    turns(s, 2);
    expect(s).toMatchObject({ turn: 8, active: 'union' });
    for (const id of ids) expect([the(s, id).errand, the(s, id).acted, takesNoOrders(s, the(s, id))]).toEqual([undefined, false, false]);
  });

  it('is told in the briefing beforehand, by the names the units have', () => {
    const all = [...g.units, ...g.reinforcements.flatMap((r) => r.units)];
    const names = ids.map((id) => all.find((x) => x.id === id)!.name);
    expect(g.briefing.union.join(' ')).toContain(`${names[0]}, ${names[1]} and ${names[2]} take no other orders on turns 7 and 8`);
  });

  it('is not made in historical mode, nor in a replay from before it', () => {
    const s = turn7({ ...g, asItWas: true });
    expect(s.units.some((x) => x.errand)).toBe(false);
    const record = new Recorder(start(g, 'standard', 1), { battle: g.id, mode: 'watch', annihilation: false, advanced: [], build: 'test' }).finish(null, 1);
    expect(new Player(record).begin()!.scenario.errand).toEqual(g.errand);
    expect(new Player({ ...record, fires: 31 }).begin()!.scenario.errand).toBeUndefined();
  });
});

describe('an order that waits for the mine', () => {
  const crater = findBattle('crater-1864')!;
  const blow = (s: GameState) => performAction(s, { unitId: 'u_48th', to: { x: 14, y: 7 }, then: 'work', work: 'mine', at: { x: 14, y: 7 } });
  const ledlie = (s: GameState) => ['u_marshall', 'u_bartlett'].map((id) => the(s, id));
  const where = (s: GameState) => ledlie(s).map((x) => terrainAt(s, x.x, x.y));

  it('sends nobody before the mine has gone off, however long that takes', () => {
    const s = start(crater, 'standard', 1);
    turns(s, 4);
    expect(s).toMatchObject({ turn: 3, active: 'union' });
    expect(ledlie(s).map((x) => [x.errand, takesNoOrders(s, x)])).toEqual([[undefined, false], [undefined, false]]);
  });

  it("goes out the moment it does: Ledlie's two brigades do nothing more that turn, and march toward the crater when it ends", () => {
    const s = start(crater, 'standard', 1);
    const said = blow(s).events.map((e) => e.id);
    expect(said).toEqual(['mine', 'into_the_crater']);
    expect(ledlie(s).map((x) => [x.errand, x.acted, takesNoOrders(s, x)])).toEqual([[{ x: 10, y: 7 }, true, true], [{ x: 10, y: 8 }, true, true]]);
    // nobody else is held
    expect(s.units.filter((x) => x.errand).length).toBe(2);
    const from = ledlie(s).map((x) => x.x);
    const went = endTurn(s).marched!.map((m) => m.id).sort();
    expect(went).toEqual(['u_bartlett', 'u_marshall']);
    expect(ledlie(s).every((x, i) => x.x < from[i])).toBe(true);
    expect(s.log.some((l) => l.endsWith('goes down toward the crater, with no orders to go around it.'))).toBe(true);
  });

  it('holds them until they are down in it, and gives them back then', () => {
    const s = start(crater, 'standard', 1);
    blow(s);
    turns(s, 2);
    // the turn after the mine: still under it, and into the crater as that turn ends
    expect(ledlie(s).map((x) => takesNoOrders(s, x))).toEqual([true, true]);
    turns(s, 2);
    expect(s).toMatchObject({ turn: 3, active: 'union' });
    expect(where(s)).toEqual(['crater', 'crater']);
    expect(ledlie(s).map((x) => [x.errand, x.acted, takesNoOrders(s, x)])).toEqual([[undefined, false, false], [undefined, false, false]]);
  });

  it('lets them go after the second turn that follows the mine, wherever they are', () => {
    const s = start(crater, 'standard', 1);
    Object.assign(the(s, 'u_marshall'), { x: 21, y: 0 });
    Object.assign(the(s, 'u_bartlett'), { x: 21, y: 14 });
    blow(s);
    turns(s, 4);
    expect(s).toMatchObject({ turn: 3, active: 'union' });
    expect(ledlie(s).map((x) => takesNoOrders(s, x))).toEqual([true, true]);
    turns(s, 2);
    expect(ledlie(s).map((x) => [x.errand, takesNoOrders(s, x)])).toEqual([[undefined, false], [undefined, false]]);
  });

  it('is not given in historical mode, nor in a replay from before it', () => {
    const s = start({ ...crater, asItWas: true }, 'standard', 1);
    blow(s);
    expect(s.units.some((x) => x.errand)).toBe(false);
    const record = new Recorder(start(crater, 'standard', 1), { battle: crater.id, mode: 'watch', annihilation: false, advanced: [], build: 'test' }).finish(null, 1);
    expect(new Player(record).begin()!.scenario.errand).toEqual(crater.errand);
    expect(new Player({ ...record, fires: 30 }).begin()!.scenario.errand).toBeUndefined();
  });

  it('is told in the briefing beforehand, by the names the units have', () => {
    const s = start(crater, 'standard', 1);
    blow(s);
    expect(crater.briefing.union.join(' ')).toContain("Ledlie's 2nd Brigade (Marshall) and Ledlie's 1st Brigade (Bartlett) take no other orders on that turn and the next two");
    for (const x of ledlie(s)) expect(crater.units.find((v) => v.id === x.id)!.name).toBe(x.name);
  });
});
