// Three things a kind of unit can do that no kind of the first war did: a hedge of pikes, one charge, and frightening horses
// (engine/kinds.ts). The tests lend them to that war's kinds for as long as each runs, and name neither side: A moves first.
import { afterEach, describe, expect, it } from 'vitest';
import { UNIT_STATS } from '../src/engine/data';
import { angleBonus, FRONT_CUT, meetsPikes, REAR_DAMAGE, SIDE_DAMAGE } from '../src/engine/facing';
import type { Trait } from '../src/engine/kinds';
import { HORSES_FEAR, moraleMods, STAMPEDE } from '../src/engine/morale';
import { evaluate } from '../src/engine/eval';
import { attack, CHARGE_SPENT, chargeSpent, checkVictory, computeDamage, endTurn, isHeart } from '../src/engine/rules';
import { attackWorth, outlook } from '../src/engine/targets';
import type { GameState, Scenario, UnitType } from '../src/engine/types';
import { FIRST as A, SECOND as B } from '../src/engine/sides';
import { field, the, u } from './field';

const lent: [UnitType, Trait[] | undefined][] = [];
/** Lends a kind something it can do, until the test is over. */
function lend(type: UnitType, ...traits: Trait[]) {
  lent.push([type, UNIT_STATS[type].can]);
  UNIT_STATS[type].can = [...(UNIT_STATS[type].can ?? []), ...traits];
}
afterEach(() => {
  for (const [type, was] of lent.reverse()) UNIT_STATS[type].can = was;
  lent.length = 0;
});

const open = (w: number, h = 5) => Array.from({ length: h }, () => '.'.repeat(w));
const near = (got: number, want: number) => expect(Math.abs(got - want), `${got} for ${want}`).toBeLessThan(0.08);
const FACING: Partial<Scenario> = { advanced: ['facing'] };

describe('a kind that is strong to its front', () => {
  /** `d` in the middle, facing right, attacked once already this turn so that it does not turn again. */
  const ring = (rules: Partial<Scenario> = FACING): GameState => {
    const s = field(open(7), [u('front', A, 4, 2), u('side', A, 3, 1), u('rear', A, 2, 2), u('far', A, 5, 2, 'artillery'), u('d', B, 3, 2)], rules);
    the(s, 'd').facing = 'e';
    the(s, 'd').faced = true;
    return s;
  };
  const hit = (s: GameState, id: string, type?: UnitType) => computeDamage(s, { ...the(s, id), ...(type ? { type } : {}) }, 100, the(s, 'd'), 100, 5);

  it('takes less from an attack out of the tile before it, and from no other', () => {
    const plain = { front: hit(ring(), 'front'), far: hit(ring(), 'far') };
    lend('infantry', 'frontStrong');
    const s = ring();
    expect(meetsPikes(s, the(s, 'front'), the(s, 'd'))).toBe(true);
    near(hit(s, 'front') / plain.front, 1 - FRONT_CUT);
    // arrows and shells from a distance care nothing for pikes
    expect(meetsPikes(s, the(s, 'far'), the(s, 'd'))).toBe(false);
    expect(hit(s, 'far')).toBe(plain.far);
    expect(meetsPikes(s, the(s, 'side'), the(s, 'd'))).toBe(false);
  });

  it('is hit harder yet at its side and from behind: the bonus once more', () => {
    lend('infantry', 'frontStrong');
    const s = ring();
    const d = the(s, 'd');
    expect([angleBonus(s, { type: 'infantry' }, 'side', d), angleBonus(s, { type: 'infantry' }, 'rear', d)]).toEqual([SIDE_DAMAGE * 2, REAR_DAMAGE * 2]);
    // cavalry on horseback has its own twice, and this on top of it
    expect(angleBonus(s, { type: 'cavalry' }, 'rear', d)).toBeCloseTo(REAR_DAMAGE * 3);
    // against anyone else the bonus is what it was
    expect(angleBonus(s, { type: 'infantry' }, 'side', { type: 'artillery' })).toBe(SIDE_DAMAGE);
    const flat = ring({});
    near(hit(s, 'side') / hit(flat, 'side'), 1 + SIDE_DAMAGE * 2);
    near(hit(s, 'rear') / hit(flat, 'rear'), 1 + REAR_DAMAGE * 2);
  });

  it('has no front without the Facing rule, nor once it is routed', () => {
    const plain = hit(ring({}), 'front');
    lend('infantry', 'frontStrong');
    expect(hit(ring({}), 'front')).toBe(plain);
    const s = ring();
    the(s, 'd').routed = true;
    expect(meetsPikes(s, the(s, 'front'), the(s, 'd'))).toBe(false);
  });
});

describe('a kind with one charge in it', () => {
  const two = () => field(open(7), [u('c', A, 3, 2, 'cavalry'), u('d', B, 4, 2), u('e', B, 3, 3, 'cavalry')]);

  it('does its full damage once, and a fraction of it afterwards', () => {
    lend('cavalry', 'oneCharge');
    const s = two();
    const c = the(s, 'c');
    expect(chargeSpent(s, c)).toBe(false);
    const full = computeDamage(s, c, 100, the(s, 'd'), 100, 5);
    attack(s, c, the(s, 'd'));
    expect(c.charged).toBe(true);
    expect(chargeSpent(s, c)).toBe(true);
    near(computeDamage(s, { ...c, hp: 100 }, 100, { ...the(s, 'd'), hp: 100 }, 100, 5) / full, CHARGE_SPENT);
    // and it stays spent on its later turns
    endTurn(s);
    endTurn(s);
    expect(chargeSpent(s, the(s, 'c'))).toBe(true);
  });

  it('is not charging when it is the one attacked', () => {
    lend('cavalry', 'oneCharge');
    const s = two();
    // it is A's turn: B's answers an attack, and that is no charge
    expect(chargeSpent(s, the(s, 'e'))).toBe(true);
    expect(the(s, 'e').charged).toBeUndefined();
  });

  it('means nothing to a kind that has no such charge', () => {
    const s = two();
    attack(s, the(s, 'c'), the(s, 'd'));
    expect(the(s, 'c').charged).toBeUndefined();
    expect(chargeSpent(s, the(s, 'c'))).toBe(false);
  });
});

describe('a kind that frightens horses', () => {
  const MORALE: Partial<Scenario> = { advanced: ['morale'] };
  const why = (s: GameState, id: string) => moraleMods(s, the(s, id), 0.1).find((m) => m.why === 'its horses are frightened')?.n;

  it('takes from the Nerve of an enemy on horses that stands beside it, and of nobody else', () => {
    lend('artillery', 'frightensHorses');
    lend('cavalry', 'horses');
    const s = field(open(7), [u('beast', A, 3, 2, 'artillery'), u('own', A, 3, 1, 'cavalry'), u('rider', B, 4, 2, 'cavalry'), u('foot', B, 3, 3), u('away', B, 6, 2, 'cavalry')], MORALE);
    expect(why(s, 'rider')).toBe(-HORSES_FEAR);
    expect(why(s, 'foot')).toBeUndefined(); // men on foot
    expect(why(s, 'away')).toBeUndefined(); // not beside it
    expect(why(s, 'own')).toBeUndefined(); // its own side's horses know it
  });

  it('runs through the units of its own side beside it when it is routed', () => {
    lend('infantry', 'frightensHorses');
    const make = () => field(open(9), [u('a', A, 2, 1, 'cavalry'), u('beast', B, 3, 1, 'infantry', 45), u('friend', B, 3, 2), u('weak', B, 3, 0, 'infantry', 5), u('far', B, 8, 1)], MORALE);
    const routs = Array.from({ length: 300 }, (_, seed) => {
      const s = make();
      s.rngState = seed * 7919 + 1;
      return { s, result: attack(s, the(s, 'a'), the(s, 'beast')) };
    }).filter((o) => o.result.morale?.result === 'routed');
    expect(routs.length).toBeGreaterThan(10);
    for (const { s, result } of routs) {
      expect(result.morale!.trampled).toEqual([{ id: 'friend', loss: STAMPEDE }, { id: 'weak', loss: 4 }]);
      expect(the(s, 'friend').hp).toBe(100 - STAMPEDE);
      expect(the(s, 'weak').hp).toBe(1); // nobody is killed by it
      expect(the(s, 'a').hp).toBeGreaterThan(0);
    }
  });

  it('tramples nobody when a kind without it is routed', () => {
    const make = () => field(open(9), [u('a', A, 2, 1, 'cavalry'), u('d', B, 3, 1, 'infantry', 45), u('friend', B, 3, 2), u('far', B, 8, 1)], MORALE);
    for (let seed = 0; seed < 60; seed++) {
      const s = make();
      s.rngState = seed * 7919 + 1;
      expect(attack(s, the(s, 'a'), the(s, 'd')).morale?.trampled).toBeUndefined();
      expect(the(s, 'friend').hp).toBe(100);
    }
  });
});

describe('the unit an army cannot fight on without', () => {
  const MORALE: Partial<Scenario> = { advanced: ['morale'] };
  const make = (routs: boolean, hp = 45) => () =>
    field(open(9), [u('a', A, 2, 1, 'cavalry'), u('other', A, 0, 4), u('king', B, 3, 1, 'infantry', hp), u('far', B, 8, 1), u('far2', B, 8, 3)], { ...MORALE, heart: { [B]: { unit: 'king', lost: 'The king is gone.', routs } } });

  it('loses the battle for its side when it is destroyed', () => {
    const s = make(false)();
    attack(s, the(s, 'a'), the(s, 'king'), true);
    checkVictory(s);
    expect(s.result).toMatchObject({ winner: A, reason: 'objective', detail: 'The king is gone.' });
  });

  it('loses it when it is routed, where the battle says so, and not otherwise', () => {
    for (const routs of [true, false]) {
      const seen = Array.from({ length: 300 }, (_, seed) => {
        const s = make(routs)();
        s.rngState = seed * 7919 + 1;
        const out = attack(s, the(s, 'a'), the(s, 'king'));
        checkVictory(s);
        return { s, routed: out.morale?.result === 'routed' };
      }).filter((o) => o.routed);
      expect(seen.length).toBeGreaterThan(10);
      for (const { s } of seen) expect(s.result?.winner).toBe(routs ? A : undefined);
    }
  });

  it('is nothing in a battle to the last unit', () => {
    const s = make(false)();
    s.scenario.annihilation = { ordersEnd: 10 };
    attack(s, the(s, 'a'), the(s, 'king'), true);
    checkVictory(s);
    expect(s.result).toBeFalsy();
  });
});

describe('the computer and the unit an army cannot fight on without', () => {
  const battle = (heart?: Scenario['heart']) => field(open(9), [u('a', A, 2, 1), u('other', A, 0, 4), u('king', B, 3, 1), u('far', B, 8, 1)], { heart });
  const worth = (s: GameState, by: string, at: string) => attackWorth(outlook(s, the(s, by)), the(s, at), the(s, by)).worth;

  it('would sooner attack it than another unit like it', () => {
    expect(worth(battle({ [B]: { unit: 'king', lost: '' } }), 'a', 'king')).toBeGreaterThan(worth(battle(), 'a', 'king'));
  });

  it('minds what is fired back at its own', () => {
    expect(worth(battle({ [A]: { unit: 'a', lost: '' } }), 'a', 'king')).toBeLessThan(worth(battle(), 'a', 'king'));
  });

  it('counts for nothing in a fight to the last unit', () => {
    const s = battle({ [B]: { unit: 'king', lost: '' } });
    s.scenario.annihilation = { ordersEnd: 0 };
    expect(isHeart(s, the(s, 'king'))).toBe(false);
    expect(worth(s, 'a', 'king')).toBe(worth(battle(), 'a', 'king'));
  });

  it('reckons a side worse off for every loss of its own', () => {
    const [whole, hurt] = [battle({ [B]: { unit: 'king', lost: '' } }), battle({ [B]: { unit: 'king', lost: '' } })];
    const [plain, plainHurt] = [battle(), battle()];
    the(hurt, 'king').hp = 40;
    the(plainHurt, 'king').hp = 40;
    const swing = (a: GameState, b: GameState) => Math.abs(evaluate(a) - evaluate(b));
    expect(swing(whole, hurt)).toBeGreaterThan(swing(plain, plainHurt));
  });
});
