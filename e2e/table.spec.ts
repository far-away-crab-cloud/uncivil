// The table of what a unit can do, in the side panel.
import { expect, test } from './game';

test("a unit's movement, health and damage are in a table, and pointing at a heading says what it means", async ({ game }) => {
  await game.option('Skip dialog');
  await game.page.evaluate(() => window.__game!.scene.getScene('title').scene.start('battle', { battle: 'fort-donelson-1862', mode: 'union' }));
  await game.press('To battle');
  await game.ready();
  const gun = await game.battle((b) => (b.state.units as unknown as { side: string; type: string; x: number; y: number; hp: number }[]).filter((u) => u.side === 'union' && u.type === 'artillery').map(({ x, y, hp }) => ({ x, y, hp }))[0]);
  await game.clickTile(gun.x, gun.y);
  type Named = Phaser.GameObjects.Text & Phaser.GameObjects.Zone;
  const table = () =>
    game.battle((b) => {
      const layer = b.children.getByName('unit table') as Phaser.GameObjects.Container;
      const all = [...layer.list, ...layer.list.flatMap((o) => (o as Phaser.GameObjects.Container).list ?? [])] as Named[];
      const says = (name: string) => all.find((o) => o.name === name)?.text;
      const shown = (layer.list.at(-1) as Phaser.GameObjects.Container | undefined)?.visible;
      return {
        row: ['move', 'health', 'ranged'].map((c) => says(`unit ${c}`)),
        mark: all.map((o) => o.name).find((n) => n === 'yes' || n === 'no'),
        clear: !shown || all.find((o) => o.name === 'heading means')!.getBounds().bottom < all.find((o) => o.name === 'unit health')!.getBounds().top,
        means: shown ? says('heading means') : undefined,
        headings: all.filter((o) => o.name.startsWith('heading ') && o.name !== 'heading means').map((o) => ({ x: o.x + o.width / 2, y: o.y + 10 })),
      };
    });
  // how far a gun goes and fires is a matter of balance; that the numbers are there, and its health as it is, is not
  await expect.poll(async () => (await table()).row.map((v) => v ?? '')).toEqual([expect.stringMatching(/^\d+$/), `${Math.ceil(gun.hp / 10)}/10`, expect.stringMatching(/^\d+ \(\d+.\d+\)$/)]);
  const { headings, mark } = await table();
  expect(mark).toBe('no'); // the red X: guns do not move and fire
  // the first columns are these; whatever columns come after them, each says what it means, and no two say the same
  const first = [/^Movement/, /^Health/, /^Melee/, /(^|\n)Ranged/];
  expect(headings.length).toBeGreaterThanOrEqual(first.length);
  const said: string[] = [];
  for (const [i, heading] of headings.entries()) {
    await game.pointAt(heading.x, heading.y);
    await expect.poll(async () => (await table()).means ?? '', { message: `heading ${i + 1} says what it means` }).toMatch(first[i] ?? /(^|\n)[A-Z]\w+/);
    said.push((await table()).means!);
    expect((await table()).clear, 'the values can still be read').toBe(true);
  }
  expect(new Set(said).size).toBe(headings.length);
});

for (const id of ['fort-donelson-1862', 'fort-sumter-1861', 'mobile-bay-1864']) {
  test(`what is said of a unit keeps clear of the casualties and the log: ${id}`, async ({ game }) => {
    await game.option('Skip dialog');
    await game.page.evaluate((battle) => window.__game!.scene.getScene('title').scene.start('battle', { battle, mode: 'union' }), id);
    await game.press('To battle');
    await game.ready();
    // in every weather, and not only in the one that this battle happened to begin with: the worst adds four lines
    const over = await game.battle((b) => {
      const s = b as unknown as { hover: object | null; refreshInfo(): void; refreshLog(): void; infoText: Phaser.GameObjects.Text; lossText: Phaser.GameObjects.Text; logText: Phaser.GameObjects.Text; logLineH: number; logFoot: number };
      const sky = (b.state as unknown as { sky: { weather: string } }).sky;
      // a full log, so that there is something to write over
      for (let i = 0; i < 20; i++) b.state.log.push(`Line ${i} of the log.`);
      s.refreshLog();
      const out: string[] = [];
      for (const weather of ['clear', 'cloudy', 'fog', 'rain', 'storm', 'downpour', 'snow']) {
        sky.weather = weather;
        for (const u of b.state.units) {
          s.hover = { x: u.x, y: u.y };
          s.refreshInfo();
          const end = s.infoText.y + s.infoText.height;
          // the log leaves empty the rows that the details need, and no more than those
          const rows = s.logText.text.split('\n');
          const first = rows.findIndex((l) => l !== '');
          // (a log that is empty from top to bottom has given up all its room, whatever the height of a row on this computer)
          const logFrom = first < 0 ? s.logFoot : s.logText.y + first * s.logLineH;
          const wasted = first > 0 && end <= logFrom - s.logLineH;
          if (!wasted && end <= (s.lossText.visible ? s.lossText.y : logFrom) + 1) continue;
          out.push(`${u.id} in ${weather} ends at ${Math.round(end)}: ${s.infoText.getWrappedText(s.infoText.text).join(' / ')}`);
        }
      }
      return out;
    });
    expect(over).toEqual([]);
  });
}
