// How a battle was decided, in a few words and then in full. No Phaser here, so that the tests can read it.

import type { GameResult, Scenario, Side } from '../engine/types';
import { PAPERS } from '@setting/scenario/papers';
import { sideIn } from '../engine/sides';

/** What decided it: "objective captured", "army broken". */
export function decidedBy({ reason, detail }: Pick<GameResult, 'reason' | 'detail'>): string {
  if (reason === 'rout') return 'army broken';
  if (reason === 'annihilation') return 'army destroyed';
  if (reason === 'turnLimit') return 'time ran out';
  // an objective can also be to get away, to save the wagons or to sink a ship: the detail says which
  return / (has|have) fallen\.$/.test(detail) ? 'objective captured' : 'objective achieved';
}

/** "Union victory on turn 9: objective captured. Burnside's Bridge has fallen." */
export const howItEnded = (res: GameResult, turn: number, side: string): string => `${side} victory on turn ${turn}: ${decidedBy(res)}. ${res.detail}`;

/**
 * What the campaign says of the battle before: whether it was won, and, if the real one ended otherwise, who won that and what
 * happened. `side` is the player's, null when the computer leads both.
 */
export function lookBack(battle: Pick<Scenario, 'id' | 'title' | 'sides'>, side: Side | null, winner: Side): string {
  const says = !side
    ? `The ${sideIn(battle, winner).name} army won at ${battle.title}.`
    : winner === side ? `${battle.title} was a victory.` : `${battle.title} was a defeat, but the war is not over.`;
  const papers = PAPERS[battle.id];
  if (!papers || papers.realWinner === winner) return says;
  const real = papers.realWinner === 'neither' ? 'where neither side clearly won' : `where ${sideIn(battle, papers.realWinner).they} won`;
  return `${says} It went differently in the real war, ${real}. What really happened: ${papers.history.deck}`;
}
