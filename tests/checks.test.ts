// The checks on GitHub: every file of battles is on one of the machines they are shared out over (.github/workflows/tests.yml), and on one only.
import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('shares out every file of battles, each once', () => {
  const named = readFileSync('.github/workflows/tests.yml', 'utf8').match(/battles-[ab]\d+(?=\.)/g)!;
  expect(named.sort()).toEqual(readdirSync('tests').flatMap((f) => /^(battles-.+)\.test\.ts$/.exec(f)?.[1] ?? []).sort());
});
