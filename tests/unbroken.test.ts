// An army cannot break while every objective it has to keep is at 200/200: only the army that wins when time runs out.
import { describe, expect, it } from 'vitest';
import { CAPTURE_POINTS } from '../src/engine/data';
import { attack, canRout, capture, endTurn, shielded, shielding } from '../src/engine/rules';
import type { Scenario } from '../src/engine/types';
import { breakingPoint, why, untilTaken } from '../src/engine/why';
import { BATTLES } from '@setting/scenario/index';
import { field, the, u } from './field';

const open = (w: number, h = 3) => Array.from({ length: h }, () => '.'.repeat(w));
const hill: Scenario['objectives'] = [{ id: 'hill', name: 'the hill', x: 2, y: 1, owner: 'confederate', capturedBy: 'union' }];
const marks = { routThreshold: { union: 0.6, confederate: 0.6 } };
/** The Confederates win when time runs out, and have the hill to keep. One hit takes them below their mark. */
const stand = (more: Partial<Scenario> = {}) =>
  field(open(6), [u('a', 'union', 0, 0), u('taker', 'union', 2, 1), u('b', 'confederate', 1, 0, 'infantry', 10), u('c', 'confederate', 5, 2, 'infantry', 10)], { objectives: hill, ...marks, ...more });

describe('an army that has its objectives at 200/200', () => {
  it('does not break, however few men it has left', () => {
    const s = stand();
    expect(shielding(s, 'confederate').map((o) => o.name)).toEqual(['the hill']);
    expect(shielded(s, 'confederate')).toBe(true);
    expect(canRout(s, 'confederate')).toBe(false);
    attack(s, the(s, 'a'), the(s, 'b'));
    expect(s.result).toBeNull();
  });

  it('can break as soon as the enemy begins to take one, and the log says so by its name', () => {
    const s = stand();
    attack(s, the(s, 'a'), the(s, 'b'));
    capture(s, the(s, 'taker'));
    expect(s.objectives[0].capturePoints).toBeLessThan(CAPTURE_POINTS);
    expect(s.log).toContain(`The Confederate army can break now: the hill is below ${CAPTURE_POINTS}/${CAPTURE_POINTS}.`);
    expect(s.result).toMatchObject({ winner: 'union', reason: 'rout' });
  });

  it('cannot break again once the objective is won back to 200/200', () => {
    const s = stand({ advanced: ['contested'] });
    capture(s, the(s, 'taker'));
    expect(shielded(s, 'confederate')).toBe(false);
    // the attackers leave, and a Confederate unit stands on it to the end of its own turn
    Object.assign(the(s, 'taker'), { x: 4, y: 0 });
    Object.assign(the(s, 'c'), { x: 2, y: 1, hp: 100 });
    endTurn(s);
    endTurn(s);
    expect(s.objectives[0].capturePoints).toBe(CAPTURE_POINTS);
    expect(shielded(s, 'confederate')).toBe(true);
    expect(s.log).toContain(`The Confederate army cannot break: the hill is back at ${CAPTURE_POINTS}/${CAPTURE_POINTS}.`);
  });

  it('breaks as before if it is the side that loses when time runs out', () => {
    const s = stand({ turnLimitWinner: 'union' });
    expect(shielding(s, 'confederate')).toEqual([]);
    attack(s, the(s, 'a'), the(s, 'b'));
    expect(s.result).toMatchObject({ winner: 'union', reason: 'rout' });
  });

  it('breaks as before in a replay from before the rule', () => {
    const s = stand({ oldBreak: true });
    attack(s, the(s, 'a'), the(s, 'b'));
    expect(s.result).toMatchObject({ winner: 'union', reason: 'rout' });
  });

  it('does not break before the turn its battle names, and the note on its bar says so', () => {
    // the Union loses when time runs out here, so nothing else keeps it from breaking
    const s = field(open(6), [u('a', 'union', 0, 0, 'infantry', 10), u('rest', 'union', 5, 2, 'infantry', 10), u('b', 'confederate', 1, 0)], { ...marks, noRoutBefore: { union: 3 } });
    expect(canRout(s, 'union')).toBe(false);
    expect(breakingPoint(s, 'union')).toContain('Not before turn 3');
    s.turn = 3;
    expect(canRout(s, 'union')).toBe(true);
    expect(breakingPoint(s, 'union')).not.toContain('Not before');
  });

  it('keeps the Confederates at Gettysburg on the field until Pickett has charged', () => {
    const b = BATTLES.find((x) => x.id === 'gettysburg-1863')!;
    const last = Math.max(...b.charges!.filter((c) => c.units.some((id) => id.startsWith('c_'))).map((c) => c.until));
    expect(b.noRoutBefore).toEqual({ confederate: last + 1 });
  });

  it('is told by the names of the objectives, and their points', () => {
    const s = stand();
    expect(breakingPoint(s, 'confederate')).toBe('Cannot break while the hill is at 200/200\nOnce it is below 200/200: breaks below 60%');
    expect(why(s, null).join('\n')).toContain('Confederate army: 100% left, cannot break while the hill is at 200/200.');
    expect(untilTaken('Persians', s.objectives)).toBe('Persians cannot break until you start to take the hill.');
    expect(untilTaken('Persians', [{ ...s.objectives[0], name: 'The ford' }, s.objectives[0]])).toBe('Persians cannot break until you start to take one of these: the ford and the hill.');
    capture(s, the(s, 'taker'));
    expect(breakingPoint(s, 'confederate')).toContain('Will break or rout below 60%');
    expect(breakingPoint(s, 'confederate')).toContain('Cannot break once the hill is back at 200/200');
    // (and whoever is about to take it from them cannot break either)
    expect(breakingPoint(s, 'union')).toContain('Cannot break while it is about to take the hill');
  });

  it.each(BATTLES.map((b) => [b.id, b] as const))('%s: only the side that wins when time runs out, and only by objectives the other side can take', (_, b) => {
    const s = field(b.map, b.units, b);
    const loser = b.turnLimitWinner === 'union' ? 'confederate' : 'union';
    expect(shielding(s, loser)).toEqual([]);
    for (const o of shielding(s, b.turnLimitWinner)) expect(o).toMatchObject({ owner: b.turnLimitWinner, capturedBy: loser });
  });
});
