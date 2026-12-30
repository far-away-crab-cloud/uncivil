// Shifts on the wall (src/engine/strategies.ts), at Tyre: only the wall guards of a city can stand on its wall, so no other war has them.

import { describe, expect, it } from 'vitest';
import { nextAIAction } from '@core/engine/ai';
import { createGame, terrainAt } from '@core/engine/rules';
import { type Look, SHIFTS, STRATEGIES } from '@core/engine/strategies';
import type { GameState, Unit } from '@core/engine/types';
import { TYRE } from '@setting/scenario/tyre';

const siege = (): GameState => {
  const s = createGame({ ...TYRE, advanced: [] }, 1);
  s.active = TYRE.walls!.side!;
  return s;
};
const guards = (s: GameState): Unit[] => s.units.filter((u) => u.side === s.active && terrainAt(s, u.x, u.y) === 'wall');
const drawn = (s: GameState) => {
  nextAIAction(s);
  return s.designs![s.active]!;
};
const parted = (s: GameState) => Object.values(drawn(s).tasks).filter((t) => t.as === 'back' || t.as === 'bait');

describe('Shifts on the wall', () => {
  it.each([[2, 'bait'], [7, 'post']])('sends a fresh guard for a worn one, who holds his place until the other is near: %i tiles off', (off, as) => {
    const s = siege();
    const worn = guards(s).find((u) => u.x === 8)!;
    const fresh = guards(s).find((u) => u.x === 17)!;
    worn.hp = 40;
    Object.assign(fresh, { x: 8 + off, y: worn.y });
    s.units = s.units.filter((u) => u === fresh || u.x !== fresh.x || u.y !== fresh.y);
    const d = drawn(s);
    expect(d.strategy?.id).toBe('shifts');
    expect(d.tasks[fresh.id]).toEqual({ place: `${worn.x},${worn.y}`, as: 'back' });
    expect(d.tasks[worn.id]?.as).toBe(as);
  });

  it('lets the worn one rest while another is on his stretch, and the other keep it', () => {
    const s = siege();
    const [worn, fresh] = guards(s);
    const at = { x: worn.x, y: worn.y };
    worn.hp = SHIFTS.worn;
    s.designs = { [s.active]: { turn: 1, plan: 'keep', main: null, go: true, since: 1, sent: 0, strategy: { id: 'shifts', go: false, since: 1 }, tasks: { [worn.id]: { place: '15,6', as: 'bait' }, [fresh.id]: { place: `${at.x},${at.y}`, as: 'back' } } } } as GameState['designs'];
    s.designs![s.active]!.strategy!.tasks = { ...s.designs![s.active]!.tasks };
    Object.assign(worn, { x: 15, y: 6, order: { kind: 'defend', ...at, radius: 0 } });
    Object.assign(fresh, at);
    s.turn = 2;
    const { tasks } = drawn(s);
    expect(tasks[fresh.id]).toEqual({ place: `${at.x},${at.y}`, as: 'back' });
    expect(tasks[worn.id]?.as).toBe('bait');
  });

  it('goes on while anybody is left, and copes when guards or besiegers are gone', () => {
    const wall = STRATEGIES.find((x) => x.id === 'shifts')!;
    const { fits } = wall;
    const seen: Look[] = [];
    wall.fits = (look) => (seen.push(look), fits(look));
    const s = siege();
    guards(s)[0].hp = 40;
    drawn(s);
    wall.fits = fits;
    expect(seen.length).toBeGreaterThan(0);
    for (const look of seen)
      for (const [force, foes] of [[look.force, []], [[], look.foes], [look.force.slice(0, 1), look.foes.slice(0, 1)], [look.force.slice(2), look.foes]] as [Unit[], Unit[]][]) {
        const units = look.state.units.filter((u) => (u.side === look.side ? !look.force.includes(u) || force.includes(u) : foes.includes(u)));
        const now: Look = { ...look, state: { ...look.state, units }, force, all: force, foes, has: 'shifts', who: look.force.slice(0, 2).map((u) => u.id) };
        const fit = wall.fits(now);
        expect(fit).toBeGreaterThanOrEqual(0);
        expect(fit).toBeLessThanOrEqual(1);
        if (fit) for (const go of [wall.begins(now), true]) for (const [u, t] of wall.tasks(now, go)) expect(`${u.id} ${t.place}`).not.toMatch(/NaN|undefined/);
      }
  });

  it('changes nobody as long as they are fresh, or all worn alike', () => {
    expect(parted(siege())).toEqual([]);
    const s = siege();
    for (const u of guards(s)) u.hp = 50;
    expect(parted(s)).toEqual([]);
  });
});
