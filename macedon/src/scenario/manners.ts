// How the generals of this war lead an army, for the computer: only what differs from the usual (USUAL in
// src/engine/commander.ts). A battle names the general of each side in `chief`.

import type { Manner } from '@core/engine/commander';

export const MANNERS: Record<string, Partial<Manner>> = {};
