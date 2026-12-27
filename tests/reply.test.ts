// Firing back takes nerve: the first time in a turn is sure, and each one after that is a nerve check that gets harder.
import { describe, expect, it } from 'vitest';
import { REPLY_TIRES, REPLY_WORKS, nerveReplies, replyChance, replyNerve } from '../src/engine/morale';
import { attack, canCounter, endTurn, FIXED_RULES, forecast, OPEN_RULES, spent, STANDARD_RULES } from '../src/engine/rules';
import { attackWorth, outlook } from '../src/engine/targets';
import type { GameState, Scenario, UnitSpec } from '../src/engine/types';
import { unitRow } from '../src/ui/unitRow';
import { field, the, u } from './field';

const RULES: Partial<Scenario> = { advanced: ['reprisal', 'morale'] };
const open = (w: number, h = 3) => Array.from({ length: h }, () => '.'.repeat(w));
/** One defender with an enemy on three sides of it. */
const ring = (more: Partial<Scenario> = RULES, map = open(7), extra: UnitSpec[] = []) =>
  field(map, [u('a', 'union', 2, 1), u('b', 'union', 3, 0), u('c', 'union', 4, 1), u('d', 'confederate', 3, 1), ...extra], more);
/** The same attacks with each of many lucks. */
const lucks = <T>(make: () => GameState, then: (s: GameState) => T): T[] =>
  Array.from({ length: 300 }, (_, seed) => {
    const s = make();
    s.rngState = seed * 7919 + 1;
    return then(s);
  });

describe('Firing back', () => {
  it('is a rule with no switch, in every new battle', () => {
    expect(FIXED_RULES).toContain('reprisal');
    expect(STANDARD_RULES).toContain('reprisal');
    expect(OPEN_RULES).not.toContain('reprisal');
    expect(nerveReplies(ring())).toBe(true);
    // not without morale, in a lesson, where history is shown as it went, or in a replay from before
    for (const more of [{ advanced: ['reprisal'] }, { ...RULES, tutorial: true }, { ...RULES, asItWas: true }, { ...RULES, oldReply: true }] as Partial<Scenario>[]) expect(nerveReplies(ring(more))).toBe(false);
  });

  it('is sure the first time in a turn, whatever the luck', () => {
    const first = lucks(ring, (s) => {
      expect(forecast(s, the(s, 'a'), the(s, 'd'), the(s, 'a')).counterChance).toBe(1);
      expect(replyNerve(s, the(s, 'd'), the(s, 'a'))).toBeNull();
      const r = attack(s, the(s, 'a'), the(s, 'd'));
      return [r.quiet, r.defenderDestroyed || the(s, 'd').replies === 1];
    });
    expect(new Set(first.map((f) => JSON.stringify(f)))).toEqual(new Set(['[null,true]']));
  });

  it('takes a nerve check after that, 2 harder each time, and stops for the turn when it fails', () => {
    const s = ring();
    const d = the(s, 'd');
    d.replies = 1;
    // Nerve 6, and 1 less with enemies on two sides
    expect(replyNerve(s, d, the(s, 'b'))).toBe(5);
    expect(forecast(s, the(s, 'b'), d, the(s, 'b')).counterChance).toBe(0.5);
    d.replies = 2;
    expect(replyNerve(s, d, the(s, 'c'))).toBe(5 - REPLY_TIRES);
    d.replies = 5;
    expect(replyChance(s, d, the(s, 'c'))).toBe(0.1); // never none
    const second = lucks(ring, (t) => {
      the(t, 'd').replies = 1;
      const r = attack(t, the(t, 'b'), the(t, 'd'));
      const now = the(t, 'd');
      expect(!!r.quiet).toBe(r.counter === 0);
      expect([now.silent, now.replies]).toEqual(r.quiet ? [true, 1] : [undefined, 2]);
      expect(spent(t, now)).toBe(!!r.quiet);
      // one that failed is fired on for nothing by whoever comes next
      if (now.x === 3 && now.y === 1 && !now.routed) expect(canCounter(t, the(t, 'c'), the(t, 'c'), now)).toBe(!r.quiet);
      if (r.quiet) expect(t.log.at(-1)).toContain('no fire back');
      return !!r.quiet;
    });
    const share = second.filter(Boolean).length / second.length;
    expect(share).toBeGreaterThan(0.38);
    expect(share).toBeLessThan(0.62);
  });

  it('counts a friend beside the unit, and works, for it', () => {
    const backed = ring(RULES, open(7), [u('e', 'confederate', 3, 2)]);
    the(backed, 'd').replies = 1;
    expect(replyNerve(backed, the(backed, 'd'))).toBe(6);
    for (const ground of ['fort', 'works', 'lane'] as const) {
      const s = ring();
      s.terrain[1][3] = ground;
      the(s, 'd').replies = 1;
      expect(replyNerve(s, the(s, 'd')), ground).toBe(5 + REPLY_WORKS);
      the(s, 'd').replies = 3;
      expect(replyNerve(s, the(s, 'd')), ground).toBe(5 + REPLY_WORKS - 2 * REPLY_TIRES);
    }
  });

  it('goes for ships too, by a Nerve that they have for nothing else', () => {
    const s = field(['wwwww', 'wwwww'], [u('a', 'union', 1, 0, 'gunboat'), u('b', 'union', 2, 1, 'ironclad'), u('d', 'confederate', 2, 0, 'gunboat')], RULES);
    const d = the(s, 'd');
    expect(replyNerve(s, d)).toBeNull();
    d.replies = 1;
    expect(replyNerve(s, d)).toBe(6); // 7, and enemies on two sides
    expect(unitRow(s, d).nerve).toBe('7');
    expect(unitRow(s, d).notes).toContain('Nerve 7, for firing back only: a ship is not pinned, driven back or routed');
    d.silent = true;
    expect(spent(s, d)).toBe(true);
  });

  it('starts afresh when the turn ends', () => {
    const s = ring();
    Object.assign(the(s, 'd'), { replies: 2, silent: true });
    endTurn(s);
    expect([the(s, 'd').replies, the(s, 'd').silent]).toEqual([undefined, undefined]);
    expect(spent(s, the(s, 'd'))).toBe(false);
  });

  it('goes by the old rule in a replay from before: once a turn, and behind works every time', () => {
    for (const more of [{ ...RULES, oldReply: true }, { advanced: ['reprisal'] }] as Partial<Scenario>[]) {
      const s = ring(more);
      attack(s, the(s, 'a'), the(s, 'd'));
      expect(the(s, 'd').replies).toBeUndefined();
      expect(canCounter(s, the(s, 'b'), the(s, 'b'), the(s, 'd'))).toBe(false);
      const works = ring(more, ['.......', '...W...', '.......']);
      attack(works, the(works, 'a'), the(works, 'd'));
      expect(canCounter(works, the(works, 'b'), the(works, 'b'), the(works, 'd'))).toBe(true);
      expect(forecast(works, the(works, 'b'), the(works, 'd'), the(works, 'b')).counterChance).toBe(1);
    }
  });

  it('is on the card: how often it has fired back, how likely the next time is, and that its nerve failed', () => {
    const s = ring();
    const d = the(s, 'd');
    expect(unitRow(s, d).notes.join()).not.toContain('fired back');
    d.replies = 1;
    expect(unitRow(s, d).notes).toContain('Has fired back once this turn: does so again 5 times in 10');
    d.replies = 2;
    expect(unitRow(s, d).notes).toContain('Has fired back 2 times this turn: does so again 3 times in 10');
    d.silent = true;
    expect(unitRow(s, d).notes).toContain('Its nerve failed: does not fire back again this turn');
  });

  it('is counted on by the computer: an attack on a unit that may not fire back is worth more', () => {
    const worth = (replies?: number) => {
      const s = ring();
      if (replies) the(s, 'd').replies = replies;
      return attackWorth(outlook(s, the(s, 'b')), the(s, 'd'), the(s, 'b')).worth;
    };
    expect(worth(1)).toBeGreaterThan(worth());
    expect(worth(3)).toBeGreaterThan(worth(1));
  });
});
