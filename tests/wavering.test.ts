// Contingents that stand and watch who is winning (src/engine/wavering.ts).
import { describe, expect, it } from 'vitest';
import { nextAIAction } from '../src/engine/ai';
import { endTurn, shareLeft, targetsFrom } from '../src/engine/rules';
import { otherSide, SIDES } from '../src/engine/sides';
import type { GameState, Scenario, Side } from '../src/engine/types';
import { field, the, u } from './field';

const open = Array.from({ length: 7 }, () => '.'.repeat(16));
/** One unit each, far apart, and two of `side` between them who wait. */
const watched = (side: Side, behind: 'over' | 'watch', more: Partial<Scenario> = {}): GameState =>
  field(open, [u('mine', side, 1, 3), u('foe', otherSide(side), 14, 3), u('w1', side, 7, 1), u('w2', side, 8, 1)], {
    wavering: [{ name: 'The lords on the hill', units: ['w1', 'w2'], decides: 3, behind, joins: 'join in', goes: 'change sides', why: 'Watching' }],
    ...more,
  });
const toTurn = (s: GameState, turn: number) => {
  while (s.turn < turn) endTurn(s);
  return s;
};

describe.each(SIDES)('Those of the %s who wait to see who wins', (side) => {
  it('take no orders and count for neither army until they have made up their minds', () => {
    const s = watched(side, 'over');
    expect(s.fielded[side]).toBe(100);
    if (s.active !== side) endTurn(s);
    expect(the(s, 'w1')).toMatchObject({ waits: true, acted: true });
    expect(the(s, 'mine').acted).toBe(false);
  });

  it('join in when their own army has as much of its strength left', () => {
    const s = toTurn(watched(side, 'over'), 3);
    expect(the(s, 'w1')).toMatchObject({ side });
    expect(the(s, 'w1').waits).toBeUndefined();
    expect(s.fielded[side]).toBe(300);
  });

  it('go over when it has less, and are counted there', () => {
    const s = watched(side, 'over');
    the(s, 'mine').hp = 60;
    toTurn(s, 3);
    expect(s.units.filter((v) => v.side === otherSide(side)).map((v) => v.id).sort()).toEqual(['foe', 'w1', 'w2']);
    expect(s.fielded).toMatchObject({ [side]: 100, [otherSide(side)]: 300 });
    expect(shareLeft(s, side)).toBeCloseTo(0.6);
  });

  it('or go on watching, and look again every turn', () => {
    const s = watched(side, 'watch');
    the(s, 'mine').hp = 60;
    toTurn(s, 5);
    expect(the(s, 'w1')).toMatchObject({ side, waits: true });
    the(s, 'foe').hp = 50;
    toTurn(s, 6);
    expect(the(s, 'w1').waits).toBeUndefined();
  });

  it('make up their minds at once when one of them is attacked, and those who only watched fight back', () => {
    const s = watched(side, 'watch');
    the(s, 'mine').hp = 60;
    the(s, 'w2').hp = 80;
    endTurn(s);
    expect(the(s, 'w1')).toMatchObject({ side });
    expect(the(s, 'w1').waits).toBeUndefined();
  });

  it('are left alone by the computer, though a player may attack them', () => {
    const s = watched(side, 'over');
    if (s.active === side) endTurn(s);
    Object.assign(the(s, 'foe'), { x: 7, y: 2 });
    expect(targetsFrom(s, the(s, 'foe'), the(s, 'foe')).map((t) => t.id)).toContain('w1');
    const act = nextAIAction(s);
    expect(act?.then === 'attack' ? act.targetId : 'nobody').not.toMatch(/^w/);
    expect(s.units).toHaveLength(4);
  });
});
