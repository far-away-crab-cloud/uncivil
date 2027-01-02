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
  await game.sees('The battle is over');
  await game.press('Close');
  await game.sees(/1 of 1 played/);
  await game.press('Reset');
  await game.sees('No games yet');
});

/** What the scene has of its own for this, which the tests' idea of it does not know. */
type Hurried = { arenaHurry(speed: string): void; arena: { going: boolean; setup: { speed: string } }; testing: boolean };

test('the speed on the map can change during a battle, and games out of sight stay there', async ({ game }) => {
  await game.press('Play game');
  await game.press('Arena');
  await game.at('battle');
  await game.battle((b) => b.arenaSet({ ...b.arena.setup, speed: 'watch', games: 1, turns: 10 }));
  await game.frames(4);
  await game.press('Start battle');
  await expect.poll(() => game.battle((b) => b.arena.going)).toBe(true);
  await game.battle((b) => (b as unknown as Hurried).arenaHurry('fast'));
  const now = () => game.battle((b) => [(b as unknown as Hurried).arena.setup.speed, (b as unknown as Hurried).testing, b.arena.going]);
  expect(await now()).toEqual(['fast', true, true]);
  await game.battle((b) => (b as unknown as Hurried).arenaHurry('watch'));
  expect(await now()).toEqual(['watch', false, true]);
  await game.battle((b) => (b as unknown as Hurried).arenaHurry('hidden'));
  expect(await now()).toEqual(['watch', false, true]);
});

test('two quick clicks on Reset put back the usual setup', async ({ game }) => {
  await game.press('Play game');
  await game.press('Arena');
  await game.at('battle');
  const turns = () => game.battle((b) => (b.arena.setup as unknown as { turns: number }).turns);
  const usual = await turns();
  await game.battle((b) => b.arenaSet({ ...b.arena.setup, turns: 10 }));
  await expect.poll(turns).toBe(10);
  await game.frames(4);
  await game.battle((b) => { (b as unknown as { arenaReset(): void }).arenaReset(); (b as unknown as { arenaReset(): void }).arenaReset(); });
  await expect.poll(turns).toBe(usual);
});

test('a battle can be paused and gone on with from every tab of the panel', async ({ game }) => {
  await game.press('Play game');
  await game.press('Arena');
  await game.at('battle');
  await game.press('Start battle');
  await expect.poll(() => game.battle((b) => b.arena.going)).toBe(true);
  const paused = () => game.battle((b) => b.paused);
  for (const page of ['Traits', 'Battle', 'Orders', 'Arena']) {
    await game.press(page);
    await game.press('Pause');
    await expect.poll(paused).toBe(true);
    await game.press('Resume');
    await expect.poll(paused).toBe(false);
  }
});

test("a commander's name opens his page", async ({ game }) => {
  await game.press('Play game');
  await game.press('Arena');
  await game.at('battle');
  const open = () => game.battle((b) => !!b.leaving);
  for (const page of ['Arena', 'Traits']) {
    await game.press(page);
    const name = await game.battle((b) => b.state.scenario.characters[0].name);
    await game.press(name);
    await expect.poll(open).toBe(true);
    await game.page.keyboard.press('Escape');
    await expect.poll(open).toBe(false);
  }
});

test('a game on the map can be watched again, and the arena is as it was after it', async ({ game }) => {
  const army = { chief: 'medium', goal: 'flag', points: 200, health: 100, formation: 'balanced', places: {}, groups: [{ kind: 'pike', n: 1 }, { kind: 'lancer', n: 0 }, { kind: 'javelin', n: 0 }] };
  await game.openLink(`?arena=${btoa(JSON.stringify({ armies: [army, army], games: 1, seed: 3, turns: 10, speed: 'fast' }))}`, 'battle');
  await game.press('Start battle');
  await expect.poll(() => game.battle((b) => b.arena.results.length), { timeout: 90_000 }).toBe(1);
  await game.sees('The battle is over');
  await game.press('Watch replay');
  await game.sees(/Flag 200\/200/);
  await game.page.mouse.move(600, 717); // the bar along the foot of the map, a thin line until the mouse is on it
  await game.sees(/^Turn \d+ .+ to move$/);
  await game.press('Leave');
  await game.sees(/1 of 1 played/);
});

test('a link opens the arena as it was set up', async ({ game }) => {
  await game.openLink(`?arena=${btoa(JSON.stringify({ games: 50, seed: 7 }))}`, 'battle');
  await game.sees('Seed');
  expect(await game.battle((b) => (b.arena.setup as { seed?: number }).seed)).toBe(7);
  await game.sees('50');
  expect(new URL(game.page.url()).search).toBe('');
});

test('the commanders to pick from can be sorted and searched', async ({ game }) => {
  await game.press('Play game');
  await game.press('Arena');
  await game.at('battle');
  await game.battle((b) => (b as unknown as { pickChief(army: 0 | 1): void }).pickChief(0));
  /** Who is in the list, from the top. */
  const list = () => game.battle((b) => {
    const names: string[] = [];
    const walk = (o: Phaser.GameObjects.GameObject) => {
      if (o.name.startsWith('pick ')) names.push(o.name.slice(5));
      (o as Phaser.GameObjects.Container).list?.forEach(walk);
    };
    b.children.list.forEach(walk);
    return names;
  });
  const byName = await list();
  await game.press('Timing');
  const byTiming = await list();
  expect(byTiming).not.toEqual(byName);
  expect([...byTiming].sort()).toEqual([...byName].sort());
  await game.page.keyboard.type('hannibal');
  await expect.poll(list).toEqual(['hannibal']);
  await game.page.keyboard.press('Escape'); // the search goes, and the list is whole again
  await expect.poll(async () => (await list()).length).toBe(byName.length);
  await game.page.keyboard.press('Escape');
  await expect.poll(async () => (await list()).length).toBe(0);
});
