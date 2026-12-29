// How the generals of this war lead an army, for the computer: only what differs from the usual (USUAL in
// src/engine/commander.ts). A battle names the general of each side in `chief`.

import type { Manner } from '@core/engine/commander';

export const MANNERS: Record<string, Partial<Manner>> = {
  // He thought that the enemy was twice as many as he was, sent his corps in at Antietam one after the other, and never sent the last of them.
  mcclellan: { odds: 2, patience: 3, reserve: 0.25 },
  // He attacked at Atlanta as soon as he had the army, and at Franklin over two miles of open field without waiting for his guns.
  hood: { odds: 1, patience: 1 },
};
