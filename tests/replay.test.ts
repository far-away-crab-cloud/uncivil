import { describe, expect, it } from 'vitest';
import { performAction } from '../src/engine/actions';
import { nextAIAction } from '../src/engine/ai';
import { crabTurn, liveCrabs, spawnCrab } from '../src/engine/crab';
import { createGame, endTurn } from '../src/engine/rules';
import { otherSide, SIDES } from '../src/engine/sides';
import type { GameState } from '../src/engine/types';
import { endOf, firstMoves, playFrom, Player, Recorder, turnAt, turnOver, turnsOf, type Replay } from '../src/replay';
import { withClimate } from '@setting/scenario/climate';
import { findBattle } from '@setting/scenario/index';

/** Glorieta fought by the computer to the end, with a crab that comes up in turn 3 if asked for. */
function fought(crab = false): Replay {
  const state = createGame(withClimate(findBattle('glorieta-1862')!), 5);
  const rec = new Recorder(state, { battle: 'glorieta-1862', mode: 'watch', annihilation: false, advanced: [], build: 'test' });
  while (!state.result && state.units.length) {
    if (crab && state.turn === 3 && !state.crabbed) {
      spawnCrab(state);
      rec.note(state, 'c');
    }
    const action = nextAIAction(state);
    if (action) {
      const was = structuredClone(action);
      performAction(state, action);
      rec.note(state, 'a', was);
      continue;
    }
    for (const c of liveCrabs(state)) {
      crabTurn(state, c);
      rec.note(state, 't');
    }
    endTurn(state);
    rec.note(state, 'e');
  }
  return rec.finish(state.result, 1);
}

const plain = (s: GameState | null) => JSON.stringify({ ...s, scenario: undefined });

describe.each([['a battle', false], ['a battle with a crab', true]])('skipping in a replay of %s', (_, crab) => {
  const replay = fought(crab);
  const turns = turnsOf(replay);

  it('gets to every turn as it began', () => {
    // a turn in which nobody did anything, because the battle was over as it began, is not one to go to
    const none = replay.steps.at(-1)![0] === 'e' && replay.steps.filter(([kind]) => kind === 'e').length % 2 === 0;
    expect(turns.length).toBe(replay.turn - (none ? 1 : 0));
    turns.forEach((step, i) => {
      const player = new Player(replay);
      const state = player.begin()!;
      player.skipTo(state, step);
      expect([player.at, state.turn, state.active]).toEqual([step, i + 1, state.scenario.firstSide]);
    });
  });

  it('ends as the battle did, wherever it goes on from', () => {
    const end = plain(endOf(replay));
    for (const part of [0.1, 0.35, 0.5, 0.8]) {
      const player = new Player(replay);
      const state = player.begin()!;
      player.skipTo(state, Math.round(replay.steps.length * part));
      expect(state.result).toBeNull();
      player.skipTo(state, replay.steps.length);
      expect(plain(state)).toBe(end);
    }
  });

  it('never stops in the middle of the turn of the crabs', () => {
    for (let step = 0; step <= replay.steps.length; step++) {
      const player = new Player(replay);
      player.skipTo(player.begin()!, step);
      if (player.next === 't') expect(replay.steps[player.at - 1][0]).not.toBe('t');
    }
  });
});

it('the buttons of the bar go to the start of this turn, the one before and the next', () => {
  const turns = [0, 20, 40];
  expect([0, 19, 20, 59].map((at) => turnAt(turns, at))).toEqual([1, 1, 2, 3]);
  expect([30, 21, 5, 1].map((at) => turnOver(turns, 60, at, -1))).toEqual([20, 0, 0, 0]);
  expect([0, 20, 45].map((at) => turnOver(turns, 60, at, 1))).toEqual([20, 40, 60]);
  // and who is at it: each side ends its turn with a step of its own
  const halves = { steps: ['a', 'e', 'a', 'e', 'a'].map((kind) => [kind, [], []]) } as unknown as Replay;
  expect([0, 1, 2, 3, 4].map((at) => firstMoves(halves, at))).toEqual([true, true, false, false, true]);
});

describe('playing on from a step of a replay', () => {
  const replay = fought();
  const at = Math.floor(replay.steps.length / 2);
  const [side] = SIDES;

  it('has the battle as it stood there, and leaves the replay as it is', () => {
    const was = JSON.stringify(replay);
    const { state, replay: cut } = playFrom(replay, at, side)!;
    const p = new Player(replay);
    const there = p.begin()!;
    p.skipTo(there, at);
    const looks = (s: GameState) => [s.turn, s.active, s.rngState, s.objectives, s.units.map((v) => [v.id, v.x, v.y, v.hp, v.acted])];
    expect(looks(state)).toEqual(looks(there));
    expect(state.computer).toBe(otherSide(side));
    expect(cut).toMatchObject({ mode: side, result: null, turn: there.turn });
    expect(cut.steps).toHaveLength(at);
    expect(JSON.stringify(replay)).toBe(was);
  });

  it('is written down as one battle from its first turn, which can be watched again', () => {
    const { state, replay: cut } = playFrom(replay, at, side)!;
    const rec = new Recorder(state, cut, cut);
    for (let i = 0; i < 6 && !state.result; i++) {
      const action = nextAIAction(state);
      const was = action && structuredClone(action);
      if (action) performAction(state, action);
      else endTurn(state);
      rec.note(state, action ? 'a' : 'e', was ?? undefined);
    }
    const p = new Player(rec.finish(state.result, 2));
    const again = p.begin()!;
    p.skipTo(again, Infinity);
    expect(p.drifted).toBe(0);
    expect(again.units.map((v) => [v.id, v.x, v.y, v.hp])).toEqual(state.units.map((v) => [v.id, v.x, v.y, v.hp]));
  });

  it('goes back to before the blow that ended it, from its last step', () => {
    const { state, replay: cut } = playFrom(replay, replay.steps.length, side)!;
    expect(cut.steps).toHaveLength(replay.steps.length - 1);
    expect(state.result).toBeNull();
  });
});
