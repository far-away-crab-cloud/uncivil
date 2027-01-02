// Battles as they are played: orders with the mouse, undo, a save, and one that runs to its end.
import { expect, test } from './game';

/** Not on the list of battles for now, and good for a test all the same: small, and soon in contact. Begun by its id. */
const BATTLE = 'glorieta-1862';
/** Kerber's infantry can reach the enemy on the first turn. */
const KERBER = { id: 'u_kerber', from: [12, 6], to: [9, 6] } as const;

test('a unit moves and attacks, and undo takes it all back', { tag: '@smoke' }, async ({ game }) => {
  await game.option('Skip dialog');
  await game.fight(BATTLE);
  await game.press('To battle');
  await game.ready();
  const before = await game.battle((b) => JSON.stringify(b.snapshot!.state));

  await game.clickTile(...KERBER.from);
  await game.clickTile(...KERBER.to);
  // it walks there first
  await expect.poll(() => game.battle((b) => b.mode)).toBe('menu');
  // the panel is about the unit while its order is chosen, and not about the empty tile it goes to
  expect(await game.battle((b) => (b as unknown as { brief: object | null }).brief)).not.toBeNull();
  await game.press('Attack');
  const enemies = await game.battle((b) => (b as unknown as { targets: { id: string; x: number; y: number; hp: number }[] }).targets.map(({ id, x, y, hp }) => ({ id, x, y, hp })));
  await game.clickTile(enemies[0].x, enemies[0].y);
  await game.ready();
  expect(await game.unit(KERBER.id)).toMatchObject({ x: KERBER.to[0], y: KERBER.to[1], acted: true });
  expect((await game.unit(enemies[0].id))?.hp ?? 0).toBeLessThan(enemies[0].hp);

  await game.page.keyboard.press('u');
  await game.ready();
  expect(await game.unit(KERBER.id)).toMatchObject({ x: KERBER.from[0], y: KERBER.from[1], acted: false });
  const units = (s: string) => (JSON.parse(s) as { units: unknown }).units;
  expect(units(await game.battle((b) => JSON.stringify(b.snapshot!.state)))).toEqual(units(before));
});

test('Undo goes back over ended turns, and Redo forward again', async ({ game }) => {
  await game.option('Skip dialog');
  await game.fight(BATTLE);
  await game.press('To battle');
  await game.ready();
  const now = () => game.battle((b) => ({ turn: b.state.turn, units: JSON.stringify((b.snapshot!.state as { units: unknown }).units), steps: (b as unknown as { recorder: { replay: { steps: unknown[] } } }).recorder.replay.steps.length }));
  const first = await now();
  await game.press('End Turn');
  await game.press(/^End turn anyway/);
  await expect.poll(() => game.battle((b) => b.state.turn), { timeout: 60_000 }).toBe(2);
  await game.ready();
  const second = await now();
  await game.press('Undo');
  expect(await now()).toEqual(first);
  await game.press('Redo');
  expect(await now()).toEqual(second);
  await game.page.keyboard.press('u');
  expect(await now()).toEqual(first);
  await game.page.keyboard.press(',');
  expect(await now()).toEqual(second);
});

test("a double-click on a unit shows all of its kind on its side, the enemy's too", async ({ game }) => {
  await game.option('Skip dialog');
  await game.fight(BATTLE);
  await game.press('To battle');
  await game.ready();
  // what flashes on the map, by id
  await game.battle((b) => {
    const s = b as unknown as { flashUnits(units: { id: string }[]): void; flashing: string[] };
    const flash = s.flashUnits.bind(s);
    s.flashUnits = (units) => {
      s.flashing = units.map((u) => u.id).sort();
      flash(units);
    };
  });
  for (const side of ['confederate', 'union']) {
    const kind = (await game.battle((b) => b.state.units.map((u) => ({ id: u.id, x: u.x, y: u.y, side: u.side, type: (u as unknown as { type: string }).type })))).filter((u) => u.side === side && u.type === 'infantry');
    expect(kind.length).toBeGreaterThan(1);
    await game.clickTile(kind[0].x, kind[0].y);
    // however slow the computer, the second click counts as a quick one
    await game.battle((b) => {
      (b as unknown as { clicked: { at: number } }).clicked.at = Infinity;
    });
    await game.clickTile(kind[0].x, kind[0].y);
    expect(await game.battle((b) => (b as unknown as { flashing: string[] }).flashing)).toEqual(kind.map((u) => u.id).sort());
    await game.page.keyboard.press('Escape');
    await game.ready();
  }
});

test.describe('with Go to the next unit on, as it is for a player', () => {
  test.use({ nextUnit: true });
  test('an order that ends a unit\'s turn selects the nearest unit that still waits for one', async ({ game }) => {
    type Chosen = { mode: string; selected: { id: string; acted: boolean } | null };
    await game.option('Skip dialog');
    await game.fight(BATTLE);
    await game.press('To battle');
    await game.ready();
    await game.clickTile(...KERBER.from);
    await game.clickTile(...KERBER.from);
    await game.press('Wait');
    await expect.poll(() => game.battle((b) => (b as unknown as Chosen).mode), { timeout: 30_000 }).toBe('selected');
    const next = await game.battle((b) => (b as unknown as Chosen).selected);
    expect((await game.unit(KERBER.id))?.acted).toBe(true);
    expect(next).toMatchObject({ acted: false });
    expect(next?.id).not.toBe(KERBER.id);

    // and Undo selects the unit whose order was taken back
    await game.page.keyboard.press('u');
    await expect.poll(() => game.battle((b) => (b as unknown as Chosen).selected?.id ?? null), { timeout: 30_000 }).toBe(KERBER.id);
    expect(await game.battle((b) => (b as unknown as Chosen).mode)).toBe('selected');
    expect((await game.unit(KERBER.id))?.acted).toBe(false);
  });
});

test('a battle saves itself: it is taken up again after the page is closed, and from a file', { tag: '@smoke' }, async ({ game }) => {
  await game.option('Skip dialog');
  await game.fight(BATTLE);
  await game.press('To battle');
  await game.ready();
  await game.page.keyboard.press('e');
  // it asks first, since units can still act
  await game.press(/^End turn/);
  await expect.poll(() => game.battle((b) => b.state.turn), { timeout: 30_000 }).toBe(2);
  await game.ready();
  const before = await game.battle((b) => JSON.stringify(b.snapshot!.state));

  // the log says that it was taken up again; everything else is as it was
  const same = (s: string) => ({ ...(JSON.parse(s) as object), log: null, crabSerial: null });
  const now = () => game.battle((b) => JSON.stringify(b.snapshot!.state));
  // the page is closed in the middle of the battle, without a word
  await game.open();
  await game.press('Resume battle');
  await game.at('battle');
  await game.ready();
  expect(same(await now())).toEqual(same(before));
  // and right after an order
  const mine = await game.farthest();
  await game.ordersOf(mine);
  await game.press('Wait');
  await game.ready();
  expect((await game.unit(mine))?.acted).toBe(true);
  await game.open();
  await game.press('Resume battle');
  await game.at('battle');
  await game.ready();
  expect((await game.unit(mine))?.acted).toBe(true);
  const kept = await now();

  // starting over is asked about first
  await game.press('Main menu');
  await game.press('Start this battle over');
  await game.sees('Start this battle over?');
  await game.press('Keep fighting');
  expect(same(await now())).toEqual(same(kept));

  await game.press('Main menu');
  await game.sees('Go back to the main menu?');
  await game.press('Main menu');
  await game.at('title');
  await game.press('Profile: Tester');
  const saving = game.page.waitForEvent('download');
  await game.press('Save to a file');
  const file = await (await saving).path();

  // on another computer
  await game.page.evaluate(() => localStorage.clear());
  await game.open();
  expect(await game.shows('Resume battle')).toBe(false);
  await game.press('Profile: Tester');
  const choosing = game.page.waitForEvent('filechooser');
  await game.press('Load from a file');
  await (await choosing).setFiles(file);
  await game.press('Load it');
  await game.at('battle');
  await game.ready();
  expect(same(await now())).toEqual(same(kept));
});

test('a battle between two computers can be paused, and goes on', async ({ game }) => {
  await game.option('Skip dialog');
  await game.fight(BATTLE, 'watch');
  await game.hurry();
  await game.press('Continue');
  await game.press('Continue');
  const held = () => game.battle((b) => !!(b as unknown as { goOn: unknown }).goOn);
  const moves = () => game.battle((b) => (b.recorder!.replay as unknown as { steps: string[] }).steps.length);
  await expect.poll(moves, { message: 'the armies move', timeout: 30_000 }).toBeGreaterThan(0);
  await game.press('Pause');
  await expect.poll(held, { message: 'the battle waits', timeout: 30_000 }).toBe(true);
  const before = await moves();
  await game.frames(60);
  expect(await moves()).toBe(before);
  await game.press('Play');
  await expect.poll(moves, { message: 'it goes on', timeout: 30_000 }).toBeGreaterThan(before);
});

test('a routed unit is seen to run, and does not just turn up at the other end', async ({ game }) => {
  await game.option('Skip dialog');
  await game.fight(BATTLE);
  await game.press('To battle');
  await game.ready();
  // the enemy nearest to one of ours is routed, with ours close behind it, and where it is drawn is written down from then on
  const start = await game.battle((b) => {
    const s = b.state;
    const [ours, theirs] = [true, false].map((own) => s.units.filter((u) => (u.side === s.active) === own));
    const { width, height } = s.scenario as unknown as { width: number; height: number };
    const far = (u: { x: number; y: number }, v: { x: number; y: number }) => Math.abs(u.x - v.x) + Math.abs(u.y - v.y);
    const [us, it] = ours.flatMap((u) => theirs.map((v) => [u, v] as const)).sort((p, q) => far(...p) - far(...q))[0];
    const free = [[2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, -1], [1, -1], [-1, 1]].map(([x, y]) => ({ x: it.x + x, y: it.y + y })).find((p) => p.x >= 0 && p.y >= 0 && p.x < width && p.y < height && !s.units.some((u) => u.x === p.x && u.y === p.y))!;
    Object.assign(us, free);
    Object.assign(it, { routed: true });
    const scene = b as unknown as { views: Map<string, { x: number; y: number }>; events: { on: (e: string, f: () => void) => void } };
    const seen: string[] = ((window as unknown as { __seen: string[] }).__seen = []);
    scene.events.on('postupdate', () => {
      const v = scene.views.get(it.id);
      if (v) seen.push(`${Math.round(v.x)},${Math.round(v.y)}`);
    });
    return { id: it.id, x: it.x, y: it.y };
  });
  await game.press('End Turn');
  await game.press(/^End turn anyway/);
  await expect.poll(async () => { const u = await game.unit(start.id); return !!u && (u.x !== start.x || u.y !== start.y); }, { message: 'it runs', timeout: 30_000 }).toBe(true);
  // where it was drawn: at the start, at the end, and at many places between
  await expect.poll(() => game.page.evaluate(() => new Set((window as unknown as { __seen: string[] }).__seen).size), { message: 'it is drawn on its way', timeout: 30_000 }).toBeGreaterThan(4);
});

test('a battle between two computers ends, and its replay can be watched', async ({ game }) => {
  test.setTimeout(180_000); // a whole battle: about 20 seconds, but several times that on a slow computer
  await game.option('Skip dialog');
  await game.fight(BATTLE, 'watch');
  await game.hurry();
  await game.press('Continue');
  await game.press('Continue');
  await expect.poll(() => game.battle((b) => !!b.state.result && b.mode), { message: 'the battle is over', timeout: 120_000 }).toBe('over');
  // the newspaper, and then the way back to where the battle was chosen
  await game.press('Battle summary');
  await game.press('Units');
  await game.sees(/^Confederate: \d+ units, (\d+|none) eliminated$/);
  await game.press('Battle');
  await game.sees('This Battle');
  await game.sees(/^(Union|Confederate) victory on turn \d+: (objective captured|objective achieved|army broken|army destroyed|time ran out)\. /);
  await game.sees('Real Battle');
  // the source of the real figures is a link; the test keeps the page from opening
  await game.page.evaluate(() => {
    const w = window as Window & { __opened?: string };
    w.open = (url) => ((w.__opened = String(url)), null);
  });
  const source = await game.whereIs(/^source https:\/\/en\.wikipedia\.org\/wiki\//); // the words in the note that are underlined
  await game.clickAt(source.x, source.y);
  await expect.poll(() => game.page.evaluate(() => (window as Window & { __opened?: string }).__opened)).toMatch(/^https:\/\/en\.wikipedia\.org\/wiki\//);
  await game.press('Close');
  await game.press('Continue');
  await game.press('Main menu');
  await game.at('title');
  expect(await game.shows('Resume battle')).toBe(false); // it is over
  await game.press('Archives');
  await game.press('Replays');
  await game.press('Watch it');
  await game.at('battle');
  await game.hurry();
  await expect.poll(() => game.battle((b) => b.state.turn), { message: 'the replay goes on', timeout: 60_000 }).toBeGreaterThan(1);

  // paused, so that it stands where it is put
  await game.press('Pause');
  const step = () => game.battle((b) => (b as unknown as { player: { at: number } }).player.at);
  const steps = await game.battle((b) => (b as unknown as { player: { replay: { steps: unknown[] } } }).player.replay.steps.length);
  await game.pointAt(500, 716); // the thin line grows to the whole bar
  await game.sees(/^(Turn \d+ of \d+|Go to turn \d+)$/); // the turn it is at, or the one pointed at
  await game.clickAt(700, 700);
  await game.sees('Play'); // still paused
  await expect.poll(step, { message: 'it went on to the later part' }).toBeGreaterThan(steps / 2);
  const later = await game.battle((b) => b.state.turn);
  await game.clickAt(200, 700);
  await expect.poll(step, { message: 'it went back' }).toBeLessThan(steps / 4);
  expect(await game.battle((b) => b.state.turn)).toBeLessThan(later);
  const turn = await game.battle((b) => b.state.turn);
  await game.page.keyboard.press('ArrowRight');
  await expect.poll(() => game.battle((b) => b.state.turn), { message: 'a turn on' }).toBe(turn + 1);
  // and from there it plays on
  const from = await step();
  await game.press('Play');
  await expect.poll(step, { message: 'the replay plays on', timeout: 30_000 }).toBeGreaterThan(from);
});

test('the labels on units take the colors that the player gives them, in the middle of a battle', async ({ game }) => {
  await game.option('Skip dialog');
  await game.fight(BATTLE, 'confederate');
  await game.press('To battle');
  await game.ready();
  await game.press('Options');
  await game.press('Colors and UI');
  await game.press('Visual cue on unit');
  await game.press('Choose colors');
  const box = game.page.getByRole('dialog', { name: 'Unit label colors' });
  await box.getByLabel("Your units: Confederate: The side's letter", { exact: true }).fill('#12ab34');
  await box.getByLabel("Enemy units: Union: The side's letter", { exact: true }).fill('#fedcba');
  await box.getByRole('button', { name: 'Close' }).click();
  await expect(box).toHaveCount(0);
  /** Whether something drawn in the battle has each of these colors: the letters' boxes are drawn, wherever on a unit they are put. */
  const drawn = (colors: number[]) => game.page.evaluate((wanted) => {
    const all = (o: Phaser.GameObjects.GameObject): number[] => [...((o as Phaser.GameObjects.Graphics).commandBuffer ?? []), ...((o as Phaser.GameObjects.Container).list ?? []).flatMap(all)];
    const used = new Set(window.__game!.scene.getScene('battle').children.list.flatMap(all));
    return wanted.map((c) => used.has(c));
  }, colors);
  expect(await drawn([0x654321])).toEqual([false]); // a color that nobody chose is not there by chance
  await expect.poll(() => drawn([0x12ab34, 0xfedcba])).toEqual([true, true]);
});

test('the units have letters for their sides only while the option is on', async ({ game }) => {
  await game.option('Skip dialog');
  await game.fight(BATTLE, 'confederate');
  await game.press('To battle');
  await game.ready();
  const letters = () => game.battle((b) => {
    const { views } = b as unknown as { views: Map<string, Phaser.GameObjects.Container>};
    const words = (o: Phaser.GameObjects.GameObject): string[] => [...((o as Phaser.GameObjects.Text).type === 'Text' ? [(o as Phaser.GameObjects.Text).text] : []), ...((o as Phaser.GameObjects.Container).list ?? []).flatMap(words)];
    return [...views.values(), (b as unknown as { markLayer: Phaser.GameObjects.Container }).markLayer].flatMap(words).filter((t) => t === 'U' || t === 'C').length;
  });
  expect(await letters()).toBe(0);
  await game.press('Options');
  await game.press('Colors and UI');
  await game.press('Visual cue on unit');
  const units = await game.battle((b) => b.state.units.length);
  await expect.poll(letters).toBe(units);
  await game.press('Visual cue on unit');
  await expect.poll(letters).toBe(0);
});

test('the units that can still act get their ! when the turn is about to end, or always with the option for it', async ({ game }) => {
  await game.option('Skip dialog');
  await game.fight(BATTLE);
  await game.press('To battle');
  await game.ready();
  const alerts = () => game.battle((b) => (b as unknown as { markLayer: Phaser.GameObjects.Container }).markLayer.list.filter((m) => (m as Phaser.GameObjects.Container).getByName('pin')).length);
  expect(await alerts()).toBe(0);
  await game.page.keyboard.press('e');
  await game.sees(/units? can still act$/);
  const waiting = await alerts();
  expect(waiting).toBeGreaterThan(0);
  // they keep it while the player plays on, until the turn is over
  await game.press(/^Keep playing/);
  await expect.poll(alerts).toBe(waiting);
  await game.page.keyboard.press('e');
  await game.press(/^End turn anyway/);
  await expect.poll(() => game.battle((b) => b.state.turn), { timeout: 30_000 }).toBe(2);
  await game.ready();
  expect(await alerts()).toBe(0);
  await game.press('Options');
  await game.press('Colors and UI');
  await game.press('Always show action alert');
  await expect.poll(alerts).toBeGreaterThan(0);
});

test('a click on a window over the game does nothing in the game behind it', async ({ game }) => {
  await game.press('Options');
  await game.press('Colors and UI');
  for (const [button, name] of [['Choose colors', 'Unit label colors'], ['Choose keys', 'Controls']]) {
    const spot = await game.press(button);
    const box = game.page.getByRole('dialog', { name });
    await expect(box).toHaveCount(1);
    for (let i = 0; i < 4; i++) await game.clickAt(spot.x, spot.y);
    await game.frames(10);
    await expect(box).toHaveCount(1);
    await box.getByRole('button', { name: 'Close' }).click();
    await expect(box).toHaveCount(0);
  }
});

test('a key that the player chose ends the turn, and the standard one no longer does', async ({ game }) => {
  await game.press('Options');
  await game.press('Choose keys');
  const box = game.page.getByRole('dialog', { name: 'Controls' });
  await box.getByLabel('End the turn, key 1: E', { exact: true }).click();
  await game.page.keyboard.press('u');
  await expect(box.getByRole('status')).toContainText('U was also the key for: Undo');
  await box.getByRole('button', { name: 'Close' }).click();
  await game.clickAt(640, 450);
  await game.option('Skip dialog');
  await game.fight(BATTLE, 'confederate');
  await game.press('To battle');
  await game.ready();
  await game.page.keyboard.press('e');
  await game.frames(10);
  expect(await game.shows('End turn anyway (U)')).toBe(false);
  await game.page.keyboard.press('u');
  await game.sees('End turn anyway (U)');
});

test('Space goes on with the dialog, and leaves the page where it is', async ({ game }) => {
  await game.fight(BATTLE);
  await game.press('To battle');
  const line = () => game.battle((b) => (b as unknown as { dialogLine: { text: string } | null }).dialogLine?.text ?? '');
  await expect.poll(line).not.toBe('');
  const first = await line();
  await expect
    .poll(async () => {
      await game.page.keyboard.press('Space');
      await game.frames(2);
      return line();
    })
    .not.toBe(first);
  expect(await game.page.evaluate(() => window.scrollY)).toBe(0);
});

test('the computer takes its turn at the speed the player chose, and only the computer', async ({ game }) => {
  await game.option('Skip dialog');
  await game.option('Instant');
  await game.fight(BATTLE);
  await game.press('To battle');
  await game.ready();
  // the speed at the start of each move, as the game sets it: not that of a test in a hurry
  await game.battle((b) => {
    delete (b as { pace?: unknown }).pace;
    b.pace(false);
    const seen: [string, number][] = ((window as unknown as { __speeds: [string, number][] }).__speeds = []);
    const it = b as unknown as { execute: (...a: unknown[]) => Promise<void> };
    const real = it.execute.bind(b);
    it.execute = (...a) => {
      seen.push([b.state.active, b.time.timeScale]);
      return real(...a);
    };
  });
  await game.press('End Turn');
  await game.press(/^End turn anyway/);
  await expect.poll(() => game.battle((b) => b.state.turn), { timeout: 60_000 }).toBe(2);
  await expect.poll(() => game.battle((b) => b.mode), { timeout: 30_000 }).toBe('idle');
  const speeds = await game.page.evaluate(() => (window as unknown as { __speeds: [string, number][] }).__speeds);
  expect(speeds.length).toBeGreaterThan(0);
  expect([...new Set(speeds.map(([side, speed]) => `${side} ${speed}`))]).toEqual(['confederate 50']);
  expect(await game.battle((b) => b.time.timeScale)).toBe(1);
});

test('the eval bar says why it stands where it does while it is pointed at', async ({ game }) => {
  await game.option('Skip dialog');
  await game.fight(BATTLE, 'union', ['evalbar']);
  await game.press('To battle');
  await game.ready();
  const bar = await game.battle((b) => {
    const all = b.children.list as Phaser.GameObjects.Zone[];
    const z = all.find((o) => o.type === 'Zone' && o.width < 30 && o.height > 300)!;
    return { x: z.x + 4, y: z.y + z.height / 3 };
  });
  await game.pointAt(bar.x, bar.y);
  await game.sees(/% to win$/);
  await game.sees(/Union army: \d+% left/); // and when it breaks, or why it cannot
  await game.sees(/^The computer has played this battle on from here \d+ times/); // once the worker has
  await game.pointAt(600, 700);
  await expect.poll(() => game.shows(/Union army: \d+% left/)).toBe(false);
});

test('a unit on guard stays there and is not among those still to act, until it gets another order', async ({ game }) => {
  await game.option('Skip dialog');
  await game.fight(BATTLE);
  await game.press('To battle');
  await game.ready();
  const all = await game.battle((b) => b.state.units.filter((u) => u.side === 'union').length);
  await game.sees(new RegExp(`^${all} of ${all} still to act`));
  const guard = await game.farthest();
  await game.ordersOf(guard);
  await game.press('Guard');
  await game.ready();
  await game.press('End Turn');
  await game.press(/^End turn anyway/); // though others can still act
  await expect.poll(() => game.battle((b) => `${b.state.turn} ${b.state.active}`), { timeout: 60_000 }).toBe('2 union');
  await game.ready();
  const [mine, on] = await game.battle((b) => {
    const units = b.state.units.filter((u) => u.side === 'union');
    return [units.length, units.filter((u) => (u as { guard?: boolean }).guard).length];
  });
  expect(on).toBe(1);
  await game.sees(new RegExp(`^${mine - 1} of ${mine} still to act`));
  await game.ordersOf(guard);
  await game.press('Wait');
  await game.ready();
  expect(await game.battle((b) => b.state.units.some((u) => (u as { guard?: boolean }).guard))).toBe(false);
});

test('a unit that has begun to capture goes on with it at the end of the turn', async ({ game }) => {
  type Place = { x: number; y: number; name: string; capturedBy: string };
  type Field = { units: { id: string; x: number; y: number; hp: number; acted: boolean; moved: boolean }[]; objectives: Place[]; log: string[] };
  await game.option('Skip dialog');
  await game.page.evaluate(() => void window.__game!.scene.getScene('title').scene.start('battle', { battle: 'bull-run-1861', mode: 'union' }));
  await game.press('To battle');
  await game.ready();
  // Burnside's men on the place, only 4 strong, so that it takes them long; whoever was there is where they were
  const [x, y] = await game.battle((b) => {
    const s = b as unknown as { state: Field; rebuildUnits(): void };
    const o = s.state.objectives.find((p) => p.capturedBy === 'union')!;
    const there = s.state.units.find((u) => u.x === o.x && u.y === o.y);
    const men = s.state.units.find((u) => u.id === 'u_burnside')!;
    if (there) Object.assign(there, { x: men.x, y: men.y });
    Object.assign(men, { x: o.x, y: o.y, hp: 40 });
    s.rebuildUnits();
    return [o.x, o.y] as const;
  });
  const told = (left: number) => game.battle((b) => (b.state as unknown as Field).log.filter((l) => / is taking /.test(l)).at(-1) ?? '').then((l) => l.includes(`(${left} of 200 left)`));
  await game.clickTile(x, y);
  await game.clickTile(x, y);
  await game.press('Capture');
  await game.ready();
  expect(await told(160)).toBe(true);
  // as if it were the next turn, so that the enemy has no say in it
  await game.battle((b) => void Object.assign((b.state as unknown as Field).units.find((u) => u.id === 'u_burnside')!, { acted: false, moved: false }));
  await game.press('End Turn');
  await game.press(/^End turn anyway/); // the others can still act
  await expect.poll(() => told(120), { message: 'it went on', timeout: 30_000 }).toBe(true);
});

test("a unit clicked while the computer plays stays in the side panel, wherever it and the mouse go", async ({ game }) => {
  type Held = { held: boolean; stepped: string | null; infoText: { text: string }; unitFlash: { x: number; y: number } | null; views: Map<string, { x: number; y: number }>; flashFrom: { x: number; y: number } };
  type Move = { unitId: string; to: { x: number; y: number } };
  await game.option('Skip dialog');
  // the computer stops before each move until it is let go on, so that the clicks come in the middle of its turn on any computer
  await game.fight(BATTLE, 'watch');
  await game.battle((b) => {
    const it = b as unknown as { execute: (a: Move, ...more: unknown[]) => Promise<void> };
    const w = window as unknown as { __next: Move | null; __go: () => void };
    w.__next = null;
    const real = it.execute.bind(b);
    it.execute = async (a, ...more) => {
      await new Promise<void>((go) => {
        w.__next = a;
        w.__go = go;
      });
      return real(a, ...more);
    };
  });
  await game.hurry();
  await game.press('Continue');
  await game.press('Continue');
  const next = async () => {
    await expect.poll(() => game.page.evaluate(() => !!(window as unknown as { __next: Move | null }).__next), { message: 'the computer is about to move', timeout: 30_000 }).toBe(true);
    return game.page.evaluate(() => (window as unknown as { __next: Move }).__next);
  };
  const go = () => game.page.evaluate(() => {
    const w = window as unknown as { __next: Move | null; __go: () => void };
    w.__next = null;
    w.__go();
  });
  const panel = () => game.battle((b) => {
    const s = b as unknown as Held;
    const u = b.state.units.find((v) => v.id === s.stepped) as unknown as { leader: string } | undefined;
    return { unit: s.held ? s.stepped : null, told: !!u && s.infoText.text.includes(u.leader) };
  });

  // one that is about to move, not only to fire or stay
  let move = await next();
  let unit = (await game.unit(move.unitId))!;
  while (unit.x === move.to.x && unit.y === move.to.y) {
    await go();
    move = await next();
    unit = (await game.unit(move.unitId))!;
  }
  await game.clickTile(unit.x, unit.y);
  expect(await panel()).toEqual({ unit: unit.id, told: true });
  await game.pointAt(20, 700); // away from it, and off the map
  await go();
  await next();
  expect(await game.unit(unit.id)).toMatchObject(move.to);
  expect(await panel()).toEqual({ unit: unit.id, told: true });
  // its box went along
  await game.frames(2);
  expect(await game.battle((b) => {
    const s = b as unknown as Held;
    const v = s.views.get(s.stepped!)!;
    return [s.unitFlash!.x + s.flashFrom.x - v.x, s.unitFlash!.y + s.flashFrom.y - v.y];
  })).toEqual([0, 0]);

  // the other side's too, and an empty tile lets go
  const units = await game.battle((b) => b.state.units);
  const other = units.find((u) => u.side !== unit.side)!;
  await game.clickTile(other.x, other.y);
  expect(await panel()).toEqual({ unit: other.id, told: true });
  const [x, y] = [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]].find(([tx, ty]) => !units.some((u) => u.x === tx && u.y === ty))!;
  await game.clickTile(x, y);
  expect((await panel()).unit).toBeNull();

  // and it stays through the turn of the other side
  const again = (await game.unit(other.id))!;
  await game.clickTile(again.x, again.y);
  const side = await game.battle((b) => b.state.active);
  while ((await game.battle((b) => b.state.active)) === side) {
    await go();
    await next();
  }
  if (await game.unit(other.id)) expect(await panel()).toEqual({ unit: other.id, told: true });
});

test('the dial says what time it is when it is pointed at, on the clock that the player chose', async ({ game }) => {
  await game.option('Skip dialog');
  await game.fight(BATTLE);
  await game.press('To battle');
  await game.ready();
  // the hour and the part of the day beside the dial, and the date: whatever they are for this battle
  await game.sees(/^Around \d\d?:\d\d [a-z]/);
  await game.sees(/^[A-Z][a-z]+ \d+(st|nd|rd|th) 18\d\d$/);
  const pointed = /^[A-Z][a-z]+( [a-z]+)* · about \d\d?:\d\d$/; // "Morning · about 11:00"
  expect(await game.shows(pointed)).toBe(false);
  await game.pointAt(48, 20);
  await game.sees(pointed);
  await game.pointAt(640, 400);
  await expect.poll(() => game.shows(pointed), { message: 'the words are gone' }).toBe(false);
  await game.option('12H');
  await game.sees(/^Around \d\d?(:\d\d)? [AP]M /);
  expect(await game.shows(/^Around \d\d?:\d\d [a-z]/)).toBe(false);
});

test('the letter shows the orders again and nothing after them, and the telescope the reach of the unit that is clicked', async ({ game }) => {
  await game.option('Skip dialog');
  await game.fight('glorieta-1862');
  await game.press('To battle');
  await game.ready();
  await game.page.keyboard.press('i');
  await game.press('Back to battle');
  await expect.poll(() => game.battle((b) => b.mode), { message: 'back on the map, with nothing said' }).toBe('idle');

  type Scope = { reachOn: boolean; scoped: { unit: { id: string }; at: Map<string, number> } | null };
  const scope = () => game.battle((b) => {
    const s = b as unknown as Scope;
    return { on: s.reachOn, unit: s.scoped?.unit.id ?? null, tiles: s.scoped?.at.size ?? 0 };
  });
  await game.page.keyboard.press('y');
  await expect.poll(scope).toEqual({ on: true, unit: null, tiles: 0 }); // nothing until a unit is clicked
  // an enemy's, and then one of the player's own: one unit at a time
  for (const side of ['confederate', 'union']) {
    const unit = (await game.battle((b) => b.state.units)).find((u) => u.side === side && u.type === 'infantry')!;
    await game.clickTile(unit.x, unit.y);
    await expect.poll(scope).toMatchObject({ on: true, unit: unit.id });
    expect((await scope()).tiles).toBeGreaterThan(0);
  }
  await game.page.keyboard.press('y');
  await expect.poll(scope).toEqual({ on: false, unit: null, tiles: 0 });
});
