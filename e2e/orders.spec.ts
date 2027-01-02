// Show commander orders: the page of the side panel about the whole army, and what is drawn on the map, with a box for each part of it under the option and on the page.
import { expect, test, type Game } from './game';

/** The names of the boxes under the option (ORDER_PARTS in src/ui/orderWords.ts). */
const BOXES = ['Objective lines', 'Waiting lines', 'Next moves', 'Attack arrows', 'Order on each unit'];

/** A heading on the page. */
const ENEMY = 'What he thinks the enemy is doing';

/** What is drawn of the orders: whether the page beside the map is open, how many words are on the map, and how much is drawn there in lines (never quite nothing: an empty drawing begins with its colors). */
const drawn = (game: Game) =>
  game.battle((b) => {
    const { orderMarks, ordersPage } = b as unknown as { orderMarks: { list: { type: string; commandBuffer?: unknown[] }[] }; ordersPage: { box: { visible: boolean } } };
    const list = orderMarks.list;
    return { page: ordersPage.box.visible, words: list.filter((o) => o.type === 'Text').length, lines: list.find((o) => o.type === 'Graphics')?.commandBuffer?.length ?? 0 };
  });

test('Show commander orders opens the page about the army, and each box under it adds its part', async ({ game }) => {
  await game.option('Skip dialog');
  await game.fight('glorieta-1862');
  await game.press('To battle');
  await game.listen();
  // the computer's commander gives his orders on its turn
  await game.press('End Turn');
  await game.press(/^End turn/); // units can still act
  await game.listen();
  await game.press('Options');
  const { y } = await game.whereIs('Advanced rules');
  const { x } = await game.whereIs('Difficulty');
  await game.clickAt(x + 230, y);
  // the tick boxes are in a column at the right of the list, whose title is in its middle
  const column = (await game.whereIs('Testing')).x + 206;
  const tick = async (name: string) => game.clickAt(column, (await game.whereIs(name)).y);
  for (const name of BOXES) expect(await game.shows(name)).toBe(false);
  await tick('Show commander orders');
  await game.sees(BOXES[0]);
  await game.sees(ENEMY);
  // only the page at first, and more with every box that is ticked
  const bare = await drawn(game);
  expect(bare.page).toBe(true);
  expect(bare.words).toBe(0);
  await tick('Order on each unit');
  expect((await drawn(game)).words).toBeGreaterThan(0);
  for (const name of BOXES.slice(0, 4)) await tick(name);
  expect((await drawn(game)).lines).toBeGreaterThan(bare.lines);
  await tick('Show commander orders');
  await expect.poll(() => game.shows(BOXES[0])).toBe(false);
  expect(await drawn(game)).toEqual({ page: false, words: 0, lines: 0 });
});

test('The tabs on the side panel turn it to the orders and back, and a box on the page changes the map', async ({ game }) => {
  await game.option('Skip dialog');
  await game.fight('glorieta-1862', undefined, ['evalbar']);
  await game.press('To battle');
  expect(await game.shows('Orders')).toBe(false); // no tabs while the orders are not shown
  await game.listen();
  await game.press('End Turn');
  await game.press(/^End turn/);
  await game.listen();
  await game.press('Options');
  const { y } = await game.whereIs('Advanced rules');
  const { x } = await game.whereIs('Difficulty');
  await game.clickAt(x + 230, y);
  await game.clickAt((await game.whereIs('Testing')).x + 206, (await game.whereIs('Show commander orders')).y);
  await game.clickAt((await game.whereIs('Main menu')).x + 160, (await game.whereIs('Main menu')).y); // Options again puts the box away
  await expect.poll(() => game.shows('Advanced rules')).toBe(false);
  await game.sees(ENEMY);
  await game.press('All');
  await expect.poll(async () => (await drawn(game)).words).toBeGreaterThan(0);
  await game.press('None');
  await expect.poll(async () => (await drawn(game)).words).toBe(0);
  // the eval bar has a box there too
  const bar = () => game.battle((b) => (b.children.list as Phaser.GameObjects.Zone[]).some((o) => o.type === 'Zone' && o.width < 30 && o.height > 300 && o.visible));
  expect(await bar()).toBe(true);
  const box = await game.whereIs('Eval bar');
  await game.clickAt(box.x, box.y);
  await expect.poll(bar).toBe(false);
  await game.clickAt(box.x, box.y);
  await expect.poll(bar).toBe(true);
  await game.press('Battle');
  await expect.poll(async () => (await drawn(game)).page).toBe(false);
  await game.press('Orders');
  await expect.poll(async () => (await drawn(game)).page).toBe(true);
});

test.describe('on a phone', () => {
  test.use({ phone: true, viewport: { width: 844, height: 390 } });
  test('the option is not there', async ({ game }) => {
    await game.press('Options');
    await game.press('Rules');
    await game.sees('Testing');
    expect(await game.shows('Show commander orders')).toBe(false);
  });
});
