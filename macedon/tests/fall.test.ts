// A commander falls, and those under them make a nerve check (src/engine/fall.ts).

import { describe, expect, it } from 'vitest';
import { performAction } from '@core/engine/actions';
import { commandersFall, commandersNow, fallsWith, SAW_IT, shakenBy } from '@core/engine/fall';
import { nerveOf } from '@core/engine/morale';
import { checkVictory, createGame, endTurn, getUnit, STANDARD_RULES } from '@core/engine/rules';
import type { GameState, Scenario } from '@core/engine/types';
import { unitRow } from '@core/ui/unitRow';
import { annihilationVersion } from '@core/war/annihilation';
import { BATTLES } from '@setting/scenario/index';
import { CANNAE } from '@setting/scenario/cannae';
import { CHAERONEA } from '@setting/scenario/chaeronea';
import { GAUGAMELA } from '@setting/scenario/gaugamela';
import { HYDASPES } from '@setting/scenario/hydaspes';

const start = (sc: Scenario, seed = 1, extra: Partial<Scenario> = {}) => createGame({ ...sc, ...extra, advanced: [...STANDARD_RULES] }, seed);
const ids = (s: GameState, id: string) => shakenBy(s, getUnit(s, id)!).map((u) => u.id).sort();
const army = (s: GameState, side: string) => s.units.filter((u) => u.side === side);
/** The unit is destroyed, and what comes of it. */
const kill = (s: GameState, id: string) => {
  const before = commandersNow(s);
  getUnit(s, id)!.hp = 0;
  s.units = s.units.filter((u) => u.hp > 0);
  return commandersFall(s, before);
};

describe('a commander who falls', () => {
  it('shakes the whole army if he is a king or a hero, and else only the units he leads', () => {
    const s = start(HYDASPES);
    expect(ids(s, 'm_royal').length).toBe(army(s, 'macedon').length - 1);
    expect(ids(s, 'm_coenus')).toEqual(['m_demetrius']);
    const c = start(CHAERONEA);
    expect(ids(c, 'm_guards').length).toBe(army(c, 'macedon').length - 1); // Philip, who fights on foot with the guards
    expect(ids(c, 'p_sacred')).toEqual(['p_boeotians', 'p_reserve', 'p_thebans1', 'p_thebans2']);
  });

  it('is one man: a post that many hold, like the drivers of the elephants, is nobody to lose', () => {
    for (const sc of BATTLES) {
      const s = start(sc);
      for (const u of s.units) {
        const who = fallsWith(s, u);
        if (!who || who.inPerson) continue;
        expect(s.units.filter((v) => v.side === u.side && v.leader.startsWith(who.name)).length, `${sc.id} ${who.name}`).toBe(1);
      }
    }
    const cannae = start(CANNAE);
    expect(fallsWith(cannae, getUnit(cannae, 'p_libyans1')!)).toBeUndefined();
  });

  it('routs those who fail near him, pins those farther off, and leaves the rest', () => {
    const seen = { held: 0, pinned: 0, routed: 0 };
    for (let seed = 1; seed <= 20; seed++) {
      const s = start(HYDASPES, seed);
      s.active = 'persia';
      const at = { ...getUnit(s, 'm_royal')! };
      const far = new Map(s.units.map((u) => [u.id, Math.abs(u.x - at.x) + Math.abs(u.y - at.y)]));
      const [fall] = kill(s, 'm_royal');
      for (const id of fall.routed) expect([getUnit(s, id)!.routed, far.get(id)! <= SAW_IT]).toEqual([true, true]);
      for (const id of fall.pinned) expect([getUnit(s, id)!.pinned, far.get(id)! > SAW_IT]).toEqual([true, true]);
      for (const id of fall.held) expect(getUnit(s, id)!.pinned || getUnit(s, id)!.routed).toBeFalsy();
      expect(fall.held.length + fall.pinned.length + fall.routed.length).toBe(army(s, 'macedon').length);
      for (const k of ['held', 'pinned', 'routed'] as const) seen[k] += fall[k].length;
    }
    expect(Math.min(...Object.values(seen))).toBeGreaterThan(0);
  });

  it('is judged by the Nerve of each unit itself', () => {
    let [held, all, expected] = [0, 0, 0];
    for (let seed = 1; seed <= 200; seed++) {
      const s = start(GAUGAMELA, seed);
      expected += shakenBy(s, getUnit(s, 'm_royal')!).reduce((sum, u) => sum + nerveOf(s, u) / 10, 0);
      const [fall] = kill(s, 'm_royal');
      held += fall.held.length;
      all += fall.held.length + fall.pinned.length + fall.routed.length;
    }
    expect(Math.abs(held - expected) / all).toBeLessThan(0.03);
  });

  it('sets off no more checks by those who run, but for a commander among them', () => {
    let second = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const s = start(CHAERONEA, seed);
      const falls = kill(s, 'm_guards');
      expect(falls.length).toBeLessThanOrEqual(2);
      if (falls[1]) {
        second++;
        expect(falls[1].name).toBe('Alexander');
        expect(falls[0].routed).toContain('m_companions');
      }
    }
    const near = start(CHAERONEA);
    const [king, prince] = [getUnit(near, 'm_guards')!, getUnit(near, 'm_companions')!];
    if (Math.abs(king.x - prince.x) + Math.abs(king.y - prince.y) > SAW_IT) expect(second).toBe(0);
  });

  it('costs a pinned unit one turn: this one, or the next if it has moved already', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const s = start(HYDASPES, seed);
      s.active = 'macedon';
      const moved = new Set(army(s, 'macedon').filter((_, i) => i % 2).map((u) => u.id));
      for (const u of s.units) if (moved.has(u.id)) u.moved = u.acted = true;
      const [fall] = kill(s, 'm_royal');
      endTurn(s);
      for (const id of fall.pinned) expect(!!getUnit(s, id)!.pinned, id).toBe(moved.has(id));
      endTurn(s);
      endTurn(s);
      expect(s.units.filter((u) => u.pinned || u.pinnedNext)).toEqual([]);
    }
  });

  /** Coenus, nearly beaten, beside an elephant that attacks him. */
  const attacked = (extra: Partial<Scenario> = {}) => {
    const s = start(HYDASPES, 3, extra);
    s.active = 'persia';
    const [e, c] = [getUnit(s, 'p_elephants1')!, getUnit(s, 'm_coenus')!];
    // everybody else out of the way, but there, or the army is broken already
    s.units.forEach((u, i) => Object.assign(u, { x: i % s.scenario.width, y: u.side === 'macedon' ? 0 : s.scenario.height - 1 }));
    Object.assign(c, { x: 10, y: 6, hp: 1 });
    Object.assign(e, { x: 11, y: 6, moved: false, acted: false });
    s.terrain = s.terrain.map((row) => row.map(() => 'plain' as const));
    return { s, outcome: performAction(s, { unitId: e.id, to: { x: 11, y: 6 }, then: 'attack', targetId: c.id }) };
  };

  it('comes of an attack in a battle, and the log says so', () => {
    const { s, outcome } = attacked();
    expect(outcome.falls).toMatchObject([{ name: 'Coenus', dead: true, whole: false }]);
    expect(s.log.join('\n')).toContain('Coenus has fallen. Their units make a nerve check: ');
  });

  it('leaves nobody who stands: a fight to the last unit is over, but not in a replay from before', () => {
    const last = (extra: Partial<Scenario> = {}) => {
      const s = createGame({ ...annihilationVersion(HYDASPES), ...extra, advanced: [...STANDARD_RULES] }, 1);
      s.units = s.units.filter((u) => u.side === 'macedon' || u.id === 'p_foot1' || u.id === 'p_foot2');
      getUnit(s, 'p_foot1')!.routed = true;
      checkVictory(s);
      expect(s.result).toBeNull(); // one of them still stands
      getUnit(s, 'p_foot2')!.routed = true;
      checkVictory(s);
      return s.result?.winner;
    };
    expect([last(), last({ oldFall: true })]).toEqual(['macedon', undefined]);
  });

  it('means nothing in a replay from before, nor without morale', () => {
    expect(attacked({ oldFall: true }).outcome.falls).toBeUndefined();
    const s = createGame({ ...HYDASPES, advanced: [] }, 1);
    expect(shakenBy(s, getUnit(s, 'm_royal')!)).toEqual([]);
  });

  it('is on the card of the unit he is with', () => {
    const s = start(HYDASPES);
    expect(unitRow(s, getUnit(s, 'm_coenus')!).notes).toContain('If it falls: nerve check for 1 unit');
    expect(unitRow(s, getUnit(s, 'm_demetrius')!).notes.join()).not.toContain('If it falls');
  });
});
