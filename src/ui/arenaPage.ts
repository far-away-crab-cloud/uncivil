// The arena's own two pages of the side panel: everything about it that can be set, with how the games have gone so far and the three
// buttons, and what the two commanders are like, which can be changed there for the arena alone. The setup itself, and what each part of it means, is in war/arena.ts.

import * as Phaser from 'phaser';
import { UNIT_STATS } from '../engine/data';
import { type Levels, TRAIT_IDS, TRAITS } from '../engine/manner';
import { NO_STRATEGY, STRATEGIES } from '../engine/strategies';
import { STRATEGY_TIPS } from './strategyTips';
import { arenaLink } from '../arenaLink';
import { sideIn, SIDES } from '../engine/sides';
import type { Scenario, UnitType } from '../engine/types';
import { arenaChiefs, kindsByEra, peopleIn, peoples, type Army, FORMATIONS, gamesOf, type Goal, GOALS, GROUNDS, HEALTHS, isMoved, levelsOf, MOST_OF_A_KIND, nameOfTry, nextGame, POINTS, ratedAs, type Run, scoreOf, seriesOf, type Setup, tableOf, tableText, pairOf, type Tried, tidy, triesIn, unitsOf, withLevel } from '../war/arena';
import { peopleOf } from '../war/peoples';
import { makeSideFlag } from './flags';
import { dialogPanel, icon, makeButton, plaque } from './widgets';
import { GAME_H, GAME_W, INK, lettering, MAP_Y, PANEL_W, PANEL_X } from './theme';
import { onPoint, touching } from './touch';

interface Host {
  run(): Run;
  /** Whether it waits between two moves. */
  paused(): boolean;
  scenario(): Scenario;
  /** The player has set something else: the armies are drawn up anew, and the games so far no longer count. */
  change(setup: Setup): void;
  start(): void;
  pause(): void;
  reset(): void;
  /** Ask for a commander, over the map. */
  pick(army: 0 | 1): void;
  /** Ask for the strategy to begin with, over the map. */
  pickStrategy(army: 0 | 1): void;
  /** Whether a commander can be told what to go by: before the games, and while a battle on the map waits. */
  canTell(): boolean;
  /** Tell him, and begin nothing anew if a battle is on. */
  tell(army: 0 | 1, part: Partial<Army>): void;
  /** Ask whose army it is, over the map. */
  pickPeople(army: 0 | 1): void;
  /** Ask for the kind of unit on this line, over the map. */
  pickKind(army: 0 | 1, line: number): void;
  /** The strategy he goes by, or would begin with. */
  strategy(army: 0 | 1): string | undefined;
  /** What opens this commander's page on the People screen, unless he has none. */
  page(chief: string): (() => void) | undefined;
  /** Whether he cannot do it this turn. */
  idle(army: 0 | 1): boolean;
  /** Show how every strategy has done, over the map. */
  table(): void;
  help: { show(ax: number, cy: number, side: 'left' | 'right', text: string): void; hide(): void };
}

const TOP = MAP_Y + 64;
/** How high a row is: lower where both armies are set up by themselves, which takes more of them. */
const ROWS = { usual: 17, more: 15 };
const X = PANEL_X + 12;
const W = PANEL_W - 24;
const GAMES = [1, 2, 4, 10, 20, 50, 100, 200, 500, 1000];
const TURNS = [10, 15, 20, 25, 30, 40, 60];
const SPEEDS: Record<Setup['speed'], [name: string, help: string]> = {
  watch: ['Watch', 'Each game at the speed of a battle that you watch.'],
  fast: ['Fast', 'As fast as the map can show it, without a sound.'],
  hidden: ['Score only', 'The games are played out of sight, several at a time, and only the score is shown. This is by far the fastest.'],
};

/** The one before or after it in a list, round and round. */
export const turnedTo = <T>(list: readonly T[], now: T, by: 1 | -1): T => list[(list.indexOf(now) + by + list.length) % list.length];

const nameOf = (chief: string): string => arenaChiefs().find((c) => c.id === chief)?.name ?? chief;

/** What somebody is like, a line for each trait. */
export const traitLines = (levels: Levels): string => TRAIT_IDS.map((t) => `${TRAITS[t].name} ${levels[t]}`).join('\n');

/** The score as the page has it. */
export function scoreLines(run: Run, names: readonly string[]): string[] {
  const s = scoreOf(run.results);
  const all = gamesOf(run.setup);
  const of = `Game ${Math.min(run.results.length + (run.going ? 1 : 0), all)} of ${all}`;
  const tries = triesIn(run.setup, nextGame(run)).filter((t) => t !== undefined);
  const now = run.going && tries.length ? [`Now: ${tries.map(nameOfTry).join(' v ')}`] : [];
  if (!s.games) return [run.going ? of : 'No games yet', ...now];
  const won = s.games - s.draws;
  const HOW: Record<string, string> = { objective: 'by objective', annihilation: 'by destroying', rout: 'by breaking', turnLimit: 'out of time' };
  return [
    ...names.map((n, i) => `${n}: ${s.won[i]} won, ${s.share[i].toFixed(0)}%`),
    `${s.games} of ${all} played, ${s.draws} drawn, ${s.turns.toFixed(1)} turns`,
    ...now,
    ...(won && !tries.length ? [`Won by whoever moved first: ${s.firstWon} of ${won}`] : []),
    ...(run.retold?.length ? [`Strategy changed during game ${run.retold.map((g) => g + 1).join(', ')}`] : []),
    Object.entries(s.how).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${HOW[k] ?? k} ${n}`).join(', '),
  ];
}

/** Start, Pause and Reset, at the bottom of the side panel whichever of its pages is open. */
export class ArenaButtons {
  readonly box: Phaser.GameObjects.Container;
  private row: Phaser.GameObjects.Container;

  constructor(private scene: Phaser.Scene, private host: Host) {
    // over every page, and under what is opened over the panel
    this.box = scene.add.container(0, 0).setDepth(48.7).setVisible(false).setName('arena buttons');
    const back = scene.add.rectangle(PANEL_X + 9, GAME_H - 60, PANEL_W - 18, 48, 0xfffdf0).setOrigin(0).setInteractive();
    this.row = scene.add.container(0, 0);
    this.box.add([back, this.row]);
    this.draw();
  }

  draw() {
    this.row.removeAll(true);
    const { going } = this.host.run();
    const third = (W - 12) / 3;
    const [at, h] = [GAME_H - 52, 36];
    const waits = going && this.host.paused();
    const go = makeButton(this.scene, X, at, third + 16, h, 'Start battle', () => this.host.start(), { fontSize: 13, look: going ? undefined : 'gold' });
    const pause = makeButton(this.scene, X + third + 22, at, third - 8, h, waits ? 'Resume' : 'Pause', () => this.host.pause(), { fontSize: 13, look: waits ? 'gold' : undefined });
    const reset = makeButton(this.scene, X + 2 * third + 20, at, third - 8, h, 'Reset', () => this.host.reset(), { fontSize: 13 });
    go.setEnabled(!going);
    pause.setEnabled(going);
    this.row.add([go, pause, reset]);
  }
}

export class ArenaPage {
  readonly box: Phaser.GameObjects.Container;
  private page: Phaser.GameObjects.Container;
  private y = 0;
  private high = ROWS.usual;

  constructor(private scene: Phaser.Scene, private host: Host, private about: 'arena' | 'traits') {
    this.box = scene.add.container(0, 0).setDepth(48.5).setVisible(false).setName(`${about} page`);
    const back = scene.add.rectangle(PANEL_X + 9, TOP, PANEL_W - 18, GAME_H - 12 - TOP, 0xfffdf0).setOrigin(0).setInteractive();
    this.page = scene.add.container(0, 0);
    this.box.add([back, this.page]);
    this.draw();
  }

  show(on: boolean) {
    if (this.box.visible && !on) this.host.help.hide();
    this.box.setVisible(on);
  }

  draw() {
    this.host.help.hide();
    this.page.removeAll(true);
    this.y = TOP + 2;
    if (this.about === 'traits') this.drawTraits();
    else this.drawSetup();
  }

  /** What both commanders are like, a level at a time. */
  private drawTraits() {
    const { setup, going } = this.host.run();
    const scenario = this.host.scenario();
    const change = (i: 0 | 1, to: Army) => this.host.change({ ...setup, armies: setup.armies.map((a, n) => (n === i ? to : a)) as [Army, Army] });
    for (const i of [0, 1] as const) {
      const mine = setup.armies[i];
      const [now, real] = [levelsOf(mine), ratedAs(mine.chief)];
      const top = this.heading(sideIn(scenario, SIDES[i]).name, makeSideFlag(this.scene, SIDES[i], 0, 0, peopleOf(scenario, SIDES[i])));
      this.beside(top, nameOf(mine.chief), 'Opens his page.', this.host.page(mine.chief));
      for (const t of TRAIT_IDS) {
        const idle = t === 'courage' || t === 'tenacity';
        const step = (by: 1 | -1) => change(i, withLevel(mine, t, by));
        this.row(TRAITS[t].name, now[t] === real[t] ? `${now[t]}` : `${now[t]} (really ${real[t]})`, { turn: step, help: `${TRAITS[t].tip}${idle ? '\n\nHe is not on the map in the arena, so this does not count here.' : ''}`, locked: going, wide: 124, quiet: idle });
      }
      const back = makeButton(this.scene, X, this.y + 4, W, 26, 'As the game has him', () => change(i, { ...mine, levels: undefined }), { fontSize: 13 });
      back.setEnabled(!going && !!mine.levels);
      this.page.add(back);
      this.y += 40;
    }
    this.line('Changes count in the arena only.', '#55607f');
    if (going) this.line('Reset, and you can change them again.', '#55607f');
  }

  private drawSetup() {
    const run = this.host.run();
    const { setup } = run;
    const scenario = this.host.scenario();
    const set = (part: Partial<Setup>) => this.host.change({ ...setup, ...part });
    const locked = run.going;
    const army = (i: 0 | 1, part: Partial<Army>) => set({ armies: setup.armies.map((a, n) => (n === i ? { ...a, ...part } : a)) as [Army, Army] });
    this.high = setup.mirror ? ROWS.usual : ROWS.more;
    const series = seriesOf(setup);
    for (const i of [0, 1] as const) {
      const mine = setup.armies[i];
      const top = this.heading(sideIn(scenario, SIDES[i]).name, makeSideFlag(this.scene, SIDES[i], 0, 0, peopleOf(scenario, SIDES[i])));
      if (!locked) this.beside(top, 'Pick another', 'Picks another commander.', () => this.host.pick(i));
      const his = `${nameOf(mine.chief)}${mine.levels ? ' *' : ''}`;
      const page = this.host.page(mine.chief);
      this.row('Commander', his, { go: page, help: `${page ? 'Click to open his page.\n\n' : ''}${traitLines(levelsOf(mine))}\n\nThe Traits tab can change them.`, locked: !page });
      const goes = this.host.strategy(i);
      const says = (id?: string) => {
        const name = STRATEGIES.find((s) => s.id === id)?.name ?? 'none';
        return name[0].toUpperCase() + name.slice(1);
      };
      const many = series[i]?.length;
      const shown = many && (!locked || setup.speed === 'hidden');
      const told = !this.host.canTell() || (locked && !!many);
      const none = mine.opening === NO_STRATEGY && !!mine.only;
      const cannot = !none && mine.opening && goes !== mine.opening && !locked;
      this.row('Strategy', shown ? `All ${many}, one by one` : none ? 'No strategy' : cannot ? `${says(mine.opening)} (cannot)` : mine.opening || locked ? `${says(goes)}${this.host.idle(i) ? ' (not now)' : ''}` : `${says(goes)} (his own)`, {
        go: () => this.host.pickStrategy(i),
        help: many ? `He goes through these, ${setup.games} ${setup.games === 1 ? 'game' : 'games'} with each: his own choice, no strategy, and then by name the ${many - 2} that he can begin with as the armies stand now. He keeps to each of them in all of its games.${locked ? '' : '\n\nClick to tell him one of them instead.'}` : none ? 'Nobody has a part in any plan: every unit goes by the simple rules. Good to measure a strategy by.' : cannot ? `There is nothing to do this with here, so he begins with this instead: ${says(goes)}.` : `${mine.opening ? 'You told him to begin with this. Without the box below he may go over to another later.' : 'What he would pick himself, as the armies stand now.'}${!locked ? '\n\nClick to tell him what to begin with.' : this.host.canTell() ? '\n\nClick to tell him something else, from his next move on.' : '\n\nPause, and you can tell him something else.'}`,
        locked: told,
      });
      // (who goes through all of them keeps to each: in that place is the order then)
      if (many) this.tick('Randomize order', !!mine.mixed, () => army(i, { mixed: mine.mixed ? undefined : true }), 'The strategies come in an order of their own in each run, and not by name. With a number for the luck it is the same order every time.', locked, 'left');
      else this.tick("Can't switch", !!mine.only, () => this.host.tell(i, { only: !mine.only }), 'He keeps to the strategy he begins with, whoever picked it, in every game. When it has run its course he begins it again. On a turn on which it cannot be done ("not now") everybody fights by the simple rules, and he tries again on the next.', !this.host.canTell(), 'left');
      this.tick('All strategies', !!many, () => army(i, many ? { all: undefined, mixed: undefined } : { all: true, opening: undefined, only: undefined }), 'He plays the number of games below with his own choice, then as many with no strategy, and then with every strategy that can be done here, one after the other. A table says how each of them did. If both commanders do it, every strategy meets every other, a round robin, which takes very many games.', locked, 'right');
      const goals = Object.keys(GOALS) as Goal[];
      this.row('Goal', GOALS[mine.goal].name, { turn: (by) => army(i, { goal: turnedTo(goals, mine.goal, by), places: {} }), help: GOALS[mine.goal].help, locked });
      // mirrored, both want as much
      const both = (part: Partial<Army>) => set({ armies: setup.armies.map((a, n) => (n === i || setup.mirror ? { ...a, ...part } : a)) as [Army, Army] });
      if (mine.goal === 'flag') this.row('To take it', `${mine.points} points`, { turn: (by) => both({ points: turnedTo(POINTS, mine.points, by) }), help: 'The capture points of the flag he wants. A unit on it takes off as many a turn as it has health, so 200 are two turns for a whole unit.', locked });
      if (mine.goal === 'unit') this.row('Its health', `${mine.health}`, { turn: (by) => both({ health: turnedTo(HEALTHS, mine.health, by) }), help: 'How much health the marked unit that he has to beat begins with.', locked });
      if (i === 1 && setup.mirror) continue;
      const units = unitsOf(setup, i);
      const shapes = Object.keys(FORMATIONS);
      this.row('Formation', `${FORMATIONS[units.formation].name}${Object.keys(units.places).length ? ' *' : ''}`, { turn: (by) => army(i, { formation: turnedTo(shapes, units.formation, by), places: {} }), help: `${FORMATIONS[units.formation].help}${Object.keys(units.places).length ? '\n\n* You moved some of it.' : ''}`, locked });
      const whose = peopleIn(units);
      this.row('Army', `${whose.name}${whose.mixed ? ' *' : ''}`, { go: () => this.host.pickPeople(i), help: 'Whose army it is. Picking another puts its units on the lines below, as many of each as now. Every line can still be changed to any kind of any era. * means that it was.', locked });
      units.groups.forEach((g, k) => {
        const put = (part: Partial<typeof g>) => army(i, { groups: units.groups.map((o, n) => (n === k ? { ...o, ...part } : o)), places: {} });
        this.unitRow(UNIT_STATS[g.kind].label, g.n, () => this.host.pickKind(i, k), (by) => put({ n: Math.max(0, Math.min(MOST_OF_A_KIND, g.n + by)) }), locked);
      });
    }
    this.copier(setup, this.heading('Games'));
    this.tick('Mirror', setup.mirror, () => set({ mirror: !setup.mirror, armies: setup.mirror ? [setup.armies[0], { ...unitsOf(setup, 1) }] : setup.armies }), 'The second army has the same units in the same places as the first, and its flag too. Without it each army is set up by itself.', locked, 'left');
    this.tick('Change ends', setup.swap, () => set({ swap: !setup.swap }), 'They change ends after every game.', locked, 'right');
    const grounds = Object.keys(GROUNDS);
    this.row('Ground', GROUNDS[setup.ground].name, { turn: (by) => set({ ...tidy(setup), ground: turnedTo(grounds, setup.ground, by) }), help: 'The same from both ends.', locked });
    const firsts = ['turns', 0, 1] as const;
    this.row('First to move', setup.first === 'turns' ? 'Each in turn' : sideIn(scenario, SIDES[setup.first]).name, { turn: (by) => set({ first: turnedTo(firsts, setup.first, by) }), help: 'Moving first can decide a battle between equals, so they take turns at it unless you say otherwise.', locked });
    this.tick('Armies can break', setup.breaks, () => set({ breaks: !setup.breaks }), 'An army flees when less than a fifth of it is left, as in other battles. Without it they fight to the last unit.', locked);
    this.row('Turns at most', `${setup.turns}`, { turn: (by) => set({ turns: turnedTo(TURNS, setup.turns, by) }), help: 'A game that lasts longer is a draw.', locked });
    this.row('Luck', setup.seed ? `Number ${setup.seed}` : 'Always new', { turn: (by) => set({ seed: (setup.seed + by + 100) % 100 }), help: 'With a number, the same setup plays the same games every time, blow for blow. Another number is other luck.', locked });
    this.row('Number of games', gamesOf(setup) === setup.games ? `${setup.games}` : `${setup.games} each, ${gamesOf(setup)} in all`, { turn: (by) => set({ games: turnedTo(GAMES, setup.games, by) }), help: 'How many games Start battle plays, one after another.', locked });
    const speeds = Object.keys(SPEEDS) as Setup['speed'][];
    this.row('Speed', SPEEDS[setup.speed][0], { turn: (by) => set({ speed: turnedTo(speeds, setup.speed, by) }), help: SPEEDS[setup.speed][1], locked });

    const score = this.heading('Score');
    if (series.some(Boolean) && run.results.length) this.beside(score, 'By strategy', 'How every strategy has done so far.', () => this.host.table());
    const names = SIDES.map((s) => sideIn(scenario, s).name);
    for (const line of scoreLines(run, names)) this.line(line);
    if (!run.going && !run.results.length) this.line(isMoved(setup) ? 'Reset puts everybody back in formation.' : 'Drag units and flags to other tiles. Click Reset twice for the usual setup.', '#55607f');
  }

  /** A band with a heading. Returns where its top is. */
  private heading(says: string, flag?: Phaser.GameObjects.GameObject): number {
    const t = this.scene.add.text(X + (flag ? 26 : 4), this.y + 9, says, { ...lettering(14, 'bold'), color: INK }).setOrigin(0, 0.5);
    this.page.add([this.scene.add.rectangle(PANEL_X + 10, this.y, PANEL_W - 20, 18, 0xdbe5fb).setOrigin(0), t]);
    if (flag) this.page.add(this.scene.add.container(X + 3, this.y + 2, [flag]).setScale(0.55));
    this.y += 20;
    return this.y - 20;
  }

  /** At the right end of a heading: what opens something, in blue, or only words if there is nothing to open. */
  private beside(y: number, says: string, help: string, go?: () => void) {
    const t = this.scene.add.text(X + W - 4, y + 9, says, { ...lettering(13), color: go ? '#1c4fa3' : '#55607f' }).setOrigin(1, 0.5);
    t.setScale(Math.min(1, 150 / t.width));
    this.page.add(t);
    if (!go) return;
    const was = this.y;
    this.y = y;
    this.zone(X + W - 8 - t.displayWidth, t.displayWidth + 8, `arena: ${says}`, go, t, help);
    this.y = was;
  }

  /** At the right end of a heading: the address of this setup, to keep or to give away. */
  private copier(setup: Setup, y: number) {
    const t = this.scene.add.text(X + W - 4, y + 9, 'Copy link', { ...lettering(13), color: '#1c4fa3' }).setOrigin(1, 0.5);
    this.page.add(t);
    const was = this.y;
    this.y = y;
    this.zone(X + W - 84, 84, 'arena: Copy link', () => {
      const address = new URL(arenaLink(setup), location.href.split(/[?#]/)[0]).href;
      // where the browser will not copy, it shows the address, to copy by hand
      const failed = () => void window.prompt('Copy this address:', address);
      if (!navigator.clipboard) return failed();
      void navigator.clipboard.writeText(address).then(() => t.active && t.setText('Copied'), failed);
    }, t, 'Copies an address that opens the arena set up like this: commanders and their traits, strategies, units and where they stand, goals, luck and games. Keep it, or give it to somebody.');
    this.y = was;
  }

  private line(says: string, color = INK) {
    const t = this.scene.add.text(X + 4, this.y, says, { ...lettering(13), color });
    this.page.add(t.setScale(Math.min(1, (W - 8) / t.width)));
    this.y += 15;
  }

  /** A zone that does something when it is clicked, and says what it is about when it is pointed at. */
  private zone(x: number, w: number, name: string, go: (() => void) | null, lit: Phaser.GameObjects.Text, help = '') {
    const { scene, y, high } = this;
    const z = scene.add.zone(x, y, w, high).setOrigin(0).setInteractive({ useHandCursor: !!go }).setName(name);
    const color = lit.style.color as string;
    onPoint(z, () => {
      if (go) lit.setColor('#b4500a');
      if (help && !touching()) this.host.help.show(PANEL_X - 24, y + high / 2, 'left', help);
    }, () => {
      lit.setColor(color);
      this.host.help.hide();
    });
    z.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      go?.();
    });
    this.page.add(z);
  }

  private words(x: number, says: string, room: number, end = 0, color = INK) {
    const t = this.scene.add.text(x, this.y + this.high / 2, says, { ...lettering(13), color }).setOrigin(end, 0.5);
    this.page.add(t.setScale(Math.min(1, room / Math.max(1, t.width))));
    return t;
  }

  /** What it is on the left, and what it is set to on the right, with an arrow on either side to turn it. */
  private row(label: string, value: string, { turn, go, help, locked, wide = 104, quiet = false }: { turn?: (by: 1 | -1) => void; go?: () => void; help: string; locked: boolean; wide?: number; quiet?: boolean }) {
    const from = X + wide;
    const name = this.words(X + 4, label, wide - 6, 0, quiet ? '#55607f' : INK);
    this.zone(X, wide, `arena: ${label}`, null, name, help);
    const ink = locked || quiet ? '#55607f' : go ? '#1c4fa3' : INK;
    const mid = this.words((from + X + W) / 2, value, X + W - from - (turn ? 40 : 4), 0.5, ink);
    if (turn && !locked) {
      this.zone(from + 20, X + W - from - 40, `arena: ${label} next`, () => turn(1), mid, help);
      this.zone(from, 20, `arena: ${label} <`, () => turn(-1), this.words(from + 10, '<', 20, 0.5), help);
      this.zone(X + W - 20, 20, `arena: ${label} >`, () => turn(1), this.words(X + W - 10, '>', 20, 0.5), help);
    } else this.zone(from, X + W - from, `arena: ${label} pick`, locked ? null : (go ?? null), mid, help);
    this.y += this.high;
  }

  /** A kind of unit and how many of them. */
  private unitRow(kind: string, n: number, pick: () => void, more: (by: 1 | -1) => void, locked: boolean) {
    const split = X + W - 76;
    const ink = locked || !n ? '#55607f' : '#1c4fa3';
    const name = this.words(X + 20, kind, split - X - 24, 0, ink);
    const count = this.words(split + 40, `${n}`, 30, 0.5, locked || !n ? '#55607f' : INK);
    this.zone(X, split - X, `arena: ${kind} pick`, locked ? null : pick, name, `The kind of unit.${locked ? '' : ' Click to pick another, of any era.'}`);
    const help = 'How many of them there are.';
    if (!locked) {
      this.zone(split + 6, 24, `arena: fewer ${kind}`, () => more(-1), this.words(split + 18, '−', 20, 0.5), help);
      this.zone(split + 50, 24, `arena: more ${kind}`, () => more(1), this.words(split + 62, '+', 20, 0.5), help);
    } else this.zone(split + 30, 20, `arena: ${kind} count`, null, count, help);
    this.y += this.high;
  }

  private tick(label: string, on: boolean, flip: () => void, help: string, locked: boolean, half?: 'left' | 'right') {
    const [x, w] = half ? [half === 'left' ? X : X + W / 2 + 6, W / 2 - 6] : [X, W];
    const name = this.words(x + 4, label, w - 30, 0, locked ? '#55607f' : INK);
    const mark = icon(this.scene, on ? 'ticked' : 'box', x + w - 12, this.y + this.high / 2)?.setScale(0.6) ?? this.words(x + w - 4, on ? 'on' : 'off', 30, 1);
    this.page.add(mark);
    this.zone(x, w, `arena: ${label}`, locked ? null : flip, name, help);
    if (half !== 'left') this.y += this.high;
  }
}

/** Everybody who can lead an army in the arena, in a box over the map. */
export const chiefBox = (scene: Phaser.Scene, now: string, done: (id?: string) => void): Phaser.GameObjects.Container =>
  pickBox(scene, 'Who commands?', arenaChiefs(), 5, now, done, (id) => traitLines(ratedAs(id)).replaceAll('\n', '  ·  '));

/** The strategies an army can begin with, by name, and before them whatever its commander picks ('' then), and none. */
export const strategyBox = (scene: Phaser.Scene, list: { id: string; name: string; tag: string }[], might: Set<string>, now: string | undefined, done: (id?: string) => void): Phaser.GameObjects.Container =>
  pickBox(scene, 'What does he go by?  (★ he might pick it himself)', [
    { id: '', name: 'His own choice' }, { id: NO_STRATEGY, name: 'No strategy' },
    ...[...list].sort((a, b) => a.name.localeCompare(b.name)).map((s) => ({ ...s, name: might.has(s.id) ? `★ ${s.name}` : s.name })),
  ], 3, now ?? '', done, (id) => id === NO_STRATEGY ? 'Every unit goes by the simple rules, for the whole battle.' : STRATEGY_TIPS[id] ?? 'He picks what fits the ground and both armies best.');

/** Every army there has been, those of each era under its name. */
export const peopleBox = (scene: Phaser.Scene, now: string, done: (id?: string) => void): Phaser.GameObjects.Container =>
  pickBox(scene, 'Whose army?', [...new Set(peoples().map((p) => p.era))].flatMap((era) => [{ name: era }, ...peoples().filter((p) => p.era === era).map(({ id, name }) => ({ id, name }))]), 4, now, done, (id) =>
    [...new Set(peoples().find((p) => p.id === id)?.kinds.map((k) => UNIT_STATS[k].label))].join(', '));

/** Every kind that can fight here, those of each era under its name. */
export const kindBox = (scene: Phaser.Scene, now: UnitType, done: (id?: string) => void): Phaser.GameObjects.Container =>
  pickBox(scene, 'Which units?', kindsByEra().flatMap(({ era, types }) => [{ name: era }, ...types.map((id) => ({ id, name: UNIT_STATS[id].label }))]), 4, now, done, (id) => {
    const { move, maxRange, description } = UNIT_STATS[id as UnitType];
    return `Moves ${move}, range ${maxRange}. ${description}`;
  });

/** Over the map when the last game has been played, until it is closed: how they all went. */
export function overBox(scene: Phaser.Scene, run: Run, names: string[], again: () => void): Phaser.GameObjects.Container {
  const layer = scene.add.container(0, 0);
  const n = run.results.length;
  const lines = scoreLines(run, names);
  const [w, h] = [460, 130 + lines.length * 22];
  const [x, y] = [Math.round((PANEL_X - w) / 2), MAP_Y + 70];
  const wall = scene.add.zone(x, y, w, h).setOrigin(0).setInteractive();
  wall.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => ev.stopPropagation());
  layer.add([dialogPanel(scene, x, y, w, h), wall, plaque(scene, x + w / 2, y, n === 1 ? 'The battle is over' : n === 2 ? 'Both games are over' : `All ${n} games are over`, 'brown', { size: 22, centered: true })]);
  lines.forEach((says, i) => {
    const t = scene.add.text(x + w / 2, y + 46 + i * 22, says, { ...lettering(16, i ? '' : 'bold'), color: INK }).setOrigin(0.5);
    layer.add(t.setScale(Math.min(1, (w - 40) / t.width)));
  });
  layer.add([
    makeButton(scene, x + w / 2 - 160, y + h - 62, 150, 42, 'Play again', again, { fontSize: 17 }),
    makeButton(scene, x + w / 2 + 10, y + h - 62, 150, 42, 'Close', () => layer.destroy(), { fontSize: 17 }),
  ]);
  return layer;
}

/**
 * Over the map: how every strategy did for whoever goes through all of them. If both do, it is the table of a round robin: the first army's strategies
 * down the side, the other's across the top, and in each square what the first made of it, out of 100. Otherwise it is one list, the best first.
 * It is drawn as one picture, which a thousand squares need. `fill` brings it up to date while games are played.
 */
export function triedBox(scene: Phaser.Scene, run: Run, names: string[], again: () => void, close: () => void): { box: Phaser.GameObjects.Container; fill: () => void } {
  const box = scene.add.container(0, 0);
  const { lists: [one, two] } = tableOf(run);
  const both = !!one && !!two;
  const list = (one ?? two)!;
  const [x, y, w] = [14, MAP_Y + 12, PANEL_X - 28];
  const room = GAME_H - y - 8;
  const top = both ? 132 : 24;
  const rows = both ? one.length + 1 : Math.ceil(list.length / 2);
  const rh = Math.min(both ? 18 : 24, Math.floor((room - 98 - top) / rows));
  const [cw, ch] = [w - 36, top + rows * rh];
  const h = 98 + ch;
  const wall = scene.add.zone(x, y, w, h).setOrigin(0).setInteractive();
  wall.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => ev.stopPropagation());
  box.add([dialogPanel(scene, x, y, w, h), wall, plaque(scene, x + w / 2, y, both ? 'Round robin' : `${names[one ? 0 : 1]} with every strategy`, 'brown', { size: 20, centered: true })]);
  const key = 'arena-table';
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const SHARP = 2;
  const sheet = scene.textures.createCanvas(key, cw * SHARP, ch * SHARP)!;
  const ctx = sheet.getContext();
  const write = (says: string, px: number, py: number, size: number, align: CanvasTextAlign = 'left', bold = false, most = Infinity) => {
    const { fontFamily, fontSize, fontStyle } = lettering(size, bold ? 'bold' : '');
    ctx.font = `${fontStyle} ${fontSize} ${fontFamily}`;
    ctx.fillStyle = INK;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(says, px, py, Math.min(most, 1e4));
  };
  // blue above an even score and orange below it, the deeper the farther from it; the number says it as well
  const shade = (share: number) => (share >= 50 ? `rgba(28, 79, 163, ${((share - 50) / 50) * 0.5})` : `rgba(214, 110, 20, ${((50 - share) / 50) * 0.5})`);
  const side = 168;
  const square = both ? (cw - side - 44) / two.length : 0;
  const size = Math.min(14, rh - 1);
  let squares: { a: Tried; b: Tried; pair?: Tried }[][] = [];
  const fill = () => {
    const { lists, pairs } = tableOf(run);
    ctx.setTransform(SHARP, 0, 0, SHARP, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    if (both) {
      const [down, across] = lists as [Tried[], Tried[]];
      squares = down.map((a) => across.map((b) => ({ a, b, pair: pairs.get(pairOf(a.id, b.id)) })));
      const cell = (share: number | null | undefined, px: number, py: number, wide: number) => {
        if (share === null || share === undefined) return;
        ctx.fillStyle = shade(share);
        ctx.fillRect(px, py, wide - 1, rh - 1);
        write(share.toFixed(0), px + wide / 2, py + rh / 2, size, 'center', false, wide - 1);
      };
      write(`${names[0]}, down`, 2, top - 26, 14, 'left', true, side - 6);
      write(`${names[1]}, across`, 2, top - 10, 14, 'left', true, side - 6);
      across.forEach((b, c) => {
        ctx.save();
        ctx.translate(side + (c + 0.5) * square, top - 4);
        ctx.rotate(-Math.PI / 2);
        write(b.name, 0, 0, Math.min(13, square - 1), 'left', false, top - 6);
        ctx.restore();
      });
      write('All', cw - 22, top - 10, 14, 'center', true);
      down.forEach((a, r) => {
        const py = top + r * rh;
        write(a.name, 2, py + rh / 2, size, 'left', false, side - 6);
        across.forEach((_, c) => cell(squares[r][c].pair?.share, side + c * square, py, square));
        cell(a.share, cw - 42, py, 40);
      });
      // what the other made of all his games, under each of his
      const py = top + down.length * rh;
      write(`All of ${names[1]}'s`, 2, py + rh / 2, size, 'left', true, side - 6);
      across.forEach((b, c) => cell(b.share, side + c * square, py, square));
    } else {
      const half = cw / 2;
      (lists[0] ?? lists[1])!.forEach((s, n) => {
        const [c, r] = [Math.floor(n / rows), n % rows];
        const [px, py] = [c * half + (c ? 14 : 2), top + r * rh + rh / 2];
        write(s.name, px, py, size, 'left', false, half - 200);
        const end = (c + 1) * half - 14;
        if (s.share === null) return write('-', end, py, size, 'right');
        [s.won, s.lost, s.drawn].forEach((v, k) => write(`${v}`, end - 138 + k * 46, py, size, 'right'));
        write(`${s.share.toFixed(0)}%`, end, py, size, 'right', true);
      });
      for (const end of [half - 14, 2 * half - 14]) ['Won', 'Lost', 'Drawn', ''].forEach((s, k) => write(s, end - 138 + k * 46, 10, 13, 'right', true));
    }
    sheet.refresh();
  };
  fill();
  const at = y + h - 50;
  const picture = scene.add.image(x + 18, y + 32, key).setOrigin(0).setScale(1 / SHARP);
  const about = scene.add.text(x + 20, at + 20, both ? 'Point at a square to read it.' : '', { ...lettering(14), color: INK }).setOrigin(0, 0.5).setWordWrapWidth(w - 500);
  wall.on('pointermove', (_p: Phaser.Input.Pointer, px: number, py: number) => {
    const [c, r] = [Math.floor((px - 18 - side) / square), Math.floor((py - 32 - top) / rh)];
    const s = squares[r]?.[c];
    if (!s) return;
    const { won, lost, drawn } = s.pair ?? { won: 0, lost: 0, drawn: 0 };
    about.setText(`${s.a.name} v ${s.b.name}: ${won} won, ${lost} lost, ${drawn} drawn`);
  });
  const copy = makeButton(scene, x + w - 308, at, 140, 38, 'Copy', () => {
    const text = tableText(run, names);
    const failed = () => void window.prompt('Copy this:', text);
    if (!navigator.clipboard) return failed();
    void navigator.clipboard.writeText(text).catch(failed);
  }, { fontSize: 16 });
  const more = makeButton(scene, x + w - 456, at, 140, 38, 'Play again', again, { fontSize: 16 });
  more.setEnabled(!run.going);
  box.add([picture, about, more, copy, makeButton(scene, x + w - 160, at, 140, 38, 'Close', close, { fontSize: 16 })]);
  return { box, fill };
}

function pickBox(scene: Phaser.Scene, title: string, list: { id?: string; name: string; tag?: string }[], columns: number, now: string, done: (id?: string) => void, aboutIt: (id: string) => string): Phaser.GameObjects.Container {
  const layer = scene.add.container(0, 0);
  const shade = scene.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 0.55).setOrigin(0).setInteractive();
  const stop = (ev: Phaser.Types.Input.EventData) => ev.stopPropagation();
  shade.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
    stop(ev);
    done();
  });
  const [x, y, w, h] = [60, 30, GAME_W - 120, GAME_H - 60];
  const board = dialogPanel(scene, x, y, w, h);
  const wall = scene.add.zone(x, y, w, h).setOrigin(0).setInteractive();
  wall.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => stop(ev));
  layer.add([shade, board, wall, plaque(scene, GAME_W / 2, y, title, 'brown', { size: 24, centered: true })]);
  const rows = Math.ceil(list.length / columns);
  const [cw, rh] = [(w - 48) / columns, Math.min(28, (h - 130) / rows)];
  const about = scene.add.text(x + 28, y + h - 46, '', { ...lettering(14), color: INK }).setOrigin(0, 0.5).setWordWrapWidth(w - 220);
  const tell = (id: string) => about.setText(aboutIt(id));
  tell(now);
  list.forEach((c, i) => {
    const [cx, cy] = [x + 24 + Math.floor(i / rows) * cw, y + 48 + (i % rows) * rh];
    const { id } = c;
    if (id === undefined) return void layer.add(scene.add.text(cx + 2, cy + (rh - 3) / 2, c.name, { ...lettering(15, 'bold'), color: INK }).setOrigin(0, 0.5));
    const back = scene.add.rectangle(cx, cy, cw - 8, rh - 3, c.id === now ? 0xffd84a : 0xd9e2f7, c.id === now ? 1 : 0.5).setOrigin(0).setInteractive({ useHandCursor: true }).setName(`pick ${id}`);
    const t = scene.add.text(cx + 8, cy + (rh - 3) / 2, c.name, { ...lettering(14, c.id === now ? 'bold' : ''), color: INK }).setOrigin(0, 0.5);
    const tag = c.tag ? scene.add.text(cx + cw - 16, cy + (rh - 3) / 2, c.tag, { ...lettering(12), color: '#55607f' }).setOrigin(1, 0.5) : null;
    t.setScale(Math.min(1, (cw - 22 - (tag ? tag.width + 8 : 0)) / t.width));
    onPoint(back, () => { t.setColor('#b4500a'); tell(id); }, () => { t.setColor(INK); tell(now); });
    back.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      stop(ev);
      done(id);
    });
    layer.add(tag ? [back, t, tag] : [back, t]);
  });
  layer.add([about, makeButton(scene, x + w - 160, y + h - 66, 132, 42, 'Cancel', () => done(), { fontSize: 17 })]);
  return layer;
}
