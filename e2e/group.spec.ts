// A box dragged over several units gives them one menu of orders. Those who cannot carry an order out keep their action.
import { expect, test, type Game } from './game';

type Unit = { id: string; x: number; y: number; side: string; type: string; acted: boolean; march?: { x: number; y: number } };
type Field = { mode: string; group: string[]; state: { active: string; units: Unit[] }; rebuildUnits(): void };

/** Three units one above the other, on open ground with nobody else near. */
const setOut = (game: Game) =>
  game.battle((b) => {
    const spots = [[4, 4], [4, 5], [4, 6]];
    const s = b as unknown as Field & { state: { terrain: string[][]; scenario: { events: unknown[] } } };
    s.state.terrain = s.state.terrain.map((row) => row.map(() => 'plain'));
    const mine = s.state.units.filter((u) => u.side === s.state.active && u.type === 'infantry').slice(0, spots.length);
    const others = s.state.units.filter((u) => !mine.includes(u));
    mine.forEach((u, i) => ([u.x, u.y] = spots[i]));
    s.state.units.splice(0, s.state.units.length, ...mine, ...others.filter((u) => u.x > 12));
    s.state.scenario.events = []; // nobody is to speak of those who are gone
    s.rebuildUnits();
    return mine.map((u) => u.id);
  });
const chosen = (game: Game) => game.battle((b) => ({ mode: (b as unknown as Field).mode, n: (b as unknown as Field).group.length }));

test('a box over three units sends them all, and Undo brings them all back', async ({ game, phone }) => {
  test.skip(phone, 'a finger moves the map');
  await game.fight('shiloh-1862');
  await game.press('To battle');
  await game.listen();
  const ids = await setOut(game);
  await game.dragTiles([[3, 3], [5, 7]]);
  await expect.poll(() => chosen(game)).toEqual({ mode: 'group', n: 3 });

  await game.press('March');
  await game.clickTile(6, 5);
  const at = async () => (await Promise.all(ids.map((id) => game.unit(id)))).map((u) => [u!.x, u!.y]);
  await expect.poll(at).toEqual([[6, 4], [6, 5], [6, 6]]);
  await game.listen();

  await game.page.keyboard.press('u');
  await game.press('Undo');
  await expect.poll(at).toEqual([[4, 4], [4, 5], [4, 6]]);
  expect(await chosen(game)).toEqual({ mode: 'group', n: 3 });
});
