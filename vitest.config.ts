import { configDefaults, defineConfig } from 'vitest/config';
import { alias, joined } from './trees';

const SETTING = process.env.SETTING || 'uncivil';

/**
 * Left out for the game of all eras: tests of what one game has altogether (every battle, person, place, picture or tune of it, its
 * name, its part of RULES.md, its site) and of where that game keeps its options in the browser. They run for that game itself, and
 * game/tests has what the joined game needs of its own.
 */
const OF_ONE_GAME = {
  'macedon/tests': ['armySets', 'battles', 'eras', 'fall', 'files', 'gaugamela', 'hero', 'hits', 'ilipa', 'ownThings', 'roster', 'rulebook', 'site', 'tunes'],
  tests: [
    'armySets', 'blocked', 'chins', 'ending', 'flags', 'formationNames', 'men', 'named', 'orderOfBattle', 'papers', 'placeNames', 'places', 'progress', 'readme',
    'realBattle', 'roster', 'rulebook', 'search', 'setting', 'site', 'startOver', 'store', 'terrainStyles', 'unbroken', 'under', 'weather',
  ],
};
const ofOneGame = Object.entries(OF_ONE_GAME).flatMap(([folder, files]) => files.map((f) => `${folder}/${f}.test.ts`));

// The tests run without a browser: the rules, the campaigns and the saves don't draw anything.
export default defineConfig({
  define: { __ROOM__: JSON.stringify(SETTING === 'uncivil' ? '' : SETTING), __WAR__: JSON.stringify(SETTING), __VERSION__: '"test"', __BUILD__: '"test"' },
  resolve: { alias: alias(SETTING) },
  plugins: SETTING === 'game' ? [joined] : [],
  // the joined game finds a module in the first tree that has it, which a kept copy would not notice when a file is added
  test: { fsModuleCache: SETTING !== 'game', include: SETTING === 'game' ? ['tests/**/*.test.ts', '{uncivil,macedon,game}/tests/**/*.test.ts'] : SETTING === 'uncivil' ? ['tests/**/*.test.ts', 'uncivil/tests/**/*.test.ts'] : [`${SETTING}/tests/**/*.test.ts`], exclude: [...configDefaults.exclude, ...(SETTING === 'game' ? ofOneGame : [])], setupFiles: ['tests/setup.ts'], testTimeout: 60_000 },
});
