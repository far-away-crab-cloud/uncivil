// An army that has taken all it needs cannot break while the enemy has its one turn to win it back (RULES.md, the counterattack).
import { describe, expect, it } from 'vitest';
import { FOOT } from '../src/engine/kinds';
import { canRout, capture, checkVictory, closing, endTurn, winning } from '../src/engine/rules';
import { SIDES } from '../src/engine/sides';
import type { Scenario, Side } from '../src/engine/types';
import { breakingPoint } from '../src/engine/why';
import { field, the, u } from './field';

const [US, THEM] = SIDES;
const open = (w: number, h = 3) => Array.from({ length: h }, () => '.'.repeat(w));
const hill: Scenario['objectives'] = [{ id: 'hill', name: 'the hill', x: 2, y: 1, owner: THEM, capturedBy: US }];
const marks = { [US]: 0.6, [THEM]: 0.1 } as Record<Side, number>;

describe('an army that has taken all it needs', () => {
  /** The attackers are below their mark but for one unit, and that one is on the hill. The defenders have one turn left to come back. */
  const taken = (more: Partial<Scenario> = {}) => {
    const s = field(
      open(6),
      [u('a', US, 0, 0, FOOT), u('taker', US, 2, 1, FOOT), u('b', THEM, 1, 0, FOOT, 10), u('c', THEM, 1, 1, FOOT)],
      { objectives: hill, firstSide: US, turnLimitWinner: THEM, routThreshold: marks, ...more },
    );
    s.objectives[0].capturePoints = 1;
    capture(s, the(s, 'taker'));
    return s;
  };
  const lose = (s: ReturnType<typeof taken>) => {
    the(s, 'a').hp = 5;
    the(s, 'taker').hp = 60;
    s.active = THEM;
  };

  it('does not break while the enemy has its turn to win it back, and wins when that is over', () => {
    const s = taken();
    expect(s.log.at(-1)).toMatch(/one turn to win it back\. Until then the .+ army cannot break\.$/);
    lose(s);
    expect(winning(s, US)).toBe(true);
    expect(canRout(s, US)).toBe(false);
    expect(breakingPoint(s, US)).toContain('Cannot break while it has the hill');
    checkVictory(s);
    expect(s.result).toBeNull();
    endTurn(s);
    expect(s.result).toMatchObject({ winner: US, reason: 'objective' });
  });

  it('breaks at once if the place is won back and it is below its mark', () => {
    const s = taken();
    lose(s);
    Object.assign(the(s, 'taker'), { x: 4, y: 0 });
    Object.assign(the(s, 'c'), { x: 2, y: 1 });
    endTurn(s);
    expect(s.result).toMatchObject({ winner: THEM, reason: 'rout' });
  });

  it('gets nothing for one place where it needs them all', () => {
    const both = [...hill, { ...hill[0], id: 'mill', name: 'the mill', x: 5, y: 0 }];
    const s = taken({ objectives: both, needsAll: [US] });
    expect(winning(s, US)).toBe(false);
  });

  it('could still break in a replay from before the rule', () => {
    const s = taken({ oldHeld: true });
    lose(s);
    checkVictory(s);
    expect(s.result).toMatchObject({ winner: THEM, reason: 'rout' });
  });
});

describe('an army that is about to take all it needs', () => {
  /** Far below its mark, with one unit on the hill that has begun to take it. */
  const taking = (left: number, hp: number, more: Partial<Scenario> = {}) => {
    const s = field(
      open(6),
      [u('a', US, 0, 0, FOOT), u('taker', US, 2, 1, FOOT), u('b', THEM, 5, 0, FOOT), u('c', THEM, 5, 2, FOOT)],
      { objectives: hill, firstSide: US, turnLimitWinner: THEM, routThreshold: marks, ...more },
    );
    s.objectives[0].capturePoints = left;
    the(s, 'a').hp = 5;
    the(s, 'taker').hp = hp;
    return s;
  };
  const ends = (s: ReturnType<typeof taking>) => {
    checkVictory(s);
    return s.result?.reason ?? null;
  };

  it('does not break while its unit there would be done within two turns', () => {
    const s = taking(100, 50);
    expect(closing(s, US)?.id).toBe('hill');
    expect(breakingPoint(s, US)).toContain('Cannot break while it is about to take the hill');
    expect(ends(s)).toBeNull();
  });

  it('breaks when that unit is too weak, runs or is gone, and when nobody has begun', () => {
    expect(ends(taking(101, 50))).toBe('rout');
    expect(ends(taking(200, 100))).toBe('rout');
    const runs = taking(100, 50);
    the(runs, 'taker').routed = true;
    expect(ends(runs)).toBe('rout');
    const gone = taking(100, 50);
    the(gone, 'taker').x = 3;
    expect(ends(gone)).toBe('rout');
  });

  it('counts those who help from beside it', () => {
    const s = taking(140, 50);
    expect(closing(s, US)).toBeUndefined();
    Object.assign(the(s, 'a'), { x: 2, y: 0 });
    expect(closing(s, US)?.id).toBe('hill');
  });

  it('gets this only for the last place where it needs them all', () => {
    const both: Scenario['objectives'] = [...hill, { ...hill[0], id: 'mill', name: 'the mill', x: 5, y: 1 }];
    const s = taking(50, 50, { objectives: both, needsAll: [US] });
    expect(closing(s, US)).toBeUndefined();
    Object.assign(s.objectives[1], { owner: US, capturePoints: 0 });
    expect(closing(s, US)?.id).toBe('hill');
  });

  it('could still break in a replay from before the rule', () => {
    expect(ends(taking(100, 50, { oldClosing: true }))).toBe('rout');
  });
});
