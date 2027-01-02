// The strategies a commander can pick from (src/engine/strategies.ts), on open fields made for them.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { performAction } from '../src/engine/actions';
import { DARES, DARES_TOGETHER, nextAIAction } from '../src/engine/ai';
import { believed, LOOKS_SOFT, tempted, TEMPTING } from '../src/engine/belief';
import { BREAKOUT } from '../src/engine/breakOut';
import { brokenIn, closeGap, GAP } from '../src/engine/closeGap';
import { AROUND, LURE, mannerOf, spotOf } from '../src/engine/commander';
import { GOOD_TIMING, mannerFor, USUAL } from '../src/engine/manner';
import { GIVE_CUT, TERRAIN, UNIT_STATS } from '../src/engine/data';
import { FOOT, kindsThat } from '../src/engine/kinds';
import { endTurn, forecast, manhattan } from '../src/engine/rules';
import { otherSide, SIDE, SIDES } from '../src/engine/sides';
import { ANCHOR, APART, ASSAULT, BATTERY, BEING, CENTER, CHARGE, CONVERGE, COUNTER, CREST, CROSS, DELAY, DRAW, ECHELON, ENVELOP, FEINT, FLANK, HEIGHTS, HOLLOW, HOOK, LONGER, MIDDLE, MOBILE, narrows, NARROWS, OBLIQUE, RECON, RESERVE, RING, RIVER, SHIFTS, SPOIL, STAY_BEHIND, STOP, STRATEGIES, TRIES, TURNING, type Look, INSIDE, GUARD, ARMY, HELP_COMES, GROUND, BEASTS, ANVIL, EXPLOIT, LIGHTLY, PASSING, BEHIND, PAST, EDGE, SCATTER, DIVERT, REFUSE, FREE, WINGS, isPinned } from '../src/engine/strategies';
import type { Design, GameState, Scenario, Side, UnitSpec } from '../src/engine/types';
import { orderLine, orderWord } from '../src/ui/orderWords';
import { MANNERS } from '@setting/scenario/manners';
import { ROSTER_ORDER } from '@setting/units';
import { field, parts, the, u } from './field';
import { afterLosses, still } from './losses';

const [US, THEM] = SIDES;
// (of the war that the test runs with)
const RIDER = kindsThat('rides').find((k) => ROSTER_ORDER.includes(k))!;
const man = (id: string, side: Side, x: number, y: number) => u(id, side, x, y, FOOT);
const row = Array.from({ length: 13 }, () => '.'.repeat(24));
const hill = { id: 'hill', name: 'hill', x: 20, y: 6, owner: THEM, capturedBy: US };
const guard = (id: string, x: number, y: number): UnitSpec => ({ ...man(id, THEM, x, y), order: { kind: 'hold', radius: 0 } });
const foot = (x: number) => [0, 1, 2, 3, 4].map((i) => man(`f${i}`, US, x, 4 + i));
const riders = (x: number, y: number, n = 3) => [0, 1, 2].slice(0, n).map((i) => u(`r${i}`, US, x - i, y, RIDER));
/** His line across the way to the hill, and one unit on the hill. */
const line = (x: number) => [...[0, 1, 2, 3, 4].map((i) => guard(`g${i}`, x, 4 + i)), guard('last', 20, 6)];
const battle = (units: UnitSpec[], more: Partial<Scenario> = {}) => field(row, units, { objectives: [hill], turnLimit: 20, firstSide: US, routThreshold: { [US]: 0, [THEM]: 0 } as Record<Side, number>, ...more });
const design = (s: GameState) => {
  nextAIAction(s);
  return parts(s.designs![s.active]!);
};
const turn = (s: GameState) => {
  for (let a = nextAIAction(s); a; a = nextAIAction(s)) performAction(s, a);
};
const flankers = (s: GameState) => Object.entries(design(s).tasks).filter(([, t]) => t.as === 'flank').map(([id]) => id).sort();

/** What each strategy was asked, when it fitted, by the tests below: the last one of them puts it through losses. */
const fitted = new Map<string, Look[]>();
const real = STRATEGIES.map((s) => ({ ...s }));
for (const [i, s] of STRATEGIES.entries())
  s.fits = (look) => {
    const fit = real[i].fits(look);
    const those = fitted.get(s.id) ?? [];
    if (fit && those.length < 12) fitted.set(s.id, [...those, still(look)]);
    return fit;
  };

describe('Pin and flank', () => {
  it('is picked with enough foot and riders, who wait until the line is pinned', () => {
    const s = battle([...foot(3), ...riders(3, 11), ...line(14)]);
    expect(design(s).strategy).toMatchObject({ id: 'flank', go: false, since: 1 });
    expect(flankers(s)).toEqual(['r0', 'r1', 'r2']);
  });

  it('is not picked without enough of both, or with nobody on the place', () => {
    expect(design(battle([...foot(3), ...riders(3, 11, 2), ...line(14)])).strategy?.id).not.toBe('flank');
    expect(design(battle([...foot(3).slice(0, 3), ...riders(3, 11), ...line(14)])).strategy?.id).not.toBe('flank');
    expect(design(battle([...foot(3), ...riders(3, 11), ...line(14).slice(0, 5)])).strategy?.id).not.toBe('flank');
  });

  it('is picked for a place that nobody holds, by riders who can get down and take it', () => {
    const [down] = kindsThat('rides').filter((k) => ROSTER_ORDER.includes(k) && UNIT_STATS[k].afoot);
    const those = [0, 1, 2].map((i) => u(`r${i}`, US, 3 - i, 11, down));
    const s = battle([...foot(3), ...those, ...line(14).slice(0, 5)], { advanced: ['dismount'] });
    expect(design(s).strategy?.id).toBe('flank');
  });

  it('sends all the riders forward once the line is pinned', () => {
    const s = battle([...foot(13), ...riders(12, 11), ...line(14)]);
    expect(design(s).strategy).toMatchObject({ id: 'flank', go: true, since: 1 });
    const off = ['r0', 'r1', 'r2'].map((id) => manhattan(the(s, id), hill));
    turn(s);
    ['r0', 'r1', 'r2'].forEach((id, i) => expect(manhattan(the(s, id), hill), id).toBeLessThan(off[i]));
  });

  it('has the riders fall upon the sides and backs of those who fight our foot, and not ride past them', () => {
    const s = battle([...foot(13), ...riders(12, 11), ...line(14)]);
    const d = design(s);
    const struck = Object.entries(d.tasks).filter(([id]) => id[0] === 'r').map(([, t]) => t);
    expect(struck.map((t) => t.as)).toEqual(['strike', 'strike', 'strike']);
    for (const t of struck) expect(isPinned(s, the(s, t.place)), t.place).toBe(true);
  });

  it('does not keep the riders waiting for ever', () => {
    const s = battle([...foot(3), ...riders(3, 11), ...line(14)]);
    s.designs = { [US]: { turn: 3, plan: 'take', main: 'hill', go: true, since: 1, sent: 0, tasks: {}, strategy: { id: 'flank', go: false, since: 1 } } };
    s.turn = 4;
    expect(design(s).strategy).toMatchObject({ id: 'flank', go: true, since: 1 });
  });

  it('goes on with one rider fewer', () => {
    const s = battle([...foot(3), ...riders(3, 11, 2), ...line(14)]);
    s.designs = { [US]: { turn: 1, plan: 'take', main: 'hill', go: true, since: 1, sent: 0, tasks: {}, strategy: { id: 'flank', go: true, since: 1 } } };
    s.turn = 2;
    expect(design(s).strategy).toMatchObject({ id: 'flank', go: true, since: 1 });
    expect(flankers(s)).toEqual(['r0', 'r1']);
  });

  it('is named in the orders of the commander', () => {
    const s = battle([...foot(3), ...riders(3, 11), ...line(14)]);
    const d = design(s);
    expect(orderLine(s, US, d)).toBe(`${SIDE[US].name} commander: ${d.go ? 'take' : 'assemble for'} hill. Strategy: pin and flank (5 to attack, 3 to flank later)`);
    expect([orderWord(d, d.tasks.r0), orderWord({ ...d, strategy: { id: 'flank', go: true, since: 1 } }, d.tasks.r0)]).toEqual(['Assemble', 'Flank']);
  });
});

describe('Pin and flank, for those with a post', () => {
  const post = (spec: UnitSpec): UnitSpec => ({ ...spec, order: { kind: 'defend', x: spec.x, y: spec.y, radius: 2 } });
  const north = [post(u('n0', US, 3, 0, RIDER)), post(u('n1', US, 2, 0, RIDER)), post(man('n2', US, 1, 0))];

  it('calls them all in, the riders to go around too', () => {
    const { tasks } = design(battle([...foot(3), ...riders(3, 11), ...north, ...line(14)]));
    expect(['n0', 'n1', 'n2'].map((id) => tasks[id]?.as)).toEqual(['flank', 'flank', 'take']);
  });

  it('does not wait for the turn that the battle named', () => {
    const later = north.map((n) => ({ ...n, order: { ...n.order, untilTurn: 6 } as UnitSpec['order'] }));
    const { tasks } = design(battle([...foot(3), ...riders(3, 11), ...later, ...line(14)]));
    expect(tasks.n0?.as).toBe('flank');
  });

  it('leaves them where they are in historical mode', () => {
    const s = battle([...foot(3), ...riders(3, 11), ...north, ...line(14)]);
    s.asOrdered = true;
    const { strategy, tasks } = design(s);
    expect(strategy?.id).toBe('flank');
    expect([tasks.n0, tasks.n1, tasks.n2]).toEqual([undefined, undefined, undefined]);
  });

  const wings = [...foot(13), ...riders(12, 12), post(u('n0', US, 12, 0, RIDER)), post(u('n1', US, 11, 0, RIDER))];
  it('goes around one end with all of them, the one that is nearest to most', () => {
    const s = battle([...wings, ...line(14), ...[0, 1, 2].map((i) => guard(`b${i}`, 22, 5 + i))]);
    expect(design(s).strategy?.shut).toEqual([{ x: 15, y: 0 }, { x: 23, y: 5 }]);
    turn(s);
    // (nobody has gone around the end that is shut to them, wherever else he is by now)
    for (const id of ['r0', 'r1', 'r2', 'n0', 'n1']) expect(the(s, id).x < 15 || the(s, id).y > 5, id).toBe(true);
  });

  it('does so on a line that lies the other way as well', () => {
    const turned = (list: UnitSpec[]) => list.map((v) => ({ ...v, x: v.y, y: v.x }));
    const tall = Array.from({ length: 24 }, () => '.'.repeat(13));
    const s = field(tall, turned([...wings, ...line(14), ...[0, 1, 2].map((i) => guard(`b${i}`, 22, 5 + i))]), { objectives: [{ ...hill, x: 6, y: 20 }], turnLimit: 20, firstSide: US, routThreshold: { [US]: 0, [THEM]: 0 } as Record<Side, number> });
    expect(design(s).strategy?.shut).toEqual([{ x: 0, y: 15 }, { x: 5, y: 23 }]);
  });

  it('goes around the only end that is open, whichever is nearer', () => {
    const blocked = row.map((r, y) => (y > 8 ? `${r.slice(0, 13)}www${r.slice(16)}` : r));
    const s = field(blocked, [...wings, ...line(14), ...[0, 1, 2].map((i) => guard(`b${i}`, 22, 5 + i))], { objectives: [hill], turnLimit: 20, firstSide: US });
    expect(design(s).strategy).toMatchObject({ id: 'flank' });
    expect(s.designs![US]!.strategy!.shut).toBeUndefined();
  });

  it('goes around both ends when it is far stronger', () => {
    const s = battle([...wings, ...line(14).map((g) => ({ ...g, hp: 60 }))]);
    const { strategy, tasks } = design(s);
    // neither end is shut to them, as one is when he is not (`goes around one end`), and those at the north end go around there
    expect(strategy?.shut).toBeUndefined();
    expect(tasks.n0?.as).toBe('flank');
    turn(s);
    expect(the(s, 'n0').y).toBeLessThan(6);
  });

  it('leaves somebody at a place of ours', () => {
    const camp = { id: 'camp', name: 'camp', x: 1, y: 0, owner: US, capturedBy: THEM };
    const { tasks } = design(battle([...foot(8), ...riders(8, 11), ...north, ...line(14)], { objectives: [hill, camp] }));
    expect(['n0', 'n1', 'n2'].filter((id) => !tasks[id])).toHaveLength(1);
  });
});

describe('Breaking through the middle', () => {
  // from the top of the map to the bottom, two thick but for one spot
  const wall = [0, 2, 4, 6, 8, 10, 12].flatMap((y) => [guard(`w${y}`, 14, y), ...(y === 4 ? [] : [guard(`v${y}`, 15, y)])]);
  const strong = [2, 3, 4, 5].map((y) => man(`s${y}`, US, 12, y));
  const weak = [0, 1, 2].map((i) => u(`r${i}`, US, 9, 3 + i, RIDER, 60 + i));
  const army = (more: UnitSpec[] = []) => battle([...strong, ...weak, ...wall, guard('last', 20, 6), ...more]);

  it('is picked for a line that nobody can get around, and goes for the thin spot', () => {
    const { strategy, tasks } = design(army());
    expect(strategy).toMatchObject({ id: 'middle', go: false, who: ['s2', 's3', 's4', 's5'] });
    expect(['r0', 'r1', 'r2'].map((id) => tasks[id].as)).toEqual(['flank', 'flank', 'flank']);
  });

  it('is not picked where there is a way around', () => {
    expect(design(battle([...strong, ...weak, ...line(14)])).strategy?.id).not.toBe('middle');
  });

  it('gives way to pin and flank when a way around opens, but not once they have broken in', () => {
    const later = (go: boolean) => {
      const s = army();
      design(s);
      s.designs![US]!.strategy!.go = go;
      s.designs![US]!.turn = 0;
      s.units = s.units.filter((e) => e.side === US || e.y < 8);
      return design(s).strategy?.id;
    };
    expect(later(false)).toBe('flank');
    expect(later(true)).toBe('middle');
  });

  const timed = Object.keys(MANNERS).find((id) => mannerFor(id).timing >= GOOD_TIMING);
  it.runIf(timed)('is kept to by a general with good timing once the assault group is in, and he goes when the line opens', () => {
    const later = (chief?: string) => {
      const s = army();
      if (chief) s.scenario.chief = { [US]: chief };
      design(s);
      const was = s.designs![US]!;
      was.turn = 0;
      was.strategy = { ...was.strategy!, id: 'middle', go: false, who: ['s2', 's3', 's4', 's5'], tasks: { s2: { place: 'w4', as: 'strike' } } };
      s.units = s.units.filter((e) => e.side === US || e.y < 8);
      return design(s).strategy?.id;
    };
    expect(later()).toBe('flank');
    expect(later(timed)).toBe('middle');
    // five tiles between two of the enemy that nobody stands on
    const goes = (chief?: string) => {
      const s = army();
      if (chief) s.scenario.chief = { [US]: chief };
      s.units = s.units.filter((e) => e.side === US || e.y < 6 || e.y > 11);
      return design(s).strategy;
    };
    expect(goes()).toMatchObject({ id: 'middle', go: false });
    expect(goes(timed)).toMatchObject({ id: 'middle', go: true });
  });

  it('sends the riders through once the spot is worn', () => {
    const s = army();
    for (const e of s.units) if (e.side === THEM) e.hp = 50;
    const d = design(s);
    expect(d.strategy).toMatchObject({ id: 'middle', go: true });
    expect(orderWord(d, d.tasks.r0)).toBe('Break through');
  });
});

describe('A general who is sure of himself', () => {
  const sure = (id: string | undefined, more: UnitSpec[] = [], x = 12) =>
    battle([...foot(3), ...riders(5, 11), ...more, u('lone', THEM, x, 12, RIDER), guard('last', 20, 6)], id ? { chief: { [US]: id } } : {});
  const chasers = (s: GameState) => Object.values(design(s).tasks).filter((t) => t.as === 'strike' && t.place === 'lone').length;
  const known = Object.keys(MANNERS).find((id) => MANNERS[id].confidence >= 4);

  it.runIf(known)('asks for lower odds the more he outnumbers the enemy, and rides after a bait', () => {
    expect(mannerOf(sure(known), US).odds).toBeLessThan(USUAL.odds);
    expect(chasers(sure(known))).toBeGreaterThan(0);
    expect(chasers(sure(undefined))).toBe(0);
  });

  it('is not the only one to go after riders whom his own can attack at once, and beat', () => {
    expect(chasers(sure(undefined, [], 9))).toBeGreaterThan(0);
  });
});

describe('The reserve strike', () => {
  const eight = (x: number) => Array.from({ length: 8 }, (_, i) => man(`f${i}`, US, x, 2 + i));

  it('keeps the best quarter back, and the same ones for as long as it takes', () => {
    const s = battle([...eight(3), ...line(14)]);
    const d = design(s);
    expect([d.strategy?.id, d.strategy?.go, d.strategy?.who?.length]).toEqual(['reserve', false, 2]);
    expect(Object.values(d.tasks).filter((t) => t.as === 'reserve')).toHaveLength(2);
    s.turn = 5; // nobody has met the enemy yet: the turns of waiting have not begun
    expect(design(s).strategy).toMatchObject({ go: false, who: d.strategy!.who });
    expect(design(battle([...eight(3).slice(0, 7), ...line(14)])).strategy?.id).not.toBe('reserve');
    // nor when he needs every man at the front
    expect(design(battle([...eight(3), ...line(14), guard('more', 15, 6)])).strategy?.id).not.toBe('reserve');
  });

  it('strikes together where the line is worn', () => {
    const units = [...eight(13).slice(1, 7).map((x, i) => ({ ...x, id: `f${i}`, name: `f${i}` })), man('f6', US, 9, 5), man('f7', US, 9, 6), ...line(14).map((g) => (['g0', 'g1'].includes(g.id) ? { ...g, hp: 40 } : g))];
    const s = battle(units);
    const { strategy, tasks } = design(s);
    expect(strategy).toMatchObject({ id: 'reserve', go: true, who: ['f6', 'f7'] });
    expect(tasks.f6).toEqual(tasks.f7);
    expect(tasks.f6.as).toBe('strike');
    expect(['g0', 'g1']).toContain(tasks.f6.place);
    const off = manhattan(the(s, 'f6'), the(s, tasks.f6.place));
    const at = { ...the(s, tasks.f6.place) };
    turn(s);
    expect(manhattan(the(s, 'f6'), at)).toBeLessThan(off);
  });
});

describe('The reserve of an army that is losing', () => {
  const fight = (more: UnitSpec[]) => {
    const s = battle([...Array.from({ length: 8 }, (_, i) => man(`f${i}`, US, i < 6 ? 13 : 9, 2 + i)), ...line(14), ...more]);
    s.designs = { [US]: { turn: 5, plan: 'take', main: 'hill', go: true, since: 1, sent: 0, tasks: {}, strategy: { id: 'reserve', go: false, since: 1, who: ['f6', 'f7'] } } };
    s.turn = 6;
    return design(s).strategy;
  };

  it('is kept back until there is a worn spot, and otherwise goes in after a while', () => {
    expect(fight([])).toMatchObject({ id: 'reserve', go: true });
    expect(fight([2, 3, 4, 5].map((y) => guard(`m${y}`, 16, y)))).toMatchObject({ id: 'reserve', go: false });
  });
});

describe('The oblique order', () => {
  const army = (more: UnitSpec[] = []) => battle([...[1, 2, 3, 4, 9, 10, 11].map((y) => man(`a${y}`, US, 12, y)), ...[2, 4, 6, 8, 10].map((y) => guard(`g${y}`, 14, y)), guard('last', 20, 6), ...more]);

  it('sends one wing at an end of the line, and the other hangs back', () => {
    const s = army();
    const d = design(s);
    expect(d.strategy).toMatchObject({ id: 'oblique', go: false, who: ['a1', 'a2', 'a3', 'a4'] });
    for (const id of ['a1', 'a2', 'a3', 'a4']) expect(d.tasks[id]).toEqual({ place: 'g2', as: 'strike' });
    for (const id of ['a9', 'a10', 'a11']) expect(d.tasks[id].as).toBe('reserve');
  });

  it('brings the other wing in once that end gives way', () => {
    const s = army();
    design(s);
    s.turn = 2;
    s.units = s.units.filter((e) => e.id !== 'g2');
    const d = design(s);
    expect(d.strategy).toMatchObject({ id: 'oblique', go: true });
    expect(d.tasks.a11).toEqual({ place: 'hill', as: 'take' });
  });

  it('is not picked by the much stronger army, nor against more riders than it has', () => {
    expect(design(army([5, 6, 7, 8].map((y) => man(`b${y}`, US, 12, y)))).strategy?.id).not.toBe('oblique');
    expect(design(army([u('rider', THEM, 16, 6, RIDER)])).strategy?.id).not.toBe('oblique');
  });
});

describe('Beating them one at a time', () => {
  const army = (gap: number) => battle([...[3, 4, 5, 6, 7, 8, 9, 10].map((y) => man(`a${y}`, US, 11, y)), ...[0, 1].map((y) => guard(`n${y}`, 14, y + 2)), ...[0, 1].map((y) => guard(`s${y}`, 14, y + 3 + gap)), guard('last', 20, 6)]);

  it('holds one part with a few, and goes at the other with the rest', () => {
    const s = army(6);
    const d = design(s);
    expect(d.strategy).toMatchObject({ id: 'apart', go: false });
    const as = (what: string) => Object.entries(d.tasks).filter(([, t]) => t.as === what);
    expect(as('reserve')).toHaveLength(2);
    expect(as('strike')).toHaveLength(6);
    expect(new Set(as('strike').map(([, t]) => t.place[0])).size).toBe(1);
  });

  it('is not picked against an enemy who stands together', () => {
    expect(design(army(3)).strategy?.id).not.toBe('apart');
  });

  it('sends everybody for the place once one part is gone', () => {
    const s = army(6);
    const first = Object.values(design(s).tasks).find((t) => t.as === 'strike')!.place[0];
    s.turn = 2;
    s.units = s.units.filter((e) => !(e.side === THEM && e.id.startsWith(first)));
    const d = design(s);
    expect(d.strategy).toMatchObject({ id: 'apart', go: true });
    expect(new Set(Object.values(d.tasks).map((t) => t.as))).toEqual(new Set(['take']));
  });
});

describe('Stopping in time', () => {
  const won = { id: 'won', name: 'won', x: 8, y: 6, owner: US, capturedBy: US };
  const army = (lost: boolean, foes = 6) => {
    const s = battle([...[4, 6, 8].map((y) => man(`a${y}`, US, 9, y)), ...Array.from({ length: foes }, (_, i) => guard(`g${i}`, 18, 2 + i))], { objectives: [won, hill] });
    if (lost) s.fielded[US] = 600;
    return s;
  };

  it('holds what it has taken when the attack has spent itself, and says so', () => {
    const s = army(true);
    const d = design(s);
    expect(d.strategy).toMatchObject({ id: 'stop' });
    for (const id of ['a4', 'a6', 'a8']) expect(d.tasks[id]).toEqual({ place: 'won', as: 'keep' });
    expect(orderLine(s, US, d)).toBe(`${SIDE[US].name} commander: hold what is taken. Strategy: stop in time (3 to hold)`);
  });

  it('is not picked by a fresh army, nor by one that is still the stronger', () => {
    expect(design(army(false)).strategy?.id).not.toBe('stop');
    expect(design(army(true, 2)).strategy?.id).not.toBe('stop');
  });
});

describe('Anchoring the line', () => {
  const camp = { id: 'camp', name: 'camp', x: 20, y: 6, owner: US, capturedBy: THEM };
  const post = (id: string, x: number, y: number, type = FOOT) => ({ ...u(id, US, x, y, type), order: { kind: 'defend', x, y, radius: 1 } as const });
  const army = (from: number, foes: number) =>
    battle([...[0, 1, 2, 3].map((i) => post(`h${i}`, 16, from + i * 2)), post('r0', 18, 1, RIDER), post('r1', 19, 1, RIDER), man('at', US, 20, 6), ...Array.from({ length: foes }, (_, i) => man(`e${i}`, THEM, 1 + (i % 2), i))], { objectives: [camp] });

  it('sends the riders of the weaker army to the end that rests on nothing', () => {
    const s = army(0, 12);
    const d = design(s);
    expect(d.strategy?.id).toBe('anchor');
    expect([d.tasks.r0, d.tasks.r1]).toEqual([{ place: 'h3', as: 'help' }, { place: 'h3', as: 'help' }]);
    turn(s);
    expect(manhattan(the(s, 'r0'), the(s, 'h3'))).toBeLessThan(manhattan({ x: 18, y: 1 }, { x: 16, y: 6 }));
  });

  it('is not picked with both ends open, nor by an army that is as strong', () => {
    expect(design(army(3, 12)).strategy?.id).not.toBe('anchor');
    expect(design(army(0, 4)).strategy?.id).not.toBe('anchor');
  });
});

describe('The counterstroke', () => {
  const camp = { id: 'camp', name: 'camp', x: 20, y: 6, owner: US, capturedBy: THEM };
  const holders = [2, 4, 6, 8, 10].map((y, i) => ({ ...man(`h${i}`, US, 18, y), order: { kind: 'defend', x: 18, y, radius: 1 } as const }));
  const comers = [4, 6, 8].map((y) => man(`e${y}`, THEM, 13, y));
  const kept = (fielded: number) => {
    const s = battle([...holders, man('at', US, 20, 6), ...comers], { objectives: [camp] });
    s.fielded[THEM] = fielded;
    return s;
  };

  it('waits while the enemy is fresh, and says so', () => {
    const s = kept(300);
    const d = design(s);
    expect([d.plan, d.strategy?.id, d.strategy?.go]).toEqual(['keep', 'counter', false]);
    expect(orderLine(s, US, d)).toContain('hold the ground. Strategy: counterstroke');
  });

  it('goes over to the attack once he is spent, but for whoever keeps the place', () => {
    const s = kept(600);
    const d = design(s);
    expect(d.strategy?.go).toBe(true);
    expect(Object.values(d.tasks).filter((t) => t.as === 'strike').length).toBeGreaterThanOrEqual(3);
    expect(d.tasks.at).toBeUndefined();
    expect(orderLine(s, US, d)).toContain('counterattack. Strategy: counterstroke');
    turn(s);
    expect(holders.filter((h) => the(s, h.id).x < 18).length).toBeGreaterThanOrEqual(3);
  });
});

describe('The turning movement', () => {
  const mill = { id: 'mill', name: 'mill', x: 12, y: 0, owner: THEM, capturedBy: US };
  const eight = Array.from({ length: 8 }, (_, i) => man(`f${i}`, US, 3, 2 + i));
  const army = (more: UnitSpec[] = []) => battle([...eight, ...line(14), ...more], { objectives: [{ ...hill, worth: 20 }, mill] });
  const marching = (s: GameState) => Object.entries(design(s).tasks).filter(([, t]) => t.place === 'mill' && t.as === 'take').map(([id]) => id);

  it('sends a third of the army to the second place, and the others wait before the first', () => {
    const s = army();
    const d = design(s);
    expect(d.strategy).toMatchObject({ id: 'turning', go: false });
    expect(d.strategy!.who).toEqual(['f0', 'f1']);
    expect(marching(s).sort()).toEqual(['f0', 'f1']);
    expect(Object.values(d.tasks).filter((t) => t.as === 'reserve').length).toBe(6);
  });

  it('attacks the first place once the enemy has turned to the second', () => {
    const there = [...eight.slice(2), man('f0', US, 11, 0), man('f1', US, 10, 1)];
    const s = battle([...there, ...line(17), guard('m0', 18, 4), guard('m1', 18, 8)], { objectives: [{ ...hill, worth: 20 }, mill] });
    expect(design(s).strategy).toMatchObject({ id: 'turning', go: false, who: ['f0', 'f1'] });
    s.turn++;
    for (const [i, id] of ['g0', 'g1', 'm0'].entries()) Object.assign(the(s, id), { x: 14 + i, y: 2 });
    expect(design(s).strategy).toMatchObject({ id: 'turning', go: true });
  });

  it('can follow another strategy, with other units put aside', () => {
    const s = army();
    design(s);
    s.designs![US] = { ...s.designs![US]!, turn: 0, strategy: { id: 'reserve', go: false, since: 0, who: ['gone'] } };
    expect(design(s).strategy).toMatchObject({ id: 'turning', who: ['f0', 'f1'] });
  });

  it('is not picked where the second place is held in strength, or there is none', () => {
    expect(design(army([2, 3].map((x) => guard(`m${x}`, 10 + x, 1)))).strategy?.id).not.toBe('turning');
    expect(design(battle([...eight, ...line(14)])).strategy?.id).not.toBe('turning');
  });
});

describe('The assault on fortifications', () => {
  const dug = row.map((r, y) => (y >= 5 && y <= 7 ? `${r.slice(0, 18)}W${r.slice(19)}` : r));
  const army = (hp: number, map = dug) =>
    field(map, [...Array.from({ length: 8 }, (_, i) => man(`f${i}`, US, 13, 2 + i)), ...[5, 6, 7].map((y) => ({ ...guard(`w${y}`, 18, y), hp: y === 6 ? hp : 100 })), guard('last', 20, 6)], { objectives: [hill], turnLimit: 20, firstSide: US, routThreshold: { [US]: 0, [THEM]: 0 } as Record<Side, number> });

  it('keeps two waves back until a spot is worn, and then sends both there', () => {
    const waits = design(army(100));
    expect(waits.strategy).toMatchObject({ id: 'assault', go: false });
    expect(waits.strategy!.who!.length).toBe(6);
    expect(Object.values(waits.tasks).filter((t) => t.as === 'reserve').length).toBe(6);
    const goes = design(army(10));
    expect(goes.strategy!.go).toBe(true);
    const spots = new Set(goes.strategy!.who!.map((id) => goes.tasks[id].place));
    expect(spots.size).toBe(1);
    expect([...spots][0]).toMatch(/^w/);
  });

  it('is not picked against an enemy in the open', () => {
    expect(design(army(100, row)).strategy?.id).not.toBe('assault');
  });
});

const camp = { id: 'camp', name: 'camp', x: 20, y: 6, owner: US, capturedBy: THEM };
const post = (id: string, x: number, y: number, type = FOOT, hp = 100): UnitSpec => ({ ...u(id, US, x, y, type, hp), order: { kind: 'defend', x, y, radius: 1 } });

describe('The double envelopment', () => {
  const line6 = [1, 3, 5, 7, 9, 11].map((y, i) => post(`h${i}`, 14, y, FOOT, i === 2 || i === 3 ? 80 : 100));
  const army = (at: number, wings = [post('r0', 15, 0, RIDER), post('r1', 15, 12, RIDER)]) => battle([...line6, ...wings, man('at', US, 20, 6), ...[4, 5, 6, 7, 8].map((y) => man(`e${y}`, THEM, at, y))], { objectives: [camp] });

  it('stands until he comes, at the thinnest stretch with somebody on either side', () => {
    const d = design(army(9));
    expect(d.strategy).toMatchObject({ id: 'envelop', go: false, who: ['h2', 'h3'] });
    expect(d.tasks.h2).toBeUndefined();
  });

  it('tells a player who fights against it nothing until it closes', () => {
    const s = army(9);
    const d = design(s);
    expect(orderLine(s, US, d)).toContain('double envelopment');
    expect(orderLine(s, US, d, true)).toBe(`${SIDE[US].name} commander: hold the ground`);
    expect(orderLine(s, US, { ...d, strategy: { ...d.strategy!, go: true } }, true)).toContain('double envelopment');
  });

  it('gives ground in the middle, and the wings close on whoever has come in', () => {
    const s = army(12);
    const d = design(s);
    expect(d.strategy!.go).toBe(true);
    expect([d.tasks.h2.as, d.tasks.h3.as]).toEqual(['back', 'back']);
    expect(Number(d.tasks.h2.place.split(',')[0])).toBe(16);
    expect(Object.entries(d.tasks).filter(([id, t]) => t.as === 'strike' && !['h2', 'h3'].includes(id)).length).toBeGreaterThanOrEqual(4);
    turn(s);
    expect(the(s, 'h2').x).toBeGreaterThan(14);
    // and once it has gone back it turns around, though he has come in farther than the place where it stood
    endTurn(s);
    endTurn(s);
    for (const [i, id] of ['e5', 'e6', 'e7'].entries()) Object.assign(the(s, id), { x: 15, y: 5 + i });
    const next = design(s);
    expect(next.strategy).toMatchObject({ id: 'envelop', go: true });
    expect(['h2', 'h3'].map((id) => next.tasks[id]?.as)).toContain('strike');
  });

  it.each([['the turn they wait for has come', { untilTurn: 1 }], ['those they wait for are gone', { untilGone: ['nobody'] }]] as const)('still has everybody in it once %s', (_, end) => {
    const s = army(9);
    for (const x of s.units) if (x.order.kind === 'defend') x.order = { ...x.order, ...end } as typeof x.order;
    expect(design(s).strategy).toMatchObject({ id: 'envelop', who: ['h2', 'h3'] });
  });

  it('sends its riders at his riders first, and then at the backs of those who came in', () => {
    const s = army(12);
    Object.assign(the(s, 'e4'), { type: RIDER, x: 12, y: 1 });
    expect(design(s).tasks.r0).toMatchObject({ as: 'strike', place: 'e4' });
    const alone = design(army(12));
    expect(['r0', 'r1'].map((id) => alone.tasks[id]?.as)).toEqual(['strike', 'strike']);
  });

  it('counts his line without the riders on its wings', () => {
    const s = army(9);
    Object.assign(the(s, 'e4'), { type: RIDER, y: 0 });
    expect(design(s).strategy?.id).toBe('envelop');
  });

  it('is not picked against as many riders as it has', () => {
    const s = army(9);
    for (const id of ['e4', 'e8']) the(s, id).type = RIDER;
    expect(design(s).strategy?.id).not.toBe('envelop');
  });

  it('is not picked without riders', () => {
    expect(design(army(9, [])).strategy?.id).not.toBe('envelop');
  });
});

describe('The feigned retreat', () => {
  const known = Object.keys(MANNERS).find((id) => MANNERS[id].confidence >= 4);
  const army = (at: number, chief?: string) =>
    battle([...[4, 6, 8].map((y, i) => post(`h${i}`, 16, y)), post('r0', 16, 2, RIDER, 70), post('r1', 16, 10, RIDER, 70), man('at', US, 20, 6), post('by', 19, 6), post('near', 20, 5), ...[4, 6, 8].map((y) => man(`e${y}`, THEM, at, y)), u('er', THEM, at, 9, RIDER)], { objectives: [camp], ...(chief ? { chief: { [THEM]: chief } } : {}) });

  it.runIf(known)('sends the lightest riders out against a general who is sure of himself, and strikes whoever follows', () => {
    const d = design(army(7, known));
    expect(d.strategy).toMatchObject({ id: 'feint', go: false });
    expect([d.tasks.r0.as, d.tasks.r1.as]).toEqual(['bait', 'bait']);
    const s = army(7, known);
    turn(s);
    expect(the(s, 'r0').x).toBeLessThan(16);
    const goes = design(army(14, known));
    expect(goes.strategy!.go).toBe(true);
    expect([goes.tasks.r0.as, goes.tasks.h1.as]).toEqual(['back', 'strike']);
  });

  it('is not picked against anybody else', () => {
    expect(design(army(7)).strategy?.id).not.toBe('feint');
  });
});

describe('Striking an army halfway over a river', () => {
  const river = row.map((r, y) => `${r.slice(0, 12)}${y === 6 ? 'F' : 'w'}${r.slice(13)}`);
  const army = (over: number, map = river) =>
    field(map, [...[4, 6, 8].map((y, i) => post(`h${i}`, 16, y)), man('at', US, 20, 6), ...[0, 1, 2, 3].map((i) => man(`e${i}`, THEM, i < over ? 13 : 9, 5 + i))], { objectives: [camp], turnLimit: 20, firstSide: US, routThreshold: { [US]: 0, [THEM]: 0 } as Record<Side, number> });

  it('waits for the first of them, and strikes those who are over', () => {
    expect(design(army(0)).strategy).toMatchObject({ id: 'river', go: false });
    const d = design(army(1));
    expect(d.strategy!.go).toBe(true);
    for (const id of ['h0', 'h1', 'h2']) expect(d.tasks[id]).toEqual({ place: 'e0', as: 'strike' });
  });

  it('goes on once most of them are over, until they are all over and hold two crossings, or are too strong', () => {
    const two = river.map((r, y) => (y === 9 ? `${r.slice(0, 12)}F${r.slice(13)}` : r));
    const later = (over: number, map = river, hp = 60, more: [number, number][] = []) => {
      const s = army(over, map);
      for (const e of s.units.filter((v) => v.side === THEM)) e.hp = hp;
      more.forEach(([x, y], i) => Object.assign(the(s, `e${i}`), { x, y }));
      s.turn = 2;
      s.designs = { [US]: { turn: 1, plan: 'keep', main: null, go: true, since: 1, sent: 0, tasks: {}, strategy: { id: 'river', go: true, since: 1 } } };
      return design(s).strategy?.id;
    };
    expect(later(3)).toBe('river');
    expect(later(4)).toBe('river'); // one crossing behind them all
    expect(later(4, two, 60, [[13, 6], [13, 9]])).not.toBe('river');
    expect(later(3, two, 60, [[13, 6], [13, 9]])).toBe('river');
    expect(later(4, river, 100)).not.toBe('river'); // four against three
  });

  it('is not picked once most of them are over, nor without a river', () => {
    expect(design(army(3)).strategy?.id).not.toBe('river');
    expect(design(army(0, row)).strategy?.id).not.toBe('river');
  });
});

describe('Selling ground for time', () => {
  const army = (foes: number, more: Partial<Scenario> = {}) =>
    battle([...[4, 6, 8].map((y, i) => post(`h${i}`, 11, y)), man('at', US, 20, 6), ...Array.from({ length: foes }, (_, i) => man(`e${i}`, THEM, 7 - (i % 2), 1 + i))], { objectives: [camp], turnLimitWinner: US, ...more });

  it('falls back from the weaker army toward its place, but no nearer than it says', () => {
    const s = army(9);
    const d = design(s);
    expect(d.strategy?.id).toBe('delay');
    expect(d.tasks.h1.as).toBe('back');
    expect(orderLine(s, US, d)).toContain('sell ground for time. Strategy: delay');
    turn(s);
    expect(the(s, 'h1').x).toBeGreaterThan(11);
    for (const id of ['h0', 'h1', 'h2']) expect(manhattan(the(s, id), camp)).toBeGreaterThanOrEqual(DELAY.stand);
  });

  it('holds with one half while the other falls back, and then the other way round', () => {
    const s = army(9);
    const goes = () => Object.entries(design(s).tasks).filter(([id, t]) => t.as === 'back' && t.place !== `${the(s, id).x},${the(s, id).y}`).map(([id]) => id).sort();
    expect(goes()).toEqual(['h0', 'h1']);
    s.turn++;
    for (const id of ['h0', 'h1']) the(s, id).x = 14;
    expect(goes()).toEqual(['h2']);
  });

  it('is not picked by an army that is as strong, or that loses when time runs out', () => {
    expect(design(army(4)).strategy?.id).not.toBe('delay');
    expect(design(army(9, { turnLimitWinner: THEM })).strategy?.id).not.toBe('delay');
  });
});

describe('Keeping out of reach', () => {
  const army = (foes: number) => battle([...[4, 6, 8].map((y, i) => post(`h${i}`, 12, y)), ...Array.from({ length: foes }, (_, i) => man(`e${i}`, THEM, 8 - (i % 2), 1 + i))], { objectives: [], turnLimitWinner: US });

  it('keeps the weaker army out of reach', () => {
    const s = army(8);
    expect(design(s).strategy?.id).toBe('being');
    const near = (t: GameState) => Math.min(...t.units.filter((e) => e.side === THEM).map((e) => manhattan(e, the(t, 'h1'))));
    const before = near(s);
    turn(s);
    expect(near(s)).toBeGreaterThan(before);
  });

  it('raids an enemy who is on his own', () => {
    const s = army(8);
    the(s, 'e7').x = 14;
    the(s, 'e7').y = 9;
    const { tasks, strategy } = design(s);
    expect(strategy?.id).toBe('being');
    expect(Object.values(tasks).filter((t) => t.as === 'strike' && t.place === 'e7').length).toBeGreaterThanOrEqual(2);
  });

  it('goes to good cover that he is farther from', () => {
    const wood = row.map((r, y) => (y >= 11 ? `${r.slice(0, 11)}fff${r.slice(14)}` : r));
    const at = (map: string[]) => {
      const s = field(map, [...[4, 6, 8].map((y, i) => post(`h${i}`, 12, y)), ...Array.from({ length: 8 }, (_, i) => man(`e${i}`, THEM, 8 - (i % 2), 1 + i))], { objectives: [], turnLimit: 20, firstSide: US, turnLimitWinner: US, routThreshold: { [US]: 0, [THEM]: 0 } as Record<Side, number> });
      return Number(design(s).tasks.h2.place.split(',')[1]);
    };
    expect(at(wood)).toBeGreaterThan(at(row));
  });

  it('is not picked by an army that is nearly as strong', () => {
    expect(design(army(3)).strategy?.id).not.toBe('being');
  });
});

describe('A converging advance', () => {
  const army = (x: number, more: UnitSpec[] = []) => battle([...Array.from({ length: 9 }, (_, i) => man(`f${i}`, US, x - (i % 2), 2 + i)), guard('last', 20, 6), guard('g0', 19, 5), guard('g1', 19, 7), guard('g2', 19, 6), ...more]);

  it('sends a third of the army round, and the others wait for it', () => {
    const d = design(army(13));
    expect(d.strategy).toMatchObject({ id: 'converge', go: false });
    const round = Object.entries(d.tasks).filter(([, t]) => t.as === 'bait');
    expect(round).toHaveLength(Math.floor(9 / CONVERGE.share));
    expect(round.map(([id]) => id).sort()).toEqual(d.strategy!.who);
    expect(orderWord(d, round[0][1])).toBe('Flank');
    expect(Object.values(d.tasks).filter((t) => t.as === 'reserve')).toHaveLength(6);
  });

  it('goes in from both sides once the column is there', () => {
    const s = army(13);
    for (let i = 0; i < 4; i++) {
      const d = design(s);
      if (d.strategy?.id === 'converge' && d.strategy.go) {
        expect(Object.values(d.tasks).every((t) => t.as === 'take')).toBe(true);
        return;
      }
      turn(s);
      endTurn(s);
      endTurn(s);
    }
    throw new Error('it never went in');
  });

  it('is not picked when the way round is too far, or by an army with riders enough to go round', () => {
    expect(design(army(2)).strategy?.id).not.toBe('converge');
    expect(design(army(13, riders(13, 11))).strategy?.id).not.toBe('converge');
  });
});

describe('Reconnaissance in force', () => {
  const army = (foes: number) => battle([...Array.from({ length: 8 }, (_, i) => man(`f${i}`, US, i < 2 ? 9 : 1, 2 + i)), u('weak', US, 1, 0, FOOT, 50), ...Array.from({ length: foes }, (_, i) => guard(`g${i}`, 16, 2 + i)), guard('last', 20, 6)]);

  it('sends the two weakest up to an enemy who waits, while the army gathers', () => {
    const d = design(army(8));
    expect(d.go).toBe(false);
    expect(d.strategy).toMatchObject({ id: 'recon', go: false });
    expect(d.strategy!.who).toHaveLength(RECON.scouts);
    expect(d.strategy!.who).toContain('weak');
    expect(orderWord(d, d.tasks.weak)).toBe('Scout');
  });

  it('is not sent against a much weaker line', () => {
    expect(design(army(4)).strategy?.id).not.toBe('recon');
  });

  it('finds out who is ready to give ground: he no longer looks weak', () => {
    const s = battle([man('a', US, 15, 6), guard('g', 16, 6), guard('last', 20, 6)]);
    the(s, 'g').yields = true;
    const looks = () => believed(s, the(s, 'a'), the(s, 'g'), the(s, 'a')).maxDamage;
    const taken = looks();
    s.designs = { [US]: { turn: 0, plan: 'take', main: 'hill', go: false, since: 0, sent: 0, tasks: {}, strategy: { id: 'recon', go: false, since: 0, who: ['a'] } } };
    expect(design(s).known).toContain('g');
    expect(looks()).toBeLessThan(taken);
    expect(looks()).toBe(forecast(s, the(s, 'a'), the(s, 'g'), the(s, 'a')).maxDamage);
  });
});

describe('The spoiling attack', () => {
  const army = (away: number, front = 11) => {
    const s = battle([...[3, 5, 7, 9].map((y, i) => post(`h${i}`, 14, y)), man('at', US, 20, 6), man('e0', THEM, front, 6), ...[4, 5, 6, 7].map((y) => man(`e${y}`, THEM, 2, y))], { objectives: [camp] });
    s.designs = { [US]: { turn: 0, plan: 'keep', main: null, go: true, since: 0, sent: 0, tasks: {}, away } };
    return s;
  };

  it('hits the part that is near while the others have not come up', () => {
    const d = design(army(0));
    expect(d.strategy).toMatchObject({ id: 'spoil', go: false });
    expect(Object.values(d.tasks).filter((t) => t.as === 'strike' && t.place === 'e0')).toHaveLength(SPOIL.pack);
    expect(orderLine(army(0), US, d)).toContain('attack before the enemy is ready');
  });

  it('is not made by units that he could catch', () => {
    const s = army(0);
    the(s, 'e0').type = RIDER;
    expect(design(s).strategy?.id).not.toBe('spoil');
  });

  it('is not made on an enemy who comes on, nor on one who is here already', () => {
    expect(design(army(99)).strategy?.id).not.toBe('spoil');
    expect(design(army(0, 13)).strategy?.id).not.toBe('spoil');
  });

  it('goes back to its posts when it is over', () => {
    const s = army(0);
    the(s, 'h1').x = 9;
    Object.assign(s.designs![US]!, { strategy: { id: 'spoil', go: true, since: 0 }, tasks: { h1: { place: 'e0', as: 'strike' } } });
    const d = design(s);
    expect(d.strategy).toMatchObject({ id: 'spoil', go: true });
    expect(d.tasks.h1).toEqual({ place: '14,5', as: 'back' });
  });
});

describe('A strategy that has failed', () => {
  const again = (failed: number, owner = THEM) => {
    const s = battle([...foot(3), ...riders(3, 11), ...line(14)]);
    s.objectives[0].owner = owner;
    s.designs = { [US]: { turn: 3, plan: 'take', main: 'hill', go: true, since: 1, sent: 0, tasks: {}, ran: { id: 'flank', place: 'hill' }, failed: { 'flank hill': failed } } };
    s.turn = 4;
    return design(s);
  };

  it('is tried once more at the same place, and not a third time', () => {
    const second = again(0);
    expect([second.failed, second.strategy?.id]).toEqual([{ 'flank hill': 1 }, 'flank']);
    const third = again(TRIES - 1);
    expect(third.failed).toEqual({ 'flank hill': TRIES });
    expect(third.strategy?.id).not.toBe('flank');
  });

  it('has not failed when the place is ours', () => {
    expect(again(0, US).failed).toEqual({ 'flank hill': 0 });
  });
});

describe('Who takes part, and when there is time', () => {
  it('counts those who were told to attack, in an army that keeps a place', () => {
    const units = [...[4, 5, 6, 7].map((y) => man(`h${y}`, US, 14, y)), man('at', US, 20, 6), ...[4, 5, 6, 7, 8].map((y) => man(`e${y}`, THEM, 6, y))];
    expect(design(battle(units, { objectives: [camp] })).strategy?.id).toBe('counter');
  });

  it('lets a short battle have pin and flank, but nothing that keeps men waiting', () => {
    const short = { turnLimit: 5 };
    expect(design(battle([...foot(3), ...riders(3, 11), ...line(14)], short)).strategy?.id).toBe('flank');
    expect(design(battle([...foot(3), ...[0, 1, 2, 3].map((i) => man(`m${i}`, US, 2, 4 + i)), ...line(14).slice(0, 4), guard('last', 20, 6)], short)).strategy).toBeUndefined();
  });
});

describe('A commander who fights in person', () => {
  const king = (hp: number, more: UnitSpec[] = []) =>
    battle([u('king', US, 8, 6, RIDER, hp), ...more, ...[4, 5, 6, 7, 8].map((y) => man(`e${y}`, otherSide(US), 14, y))], {
      characters: [{ id: 'k', name: 'King', title: '', side: US, face: '', units: ['king'], inPerson: true }],
      objectives: [{ ...hill, x: 15 }],
    });
  const near = (s: GameState) => Math.min(...s.units.filter((v) => v.side === THEM).map((v) => manhattan(v, the(s, 'king'))));

  it('falls back when he is badly hurt', () => {
    const s = king(30);
    const before = near(s);
    turn(s);
    expect(near(s)).toBeGreaterThanOrEqual(before);
  });
});

describe('A rider who has come round and finds no room beside the enemy on the place', () => {
  const full = (beside: number) => {
    const ring = [[19, 6], [21, 6], [20, 5], [20, 7]].slice(0, beside).map(([x, y], i) => man(`b${i}`, US, x, y));
    const s = battle([guard('last', 20, 6), guard('other', 22, 7), ...ring, u('late', US, 19, 8, RIDER)]);
    s.designs = { [US]: { turn: 1, plan: 'take', main: 'hill', go: true, since: 1, sent: 0, tasks: { late: { place: 'hill', as: 'flank' } }, strategy: { id: 'flank', go: true, since: 1 } } };
    for (const v of s.units) v.acted = v.id !== 'late';
    return nextAIAction(s);
  };

  it('fights somebody else around it and does not stand and wait', () => {
    expect(full(4)).toMatchObject({ unitId: 'late', then: 'attack', targetId: 'other' });
  });

  it('goes for the one on the place while there is room', () => {
    expect(full(3)).toMatchObject({ unitId: 'late', then: 'attack', targetId: 'last' });
  });
});

describe('Waiting behind the crest', () => {
  const [GUN] = ROSTER_ORDER.filter((k) => UNIT_STATS[k].guns);
  const ridge = row.map((r, y) => (y >= 4 && y <= 7 ? `${r.slice(0, 15)}h${r.slice(16)}` : r));
  const army = (guns: number, ours = 0, ground = ridge) =>
    field(ground, [...[4, 5, 6, 7].map((y, i) => post(`h${i}`, 15, y)), ...[...Array(ours).keys()].map((i) => u(`o${i}`, US, 17, 10 + i, GUN)), ...[3, 4, 5, 6, 7, 8].map((y, i) => man(`e${i}`, THEM, 5, y)), ...[...Array(guns).keys()].map((i) => u(`c${i}`, THEM, 3, 4 + i, GUN))], { objectives: [camp], turnLimit: 20, firstSide: US });

  it.runIf(GUN)('puts the foot behind the hills, and strikes who comes up', () => {
    const s = army(2);
    const d = design(s);
    expect(d.strategy).toMatchObject({ id: 'crest', go: false });
    expect(Object.values(d.tasks).map((t) => t.place).sort()).toEqual(['16,4', '16,5', '16,6', '16,7']);
    expect(orderWord(d, d.tasks.h0)).toBe('Hold');
    Object.assign(the(s, 'e2'), { x: 14, y: 5 });
    s.turn = 2;
    const then = design(s);
    expect(then.strategy).toMatchObject({ id: 'crest', go: true });
    expect(Object.values(then.tasks).filter((t) => t.as === 'strike' && t.place === 'e2')).toHaveLength(CREST.pack);
  });

  it.runIf(GUN)('is not for an army with more guns than he has, nor without hills', () => {
    expect(design(army(1)).strategy?.id).not.toBe('crest');
    expect(design(army(2, 3)).strategy?.id).not.toBe('crest');
    expect(design(army(2, 0, row)).strategy?.id).not.toBe('crest');
  });
});

describe('Holding the narrows', () => {
  // water from top to bottom, but for the gap
  const pass = (open: number[], ground = '.') => row.map((r, y) => `${r.slice(0, 12)}${open.includes(y) ? ground : 'w'}${r.slice(13)}`);
  const few = [4, 5, 6, 7].map((y, i) => post(`h${i}`, 15, y));
  const many = [2, 3, 4, 5, 6, 7, 8, 9].map((y, i) => man(`e${i}`, THEM, 5, y));
  const keep = (rows: string[], units: UnitSpec[] = [...few, ...many], more: Partial<Scenario> = {}) => field(rows, units, { objectives: [camp], turnLimit: 20, firstSide: US, ...more });

  it('fills the gap with one unit on each tile, and keeps the others close behind', () => {
    const d = design(keep(pass([5, 6])));
    expect(d.strategy).toMatchObject({ id: 'narrows', go: false });
    const at = Object.values(d.tasks).map((t) => t.place);
    expect(at).toEqual(expect.arrayContaining(['13,5', '13,6']));
    expect(new Set(at).size).toBe(4);
    for (const p of at) expect(Number(p.split(',')[0])).toBeGreaterThanOrEqual(12);
    expect(orderWord(d, Object.values(d.tasks)[0])).toBe('Hold');
  });

  it('is not picked where there is a way around, nor by an army that is not much weaker', () => {
    expect(design(keep(pass([1, 5, 6, 11]))).strategy?.id).not.toBe('narrows');
    expect(design(keep(pass([5, 6]), [...few, ...many.slice(0, 4)])).strategy?.id).not.toBe('narrows');
    expect(design(keep(pass([5, 6]), [...few, ...many, man('past', THEM, 22, 1)])).strategy?.id).not.toBe('narrows');
  });

  it('counts two gaps far apart as one, and makes its stand behind a ford', () => {
    const look = (s: GameState) => narrows({ state: s, side: US, foes: s.units.filter((x) => x.side === THEM) } as Parameters<typeof narrows>[0]);
    expect(look(keep(pass([1, 11])))!.gap).toEqual([{ x: 13, y: 1 }, { x: 13, y: 11 }]);
    expect(look(keep(pass([1, 3, 5, 7])))).toBeUndefined();
    expect(look(keep(pass([6], 'F')))!.gap).toEqual([{ x: 13, y: 6 }]);
  });
});

describe('Forcing a crossing', () => {
  // a river from top to bottom, with a bridge at each of these
  const water = (bridges: number[]) => row.map((r, y) => `${r.slice(0, 10)}${bridges.includes(y) ? 'B' : 'w'}${r.slice(11)}`);
  const ours = [2, 3, 4, 5, 6, 7, 8, 9].map((y, i) => man(`f${i}`, US, 5, y));
  const his = [guard('g0', 12, 1), guard('g1', 12, 2), guard('g2', 13, 1), guard('g3', 13, 2), guard('last', 20, 6)];
  const army = (bridges = [1, 9], units: UnitSpec[] = [...ours, ...his]) => field(water(bridges), units, { objectives: [hill], turnLimit: 20, firstSide: US });

  it('threatens the crossing that is guarded, and goes over at the other', () => {
    const s = army();
    const d = design(s);
    expect(d.strategy).toMatchObject({ id: 'crossing', go: true, at: { x: 10, y: 9 }, who: ['f0', 'f1'] });
    for (const [id, t] of Object.entries(d.tasks).filter(([id]) => id.startsWith('f'))) {
      const [x, y] = t.place.split(',').map(Number);
      if (d.strategy!.who!.includes(id)) expect([x < 10, manhattan({ x, y }, { x: 10, y: 1 }) <= CROSS.shows + 1]).toEqual([true, true]);
      else expect([x > 10, manhattan({ x, y }, { x: 10, y: 9 }) <= CROSS.holds + 2]).toEqual([true, true]);
    }
    expect([orderWord(d, d.tasks.f0, 'f0'), orderWord(d, d.tasks.f7, 'f7')]).toEqual(['Bait', 'Cross']);
  });

  it('gets the army over, and then goes for the place', () => {
    const s = army();
    for (let n = 0; n < 8 && !s.result; n++) {
      if (s.active === US) turn(s);
      endTurn(s);
    }
    expect(s.units.filter((x) => x.side === US && x.x > 10).length).toBeGreaterThanOrEqual(ours.length / 2);
    if (s.active !== US) endTurn(s);
    expect(design(s).strategy?.id).not.toBe('crossing');
  });

  it('waits while both are guarded', () => {
    const s = army([1, 9], [...ours, ...his, ...[8, 9, 10].flatMap((y) => [guard(`s${y}`, 11, y), guard(`t${y}`, 12, y)]), ...[0, 2, 3].map((y) => guard(`u${y}`, 11, y))]);
    expect(design(s).strategy).toMatchObject({ id: 'crossing', go: false });
  });

  it('is not for one crossing, two close together, or an army that is over', () => {
    expect(design(army([9])).strategy?.id).not.toBe('crossing');
    expect(design(army([6, 9])).strategy?.id).not.toBe('crossing');
    expect(design(army([1, 9], [...ours.map((x, i) => (i < 4 ? { ...x, x: 14 } : x)), ...his])).strategy?.id).not.toBe('crossing');
  });
});

describe('The center and one wing', () => {
  const his = [2, 3, 4, 5, 6, 7, 8].map((y, i) => guard(`g${i}`, 14, y));
  const army = (n = 10, foes: UnitSpec[] = his) => battle([...Array.from({ length: n }, (_, i) => man(`f${i}`, US, 12, 1 + i)), ...foes, guard('last', 20, 6)]);
  const blows = (s: GameState) => {
    const d = design(s);
    const at = Object.values(d.tasks).filter((t) => t.as === 'strike').map((t) => t.place);
    return { id: d.strategy?.id, go: d.strategy?.go, who: d.strategy?.who, tasks: d.tasks, at: [...new Set(at)] };
  };

  it('strikes one end and the middle at the same time, a third of the army at each', () => {
    const d = blows(army());
    expect(d).toMatchObject({ id: 'center', go: false });
    expect(d.who).toHaveLength(Math.ceil(10 / CENTER.wing));
    const end = d.tasks[d.who![0]].place;
    expect(['g0', 'g6']).toContain(end);
    expect(d.at).toHaveLength(2);
    const [middle] = d.at.filter((id) => id !== end);
    expect(['g1', 'g2', 'g3', 'g4', 'g5']).toContain(middle);
    expect(Object.values(d.tasks).filter((t) => t.place === middle)).toHaveLength(Math.ceil(10 / CENTER.middle));
  });

  it('goes on to the place with everybody once one of the two is worn', () => {
    const s = army();
    const { tasks, who } = blows(s);
    const end = the(s, tasks[who![0]].place);
    for (const e of s.units.filter((x) => x.side === THEM && manhattan(x, end) <= CENTER.stretch)) e.hp = CENTER.worn - 10;
    s.turn = 2;
    expect(blows(s)).toMatchObject({ id: 'center', go: true, at: [] });
  });

  it('is not for a few, nor against a short line', () => {
    expect(blows(army(5)).id).not.toBe('center');
    expect(blows(army(10, his.slice(2, 5))).id).not.toBe('center');
  });
});

describe('The reserve behind the wing', () => {
  const his = (x = 4, y = 1, n = 3) => [...Array.from({ length: n }, (_, i) => u(`c${i}`, THEM, x, y + i, RIDER)), ...[5, 6, 7, 8].map((v, i) => man(`e${i}`, THEM, 4, v))];
  const army = (foes = his(), more: UnitSpec[] = []) => battle([...Array.from({ length: 8 }, (_, i) => post(`h${i}`, 14, 3 + i)), ...more, ...foes], { objectives: [{ ...camp, x: 15, y: 6 }] });

  it('stands behind the end that is nearest to his riders', () => {
    const d = design(army());
    expect(d.strategy).toMatchObject({ id: 'hook', go: false });
    expect(d.strategy!.who).toHaveLength(2);
    expect(d.strategy!.who).not.toContain('h0'); // the end of the line stays
    for (const id of d.strategy!.who!) {
      const [x, y] = d.tasks[id].place.split(',').map(Number);
      expect(x).toBeGreaterThan(14);
      expect(y).toBeLessThanOrEqual(4);
    }
  });

  it('strikes the riders who come around, and nobody else', () => {
    const s = army();
    design(s);
    Object.assign(the(s, 'c0'), { x: 15, y: 1 });
    s.turn = 2;
    const d = design(s);
    expect(d.strategy).toMatchObject({ id: 'hook', go: true });
    expect(d.strategy!.who!.map((id) => d.tasks[id])).toEqual([{ place: 'c0', as: 'strike' }, { place: 'c0', as: 'strike' }]);
  });

  it('is not picked against few riders, or with as many of our own', () => {
    expect(design(army(his(4, 1, 2))).strategy?.id).not.toBe('hook');
    expect(design(army(his(), [0, 1].map((i) => ({ ...u(`o${i}`, US, 16, 11 + i, RIDER), order: { kind: 'defend' as const, x: 16, y: 11 + i, radius: 2 } })))).strategy?.id).not.toBe('hook');
  });
});

describe('Closing the gap', () => {
  const line_ = [3, 4, 5, 7, 8, 9].map((y, i) => post(`h${i}`, 14, y));
  const army = (foes: [number, number][], more: Partial<Scenario> = {}) => battle([...line_, ...foes.map(([x, y], i) => man(`e${i}`, THEM, x, y)), ...[2, 4, 6, 8].map((y, i) => man(`far${i}`, THEM, 3, y))], { objectives: [{ ...camp, x: 21, y: 1 }], ...more });
  const at = (s: GameState, id: string, strategy?: string) => {
    const d = { plan: 'keep', tasks: {}, ...(strategy ? { strategy: { id: strategy, go: false, since: 1 } } : {}) } as unknown as Design;
    closeGap(s, US, d);
    return Object.entries(d.tasks).filter(([, t]) => t.as === 'strike' && t.place === id).map(([u]) => u);
  };

  it('goes for whoever stands in the line, from both sides', () => {
    const who = at(army([[14, 6]]), 'e0');
    expect(who.length).toBe(GAP.pack);
    expect(who).toEqual(expect.arrayContaining(['h2', 'h3']));
  });

  it('leaves alone whoever stands before the line or beside it, or has come with too many', () => {
    expect(brokenIn(army([[12, 6]]), US)).toEqual([]);
    expect(brokenIn(army([[14, 11]]), US)).toEqual([]);
    expect(at(army([[14, 6], [15, 6]]), 'e0')).toHaveLength(GAP.pack);
    expect(at(army([[15, 6], [14, 6], [16, 6]]), 'e0')).toEqual([]);
  });

  it('is part of what the commander does, and lets him in when a trap is set', () => {
    const { tasks } = design(army([[14, 6]]));
    expect(['h2', 'h3'].map((id) => tasks[id])).toEqual([{ place: 'e0', as: 'strike' }, { place: 'e0', as: 'strike' }]);
    expect(Object.values(tasks).filter((t) => t.as === 'strike')).toHaveLength(GAP.pack);
    expect(at(army([[14, 6]]), 'e0', 'envelop')).toEqual([]);
  });
});

describe('The attack in echelon', () => {
  // six against eight, who stand in a long line: too few for a wing or the middle
  const his = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((y, i) => guard(`g${i}`, 14, y));
  const army = (x = 11, n = 6, foes: UnitSpec[] = his) => battle([...Array.from({ length: n }, (_, i) => man(`f${i}`, US, x, 1 + i)), ...foes]);
  const parts_ = (s: GameState) => {
    const d = design(s);
    return { id: d.strategy?.id, go: d.strategy?.go, by: (d.strategy?.who ?? []).map((id) => d.tasks[id]?.as) };
  };

  it('sends in one part more each turn once the first has met him', () => {
    const s = army(12);
    s.designs = { [US]: { turn: 0, plan: 'take', main: 'hill', go: true, since: 1, sent: 0, tasks: {}, strategy: { id: 'echelon', go: false, since: 1, who: ['f0', 'f1', 'f2', 'f3', 'f4', 'f5'] } } };
    expect(parts_(s)).toEqual({ id: 'echelon', go: false, by: ['strike', 'strike', 'reserve', 'reserve', 'reserve', 'reserve'] });
    s.turn = 2;
    expect(parts_(s).by).toEqual(['strike', 'strike', 'strike', 'strike', 'reserve', 'reserve']);
    // the first ones have been driven off: the others go on all the same
    for (const id of ['f0', 'f1']) the(s, id).x = 2;
    s.turn = 3;
    expect(parts_(s).by.slice(2)).toEqual(['strike', 'strike', 'strike', 'strike']);
    s.turn = 4;
    expect(parts_(s)).toMatchObject({ id: 'echelon', go: true });
  });

  it('is picked by an army that is too weak for the others, not by a few or against a short line', () => {
    expect(parts_(army()).id).toBe('echelon');
    expect(parts_(army(11, 5)).id).not.toBe('echelon');
    expect(parts_(army(11, 6, his.slice(0, 5))).id).not.toBe('echelon');
  });
});

describe('The answer to an envelopment', () => {
  // his line hangs back in the middle
  const his = [[13, 2], [13, 3], [16, 4], [16, 5], [16, 6], [16, 7], [13, 8], [13, 9]].map(([x, y], i) => guard(`g${i}`, x, y));
  const army = (found = true, foes: UnitSpec[] = his, n = 9) => {
    const s = battle([...Array.from({ length: n }, (_, i) => man(`f${i}`, US, 9, 1 + i)), ...foes]);
    s.designs = { [US]: { turn: 0, plan: 'take', main: 'hill', go: true, since: 0, sent: 0, tasks: {}, known: found ? foes.map((e) => e.id) : [] } } as GameState['designs'];
    return s;
  };

  it('goes for both wings, and waits before the hollow', () => {
    const d = design(army());
    expect(d.strategy).toMatchObject({ id: 'hollow', go: false });
    const at = (ids: string[]) => ids.map((id) => d.tasks[id]);
    for (const t of at(['f0', 'f1', 'f2'])) expect([t.as, ['g0', 'g1'].includes(t.place)]).toEqual(['strike', true]);
    for (const t of at(['f6', 'f7', 'f8'])) expect([t.as, ['g6', 'g7'].includes(t.place)]).toEqual(['strike', true]);
    for (const t of at(['f3', 'f4', 'f5'])) expect(t.as).toBe('back');
  });

  it('is only for a general who knows what it is', () => {
    expect(design(army(false)).strategy?.id).not.toBe('hollow');
  });

  it('is not for a straight line, or a few', () => {
    expect(design(army(true, his.map((e) => ({ ...e, x: 14 })))).strategy?.id).not.toBe('hollow');
    expect(design(army(true, his, 5)).strategy?.id).not.toBe('hollow');
  });

  it('goes in with everybody once a wing is worn', () => {
    const s = army();
    design(s);
    for (const id of ['g0', 'g1']) the(s, id).hp = 40;
    s.turn = 2;
    expect(design(s).strategy).toMatchObject({ id: 'hollow', go: true });
  });
});

describe('Striking with the free wing', () => {
  // he has come up to the near end of our line
  const his = (x = 13, n = 4) => Array.from({ length: n }, (_, i) => man(`e${i}`, THEM, x, 1 + i));
  const army = (foes = his(), ours = 11) => battle([...Array.from({ length: ours }, (_, i) => post(`h${i}`, 14, 1 + i)), ...foes], { objectives: [{ ...camp, x: 18, y: 6 }] });

  it('sends those at the other end against him, and nobody else', () => {
    const d = design(army());
    expect(d.strategy).toMatchObject({ id: 'free', go: true });
    const who = d.strategy!.who!;
    expect(who.length).toBeGreaterThanOrEqual(FREE.units);
    // (h0 to h3 are in the fight, and the next ones are near it)
    for (const id of who) expect(Number(id.slice(1)), id).toBeGreaterThan(5);
    for (const id of who) if (d.tasks[id]) expect([d.tasks[id].as, d.tasks[id].place[0]]).toEqual(['strike', 'e']);
    expect(Object.values(d.tasks).filter((t) => t.as === 'strike').length).toBeGreaterThan(0);
  });

  it('waits for him to come, and needs somebody who is free', () => {
    expect(design(army(his(6))).strategy?.id).not.toBe('free');
    expect(design(army([...his(), ...[5, 6, 7, 8].map((i) => man(`e${i}`, THEM, 13, 1 + i))])).strategy?.id).not.toBe('free');
    expect(design(army(his(), 7)).strategy?.id).not.toBe('free');
  });
});

describe('The refused flank', () => {
  const his = (past = 2) => [...[5, 6, 7, 8].map((y, i) => man(`e${i}`, THEM, 7, y)), ...Array.from({ length: past }, (_, i) => man(`p${i}`, THEM, 9, 1 + i))];
  const army = (foes = his(), ours = 7) => battle([...Array.from({ length: ours }, (_, i) => post(`h${i}`, 14, 4 + i)), ...foes], { objectives: [{ ...camp, x: 19, y: 8 }] });

  it('bends the end back that he comes around, the last one the furthest', () => {
    const d = design(army());
    expect(d.strategy).toMatchObject({ id: 'refuse', who: ['h0', 'h1', 'h2'] });
    expect(['h0', 'h1', 'h2'].map((id) => d.tasks[id])).toEqual([[17, 4], [16, 5], [15, 6]].map(([x, y]) => ({ place: `${x},${y}`, as: 'back' })));
    expect(d.tasks.h4).toBeUndefined();
  });

  it('is not for a line that nobody comes around, nor for a few', () => {
    expect(design(army(his(1))).strategy?.id).not.toBe('refuse');
    expect(design(army(his(), 5)).strategy?.id).not.toBe('refuse');
  });
});

describe('The diversion', () => {
  const mill = { id: 'mill', name: 'mill', x: 12, y: 0, owner: THEM, capturedBy: US };
  // seven against as many, who are too strong to go straight in: two of ours are riders
  const seven = [...[4, 5, 6, 7, 8].map((y, i) => man(`f${i}`, US, 8, y)), u('r0', US, 7, 3, RIDER), u('r1', US, 7, 9, RIDER)];
  const his = [[20, 6], [19, 5], [19, 6], [19, 7], [20, 5], [20, 7]].map(([x, y], i) => guard(`g${i}`, x, y));
  // (the mill has too many of them for the army to go there instead)
  const garrison = [[11, 0], [12, 0], [13, 0], [11, 1], [12, 1]].map(([x, y], i) => guard(`m${i}`, x, y));
  const army = (more: UnitSpec[] = [], objectives = [{ ...hill, worth: 20 }, mill]) => battle([...seven, ...his, ...garrison, ...more], { objectives });

  it('has the quickest threaten the second place, out of reach, and the others wait', () => {
    const s = army();
    const d = design(s);
    expect(d.strategy).toMatchObject({ id: 'divert', go: false });
    expect([...d.strategy!.who!].sort()).toEqual(['r0', 'r1']);
    for (const [id, t] of Object.entries(d.tasks)) expect(t.as, id).toBe(id[0] === 'r' ? 'bait' : 'reserve');
    expect(orderLine(s, US, d, true)).not.toContain('diversion');
    expect(orderWord(d, d.tasks.r0)).toBe('Threaten');
  });

  it('goes for the first place when he has sent help to the second, and still threatens that', () => {
    const s = army();
    design(s);
    Object.assign(the(s, 'r0'), { x: 9, y: 0 });
    Object.assign(the(s, 'r1'), { x: 9, y: 1 });
    for (const [i, id] of ['g3', 'g4', 'g5'].entries()) Object.assign(the(s, id), { x: 14, y: i });
    s.turn = 2;
    const d = design(s);
    expect(d.strategy).toMatchObject({ id: 'divert', go: true });
    for (const [id, t] of Object.entries(d.tasks)) expect(t.as, id).toBe(id[0] === 'r' ? 'bait' : 'take');
  });

  it('is not for an army that can go straight in, nor without a second place', () => {
    expect(design(army([9, 10, 11].map((y) => man(`o${y}`, US, 8, y)))).strategy?.id).not.toBe('divert');
    expect(design(army([], [{ ...hill, worth: 20 }])).strategy?.id).not.toBe('divert');
  });
});

describe('Letting him scatter first', () => {
  const army = (foes: [number, number][], ours = 6) => battle([...Array.from({ length: ours }, (_, i) => post(`h${i}`, 14, 4 + i)), ...foes.map(([x, y], i) => man(`e${i}`, THEM, x, y))], { objectives: [{ ...camp, x: 15, y: 6 }] });
  const together: [number, number][] = [2, 3, 4, 5, 6, 7, 8, 9].map((y) => [4, y]);

  it('waits while he comes in good order', () => {
    const d = design(army(together));
    expect(d.strategy).toMatchObject({ id: 'scatter', go: false });
    expect(Object.values(d.tasks).filter((t) => t.as === 'strike')).toEqual([]);
  });

  it('goes for those who have strayed, and for nobody else', () => {
    const s = army(together);
    design(s);
    Object.assign(the(s, 'e0'), { x: 11, y: 3 });
    Object.assign(the(s, 'e1'), { x: 11, y: 4 });
    s.turn = 2;
    const d = design(s);
    expect(d.strategy).toMatchObject({ id: 'scatter', go: true });
    const struck = Object.values(d.tasks).filter((t) => t.as === 'strike').map((t) => t.place);
    expect(struck.length).toBeGreaterThanOrEqual(3);
    expect(struck.filter((id) => id !== 'e0' && id !== 'e1')).toEqual([]);
  });

  it('is not for an army as strong as he is, nor for one that he has reached', () => {
    expect(design(army(together, 8)).strategy?.id).not.toBe('scatter');
    expect(design(army(together.map(([, y]) => [11, y]))).strategy?.id).not.toBe('scatter');
  });
});

describe('Meeting him as he comes out', () => {
  const wood = row.map((r) => `${r.slice(0, 7)}ffff${r.slice(11)}`);
  const army = (map = wood, ours = 7) => field(map, [...Array.from({ length: ours }, (_, i) => post(`h${i}`, 15, 4 + i)), ...[3, 4, 5, 6, 7, 8].map((y, i) => man(`e${i}`, THEM, 9, y))], { objectives: [{ ...camp, x: 21, y: 6 }], turnLimit: 20, firstSide: US });

  it('waits while he is in the woods', () => {
    const d = design(army());
    expect(d.strategy).toMatchObject({ id: 'edge', go: false });
  });

  it('strikes the first who come out', () => {
    const s = army();
    design(s);
    for (const id of ['e2', 'e3']) the(s, id).x = 12;
    s.turn = 2;
    const d = design(s);
    expect(d.strategy).toMatchObject({ id: 'edge', go: true });
    const struck = Object.values(d.tasks).filter((t) => t.as === 'strike').map((t) => t.place);
    expect(struck.length).toBeGreaterThanOrEqual(3);
    expect(struck.filter((id) => id !== 'e2' && id !== 'e3')).toEqual([]);
  });

  it('is not for open ground, nor for a few', () => {
    expect(design(army(row)).strategy?.id).not.toBe('edge');
    expect(design(army(wood, 3)).strategy?.id).not.toBe('edge');
  });
});

describe('Going past the strong point', () => {
  const mill = { id: 'mill', name: 'mill', x: 14, y: 0, owner: THEM, capturedBy: US };
  const strong = [[20, 6], [19, 5], [19, 6], [19, 7], [20, 5], [20, 7]].map(([x, y], i) => guard(`g${i}`, x, y));
  const army = (more: UnitSpec[] = [], ours = 7) => battle([...Array.from({ length: ours }, (_, i) => man(`f${i}`, US, 6, 2 + i)), ...strong, guard('m0', 14, 0), ...more], { objectives: [{ ...hill, worth: 40 }, { ...mill, worth: 1 }] });

  it('leaves a few before the strong place, and sends the others to the weak one', () => {
    const d = design(army());
    expect(d.main).toBe('hill');
    expect(d.strategy).toMatchObject({ id: 'past', go: true });
    expect(d.strategy!.who).toHaveLength(Math.floor(7 / PAST.share));
    for (const [id, t] of Object.entries(d.tasks)) expect([t.place, t.as], id).toEqual(d.strategy!.who!.includes(id) ? ['hill', 'reserve'] : ['mill', 'take']);
  });

  it('is not for a place that can be stormed, nor with the other one as strong', () => {
    expect(design(army([], 11)).strategy?.id).not.toBe('past');
    expect(design(army([12, 13, 15, 16].map((x) => guard(`m${x}`, x, 0)))).strategy?.id).not.toBe('past');
  });
});

describe('Appearing behind the enemy', () => {
  const his = [...[4, 5, 6, 7].map((y, i) => guard(`g${i}`, 14, y)), guard('last', 17, 6)];
  const place = { ...hill, x: 17 };
  const army = (n = 2, foes = his) => battle([...foot(6), ...riders(6, 11, n), ...foes], { objectives: [place] });

  it('sends two riders far around, while the others attack', () => {
    const d = design(army());
    expect(d.strategy).toMatchObject({ id: 'behind', go: false, who: ['r0', 'r1'] });
    for (const id of ['r0', 'r1']) {
      expect(d.tasks[id].as).toBe('bait');
      expect(Number(d.tasks[id].place.split(',')[0])).toBeGreaterThan(17);
    }
    expect(Object.entries(d.tasks).filter(([id, t]) => id[0] === 'f' && t.as === 'take')).toHaveLength(5);
  });

  it('has them strike when the others have met him', () => {
    const s = army();
    design(s);
    Object.assign(the(s, 'r0'), { x: 21, y: 6 });
    Object.assign(the(s, 'r1'), { x: 21, y: 8 });
    for (const id of ['f0', 'f1', 'f2', 'f3']) the(s, id).x = 13;
    s.turn = 2;
    const d = design(s);
    expect(d.strategy).toMatchObject({ id: 'behind', go: true });
    expect([d.tasks.r0.as, d.tasks.r1.as]).toEqual(['strike', 'strike']);
  });

  it('is not picked without the riders, nor against a few', () => {
    expect(design(army(1)).strategy?.id).not.toBe('behind');
    expect(design(army(2, his.slice(2))).strategy?.id).not.toBe('behind');
  });
});

describe('Striking him as he goes past', () => {
  // six beside his way, and one on the place
  const beside = (y = 1, n = 6) => Array.from({ length: n }, (_, i) => post(`h${i}`, 9 + i, y));
  const his = (x: number) => [5, 6, 7, 8].map((y, i) => man(`e${i}`, THEM, x, y));
  const army = (x: number, those = beside()) => battle([...those, post('at', 20, 6), ...his(x)], { objectives: [camp] });

  it('goes for those who are past, with everybody', () => {
    const d = design(army(15));
    expect(d.strategy).toMatchObject({ id: 'passing', go: true });
    const struck = Object.entries(d.tasks).filter(([, t]) => t.as === 'strike');
    expect(struck.length).toBeGreaterThanOrEqual(5);
    expect(struck.every(([id]) => id !== 'at')).toBe(true);
  });

  it('waits until he has gone past, and needs an army beside his way', () => {
    expect(design(army(8)).strategy?.id).not.toBe('passing');
    expect(design(army(15, beside(1, 3))).strategy?.id).not.toBe('passing');
  });
});

describe('Holding the crossings lightly', () => {
  const map = (ways: number[]) => row.map((r, y) => `${r.slice(0, 12)}${ways.includes(y) ? 'F' : 'w'}${r.slice(13)}`);
  const army = (ways: number[], ours = 6, over = 9) => field(map(ways), [...Array.from({ length: ours }, (_, i) => post(`h${i}`, 14, 3 + i)), man('at', US, 20, 6), ...[4, 5, 6, 7].map((y, i) => man(`e${i}`, THEM, i ? 6 : over, y))], { objectives: [camp], turnLimit: 20, firstSide: US });

  it('has one at each crossing, and half of them in the middle behind', () => {
    const d = design(army([2, 10]));
    expect(d.strategy).toMatchObject({ id: 'lightly', go: false });
    const at = Object.values(d.tasks).filter((t) => t.as === 'back').map((t) => t.place.split(',').map(Number));
    for (const y of [2, 10]) expect(at.filter(([x, v]) => x > 12 && Math.abs(x - 12) + Math.abs(v - y) <= LIGHTLY.near).length, `${y}`).toBeGreaterThanOrEqual(1);
    expect(at.filter(([x, y]) => Math.abs(x - 16) + Math.abs(y - 6) <= LIGHTLY.around)).toHaveLength(6 / LIGHTLY.share);
  });

  it('gives way to the strike at a river when somebody comes over', () => {
    const s = army([2, 10]);
    design(s);
    Object.assign(the(s, 'e0'), { x: 12, y: 2 });
    s.turn = 2;
    expect(design(s).strategy).toMatchObject({ id: 'river', go: true });
  });

  it('is not for one crossing, nor for too many, nor for a few', () => {
    expect(design(army([6])).strategy?.id).not.toBe('lightly');
    expect(design(army([1, 4, 7, 10])).strategy?.id).not.toBe('lightly');
    expect(design(army([2, 10], 5)).strategy?.id).not.toBe('lightly');
  });
});

describe('Exploiting a success', () => {
  const tired = [4, 5].map((y, i) => ({ ...man(`t${i}`, US, 10, y), hp: 40 }));
  const army = (fielded: number, his = 60, ours = [...tired, ...[6, 7, 8, 9].map((y, i) => man(`f${i}`, US, 9, y))]) => {
    const s = battle([...ours, ...[[16, 5], [16, 7], [20, 6]].map(([x, y], i) => ({ ...guard(`g${i}`, x, y), hp: his }))]);
    s.fielded[THEM] = fielded;
    return s;
  };

  it('sends the fresh ones on, and leaves the tired ones behind them', () => {
    const d = design(army(600));
    expect(d.strategy).toMatchObject({ id: 'exploit', go: true });
    for (const [id, t] of Object.entries(d.tasks)) expect(t.as, id).toBe(id[0] === 't' ? 'reserve' : 'strike');
  });

  it('needs a success, and somebody who is tired', () => {
    expect(design(army(180)).strategy?.id).not.toBe('exploit');
    expect(design(army(600, 60, foot(9))).strategy?.id).not.toBe('exploit');
  });
});

describe('Hammer and anvil', () => {
  const place = { ...hill, x: 16 };
  const his = [[16, 6], [15, 5], [15, 7], [16, 5]].map(([x, y], i) => guard(`g${i}`, x, y));
  const army = (n = 7, foes = his) => battle([...Array.from({ length: n }, (_, i) => man(`f${i}`, US, 7, 3 + i)), ...riders(7, 11, 2), ...foes], { objectives: [place] });

  it('sends the quickest to stand behind him, and the others wait', () => {
    const d = design(army());
    expect(d.strategy).toMatchObject({ id: 'anvil', go: false });
    expect([...d.strategy!.who!].sort()).toEqual(['r0', 'r1']);
    for (const [id, t] of Object.entries(d.tasks)) expect(t.as, id).toBe(id[0] === 'r' ? 'bait' : 'reserve');
    expect(orderWord(d, d.tasks.r0)).toBe('Block');
  });

  it('attacks when they are there, and they stay', () => {
    const s = army();
    design(s);
    Object.assign(the(s, 'r0'), { x: 20, y: 6 });
    Object.assign(the(s, 'r1'), { x: 20, y: 7 });
    s.turn = 2;
    const d = design(s);
    expect(d.strategy).toMatchObject({ id: 'anvil', go: true });
    for (const [id, t] of Object.entries(d.tasks)) expect(t.as, id).toBe(id[0] === 'r' ? 'bait' : 'take');
  });

  it('does not wait for them when he comes himself', () => {
    const s = army();
    design(s);
    for (const [i, id] of ['g0', 'g1', 'g2'].entries()) Object.assign(the(s, id), { x: 10, y: 4 + i });
    s.turn = 2;
    expect(design(s).strategy).toMatchObject({ id: 'anvil', go: true });
  });

  it('is not for an army that is hardly stronger, nor against a few', () => {
    expect(design(army(7, [...his, ...[[14, 5], [14, 6], [14, 7], [17, 6]].map(([x, y], i) => guard(`m${i}`, x, y))])).strategy?.id).not.toBe('anvil');
    expect(design(army(7, his.slice(0, 2))).strategy?.id).not.toBe('anvil');
  });
});

describe('Moving to our kind of ground', () => {
  const wood = row.map((r, y) => (y > 1 && y < 10 ? `${r.slice(0, 16)}ff${r.slice(18)}` : r));
  const his = (n = 4) => Array.from({ length: 6 }, (_, i) => u(`e${i}`, THEM, 3, 3 + i, i < n ? RIDER : FOOT));
  const army = (map = wood, foes = his()) => field(map, [...Array.from({ length: 6 }, (_, i) => post(`h${i}`, 14, 3 + i)), ...foes], { objectives: [{ ...camp, x: 21, y: 6 }], turnLimit: 20, firstSide: US });

  it('has the infantry go into the woods when he is strong in cavalry', () => {
    const d = design(army());
    expect(d.strategy).toMatchObject({ id: 'ground', go: false });
    const at = Object.values(d.tasks).filter((t) => t.as === 'back').map((t) => Number(t.place.split(',')[0]));
    expect(at.length).toBeGreaterThanOrEqual(GROUND.foot);
    expect(at.every((x) => x === 16 || x === 17)).toBe(true);
    expect(orderWord(d, { place: '16,3', as: 'back' })).toBe('Hold');
  });

  it('fights whoever comes up to them there, and does not only stand', () => {
    const s = army();
    design(s);
    for (const [i, id] of ['e0', 'e1'].entries()) Object.assign(the(s, id), { x: 13, y: 4 + i });
    s.turn = 2;
    const d = design(s);
    expect(d.strategy?.id).toBe('ground');
    expect(Object.values(d.tasks).filter((t) => t.as === 'strike' && ['e0', 'e1'].includes(t.place)).length).toBeGreaterThanOrEqual(2);
  });

  it('is not for open ground, nor against infantry', () => {
    expect(design(army(row)).strategy?.id).not.toBe('ground');
    expect(design(army(wood, his(1))).strategy?.id).not.toBe('ground');
  });
});

describe('Ambushing the help', () => {
  const near = { ...hill, x: 10 };
  const his = [guard('g0', 10, 6), ...[[19, 5], [19, 6], [19, 7]].map(([x, y], i) => guard(`k${i}`, x, y))];
  const army = (n = 8, foes = his) => battle([...Array.from({ length: n }, (_, i) => man(`f${i}`, US, 4, 2 + i)), ...foes], { objectives: [near] });

  it('attacks the place with a few, and has the others wait on the way to it', () => {
    const d = design(army());
    expect(d.strategy).toMatchObject({ id: 'help', go: false });
    for (const [id, t] of Object.entries(d.tasks)) {
      const waits = d.strategy!.who!.includes(id);
      expect(t.as, id).toBe(waits ? 'bait' : 'take');
      if (waits) expect(Number(t.place.split(',')[0]), id).toBeGreaterThanOrEqual(10);
    }
    expect(Object.values(d.tasks).filter((t) => t.as === 'take')).toHaveLength(2);
    expect(orderLine(army(), US, d, true)).not.toContain('ambush the help');
  });

  it('strikes the help when it comes', () => {
    const s = army();
    const { who } = design(s).strategy!;
    Object.assign(the(s, 'k0'), { x: 15, y: 5 });
    Object.assign(the(s, 'k1'), { x: 15, y: 6 });
    s.turn = 2;
    const d = design(s);
    expect(d.strategy).toMatchObject({ id: 'help', go: true });
    const struck = who!.map((id) => d.tasks[id]).filter((t) => t.as === 'strike');
    expect(struck.length).toBeGreaterThanOrEqual(3);
    expect(struck.every((t) => t.place[0] === 'k')).toBe(true);
  });

  it('is not for a place that is held in strength, nor with nobody to come', () => {
    expect(design(army(8, [...his, ...[5, 7, 8].map((y) => guard(`m${y}`, 10, y))])).strategy?.id).not.toBe('help');
    expect(design(army(8, his.slice(0, 1))).strategy?.id).not.toBe('help');
  });
});

describe('His army first', () => {
  // his army stands well off the place, and ours is too small for anything cleverer
  const his = [[14, 1], [14, 2], [15, 1]].map(([x, y], i) => guard(`g${i}`, x, y));
  const army = (more: Partial<Scenario> = {}, foes = [...his, guard('last', 20, 9)]) => battle([...Array.from({ length: 6 }, (_, i) => man(`f${i}`, US, 5, 1 + i)), ...foes], { objectives: [{ ...hill, y: 9 }], ...more });

  it('goes for the enemy and not for the place', () => {
    const d = design(army());
    expect(d.strategy).toMatchObject({ id: 'army', go: true });
    expect(Object.values(d.tasks).filter((t) => t.as === 'strike' && t.place[0] === 'g').length).toBeGreaterThanOrEqual(5);
  });

  it('is not for an army with little time, nor against one that sits on the place', () => {
    expect(design(army({ turnLimit: 9 })).strategy?.id).not.toBe('army');
    expect(design(army({}, [[20, 9], [19, 9], [20, 8], [19, 8]].map(([x, y], i) => guard(`g${i}`, x, y)))).strategy?.id).not.toBe('army');
  });
});

describe('An army with no place to take', () => {
  // two groups of his, far apart, and all of ours before the nearer one
  const two = (more = {}) => battle([...Array.from({ length: 8 }, (_, i) => man(`a${i}`, US, 8, 2 + i)), ...[[13, 2], [13, 3], [14, 2], [14, 10], [14, 11], [15, 11], [15, 10]].map(([x, y], i) => man(`e${i}`, THEM, x, y))], { objectives: [], ...more });

  it('goes for him by one of the attacks there are for a place', () => {
    const d = design(two());
    expect(d.plan).toBe('fight');
    expect(d.strategy?.id).toBe('apart');
    expect(Object.values(d.tasks).every((t) => t.as !== 'take')).toBe(true);
  });

  it('but waits for nothing while he is getting away', () => {
    const d = design(two({ exit: { side: THEM, tiles: [{ x: 23, y: 6 }], units: [] } }));
    expect(d.strategy?.id).not.toBe('apart');
  });
});

describe('The advance guard', () => {
  const army = (behind = 2, n = 8) => battle([man('a0', US, 9, 3), man('a1', US, 9, 4), ...Array.from({ length: n - 2 }, (_, i) => man(`b${i}`, US, behind, 3 + i)), ...[2, 3, 4, 5, 6].map((y, i) => man(`e${i}`, THEM, 17, y))], { objectives: [] });

  it('has those in front hold, and the others gather to one side of them', () => {
    const d = design(army());
    expect(d.strategy).toMatchObject({ id: 'guard', go: false });
    expect(d.strategy!.who).toEqual(expect.arrayContaining(['a0', 'a1']));
    for (const [id, t] of Object.entries(d.tasks)) expect(t.as, id).toBe(d.strategy!.who!.includes(id) ? 'back' : 'bait');
    for (const [id, t] of Object.entries(d.tasks)) if (t.as === 'bait') expect(Number(t.place.split(',')[1]), id).toBeGreaterThanOrEqual(5);
  });

  it('attacks when they are there', () => {
    const s = army();
    const { at, who } = design(s).strategy!;
    s.units.filter((v) => v.side === US && !who!.includes(v.id)).forEach((v, i) => Object.assign(v, { x: at!.x - 1 + (i % 3), y: at!.y + Math.floor(i / 3) }));
    s.turn = 2;
    expect(design(s).strategy).toMatchObject({ id: 'guard', go: true });
  });

  it('is not for an army that is together already, nor for a few', () => {
    expect(design(army(8)).strategy?.id).not.toBe('guard');
    expect(design(army(2, 5)).strategy?.id).not.toBe('guard');
  });
});

describe('Mobile defense', () => {
  const army = (foes: [number, number][], more: Partial<Scenario> = {}, ours = 6) =>
    battle([...Array.from({ length: ours }, (_, i) => post(`h${i}`, 14, 2 + i)), ...foes.map(([x, y], i) => man(`e${i}`, THEM, x, y))], { objectives: [camp], ...more });
  const far: [number, number][] = [2, 3, 4, 5, 6, 7, 8].map((y) => [6, y]);

  it('holds half of them back behind the others', () => {
    const s = army(far);
    const d = design(s);
    expect(d.strategy).toMatchObject({ id: 'mobile', go: false });
    expect(d.strategy!.who).toHaveLength(6 / MOBILE.share);
    for (const id of d.strategy!.who!) {
      expect(d.tasks[id].as).toBe('back');
      expect(Number(d.tasks[id].place.split(',')[0])).toBeGreaterThan(14);
    }
    expect(Object.keys(d.tasks)).toHaveLength(6 / MOBILE.share);
  });

  it('strikes with everybody once a part of him has come forward', () => {
    const s = army(far);
    design(s);
    Object.assign(the(s, 'e0'), { x: 12, y: 4 });
    Object.assign(the(s, 'e6'), { x: 12, y: 8 });
    s.turn = 2;
    const d = design(s);
    expect(d.strategy).toMatchObject({ id: 'mobile', go: true });
    const struck = Object.values(d.tasks).filter((t) => t.as === 'strike');
    expect(struck).toHaveLength(6);
    expect(new Set(struck.map((t) => t.place))).toEqual(new Set(['e0', 'e6']));
  });

  it('is not for an army with one spot to keep, nor for a stronger one', () => {
    expect(design(army(far, { objectives: [{ ...camp, x: 15, y: 5 }] })).strategy?.id).not.toBe('mobile');
    expect(design(army(far.slice(0, 5))).strategy?.id).not.toBe('mobile');
  });
});

describe('Drawing the defenders off', () => {
  // six on foot against four around the hill, who are too strong for the half that waits
  const guards = [[20, 6], [19, 6], [20, 5], [20, 7], [18, 7]].map(([x, y], i) => guard(`g${i}`, x, y));
  const army = (x = 13, more: Partial<Scenario> = {}) => battle([...[3, 4, 5, 6, 7, 8, 9].map((y, i) => man(`f${i}`, US, x, y)), ...guards], more);

  it('sends two out before them, and keeps the others back', () => {
    const s = army();
    const d = design(s);
    expect(d.strategy).toMatchObject({ id: 'draw', go: false });
    const out = d.strategy!.who!;
    expect(out).toHaveLength(DRAW.decoys);
    for (const [id, t] of Object.entries(d.tasks)) expect(t.as).toBe(out.includes(id) ? 'bait' : 'reserve');
    expect(orderLine(s, US, d, true)).not.toContain('draw the defenders off');
  });

  it('is not for an enemy who is caught off guard: the army goes straight in', () => {
    const lunch = (units: string[]) => design(army(13, { unready: { units, from: 1, until: 2, why: 'At lunch' } }));
    const now = lunch(['g0', 'g1', 'g2']);
    expect(now.go).toBe(true);
    expect(now.strategy?.id).not.toBe('draw');
    // one of five is no reason to hurry
    expect(lunch(['g4']).strategy?.id).toBe('draw');
  });

  it('goes in when they have left the place', () => {
    const s = army();
    design(s);
    for (const id of ['g1', 'g2', 'g3']) Object.assign(the(s, id), { x: 14, y: 1 + Number(id[1]) * 3 });
    s.turn = 2;
    const d = design(s);
    expect(d.strategy).toMatchObject({ id: 'draw', go: true });
    expect(Object.values(d.tasks).filter((t) => t.as === 'take')).toHaveLength(7);
  });

  it('is not picked by an army that is strong enough to go in, nor against works', () => {
    const strong = battle([...[3, 4, 5, 6, 7, 8, 9].map((y, i) => man(`f${i}`, US, 13, y)), ...guards.map((g) => ({ ...g, hp: 40 }))]);
    expect(design(strong).strategy?.id).not.toBe('draw');
    const dug = row.map((r, y) => (y >= 5 && y <= 7 ? `${r.slice(0, 18)}WWW${r.slice(21)}` : r));
    const s = field(dug, [...[3, 4, 5, 6, 7, 8, 9].map((y, i) => man(`f${i}`, US, 13, y)), ...guards], { objectives: [hill], turnLimit: 20, firstSide: US });
    expect(design(s).strategy?.id).not.toBe('draw');
  });

  it('tempts a general who does not see through it, but not his man on the place', () => {
    const s = army();
    const [decoy] = design(s).strategy!.who!;
    s.designs![US]!.tasks[decoy].as = 'bait';
    const at = { x: the(s, decoy).x + 1, y: the(s, decoy).y };
    expect(tempted(s, the(s, 'g1'), the(s, decoy), at)).toBe(TEMPTING);
    expect(tempted(s, the(s, 'g0'), the(s, decoy), at)).toBe(0);
    s.designs![US]!.strategy!.go = true;
    expect(tempted(s, the(s, 'g1'), the(s, decoy), at)).toBe(0);
  });
});

describe('The target of a strategy', () => {
  const s = () => battle([...[1, 2, 3, 4, 9, 10, 11].map((y) => man(`a${y}`, US, 12, y)), ...[2, 4, 6, 8, 10].map((y) => guard(`g${y}`, 14, y)), guard('last', 20, 6)]);
  const next = (over: Record<string, string>) => {
    const t = s();
    const first = design(t);
    // some rule beside the strategy has sent them after somebody else in the meantime
    for (const [id, place] of Object.entries(over)) t.designs![US]!.tasks[id] = { place, as: 'strike' };
    t.turn = 2;
    const second = design(t);
    return [first, second].map((d) => [d.strategy?.id, ...(d.strategy?.who ?? []).map((id) => d.strategy?.tasks?.[id]?.place)]);
  };

  it('stays the same when another rule has sent its units elsewhere for a turn', () => {
    const [was, is] = next({});
    expect(is).toEqual(was);
    const who = design(s()).strategy?.who ?? [];
    expect(who.length).toBeGreaterThan(0);
    for (const g of ['g4', 'g6', 'g10', 'last']) expect(next(Object.fromEntries(who.map((id) => [id, g])))[1], g).toEqual(was);
  });
});

describe('Breaking out of a ring', () => {
  const inside = [[12, 6], [12, 5], [11, 6]];
  const around = [[10, 6], [11, 5], [12, 4], [13, 5], [13, 6], [12, 7], [11, 7]];
  const ringed = (foes: number[][], more: Partial<Scenario> = {}, hp = 100) =>
    battle([...inside.map(([x, y], i) => man(`i${i}`, US, x, y)), man('far', US, 1, 1), ...foes.map(([x, y], i) => u(`r${i}`, THEM, x, y, FOOT, i === 4 ? 30 : hp)), guard('last', 20, 10)], { objectives: [{ ...hill, y: 10 }], ...more });

  it('sends everybody who is shut in at the weakest spot, and nobody else', () => {
    const s = ringed(around);
    const d = design(s);
    const at = d.breaks!.at;
    expect([...d.breaks!.who].sort()).toEqual(['i0', 'i1', 'i2']);
    for (const id of ['i0', 'i1', 'i2']) expect(d.tasks[id]).toEqual({ place: at, as: 'strike' });
    expect(manhattan(the(s, at), the(s, 'r4'))).toBeLessThanOrEqual(BREAKOUT.spot);
    expect(d.tasks.far).not.toMatchObject({ as: 'strike' });
    expect(orderLine(s, US, d)).toContain('3 to break out');
  });

  it('is not for units with a gap to go by, for the stronger ones, nor for those with a place to keep', () => {
    expect(design(ringed(around.slice(1))).breaks).toBeUndefined();
    expect(design(ringed(around, {}, 15)).breaks).toBeUndefined();
    expect(design(ringed(around, { objectives: [{ ...hill, y: 10 }, { id: 'camp', name: 'camp', x: 12, y: 6, owner: US, capturedBy: THEM }] })).breaks).toBeUndefined();
  });

  it('leaves everybody at his orders in historical mode', () => {
    const s = ringed(around);
    s.asOrdered = true;
    expect(design(s).breaks).toBeUndefined();
  });
});

describe('An army that has to have all its places', () => {
  it('goes for them all, and has a strategy for the main one', () => {
    const farm = { id: 'farm', name: 'farm', x: 3, y: 12, owner: THEM, capturedBy: US };
    const s = battle([...foot(9), ...riders(8, 1), man('f9', US, 3, 10), ...line(13)], { objectives: [{ ...hill, worth: 20 }, farm], needsAll: [US] });
    const d = design(s);
    expect(d.main).toBe('hill');
    expect(d.tasks.f9).toEqual({ place: 'farm', as: 'take' });
    expect(d.strategy).toBeDefined();
  });
});

describe('The massed battery', () => {
  const [GUN] = ROSTER_ORDER.filter((k) => UNIT_STATS[k].guns && isFinite(TERRAIN.plain.cost[k]));
  const guns = (x: number, n = 2) => [0, 1].slice(0, n).map((i) => u(`gun${i}`, US, x, 5 + i * 2, GUN));
  const six = (x: number) => [...foot(x), man('f5', US, x, 9)];
  const his = (hp = 100) => [5, 6, 7].map((y, i) => ({ ...guard(`g${i}`, 18, y), hp }));
  /** Works in front of the hill, and the armies near them. */
  const works = row.map((r, y) => (y >= 5 && y <= 7 ? `${r.slice(0, 18)}W${r.slice(19)}` : r));
  const dug = (units: UnitSpec[], map = works) => field(map, units, { objectives: [hill], turnLimit: 20, firstSide: US, routThreshold: { [US]: 0, [THEM]: 0 } as Record<Side, number> });

  it('has all the guns fire at one enemy, and holds the others back', () => {
    const s = dug([...six(10), ...guns(12), ...his()]);
    const d = design(s);
    expect(d.strategy).toMatchObject({ id: 'battery', go: false });
    expect(d.tasks.gun0).toEqual({ place: expect.stringMatching(/^g\d$/), as: 'strike' });
    expect(d.tasks.gun1).toEqual(d.tasks.gun0);
    for (const { id } of six(10)) expect(d.tasks[id].as).toBe('back');
    // and that is whom they hit, from a distance
    const mark = d.tasks.gun0.place;
    for (let t = 0; t < 2; t++) {
      turn(s);
      endTurn(s);
      endTurn(s);
    }
    const hurt = s.units.filter((v) => v.side === THEM && v.hp < 100).map((v) => v.id);
    expect(hurt).toContain(mark);
    for (const g of ['gun0', 'gun1']) expect(manhattan(the(s, g), the(s, mark))).toBeGreaterThan(1);
  });

  it('sends the strongest in once the spot is worn, and the guns fire on', () => {
    const s = dug([...six(12), ...guns(16), ...his(BATTERY.worn)]);
    const d = design(s);
    expect(d.strategy).toMatchObject({ id: 'battery', go: true });
    const at = d.tasks.gun0.place;
    expect(d.tasks.gun1).toEqual({ place: at, as: 'strike' });
    expect(six(12).filter(({ id }) => d.tasks[id].as === 'strike' && d.tasks[id].place === at)).toHaveLength(BATTERY.wave);
  });

  it('is not picked with one gun, with guns too far away, or by an army that is near already', () => {
    const of = (units: UnitSpec[], map = works) => design(dug([...units, ...his()], map)).strategy?.id;
    expect(of([...six(10), ...guns(12)])).toBe('battery');
    expect(of([...six(10), ...guns(12, 1)])).not.toBe('battery');
    expect(of([...six(2), ...guns(1)])).not.toBe('battery');
    expect(of([...six(10), ...guns(12), man('near', US, 18 - BATTERY.apart, 6)])).not.toBe('battery');
    const short = dug([...six(10), ...guns(12), ...his()]);
    short.scenario.turnLimit = BATTERY.left;
    expect(design(short).strategy?.id).not.toBe('battery');
    // nor against a line in the open
    expect(of([...six(10), ...guns(12)], row)).not.toBe('battery');
  });
});

describe('Cavalry takes the guns', () => {
  const [GUN] = ROSTER_ORDER.filter((k) => UNIT_STATS[k].guns && isFinite(TERRAIN.plain.cost[k]));
  const gun = { ...guard('gun', 12, 6), type: GUN };
  const two = riders(9, 3).slice(0, 2);
  const behind = [man('f0', US, 9, 6), man('f1', US, 9, 7)];

  it('sends the riders at the guns, and foot behind them, and the guns are lost', () => {
    const s = battle([...two, ...behind, man('f2', US, 2, 6), gun, guard('last', 19, 6)]);
    const d = design(s);
    expect(d.strategy).toMatchObject({ id: 'charge', go: true });
    for (const { id } of [...two, ...behind]) expect(d.tasks[id], id).toEqual({ place: 'gun', as: 'strike' });
    expect(d.tasks.f2.as).toBe('take');
    turn(s);
    expect(s.units.find((v) => v.id === 'gun')?.hp ?? 0).toBeLessThan(60);
  });

  it('is not picked without foot behind them, with one rider, against works, or against a strong guard', () => {
    const works = row.map((r, y) => (y === 6 ? `${r.slice(0, 12)}W${r.slice(13)}` : r));
    const of = (units: UnitSpec[], map = row) => design(field(map, [...units, guard('last', 19, 6)], { objectives: [hill], turnLimit: 20, firstSide: US, routThreshold: { [US]: 0, [THEM]: 0 } as Record<Side, number> })).strategy?.id;
    expect(of([...two, ...behind, gun])).toBe('charge');
    const far = man('f0', US, 12 - CHARGE.behind - 1, 6);
    expect(of([...two, far, gun, guard('g0', 13, 6)])).not.toBe('charge');
    // guns that nobody guards they take alone
    expect(of([...two, far, gun])).toBe('charge');
    expect(of([two[0], ...behind, gun])).not.toBe('charge');
    expect(of([...two, ...behind, gun], works)).not.toBe('charge');
    expect(of([...two, ...behind, gun, ...[4, 5, 7, 8].map((y, i) => guard(`g${i}`, 12, y))])).not.toBe('charge');
  });

  it('does not make a failure of what it breaks off', () => {
    const after = (id: string) => {
      const s = battle([...two, ...behind, gun, guard('last', 19, 6)]);
      s.turn = 3;
      s.designs = { [US]: { turn: 2, plan: 'take', main: 'hill', go: true, since: 1, sent: 0, tasks: {}, strategy: { id, go: true, since: 1 }, ran: { id: 'middle', place: 'hill' } } };
      nextAIAction(s);
      return s.designs[US]!.failed;
    };
    expect(after('charge')).toBeUndefined();
    expect(Object.values(after('oblique') ?? {})).toEqual([1]);
  });
});

describe('Seizing the heights', () => {
  /** Hills in the middle of an open field, at 9 to 11, and two armies on either side that only have to beat each other. */
  const ground = row.map((r, y) => (y >= 5 && y <= 7 ? `${r.slice(0, 9)}hhh${r.slice(12)}` : r));
  const his = [0, 1, 2, 3, 4].map((i) => man(`e${i}`, THEM, 21, 4 + i));
  const [GUN] = ROSTER_ORDER.filter((k) => UNIT_STATS[k].guns && isFinite(TERRAIN.plain.cost[k]));
  const meet = (units: UnitSpec[], more: Partial<Scenario> = {}, map = ground) => field(map, units, { objectives: [], annihilation: { ordersEnd: 20 }, turnLimit: 20, firstSide: US, routThreshold: { [US]: 0, [THEM]: 0 } as Record<Side, number>, ...more });
  const isHill = (place: string) => ground[Number(place.split(',')[1])][Number(place.split(',')[0])] === 'h';

  it('sends the foot up the hills, and holds everybody else near them, the guns too', () => {
    const s = meet([...foot(3), ...riders(3, 11), u('gun', US, 2, 6, GUN), ...his]);
    const d = design(s);
    expect([d.plan, d.go, d.strategy?.id, d.strategy?.go]).toEqual(['fight', false, 'heights', false]);
    expect(orderLine(s, US, d)).toContain('take the high ground. Strategy: seize the heights');
    for (const { id } of foot(3)) expect([d.tasks[id].as, isHill(d.tasks[id].place)], id).toEqual(['back', true]);
    for (const id of ['r0', 'r1', 'r2', 'gun']) expect([d.tasks[id].as, isHill(d.tasks[id].place)], id).toEqual(['back', false]);
    const spots = Object.values(d.tasks).map((t) => t.place);
    expect(new Set(spots).size).toBe(spots.length);
  });

  it('gets there, and goes down when the enemy comes, or when he has waited long enough', () => {
    const s = meet([...foot(3), ...his.map((e) => ({ ...e, order: { kind: 'hold' as const, radius: 0 } }))]);
    let up = 0;
    let gone = 0;
    for (let t = 1; t <= 9 && !gone; t++) {
      turn(s);
      if (s.designs![US]!.go) gone = t;
      else up = Math.max(up, s.units.filter((v) => v.side === US && ground[v.y][v.x] === 'h').length);
      endTurn(s);
      endTurn(s);
    }
    expect(up).toBeGreaterThanOrEqual(3);
    expect(gone).toBeGreaterThan(1);
    const near = meet([...[0, 1, 2].map((i) => man(`f${i}`, US, 9 + i, 6)), man('e', THEM, 21, 6)]);
    design(near);
    Object.assign(the(near, 'e'), { x: 14, y: 6 });
    near.turn = 2;
    const d = design(near);
    expect([d.go, d.strategy?.go, d.tasks.f0.as]).toEqual([true, true, 'fight']);
  });

  it('is not picked without hills, once the enemy is near or nearer to them, or when an army is getting away', () => {
    expect(design(meet([...foot(3), ...his])).strategy?.id).toBe('heights');
    expect(design(meet([...foot(3), ...his], {}, row)).strategy).toBeUndefined();
    expect(design(meet([...foot(3), ...his.slice(1), man('e0', THEM, 5, 6)])).strategy).toBeUndefined();
    expect(design(meet([...foot(3), ...his.map((e) => ({ ...e, x: 15 }))])).strategy).toBeUndefined();
    expect(design(meet([...foot(3).slice(0, 2), ...his])).strategy).toBeUndefined();
    expect(design(meet([...foot(3), ...his], { annihilation: { ordersEnd: 0 } })).strategy).toBeUndefined();
    expect([10, 11].map((turnLimit) => design(meet([...foot(3), ...his], { turnLimit })).strategy?.id)).toEqual([undefined, 'heights']);
    // he is too near to one of us, though not to the hills
    const edge = (x: number) => design(meet([...foot(3), man('last', US, 3, 12), ...his, man('e9', THEM, x, 12)])).strategy?.id;
    expect([edge(3 + HEIGHTS.apart), edge(18)]).toEqual(['guard', 'heights']);
    // behind us, away from the enemy
    expect(design(meet([...foot(14), ...his])).strategy).toBeUndefined();
    expect(design(meet([...foot(3), ...his], { exit: { side: THEM, x: 23, y: 6, units: 1 } as unknown as Scenario['exit'] })).strategy).toBeUndefined();
  });
});

describe('The rest of the commander', () => {
  const camp2 = { id: 'camp', name: 'camp', x: 5, y: 6, owner: US, capturedBy: THEM };
  const holding = (posts: [number, number][]) => posts.map(([x, y], i): UnitSpec => ({ ...man(`h${i}`, US, x, y), order: { kind: 'hold', radius: 0 } }));
  const guards = holding([[6, 5], [6, 7], [5, 4]]);

  it('sends all it needs after one lone enemy, but not two groups that leave the place to a third', () => {
    const struck = (posts: [number, number][], foes: [number, number, number][]) => {
      const { tasks } = design(battle([...holding(posts), ...foes.map(([x, y, hp], i) => ({ ...man(`e${i}`, THEM, x, y), hp }))], { objectives: [camp2] }));
      return posts.map((_, i) => tasks[`h${i}`]).filter((t) => t?.as === 'strike').map((t) => t.place);
    };
    expect(struck([[6, 5], [6, 7], [5, 4]], [[6, 2, 100]])).toEqual(['e0', 'e0', 'e0']);
    const two = struck([[6, 3], [9, 4], [6, 7], [4, 3], [9, 9], [8, 4], [7, 8]], [[15, 2, 100], [16, 4, 40], [4, 2, 40], [5, 11, 100], [14, 4, 100]]);
    expect(two).toHaveLength(2);
    expect(new Set(two).size).toBe(1);
  });

  it('gives a unit that comes later in the turn a task without touching the plan that is there', () => {
    const s = battle([...guards, man('e0', THEM, 16, 6)], { objectives: [camp2] });
    nextAIAction(s);
    const before = s.designs![US]!;
    const copy = structuredClone(before);
    s.units.push({ ...structuredClone(the(s, 'h0')), id: 'late', x: 1, y: 1 });
    nextAIAction(s);
    expect(before).toEqual(copy);
    expect(s.designs![US]!.tasks.late).toEqual({ place: '', as: 'post' });
  });

  it('reads a spot on the map only from two whole numbers', () => {
    const s = battle([...guards, man('e0', THEM, 16, 6)], { objectives: [camp2] });
    expect(spotOf(s, '4,7')).toEqual({ x: 4, y: 7 });
    expect(spotOf(s, 'camp')).toEqual({ x: 5, y: 6 });
    for (const odd of [',5', '5,', ',', '-1,2', '1,2,3', '1.5,2', 'x,y', '']) expect(spotOf(s, odd), odd).toBeNull();
  });
});

describe('STRATEGIES.md and the game', () => {
  it('agree on which ones are chosen first', () => {
    const [, said] = /\*\*Traps and fighting withdrawals are chosen first:\*\* ([^.]*)\./.exec(readFileSync('STRATEGIES.md', 'utf8'))!;
    const [start, moment] = said.split(', and also ');
    // (the river strike goes by a shorter name there)
    const name = (s: (typeof STRATEGIES)[number]) => (s.id === 'river' ? 'a strike at a river crossing' : s.name);
    for (const s of STRATEGIES) expect([start.includes(name(s)), moment.includes(name(s))], s.name).toEqual([s.early === 'start', s.early === 'moment']);
  });

  const book = readFileSync('STRATEGIES.md', 'utf8').replace(/\r\n/g, '\n');

  it('have the same strategies', () => {
    const inGame = book.slice(book.indexOf('\n## In the game\n'), book.indexOf('\n## For part of an army\n'));
    expect([...inGame.matchAll(/^### (.+)$/gm)].map((m) => m[1].toLowerCase())).toEqual(STRATEGIES.map((s) => s.name));
  });

  it.each([
    `an attack on its front does ${LOOKS_SOFT} times the usual damage. It really does ${Math.round(GIVE_CUT * 100)}% less`,
    `such an attack is worth ${TEMPTING} points more to him`,
    `after ${USUAL.patience + LONGER} turns of waiting at most`,
    `at least ${FLANK.riders} units of cavalry and ${FLANK.pinners} on foot`,
    `an enemy within ${AROUND} tiles of the place`,
    `a ${['', '', 'half', 'third', 'quarter'][FLANK.pinned]} of the enemy line, by strength`,
    `a tile within ${FLANK.near} of an enemy counts as ${FLANK.way.near} tiles longer, ${FLANK.way.pinned} if that enemy is pinned, and the enemy's own tile ${FLANK.way.on}`,
    `a tile past the other end counts as ${FLANK.way.other} tiles longer. Only an army ${FLANK.both} times as strong as the enemy line goes around both`,
    `the enemy has at least ${CREST.guns} guns and no fewer than we have, at least ${CREST.foot} of our free infantry units have a hill within ${CREST.hill} tiles of their posts to stand behind, and no enemy is within ${CREST.clear} tiles`,
    `the enemies within ${CREST.near} tiles of the hills, no more than ${CREST.pack} on the same one`,
    `at least ${CROSS.army} attacking units, no more than a ${['', '', 'half', 'third', 'quarter'][CROSS.over]} of our army on the enemy's side`,
    `at least two bridges or fords, ${CROSS.apart} tiles or more apart`,
    `the weakest enemies within ${CROSS.guards} tiles`,
    `a ${['', '', 'half', 'third', 'quarter'][CROSS.share]} of the attacking units, those closest to the other crossing`,
    `about ${CROSS.shows} tiles in front of it`,
    `the others are ${CROSS.odds} times as strong as the enemies within ${CROSS.guards} tiles of the crossing`,
    `up to ${CROSS.holds} tiles beyond the crossing`,
    `a defender with a city wall, at least ${SHIFTS.foot} infantry units`,
    `with ${SHIFTS.worn} health or less, for one with at least ${SHIFTS.gain} more that is no more than ${SHIFTS.turns} turns away`,
    `no more than a ${['', '', 'half', 'third', 'quarter'][SHIFTS.share]} of those on the wall in one turn`,
    `about ${SHIFTS.behind} tiles from the enemy`,
    `at least ${CENTER.army} attacking units with fewer than ${FLANK.riders} cavalry units (with more, pin and flank is better), at least ${CENTER.least} times as strong as the whole enemy line, against a line at least ${CENTER.long} tiles long`,
    `Only enemies within ${CENTER.apart} tiles of another one count as the line`,
    `at least as strong as the enemies, who average more than ${CENTER.worn} health`,
    `the ${['', '', 'half', 'third', 'quarter'][CENTER.wing]} of the army closest to the end`,
    `the strongest ${['', '', 'half', 'third', 'quarter'][CENTER.middle]} of the others`,
    `at least ${WINGS.army} attacking units against a line of at least ${WINGS.line}`,
    `at least ${WINGS.best} times as good as that at either end`,
    `a ${['', '', 'half', 'third', 'quarter'][WINGS.share]} of the attacking units, at least 2: the weakest on foot. They come up to ${WINGS.waits} tiles from the enemy`,
    `is on its side, no more than ${WINGS.pack} on the same unit`,
    `one end averages ${WINGS.worn} health or less`,
    `at least ${FREE.units} of our free units at one end of it, or at both, have no enemy within ${FREE.clear} tiles. Together those are at least a ${['', '', 'half', 'third', 'quarter'][FREE.part]} as strong`,
    `at least ${['', '', 'half', 'third', 'quarter'][FREE.met]} of the enemy line, by strength, is within ${FREE.busy} tiles of our line`,
    `up to ${FREE.reach} tiles away, no more than ${FREE.pack} on the same one. The rest of the line holds`,
    `at least ${REFUSE.foot} infantry units, and at least ${REFUSE.past} enemy units within ${REFUSE.near} tiles of one end of it are past that end, by at least ${REFUSE.by} tile`,
    `the last ${REFUSE.bends} infantry units at that end`,
    `at least ${DIVERT.army} attacking units, and a second objective to take that is at least ${DIVERT.away} tiles from the first. The army is at least ${DIVERT.rest} times as strong as the enemy line, but the real attack isn't yet ${DIVERT.odds} times`,
    `a ${['', '', 'half', 'third', 'quarter'][DIVERT.share]} of the army, at least ${DIVERT.least} units`,
    `they show themselves ${DIVERT.shows} tiles from the second objective, and keep ${DIVERT.clear} tiles away`,
    `at least ${SCATTER.force} units that can be spared, and at least ${SCATTER.foes} enemy units. Our line is weaker than the enemy's, but at least ${SCATTER.least} times as strong. No enemy is within ${SCATTER.met} tiles`,
    `an enemy within ${SCATTER.reach} tiles who, together with everybody within ${SCATTER.near} tiles of him, makes up no more than a ${['', '', 'half', 'third', 'quarter'][SCATTER.part]} of the enemy line`,
    `are ${SCATTER.odds} times as strong as they are. Until then everybody stays at his post`,
    `at least ${EDGE.force} units that can be spared, most of them posted in the open, and at least half as strong as the enemy line. At least ${['', '', 'half', 'a third'][EDGE.inside]} of the enemy line is in woods, on hills or on other ground that slows some kind of unit down, the nearest of it within ${EDGE.near} tiles`,
    `some have come out within ${EDGE.reach} tiles of us, and we are ${EDGE.odds} times as strong as those`,
    `at least ${PAST.army} attacking units, less than ${PAST.odds} times as strong as the enemies within ${PAST.holds} tiles of the main objective. There is another objective to take at least ${PAST.away} tiles from it`,
    `a ${['', '', 'half', 'third', 'quarter'][PAST.share]} of the army, the units closest to the main objective`,
    `at least ${BEHIND.army} attacking units, at least ${BEHIND.riders} of them cavalry, against at least ${BEHIND.foes} enemy units, with room on the map ${BEHIND.far} tiles behind the objective`,
    `within ${BEHIND.there} tiles of the spot behind the objective, and at least ${BEHIND.met} of the others are within ${BEHIND.near} tiles of an enemy`,
    `at least ${PASSING.force} units that can be spared, all posted at least ${PASSING.aside} tiles from the objectives they keep, and at least half as strong as the enemy line. At least a ${['', '', 'half', 'third', 'quarter'][PASSING.part]} of the enemy line`,
    `an enemy within ${PASSING.reach} tiles of those units who is closer to one of our objectives`,
    `at least ${LIGHTLY.force} units that can be spared, and ${LIGHTLY.ways} or ${LIGHTLY.most} crossings`,
    `the unit posted nearest to it, on our side and within ${LIGHTLY.near} tiles`,
    `at most ${EXPLOIT.left * 100}% of his army left, and less of it than we have of ours. At least ${EXPLOIT.fresh} of our attacking units have at least ${EXPLOIT.health} health`,
    `at least ${EXPLOIT.odds} times as strong as the enemy line, and stronger than his own fresh units`,
    `at least ${ANVIL.army} attacking units, ${ANVIL.odds} times as strong as the enemy line of at least ${ANVIL.foes} units`,
    `half of the anvil is within ${ANVIL.there} tiles of that spot`,
    `at least ${BEASTS.throwers} of our attacking units can throw or shoot and aren't on horses, against at least ${BEASTS.least} elephants, one of them within ${BEASTS.reach} tiles`,
    `at least ${GROUND.foot} infantry units that can be spared, less than half of them posted on ground that slows horses or guns down, and enough such ground within ${GROUND.near} tiles`,
    `Cavalry makes up at least a ${['', '', 'half', 'third', 'quarter'][GROUND.riders]} of the enemy line, and is at least ${GROUND.odds} times as strong as ours. No enemy is within ${GROUND.clear} tiles`,
    `at least ${HELP_COMES.army} attacking units. The enemies within ${HELP_COMES.holds} tiles of the objective are few: the army is ${HELP_COMES.odds * 2} times as strong as they are. At least ${['', '', 'half', 'a third'][HELP_COMES.part]} of the enemy line is beyond the objective, seen from us, and within ${HELP_COMES.far} tiles`,
    `an enemy who doesn't hold the objective is within ${HELP_COMES.met} tiles of that spot`,
    `at least ${ARMY.army} attacking units, ${ARMY.odds} times as strong as the enemy line, and at least ${ARMY.left} turns left. More than half of the enemy line is in the open and more than ${ARMY.holds} tiles from the objective`,
    `with fewer than ${ARMY.last} turns left`,
    `at least ${GUARD.army} units, the first within ${GUARD.near} tiles of the enemy but not within ${GUARD.met}, and the last at least ${GUARD.strung} tiles farther from him than the first. At least ${GUARD.left} turns are left`,
    `gather ${GUARD.side} tiles to one side of them`,
    `${GUARD.up * 100}% of the others are within ${GUARD.there} tiles of that spot`,
    `goes to the nearest wall or house, no more than ${INSIDE.near} tiles away`,
    `at least ${HOOK.riders} cavalry units and at least ${HOOK.more} more than we have, and our line has at least ${HOOK.foot} infantry units`,
    `a ${['', '', 'half', 'third', 'quarter'][HOOK.share]} of the infantry, the strongest free units, at least 2 and no more than ${HOOK.most}`,
    `about ${HOOK.behind} tiles behind that end`,
    `enemy cavalry is within ${HOOK.near} tiles of that end or of the reserve`,
    `no more than ${HOOK.pack} on the same unit`,
    `with infantry units of ours within ${GAP.near} tiles on both sides of him, and he has no more than ${GAP.most} units there`,
    `The units that go for him are ${GAP.odds} times as strong as those in the gap`,
    `up to ${GAP.pack} units within ${GAP.near} tiles altogether`,
    `at least ${ECHELON.army} attacking units with fewer than ${FLANK.riders} cavalry units, at least ${ECHELON.least === 0.5 ? 'half' : ECHELON.least} as strong as the whole enemy line, against a line at least ${ECHELON.long} tiles long`,
    `within ${ECHELON.met} tiles of an enemy, one more part goes in each turn`,
    `within ${ECHELON.reach} tiles of the part, counting those next to him, and no more than ${ECHELON.pack} units on the same enemy`,
    `${ECHELON.parts} turns after the first part has met the enemy`,
    `at least ${HOLLOW.army} attacking units, against a line of at least ${HOLLOW.line} in which most of the middle third is at least ${HOLLOW.deep} tiles further back`,
    `the last unit there and those within ${HOLLOW.wing} tiles of it, no more than ${HOLLOW.pack} on the same one`,
    `waits about ${HOLLOW.waits} tiles from the enemy`,
    `the enemies at one of the ends average ${HOLLOW.worn} health or less`,
    `at least ${HEIGHTS.foot} units on foot ordered to attack, no enemy within ${HEIGHTS.apart} tiles of any of our attacking units, and at least ${HEIGHTS.hills} hill tiles within ${HEIGHTS.around} tiles of each other that our infantry can reach within ${HEIGHTS.turns} turns and before any enemy, with no enemy within ${HEIGHTS.near} tiles of the middle one`,
    `at least ${HEIGHTS.left} turns left`,
    `wait within ${HEIGHTS.behind} tiles of them, not in front`,
    `an enemy is within ${HEIGHTS.near} tiles of those hills, or within ${HEIGHTS.met} tiles of any of our units. The wait limit counts from when ${HEIGHTS.up === 0.5 ? 'half' : HEIGHTS.up} of the hill tiles we want are taken`,
    `at least ${CHARGE.riders} cavalry units that can reach the same battery this turn, and at least 1 infantry unit within ${CHARGE.behind} tiles of it`,
    `at least ${CHARGE.odds} times as strong as the enemies within ${CHARGE.guard} tiles of the guns`,
    `${CHARGE.most} units at most, and the ${CHARGE.foot} closest infantry units`,
    `at least ${BATTERY.works} enemies in fortifications within ${BATTERY.near} tiles of the place, at least ${BATTERY.guns} guns that go along with the attack, at least ${BATTERY.army} other attacking units with no enemy within ${BATTERY.apart} tiles of any of them, and a target the guns can fire at within ${BATTERY.turns} turns`,
    `he and the enemies next to him average ${BATTERY.worn} health or less`,
    `about ${BATTERY.waits} tiles from the enemy, next to the guns`,
    `It needs at least ${BATTERY.left} turns left`,
    `the ${BATTERY.wave} strongest units on foot attack that spot`,
    `a stretch with ${RING.soon} strength or less left`,
    `no more than ${RING.turns} turns away, and at most ${RING.each} units for each tile`,
    `at least ${NARROWS.odds} times as strong as ours, and every route from his units to the objectives we defend goes through a gap of ${NARROWS.width} tiles at most, at least ${NARROWS.away} tiles from those objectives`,
    `at least ${NARROWS.ranks} free units for each tile of the gap`,
    `at least ${MOBILE.force} free units, a line ${MOBILE.least} to ${MOBILE.most} times as strong as the enemy's and on average at least as fast as his, and no enemy within ${MOBILE.clear} tiles`,
    `with ${MOBILE.open} star of cover at most, and on average more than ${MOBILE.front} tiles in front`,
    `the ${['', '', 'half', 'third', 'quarter'][MOBILE.share]} of the free units that is fastest`,
    `They wait ${MOBILE.behind} tiles behind their posts`,
    `an enemy is within ${MOBILE.pushed} tiles of one of them, and then fall back ${MOBILE.gives} tiles together`,
    `a ${['', '', 'half', 'third', 'quarter'][MOBILE.part]} of the enemy line, by strength, is within ${MOBILE.into} tiles of the posts in front, and the strikers are ${MOBILE.odds} times as strong`,
    `that part first, no more than ${MOBILE.pack} on the same enemy`,
    `at least ${DRAW.army} attacking units, less than ${DRAW.most} times as strong as the whole enemy line, and at least ${DRAW.least} enemies within ${DRAW.guards} tiles of the place`,
    `our waiting units aren't ${DRAW.odds} times as strong`,
    `the ${DRAW.decoys} fastest units`,
    `show themselves ${DRAW.shows} tiles from the enemy, away from our other units, and run once an enemy is within ${DRAW.chased} tiles`,
    `the ${['', '', 'half', 'third', 'quarter'][DRAW.share]} of the army closest to the place`,
    `the same ${TEMPTING} points more to him, except for his unit on the objective itself`,
    `at least ${BREAKOUT.group} units that are shut in together and weaker than the enemies around them. Shut in means that every way out ends at an enemy or at ground they can't cross before it is ${BREAKOUT.clear} tiles from every enemy`,
    `within ${BREAKOUT.place} tiles of an objective they defend, or next to one they are about to take`,
    `the least strength within ${BREAKOUT.spot} tiles of him`,
    `goes on for as long as our free units are ${['', 'as strong'][RIVER.still]} as the enemies who are across`,
    `the whole enemy line is across and holds ${RIVER.crossings} crossings`,
    `within ${FLANK.apart} tiles of each other (each extra tile costs ${FLANK.straying} points)`,
    `who isn't next to it ${FLANK.early} points lower`,
    `${DARES_TOGETHER} points of danger for every 100 health, where a lone unit only dismounts at ${DARES} or less`,
    `at least ${MIDDLE.wedge + MIDDLE.riders} attacking units, ${MIDDLE.riders} of them cavalry outside the assault group of ${MIDDLE.wedge}`,
    `the ${MIDDLE.wedge} are ${MIDDLE.odds} times as strong as an enemy and those within ${MIDDLE.stretch} tiles of him`,
    `at that spot average ${MIDDLE.worn} health or less`,
    `the ${MIDDLE.bait} lightest cavalry units set off`,
    `more than ${LURE.apart} tiles away from its infantry`,
    `${LURE.pack} units for each, and more the more he outnumbers the enemy, if they are within ${LURE.reach} tiles`,
    `at least ${OBLIQUE.army} attacking units, no more than ${OBLIQUE.most} times as strong as the whole enemy line, against a line at least ${OBLIQUE.long} tiles long`,
    `The attacking half is ${OBLIQUE.odds} times as strong as the end of his line: the last unit there and those within ${OBLIQUE.end} tiles of it`,
    `at that end average ${OBLIQUE.worn} health or less`,
    `in two groups of ${APART.group} units or more with at least ${APART.gap} tiles between them`,
    `no more than ${APART.detour} tiles farther from us than the place is, and our main force is ${APART.odds} times as strong`,
    `one unit in ${APART.screen}, those closest to the farther group`,
    `attack the closer group, no more than ${APART.pack} on the same enemy`,
    `has lost a ${['', '', 'half', 'third', 'quarter'][STOP.lost]} of its army, and has a line no more than ${STOP.odds} times as strong as the enemy's`,
    `at least ${ANCHOR.foot} units on foot in the line and at least ${ANCHOR.riders} free cavalry units`,
    `within ${ANCHOR.near} tiles of the map edge, or of water or rock that cavalry can't cross`,
    `at least ${TURNING.army} attacking units, and a second objective to take that is at least ${TURNING.away} tiles from the first`,
    `a ${['', '', 'half', 'third', 'quarter'][TURNING.share]} of the army, is ${TURNING.odds} times as strong as the enemies within ${TURNING.around} tiles of the second objective, and the rest are at least ${TURNING.rest} times as strong`,
    `within ${TURNING.around} tiles of the second objective, or has an enemy within ${TURNING.met} tiles`,
    `has failed ${['', 'once', 'twice'][TRIES]} at the same place`,
    `the best cover within ${BEING.refuge} tiles of the army, at least ${BEING.cover} stars, more than ${BEING.near} tiles from any enemy`,
    `none of his own within ${BEING.alone} tiles is attacked by up to ${BEING.raiders} units within ${BEING.reach} tiles of him, the fastest ones, if together they are ${BEING.raid} times as strong`,
    `at least ${ASSAULT.army} attacking units, and at least ${ASSAULT.works} enemies in fortifications within ${ASSAULT.around} tiles of the place`,
    `the ${ASSAULT.wave} strongest units on foot, and the next ${ASSAULT.second} as the second wave`,
    `an enemy there and those next to him, averages ${ASSAULT.worn} health or less`,
    `at least ${ENVELOP.foot} free units on foot and ${ENVELOP.riders} of cavalry, a line at least ${ENVELOP.odds} times as strong as the enemy's, and at least ${ENVELOP.longer} tiles longer`,
    `He is within ${ENVELOP.reach} tiles`,
    `is a ${['', '', 'half', 'third', 'quarter'][ENVELOP.middle]} of the units on foot`,
    `within ${ENVELOP.pushed} tiles of the middle, the middle falls back ${ENVELOP.gives} tiles`,
    `a ${['', '', 'half', 'third', 'quarter'][ENVELOP.part]} of the enemy line, by strength, is within ${ENVELOP.into} tiles of where our middle stood`,
    `attack the enemies who came in, no more than ${ENVELOP.pack} on the same one`,
    `At least ${FEINT.force} free units, ${FEINT.riders} of them cavalry, and an enemy within ${FEINT.reach} tiles`,
    `ride out to ${FEINT.shows} tiles from the nearest enemy cavalry`,
    `an enemy has come within ${FEINT.near} tiles of our other units`,
    `attack the enemies who followed, no more than ${FEINT.pack} on the same one`,
    `at least ${RIVER.force} free units, while some of the enemy are still on the other bank`,
    `no more than ${['', '', 'half', 'a third'][RIVER.over]} of the enemy line is, and our free units are ${RIVER.odds} times as strong`,
    `attack the enemies who are across, no more than ${RIVER.pack} on the same one`,
    `no more than ${DELAY.odds} times as strong as the enemy's, with at least ${DELAY.force} free units more than ${DELAY.front} tiles in front`,
    `an enemy within ${DELAY.near} tiles, the half closest to the enemy falls back ${DELAY.gives} tiles toward that objective, past the others. The other half holds and fights. Next turn those are the closest, and they fall back in turn. No unit falls back closer to the objective than ${DELAY.stand} tiles`,
    `no more than ${BEING.odds} times as strong as the enemy's, with at least ${BEING.force} free units`,
    `an enemy within ${BEING.near} tiles moves ${BEING.gives} tiles farther away`,
    `at least ${CONVERGE.army} attacking units, too little cavalry for pin and flank, and a spot ${CONVERGE.out} tiles from the place, not on our side of it, with no enemy within ${CONVERGE.clear} tiles, that the column can reach in ${CONVERGE.turns} turns`,
    `The units that stay in front are at least ${CONVERGE.rest} times as strong`,
    `a ${['', '', 'half', 'third', 'quarter'][CONVERGE.share]} of the army, the units closest to that spot`,
    `within ${CONVERGE.there} tiles of the spot, or one of its units has an enemy within ${CONVERGE.met} tiles`,
    `an army of at least ${RECON.army} units that is still assembling, with no enemy within ${RECON.shows} tiles of any of them, against a line at least ${RECON.odds} times as strong`,
    `the ${RECON.scouts} weakest units`,
    `every enemy within ${RECON.finds} tiles of them as he really is`,
    `at least ${SPOIL.force} free units, an enemy who hasn't come closer since our last turn and isn't within ${SPOIL.met} tiles of any of our units yet, and a part of his line within ${SPOIL.reach} tiles of them that is no more than ${['', '', 'half', 'third', 'quarter'][SPOIL.part]} of it. Our units are ${SPOIL.odds} times as strong`,
    `attack that part, no more than ${SPOIL.pack} on the same enemy`,
    `within ${SPOIL.near} tiles of our units are as strong as we are, or none are left within ${SPOIL.reach} tiles`,
    `${RESERVE.army} attacking units or more`,
    `one unit in ${RESERVE.share}, the strongest`,
    `an enemy in the fight and those next to him average ${RESERVE.worn} health or less`,
    `at least ${COUNTER.force} free units. Not in a siege`,
    `has lost a ${['', '', 'half', 'third', 'quarter'][COUNTER.lost]} of his army`,
    `our line is ${COUNTER.odds} times as strong as his`,
    `One in ${STAY_BEHIND} of the units within a turn of an objective stays`,
    `no more than ${COUNTER.reach} tiles away, with no more than ${COUNTER.pack} on the same one`,
  ])('agree that: %s', (fact) => {
    expect(book.includes(fact), `STRATEGIES.md no longer says "${fact}", which is what the code does`).toBe(true);
  });
});

// (last, for it goes by what the tests above have shown each strategy: run them together)
describe('Every strategy', () => {
  it('copes with losses on the fields that were made for it', () => {
    // (the walls are at Tyre, and in this war no infantry is much better than any other: ring.test.ts, shifts.test.ts and ilipa.test.ts in macedon/tests)
    expect(STRATEGIES.map((s) => s.id).filter((id) => !fitted.has(id))).toEqual(['ring', 'elephants', 'shifts', 'wings', 'inside']);
    expect([...new Set(real.flatMap((s) => (fitted.get(s.id) ?? []).flatMap((look) => afterLosses(s, look))))]).toEqual([]);
  });
});
