// The battles of the Crusades, in the order they were fought.
import type { Scenario, Side } from '@core/engine/types';
import { dressed } from '@core/war/peoples';
import { ARSUF } from './arsuf';

export const BATTLES: Scenario[] = [ARSUF].map(dressed);

export const findBattle = (id: string): Scenario | undefined => BATTLES.find((b) => b.id === id);

/** The campaign's story before each battle, told from one side. */
export const CAMPAIGN_STORY: Record<string, Record<Side, string>> = {
  [ARSUF.id]: {
    crusader:
      "Four years ago Saladin destroyed the army of the Kingdom of Jerusalem at Hattin, and took the city. Three kings set out from Europe to get it back. The Emperor Frederick drowned on the way. King Philip of France went home when Acre had fallen, with a cough. That leaves King Richard. He has marched out of Acre with everybody who could be got out of its taverns, and is going down the coast to Jaffa, because without a harbor nobody can get to Jerusalem or live there. He keeps the sea on one side, his ships on the sea, and his temper, so far.",
    ayyubid:
      "Saladin has Jerusalem, and has had it for four years. But his emirs have been in the field for two years without going home, he could not save Acre, and after it fell King Richard had more than 2,600 of its garrison, who had surrendered, killed in front of his eyes. Now King Richard is marching down the coast. If he gets to Jaffa he has a harbor a few days from Jerusalem. Every day the horsemen have shot at his column, and every day it has closed up and gone on. It has to be stopped before it is behind walls again.",
  },
};
