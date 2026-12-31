// Cannae: the crescent that gives way, the Libyans on both sides of it, what the orders promise, and how it ends.

import { describe, expect, it } from 'vitest';
import { performAction } from '@core/engine/actions';
import { nextAIAction } from '@core/engine/ai';
import { inPersonWith } from '@core/engine/history';
import { can } from '@core/engine/kinds';
import { GIVE_CUT } from '@core/engine/morale';
import { CAVALRY_ANGLE, REAR_DAMAGE } from '@core/engine/facing';
import { checkVictory, createGame, endTurn, parseMap, STANDARD_RULES } from '@core/engine/rules';
import type { GameState } from '@core/engine/types';
import { orderLine } from '@core/ui/orderWords';
import { tallyLine } from '@core/ui/balanceTest';
import { battleBefore } from '@setting/scenario/before';
import { CANNAE } from '@setting/scenario/cannae';

const game = (seed = 216): GameState => createGame({ ...CANNAE, advanced: [...STANDARD_RULES] }, seed);
const of = (side: 'macedon' | 'persia', type: string) => CANNAE.units.filter((u) => u.side === side && u.type === type);

describe('the lines', () => {
  it('has the Celts and Spaniards in a crescent toward the Romans, and the Libyans at both ends of it, behind', () => {
    const middle = of('persia', 'warband').sort((a, b) => a.y - b.y);
    expect(middle.every((u) => can(u.type, 'givesGround'))).toBe(true);
    const front = Math.min(...middle.map((u) => u.x));
    expect(middle[2].x).toBe(front);
    expect(middle[0].x).toBeGreaterThan(front);
    expect(middle.at(-1)!.x).toBeGreaterThan(front);
    const libyans = of('persia', 'hoplite');
    expect(libyans.filter((u) => u.y < middle[0].y)).toHaveLength(2);
    expect(libyans.filter((u) => u.y > middle.at(-1)!.y)).toHaveLength(2);
    for (const u of libyans) expect(u.x, u.name).toBeGreaterThan(front);
  });
  it('has the river on the Roman right, more horse with Hannibal, and more foot with Rome', () => {
    const map = parseMap(CANNAE);
    expect(map.at(-1)!.every((t) => t === 'water')).toBe(true);
    expect(of('persia', 'lancer').length + of('persia', 'lighthorse').length).toBeGreaterThan(of('macedon', 'lancer').length);
    expect(of('macedon', 'legion').length + of('macedon', 'triarii').length).toBeGreaterThan(of('persia', 'warband').length + of('persia', 'hoplite').length);
    for (const u of CANNAE.units) expect(map[u.y][u.x], u.name).toBe('plain');
    expect(new Set(CANNAE.units.map((u) => `${u.x},${u.y}`)).size).toBe(CANNAE.units.length);
  });
  it('has Paullus and Hannibal in person', () => {
    expect(inPersonWith(CANNAE, CANNAE.units.find((u) => u.id === 'm_paullus')!)?.name).toBe('Paullus');
    expect(inPersonWith(CANNAE, CANNAE.units.find((u) => u.id === 'p_hannibal')!)?.name).toBe('Hannibal');
  });
});

describe('what the orders say', () => {
  it('is so: the last turn, giving ground, and what horse does from behind', () => {
    for (const side of ['macedon', 'persia'] as const) {
      const text = CANNAE.briefing[side].join(' ');
      expect(text).toContain(`the end of turn ${CANNAE.turnLimit}`);
      expect(text).toContain(`${Math.round(GIVE_CUT * 100)}% less damage`);
    }
    expect(CANNAE.briefing.persia.join(' ')).toContain(`from behind does ${Math.round(REAR_DAMAGE * CAVALRY_ANGLE * 100)}% more damage`);
  });
});

describe('the computer as Hannibal', () => {
  it('sets the trap as Hannibal\'s own strategy, with his Celts and his Libyans in it, and keeps them in it when their orders to wait are over', () => {
    const s = game(2);
    let closed = 0;
    for (let n = 0; n < 16 && !s.result && !closed; n++) {
      for (let i = 0; i < 200; i++) {
        const a = nextAIAction(s);
        const { strategy, tasks } = s.designs?.persia ?? { strategy: undefined, tasks: {} };
        if (strategy?.id === 'envelop' && strategy.go && s.turn >= 5 && [/celts|spaniards/, /libyans/].every((who) => Object.entries(tasks).some(([id, t]) => who.test(id) && t.as === 'strike'))) closed++;
        if (!a || !performAction(s, a).ok) break;
      }
      endTurn(s);
    }
    expect(closed).toBeGreaterThan(0);
  });
  it('has seven units of horse to four, as ten thousand to six', () => {
    const rides = (side: 'macedon' | 'persia') => CANNAE.units.filter((u) => u.side === side && can(u.type, 'rides')).length;
    expect([rides('persia'), rides('macedon')]).toEqual([7, 4]);
  });
  it('leaves the fourth unit of Hasdrubal out of a replay from before it', () => {
    const has = (rules: number) => battleBefore(CANNAE, rules).units.some((u) => u.id === 'p_horse4');
    expect([has(62), has(63)]).toEqual([false, true]);
  });
  // not in every game: a legion may strike at somebody else
  it('has its middle give ground once the legions are near, and draws somebody in, in one of four games at least', () => {
    let gave = 0;
    for (let seed = 1; seed <= 4 && !gave; seed++) {
      const s = game(seed);
      for (let n = 0; n < 10 && !s.result; n++) {
        for (let i = 0; i < 200; i++) {
          const a = nextAIAction(s);
          if (!a) break;
          const done = performAction(s, a);
          if (done.attack?.gave?.followed) gave++;
          if (!done.ok) break;
        }
        endTurn(s);
      }
    }
    expect(gave).toBeGreaterThan(0);
  });
});

describe('how it ends', () => {
  it('is won by Hannibal when the last turn is over and the standard is still his', () => {
    const s = game();
    for (let i = 0; i < 2 * CANNAE.turnLimit + 2 && !s.result; i++) endTurn(s);
    expect(s.result?.winner).toBe('persia');
    expect(s.result?.detail).toContain(CANNAE.nightfall);
  });
  it.each([['macedon', 'persia'], ['persia', 'macedon']] as const)('is lost by the %s side below a fifth of its strength, once the standard is touched', (loser, winner) => {
    const s = game();
    for (const u of s.units) if (u.side === loser) u.hp = 10;
    s.objectives[0].capturePoints = 100;
    checkVictory(s);
    expect(s.result?.winner).toBe(winner);
  });
});

it('calls the armies what this battle calls them, over the orders and in the count of wins', () => {
  const state = game();
  for (const [side, name] of [['persia', 'Carthaginian'], ['macedon', 'Roman']] as const) {
    expect(orderLine(state, side, { turn: 1, plan: 'keep', main: null, go: false, since: 1, sent: 0, tasks: {} })).toMatch(new RegExp(`^${name} commander: `));
    expect(tallyLine({ won: { macedon: 1, persia: 1 }, turns: 8, how: {} }, CANNAE)).toContain(`${name} 1 `);
  }
});
