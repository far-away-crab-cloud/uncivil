import { describe, expect, it } from 'vitest';
import { atStart, flagshipGoal, fromTo, heldBy, holdWords, objectiveStatus, shortGoal, sideDoes } from '../src/ui/goalLine';

describe('the objectives on a phone', () => {
  it('say who holds a place, and leave the others as they are', () => {
    expect(heldBy("★ Marye's Heights (held)", 'confederate', true)).toBe("★ Marye's Heights (C)");
    expect(heldBy('★ Cemetery Hill (held)', 'union', true)).toBe('★ Cemetery Hill (U)');
    expect(heldBy('★ Henry House (capture 90/200)', 'union', true)).toBe('★ Henry House (capture 90/200)');
  });

  it('name the sides without the letters while those are off', () => {
    expect(heldBy("★ Marye's Heights (held)", 'confederate', false)).toBe("★ Marye's Heights (Conf.)");
    expect(heldBy('★ Cemetery Hill (held)', 'union', false)).toBe('★ Cemetery Hill (Union)');
    expect(shortGoal('★ Prospect Hill (Conf.)   ★ Confederates win in 18 turns', false)).toBe('★ Prospect Hill (Conf.) ★ Conf. win in 18 turns');
    expect(shortGoal('★ Union wins in 4 turns', false)).toBe('★ Union wins in 4 turns');
  });

  it('say who wins when the turns run out, and leave out what would prevent it when it does not fit', () => {
    expect(holdWords('Persians win', 12, 'unless Babylon falls')).toBe('★ Persians win in 12 turns unless Babylon falls');
    expect(holdWords('Persians win', 1)).toBe('★ Persians win in 1 turn');
    expect(shortGoal(`★ Babylon (held)   ${holdWords('Hold out: you win', 9, 'unless Babylon falls')}`, false)).toBe('★ Babylon (held) ★ You win in 9 turns');
  });

  it('tell the player what to do about a ship that must not be lost', () => {
    expect(flagshipGoal('confederate', 'union', true)).toBe('Sink her to win');
    expect(flagshipGoal('confederate', 'confederate', true)).toBe('You lose if she sinks');
    expect(flagshipGoal('confederate', 'union', false)).toBe('Destroy them to win');
    expect(flagshipGoal('confederate', null, true)).toBe('Confederates lose if she sinks');
    expect(flagshipGoal('union', null, true)).toBe('Union loses if she sinks');
  });

  it('name that ship and what to do with her in one', () => {
    const goal = (what: string) => `★ CSS Tennessee: 100 health left   ★ ${what}   ★ Confederates win in 11 turns`;
    expect(shortGoal(goal('Sink her to win'), false)).toBe('★ Sink CSS Tennessee (100 health) ★ Conf. win in 11 turns');
    expect(shortGoal(goal('You lose if she sinks'), false)).toBe('★ Save CSS Tennessee (100 health) ★ Conf. win in 11 turns');
    expect(shortGoal(goal('Confederates lose if she sinks'), false)).toBe('★ CSS Tennessee: 100 health left ★ Conf. lose if she sinks ★ Conf. win in 11 turns');
    expect(shortGoal("★ Fort Henry's guns: 70 health left   ★ Destroy them to win", false)).toBe("★ Destroy Fort Henry's guns (70 health)");
  });

  it('leave out what the turns left say already', () => {
    expect(shortGoal('★ Fleetwood Hill: Confederates hold it   ★ Whoever holds it at night wins   ★ Confederates win in 14 turns', false)).toBe('★ Fleetwood Hill (Conf.) ★ Conf. win in 14 turns');
    expect(shortGoal('★ The crest: Union holds it   ★ Whoever holds it then wins   ★ Hold out: you win in 12 turns', false)).toBe('★ The crest (Union) ★ You win in 12 turns');
    // nobody has it, or there are no turns to go by
    expect(shortGoal('★ The crest: nobody holds it   ★ Whoever holds it at night wins', false)).toBe('★ The crest: nobody holds it ★ Whoever holds it at night wins');
    expect(shortGoal('★ The crest: Union holds it   ★ Whoever holds it at night wins', false)).toBe('★ The crest: Union holds it ★ Whoever holds it at night wins');
  });

  it('count units away and fires in fewer words', () => {
    expect(shortGoal('★ The guns and the main body: 0 of 4 away   ★ First bridge the way to the ferry   ★ Hold out: you win in 15 turns', false)).toBe('★ Guns and main body 0/4 away ★ First bridge the way ★ You win in 15 turns');
    expect(shortGoal("★ Lee's rear guard: 2 of 8 away   ★ Any with a star, by the west edge", false)).toBe("★ Lee's rear guard 2/8 away ★ By the west edge");
    expect(shortGoal('★ Barracks on fire: 0 (Union loses at 5)   ★ Powder in the fort: 24 shots   ★ Hold out: you win in 10 turns', false)).toBe('★ Barracks on fire: 0 (lose at 5) ★ Powder: 24 shots ★ You win in 10 turns');
  });

  it('have the right verb and a capital', () => {
    expect([sideDoes('union', 'hold'), sideDoes('confederate', 'hold')]).toEqual(['Union holds', 'Confederates hold']);
    expect([atStart('the courthouse'), atStart('Henry House')]).toEqual(['The courthouse', 'Henry House']);
  });

  it('get shorter without losing who wins or when', () => {
    expect(shortGoal('★ Prospect Hill (C)   ★ Confederates win in 18 turns', true)).toBe('★ Prospect Hill (C) ★ C wins in 18 turns');
    expect(shortGoal('★ Hold out: you win in 1 turn', true)).toBe('★ You win in 1 turn');
    expect(shortGoal('★ Union wins in 4 turns', true)).toBe('★ U wins in 4 turns');
    expect(shortGoal("★ Wagons burned: 0 of 4 (Union wins)   ★ Kozlowski's Ranch (U)   ★ Union wins in 13 turns", true)).toBe("★ Wagons burned 0/4 ★ Kozlowski's Ranch (U) ★ U wins in 13 turns");
    expect(shortGoal('★ Win it back this turn, or lose', true)).toBe('★ Win it back this turn, or lose');
  });
});

describe('how an objective stands', () => {
  const hill = { owner: 'confederate', capturedBy: 'union', capturePoints: 200 } as const;

  it('is held, being captured or taken', () => {
    expect(objectiveStatus(hill, false)).toBe('held');
    expect(objectiveStatus({ ...hill, capturePoints: 120 }, false)).toBe('capture 120/200');
    expect(objectiveStatus({ ...hill, owner: 'union' }, false)).toBe('TAKEN');
  });

  it('says so when the player has no unit on a place they have to keep, until someone is taking it', () => {
    expect(objectiveStatus(hill, true)).toBe('no unit on it');
    expect(objectiveStatus({ ...hill, capturePoints: 120 }, true)).toBe('capture 120/200');
    // an enemy stands on it, and the player has to drive it off; or its holder was just driven off it
    expect(objectiveStatus({ ...hill, capturePoints: 120 }, true, true)).toBe('enemy on it 120/200');
    expect(objectiveStatus({ ...hill, driven: true }, true)).toBe('safe this turn');
    // a chance is one number when its ends are the same
    expect([fromTo(30, 40), fromTo(70, 70)]).toEqual(['30–40%', '70%']);
  });
});
