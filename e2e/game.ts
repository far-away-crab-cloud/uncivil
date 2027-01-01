// Plays the built game as a person would: finds the words on the screen and clicks on them. The game is one canvas, so what
// is on it is read from Phaser (window.__game, which main.ts sets when a program drives the browser).

import { ERAS } from '../game/src/scenario/eras';
import { expect, test as base, type Page } from '@playwright/test';
import type * as Phaser from 'phaser';

const TILE = 44, MAP_X = 8, MAP_Y = 52;

/** What the tests look at in a battle. */
interface Battle extends Phaser.Scene {
  /** The arena alone has these (src/war/arena.ts). */
  arena: { setup: { speed: string }; results: unknown[]; going: boolean };
  arenaSet(setup: object): void;
  paused: boolean;
  /** A page or a question over the battle, while there is one. */
  leaving: unknown;
  mode: string;
  recorder: { replay: { seed: number } } | null;
  state: { rngState: number; log: string[]; scenario: { turnLimit: number; startWeather?: string; characters: { name: string }[] }; turn: number; active: string; result?: unknown; units: { id: string; name: string; x: number; y: number; hp: number; acted: boolean; side: string; type: string }[] };
  snapshot: { state: unknown } | null;
  pace: (fast: boolean) => void;
}

/** How often the game draws itself: one frame in so many, and every one while a test waits for it (`__drawn`, called after each). */
type Drawing = Window & { __every?: number; __drawn?: Set<() => void> };

export class Game {
  constructor(readonly page: Page) {}

  async open() {
    await this.page.goto('./');
    await this.page.waitForFunction(() => window.__game?.scene.isActive('title'));
    await this.drawLess();
    await this.sees('Options');
  }

  /** Straight to a screen by its address, past the main menu. */
  async openLink(link: string, scene: string) {
    await this.page.goto(link);
    await this.page.waitForFunction((key) => window.__game?.scene.isActive(key), scene);
    await this.drawLess();
  }

  /** Once the page is loaded, and before anything in it is pressed: `frames` needs it. */
  private async drawLess() {
    // Without a graphics card a picture takes far longer to draw than the game to think: draw one frame in four, and
    // every one while a test waits to see something drawn
    await this.page.evaluate(() => {
      const g = window.__game!;
      const w = window as Drawing;
      let n = 0;
      w.__every = 4;
      w.__drawn = new Set();
      g.loop.callback = (time: number, delta: number) => {
        if (!w.__drawn!.size && n++ % w.__every!) return g.headlessStep(time, delta);
        g.step(time, delta);
        for (const f of w.__drawn!) f();
      };
    });
  }

  /** The words on the screen, those on top last, with the middle of each on the canvas. */
  private words() {
    return this.page.evaluate(() => {
      const out: { text: string; x: number; y: number; seen: boolean }[] = [];
      const { width, height } = window.__game!.scale;
      const walk = (o: Phaser.GameObjects.GameObject, top = o) => {
        const t = o as Phaser.GameObjects.Text & { list?: Phaser.GameObjects.GameObject[] };
        if (!t.visible || t.alpha === 0) return;
        // a link in a text has no words of its own, but a name: "link to lincoln", or "source https://..." for one that leaves the game;
        // and so has a button with a picture alone: "button back"
        const said = t.type === 'Text' ? t.text : /^(link to|source|button) /.test(t.name) ? t.name : '';
        if (said) {
          const b = t.getBounds();
          // a phone's screen is wider than the game's 1280, and has a camera each for the map, the bar, the dialog and the cards
          const { main, cameras } = t.scene.cameras;
          const cam = cameras.filter((c) => c.visible && !(top.cameraFilter & c.id) && c.worldView.contains(b.centerX, b.centerY)).at(-1) ?? main;
          const x = cam.x + (b.centerX - cam.worldView.x) * cam.zoom;
          const y = cam.y + (b.centerY - cam.worldView.y) * cam.zoom;
          out.push({ text: said.replace(/\s+/g, ' '), x, y, seen: x >= 0 && y >= 0 && x <= width && y <= height });
        }
        t.list?.forEach((c) => walk(c, top));
      };
      for (const s of window.__game!.scene.getScenes(true)) [...s.children.list].sort((a, b) => ((a as Phaser.GameObjects.Text).depth ?? 0) - ((b as Phaser.GameObjects.Text).depth ?? 0)).forEach((o) => walk(o));
      return out;
    });
  }

  private async find(text: string | RegExp) {
    const all = (await this.words()).filter((w) => (typeof text === 'string' ? w.text === text : text.test(w.text)));
    return all.filter((w) => w.seen).at(-1) ?? all.at(-1); // a phone has the side panel too, off the screen
  }

  async shows(text: string | RegExp) {
    return !!(await this.find(text));
  }

  async sees(text: string | RegExp) {
    await expect.poll(async () => !!(await this.find(text)), { message: `"${text}" is on the screen`, timeout: 15_000 }).toBe(true);
  }

  /** Move the mouse to a place on the canvas, until the game has seen it. */
  async pointAt(x: number, y: number) {
    const box = (await this.page.locator('#game canvas').boundingBox())!;
    const k = box.width / (await this.page.evaluate(() => window.__game!.scale.width));
    await this.page.mouse.move(box.x + x * k, box.y + y * k);
    await this.frames(2);
  }

  /** Click a place on the canvas, in the game's own measure: 1280 by 720, or wider on a phone. */
  async clickAt(x: number, y: number) {
    await this.pointAt(x, y);
    // Phaser takes the mouse once a frame, and gives a press only to what it has already drawn. So wait for the game to
    // draw, however slow the computer, and never for a length of time
    await this.page.mouse.down();
    await this.frames(2);
    await this.page.mouse.up();
    await this.frames(2);
  }

  /** The middle of some words on the canvas. */
  async whereIs(text: string | RegExp) {
    await this.sees(text);
    return (await this.find(text))!;
  }

  async press(text: string | RegExp) {
    await this.sees(text);
    const w = (await this.find(text))!;
    await this.clickAt(w.x, w.y);
    return w;
  }

  /** Click the magnifying glass, which opens the search or puts it away. */
  async glass() {
    const at = await this.page.evaluate(() => {
      type Thing = Phaser.GameObjects.Image & { list?: Thing[] };
      const s = window.__game!.scene.getScenes(true)[0];
      const find = (list: Thing[]): Thing | undefined => {
        for (const o of list) {
          const it = o.frame?.name === 'magnifier' ? o : find(o.list ?? []);
          if (it) return it;
        }
      };
      const m = find(s.children.list as Thing[])!.getWorldTransformMatrix();
      return { x: m.tx - s.cameras.main.scrollX, y: m.ty };
    });
    await this.clickAt(at.x, at.y);
  }

  /** Until the game has drawn itself this many times more. (Phaser's own events come for the frames that aren't drawn, too.) */
  frames(n: number) {
    return this.page.evaluate((left) => new Promise<void>((done) => {
      const { __drawn } = window as Drawing;
      const f = () => {
        if (--left > 0) return;
        __drawn!.delete(f);
        done();
      };
      __drawn!.add(f);
    }), n);
  }

  async at(scene: string) {
    await expect.poll(() => this.page.evaluate(() => window.__game!.scene.getScenes(true).map((s) => s.scene.key)), { message: `the ${scene} screen is open`, timeout: 15_000 }).toEqual([scene]);
  }

  // --- battles ---

  /** Turn a switch in the options on, and close them again. */
  async option(name: string) {
    await this.press('Options');
    if (name === 'Skip dialog') await this.press('Dialog');
    if (name === '12H') await this.press('Colors and UI');
    await this.press(name);
    await this.clickAt(20, 700); // beside them: the title of the open window says Options too
    await expect.poll(() => this.shows(name), { message: 'the options are closed' }).toBe(false);
  }

  async start(battle: RegExp, how: string) {
    await this.press('Play game');
    await this.press('Select battle');
    await this.at('select');
    await this.press(battle);
    await this.press(how);
    await this.at('battle');
    // the same luck every time, set while the orders are still up, so that the same test is the same battle
    await this.battle((b) => {
      b.state.rngState = b.recorder!.replay.seed = 12345;
    });
  }

  /**
   * Straight into a battle by its id, past the menus, with the same luck every time: for a test that is not about choosing a battle.
   * The list of battles changes with the campaigns on offer, and what a test looks for should not hang on it.
   * It is fought by the plain rules, whatever the Options say, unless `rules` names some: `['evalbar']` for the bar of who is winning.
   */
  async fight(battle: string, mode: 'union' | 'confederate' | 'hotseat' | 'watch' = 'union', rules: string[] = []) {
    await this.page.evaluate(([id, how, advanced]) => void window.__game!.scene.getScenes(true)[0].scene.start('battle', { battle: id, mode: how, advanced }), [battle, mode, rules] as const);
    await this.at('battle');
    await this.battle((b) => {
      b.state.rngState = b.recorder!.replay.seed = 12345;
    });
  }

  battle<T>(read: (b: Battle) => T): Promise<T> {
    return this.page.evaluate<T>(`(${read.toString()})(window.__game.scene.getScene('battle'))`);
  }

  /** Until the player can give orders. In a hurry, so that no test waits for a battle's opening at its full length. */
  async ready() {
    await this.hurry();
    await expect.poll(() => this.battle((b) => b.mode), { message: 'the player can give orders', timeout: 30_000 }).toBe('idle');
  }

  /** Until the player can give orders, with a press of Space for each line that is said before. */
  async listen() {
    await this.hurry();
    await expect.poll(async () => {
      const mode = await this.battle((b) => b.mode);
      // a press that comes just after the last line has gone selects the next unit: let go of it, or every further one selects another
      if (mode === 'selected') await this.page.keyboard.press('Escape');
      else if (mode !== 'idle' && mode !== 'over') await this.page.keyboard.press('Space');
      return mode;
    }, { message: 'everything is said', timeout: 60_000, intervals: [50] }).toMatch(/^(idle|over)$/);
  }

  async unit(id: string) {
    return (await this.battle((b) => b.state.units)).find((u) => u.id === id);
  }

  /** The infantry of the side to move that is farthest from every enemy: what the computer does on its turn hardly ever reaches it. */
  async farthest(): Promise<string> {
    const { side, units } = await this.battle((b) => ({ side: b.state.active, units: b.state.units.map(({ id, x, y, side, type }) => ({ id, x, y, side, type })) }));
    const off = (u: { x: number; y: number }) => Math.min(...units.filter((e) => e.side !== side).map((e) => Math.abs(e.x - u.x) + Math.abs(e.y - u.y)));
    return units.filter((u) => u.side === side && u.type === 'infantry').sort((a, b) => off(b) - off(a))[0].id;
  }

  /** Open the orders of a unit, wherever it stands by now. */
  async ordersOf(id: string) {
    const u = (await this.unit(id))!;
    await this.clickTile(u.x, u.y);
    await this.clickTile(u.x, u.y);
  }

  /** Click a tile, wherever a phone's view of the map has it, once that view has stopped sliding. */
  async clickTile(x: number, y: number) {
    const at = await this.whereTile(x, y);
    await this.clickAt(at.x, at.y);
  }

  /** Press on the first of these tiles, slide over the others, and let go on the last. */
  async dragTiles(tiles: readonly (readonly [number, number])[]) {
    for (const [i, t] of tiles.entries()) {
      const at = await this.whereTile(...t); // points at it
      await this.pointAt(at.x, at.y);
      if (!i) await this.page.mouse.down();
      await this.frames(2);
    }
    await this.page.mouse.up();
    await this.frames(2);
  }

  /** Where a tile is on the canvas, with the mouse on it. */
  private async whereTile(x: number, y: number) {
    const place = () => this.page.evaluate(([wx, wy]) => {
      const cam = window.__game!.scene.getScene('battle').cameras.main;
      return { x: cam.x + (wx - cam.worldView.x) * cam.zoom, y: cam.y + (wy - cam.worldView.y) * cam.zoom };
    }, [MAP_X + (x + 0.5) * TILE, MAP_Y + (y + 0.5) * TILE] as const);
    let at = await place();
    await expect.poll(async () => {
      const before = at;
      await this.pointAt(at.x, at.y); // two frames
      at = await place();
      return Math.hypot(at.x - before.x, at.y - before.y);
    }, { message: 'the view of the map is still', intervals: [0] }).toBeLessThan(0.5);
    return at;
  }

  /** From now on animations and pauses are 50 times faster, and the game thinks as often as it can instead of once a frame, and draws hardly anything. */
  async hurry() {
    await this.page.evaluate(() => {
      const w = window as Window & { __hurrying?: boolean };
      if (w.__hurrying) return;
      w.__hurrying = true;
      (window as Drawing).__every = 60;
      const { port1, port2 } = new MessageChannel();
      port1.onmessage = () => {
        window.__game!.headlessStep(performance.now(), 16);
        port2.postMessage(0);
      };
      port2.postMessage(0);
    });
    await this.battle((b) => {
      const fast = () => {
        b.tweens.timeScale = b.time.timeScale = b.anims.globalTimeScale = 50;
      };
      b.pace = fast;
      fast();
    });
  }
}

/** A test with the game open on its main menu. It fails if the page reports an error or a file is missing. */
export const test = base.extend<{ game: Game; phone: boolean; firstVisit: boolean; nextUnit: boolean }>({
  phone: [false, { option: true }],
  // Go to the next unit is off, so that after an order nothing is selected and a test says itself which unit comes next
  nextUnit: [false, { option: true }],
  // the game asks who is playing then; every other test plays as Tester
  firstVisit: [false, { option: true }],
  game: async ({ page, phone, firstVisit, nextUnit }, use) => {
    const wrong: string[] = [];
    page.on('pageerror', (e) => wrong.push(String(e)));
    page.on('console', (m) => m.type() === 'error' && wrong.push(m.text()));
    page.on('response', (r) => r.status() >= 400 && wrong.push(`${r.status()} ${r.url()}`));
    // nothing but the game itself: no form, no outside page
    await page.route((url) => url.hostname !== 'localhost', (route) => route.abort());
    if (!firstVisit) await page.addInitScript(() => localStorage.getItem('uncivil.profiles') ?? localStorage.setItem('uncivil.profiles', JSON.stringify({ last: 't', list: [{ id: 't', name: 'Tester' }] })));
    // the screens open at the last of the eras, whose battles and people most of these tests are about
    if (!firstVisit) await page.addInitScript(([era, next]) => localStorage.getItem('uncivil.options@t') ?? localStorage.setItem('uncivil.options@t', JSON.stringify({ era, ...(next ? {} : { nextUnit: false }) })), [ERAS.at(-1)!.id, nextUnit] as const);
    if (phone) await page.addInitScript(() => localStorage.setItem('uncivil.phoneLayout', 'on'));
    // the same luck from the first moment of every battle: its opening weather is drawn before a test can reach the battle (start and fight below)
    await page.addInitScript(() => {
      window.__seed = 12345;
    });
    // SLOW=4 npm run test:screens: a browser four times as slow, to find tests that only work on a fast computer
    const slow = Number(process.env.SLOW);
    if (slow > 1) await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: slow });
    const game = new Game(page);
    await game.open();
    await use(game);
    expect(wrong, 'errors in the browser').toEqual([]);
  },
});
export { expect };
