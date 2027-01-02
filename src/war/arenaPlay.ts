// Plays one game of the arena from its first turn to its last. Apart from the setup (arena.ts), which knows every battle of the game for the
// names of its commanders: the worker that plays the games without pictures needs none of that.
import { performAction } from '../engine/actions';
import { nextAIAction } from '../engine/ai';
import { createGame, endTurn } from '../engine/rules';
import { NO_STRATEGY } from '../engine/strategies';
import type { GameState, Scenario, Side } from '../engine/types';

/** How a game ended: nobody won it if the turns ran out. */
export interface Ending {
  winner: Side | null;
  turns: number;
  how: string;
  /** What each side went by, and on how many turns. */
  used: Used;
}
export type Used = Partial<Record<Side, Record<string, number>>>;

/** Notes what the side to move goes by on this turn. To be asked once a turn, when its commander has made up his mind. */
export function noteUsed(used: Used, state: GameState): void {
  const now = state.designs?.[state.active]?.strategy;
  const id = now && !now.idle ? now.id : NO_STRATEGY;
  const his = (used[state.active] ??= {});
  his[id] = (his[id] ?? 0) + 1;
}

export function endingOf(state: GameState, used: Used = {}): Ending {
  const r = state.result;
  return !r || r.reason === 'turnLimit' ? { winner: null, turns: state.turn, how: 'turnLimit', used } : { winner: r.winner, turns: state.turn, how: r.reason, used };
}

export function playOut(battle: Scenario, luck: number): Ending {
  const state = createGame(battle, luck);
  const used: Used = {};
  let noted = '';
  for (let n = 0; !state.result && n < 20000; n++) {
    const act = nextAIAction(state);
    if (noted !== (noted = `${state.turn} ${state.active}`)) noteUsed(used, state);
    if (!act || !performAction(state, act).ok) endTurn(state);
  }
  return endingOf(state, used);
}
