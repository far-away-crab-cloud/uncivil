// Places with capture points of their own, and how the computer's general reckons with them and with a unit that must not be lost.
import { describe, expect, it } from 'vitest';
import { nextAIAction } from '../src/engine/ai';
import { CAPTURE_POINTS, wholeOf } from '../src/engine/data';
import { FOOT } from '../src/engine/kinds';
import { capture, shielded, untouched } from '../src/engine/rules';
import { otherSide, SIDES } from '../src/engine/sides';
import { mates } from '../src/engine/targets';
import type { Scenario, Side, UnitSpec } from '../src/engine/types';
import { battleBefore } from '../src/replay';
import { objectiveNote } from '../src/ui/goalLine';
import { pointsLine } from '../src/war/nights';
import { field, the, u } from './field';

const [US, THEM] = SIDES;
const row = Array.from({ length: 13 }, () => '.'.repeat(24));
const place = (id: string, x: number, y: number, whole?: number) => ({ id, name: id, x, y, owner: THEM, capturedBy: otherSide(THEM), ...(whole ? { whole } : {}) });
const never = { [US]: 0, [THEM]: 0 } as Record<Side, number>;
const battle = (units: UnitSpec[], more: Partial<Scenario> = {}) => field(row, units, { turnLimit: 20, firstSide: US, routThreshold: never, ...more });
const still = (id: string, x: number, y: number, side: Side = THEM): UnitSpec => ({ ...u(id, side, x, y, FOOT), order: { kind: 'hold', radius: 0 } });

describe('A place with 300 capture points', () => {
  const turns = (whole: number | undefined, friends: number) => {
    const beside = [[11, 6], [9, 6], [10, 5], [10, 7]].slice(0, friends).map(([x, y], i) => u(`f${i}`, US, x, y, FOOT));
    const s = battle([u('a', US, 10, 6, FOOT), ...beside, still('far', 22, 1)], { objectives: [place('depot', 10, 6, whole)] });
    for (let n = 1; n < 9; n++) if (capture(s, the(s, 'a')).done) return n;
    return 9;
  };

  it('takes one unit three turns, and two with three friends beside it', () => {
    expect([turns(undefined, 0), turns(300, 0), turns(300, 3)]).toEqual([2, 3, 2]);
  });

  it('keeps its army from breaking only while all 300 are left', () => {
    const s = battle([u('a', US, 10, 6, FOOT), still('b', 22, 1)], { objectives: [place('depot', 10, 6, 300)], turnLimitWinner: THEM, routThreshold: { ...never, [THEM]: 0.2 } });
    expect(shielded(s, THEM)).toBe(true);
    s.objectives[0].capturePoints = 250;
    expect(shielded(s, THEM)).toBe(false);
  });

  it('has a note with its points, the turns they take, who wins by it and whom it keeps from breaking', () => {
    const more = { turnLimitWinner: THEM, routThreshold: { ...never, [THEM]: 0.2 } };
    const at = (objectives: ReturnType<typeof place>[], extra: Partial<Scenario> = {}) => battle([u('a', US, 1, 1, FOOT), still('b', 22, 1)], { objectives, ...more, ...extra });
    const note = (s: ReturnType<typeof at>) => objectiveNote(s, s.objectives[0]);
    const two = at([place('depot', 10, 6, 300), place('hill', 4, 6)]);
    expect(note(two)).toMatch(/^Depot: 300 of 300 capture points\.\nMore than the usual 200\.\nOne unit at full health needs 3 turns/);
    expect(note(two)).toMatch(/by capturing it, without any other\.\nThe .+ army cannot break until somebody begins to take an objective\.$/);
    two.objectives[0].capturePoints = 90;
    expect(note(two)).toContain('90 of 300');
    expect(note(two)).not.toContain('cannot break');
    expect(note(at([place('depot', 10, 6), place('hill', 4, 6)], { needsAll: [US] }))).toMatch(/needs? hill as well to win/);
    expect(note(at([place('depot', 10, 6)]))).not.toContain('usual');
  });

  it('is named with its own number, in the notes and in the orders', () => {
    expect(untouched([{ name: 'the hill' }, { name: 'the mill' }])).toBe('the hill and the mill are at 200/200');
    expect(untouched([{ name: 'the hill' }, { name: 'the depot', whole: 300 }])).toBe('the hill is at 200/200 and the depot at 300/300');
    const sc = battle([], { objectives: [place('the hill', 1, 1), place('the depot', 5, 5, 300)] }).scenario;
    expect(pointsLine(sc)).toMatch(/^The depot has 300 capture points, not 200/);
    expect(pointsLine({ ...sc, objectives: [sc.objectives[0]] })).toBeNull();
  });

  it('has the usual number in a replay from before there were any', () => {
    const sc = battle([], { objectives: [place('depot', 5, 5, 300)] }).scenario;
    expect(wholeOf(battleBefore(sc, 69).objectives[0])).toBe(CAPTURE_POINTS);
    expect(wholeOf(battleBefore(sc, 70).objectives[0])).toBe(300);
  });

  it('is the second choice of the general, of two places as far off and as well held', () => {
    const main = (north?: number, south?: number) => {
      const s = battle([...[4, 5, 6, 7, 8].map((y) => u(`a${y}`, US, 3, y, FOOT)), still('n', 12, 2), still('s', 12, 10)], { objectives: [place('north', 12, 2, north), place('south', 12, 10, south)] });
      nextAIAction(s);
      return s.designs![US]!.main;
    };
    expect([main(300), main(undefined, 300)]).toEqual(['south', 'north']);
  });
});

describe('A unit whose loss loses the battle', () => {
  const heart = { [THEM]: { unit: 'general', lost: 'He is gone.' } };

  it('calls even those who wait for their turn when the enemy is on his way to it, as a place would', () => {
    const helped = (own: boolean) => {
      const s = battle([...[5, 6, 7].map((y) => u(`a${y}`, US, 9, y, FOOT)), still('general', 14, 6), ...[6, 7].map((y): UnitSpec => ({ ...u(`r${y}`, THEM, 19, y, FOOT), order: { kind: 'defend', x: 19, y, radius: 1, untilTurn: 9 } }))], { ...(own ? { heart } : {}), firstSide: THEM });
      nextAIAction(s);
      return Object.values(s.designs![THEM]!.tasks).filter((t) => t.as === 'help' && t.place === 'general').length;
    };
    expect([helped(true) > 0, helped(false)]).toEqual([true, 0]);
  });

  it('is never sent off to help others itself', () => {
    const s = battle([...[5, 6, 7].map((y) => u(`a${y}`, US, 9, y, FOOT)), still('post', 13, 6), still('general', 17, 6)], { heart, firstSide: THEM });
    nextAIAction(s);
    expect(s.designs![THEM]!.tasks.general?.as).not.toBe('help');
  });

  it('is worth any cost once an attack might destroy it, and not before', () => {
    const at = (hp: number, own = true) => {
      const s = battle([u('a', US, 9, 6, FOOT), u('general', THEM, 10, 6, FOOT, hp)], own ? { heart } : {});
      return mates(s, the(s, 'a'), the(s, 'general'), the(s, 'a'));
    };
    expect([at(5), at(100), at(5, false)]).toEqual([true, false, false]);
  });
});
