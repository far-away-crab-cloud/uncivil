// The map of a battle, brought closer with the mouse wheel.

import { expect, type Game, test } from './game';

type Zoom = { zoom: { on: boolean; onScreen(x: number, y: number): { x: number; y: number; w: number; h: number } }; selected: { id: string } | null };

const start = (game: Game) => game.page.evaluate(() => void window.__game!.scene.getScene('title').scene.start('battle', { battle: 'second-bull-run-1862', mode: 'union' }));

test('the wheel brings the map closer, a click still finds its unit, and a drag moves the map', async ({ game }) => {
  await game.option('Skip dialog');
  await start(game);
  await game.press('To battle');
  await game.ready();
  const unit = () => game.battle((b) => {
    const s = b as unknown as Zoom;
    const u = b.state.units.find((x) => x.id === 'u_koltes')!;
    const at = s.zoom.onScreen(u.x, u.y);
    return { x: at.x + at.w / 2, y: at.y + at.h / 2, w: at.w };
  });
  const before = await unit();
  await game.pointAt(before.x, before.y);
  for (let i = 0; i < 6; i++) {
    await game.page.mouse.wheel(0, -100);
    await game.frames(2);
  }
  await game.sees('Whole map');
  expect((await unit()).w).toBe(before.w * 2);
  let at = await unit();
  await game.clickAt(at.x, at.y);
  await expect.poll(() => game.battle((b) => (b as unknown as Zoom).selected?.id)).toBe('u_koltes');

  await game.page.mouse.down();
  await game.pointAt(at.x - 90, at.y - 60);
  await game.page.mouse.up();
  await expect.poll(async () => Math.round((await unit()).x - at.x)).toBe(-90);
  expect(await game.battle((b) => (b as unknown as Zoom).selected?.id)).toBe('u_koltes'); // a drag is no order

  await game.press('Whole map');
  // it goes back a little with every picture the game draws, and a test in a hurry draws few: ask for them
  await expect.poll(async () => {
    await game.frames(2);
    return game.battle((b) => (b as unknown as Zoom).zoom.on);
  }, { timeout: 15_000 }).toBe(false);
  at = await unit();
  expect(at).toEqual(before);
});

test('the side panel can be hidden for a larger map, and comes back when the game asks something', async ({ game }) => {
  await game.option('Skip dialog');
  await start(game);
  await game.press('To battle');
  await game.ready();
  const id = await game.farthest();
  const unit = async () => {
    const all = await game.battle((b) => b.state.units.map((u) => ({ id: u.id, ...(b as unknown as Zoom).zoom.onScreen(u.x, u.y) })));
    const { x, y, w, h } = all.find((u) => u.id === id)!;
    return { x: x + w / 2, y: y + h / 2, w };
  };
  const settled = async (closer: boolean) => expect.poll(async () => {
    await game.frames(2);
    return game.battle((b) => (b as unknown as Zoom).zoom.on);
  }, { timeout: 15_000 }).toBe(closer);
  const before = await unit();
  await game.press('>');
  await settled(true);
  await game.sees('<');
  expect((await unit()).w).toBeGreaterThan(before.w * 1.2);
  // a click finds the unit where it is now, once the map has come to rest and has it in view
  const { x, y } = (await game.unit(id))!;
  await game.page.evaluate((t) => (window.__game!.scene.getScene('battle') as unknown as { zoom: { reveal(t: { x: number; y: number }[]): void } }).zoom.reveal([t]), { x, y });
  await game.frames(40);
  const at = await unit();
  await game.clickAt(at.x, at.y);
  await expect.poll(() => game.battle((b) => (b as unknown as Zoom).selected?.id)).toBe(id);
  await game.page.keyboard.press('Escape');
  // the question is asked in the panel
  await game.page.keyboard.press('e');
  await game.sees(/^End turn anyway/);
  await game.sees('>');
  await game.page.keyboard.press('Escape');
  await game.sees('<');
  await game.press('<');
  await settled(false);
  expect(await unit()).toEqual(before);
});
