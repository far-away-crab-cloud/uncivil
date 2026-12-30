// Takes the picture of each battle's map that its page on the site shows (scripts/site.ts): the game as it stands on turn 1.
//
//   npm run build && npx tsx --tsconfig tsconfig.game.json scripts/site-shots.ts   -> all the battles on offer, into site/shots/<name>.jpg of the war's tree
//   ... site-shots.ts gettysburg cannae                                            -> only these, by the names of their pages
//
// It plays the built game in a browser that nobody sees, as the browser tests do (e2e/game.ts). Run it again when a map or
// the look of the battle screen has changed enough to matter; the pictures are kept in the repository.

import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { preview } from 'vite';
import { Game } from '../e2e/game';
import { openBattles, shotOf } from './site';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const only = process.argv.slice(2);
const server = await preview({ root, preview: { port: 4191 } });
const baseURL = server.resolvedUrls!.local[0];
const browser = await chromium.launch();
try {
  for (const b of openBattles()) {
    const file = shotOf(b);
    if (only.length && !only.some((name) => file.endsWith(`/${name}.jpg`))) continue;
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, baseURL });
    await page.route((url) => url.hostname !== 'localhost', (route) => route.abort());
    // tsx names the functions it compiles with a helper of its own, which the page does not have
    await page.addInitScript('window.__name = (f) => f');
    await page.addInitScript(() => {
      localStorage.setItem('uncivil.profiles', JSON.stringify({ last: 't', list: [{ id: 't', name: 'Player' }] }));
      localStorage.setItem('uncivil.options@t', JSON.stringify({ nextUnit: false, skipDialog: true }));
    });
    const game = new Game(page);
    await game.open();
    await game.fight(b.id, b.onlySide ?? b.firstSide);
    await game.press('To battle');
    await game.ready();
    await game.frames(4);
    mkdirSync(dirname(join(root, file)), { recursive: true });
    await page.locator('#game canvas').screenshot({ path: join(root, file), type: 'jpeg', quality: 80 });
    console.log(file);
    await page.close();
  }
} finally {
  await browser.close();
  await new Promise<void>((done) => server.httpServer.close(() => done()));
}
