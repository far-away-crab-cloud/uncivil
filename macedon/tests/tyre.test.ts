// A siege (src/engine/works.ts): a city wall that only its guards can stand on, rams that batter it down, and ships that put
// troops ashore where it is down. And Tyre, the battle built on them.

import { describe, expect, it } from 'vitest';
import { performAction } from '@core/engine/actions';
import { nextAIAction } from '@core/engine/ai';
import { TERRAIN, UNIT_STATS } from '@core/engine/data';
import { inPersonWith } from '@core/engine/history';
import { packState, unpackState } from '@core/engine/keep';
import { can } from '@core/engine/kinds';
import { clearShot, coverAt, createGame, endTurn, forecast, inLine, ON_TARGET, parseMap, reachableTiles, shareLeft, STANDARD_RULES, targetsFrom, terrainAt } from '@core/engine/rules';
import { sideIn } from '@core/engine/sides';
import type { GameState, Scenario, UnitSpec } from '@core/engine/types';
import { BATTER, batterOf, doWork, wallFull, wallLeft, WORK_HELP, WORK_LABEL, workOptions, workTiles } from '@core/engine/works';
import { WORKS } from '@core/replay';
import { TYRE } from '@setting/scenario/tyre';
import { unitRow } from '@core/ui/unitRow';
import { GAITS } from '@setting/units';
import { UNIT_LOOKS } from '@setting/ui/unitLooks';
import { UNIT_NOTES } from '@setting/ui/unitNotes';

const unit = (id: string, side: 'macedon' | 'persia', type: UnitSpec['type'], x: number, y: number, more: Partial<UnitSpec> = {}): UnitSpec => ({ id, side, type, x, y, name: id, leader: '', ...more });

/** A stretch of sea, a wall of four tiles with a weak one at its left end, and a town behind it. */
const small = (units: UnitSpec[], more: Partial<Scenario> = {}): GameState =>
  createGame(
    {
      ...TYRE, width: 6, height: 4, labels: [], events: [], characters: [], reinforcements: [], objectives: [],
      map: ['wwwwww', 'wwwwww', 'wMMMMw', 'M.tt.M'],
      walls: { strength: 10, parts: [{ area: [1, 2, 1, 2], strength: 4 }] },
      units, advanced: [...STANDARD_RULES], ...more,
    },
    7,
  );
const game332 = () => createGame({ ...TYRE, advanced: [...STANDARD_RULES] }, 332);
const the = (s: GameState, id: string) => s.units.find((u) => u.id === id)!;

describe('a city wall', () => {
  it('is ground for its guards alone, and nobody else gets onto it or over it', () => {
    for (const [type, stats] of Object.entries(UNIT_STATS)) expect(isFinite(TERRAIN.wall.cost[type as UnitSpec['type']]), stats.label).toBe(GAITS[type as keyof typeof GAITS] === 'wallguards');
    const s = small([unit('g', 'persia', 'garrison', 2, 3), unit('h', 'persia', 'hoplite', 3, 3), unit('ship', 'macedon', 'galley', 2, 0)]);
    endTurn(s);
    expect(reachableTiles(s, the(s, 'g')).has('2,2')).toBe(true);
    expect([...reachableTiles(s, the(s, 'h')).keys()].some((k) => k.endsWith(',2'))).toBe(false);
  });
  it('covers the men on it, and hides what is behind it', () => {
    const s = small([unit('g', 'persia', 'garrison', 2, 2), unit('ship', 'macedon', 'galley', 2, 0)]);
    expect(coverAt(s, 2, 2)).toBe(3);
    expect(clearShot(s, { x: 2, y: 1 }, { x: 2, y: 3 })).toBe(false);
    expect(clearShot(s, { x: 2, y: 0 }, { x: 2, y: 2 })).toBe(true);
  });
  it('has the strength the battle gives it, and a stretch of its own where the battle says so', () => {
    const s = small([unit('ram', 'macedon', 'ramship', 2, 1)]);
    expect([wallFull(s, { x: 1, y: 2 }), wallFull(s, { x: 2, y: 2 }), wallLeft(s, { x: 2, y: 2 })]).toEqual([4, 10, 10]);
    expect(wallLeft(s, { x: 2, y: 1 })).toBe(0);
  });
});

describe('battering', () => {
  it('is for the kinds that can, next to a wall, after moving up to it', () => {
    const s = small([unit('ram', 'macedon', 'ramship', 3, 0), unit('galley', 'macedon', 'galley', 5, 0)]);
    expect(workTiles(s, the(s, 'ram'), { x: 3, y: 0 }, 'batter')).toEqual([]);
    expect(workTiles(s, the(s, 'ram'), { x: 3, y: 1 }, 'batter')).toEqual([{ x: 3, y: 2 }, { x: 2, y: 2 }, { x: 4, y: 2 }]);
    expect(workTiles(s, the(s, 'galley'), { x: 4, y: 1 }, 'batter')).toEqual([]);
    expect(workOptions(s, the(s, 'ram'), { x: 3, y: 1 }).map((o) => o.kind)).toEqual(['batter']);
    const did = performAction(s, { unitId: 'ram', to: { x: 3, y: 1 }, then: 'work', work: 'batter', at: { x: 3, y: 2 } });
    expect(did.work).toMatchObject({ x: 3, y: 2, terrain: 'wall', wall: 10 - BATTER });
    expect(the(s, 'ram').acted).toBe(true);
  });
  it('takes less off the wall when the ram is hurt, and never nothing', () => {
    const s = createGame(TYRE, 1);
    expect([100, 81, 80, 60, 40, 20, 1].map((hp) => batterOf(s, { hp }))).toEqual([BATTER, BATTER, 4, 3, 2, 1, 1]);
    expect([100, 60, 50, 10, 1].map((hp) => batterOf({ ...s, scenario: { ...s.scenario, oldPower: true } }, { hp }))).toEqual([BATTER, 3, 3, 1, 1]);
  });
  it('makes a breach at 0, which men on foot can climb and horses cannot', () => {
    const s = small([unit('ram', 'macedon', 'ramship', 1, 1), unit('g', 'persia', 'garrison', 1, 2)]);
    expect(doWork(s, the(s, 'ram'), 'batter', { x: 1, y: 2 })).toMatchObject({ terrain: 'breach', was: 'wall' });
    expect(terrainAt(s, 1, 2)).toBe('breach');
    expect(wallLeft(s, { x: 1, y: 2 })).toBe(0);
    // the guard who stood on it stands in the breach
    expect([the(s, 'g').x, the(s, 'g').y, coverAt(s, 1, 2)]).toEqual([1, 2, 1]);
    expect(isFinite(TERRAIN.breach.cost.pike) && isFinite(TERRAIN.breach.cost.guard)).toBe(true);
    for (const type of ['lancer', 'chariot', 'elephant', 'engine', 'galley'] as const) expect(TERRAIN.breach.cost[type], type).toBe(Infinity);
    expect(workTiles(s, the(s, 'ram'), { x: 1, y: 1 }, 'batter').some((p) => p.x === 1)).toBe(false);
  });
  it('is kept in a saved battle: what is left of each wall, and each breach', () => {
    const s = small([unit('ram', 'macedon', 'ramship', 2, 1), unit('ram2', 'macedon', 'ramship', 1, 1)]);
    doWork(s, the(s, 'ram'), 'batter', { x: 2, y: 2 });
    doWork(s, the(s, 'ram2'), 'batter', { x: 1, y: 2 });
    const again = small([unit('ram', 'macedon', 'ramship', 2, 1), unit('ram2', 'macedon', 'ramship', 1, 1)]);
    unpackState(again, packState(s));
    expect([wallLeft(again, { x: 2, y: 2 }), terrainAt(again, 1, 2), wallLeft(again, { x: 3, y: 2 })]).toEqual([10 - BATTER, 'breach', 10]);
  });
  it('is done from a distance by a kind that throws, but not after it has moved if it cannot move and fire', () => {
    const s = small([unit('eng', 'macedon', 'engine', 2, 0), unit('ram', 'macedon', 'ramship', 4, 0)], { map: ['......', '......', 'wMMMMw', 'M.tt.M'] });
    expect(workTiles(s, the(s, 'eng'), { x: 2, y: 0 }, 'batter').map((p) => `${p.x},${p.y}`).sort()).toEqual(['0,3', '1,2', '2,2', '3,2', '4,2', '5,3']);
    expect(workTiles(s, the(s, 'eng'), { x: 2, y: 1 }, 'batter')).toEqual([{ x: 2, y: 2 }]);
    expect(workTiles(s, the(s, 'ram'), { x: 4, y: 0 }, 'batter')).toEqual([]);
    expect(doWork(s, the(s, 'eng'), 'batter', { x: 3, y: 2 })).toMatchObject({ terrain: 'wall', wall: 10 - BATTER });
  });
  it('is done at a corner by a ship, but not by an engine that has moved, and by nobody past the edge of the map', () => {
    const s = small([unit('ram', 'macedon', 'ramship', 0, 0), unit('eng', 'macedon', 'engine', 5, 0)], { map: ['wwwwww', 'wwwwww', 'wMMMMw', 'M.tt.M'] });
    expect(workTiles(s, the(s, 'ram'), { x: 0, y: 1 }, 'batter')).toEqual([{ x: 1, y: 2 }]);
    expect(workTiles(s, the(s, 'eng'), { x: 5, y: 1 }, 'batter')).toEqual([]);
    const did = performAction(s, { unitId: 'ram', to: { x: 0, y: 1 }, then: 'work', work: 'batter', at: { x: 1, y: 2 } });
    expect(did.work).toMatchObject({ x: 1, y: 2, terrain: 'breach' });
  });
  it('is not offered where the battle has no walls to fall', () => {
    const s = small([unit('ram', 'macedon', 'ramship', 2, 1)], { walls: undefined });
    expect(workTiles(s, the(s, 'ram'), { x: 2, y: 1 }, 'batter')).toEqual([]);
  });
});

describe('an attack on a wall with somebody on it', () => {
  const field = () => small([unit('ram', 'macedon', 'ramship', 3, 0), unit('g', 'persia', 'garrison', 2, 2)]);
  it('is the same whether the wall is clicked or the man: the wall is battered, and he is badly hurt', () => {
    const [a, b] = [field(), field()];
    const wall = performAction(a, { unitId: 'ram', to: { x: 2, y: 1 }, then: 'work', work: 'batter', at: { x: 2, y: 2 } });
    const man = performAction(b, { unitId: 'ram', to: { x: 2, y: 1 }, then: 'attack', targetId: 'g' });
    for (const [s, did] of [[a, wall], [b, man]] as const) {
      expect(did.wall).toMatchObject({ x: 2, y: 2, wall: 10 - BATTER });
      expect(wallLeft(s, { x: 2, y: 2 })).toBe(10 - BATTER);
      expect(did.attack!.defenderId).toBe('g');
      expect(did.attack!.damage).toBeGreaterThanOrEqual(30);
      expect(the(s, 'ram').acted).toBe(true);
    }
    expect(man.attack!.damage).toBe(wall.attack!.damage);
  });
  it('reaches him from a corner too, for a ship', () => {
    const s = field();
    const did = performAction(s, { unitId: 'ram', to: { x: 3, y: 1 }, then: 'work', work: 'batter', at: { x: 2, y: 2 } });
    expect(did.attack!.damage).toBeGreaterThanOrEqual(30);
    expect(did.wall).toBeTruthy();
  });
  it('never goes wide with a stone, and hurts him as much as any stone does', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const s = createGame({ ...TYRE, advanced: [...STANDARD_RULES] }, seed);
      const did = performAction(s, { unitId: 'm_engines', to: { x: the(s, 'm_engines').x, y: the(s, 'm_engines').y }, then: 'attack', targetId: 'p_wall_e1' });
      expect(did.stray).toBeUndefined();
      expect(did.attack!.damage).toBeGreaterThan(50);
      expect(did.wall).toBeTruthy();
    }
  });
});

describe('a war galley', () => {
  /** A galley of each side at each other's corner, out at sea, and a siege ship two tiles off. */
  const meet = (more: Partial<Scenario> = {}) => {
    const s = createGame({ ...TYRE, advanced: [...STANDARD_RULES], ...more }, 7);
    const sea = s.terrain.flatMap((row, y) => row.map((t, x) => ({ t, x, y }))).filter(({ t, x, y }) => t === 'water' && s.terrain[y + 1]?.[x + 1] === 'water' && s.terrain[y + 1]?.[x] === 'water' && s.terrain[y]?.[x + 2] === 'water')[0];
    const [a, b] = [0, 1].map((i) => s.units.find((u) => u.type === 'galley' && u.side === (i ? 'persia' : 'macedon'))!);
    s.units = s.units.filter((u) => u === a || u === b);
    Object.assign(a, { x: sea.x, y: sea.y, hp: 100 });
    Object.assign(b, { x: sea.x + 1, y: sea.y + 1, hp: 100 });
    s.active = a.side;
    return { s, a, b };
  };
  it('attacks at the corner of its tile hand to hand, and answers an attack from there', () => {
    const { s, a, b } = meet();
    expect(targetsFrom(s, a, a).map((t) => t.id)).toEqual([b.id]);
    const corner = forecast(s, a, a, b);
    expect(corner.canCounter).toBe(true);
    Object.assign(b, { y: a.y });
    expect(forecast(s, a, a, b).maxDamage).toBe(corner.maxDamage);
  });
  it('reaches no farther than that, and nobody else does it', () => {
    const { s, a, b } = meet();
    Object.assign(b, { x: a.x + 2, y: a.y });
    expect(targetsFrom(s, a, a)).toEqual([]);
    Object.assign(b, { x: a.x + 1, y: a.y + 1 });
    a.type = 'ramship';
    expect(targetsFrom(s, a, a)).toEqual([]);
  });
  it('does not in a replay from before', () => {
    const { s, a } = meet({ oldCorners: true });
    expect(targetsFrom(s, a, a)).toEqual([]);
  });
});

describe('landing', () => {
  const ship = (y = 1) => unit('ship', 'macedon', 'transport', 1, y, { carries: 'guard', hp: 80 });
  it('needs a free tile beside the ship that the troops can stand on', () => {
    const s = small([ship(0), unit('ram', 'macedon', 'ramship', 1, 1)]);
    expect(workTiles(s, the(s, 'ship'), { x: 1, y: 1 }, 'land')).toEqual([]);
    doWork(s, the(s, 'ram'), 'batter', { x: 1, y: 2 });
    expect(workTiles(s, the(s, 'ship'), { x: 1, y: 1 }, 'land')).toEqual([{ x: 1, y: 2 }]);
    expect(workTiles(s, the(s, 'ram'), { x: 1, y: 1 }, 'land')).toEqual([]);
  });
  it('makes the unit the troops it carried, where they landed, and counts them in the army from then on', () => {
    const s = small([ship(), unit('g', 'persia', 'garrison', 3, 2)], { map: ['wwwwww', 'wwwwww', 'wbMMMw', 'M.tt.M'] });
    // the troops count while they are aboard, so a ship sunk with them is a loss to the army; an empty ship is not
    expect(inLine(the(s, 'ship'), s.scenario)).toBe(true);
    expect(inLine({ type: 'transport' }, s.scenario)).toBe(false);
    expect(s.fielded.macedon).toBe(80);
    expect(performAction(s, { unitId: 'ship', to: { x: 1, y: 1 }, then: 'work', work: 'land', at: { x: 1, y: 2 } }).work).toBeTruthy();
    const troops = the(s, 'ship');
    expect([troops.type, troops.carries, troops.x, troops.y, troops.hp, troops.acted]).toEqual(['guard', undefined, 1, 2, 80, true]);
    expect(s.fielded.macedon).toBe(80);
    expect(shareLeft(s, 'macedon')).toBe(1);
  });
});

describe('a stone thrown at a unit', () => {
  /** Throws at the hoplites in the middle of a field, with these men around them, once for each seed. */
  const throws = (around: UnitSpec[], games = 300, map = ['.......', '.......', '.......', '.......']) =>
    Array.from({ length: games }, (_, seed) => {
      const s = createGame(
        { ...TYRE, width: 7, height: 4, map, labels: [], events: [], characters: [], reinforcements: [], objectives: [], walls: { strength: 10 }, routThreshold: { macedon: 0, persia: 0 }, advanced: [...STANDARD_RULES], units: [unit('eng', 'macedon', 'engine', 0, 1), unit('aim', 'persia', 'hoplite', 4, 1), unit('far', 'persia', 'hoplite', 6, 3), ...around] },
        seed + 1,
      );
      return { s, did: performAction(s, { unitId: 'eng', to: { x: 0, y: 1 }, then: 'attack', targetId: 'aim' }) };
    });

  it('lands where it is aimed about as often as it says, and else on any of the eight tiles around', () => {
    const all = throws([]);
    const hits = all.filter((t) => !t.did.stray);
    expect(Math.abs(hits.length / all.length - ON_TARGET)).toBeLessThan(0.1);
    for (const { did, s } of hits) expect([did.attack!.defenderId, did.attack!.damage >= 45, the(s, 'eng').acted]).toEqual(['aim', true, true]);
    const strays = all.filter((t) => t.did.stray);
    expect(new Set(strays.map(({ did }) => `${did.stray!.x},${did.stray!.y}`))).toEqual(new Set(['3,0', '4,0', '5,0', '3,1', '5,1', '3,2', '4,2', '5,2']));
    for (const { did, s } of strays) expect([did.attack, the(s, 'aim').hp, the(s, 'eng').acted]).toEqual([undefined, 100, true]);
  });
  it('does its full damage to whoever it comes down on, its own side too, and they do not shoot back', () => {
    const hit = throws([unit('own', 'macedon', 'archer', 3, 1), unit('foe', 'persia', 'archer', 5, 1)]).filter((t) => t.did.stray && t.did.attack);
    for (const id of ['own', 'foe']) {
      const on = hit.filter((t) => t.did.attack!.defenderId === id);
      expect(on.length, id).toBeGreaterThan(0);
      for (const { did } of on) expect(did.attack!.damage, id).toBeGreaterThanOrEqual(45);
    }
    const own = hit.filter((t) => t.did.attack!.defenderId === 'own');
    for (const { did, s } of own) expect([did.attack!.counter, s.dealt['eng'] ?? 0]).toEqual([0, 0]);
  });
  it('batters a wall that it comes down on, and hurts the man on it as well', () => {
    const all = throws([unit('g', 'persia', 'garrison', 4, 2)], 300, ['.......', '.......', '..MMMMM', '.......']);
    const walls = all.filter((t) => t.did.wall);
    expect(walls.length).toBeGreaterThan(0);
    expect(all.filter((t) => t.did.stray?.y === 2)).toHaveLength(walls.length);
    for (const { did, s } of walls) expect(wallLeft(s, did.stray!)).toBe(10 - BATTER);
    const both = walls.filter((t) => t.did.stray!.x === 4);
    expect(both.length).toBeGreaterThan(0);
    for (const { did } of both) expect(did.attack!.defenderId).toBe('g');
  });
  it('is thrown over the wall at anybody in the city within range, and takes more than half of him, or hardly less of who is in the temple', () => {
    const s = game332();
    const engines = the(s, 'm_engines');
    expect(targetsFrom(s, engines, engines).map((u) => u.id)).toEqual(expect.arrayContaining(['p_wall_e1', 'p_wall_e2']));
    engines.x = 6; // one tile nearer, still out of reach of the wall, and the archers are out of the way
    s.units = s.units.filter((u) => u.id !== 'm_archers');
    const inside = targetsFrom(s, engines, engines).map((u) => u.id);
    expect(inside).toEqual(expect.arrayContaining(['p_temple', 'p_agenor']));
    expect(forecast(s, engines, the(s, 'p_temple'), engines).minDamage).toBeGreaterThan(40);
    for (const id of ['p_agenor', 'p_wall_e1']) expect(forecast(s, engines, the(s, id), engines).minDamage, id).toBeGreaterThan(50);
  });
  it('is forecast with its chance, which other kinds do not have', () => {
    const s = small([unit('eng', 'macedon', 'engine', 0, 0), unit('arch', 'macedon', 'archer', 1, 0), unit('ship', 'persia', 'galley', 3, 0)]);
    expect(forecast(s, the(s, 'eng'), the(s, 'ship'), the(s, 'eng')).onTarget).toBe(ON_TARGET);
    // a wall is too large to miss, and whoever stands on it is hit with it
    expect(forecast(game332(), the(game332(), 'm_engines'), the(game332(), 'p_wall_e1'), the(game332(), 'm_engines')).onTarget).toBe(1);
    expect(forecast(s, the(s, 'arch'), the(s, 'ship'), the(s, 'arch')).onTarget).toBe(1);
  });
});

describe('what the screens need of a siege', () => {
  it('has a label and a help text for each kind of work, and a place for it in a replay', () => {
    for (const kind of ['batter', 'land'] as const) {
      expect(WORK_LABEL[kind]).toBeTruthy();
      expect(WORK_HELP[kind]).toBeTruthy();
      expect(WORKS).toContain(kind);
    }
    expect(WORK_HELP.batter).toContain(`up to ${BATTER}`);
    // a replay names work by its place in this list: new kinds go at the end
    expect(WORKS.slice(-4)).toEqual(['batter', 'land', 'relieve', 'give']);
  });
  it('has notes on every kind of unit that a siege brings', () => {
    for (const type of ['galley', 'ramship', 'transport', 'garrison', 'engine'] as const) expect(UNIT_NOTES[type].group, type).toBe('Sieges');
    expect(can('ramship', 'batters') && can('engine', 'batters') && can('ramship', 'sails')).toBe(true);
    // an engine throws a stone; the men on the wall shoot arrows
    expect([UNIT_LOOKS.engine.strikes, UNIT_LOOKS.garrison.far]).toEqual(['stone', 'arrows']);
  });
});

describe('the computer in a siege', () => {
  it('throws from where it stands, and does not go up to the wall', () => {
    const s = game332();
    const first = [];
    for (let a = nextAIAction(s), n = 0; a && n < 30; a = nextAIAction(s), n++) {
      first.push(a);
      performAction(s, a);
    }
    expect(first.find((a) => a.unitId === 'm_engines')).toMatchObject({ to: { x: 5, y: 6 }, then: 'work', work: 'batter', at: { x: 8, y: 5 } }); // with a guard on it
  });
  /** What the engine does with a hole of so many tiles in the wall in front of it, and so many of its side's men waiting outside. */
  const throwsAt = (map: string[], foes: UnitSpec[], waiting: number) => {
    const men = Array.from({ length: waiting }, (_, i) => unit(`man${i}`, 'macedon', 'hoplite', 1 + i, 1));
    const s = small([unit('eng', 'macedon', 'engine', 3, 0), ...men, ...foes], {
      width: 8, height: 6, map, walls: { strength: 10 },
      objectives: [{ id: 'o', name: 'The town', x: 0, y: 5, owner: 'persia', capturedBy: 'macedon' }],
    });
    for (const u of s.units) if (u.id.startsWith('man')) u.acted = true;
    return nextAIAction(s);
  };
  const HOLE = ['........', '........', 'MMMbMMMM', '........', '........', '........'];
  it('turns the engine on the units behind the wall once there is a way in', () => {
    const foes = [unit('foe', 'persia', 'hoplite', 3, 4), unit('foe2', 'persia', 'hoplite', 4, 4)];
    expect(throwsAt(HOLE, foes, 1)).toMatchObject({ unitId: 'eng', then: 'attack' });
    expect(throwsAt(HOLE.map((row, y) => (y === 2 ? 'MMMMMMMM' : row)), foes, 1)).toMatchObject({ unitId: 'eng', work: 'batter' });
  });
  it('makes the hole wider while more are waiting than it lets through, and goes on with the wall when nobody is in range', () => {
    const foes = [unit('foe', 'persia', 'hoplite', 3, 4), unit('foe2', 'persia', 'hoplite', 4, 4)];
    expect(throwsAt(HOLE, foes, 5)).toMatchObject({ unitId: 'eng', work: 'batter' });
    expect(throwsAt(HOLE.map((row, y) => (y === 2 ? 'MMMbbMMM' : row)), foes, 5)).toMatchObject({ unitId: 'eng', then: 'attack' });
    expect(throwsAt(HOLE, [unit('foe', 'persia', 'hoplite', 7, 5)], 1)).toMatchObject({ unitId: 'eng', work: 'batter' });
  });
  it('batters the weakest wall it can reach, and lands where the wall is down', () => {
    const s = small([unit('ram', 'macedon', 'ramship', 3, 0), unit('ship', 'macedon', 'transport', 5, 0, { carries: 'guard' }), unit('g', 'persia', 'hoplite', 3, 3)], {
      objectives: [{ id: 'o', name: 'The town', x: 2, y: 3, owner: 'persia', capturedBy: 'macedon' }],
    });
    const orders = () => {
      const all = [];
      for (let a = nextAIAction(s), n = 0; a && n < 20; a = nextAIAction(s), n++) {
        all.push(a);
        performAction(s, a);
      }
      return all;
    };
    const given = [];
    for (let turn = 0; turn < 3 && the(s, 'ship').carries && !s.result; turn++) {
      given.push(...orders());
      endTurn(s);
      if (!s.result) endTurn(s);
    }
    expect(given.find((a) => a.unitId === 'ram')).toMatchObject({ then: 'work', work: 'batter', at: { x: 1, y: 2 } });
    expect(terrainAt(s, 1, 2)).toBe('breach');
    // a ship full of soldiers does not fight: it waits, and then it lands them
    const ships = given.filter((a) => a.unitId === 'ship');
    expect(ships.every((a) => a.then === 'wait' || a.work === 'land')).toBe(true);
    expect(ships.at(-1)).toMatchObject({ then: 'work', work: 'land', at: { x: 1, y: 2 } });
    expect(the(s, 'ship').type).toBe('guard');
  });
});

describe('Tyre', () => {
  const map = parseMap(TYRE);
  const game = () => createGame({ ...TYRE, advanced: [...STANDARD_RULES] }, 332);
  it('is an island: wall or harbor mouth all round, and no way in on foot', () => {
    const ring: [number, number][] = [];
    for (let x = 8; x <= 17; x++) ring.push([x, 2], [x, 11]);
    for (let y = 3; y <= 10; y++) ring.push([8, y], [17, y]);
    for (const [x, y] of ring) expect(['wall', 'water'], `${x},${y}`).toContain(map[y][x]);
    expect(ring.filter(([x, y]) => map[y][x] === 'water').map(([x, y]) => `${x},${y}`).sort()).toEqual(['12,11', '12,2', '13,11', '13,2']);
    const s = game();
    // the pikes on the mole can walk to its end and no further
    const craterus = s.units.find((u) => u.id === 'm_craterus')!;
    expect([...reachableTiles(s, { ...craterus, x: 7, y: 6 }).keys()].every((k) => Number(k.split(',')[0]) <= 7)).toBe(true);
  });
  it('has the mole laid from the shore to the wall, and the engines on it with the strongest stretch in range', () => {
    for (let x = 2; x <= 7; x++) expect(map[6][x]).toBe('bridge');
    expect(map[6][8]).toBe('wall');
    const s = game();
    expect([wallFull(s, { x: 8, y: 6 }), wallFull(s, { x: 10, y: 2 }), wallFull(s, { x: 10, y: 11 }), wallFull(s, { x: 17, y: 6 })]).toEqual([30, 12, 20, 20]);
    const engines = s.units.find((u) => u.id === 'm_engines')!;
    // the engines throw stones at any wall within their range, from where they stand, and the wall is the Tyrians'
    const inReach = workTiles(s, engines, engines, 'batter');
    // and no man on the wall reaches them where they begin
    expect(TYRE.units.filter((u) => u.type === 'garrison' && Math.abs(u.x - engines.x) + Math.abs(u.y - engines.y) <= UNIT_STATS.garrison.maxRange)).toEqual([]);
    expect(UNIT_STATS.engine.maxRange).toBeGreaterThan(UNIT_STATS.garrison.maxRange + 1);
    expect([...reachableTiles(s, engines).values()].length).toBeGreaterThan(0);
    expect(inReach.map((p) => `${p.x},${p.y}`).sort()).toEqual(['8,3', '8,4', '8,5', '8,6', '8,7', '8,8', '8,9']);
    expect(TYRE.walls?.side).toBe('persia');
    for (const side of ['macedon', 'persia'] as const) for (const n of ['20', '30', '12']) expect(TYRE.briefing[side].join(' ')).toContain(n);
  });
  it('puts every unit where its kind can be, the wall guards on the wall and a Tyrian galley in each tile of the harbor mouths', () => {
    for (const u of TYRE.units) expect(isFinite(TERRAIN[map[u.y][u.x]].cost[u.type]), u.id).toBe(true);
    for (const u of TYRE.units.filter((v) => v.type === 'garrison')) expect(map[u.y][u.x], u.id).toBe('wall');
    const galleys = TYRE.units.filter((u) => u.side === 'persia' && u.type === 'galley').map((u) => `${u.x},${u.y}`).sort();
    expect(galleys).toEqual(['12,11', '12,2', '13,11', '13,2']);
    // a unit below full strength says why
    for (const u of TYRE.units) if (u.hp) expect(u.under, u.id).toBeTruthy();
  });
  it('has troops aboard the troop ships, Alexander with the first, and names the Tyrians as its second side', () => {
    const s = game();
    expect(s.units.filter((u) => u.carries).map((u) => [u.id, u.carries])).toEqual([['m_royal', 'guard'], ['m_admetus', 'guard'], ['m_coenus', 'pike'], ['m_marines_s', 'hoplite'], ['m_marines_n', 'hoplite']]);
    // the panel says which troops a ship has aboard, and stops saying it once they have landed
    const coenus = s.units.find((u) => u.id === 'm_coenus')!;
    expect(unitRow(s, coenus).notes.join(' · ')).toContain(`Ashore: ${UNIT_STATS.pike.label}, move ${UNIT_STATS.pike.move}, melee `);
    expect(unitRow(s, { ...coenus, type: 'pike', carries: undefined }).notes.join(' · ')).not.toContain('Aboard');
    expect(inPersonWith(TYRE, s.units.find((u) => u.id === 'm_royal')!)?.name).toBe('Alexander');
    expect(inPersonWith(TYRE, s.units.find((u) => u.id === 'p_temple')!)?.name).toBe('Azemilcus');
    expect(sideIn(TYRE, 'persia').name).toBe('Tyrian');
    expect(TYRE.briefing.persia.join(' ')).not.toMatch(/Persian|Great King/);
  });
  it('gives the Tyrians the day at the end of the last turn, as both orders say', () => {
    expect(TYRE.turnLimitWinner).toBe('persia');
    for (const side of ['macedon', 'persia'] as const) expect(TYRE.briefing[side].join(' ')).toContain(`at the end of turn ${TYRE.turnLimit}`);
  });
});
