// What a commander thinks the other side is up to (src/engine/hunch.ts), on open fields made for it.
import { describe, expect, it } from 'vitest';
import { nextAIAction } from '../src/engine/ai';
import { ACTS, actsOn, expects, guess, HUNCHES, readsRight, READINGS, SIGNS, signsOf, SURE, sway, wanted } from '../src/engine/hunch';
import { packState, unpackState } from '../src/engine/keep';
import { FOOT, kindsThat } from '../src/engine/kinds';
import { mannerFor, USUAL, type Way } from '../src/engine/manner';
import { endTurn } from '../src/engine/rules';
import { oneOrManyIn, sideIn, SIDES } from '../src/engine/sides';
import { STRATEGIES } from '../src/engine/strategies';
import type { Design, GameState, Hunch, Scenario, UnitSpec } from '../src/engine/types';
import { hunchLine, lookOf } from '../src/ui/orderWords';
import { MANNERS } from '@setting/scenario/manners';
import { ROSTER_ORDER } from '@setting/units';
import { field, u } from './field';

const [US, THEM] = SIDES;
const RIDER = kindsThat('rides').find((k) => ROSTER_ORDER.includes(k))!;
const grass = Array.from({ length: 13 }, () => '.'.repeat(24));
const ours = Array.from({ length: 7 }, (_, i) => u(`f${i}`, US, 4, 3 + i, FOOT));
const his = (xs: number[], ys = xs.map((_, i) => 2 + i)): UnitSpec[] => xs.map((x, i) => u(`g${i}`, THEM, x, ys[i], FOOT));
const straight = his(Array(9).fill(14));
const hollow = his([13, 13, 13, 16, 16, 16, 13, 13, 13]);
const battle = (foes: UnitSpec[], more: Partial<Scenario> = {}): GameState => field(grass, [...ours, ...foes], { firstSide: US, turnLimit: 20, objectives: [{ id: 'hill', name: 'hill', x: 20, y: 6, owner: THEM, capturedBy: US }], ...more });
/** The next turn, with what he thought this one. */
const later = (s: GameState, hunch: Hunch): GameState => {
  s.designs = { [US]: { turn: s.turn, hunch } as Design } as GameState['designs'];
  s.turn++;
  return s;
};

describe('The signs', () => {
  it('are not there with a straight line', () => expect(signsOf(battle(straight), US)).toEqual([]));

  it('see a middle that hangs back, but not one unit behind the line', () => {
    expect(signsOf(battle(hollow), US)).toContain('hollow');
    expect(signsOf(battle(his([13, 13, 13, 13, 20, 13, 13, 13, 13])), US)).not.toContain('hollow');
  });

  it('see a line that goes back, but not one that has lost its front rank', () => {
    const s = battle(straight);
    const { stood } = guess(s, US);
    for (const e of s.units.filter((x) => x.side === THEM)) e.x += 1;
    expect(signsOf(s, US, stood)).toContain('back');
    const lost = battle(his([10, 10, 10, 14, 14, 14, 14, 14, 14]));
    const was = guess(lost, US).stood;
    lost.units = lost.units.filter((e) => !['g0', 'g1', 'g2'].includes(e.id));
    expect(signsOf(lost, US, was)).not.toContain('back');
  });

  it('see riders beyond the end of our line', () => {
    const those = (n: number) => Array.from({ length: n }, (_, i) => u(`r${i}`, THEM, 12 + i, 12, RIDER));
    expect(signsOf(battle([...straight, ...those(3)]), US)).toContain('round');
    expect(signsOf(battle([...straight, ...those(2)]), US)).not.toContain('round');
  });

  it('see where his weight is', () => {
    const massed = (ys: number[]) => battle(his([14, 14, 14, 14, 15, 15, 15, 14], [0, ...ys, 12]));
    expect(signsOf(massed([5, 6, 7, 5, 6, 7]), US)).toContain('middle');
    expect(signsOf(massed([1, 2, 3, 1, 2, 3]), US)).toContain('wing');
  });

  it('are the same from every direction', () => {
    const turned = field(Array.from({ length: 24 }, () => '.'.repeat(13)), [...ours, ...hollow].map((x) => ({ ...x, x: x.y, y: x.x })), { firstSide: US });
    expect(signsOf(turned, US)).toEqual(signsOf(battle(hollow), US));
  });
});

describe('A hunch', () => {
  it('comes from a sign, and stays until there is a new one', () => {
    const s = battle(hollow);
    const first = guess(s, US);
    expect([READINGS.hollow.right, READINGS.hollow.wrong]).toContain(first.id);
    later(s, first);
    s.rngState = 12345; // other luck changes nothing: the sign is not new
    const second = guess(s, US);
    expect(second.id).toBe(first.id);
    expect(second.sure).toBeGreaterThan(first.sure);
    // the middle has come up: he keeps what he thinks, but gets no surer
    for (const e of s.units.filter((x) => x.side === THEM)) e.x = 13;
    const third = guess(later(s, second), US);
    expect([third.id, third.sure]).toEqual([second.id, second.sure]);
    // and something new changes his mind
    s.units.push(...battle(Array.from({ length: 3 }, (_, i) => u(`r${i}`, THEM, 12 + i, 12, RIDER))).units.filter((x) => x.side === THEM));
    expect(guess(later(s, third), US).sign).toBe('round');
  });

  it('is not made anew when a sign is only out of sight for a turn or two', () => {
    const at = (turn: number) => {
      const s = battle(hollow);
      s.turn = turn;
      s.designs = { [US]: { turn: turn - 1, hunch: { id: 'holds', sign: 'round', sure: 0.5, seen: { hollow: 5, round: 5 }, stood: {} } } as unknown as Design } as GameState['designs'];
      return guess(s, US).sign;
    };
    expect(at(5 + SIGNS.gone)).toBe('round');
    expect(at(6 + SIGNS.gone)).toBe('hollow');
  });

  it('is the same however often he is asked in a turn, and takes nothing from the luck of the battle', () => {
    const s = battle(hollow);
    const luck = s.rngState;
    const first = guess(s, US);
    expect(guess(s, US)).toEqual(first);
    expect(s.rngState).toBe(luck);
    s.designs = { [US]: { turn: s.turn, hunch: first } as Design } as GameState['designs'];
    s.rngState = 999;
    expect(guess(s, US)).toBe(first);
  });

  it('is right more often for a man with judgment, and less for a vain one, but never always', () => {
    const way = (sees: number, confidence = 0): Way => ({ ...USUAL, sees, confidence });
    expect(readsRight(way(1))).toBeGreaterThan(readsRight(way(0.6)));
    expect(readsRight(way(0.6, 1))).toBeLessThan(readsRight(way(0.6)));
    expect(readsRight(way(1))).toBeLessThan(1);
    expect(readsRight(way(0, 1))).toBeGreaterThan(0);
    // one whom nobody has rated reads like the middle level
    expect(readsRight(USUAL)).toBeCloseTo(readsRight(way(0.6)));
    let right = 0;
    for (let i = 0; i < 400; i++) {
      const s = battle(hollow);
      s.rngState = i * 7919 + 1;
      right += Number(guess(s, US).id === READINGS.hollow.right);
    }
    expect(Math.abs(right / 400 - readsRight(USUAL))).toBeLessThan(0.08);
  });

  it('counts only once he is sure enough for a man as careful as he is', () => {
    const s = battle(straight);
    const hunch = (sure: number): Hunch => ({ id: 'envelop', sign: 'hollow', sure, seen: {}, stood: {} });
    expect(actsOn(s, US, hunch(USUAL.odds * ACTS - 0.01))).toBeUndefined();
    expect(actsOn(s, US, hunch(USUAL.odds * ACTS))).toBe('envelop');
    expect(actsOn(s, US, undefined)).toBeUndefined();
    // nobody is so careful that he never acts
    for (const id of Object.keys(MANNERS)) expect(mannerFor(id).odds * ACTS, id).toBeLessThan(SURE.most);
  });

  it('changes what he does: he answers a ring that he sees coming', () => {
    const s = battle(hollow);
    s.designs = { [US]: { turn: 0, plan: 'take', main: 'hill', go: true, since: 0, sent: 0, tasks: {}, hunch: { id: 'envelop', sign: 'hollow', sure: 0.9, seen: { hollow: 0 }, stood: {} } } } as GameState['designs'];
    nextAIAction(s);
    expect(s.designs![US]!.strategy?.id).toBe('hollow');
    const other = battle(hollow);
    other.designs = { [US]: { turn: 0, plan: 'take', main: 'hill', go: true, since: 0, sent: 0, tasks: {}, hunch: { id: 'weak', sign: 'hollow', sure: 0.9, seen: { hollow: 0 }, stood: {} } } } as GameState['designs'];
    nextAIAction(other);
    expect(other.designs![US]!.strategy?.id).not.toBe('hollow');
  });

  it('is not made in historical mode', () => {
    const s = battle(hollow);
    s.asOrdered = true;
    nextAIAction(s);
    expect(s.designs?.[US]?.hunch).toBeUndefined();
  });

  it('only ever speaks of strategies and hunches that there are', () => {
    const ids = STRATEGIES.map((x) => x.id);
    for (const { sways } of Object.values(HUNCHES)) for (const id of Object.keys(sways)) expect(ids).toContain(id);
    for (const { right, wrong } of Object.values(READINGS)) for (const id of [right, wrong]) expect(HUNCHES[id]).toBeDefined();
    expect(sway(undefined, 'flank')).toBe(0);
  });

  it('is said in a line, right or wrong, with how sure he is', () => {
    const s = battle(straight);
    const say = (id: string, sure: number) => hunchLine(s, US, { hunch: { id, sure, seen: {}, stood: {} } } as unknown as Design);
    const they = `${sideIn(s.scenario, THEM).they} ${oneOrManyIn(s.scenario, THEM, 'is', 'are')}`;
    expect(say('envelop', 0.3)).toBe(`Thinks ${they} trying to surround him (confidence 30%)`);
    expect(say('envelop', 0.444)).toMatch(/\(confidence 44%\)$/);
    expect(hunchLine(s, US, {} as Design)).toBeUndefined();
  });

  it('is followed by what the other side is really about, for the reader alone', () => {
    const s = battle(straight);
    const mine = { hunch: { id: 'envelop', sure: 0.3, seen: {}, stood: {} } } as unknown as Design;
    const theirs = (strategy?: Design['strategy']) => ({ plan: 'keep', main: null, go: false, tasks: {}, strategy }) as unknown as Design;
    s.designs = { [THEM]: theirs({ id: 'counter', go: false, since: 1 }) };
    expect(hunchLine(s, US, mine)).toMatch(new RegExp(`\\(confidence 30%\\) : really - ${STRATEGIES.find((x) => x.id === 'counter')!.name}$`));
    // whoever plays that side knows what he is about himself
    expect(hunchLine(s, US, mine, true)).toMatch(/\(confidence 30%\)$/);
    s.designs = { [THEM]: theirs() };
    expect(hunchLine(s, US, mine)).toMatch(/: really - hold the ground, no strategy$/);
  });

  it('says where he expects them to go', () => {
    // ours stand at x 4, y 3 to 9, and they are at x 14, y 2 to 10
    const s = battle(straight);
    const at = (id: string) => expects(s, US, id).map(({ unit, to }) => [unit.y, to.x, to.y]);
    expect(at('envelop')).toEqual([[2, 3, 2], [3, 2, 2], [4, 1, 2], [8, 3, 10], [9, 2, 10], [10, 1, 10]]);
    expect(at('middle')).toEqual([[5, 3, 5], [6, 3, 6], [7, 3, 7]]);
    expect(at('leaves')).toEqual(straight.map((e) => [e.y, 17, e.y]));
    expect(at('feint')).toEqual(at('leaves'));
    // no riders to come around, and nobody moves when they only hold
    for (const id of ['flank', 'weak']) expect(at(id)).toEqual([]);
    // whoever he thinks stays goes nowhere
    const stay = expects(s, US, 'holds');
    expect(stay.length).toBeGreaterThan(0);
    for (const { unit, to } of stay) expect(to).toEqual({ x: unit.x, y: unit.y });
    expect(expects(s, US, undefined)).toEqual([]);
  });

  it('expects the riders beyond his line to come in behind it, on their own side', () => {
    const s = battle([...straight, u('r1', THEM, 12, 12, RIDER), u('r2', THEM, 12, 0, RIDER), u('r3', THEM, 12, 6, RIDER)]);
    expect(expects(s, US, 'flank').map(({ unit, to }) => [unit.id, to.x, to.y])).toEqual([['r2', 3, 3], ['r1', 3, 9]]);
  });

  it('sees it when they are after a place of his, however many of his own are there', () => {
    const camp = { id: 'camp', name: 'Our camp', x: 1, y: 12, owner: US, capturedBy: THEM };
    const near = (n: number) => Array.from({ length: n }, (_, i) => u(`c${i}`, THEM, 2 + i, 11, FOOT));
    const at = (n: number, more = [] as UnitSpec[]) => battle([...straight, ...near(n)], { objectives: [camp], units: [...ours, ...straight, ...near(n), ...more] });
    expect(wanted(at(2), US)).toBeUndefined();
    expect(wanted(at(3), US)).toBe('camp');
    expect(wanted(at(3, [0, 1, 2, 3].map((i) => u(`k${i}`, US, 1 + i, 12, FOOT))), US)).toBe('camp');
    expect(wanted(at(0, [u('on', THEM, 1, 12, FOOT)]), US)).toBe('camp'); // one of them, and it stands there
    const s = at(3);
    s.turn = 5;
    // whatever he thought before, and whatever his judgment
    s.designs = { [US]: { turn: 4, hunch: { id: 'flank', sign: 'round', sure: 0.88, seen: { round: 4 }, stood: {} } } as unknown as Design };
    const now = guess(s, US);
    expect(now).toMatchObject({ id: 'place', at: 'camp', sure: SURE.most });
    expect(hunchLine(s, US, { hunch: now } as Design)).toMatch(/trying to take Our camp \(confidence 95%\)$/);
    expect(expects(s, US, 'place', 'camp').map(({ unit, to }) => [unit.id, to.x, to.y])).toEqual(near(3).map((e) => [e.id, 1, 12]));
    // and once they are gone he thinks again what he thought before
    const gone = at(0);
    gone.turn = 6;
    gone.designs = { [US]: { turn: 5, hunch: now } as unknown as Design };
    expect(now.was).toMatchObject({ id: 'flank', sign: 'round' });
    expect(actsOn(s, US, now)).toBe('flank'); // where they go says nothing about how
    const after = guess(gone, US);
    expect(after).toMatchObject({ id: 'flank', sign: 'round' });
    expect(after.was).toBeUndefined();
  });

  it('reads an army that no computer leads at the end of its turn, never wrongly, and keeps that with the battle', () => {
    const s = battle(straight);
    s.active = THEM;
    s.looks = { [THEM]: { id: 'flank', sign: 'round', sure: 0.35, seen: { round: s.turn }, stood: {} } };
    endTurn(s);
    expect(s.looks[THEM]).toMatchObject({ id: 'flank', sure: 0.35 }); // no new sign, and not the old one either
    expect(lookOf(s, THEM)).toEqual({ side: THEM, says: "coming around the enemy's wing", sure: 'confidence 35%' });
    expect(lookOf(s, US)).toEqual({ side: US });
    const again = battle(straight);
    unpackState(again, packState(s));
    expect(again.looks).toEqual(s.looks);
    // one that a computer leads has a commander who can be asked
    const led = battle(straight);
    led.active = THEM;
    led.designs = { [THEM]: {} as Design };
    endTurn(led);
    expect(led.looks).toBeUndefined();
    for (const id of Object.keys(HUNCHES)) expect(lookOf({ ...s, looks: { [THEM]: { id, sure: 0.5, seen: {}, stood: {} } } }, THEM).says).not.toMatch(/\b(him|his|their)\b/);
  });

  it('expects something for everything he can think, or that they stay', () => {
    const s = battle([...straight, ...Array.from({ length: 3 }, (_, i) => u(`r${i}`, THEM, 12 + i, 12, RIDER))]);
    expect(Object.keys(HUNCHES).filter((id) => !expects(s, US, id, 'hill').length)).toEqual(['weak']);
  });

  it('is the same whatever the other side has really picked', () => {
    const with_ = (id?: string) => {
      const s = battle(hollow);
      if (id) s.designs = { [THEM]: { turn: 0, plan: 'keep', main: null, go: false, tasks: {}, strategy: { id, go: false, since: 0 } } } as GameState['designs'];
      return guess(s, US);
    };
    for (const { id } of STRATEGIES) expect(with_(id)).toEqual(with_());
  });
});
