// An order from above that nobody can countermand (Scenario.errand): the units it names take no other orders, and march off by themselves.
import { describe, expect, it } from 'vitest';
import { performAction } from '../src/engine/actions';
import { nextAIAction } from '../src/engine/ai';
import { TERRAIN } from '../src/engine/data';
import { arrived, errandFor } from '../src/engine/errand';
import { awaitsOrders, endTurn, takesNoOrders, terrainAt } from '../src/engine/rules';
import type { GameState, Scenario } from '../src/engine/types';
import { Player, Recorder } from '../src/replay';
import { BATTLES, findBattle } from '../src/scenario/index';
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
    const s = line();
    turns(s, 2);
    const a = the(s, 'a');
    const info = endTurn(s);
    expect(info.marched).toEqual([{ id: 'a', path: [{ x: 2, y: 1 }, { x: 3, y: 1 }, { x: 4, y: 1 }] }]); // infantry goes 3 tiles of open field
    expect([a.x, a.y]).toEqual([4, 1]);
    expect(a.errand).toBeUndefined(); // it is the enemy's turn
    expect(s.log.at(-1)).toBe('a marches off, as ordered.');
    endTurn(s);
    expect(s).toMatchObject({ turn: 3, active: 'union' });
    expect(a).toMatchObject({ errand: { x: 9, y: 1 }, acted: true });
    expect(endTurn(s).marched![0].path.at(-1)).toEqual({ x: 7, y: 1 });
    endTurn(s);
    expect(s).toMatchObject({ turn: 4, active: 'union' });
    expect(a).toMatchObject({ moved: false, acted: false }); // not there yet, but the order has run out
    expect(a.errand).toBeUndefined();
    expect(endTurn(s).marched).toBeUndefined();
    expect([a.x, a.y]).toEqual([7, 1]);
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
    const s = start(b, 'standard', 1861);
    let told = false;
    while (!s.result && !(s.turn === 10 && s.active === 'union')) {
      for (let a = nextAIAction(s); a && !s.result; a = s.result ? null : nextAIAction(s)) performAction(s, a);
      if (!s.result) told = endTurn(s).events.some((e) => e.id === 'the_march');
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
    expect(record.fires).toBe(29);
    expect(new Player(record).begin()!.scenario.errand).toEqual(b.errand);
    expect(new Player({ ...record, fires: 24 }).begin()!.scenario.errand).toBeUndefined();
  });

  it('is the only battle with such an order', () => {
    expect(BATTLES.filter((x) => x.errand).map((x) => x.id)).toEqual(['chickamauga-1863']);
  });
});
