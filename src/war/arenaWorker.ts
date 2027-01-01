// Plays games of the arena away from the game's own thread, one for each message: the battle, its luck and which game of the run it is.
import type { Scenario } from '../engine/types';
import { type Ending, playOut } from './arenaPlay';

export interface Play {
  battle: Scenario;
  luck: number;
  game: number;
}
export interface Played {
  game: number;
  ending: Ending;
}
const port = self as unknown as { onmessage: ((e: MessageEvent<Play>) => void) | null; postMessage(r: Played): void };
port.onmessage = (e) => {
  // only the page that made this worker can write to it, and what it writes has no origin
  if (e.origin !== '') return;
  const { battle, luck, game } = e.data;
  port.postMessage({ game, ending: playOut(battle, luck) });
};
