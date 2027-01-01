// Plays one game of the arena from its first turn to its last. Apart from the setup (arena.ts), which knows every battle of the game for the
// names of its commanders: the worker that plays the games without pictures needs none of that.
import { performAction } from '../engine/actions';
import { nextAIAction } from '../engine/ai';
import { createGame, endTurn } from '../engine/rules';
import type { GameState, Scenario, Side } from '../engine/types';

/** How a game ended: nobody won it if the turns ran out. */
export interface Ending {
  winner: Side | null;
  turns: number;
  how: string;
}

export function endingOf(state: GameState): Ending {
  const r = state.result;
  return !r || r.reason === 'turnLimit' ? { winner: null, turns: state.turn, how: 'turnLimit' } : { winner: r.winner, turns: state.turn, how: r.reason };
}

export function playOut(battle: Scenario, luck: number): Ending {
  const state = createGame(battle, luck);
  for (let n = 0; !state.result && n < 20000; n++) {
    const act = nextAIAction(state);
    if (!act || !performAction(state, act).ok) endTurn(state);
  }
  return endingOf(state);
}
