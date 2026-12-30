// Records the game's own tunes for the page of the music on the site (scripts/site.ts), one file each.
//
//   npx tsx --tsconfig tsconfig.game.json scripts/site-music.ts   -> into site/music/ of the tree of each tune's war
//   ... site-music.ts dixie taps                                  -> only these, by id
//
// Without names it makes those that are new or have changed (made.json keeps what each was made from; the test compares it).
// The game's own players play them, in a browser that nobody sees and faster than they are heard. It has to be Edge or
// Chrome as installed: the Chromium that comes with Playwright cannot write AAC, the one format that every browser plays.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { PLAYED_TUNES } from '../src/audio/allTunes';
import { madeFrom, tuneSource } from './site';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const BITRATE = 96000;
const folderOf = (t: (typeof PLAYED_TUNES)[number]) => join(root, dirname(tuneSource(t)));
const lists = [...new Set(PLAYED_TUNES.map(folderOf))].map((folder) => ({ folder, file: join(folder, 'made.json') }));
const made: Record<string, string> = Object.assign({}, ...lists.map(({ folder, file }) => {
  mkdirSync(folder, { recursive: true });
  return existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as Record<string, string>) : {};
}));
const only = process.argv.slice(2);
const wanted = PLAYED_TUNES.filter((t) => (only.length ? only.includes(t.id) : made[t.id] !== madeFrom(t) || !existsSync(join(root, tuneSource(t)))));

const server = await createServer({ root, server: { port: 4195, hmr: false, open: false } });
await server.listen();
const browser = await chromium.launch({ channel: process.platform === 'win32' ? 'msedge' : 'chrome' });
try {
  const keep = () => {
    for (const { folder, file } of lists) writeFileSync(file, `${JSON.stringify(Object.fromEntries(PLAYED_TUNES.filter((t) => folderOf(t) === folder && made[t.id]).map((t) => [t.id, made[t.id]])), null, 2)}\n`);
  };
  const record = async () => {
    const page = await browser.newPage();
    await page.goto(`${server.resolvedUrls!.local[0]}favicon-48.png`);
    for (let t = wanted.shift(); t; t = wanted.shift()) {
      const file = await page.evaluate<string>(`(async () => {
        const bytes = await (await import('/src/audio/tuneFile.ts')).tuneFile(${JSON.stringify(t.id)}, ${BITRATE});
        let s = '';
        for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192));
        return btoa(s);
      })()`);
      writeFileSync(join(root, tuneSource(t)), Buffer.from(file, 'base64'));
      made[t.id] = madeFrom(t);
      keep();
      console.log(tuneSource(t), Math.round((file.length * 0.75) / 1024), 'KB');
    }
  };
  // a march takes the better part of a minute, so three are played at the same time
  await Promise.all([record(), record(), record()]);
  keep();
} finally {
  await browser.close();
  await server.close();
}
