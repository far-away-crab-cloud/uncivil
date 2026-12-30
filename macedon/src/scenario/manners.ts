// How the generals of this war lead an army, for the computer: only what differs from the usual (USUAL in
// src/engine/commander.ts). A battle names the general of each side in `chief`.

import type { Manner } from '@core/engine/commander';

export const MANNERS: Record<string, Partial<Manner>> = {
  // At Issus he left the wide plain at Sochi, against the advice of Amyntas (Arrian 2.6), sure that Alexander would not dare to come. At Gaugamela
  // his left wing rode out after Alexander's horsemen and left the gap through which he was beaten (Arrian 3.14).
  darius: { confidence: 1 },
};
