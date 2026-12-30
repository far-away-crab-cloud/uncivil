// Show commander orders: at first the line at the top of the map alone, and a box under the option for each of the rest.
import { expect, test, type Game } from './game';

/** The names of the boxes under the option (ORDER_PARTS in src/ui/orderWords.ts). */
const BOXES = ['Objective lines', 'Waiting lines', 'Next moves', 'Attack arrows', 'Order on each unit'];

/** What is drawn of the orders: how many words are on the map besides the line at the top, and how much is drawn there in lines (never quite nothing: an empty drawing begins with its colors). */
const drawn = (game: Game) =>
  game.battle((b) => {
    const list = (b as unknown as { orderMarks: { list: { type: string; commandBuffer?: unknown[] }[] } }).orderMarks.list;
    return { words: list.filter((o) => o.type === 'Text').length - 1, lines: list.find((o) => o.type === 'Graphics')?.commandBuffer?.length ?? 0 };
  });

test('Show commander orders shows the line at the top, and the boxes under it the rest', async ({ game }) => {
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
  await game.sees(/ commander: /);
  const bare = await drawn(game);
  expect(bare.words).toBe(0);
  await tick('Order on each unit');
  expect(await drawn(game)).toMatchObject({ lines: bare.lines });
  expect((await drawn(game)).words).toBeGreaterThan(0);
  for (const name of BOXES.slice(0, 4)) await tick(name);
  expect((await drawn(game)).lines).toBeGreaterThan(bare.lines);
  await tick('Show commander orders');
  await expect.poll(() => game.shows(BOXES[0])).toBe(false);
  expect(await drawn(game)).toEqual({ words: -1, lines: 0 });
});

test.describe('on a phone', () => {
  test.use({ phone: true, viewport: { width: 844, height: 390 } });
  test('the boxes open under the option there too', async ({ game }) => {
    await game.press('Options');
    await game.press('Rules');
    const column = (await game.whereIs('Testing')).x + 0.233 * (await game.page.evaluate(() => window.__game!.scale.width));
    const tick = async () => game.clickAt(column, (await game.whereIs('Show commander orders')).y);
    await tick();
    for (const name of BOXES) await game.sees(name);
    await tick();
    await expect.poll(() => game.shows(BOXES[0])).toBe(false);
  });
});
