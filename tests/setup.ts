// In the game of all eras (SETTING=game) each test begins in the era that it is about, as its own game would.
import { expect } from 'vitest';
import { PAIRS } from '@setting/sides';
import { enterEra } from '../src/engine/sides';

const path = expect.getState().testPath ?? '';
if (PAIRS.length > 1) enterEra(PAIRS[/[\\/]macedon[\\/]/.test(path) ? 0 : /[\\/]crusades[\\/]/.test(path) ? 1 : /[\\/]sengoku[\\/]/.test(path) ? 2 : /[\\/]napoleon[\\/]/.test(path) ? 3 : PAIRS.length - 1][0]);

// The browser's storage, kept in memory. Each test file starts with it empty.
const kept = new Map<string, string>();
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: (k: string) => kept.get(k) ?? null,
    setItem: (k: string, v: string) => void kept.set(k, v),
    removeItem: (k: string) => void kept.delete(k),
    clear: () => kept.clear(),
    key: (i: number) => [...kept.keys()][i] ?? null,
    get length() {
      return kept.size;
    },
  },
});
