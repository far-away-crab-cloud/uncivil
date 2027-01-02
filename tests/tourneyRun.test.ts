// The workers of a tournament (src/war/tourneyRun.ts): every game is played once and counted in its order, whoever is done first.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SIDES } from '../src/engine/sides';
import { usualSetup } from '../src/war/arena';
import type { Play } from '../src/war/arenaWorker';
import { entrantsOf, gamesIn, isDone, newTourney, playedIn, usualPlan } from '../src/war/tourney';
import { TourneyRun } from '../src/war/tourneyRun';

/** Plays nothing: each game ends when the test says so, and the one with the even number is won by the first side. */
class Fake {
  static all: Fake[] = [];
  onmessage: ((e: unknown) => void) | null = null;
  waiting: Play[] = [];
  gone = false;
  constructor() {
    Fake.all.push(this);
  }
  postMessage(p: Play) {
    this.waiting.push(p);
  }
  terminate() {
    this.gone = true;
  }
  end() {
    const { game } = this.waiting.shift()!;
    this.onmessage!({ data: { game, ending: { winner: SIDES[game % 2], turns: 1, how: 'rout', used: {} } } });
  }
}
afterEach(() => {
  Fake.all = [];
  vi.unstubAllGlobals();
});

const start = (rounds: number) => {
  vi.stubGlobal('Worker', Fake);
  const setup = { ...usualSetup(), seed: 7 };
  const plan = { ...usualPlan(), what: 'strategies' as const, kind: 'swiss' as const, rounds, games: 4 };
  const t = newTourney(plan, setup, entrantsOf(plan, setup).slice(0, 12));
  const run = new TourneyRun(t, () => {}, (why) => { throw new Error(why); });
  run.start();
  return { t, run };
};

describe('the workers of a tournament', () => {
  it('play every game once, and the results are right whoever is done first', () => {
    const { t, run } = start(3);
    let n = 0;
    // (the last of them first, so that the games of a pair end in the wrong order)
    const last = () => Fake.all.filter((f) => f.waiting.length).at(-1);
    for (let w = last(); w; w = last()) {
      w.end();
      n++;
      expect(Math.max(...Fake.all.map((f) => f.waiting.length))).toBeLessThanOrEqual(2);
    }
    expect([n, isDone(t), run.going]).toEqual([gamesIn(t), true, false]);
    expect(t.meetings.every((m) => m.won === 2 && m.lost === 2)).toBe(true);
    expect(Fake.all.every((f) => f.gone)).toBe(true);
  });

  it('have the next one waiting while there are plenty, and show only what is being played', () => {
    const { run } = start(3);
    expect(Fake.all.every((f) => f.waiting.length >= 1)).toBe(true);
    expect(Fake.all.some((f) => f.waiting.length === 2)).toBe(Fake.all.length < 12);
    expect(run.playing.size).toBeLessThanOrEqual(Fake.all.length);
  });

  it('play again what was still on when it was paused', () => {
    const { t, run } = start(1);
    Fake.all[0].end();
    run.stop();
    expect(run.going).toBe(false);
    Fake.all = [];
    run.start();
    for (let w = Fake.all.find((f) => f.waiting.length); w; w = Fake.all.find((f) => f.waiting.length)) w.end();
    expect(t.meetings.reduce((s, m) => s + playedIn(m), 0)).toBe(gamesIn(t));
  });
});
