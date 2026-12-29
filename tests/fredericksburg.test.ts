// The bridges at Fredericksburg: built under fire from the town, by the computer and as it was, before the main attack.
// And whom the computer's Union goes at when it reaches a hill.
import { expect, it } from 'vitest';
import { performAction } from '../src/engine/actions';
import { nextAIAction } from '../src/engine/ai';
import { nextHistoricalAction } from '../src/engine/history';
import { createGame, endTurn, STANDARD_RULES, toBridge } from '../src/engine/rules';
import type { GameState } from '../src/engine/types';
import { findBattle } from '@setting/scenario/index';

const ID = 'fredericksburg-1862';
const start = (asItWas?: boolean) => createGame({ ...findBattle(ID)!, advanced: [...STANDARD_RULES], asItWas }, 1);
const until = (s: GameState, turn: number, next: (s: GameState) => ReturnType<typeof nextAIAction>) => {
  while (!s.result && s.turn < turn) {
    for (let n = 0, a = next(s); a && !s.result && n < 200; n++, a = next(s)) performAction(s, a);
    endTurn(s);
  }
};

it('starts with two bridges to build, and nobody in the town but the men from Mississippi', () => {
  const s = start();
  expect(toBridge(s)).toHaveLength(4);
  expect(s.units.filter((u) => u.side === 'union' && u.x < 18)).toEqual([]);
  expect(s.units.filter((u) => u.side === 'confederate' && u.x > 12).map((u) => u.leader).sort()).toEqual(['Brig. Gen. William Barksdale', 'Col. Benjamin Humphreys', 'Lt. Col. John Fiser']);
});

it('the computer builds both, each crew its own, and its men cross', () => {
  const s = start();
  until(s, 8, nextAIAction);
  expect(toBridge(s)).toEqual([]);
  expect(s.units.filter((u) => u.side === 'union' && u.x < 16 && u.y < 7).length).toBeGreaterThan(2);
});

it('as it was, they are shot at and done on the evening of December 11', () => {
  const s = start(true);
  until(s, 4, nextHistoricalAction);
  expect(toBridge(s)).toEqual([]);
  for (const id of ['u_engineers', 'u_engineers2']) {
    const u = s.units.find((v) => v.id === id)!;
    expect(u.hp, id).toBeLessThan(u.start!);
  }
});

it("the computer's Union goes at the brigade on Marye's Heights, and not at a weaker one beside it", () => {
  // Ransom's brigade stands on the Heights at full strength, Kershaw's in the sunken road with 6 health, and Kimball's brigade can reach both
  const choice = (assault?: number) => {
    const s = createGame({ ...findBattle(ID)!, advanced: [...STANDARD_RULES], assault }, 1);
    s.units = s.units.filter((u) => ['c_ransom', 'c_kershaw', 'u_kimball'].includes(u.id));
    const unit = (id: string) => s.units.find((u) => u.id === id)!;
    Object.assign(unit('c_kershaw'), { x: 8, y: 4, hp: 60 });
    Object.assign(unit('u_kimball'), { x: 7, y: 4 });
    s.objectives = s.objectives.filter((o) => o.id === 'marye'); // nobody is left on the other hill, and he would walk there
    s.turn = 12;
    s.active = 'union';
    return nextAIAction(s);
  };
  expect(findBattle(ID)!.assault).toBe(8);
  expect(choice(8)).toMatchObject({ then: 'attack', targetId: 'c_ransom' });
  // without it the weaker brigade is the better fight, and the Heights are never taken
  expect(choice(undefined)).toMatchObject({ then: 'attack', targetId: 'c_kershaw' });
  // the same at the Crater, for whoever stands on Blandford Church
  expect(findBattle('crater-1864')!.assault).toBe(8);
});
