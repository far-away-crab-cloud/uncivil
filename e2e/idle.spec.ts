// The main menu left alone: Beautiful Dreamer, and the crab walking over the game's name to it.

import { expect, test, type Game } from './game';

/** How tall the crab looks, or null while there is none. */
const crab = (game: Game) => game.page.evaluate(() => (window.__game!.scene.getScene('title').children.getByName('dreaming-crab') as { displayHeight: number } | null)?.displayHeight ?? null);
/** The tune that the menu last named, beside the Options button. Its name shows for a few seconds only, so it is read whether it shows or not. */
const tune = (game: Game) =>
  game.page.evaluate(() => (window.__game!.scene.getScene('title').children.list as Phaser.GameObjects.Text[]).find((o) => o.type === 'Text' && o.text.startsWith('♪'))?.text ?? '');
/** Time on the main menu passes this many times as fast. */
const speed = (game: Game, k: number) => game.page.evaluate((v) => void (window.__game!.scene.getScene('title').time.timeScale = v), k);

async function leftAlone(game: Game) {
  await game.clickAt(640, 30); // the browser lets no music play before a click
  expect(await crab(game)).toBeNull();
  await speed(game, 200);
  await expect.poll(() => crab(game), { message: 'it is there', timeout: 30_000 }).not.toBeNull();
  const at = () => game.page.evaluate(() => (window.__game!.scene.getScene('title').children.getByName('dreaming-crab') as { x: number } | null)?.x ?? 0);
  await speed(game, 3);
  const first = await at();
  // whichever way it is going just now: 200 times the speed leaves it anywhere on its walk
  await expect.poll(async () => Math.abs((await at()) - first), { message: 'it walks along the name', timeout: 30_000 }).toBeGreaterThan(100);
  await expect.poll(() => tune(game), { message: 'its music plays' }).toContain('Beautiful Dreamer');
  await speed(game, 1);
  // the first touch sends it away, with a zap that starts at 2637 Hz (sfx.ts), and the menu works as before
  await game.page.evaluate(() => {
    // oxlint-disable-next-line typescript/unbound-method -- called with its own `this` below
    const set = AudioParam.prototype.setValueAtTime;
    AudioParam.prototype.setValueAtTime = function (v, t) {
      if (v === 2637) document.body.dataset.zaps = String(Number(document.body.dataset.zaps ?? 0) + 1);
      return set.call(this, v, t);
    };
  });
  await game.clickAt(600, 40);
  await expect.poll(() => crab(game), { message: 'it is gone', timeout: 15_000 }).toBeNull();
  await expect(game.page.locator('body')).toHaveAttribute('data-zaps', '1');
  await expect.poll(() => tune(game), { message: 'the menu has its own music again' }).toMatch(/^♪ (?!.*Beautiful Dreamer)/); // any of its tunes
  await game.press('Options');
  await speed(game, 200);
  await game.frames(60); // 200 seconds and more, but the options are open
  expect(await crab(game)).toBeNull();
}

test('a main menu left alone has a visitor, until it is touched', async ({ game }) => leftAlone(game));
