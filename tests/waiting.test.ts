// Those who wait for their turn, those kept back, and an army that needs every place: who counts when a general looks for a strategy (src/engine/commander.ts).
import { describe, expect, it } from 'vitest';
import { nextAIAction } from '../src/engine/ai';
import { CALL_IN, mannerOf } from '../src/engine/commander';
import { FOOT, kindsThat } from '../src/engine/kinds';
import { mannerFor } from '../src/engine/manner';
import { otherSide, SIDES } from '../src/engine/sides';
import type { AIOrder, GameState, Scenario, Side, UnitSpec } from '../src/engine/types';
import { MANNERS } from '@setting/scenario/manners';
import { ROSTER_ORDER } from '@setting/units';
import { field, parts, u } from './field';

const [US, THEM] = SIDES;
const RIDER = kindsThat('rides').find((k) => ROSTER_ORDER.includes(k))!;
const row = Array.from({ length: 13 }, () => '.'.repeat(24));
const place = (id: string, x: number, y: number) => ({ id, name: id, x, y, owner: THEM, capturedBy: otherSide(THEM) });
const guard = (id: string, x: number, y: number): UnitSpec => ({ ...u(id, THEM, x, y, FOOT), order: { kind: 'hold', radius: 0 } });
const foot = (n = 5, order?: AIOrder): UnitSpec[] => Array.from({ length: n }, (_, i) => ({ ...u(`f${i}`, US, 3, 4 + i, FOOT), ...(order ? { order } : {}) }));
const riders = (order?: AIOrder): UnitSpec[] => [0, 1, 2].map((i) => ({ ...u(`r${i}`, US, 3 - i, 11, RIDER), ...(order ? { order } : {}) }));
const line = [...[0, 1, 2, 3, 4].map((i) => guard(`g${i}`, 14, 4 + i)), guard('last', 20, 6)];
const battle = (units: UnitSpec[], more: Partial<Scenario> = {}) => field(row, units, { objectives: [place('hill', 20, 6)], turnLimit: 20, firstSide: US, routThreshold: { [US]: 0, [THEM]: 0 } as Record<Side, number>, ...more });
const design = (s: GameState) => {
  nextAIAction(s);
  return parts(s.designs![US]!);
};
const until = (untilTurn: number, fixed?: boolean): AIOrder => ({ kind: 'hold', radius: 1, untilTurn, ...(fixed ? { fixed } : {}) });
const soon = 1 + CALL_IN.early;

describe('Those who wait for their turn', () => {
  const cavalry = (order: AIOrder) => design(battle([...foot(), ...riders(order), ...line]));

  it('are called in early when the attack has begun and a strategy needs them', () => {
    const d = cavalry(until(soon));
    expect(d.strategy?.id).toBe('flank');
    for (const id of ['r0', 'r1', 'r2']) expect(d.tasks[id]?.as, id).toBe('flank');
  });

  it('stay in the attack once they have been called', () => {
    const s = battle([...foot(), ...riders(until(soon)), ...line]);
    design(s);
    s.turn++;
    const d = design(s);
    for (const id of ['r0', 'r1', 'r2']) expect(['flank', 'take'], id).toContain(d.tasks[id]?.as);
  });

  it('do not go home when the strategy that called them is given up, and they were only fighting somebody last turn', () => {
    const s = battle([...foot(), ...riders(until(15)), ...line]);
    const strike = { place: 'g0', as: 'strike' } as const;
    design(s);
    // the turn after they were called: each of them goes for an enemy, and then the general has no strategy any more
    s.designs = { [US]: { turn: 0, plan: 'take', main: 'hill', go: true, since: 0, sent: 5, joined: ['r0', 'r1', 'r2'], tasks: { r0: strike, r1: strike, r2: strike } } } as GameState['designs'];
    const d = design(s);
    for (const id of ['r0', 'r1', 'r2']) expect(d.tasks[id], id).toBeDefined();
    expect(d.joined).toEqual(['r0', 'r1', 'r2']);
  });

  it('stay where they are if their turn is a long way off, or if the wait is history itself', () => {
    for (const order of [until(soon + 1), until(soon, true)]) {
      const d = cavalry(order);
      expect(d.strategy?.id).not.toBe('flank');
      for (const id of ['r0', 'r1', 'r2']) expect(d.tasks[id], id).toBeUndefined();
    }
  });

  it('do not begin the attack themselves', () => {
    expect(design(battle([...foot(5, until(soon)), ...riders(until(soon)), ...line])).tasks).toEqual({});
  });

  it('wait no longer with an enemy beside them, but for a wait that is history', () => {
    const met = (order: AIOrder) => design(battle([...foot(2, order), guard('near', 4, 4), ...line])).tasks.f0?.as;
    expect(met(until(15))).toBe('take');
    expect(met(until(15, true))).toBeUndefined();
  });
});

describe('Who counts for a strategy', () => {
  it('is everybody who attacks, for a side that needs every place: too few go for either one', () => {
    // the riders are nearer to one place and the foot to the other
    const places = [place('hill', 12, 2), place('mill', 16, 12)];
    const units = [...[0, 1, 2, 3, 4].map((i) => u(`f${i}`, US, 3, i, FOOT)), ...[0, 1, 2].map((i) => u(`r${i}`, US, 11 - i, 12, RIDER)), ...[0, 1, 2, 3, 4].map((i) => guard(`g${i}`, 11, i)), guard('miller', 16, 12)];
    const d = design(battle(units, { objectives: places, needsAll: [US] }));
    expect(d.strategy).toBeDefined();
  });

  it('is the army without those a general keeps back, and they stay out of it', () => {
    const chief = Object.keys(MANNERS).find((id) => mannerFor(id).reserve >= 0.2)!;
    const s = battle([...Array.from({ length: 9 }, (_, i) => u(`f${i}`, US, 13 - (i % 2), 2 + i, FOOT)), guard('last', 20, 6), guard('g0', 19, 5), guard('g1', 19, 7), guard('g2', 19, 6)], { chief: { [US]: chief } });
    const kept = Math.floor(9 * mannerOf(s, US).reserve);
    expect(kept).toBeGreaterThan(0);
    const d = design(s);
    expect(d.strategy?.id).toBe('converge');
    const parts = Object.keys(d.strategy!.tasks!);
    expect(parts).toHaveLength(9 - kept);
    for (const [id, t] of Object.entries(d.tasks)) if (!parts.includes(id)) expect(t.as, id).toBe('reserve');
  });
});
