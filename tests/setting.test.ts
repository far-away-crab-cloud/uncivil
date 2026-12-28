// The engine and its screens (src/) are meant for more wars than one. Everything that belongs to the American Civil War is
// in the tree uncivil/, and this test keeps it there: code in one tree imports code of the other by @setting and @core
// alone, and the words of that war that are still in the code outside uncivil/ may only become fewer.
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { posix } from 'node:path';
import { expect, test } from 'vitest';
import { SIDES } from '@setting/sides';
import { UNIT_STATS } from '@setting/units';

/** Where it is written down how often each file outside uncivil/ still names the Civil War. `UPDATE_LEFT=1 npx vitest run tests/setting.test.ts` writes it again. */
const LEFT = 'tests/settingLeft.json';
/** The two sides and the war by name. A file that has none of these may still lean on the war in other ways: this is a floor, not a proof. */
const WAR = /\b(union|confedera\w*|rebels?|yankees?|civil war)\b/gi;
/** And how often each file of src/ outside the rules still names a kind of unit. */
const KINDS_LEFT = 'tests/kindsLeft.json';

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

/** Holds a count for each file to what is written down in `list`: no file may have more, and the list is written again when one has fewer. */
function onlyFewer(list: string, now: Record<string, number>, what: string): void {
  if (process.env.UPDATE_LEFT) writeFileSync(list, `${JSON.stringify(now, null, 1)}\n`);
  const before = JSON.parse(read(list)) as Record<string, number>;
  // a file that has more than it had, or has some for the first time
  const more = Object.entries(now).filter(([f, n]) => n > (before[f] ?? 0)).map(([f, n]) => `${f}: ${before[f] ?? 0} before, ${n} now`);
  expect(more, what).toEqual([]);
  // and the list is kept true: when a file has fewer, that is written down, with UPDATE_LEFT=1
  const fewer = Object.entries(before).filter(([f, n]) => (now[f] ?? 0) < n).map(([f, n]) => `${f}: ${n} before, ${now[f] ?? 0} now`);
  expect(fewer, `fewer than ${list} says: write it again with UPDATE_LEFT=1`).toEqual([]);
}

test('the Civil War is named outside uncivil/ no more often than before, file by file', () => {
  const now: Record<string, number> = {};
  for (const f of outside) {
    const n = f === 'tests/setting.test.ts' ? 0 : (read(f).match(WAR)?.length ?? 0);
    if (n) now[f] = n;
  }
  onlyFewer(LEFT, now, 'what belongs to the Civil War goes into uncivil/');
});

/** How often each line of code names a kind of unit: as a word in quotes, as the key of a list, or as what is read from one. Comments do not count. */
function kindsNamed(f: string): string[] {
  const words = Object.keys(UNIT_STATS).join('|');
  const named = new RegExp(`['"](${words})['"]|(^|[{,])\\s*(${words}):|\\.(${words})\\b(?!\\()`, 'g');
  return read(f).split('\n').flatMap((line, i) => (/^\s*(\/\/|\/?\*)/.test(line) ? [] : (line.replace(/\/\/.*$/, '').match(named) ?? []).map(() => `${f}:${i + 1}`)));
}

test('the rules name no kind of unit: they ask src/engine/kinds.ts what a kind can do', () => {
  expect(files('src/engine').flatMap(kindsNamed)).toEqual([]);
});

test('the screens name a kind of unit no more often than before, file by file', () => {
  // their pictures and sounds of each kind are this war's, and are still to move
  const now: Record<string, number> = {};
  for (const f of files('src')) {
    const n = kindsNamed(f).length;
    if (n) now[f] = n;
  }
  onlyFewer(KINDS_LEFT, now, 'a kind of unit is asked what it can do (src/engine/kinds.ts), or its picture goes into uncivil/');
});
