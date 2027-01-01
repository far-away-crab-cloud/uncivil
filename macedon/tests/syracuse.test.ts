// Syracuse: the walls, the engines of Archimedes, which leave their own wall alone, what the orders promise, and how it ends.

import { describe, expect, it } from 'vitest';
import { nextAIAction } from '@core/engine/ai';
import { threats } from '@core/engine/approach';
import { performAction } from '@core/engine/actions';
import { can } from '@core/engine/kinds';
import { createGame, endTurn, getUnit, parseMap, STANDARD_RULES } from '@core/engine/rules';
import { UNIT_STATS } from '@core/engine/data';
import { annihilationVersion } from '@core/war/annihilation';
import type { GameState } from '@core/engine/types';
import { BATTER, strikesWall, wallFull, workTiles } from '@core/engine/works';
import { SYRACUSE } from '@setting/scenario/syracuse';

const game = (seed = 213): GameState => createGame({ ...SYRACUSE, advanced: [...STANDARD_RULES] }, seed);
const orders = (side: 'macedon' | 'persia') => SYRACUSE.briefing[side].join(' ');
const ENGINES = SYRACUSE.units.filter((u) => u.side === 'persia' && u.type === 'engine');

describe('the engines of Archimedes', () => {
  it('threaten the ground outside the wall, which whoever clicks on them is shown', () => {
    const s = game();
    const struck = ENGINES.flatMap((e) => [...threats(s, 'persia', getUnit(s, e.id)!).keys()]);
    const outside = SYRACUSE.units.filter((u) => u.side === 'macedon').map((u) => u.x);
    expect(struck.some((k) => Number(k.split(',')[0]) <= Math.max(...outside))).toBe(true);
    for (const e of ENGINES) expect(threats(s, 'persia', getUnit(s, e.id)!).size, e.name).toBeGreaterThan(30);
  });
});

describe('the city', () => {
  it('is shut: no way in on foot from the land or the sea', () => {
    const map = parseMap(SYRACUSE);
    const { x, y } = SYRACUSE.objectives[0];
    const seen = new Set([`${x},${y}`]);
    const next = [{ x, y }];
    while (next.length) {
      const p = next.pop()!;
      for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
        const q = { x: p.x + dx, y: p.y + dy };
        const t = map[q.y]?.[q.x];
        if (!t || t === 'wall' || seen.has(`${q.x},${q.y}`)) continue;
        seen.add(`${q.x},${q.y}`);
        next.push(q);
      }
    }
    for (const u of SYRACUSE.units.filter((v) => v.side === 'macedon')) expect(seen.has(`${u.x},${u.y}`), u.name).toBe(false);
    for (const u of SYRACUSE.units.filter((v) => v.side === 'persia' && v.type !== 'garrison')) expect(seen.has(`${u.x},${u.y}`), u.name).toBe(true);
    for (const u of SYRACUSE.units.filter((v) => v.type === 'garrison')) expect(map[u.y][u.x], u.name).toBe('wall');
    expect(new Set(SYRACUSE.units.map((u) => `${u.x},${u.y}`)).size).toBe(SYRACUSE.units.length);
  });
});

describe('the engines of Archimedes', () => {
  it('cannot be aimed at their own wall, as those of Appius can', () => {
    const s = game();
    for (const { id } of ENGINES) {
      const u = getUnit(s, id)!;
      expect(workTiles(s, u, u, 'batter'), id).toEqual([]);
      expect(strikesWall(s, u, getUnit(s, 'p_gate1')!), id).toBe(false);
    }
    const appius = getUnit(s, 'm_engines')!;
    expect(workTiles(s, appius, appius, 'batter').length).toBeGreaterThan(0);
  });
  it('are thrown by the computer at the Romans', () => {
    const s = game();
    let thrown = 0;
    for (let n = 0; n < 6 && !s.result; n++) {
      for (let i = 0; i < 200 && !s.result; i++) {
        const a = nextAIAction(s);
        if (!a) break;
        if (ENGINES.some((u) => u.id === a.unitId)) {
          expect(a.work).not.toBe('batter');
          if (a.targetId) {
            expect(getUnit(s, a.targetId)!.side).toBe('macedon');
            thrown++;
          }
        }
        performAction(s, a);
      }
      endTurn(s);
    }
    expect(thrown).toBeGreaterThan(1);
  });
});

describe('what the orders say', () => {
  it('is so: the strength of the wall, the blow, the range and the last turn', () => {
    const s = game();
    expect(wallFull(s, { x: 14, y: 4 })).toBe(20);
    expect(wallFull(s, { x: 8, y: 8 })).toBe(15);
    const { minRange, maxRange } = UNIT_STATS.engine;
    for (const side of ['macedon', 'persia'] as const) {
      expect(orders(side)).toContain('20 for most of it, and 15 at the Hexapylon');
      expect(orders(side)).toContain(`up to ${BATTER} off its strength`);
      expect(orders(side)).toContain(`${minRange} to ${maxRange} tiles far`);
      expect(orders(side)).toContain(`the end of turn ${SYRACUSE.turnLimit}`);
    }
    expect(SYRACUSE.units.filter((u) => u.carries).every((u) => can(u.carries!, 'relieves'))).toBe(true);
  });
});

describe('how it ends', () => {
  it('is won by Syracuse when the day is over and it has its market', () => {
    const s = game();
    for (let i = 0; i < SYRACUSE.turnLimit * 2 && !s.result; i++) endTurn(s);
    expect(s.result?.winner).toBe('persia');
  });
});

describe('a fight to the end', () => {
  it('has a badly hurt commander go for the last enemy once it has gone on far too long, and not before', () => {
    const stepsOut = (turn: number) => {
      const s = createGame({ ...annihilationVersion(SYRACUSE), advanced: [...STANDARD_RULES] }, 1);
      s.units = s.units.filter((u) => ['p_epicydes', 'm_engines'].includes(u.id));
      const [he, engines] = [getUnit(s, 'p_epicydes')!, getUnit(s, 'm_engines')!];
      he.hp = 48;
      Object.assign(engines, { x: he.x, y: 1 + he.y });
      while (engines.y < s.scenario.height - 1 && engines.y - he.y < 5) engines.y++;
      Object.assign(s, { turn, active: 'persia' });
      const a = nextAIAction(s)!;
      return Math.abs(a.to.x - engines.x) + Math.abs(a.to.y - engines.y) < engines.y - he.y;
    };
    expect(stepsOut(SYRACUSE.turnLimit * 3 + 1)).toBe(true);
    expect(stepsOut(1)).toBe(false);
  });
});
