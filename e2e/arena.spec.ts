// The arena: its page in the side panel sets it up, and its buttons play the games.
import { expect, test } from './game';

test('games are set up, played without pictures and counted, and taken back again', async ({ game }) => {
  await game.press('Play game');
  await game.press('Arena');
  await game.at('battle');
  await game.sees('No games yet');
  const now = () => game.battle((b) => ({ played: b.arena.results.length, going: b.arena.going }));
  // the speed without pictures, and the fewest games: as the page's arrows would set them
  await game.battle((b) => b.arenaSet({ ...b.arena.setup, speed: 'hidden', games: 1, turns: 10 }));
  // the scene begins again with it: a click before that would be lost
  await expect.poll(() => game.battle((b) => b.arena.setup.speed)).toBe('hidden');
  await game.frames(4);
  await game.sees('No games yet');
  await game.press('Start battle');
  await expect.poll(now, { timeout: 90_000 }).toEqual({ played: 1, going: false });
  await game.sees(/1 of 1 played/);
  await game.press('Reset');
  await game.sees('No games yet');
});

test('a link opens the arena as it was set up', async ({ game }) => {
  await game.openLink(`?arena=${btoa(JSON.stringify({ games: 50, seed: 7 }))}`, 'battle');
  await game.sees('Number 7');
  await game.sees('50');
  expect(new URL(game.page.url()).search).toBe('');
});
