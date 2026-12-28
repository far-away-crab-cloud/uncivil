// The engine and its screens (src/) are meant for more wars than one. Everything that belongs to the American Civil War is
// in the tree uncivil/, and this test keeps it there: code in one tree imports code of the other by @setting and @core
// alone, and the words of that war that are still in the code outside uncivil/ may only become fewer.
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { posix } from 'node:path';
import { expect, test } from 'vitest';
import { SIDES } from '@setting/sides';

/** Where it is written down how often each file outside uncivil/ still names the Civil War. `UPDATE_LEFT=1 npx vitest run tests/setting.test.ts` writes it again. */
const LEFT = 'tests/settingLeft.json';
/** The two sides and the war by name. A file that has none of these may still lean on the war in other ways: this is a floor, not a proof. */
const WAR = /\b(union|confedera\w*|rebels?|yankees?|civil war)\b/gi;

// (with the files git does not know yet: a new one counts before it is committed, not after)
const files = (where: string) => execSync(`git ls-files --cached --others --exclude-standard -- ${where}`, { encoding: 'utf8' }).split('\n').filter((f) => /\.(ts|mts|mjs)$/.test(f) && existsSync(f));
const outside = files('src tests e2e scripts');
const read = (f: string) => readFileSync(f, 'utf8');

test('code in one tree imports code of the other by @setting and @core, never by a path', () => {
  const wrong: string[] = [];
  for (const f of [...outside, ...files('uncivil')]) {
    const inside = f.startsWith('uncivil/');
    // (pictures and sounds are reached by their paths: the build looks no names up there, see vite.config.ts)
    for (const [, spec] of read(f).matchAll(/(?:from\s+|import\s*\(\s*|import\s+)['"](\.{1,2}\/[^'"\n]*)['"]/g)) {
      const to = posix.normalize(posix.join(posix.dirname(f), spec));
      if (to.startsWith('uncivil/') !== inside) wrong.push(`${f}: ${spec}`);
    }
  }
  expect(wrong).toEqual([]);
});

test('no file of src/ spells a side out: it asks src/engine/sides.ts', () => {
  // as a word in quotes, as the key of a list, or as what is read from one
  const words = SIDES.join('|');
  const spelled = new RegExp(`'(${words})'|\\b(${words}):|\\.(${words})\\b`);
  const found: string[] = [];
  for (const f of files('src')) {
    read(f).split('\n').forEach((line, i) => {
      if (!/^\s*(\/\/|\/?\*)/.test(line) && spelled.test(line.replace(/\/\/.*$/, ''))) found.push(`${f}:${i + 1}`);
    });
  }
  expect(found).toEqual([]);
});

test('every picture and sound the code names by its path is there', () => {
  // the build says nothing when one is not: the game is then without it
  const gone: string[] = [];
  for (const f of [...files('src'), ...files('uncivil/src')]) {
    for (const [, path] of read(f).matchAll(/new URL\(\s*['"]([^'"\n]+)['"],\s*import\.meta\.url\)/g)) {
      if (!existsSync(posix.join(posix.dirname(f), path))) gone.push(`${f}: ${path}`);
    }
  }
  expect(gone).toEqual([]);
});

test('the Civil War is named outside uncivil/ no more often than before, file by file', () => {
  const now: Record<string, number> = {};
  for (const f of outside) {
    const n = f === 'tests/setting.test.ts' ? 0 : (read(f).match(WAR)?.length ?? 0);
    if (n) now[f] = n;
  }
  if (process.env.UPDATE_LEFT) writeFileSync(LEFT, `${JSON.stringify(now, null, 1)}\n`);
  const before = JSON.parse(read(LEFT)) as Record<string, number>;
  // a file that names the war more often than it did, or for the first time
  const more = Object.entries(now).filter(([f, n]) => n > (before[f] ?? 0)).map(([f, n]) => `${f}: ${before[f] ?? 0} before, ${n} now`);
  expect(more, 'what belongs to the Civil War goes into uncivil/').toEqual([]);
  // and the list is kept true: when a file names it less often, that is written down, with UPDATE_LEFT=1
  const fewer = Object.entries(before).filter(([f, n]) => (now[f] ?? 0) < n).map(([f, n]) => `${f}: ${n} before, ${now[f] ?? 0} now`);
  expect(fewer, `fewer than ${LEFT} says: write it again with UPDATE_LEFT=1`).toEqual([]);
});
