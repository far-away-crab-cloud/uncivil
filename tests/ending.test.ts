import { describe, expect, it } from 'vitest';
import type { GameResult } from '../src/engine/types';
import { howItEnded, lookBack } from '../src/ui/ending';
import { BATTLES } from '../src/scenario/index';
import { PAPERS } from '../src/scenario/papers';
import { field, u } from './field';
import { createGame, endTurn, fireEvents, openingLines } from '../src/engine/rules';
import { performAction } from '../src/engine/actions';
import { LAST_TURNS, lastTurns } from '../src/engine/why';

const ended = (reason: GameResult['reason'], detail: string) => howItEnded({ winner: 'union', reason, detail }, 9, 'Union');

describe('how a battle was decided', () => {
  it('is told in a few words, and then in full', () => {
    expect(ended('objective', 'Stone Bridge has fallen.')).toBe('Union victory on turn 9: objective captured. Stone Bridge has fallen.');
    expect(ended('objective', 'Stone Bridge and Henry House have fallen.')).toContain(': objective captured.');
    expect(ended('objective', 'The wagons have been taken.')).toBe('Union victory on turn 9: objective achieved. The wagons have been taken.');
    expect(ended('rout', 'The Confederate army breaks and flees the field.')).toContain(': army broken.');
    expect(ended('annihilation', 'The Confederate army has been destroyed.')).toContain(': army destroyed.');
    expect(ended('turnLimit', 'The day ends with the field in Union hands.')).toContain(': time ran out.');
  });

  it('knows a captured place by what the rules say of it', () => {
    const s = field(['..*'], [u('a', 'union', 1, 0), u('foe', 'confederate', 0, 0)], { objectives: [{ id: 'hill', name: 'The hill', x: 2, y: 0, owner: 'confederate', capturedBy: 'union' }] });
    for (let i = 0; i < 12 && !s.result; i++) {
      if (s.active === 'union') performAction(s, { unitId: 'a', to: { x: 2, y: 0 }, then: 'capture' });
      if (!s.result) endTurn(s);
    }
    expect(howItEnded(s.result!, s.turn, 'Union')).toContain(': objective captured. The hill has fallen.');
  });
});

describe('a campaign looks back at the battle before', () => {
  it('says so when the real battle ended otherwise, for either side of every battle, and only then', () => {
    for (const b of BATTLES)
      for (const winner of ['union', 'confederate'] as const) {
        const real = PAPERS[b.id].realWinner;
        for (const side of ['union', 'confederate', null] as const) expect(lookBack(b, side, winner).includes('What really happened: '), b.id).toBe(winner !== real);
      }
  });

  it('tells who won, and what happened', () => {
    const sumter = BATTLES[0];
    const deck = PAPERS[sumter.id].history.deck;
    expect(lookBack(sumter, 'union', 'union')).toBe(`Fort Sumter was a victory. It went differently in the real war, where the Confederates won. What really happened: ${deck}`);
    expect(lookBack(sumter, 'union', 'confederate')).toBe('Fort Sumter was a defeat, but the war is not over.');
    const antietam = BATTLES.find((b) => b.id === 'antietam-1862')!;
    expect(lookBack(antietam, null, 'union')).toContain('The Union army won at Antietam. It went differently in the real war, where neither side clearly won.');
  });
});

describe('a battle that is won when the turns run out', () => {
  // the Confederates keep the hill, the Union has to capture it; the Union moves first, so the Confederates end the last turn
  const hill = (more = {}) =>
    field(['...*....'], [u('a', 'union', 0, 0), u('foe', 'confederate', 7, 0)], { turnLimit: 6, objectives: [{ id: 'hill', name: 'The hill', x: 3, y: 0, owner: 'confederate', capturedBy: 'union' }], ...more });
  const until = (s: ReturnType<typeof hill>, turn: number) => {
    while (!s.result && s.turn < turn) endTurn(s);
    return s;
  };

  it('says nothing before the last turns, then who wins and what the other side has to do, with the capture points', () => {
    const s = hill();
    expect(lastTurns(until(s, 6 - LAST_TURNS), 'union')).toBeNull();
    until(s, 4);
    expect(lastTurns(s, 'confederate')).toBe('3 turns left: keep The hill (20/20) and you win');
    expect(lastTurns(s, 'union')).toBe('3 turns left: capture The hill (20/20), or you lose');
    expect(lastTurns(s, null)).toBe('3 turns left: the Confederates win unless The hill (20/20) is captured');
    until(s, 6);
    s.objectives[0].capturePoints = 4;
    expect(lastTurns(s, 'confederate')).toBe('Last turn: keep The hill (4/20) and you win');
    expect(lastTurns(s, 'union')).toBe('Last turn: capture The hill (4/20), or you lose');
  });

  it('names every objective: one is enough for the side that takes them, unless its battle says it needs them all', () => {
    const two = [
      { id: 'hill', name: 'The hill', x: 3, y: 0, owner: 'confederate' as const, capturedBy: 'union' as const },
      { id: 'mill', name: 'The mill', x: 5, y: 0, owner: 'confederate' as const, capturedBy: 'union' as const },
    ];
    const any = until(hill({ objectives: two }), 6);
    expect(lastTurns(any, 'union')).toBe('Last turn: capture The hill (20/20) or The mill (20/20), or you lose');
    expect(lastTurns(any, 'confederate')).toBe('Last turn: keep The hill (20/20) and The mill (20/20) and you win');
    const all = until(hill({ objectives: two, needsAll: ['union'] }), 6);
    expect(lastTurns(all, 'union')).toBe('Last turn: capture The hill (20/20) and The mill (20/20), or you lose');
    expect(lastTurns(all, 'confederate')).toBe('Last turn: keep The hill (20/20) or The mill (20/20) and you win');
  });

  it('says so where no objective decides it, and nothing in a battle without a last turn or one that is over', () => {
    const bare = until(hill({ objectives: [] }), 6);
    expect(lastTurns(bare, 'confederate')).toBe('Last turn: hold out and you win');
    expect(lastTurns(bare, 'union')).toBe('Last turn: then the Confederates win');
    expect(lastTurns(hill({ turnLimit: Infinity }), 'union')).toBeNull();
    const over = until(hill(), 6);
    endTurn(over);
    endTurn(over);
    expect(over.result?.reason).toBe('turnLimit');
    expect(lastTurns(over, 'union')).toBeNull();
  });

  it('ends by naming the objective that was kept and the capture points it had left', () => {
    const s = until(hill(), 6);
    s.objectives[0].capturePoints = 4;
    endTurn(s);
    endTurn(s);
    expect(s.result).toEqual({ winner: 'confederate', reason: 'turnLimit', detail: "Night falls, and The hill is still the Confederates': 4 of its 20 capture points are left." });
    const full = until(hill({ clock: true, nightfall: 'The flag is still up.' }), 6);
    endTurn(full);
    endTurn(full);
    expect(full.result?.detail).toBe("Time runs out, and The hill is still the Confederates': all 20 of its capture points are left. The flag is still up.");
    const bare = until(hill({ objectives: [] }), 6);
    endTurn(bare);
    endTurn(bare);
    expect(bare.result?.detail).toBe('The day ends with the field in Confederate hands.');
  });
});

describe('the orders, read again in the middle of a battle', () => {
  it('have the lines that every battle began with, and reading them fires no event', () => {
    for (const battle of BATTLES) {
      const fresh = createGame(battle, 1);
      const again = openingLines(fresh);
      expect(fresh.firedEvents.size, battle.id).toBe(0);
      const said = fireEvents(fresh, 'start').flatMap((ev) => (typeof ev.lines === 'function' ? ev.lines(fresh) : ev.lines));
      expect(again, battle.id).toEqual(said);
      // later in the battle they are the same lines still
      expect(openingLines(fresh), battle.id).toEqual(said);
    }
    const coldHarbor = createGame(BATTLES.find((b) => b.id === 'cold-harbor-1864')!, 1);
    expect(openingLines(coldHarbor).map((l) => l.speaker)).toEqual(['narrator', 'sheridan', 'rhanderson']);
  });
});
