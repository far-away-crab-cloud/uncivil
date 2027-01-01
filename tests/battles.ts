// Every battle that can be picked in the game, fought by the computer from both sides, with the usual rules and with every rule there is.
// They are shared out over files, for only files are run side by side: battles-a1 to -a10 and battles-b1 to -b10, the a's on one machine and the b's on
// another (.github/workflows/tests.yml). They are many and small, so that no core of a machine waits long for the last of them.

import { describe, it } from 'vitest';
import { offeredBattles } from '../src/war/campaigns';
import { KINDS, tryBattle } from './playOut';

const PARTS = 20;
/** Those on the list of battles (openPlans.ts). One whose campaigns are put away is not fought, and is again as soon as they are offered again. */
const open = offeredBattles();

export function battlesPart(part: number) {
  for (const sc of open.filter((_, i) => i % PARTS === part - 1))
    describe(sc.id, () => {
      for (const kind of KINDS) it(`is fought to its end: ${kind}`, () => tryBattle(sc, kind, 1861));
    });
}
