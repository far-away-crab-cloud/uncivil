// Show commander orders: the line about the whole army and all the rest, with a box under the option for each part of it.
import { expect, test, type Game } from './game';

/** The names of the boxes under the option (ORDER_PARTS in src/ui/orderWords.ts). */
const BOXES = ['Objective lines', 'Waiting lines', 'Next moves', 'Attack arrows', 'Order on each unit'];

/** What is drawn of the orders: how many words are on the map and beside it, and how much is drawn there in lines (never quite nothing: an empty drawing begins with its colors). */
const drawn = (game: Game) =>
  game.battle((b) => {
    const { orderMarks, orderPlate } = b as unknown as Record<'orderMarks' | 'orderPlate', { list: { type: string; commandBuffer?: unknown[] }[] }>;
    const list = orderMarks.list;
    return { said: orderPlate.list.some((o) => o.type === 'Text'), words: list.filter((o) => o.type === 'Text').length, lines: list.find((o) => o.type === 'Graphics')?.commandBuffer?.length ?? 0 };
  });

test('Show commander orders shows everything, and the boxes under it take parts of it away', async ({ game }) => {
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
  // all of it at first, and less with every box that is unticked
  const all = await drawn(game);
  expect(all.said).toBe(true);
  expect(all.words).toBeGreaterThan(0);
  await tick('Order on each unit');
  expect(await drawn(game)).toEqual({ ...all, words: 0 });
  for (const name of BOXES.slice(0, 4)) await tick(name);
  expect((await drawn(game)).lines).toBeLessThan(all.lines);
  await tick('Show commander orders');
  await expect.poll(() => game.shows(BOXES[0])).toBe(false);
  expect(await drawn(game)).toEqual({ said: false, words: 0, lines: 0 });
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
