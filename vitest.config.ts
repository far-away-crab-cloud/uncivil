import { configDefaults, defineConfig } from 'vitest/config';
import { alias, joined } from './trees';

/**
 * Tests of what one war has altogether (every battle, person, place, picture or tune of it, its part of RULES.md, its sentences on the
 * site) and of what the engine does with that war alone. They run with the war's own tree and nothing else, and all the others with
 * the game as it is published, all eras in one. game/tests has what the joined game needs of its own.
 */
const OF_ONE_GAME = {
  'macedon/tests': ['armySets', 'battles', 'eras', 'fall', 'files', 'gaugamela', 'hero', 'hits', 'ilipa', 'ownThings', 'roster', 'rulebook', 'site', 'tunes'],
  tests: [
    'armySets', 'blocked', 'chins', 'ending', 'flags', 'formationNames', 'men', 'named', 'orderOfBattle', 'papers', 'placeNames', 'places', 'progress', 'readme',
    'realBattle', 'roster', 'rulebook', 'search', 'setting', 'site', 'startOver', 'store', 'terrainStyles', 'unbroken', 'under', 'weather',
  ],
};
const filesOf = (folder: keyof typeof OF_ONE_GAME) => OF_ONE_GAME[folder].map((f) => `${folder}/${f}.test.ts`);

/** Where the battles that the computer fights against itself run on machines of their own (.github/workflows/tests.yml), the others leave them out. */
const LEFT_OUT = process.env.WITHOUT === 'battles' ? ['tests/battles-*.test.ts'] : [];

/** One of them by itself: `npx vitest run --project macedon`. */
const project = (setting: 'game' | 'uncivil' | 'macedon', include: string[], exclude: string[] = []) => ({
  define: { __ROOM__: JSON.stringify(setting === 'macedon' ? setting : ''), __WAR__: JSON.stringify(setting), __VERSION__: '"test"', __BUILD__: '"test"' },
  resolve: { alias: alias(setting) },
  plugins: setting === 'game' ? [joined] : [],
  // the joined game finds a module in the first tree that has it, which a kept copy would not notice when a file is added
  test: { name: setting, env: { SETTING: setting }, fsModuleCache: setting !== 'game', include, exclude: [...configDefaults.exclude, ...LEFT_OUT, ...exclude], setupFiles: ['tests/setup.ts'], testTimeout: 60_000 },
});

// The tests run without a browser: the rules, the campaigns and the saves don't draw anything.
export default defineConfig({
  test: {
    projects: [
      project('game', ['tests/**/*.test.ts', '{uncivil,macedon,crusades,sengoku,napoleon,game}/tests/**/*.test.ts'], [...filesOf('tests'), ...filesOf('macedon/tests')]),
      project('uncivil', filesOf('tests')),
      project('macedon', filesOf('macedon/tests')),
    ],
  },
});
