// Facing: a unit has a front, and an enemy beside it at its side or behind it hits harder (engine/facing.ts).
import { describe, expect, it } from 'vitest';
import { performAction } from '../src/engine/actions';
import { angleAsItStands, angleBonus, angleOf, FACINGS, faces, hasFacing, meetAttack, quarter, REAR_DAMAGE, SIDE_DAMAGE, toward, turnsToFace } from '../src/engine/facing';
import { moraleNeeds } from '../src/engine/morale';
import { canCounter, computeDamage, endTurn, FIXED_RULES, forecast, STANDARD_RULES } from '../src/engine/rules';
import type { GameState, Scenario, UnitSpec } from '../src/engine/types';
import { Player, Recorder } from '../src/replay';
import { findBattle } from '@setting/scenario/index';
import { menuCells, menuOrder } from '../src/ui/orderMenu';
import { unitRow } from '../src/ui/unitRow';
import { field, the, u } from './field';
import { playOut, start } from './playOut';

const RULE: Partial<Scenario> = { advanced: ['facing'] };
const open = (w: number, h = 5) => Array.from({ length: h }, () => '.'.repeat(w));
/** `d` in the middle, facing right at `front`. */
const ring = (more: UnitSpec[] = [], rules: Partial<Scenario> = RULE, map = open(7)): GameState => {
  const s = field(map, [u('front', 'union', 4, 2), u('d', 'confederate', 3, 2), ...more], rules);
  return s;
};
/** The same, with `d` attacked once already this turn: it has turned to face that, and stands as it stands. */
const met = (more: UnitSpec[] = [], rules: Partial<Scenario> = RULE, map = open(7)): GameState => {
  const s = ring(more, rules, map);
  the(s, 'd').faced = true;
  return s;
};

describe('which way a unit faces', () => {
  it('is toward the nearest enemy when the battle begins, and nowhere for ships and those who do not fight', () => {
    const s = field(open(9), [u('a', 'union', 1, 2), u('g', 'union', 1, 0, 'artillery'), u('w', 'union', 0, 4, 'wagon'), u('d', 'confederate', 6, 2), u('e', 'confederate', 1, 4)], RULE);
    expect(the(s, 'a').facing).toBe('s'); // e is 2 tiles below it, d 5 to its right
    expect(the(s, 'g').facing).toBe('s');
    expect(the(s, 'd').facing).toBe('w');
    expect(the(s, 'e').facing).toBe('n');
    expect(the(s, 'w').facing).toBeUndefined();
    const ships = field(['wwwww'], [u('a', 'union', 0, 0, 'gunboat'), u('d', 'confederate', 4, 0, 'ironclad')], RULE);
    expect(ships.units.map((x) => x.facing)).toEqual([undefined, undefined]);
    expect(faces({ type: 'gunboat' })).toBe(false);
  });

  it('is nothing without the rule, in a lesson, or where history is shown as it went', () => {
    for (const more of [{}, { ...RULE, tutorial: true }, { ...RULE, asItWas: true }] as Partial<Scenario>[]) {
      const s = ring([], more);
      expect(hasFacing(s)).toBe(false);
      expect(s.units.map((x) => x.facing)).toEqual([undefined, undefined]);
      performAction(s, { unitId: 'front', to: { x: 4, y: 1 }, then: 'wait', face: 'n' });
      expect(the(s, 'front').facing).toBeUndefined();
    }
    expect(FIXED_RULES).toContain('facing');
    expect(STANDARD_RULES).toContain('facing');
  });

  it('goes along the longer way, and on a diagonal keeps what it has if that is one of the two', () => {
    expect(toward({ x: 0, y: 0 }, { x: 3, y: 1 })).toBe('e');
    expect(toward({ x: 0, y: 0 }, { x: -1, y: -4 })).toBe('n');
    expect(toward({ x: 0, y: 0 }, { x: 2, y: 2 })).toBe('e');
    expect(toward({ x: 0, y: 0 }, { x: 2, y: 2 }, 's')).toBe('s');
    expect(toward({ x: 0, y: 0 }, { x: 2, y: 2 }, 'n')).toBe('e');
    expect(toward({ x: 1, y: 1 }, { x: 1, y: 1 }, 'w')).toBe('w');
  });

  it('turns toward whom the unit attacks, where he stood', () => {
    const s = ring([u('b', 'union', 3, 0)]);
    expect(the(s, 'b').facing).toBe('s');
    performAction(s, { unitId: 'b', to: { x: 2, y: 2 }, then: 'attack', targetId: 'd' });
    expect(the(s, 'b').facing).toBe('e');
    expect(the(s, 'd').facing).toBe('w'); // and the one attacked turns to face him
  });

  it('turns by itself toward the nearest enemy within 3 tiles when it has done what it was told, and else the way it came', () => {
    const s = field(open(12), [u('a', 'union', 1, 2), u('d', 'confederate', 10, 2)], RULE);
    performAction(s, { unitId: 'a', to: { x: 1, y: 4 }, then: 'wait' });
    expect(the(s, 'a').facing).toBe('s'); // nobody near: the way it went
    endTurn(s);
    performAction(s, { unitId: 'd', to: { x: 8, y: 3 }, then: 'wait' });
    expect(the(s, 'd').facing).toBe('w');
    endTurn(s);
    performAction(s, { unitId: 'a', to: { x: 3, y: 4 }, then: 'wait' });
    expect(the(s, 'a').facing).toBe('e');
    endTurn(s);
    performAction(s, { unitId: 'd', to: { x: 5, y: 3 }, then: 'wait' }); // 3 tiles from a, which is to its lower left
    expect(the(s, 'd').facing).toBe('w');
    endTurn(s);
    performAction(s, { unitId: 'a', to: { x: 3, y: 4 }, then: 'wait' }); // it stays, and turns to him all the same
    expect(the(s, 'a').facing).toBe('e');
  });

  it('is as the player says with Face, whoever is near', () => {
    const s = ring();
    for (const f of FACINGS) {
      const t = ring();
      performAction(t, { unitId: 'front', to: { x: 4, y: 2 }, then: 'wait', face: f });
      expect(the(t, 'front').facing).toBe(f);
    }
    performAction(s, { unitId: 'front', to: { x: 4, y: 2 }, then: 'attack', targetId: 'd', face: 'e' });
    expect(the(s, 'front').facing).toBe('w'); // an attack turns it to the enemy
  });

  it('turns a unit on guard toward the nearest enemy each time its side ends the turn, and leaves the others as they are', () => {
    const s = field(open(12), [u('a', 'union', 5, 2), u('b', 'union', 5, 0), u('d', 'confederate', 11, 2), u('e', 'confederate', 5, 4, 'cavalry')], RULE);
    performAction(s, { unitId: 'a', to: { x: 5, y: 2 }, then: 'wait', guard: true, face: 'n' });
    performAction(s, { unitId: 'b', to: { x: 5, y: 0 }, then: 'wait', face: 'n' });
    expect([the(s, 'a').facing, the(s, 'b').facing]).toEqual(['n', 'n']);
    endTurn(s);
    expect(the(s, 'a').facing).toBe('s'); // the cavalry 2 tiles below it
    expect(the(s, 'b').facing).toBe('n');
  });

  it('is toward the enemy for those who arrive later, and for those who rally', () => {
    const late: Scenario['reinforcements'] = [{ turn: 2, side: 'union', units: [u('late', 'union', 0, 0)] }];
    const s = field(open(9), [u('a', 'union', 1, 2), u('d', 'confederate', 6, 2), u('r', 'confederate', 8, 0, 'infantry', 20)], { advanced: ['facing', 'morale'], reinforcements: late });
    the(s, 'r').routed = true;
    the(s, 'r').facing = 'e';
    endTurn(s);
    expect(the(s, 'r')).toMatchObject({ facing: 'w' });
    expect(the(s, 'r').routed).toBeUndefined();
    endTurn(s);
    expect(the(s, 'late').facing).toBe('e');
  });
});

describe('an attack at the side or from behind', () => {
  it('is told by where the attacker stands: beside the unit at its side or behind it, or behind it at a distance', () => {
    const s = met();
    const d = the(s, 'd');
    expect(d.facing).toBe('e');
    expect(angleOf(s, { x: 4, y: 2 }, d)).toBeNull();
    expect(angleOf(s, { x: 3, y: 1 }, d)).toBe('side');
    expect(angleOf(s, { x: 3, y: 3 }, d)).toBe('side');
    expect(angleOf(s, { x: 2, y: 2 }, d)).toBe('rear');
    expect(angleOf(s, { x: 0, y: 2 }, d)).toBe('far rear');
    expect(angleOf(s, { x: 0, y: 1 }, d)).toBe('far rear');
    expect(angleOf(s, { x: 1, y: 4 }, d)).toBeNull(); // on the diagonal: at its side, which is nothing at a distance
    expect(angleOf(s, { x: 3, y: 0 }, d)).toBeNull();
    expect(angleOf(s, { x: 6, y: 2 }, d)).toBeNull();
    expect(quarter(d, 'e', { x: 5, y: 4 })).toBe('front');
    expect(quarter(d, 'e', { x: 1, y: 0 })).toBe('side');
  });

  it('does 15% more damage at the side and 30% more from behind, and nothing more from the front or when firing back', () => {
    const s = met([u('side', 'union', 3, 1), u('rear', 'union', 2, 2)]);
    the(s, 'd').facing = 'e';
    const plain = ring([u('side', 'union', 3, 1), u('rear', 'union', 2, 2)], {});
    const dmg = (t: GameState, id: string) => computeDamage(t, the(t, id), 100, the(t, 'd'), 100, 5);
    expect(dmg(s, 'front')).toBe(dmg(plain, 'front'));
    expect(dmg(s, 'side') / dmg(plain, 'side')).toBeCloseTo(1 + SIDE_DAMAGE, 1);
    expect(dmg(s, 'rear') / dmg(plain, 'rear')).toBeCloseTo(1 + REAR_DAMAGE, 1);
    expect(dmg(s, 'rear')).toBeGreaterThan(dmg(s, 'side'));
    // cavalry on horseback gets twice as much more, and on foot what the others get
    const as = (t: GameState, id: string, type: 'cavalry' | 'dismounted') => computeDamage(t, { ...the(t, id), type }, 100, the(t, 'd'), 100, 5);
    expect(as(s, 'front', 'cavalry')).toBe(as(plain, 'front', 'cavalry'));
    // (damage is in whole points, so the factors are near, not exact)
    const near = (got: number, want: number) => expect(Math.abs(got - want), `${got} for ${want}`).toBeLessThan(0.08);
    near(as(s, 'side', 'cavalry') / as(plain, 'side', 'cavalry'), 1.3);
    near(as(s, 'rear', 'cavalry') / as(plain, 'rear', 'cavalry'), 1.6);
    near(as(s, 'rear', 'dismounted') / as(plain, 'rear', 'dismounted'), 1.3);
    expect([angleBonus(s, { type: 'cavalry' }, 'side'), angleBonus(s, { type: 'cavalry' }, 'rear'), angleBonus(s, { type: 'infantry' }, 'rear'), angleBonus(s, { type: 'horse' }, 'side')]).toEqual([0.3, 0.6, 0.3, 0.15]);
    // and in a replay from before it did, what the others get
    const old = { ...s, scenario: { ...s.scenario, oldRide: true } };
    near(as(old, 'rear', 'cavalry') / as(plain, 'rear', 'cavalry'), 1.3);
    // the fire that answers an attack is not an attack: the attacker's own back does not count
    the(s, 'front').facing = 'e';
    expect(computeDamage(s, the(s, 'd'), 100, the(s, 'front'), 100, 5)).toBe(computeDamage(plain, the(plain, 'd'), 100, the(plain, 'front'), 100, 5));
  });

  it('is not fired back at from the side or from behind once the unit has turned, and the forecast says so', () => {
    const beside = u('side', 'union', 3, 1);
    const s = met([beside, u('rear', 'union', 2, 2)]);
    the(s, 'd').facing = 'e';
    const d = the(s, 'd');
    expect(canCounter(s, the(s, 'front'), the(s, 'front'), d)).toBe(true);
    expect(canCounter(s, the(s, 'side'), the(s, 'side'), d)).toBe(false);
    expect(forecast(s, the(s, 'side'), d, the(s, 'side'))).toMatchObject({ canCounter: false, counterMax: 0 });
    // the first to attack it is always answered: it turns to him. And a replay from before keeps to the old rule
    const fresh = ring([beside]);
    expect(canCounter(fresh, the(fresh, 'side'), the(fresh, 'side'), the(fresh, 'd'))).toBe(true);
    const old = met([beside], { ...RULE, oldSide: true });
    expect(canCounter(old, the(old, 'side'), the(old, 'side'), the(old, 'd'))).toBe(true);
    expect(canCounter(s, the(s, 'rear'), the(s, 'rear'), d)).toBe(false);
    expect(forecast(s, the(s, 'rear'), d, the(s, 'rear'))).toMatchObject({ canCounter: false, counterMax: 0 });
    expect(forecast(s, the(s, 'front'), d, { x: 2, y: 2 }).canCounter).toBe(false); // as if it had gone round
  });

  it('shakes the nerve: 1 off Nerve at the side, 2 from behind, 1 for fire from behind at a distance', () => {
    const s = field(open(9), [u('front', 'union', 6, 2), u('d', 'confederate', 3, 2)], { advanced: ['facing', 'morale'] });
    const d = the(s, 'd');
    expect(d.facing).toBe('e');
    d.faced = true;
    const needs = (from: { x: number; y: number }) => moraleNeeds(s, d, 20, 100, from);
    expect(needs({ x: 4, y: 2 })).toBe(6);
    expect(needs({ x: 3, y: 1 })).toBe(5);
    expect(needs({ x: 2, y: 2 })).toBe(4);
    expect(needs({ x: 0, y: 2 })).toBe(5);
    expect(needs({ x: 6, y: 2 })).toBe(6);
    expect(moraleNeeds(s, d, 20, 100)).toBe(6);
  });

  it('is nothing to troops behind works, to the routed, or to those who do not fight', () => {
    for (const ground of ['W', 's']) {
      const s = field([`..${ground}....`, '.......', '.......'], [u('a', 'union', 1, 0), u('d', 'confederate', 2, 0)], RULE);
      the(s, 'd').facing = 'e';
      the(s, 'd').faced = true;
      expect(angleOf(s, the(s, 'a'), the(s, 'd')), ground).toBeNull();
      expect(canCounter(s, the(s, 'a'), the(s, 'a'), the(s, 'd'))).toBe(true);
    }
    const s = met([u('rear', 'union', 2, 2), u('w', 'confederate', 0, 0, 'wagon')]);
    the(s, 'd').facing = 'e';
    the(s, 'd').routed = true;
    expect(angleOf(s, the(s, 'rear'), the(s, 'd'))).toBeNull();
    expect(angleOf(s, { x: 1, y: 0 }, the(s, 'w'))).toBeNull();
  });
});

describe('a unit that is attacked', () => {
  const both = (rules: Partial<Scenario> = RULE) => ring([u('side', 'union', 3, 1), u('rear', 'union', 2, 2), u('gun', 'union', 0, 2, 'artillery')], rules);
  const hit = (s: GameState, id: string) => performAction(s, { unitId: id, to: { x: the(s, id).x, y: the(s, id).y }, then: 'attack', targetId: 'd' }).attack!;

  it('turns to face the first enemy that attacks it in a turn, so that he finds its front', () => {
    const s = both();
    const d = the(s, 'd');
    expect([d.facing, turnsToFace(s, d)]).toEqual(['e', true]);
    // as it stands he is behind it, but it will turn: no more damage, and it can fire back
    expect([angleAsItStands(s, the(s, 'rear'), d), angleOf(s, the(s, 'rear'), d)]).toEqual(['rear', null]);
    expect(forecast(s, the(s, 'rear'), d, the(s, 'rear')).canCounter).toBe(true);
    const plain = computeDamage(both({}), the(s, 'rear'), 100, d, 100, 5);
    expect(computeDamage(s, the(s, 'rear'), 100, d, 100, 5)).toBe(plain);
    expect(hit(s, 'rear').turned).toBe(true);
    expect([d.facing, d.faced, turnsToFace(s, d)]).toEqual(['w', true, false]);
  });

  it('does not turn again that turn: the second finds it as the first left it', () => {
    const s = both();
    const d = the(s, 'd');
    hit(s, 'rear');
    // front is behind it now, and side at its side
    expect([angleOf(s, the(s, 'front'), d), angleOf(s, the(s, 'side'), d)]).toEqual(['rear', 'side']);
    expect(canCounter(s, the(s, 'front'), the(s, 'front'), d)).toBe(false);
    expect(hit(s, 'side').turned).toBeUndefined();
    expect(d.facing).toBe('w');
    // an attack from the front uses the turn up as well
    const t = both();
    expect(hit(t, 'front').turned).toBe(true);
    expect([the(t, 'd').facing, angleOf(t, the(t, 'rear'), the(t, 'd'))]).toEqual(['e', 'rear']);
  });

  it('does not turn toward guns that fire on it from a distance, and keeps its turn for an enemy beside it', () => {
    const s = both();
    const d = the(s, 'd');
    expect([turnsToFace(s, d, the(s, 'gun')), angleOf(s, the(s, 'gun'), d)]).toEqual([false, 'far rear']);
    expect(hit(s, 'gun').turned).toBeUndefined();
    expect([d.facing, d.faced]).toEqual(['e', undefined]);
    // the first enemy beside it is still met
    if (d.pinned) delete d.pinned;
    delete d.shaken;
    expect(turnsToFace(s, d, the(s, 'rear'))).toBe(true);
    // as the rule was: it turned to the guns, and whoever stood before it was then behind it
    const old = both({ ...RULE, oldPivot: true });
    expect(hit(old, 'gun').turned).toBe(true);
    expect([the(old, 'd').facing, angleOf(old, the(old, 'front'), the(old, 'd'))]).toEqual(['w', 'rear']);
  });

  it('does not turn while it is pinned: it is taken as it stands', () => {
    const s = both();
    const d = the(s, 'd');
    d.pinned = true;
    expect([turnsToFace(s, d), turnsToFace(s, d, the(s, 'rear')), angleOf(s, the(s, 'rear'), d), angleOf(s, the(s, 'side'), d)]).toEqual([false, false, 'rear', 'side']);
    expect(hit(s, 'rear').turned).toBeUndefined();
    expect(d.facing).toBe('e');
    const old = both({ ...RULE, oldPivot: true });
    the(old, 'd').pinned = true;
    expect(angleOf(old, the(old, 'rear'), the(old, 'd'))).toBeNull();
  });

  it('can turn again on the next turn', () => {
    const s = both();
    hit(s, 'rear');
    endTurn(s);
    expect([the(s, 'd').faced, turnsToFace(s, the(s, 'd'))]).toEqual([undefined, true]);
  });

  it('is taken as it stands while it is stunned, or not ready for an attack', () => {
    for (const how of ['stunned', 'shaken', 'unready'] as const) {
      const s = both(how === 'unready' ? { ...RULE, unready: { units: ['d'], from: 1, until: 2, why: 'Asleep' } } : RULE);
      const d = the(s, 'd');
      if (how !== 'unready') d[how] = true;
      expect([how, turnsToFace(s, d), angleOf(s, the(s, 'rear'), d)]).toEqual([how, false, 'rear']);
      expect(hit(s, 'rear').turned).toBeUndefined();
      expect(d.facing).toBe('e');
    }
  });

  it('stands as it stood in a replay from before, and where there is no side or rear to turn', () => {
    const old = both({ ...RULE, oldFront: true });
    expect([turnsToFace(old, the(old, 'd')), angleOf(old, the(old, 'rear'), the(old, 'd'))]).toEqual([false, 'rear']);
    expect(hit(old, 'rear').turned).toBeUndefined();
    expect([the(old, 'd').facing, the(old, 'd').faced]).toEqual(['e', undefined]);
    const works = field(['..W....', '.......', '.......'], [u('a', 'union', 1, 0), u('d', 'confederate', 2, 0)], RULE);
    the(works, 'd').facing = 'e';
    expect(turnsToFace(works, the(works, 'd'))).toBe(false);
    expect(hit(works, 'a').turned).toBeUndefined();
    expect(the(works, 'd').facing).toBe('e');
  });

  it('has it on its card: enemies on two sides before the first attack, and that it has turned after', () => {
    const s = field(open(7), [u('front', 'union', 4, 2), u('d', 'confederate', 3, 2), u('rear', 'union', 2, 2)], { advanced: ['facing', 'morale'] });
    const notes = () => unitRow(s, the(s, 'd')).notes.join(' | ');
    expect(notes()).toContain('Enemies on two sides: it turns to face only the first');
    expect(notes()).not.toContain('Enemy behind it');
    expect(meetAttack(s, the(s, 'rear'), the(s, 'd'))).toBe(true); // the turn alone, without the blow that may drive it back
    expect(notes()).toContain('Enemy behind it: −2 Nerve, no fire back');
    expect(notes()).toContain(': cannot turn again this turn');
    const one = field(open(7), [u('front', 'union', 4, 2), u('d', 'confederate', 3, 2)], { advanced: ['facing', 'morale'] });
    expect(unitRow(one, the(one, 'd')).notes.join()).not.toContain('two sides');
  });
});

describe('what the player sees and does', () => {
  it("says on the unit's card which way it faces, and where its back is", () => {
    const s = ring();
    expect(unitRow(s, the(s, 'd')).notes).toContain('Faces east');
    the(s, 'd').facing = 's';
    expect(unitRow(s, the(s, 'd')).notes).toContain('Faces south');
    // once it has turned to face an attack, the same note says that it cannot again
    the(s, 'd').faced = true;
    expect(unitRow(s, the(s, 'd')).notes).toContain('Faces south: cannot turn again this turn');
    expect(unitRow(ring([], {}), the(ring([], {}), 'd')).notes.join()).not.toContain('Faces');
  });

  it('has Face among the orders after Guard, and the four ways before Cancel', () => {
    expect(menuOrder(['Cancel', 'Face', 'Guard', 'Wait', 'Attack'].map((label) => ({ label }))).map((x) => x.label)).toEqual(['Attack', 'Wait', 'Guard', 'Face', 'Cancel']);
    const ways = menuCells(['Cancel', 'Face west', 'Face south', 'Face east', 'Face north'].map((label) => ({ label })));
    expect(ways.map((c) => [c.item.label, c.row, c.col])).toEqual([['Face north', 0, 0], ['Face east', 0, 1], ['Face south', 1, 0], ['Face west', 1, 1], ['Cancel', 2, 0]]);
  });
});

describe('a replay', () => {
  it('keeps the way a unit was told to face, and that it is on guard', () => {
    const b = findBattle('bull-run-1861')!;
    const s = start(b, 'standard', 7);
    const recorder = new Recorder(s, { battle: b.id, mode: 'watch', annihilation: false, advanced: [...STANDARD_RULES], build: 'test' });
    const mine = s.units.filter((x) => x.side === s.active && x.facing).slice(0, 2);
    const acts = [
      { unitId: mine[0].id, to: { x: mine[0].x, y: mine[0].y }, then: 'wait' as const, face: 'n' as const, guard: true },
      { unitId: mine[1].id, to: { x: mine[1].x, y: mine[1].y }, then: 'wait' as const, face: 'w' as const },
    ];
    for (const a of acts) {
      performAction(s, a);
      recorder.note(s, 'a', a);
    }
    endTurn(s);
    recorder.note(s, 'e');
    const player = new Player(JSON.parse(JSON.stringify(recorder.finish(null, 1))) as never);
    const again = player.begin()!;
    expect(again.units.map((x) => x.facing)).toEqual(start(b, 'standard', 7).units.map((x) => x.facing));
    player.skipTo(again, 3);
    expect(again.units.map((x) => [x.id, x.facing, !!x.guard])).toEqual(s.units.map((x) => [x.id, x.facing, !!x.guard]));
  });

  it('of a whole battle ends as the battle did', () => {
    const b = findBattle('wilsons-creek-1861')!;
    const s = start(b, 'standard', 3);
    const recorder = new Recorder(s, { battle: b.id, mode: 'watch', annihilation: false, advanced: [...STANDARD_RULES], build: 'test' });
    playOut(s, recorder);
    const player = new Player(JSON.parse(JSON.stringify(recorder.finish(s.result, 1))) as never);
    const again = player.begin()!;
    player.skipTo(again, Infinity);
    expect(again.units.map((x) => [x.id, x.x, x.y, x.hp, x.facing])).toEqual(s.units.map((x) => [x.id, x.x, x.y, x.hp, x.facing]));
  });
});

describe('The computer', () => {
  it('faces the way that leaves the fewest enemies at its side and rear, where turning by itself would not', async () => {
    const { safestFacing } = await import('../src/engine/facing');
    // three enemies beside it: above, to the right and below. By itself it turns up, toward the first of the nearest,
    // and then one is at its side and one behind it. Facing right, two are at its sides and none behind
    const s = field(['.....', '.....', '.....', '.....', '.....'], [u('d', 'confederate', 2, 2), u('a', 'union', 2, 1), u('b', 'union', 3, 2), u('c', 'union', 2, 3)], { advanced: ['facing', 'morale'] });
    const d = the(s, 'd');
    d.facing = 'w';
    expect(safestFacing(s, d, d)).toBe('e');
    // with one enemy only, turning toward it is all there is to do
    const one = field(['.....'], [u('d', 'confederate', 2, 0), u('a', 'union', 4, 0)], { advanced: ['facing', 'morale'] });
    expect(safestFacing(one, the(one, 'd'), the(one, 'd'))).toBeUndefined();
  });
});
