// Where the code finds the two names it reaches the other tree by, for vite.config.ts and vitest.config.ts (the tsconfig files
// have the same): @core is src/, and @setting the tree of the era that is built.
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Plugin } from 'vite';

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url)).replace(/\\/g, '/');

export const alias = (setting: string): Record<string, string> => ({ '@core': at('./src'), ...(setting === 'game' ? {} : { '@setting': at(`./${setting}/src`) }) });

/** Setting `game` is all eras in one game. What it has no module of its own for comes from macedon/, and what that has none for from uncivil/. */
export const joined: Plugin = {
  name: 'joined-trees',
  enforce: 'pre',
  resolveId(id) {
    if (!id.startsWith('@setting/')) return null;
    const module = id.slice('@setting/'.length);
    return ['game', 'macedon', 'uncivil'].flatMap((tree) => ['.ts', '/index.ts'].map((end) => at(`./${tree}/src/${module}${end}`))).find((f) => existsSync(f)) ?? null;
  },
};
