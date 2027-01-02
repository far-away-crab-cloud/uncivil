// Plays the games of a tournament out of sight: a few workers, each with one game at a time. The results of a pair are counted in the order of its
// games, so that one that was paused goes on with the right game.

import type { Ending } from './arenaPlay';
import type { Play, Played } from './arenaWorker';
import { crewSize } from './crew';
import { count, gameOf, nextOf, playedIn, type Tourney, winnerOf } from './tourney';

export class TourneyRun {
  private crew: Worker[] = [];
  /** What each of them plays. */
  private at = new Map<Worker, { meeting: number; game: number }>();
  /** How many games of each pair were given out. */
  private given = new Map<number, number>();
  /** Results that wait for an earlier game of the same pair. */
  private early = new Map<string, Ending>();

  /** `changed` after every game and at the end; `failed` when a game stopped with an error, or none can be played here. */
  constructor(readonly tourney: Tourney, private changed: () => void, private failed: (why: string) => void) {}

  get going(): boolean {
    return this.crew.length > 0;
  }

  /** The pairs that are being played now. */
  get playing(): Set<number> {
    return new Set([...this.at.values()].map((a) => a.meeting));
  }

  start(): void {
    if (this.going) return;
    this.crew = Array.from({ length: crewSize() }, () => new Worker(new URL('./arenaWorker.ts', import.meta.url), { type: 'module' }));
    for (const w of this.crew) {
      w.onmessage = ({ data }: MessageEvent<Played>) => this.ended(w, data.ending);
      w.onerror = (e) => {
        this.stop();
        this.failed(e.message);
      };
    }
    this.hand();
  }

  /** The games that are being played are lost, and played again when it goes on. */
  stop(): void {
    for (const w of this.crew) w.terminate();
    this.crew = [];
    this.at.clear();
    this.given.clear();
    this.early.clear();
  }

  private hand(): void {
    for (const w of this.crew) {
      if (this.at.has(w)) continue;
      const next = nextOf(this.tourney, this.given);
      // (in a Swiss whoever is done waits for the others: the next round is not paired up yet)
      if (!next) return;
      this.given.set(next.meeting, next.game + 1);
      this.at.set(w, next);
      w.postMessage({ ...gameOf(this.tourney, this.tourney.meetings[next.meeting], next.game), game: next.game } satisfies Play);
    }
  }

  private ended(w: Worker, ending: Ending): void {
    const { meeting, game } = this.at.get(w)!;
    this.at.delete(w);
    this.early.set(`${meeting} ${game}`, ending);
    const m = this.tourney.meetings[meeting];
    for (let key = ''; this.early.has((key = `${meeting} ${playedIn(m)}`)); ) {
      const won = this.early.get(key)!;
      this.early.delete(key);
      count(this.tourney, meeting, winnerOf(won), won.used);
    }
    if (this.tourney.going) this.hand();
    else this.stop();
    this.changed();
  }
}
