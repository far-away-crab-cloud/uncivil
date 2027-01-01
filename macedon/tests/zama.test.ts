// Zama: the two peoples of another war, the lines, what comes back on turn 7, and how it ends.

import { describe, expect, it } from 'vitest';
import { inPersonWith } from '@core/engine/history';
import { UNIT_STATS } from '@core/engine/data';
import { checkVictory, createGame, endTurn, manhattan, parseMap, STANDARD_RULES } from '@core/engine/rules';
import { SIDE, sideIn } from '@core/engine/sides';
import type { GameState } from '@core/engine/types';
import { planOf, spanOf, timelineSpan } from '@core/war/campaigns';
import { peopleOf, wearersOf } from '@core/war/peoples';
import { BATTLES } from '@setting/scenario/index';
import { ZAMA } from '@setting/scenario/zama';
import { PEOPLES } from '@setting/ui/armySets';

const game = (): GameState => createGame({ ...ZAMA, advanced: [...STANDARD_RULES] }, 202);
const everyone = [...ZAMA.units, ...ZAMA.reinforcements.flatMap((r) => r.units)];
const at = (id: string) => ZAMA.units.find((u) => u.id === id)!;
const orders = [...ZAMA.briefing.macedon, ...ZAMA.briefing.persia].join(' ');

describe('the two sides', () => {
  it('are Romans and Carthaginians, with flags and soldiers of their own', () => {
    expect([sideIn(ZAMA, 'macedon').name, sideIn(ZAMA, 'persia').name]).toEqual(['Roman', 'Carthaginian']);
    expect([peopleOf(ZAMA, 'macedon'), peopleOf(ZAMA, 'persia')]).toEqual(['rome', 'carthage']);
    for (const u of everyone) expect(PEOPLES, u.id).toContain(u.people);
    for (const u of createGame(ZAMA, 1).units) expect(u.people, u.id).toBe(u.side === 'macedon' ? 'rome' : 'carthage');
    // the war's own sides stay as they are
    expect(SIDE.macedon.name).toBe('Macedonian');
    expect(peopleOf(null, 'persia')).toBe('persia');
  });

  it('are never called by the names of the other war in what the player reads', () => {
    const lines = [ZAMA.blurb, ZAMA.nightfall ?? '', orders, ...ZAMA.events.flatMap((e) => (Array.isArray(e.lines) ? e.lines.map((l) => l.text) : [])), ...Object.values(ZAMA.outro).flat().flatMap((l) => (typeof l === 'function' ? [] : [l.text]))];
    // but for the Macedonians whom only Livy has at Zama (30.33)
    for (const l of lines.filter((x) => !x.includes('sent by King Philip') && !x.startsWith('Four thousand Macedonians'))) expect(l).not.toMatch(/Macedon|Persian|Alexander|Great King/);
  });

  it('show the kinds that only they have as theirs, and the rest as the first war has them', () => {
    expect(wearersOf(BATTLES, 'legion').map((w) => w.people)).toEqual(['rome']);
    expect(wearersOf(BATTLES, 'slinger').map((w) => w.people)).toContain('carthage');
    expect(wearersOf(BATTLES, 'cohort').map((w) => w.people)).toEqual(['caesar', 'pompey']);
    expect(wearersOf(BATTLES, 'elephant').map((w) => w.people)).toEqual([undefined, undefined]);
    expect(wearersOf(BATTLES, 'bowchariot').map((w) => w.name)).toEqual(['Indian']);
  });
});

describe('the lines', () => {
  it('has the principes exactly behind the hastati, so that a relief needs one step, and the triarii behind them', () => {
    for (const n of [1, 2, 3, 4]) {
      expect(at(`m_principes${n}`).y).toBe(at(`m_hastati${n}`).y);
      expect(manhattan(at(`m_principes${n}`), at(`m_hastati${n}`))).toBe(1);
    }
    for (const id of ['m_triarii1', 'm_triarii2']) expect(at(id).x).toBeLessThan(at('m_principes1').x);
  });

  it('has the elephants first, then the hired men, the second line, and the men from Italy by the hill', () => {
    const x = (part: string) => ZAMA.units.filter((u) => u.id.startsWith(part)).map((u) => u.x);
    expect(Math.max(...x('p_elephants'))).toBeLessThan(Math.min(...x('p_celts')));
    expect(Math.max(...x('p_celts'))).toBeLessThan(Math.min(...x('p_libyans'), ...x('p_citizens')));
    expect(Math.max(...x('p_citizens'))).toBeLessThan(Math.min(...x('p_veterans')));
    expect(parseMap(ZAMA)[6][19]).toBe('hill');
  });

  it('has both generals in person, each with his escort', () => {
    expect(inPersonWith(ZAMA, at('m_scipio'))?.name).toBe('Scipio');
    expect(inPersonWith(ZAMA, at('p_hannibal'))?.name).toBe('Hannibal');
  });
});

describe('what the orders say', () => {
  it('is so: the turn the horsemen come back, the last turn, and the reach of a sling', () => {
    const [back] = ZAMA.reinforcements;
    expect(ZAMA.events.some((e) => e.id === back.eventId)).toBe(true);
    for (const side of ['macedon', 'persia'] as const) {
      expect(ZAMA.briefing[side].join(' ')).toContain(`on turn ${back.turn}, on the right edge`);
      expect(ZAMA.briefing[side].join(' ')).toContain(`the end of turn ${ZAMA.turnLimit}`);
    }
    for (const u of back.units) expect(u.x).toBe(ZAMA.width - 1);
    expect(orders).toContain(`slingers reach ${UNIT_STATS.slinger.maxRange} tiles`);
    expect(UNIT_STATS.warband.move).toBeGreaterThan(UNIT_STATS.legion.move);
  });
});

describe('how it ends', () => {
  it('begins undecided', () => {
    const s = game();
    checkVictory(s);
    expect(s.result).toBeFalsy();
  });
  it('is won by Carthage when the last turn ends with the camp in its hands', () => {
    const s = game();
    for (let i = 0; i < 2 * ZAMA.turnLimit + 2 && !s.result; i++) endTurn(s);
    expect(s.result?.winner).toBe('persia');
    expect(s.result?.detail).toContain(ZAMA.nightfall);
  });
  it.each([['macedon', 'persia'], ['persia', 'macedon']] as const)('is lost by the %s side below a fifth of its strength', (loser, winner) => {
    const s = game();
    for (const u of s.units) if (u.side === loser) u.hp = 10;
    // Rome's horsemen count while they are away, and Carthage cannot break before its camp is touched, as the orders say
    s.turn = ZAMA.reinforcements[0].turn;
    if (loser === 'persia') {
      checkVictory(s);
      expect(s.result).toBeNull();
    }
    s.objectives[0].capturePoints = 100;
    checkVictory(s);
    expect(s.result?.winner).toBe(winner);
  });
});

describe('the war with Hannibal', () => {
  it('has a campaign for each side, with its own names and its own years', () => {
    for (const [id, side] of [['rome', 'macedon'], ['carthage', 'persia']] as const) {
      const plan = planOf(id);
      expect(plan.side).toBe(side);
      expect(sideIn(plan, side).name).toBe(sideIn(ZAMA, side).name);
      // from its first battle to Zama, its last
      const first = BATTLES.find((b) => b.id === plan.battles![0])!;
      const year = Number(first.date.match(/(\d+) BC/)![1]);
      expect(plan.battles!.at(-1)).toBe(ZAMA.id);
      expect(spanOf(id)).toMatch(new RegExp(`^[A-Z][a-z]{2} ${year} BC to Oct 202 BC$`));
      expect(timelineSpan(plan.of).years).toEqual(Array.from({ length: year - 201 }, (_, i) => `${year - i} BC`));
    }
    expect(timelineSpan(planOf('alexander').of).years).not.toContain('202 BC');
  });
});
