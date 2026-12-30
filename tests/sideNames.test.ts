// A battle that names its own sides: the war has two, but not every battle of it was fought by the same two peoples.

import { describe, expect, it } from 'vitest';
import { FIRST, SECOND, SIDE, sideIn, sidesWith, sidesWithIn, TheyIn, bareSideIn, oneOrManyIn } from '../src/engine/sides';
import { endTurn } from '../src/engine/rules';
import { lastTurns, unlessFallen } from '../src/engine/why';
import { shortGoal, sideDoes } from '../src/ui/goalLine';
import { labelKinds } from '../src/ui/labelKinds';
import { field, u } from './field';

const sides = { [SECOND]: { name: 'Indian', they: 'the Indians', many: true, theirs: "the Indians'", heads: 'Indians', cause: 'Indian army', brief: 'Ind.', letter: 'I' } };

describe('a side as a battle has it', () => {
  it("is the war's where the battle says nothing", () => {
    expect(sideIn(null, FIRST)).toBe(SIDE[FIRST]);
    expect(sideIn({ sides }, FIRST)).toBe(SIDE[FIRST]);
    expect(sideIn({}, SECOND)).toBe(SIDE[SECOND]);
  });
  it("has the battle's words and keeps the war's marks", () => {
    const indian = sideIn({ sides }, SECOND);
    expect(indian.name).toBe('Indian');
    expect(indian.look).toBe(SIDE[SECOND].look);
    expect(indian.square).toBe(SIDE[SECOND].square);
    expect(TheyIn({ sides }, SECOND)).toBe('The Indians');
    expect(bareSideIn({ sides }, SECOND)).toBe('Indians');
    expect(oneOrManyIn({ sides }, SECOND, 'has', 'have')).toBe('have');
    expect(sideDoes(SECOND, 'hold', { sides })).toBe('Indians hold');
    expect(sidesWithIn({ sides }, (s) => (s === FIRST ? 1 : 2), ' · ')).toBe(`${SIDE[FIRST].name} 1 · Indian 2`);
    expect(sidesWithIn(null, () => 0)).toBe(sidesWith(() => 0));
  });
});

describe('a battle with sides of its own', () => {
  const hill = () =>
    field(['...*....'], [u('a', FIRST, 0, 0), u('foe', SECOND, 7, 0)], { turnLimit: 3, turnLimitWinner: SECOND, sides, objectives: [{ id: 'hill', name: 'The hill', x: 3, y: 0, owner: SECOND, capturedBy: FIRST }] });
  it('names them in what it says while it is fought', () => {
    const s = hill();
    expect(labelKinds(FIRST, s).sides.enemy.name).toBe('Enemy units: Indian');
    expect(lastTurns(s, null)).toContain('the Indians win');
    expect(unlessFallen(s)).toBe('unless the hill falls');
    expect(shortGoal('★ Indians win in 3 turns', false, s.scenario)).toBe('★ Ind. win in 3 turns');
  });
  it('names them in how it ends', () => {
    const s = hill();
    for (let i = 0; i < 12 && !s.result; i++) endTurn(s);
    expect(s.result?.winner).toBe(SECOND);
    expect(s.result?.detail).toContain("the Indians'");
    expect(s.result?.detail).not.toContain(SIDE[SECOND].theirs);
  });
});
