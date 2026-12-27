// Five Forks: while Pickett is at the shad bake, nobody is in command.
import { expect, it } from 'vitest';
import { bonusFor, moveOf } from '../src/engine/bonus';
import { performAction } from '../src/engine/actions';
import { nextAIAction } from '../src/engine/ai';
import { createGame, endTurn, fireEvents, STANDARD_RULES } from '../src/engine/rules';
import { findBattle } from '../src/scenario/index';
import { the } from './field';

it('the Confederates are slower without their generals, and as before when they are back', () => {
  const s = createGame(findBattle('five-forks-1865')!);
  const at = (turn: number) => {
    s.turn = turn;
    return [moveOf(s, the(s, 'c_corse')), bonusFor(s, the(s, 'c_corse'))?.active, moveOf(s, the(s, 'u_gregg'))];
  };
  const before = at(9);
  expect(before[1]).toBe(true);
  for (const turn of [10, 12]) expect(at(turn)).toEqual([(before[0] as number) - 1, false, before[2]]);
  expect(at(13)).toEqual(before);
});

const FIFTH = ['u_winthrop', 'u_gwyn', 'u_bowerman', 'u_chamberlain', 'u_gregory', 'u_bartlett', 'u_kellogg', 'u_baxter', 'u_coulter'];
const FIVE_FORKS = findBattle('five-forks-1865')!;
const arriving = () => FIVE_FORKS.reinforcements.flatMap((r) => r.units).filter((v) => FIFTH.includes(v.id));

it("the computer's Fifth Corps has orders to form up where it arrives until turn 9, and to attack after that", () => {
  expect(arriving()).toHaveLength(FIFTH.length);
  for (const v of arriving()) expect(v.order, v.id).toEqual({ kind: 'defend', x: v.x, y: v.y, radius: 1, untilTurn: 9, then: { kind: 'attack' } });
});

it('with the computer leading both armies, the Fifth Corps is still forming up when turn 9 begins, and at the breastworks by turn 12', () => {
  const s = createGame({ ...FIVE_FORKS, advanced: [...STANDARD_RULES] }, 1);
  fireEvents(s, 'start');
  const until = (turn: number) => {
    for (let n = 0; n < 8000 && !s.result && s.turn < turn; n++) {
      const a = nextAIAction(s);
      if (a) performAction(s, a);
      else endTurn(s);
    }
    return s.units.filter((v) => FIFTH.includes(v.id));
  };
  const far = (v: { id: string; x: number; y: number }) => {
    const came = arriving().find((a) => a.id === v.id)!;
    return Math.abs(v.x - came.x) + Math.abs(v.y - came.y);
  };
  const forming = until(9);
  expect(forming.length).toBeGreaterThan(6);
  expect(forming.filter((v) => far(v) <= 2).length, 'within 2 tiles of where they came on').toBeGreaterThanOrEqual(forming.length - 1);
  // the breastworks are on row 5, and the angle at their east end
  const attacking = until(12);
  expect(attacking.filter((v) => v.y <= 6).length, 'at the breastworks').toBeGreaterThanOrEqual(3);
});
