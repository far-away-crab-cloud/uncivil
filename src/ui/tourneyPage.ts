// The Tournament page of the arena's side panel, and its cross table over the map, which fills while the games are played. Who meets whom is in
// war/tourney.ts.

import * as Phaser from 'phaser';
import { TRAIT_IDS, TRAITS } from '../engine/manner';
import { NO_STRATEGY } from '../engine/strategies';
import { type Army, GOALS, type Goal, GROUNDS, nameOfTry, POINTS, type Setup } from '../war/arena';
import { crossText, type Entrant, entrantsOf, erasOf, type Field, FIELDS, GAMES_A_PAIR, gamesIn, isDone, type Kind, KINDS, newTourney, type Plan, playedIn, rankingOf, roundNow, ROUNDS, roundsOf, selfCheck, selfShare, shareOf, type Tourney, usesIn } from '../war/tourney';
import { changeOf, dayOf, type Past, signed } from '../war/kept';
import { ArenaPage, HEAD, type Host, nameOfArenaChief, pickBox, progressBar, markChange, shadeOf, type TableDoes, tableButtons, turnedTo, TURNS } from './arenaPage';
import { strategyTipOf } from './strategyTips';
import { dialogPanel, makeButton, plaque } from './widgets';
import { GAME_H, INK, lettering, MAP_Y, PANEL_X } from './theme';

/** What the page needs, besides what the arena's pages have. */
export interface TourneyHost extends Host {
  plan(): Plan;
  setPlan(plan: Plan): void;
  tourney(): Tourney | null;
  playing(): boolean;
  /** Ask who meets all the others, over the map. */
  pickOne(list: Entrant[]): void;
  cross(): void;
  /** Ask for a file with a tournament that was saved. */
  restoreCup(): void;
}

export class TourneyPage extends ArenaPage {
  constructor(scene: Phaser.Scene, private cup: TourneyHost) {
    super(scene, cup, 'tourney');
  }

  protected override fill() {
    const { cup } = this;
    const { setup } = cup.run();
    const plan = cup.plan();
    const on = cup.tourney();
    const locked = !!on || cup.run().going;
    const put = (part: Partial<Plan>) => cup.setPlan({ ...plan, ...part });
    const army = (part: Partial<Army>) => cup.change({ ...setup, armies: [{ ...setup.armies[0], ...part }, setup.armies[1]] });
    const list = on?.entrants ?? entrantsOf(plan, setup);

    this.heading('Tournament');
    const fields = Object.keys(FIELDS) as Field[];
    this.row('Compare', FIELDS[plan.what].name, { turn: (by) => put({ what: turnedTo(fields, plan.what, by), one: undefined, era: undefined }), help: `${FIELDS[plan.what].help} All else is the same for both.`, locked });
    if (plan.what === 'levels') {
      const trait = plan.trait ?? TRAIT_IDS[0];
      this.row('Trait', TRAITS[trait].name, { turn: (by) => put({ trait: turnedTo(TRAIT_IDS, trait, by) }), help: TRAITS[trait].tip, locked });
    }
    const eras = erasOf(plan.what);
    if (eras.length) this.row('From', plan.era ?? 'All eras', { turn: (by) => put({ era: turnedTo(['', ...eras], plan.era ?? '', by) || undefined, one: undefined }), help: 'Everybody, or only those of one era.', locked });
    const kinds = Object.keys(KINDS) as Kind[];
    this.row('Kind', KINDS[plan.kind].name, { turn: (by) => put({ kind: turnedTo(kinds, plan.kind, by) }), help: KINDS[plan.kind].help, locked });
    if (plan.kind === 'one') this.row('The one', (list.find((e) => e.id === plan.one) ?? list[0]).name, { go: () => cup.pickOne(list), help: 'Who meets each of the others.', locked });
    if (plan.kind === 'swiss') this.row('Rounds', `${plan.rounds}`, { turn: (by) => put({ rounds: turnedTo(ROUNDS, plan.rounds, by) }), help: 'How many others everybody meets. About 7 rounds find the best of 100, and more tell the next ones apart.', locked });
    this.row('Games a pair', `${plan.games}`, { turn: (by) => put({ games: turnedTo(GAMES_A_PAIR, plan.games, by) }), help: 'How many games two play when they meet. They change ends and take turns at moving first. With few games luck decides much.', locked });
    this.tick('Play self', !!plan.self, () => put({ self: !plan.self || undefined }), 'Everybody also plays himself, once. It does not count in the ranking. The numbers are what the first army made, and should be near 50. Whoever is further off than luck explains has a ! on his row.', locked);
    const counted = on ?? newTourney({ ...plan, one: list.some((e) => e.id === plan.one) ? plan.one : undefined }, setup, list);
    this.line(`${list.length} take part: ${gamesIn(counted)} games`, '#55607f');

    this.heading('The same for both');
    const one = on?.setup.armies[0] ?? setup.armies[0];
    const { ground, turns, breaks } = on?.setup ?? setup;
    if (plan.what !== 'chiefs') this.row('Commander', nameOfArenaChief(one.chief), { go: () => cup.pick(0), help: 'Who leads both armies. With Medium nothing depends on a man.', locked });
    if (plan.what !== 'strategies') this.row('Strategy', one.opening && one.only ? nameOfTry(one.opening) : 'Free to choose', { go: () => cup.pickStrategy(0), help: `What both go by. ${one.opening && one.only ? strategyTipOf(one.opening) : 'Each picks what fits, and may change it. For one that both keep to, pick it and tick Can\'t switch on the Arena page.'}`, locked });
    this.row('Units', one.groups.filter((g) => g.n).map((g) => g.n).join(' + '), { help: 'The units of the first army. They are set on the Arena page.', locked: true });
    const goals = Object.keys(GOALS) as Goal[];
    this.row('Goal', GOALS[one.goal].name, { turn: (by) => army({ goal: turnedTo(goals, one.goal, by) }), help: GOALS[one.goal].help, locked });
    if (one.goal === 'flag') this.row('To take it', `${one.points} points`, { turn: (by) => army({ points: turnedTo(POINTS, one.points, by) }), help: 'How many capture points the flag has.', locked });
    const grounds = Object.keys(GROUNDS);
    this.row('Ground', GROUNDS[ground].name, { turn: (by) => cup.change({ ...setup, ground: turnedTo(grounds, ground, by) }), help: 'What the field is like.', locked });
    this.row('Turns at most', `${turns}`, { turn: (by) => cup.change({ ...setup, turns: turnedTo(TURNS, turns, by) }), help: 'If nobody has won by then it is a draw.', locked });
    this.tick('Armies can break', breaks, () => cup.change({ ...setup, breaks: !breaks } satisfies Setup), 'An army breaks when less than a fifth of it is left. If not, it fights to the last unit.', locked);

    const top = this.heading('So far');
    if (!on) {
      this.beside(top, 'Restore a table', 'Opens a tournament that you saved as a file.', () => cup.restoreCup());
      return this.line('Nothing played yet');
    }
    this.beside(top, 'Cross table', 'Everybody against everybody, over the map.', () => cup.cross());
    const n = on.meetings.reduce((s, m) => s + playedIn(m), 0);
    this.line(isDone(on) ? `All ${n} games are over` : `${n} of ${gamesIn(on)} games${roundsOf(on) > 1 ? `, round ${roundNow(on)} of ${roundsOf(on)}` : ''}${cup.playing() ? '' : ': paused'}`);
    rankingOf(on).slice(0, 5).forEach((r, i) => { if (r.share !== null) this.line(`${i + 1}. ${r.name}: ${r.share.toFixed(0)}%`); });
    const self = selfShare(on);
    if (self) {
      const { all, flagged, enough } = selfCheck(on);
      this.line(`Against themselves: first army ${self.share.toFixed(0)}%`);
      this.line(`${all === null ? 'Not all played yet' : all ? '! More than luck' : 'Within luck'}. ${enough ? `Rows with a !: ${flagged.size}` : 'Too few games for a !'}`);
    }
    this.line('Reset, and you can change what is above.', '#55607f');
  }
}

/** Who meets all the others. */
export const oneBox = (scene: Phaser.Scene, list: Entrant[], now: string, done: (id?: string) => void): Phaser.GameObjects.Container =>
  pickBox(scene, 'Who meets all the others?', list, 5, now, done, (id) => (id === NO_STRATEGY ? '' : strategyTipOf(id)));

const SHARP = 2;
/**
 * The cross table, over the map: the best first, with what each made of each of the others, out of 100. The squares that are being played have a frame.
 * It is drawn as one picture, since a hundred commanders have ten thousand squares. More than fit are on further pages.
 */
export function crossBox(scene: Phaser.Scene, t: Tourney, playing: () => Set<number>, does: Omit<TableDoes, 'again'>, help: Host['help'], past: Past | null): { box: Phaser.GameObjects.Container; fill: () => void } {
  const box = scene.add.container(0, 0);
  const [x, y, w] = [10, MAP_Y + 12, PANEL_X - 40];
  const h = GAME_H - y - 8;
  const [cw, ch] = [w - 36, h - 66 - HEAD];
  const top = 20;
  const n = t.entrants.length;
  const rh = Math.max(13, Math.min(22, Math.floor((ch - top) / n)));
  const rows = Math.min(n, Math.floor((ch - top) / rh));
  const before = past?.lists[0] ?? null;
  const more = before ? 46 : 0;
  const side = 262 + more;
  const square = Math.min(30, (cw - side) / n);
  const wall = scene.add.zone(x, y, w, h).setOrigin(0).setInteractive();
  wall.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => ev.stopPropagation());
  box.add([dialogPanel(scene, x, y, w, h), wall, plaque(scene, x + w / 2, y, `${FIELDS[t.plan.what].name}: ${KINDS[t.plan.kind].name}`, 'brown', { size: 20, centered: true })]);
  const key = 'tourney-table';
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const sheet = scene.textures.createCanvas(key, cw * SHARP, ch * SHARP)!;
  const ctx = sheet.getContext();
  const size = Math.min(14, rh - 1);
  const write = (says: string, px: number, py: number, align: CanvasTextAlign = 'left', most = 1e4, big = size, bold = false) => {
    const { fontFamily, fontSize, fontStyle } = lettering(big, bold ? 'bold' : '');
    ctx.font = `${fontStyle} ${fontSize} ${fontFamily}`;
    ctx.fillStyle = INK;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(says, px, py, most);
  };
  let from = 0;
  let order: string[] = [];
  let odd = new Set<string>();
  let pairs = new Map<string, { points: number; games: number }>();
  const fill = () => {
    const ranks = rankingOf(t);
    order = ranks.map((r) => r.id);
    const now = playing();
    odd = selfCheck(t).flagged;
    pairs = new Map();
    const live = new Set<string>();
    t.meetings.forEach((m, i) => {
      const games = playedIn(m);
      if (now.has(i)) for (const k of [`${m.a} ${m.b}`, `${m.b} ${m.a}`]) live.add(k);
      if (!games) return;
      pairs.set(`${m.a} ${m.b}`, { points: m.won + m.drawn / 2, games });
      if (m.a !== m.b) pairs.set(`${m.b} ${m.a}`, { points: m.lost + m.drawn / 2, games });
    });
    ctx.setTransform(SHARP, 0, 0, SHARP, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    ['Points', '%', ...(before ? ['+/-'] : [])].forEach((s, i) => write(s, i > 1 ? side - 8 : side - more - 50 + i * 42, 9, 'right', 60, 12, true));
    const every = Math.ceil(18 / square);
    order.forEach((_, c) => { if (every === 1 || !((c + 1) % (every > 2 ? 10 : 2))) write(`${c + 1}`, side + (c + 0.5) * square, 9, 'center', 30, 12); });
    ranks.slice(from, from + rows).forEach((r, i) => {
      const py = top + i * rh;
      write(`${from + i + 1}`, 22, py + rh / 2, 'right');
      const end = side - more - 94;
      if (odd.has(r.id)) {
        ctx.fillStyle = '#ffd84a';
        ctx.fillRect(26, py, end - 26, rh - 1);
        write('!', end - 7, py + rh / 2, 'center', 12, size, true);
      }
      write(r.name, 30, py + rh / 2, 'left', end - (odd.has(r.id) ? 46 : 34));
      write(`${r.points}`, side - more - 50, py + rh / 2, 'right');
      if (r.share !== null) {
        ctx.fillStyle = shadeOf(r.share);
        ctx.fillRect(side - more - 38, py, 34, rh - 1);
      }
      write(r.share === null ? '-' : r.share.toFixed(0), side - more - 8, py + rh / 2, 'right', 40, size, true);
      const change = changeOf(r, before?.get(r.id));
      if (change) {
        markChange(ctx, change.by, side - 46, py, 42, rh - 1);
        write(signed(change.by), side - 8, py + rh / 2, 'right', 40, size, change.sure);
      }
      order.forEach((id, c) => {
        const px = side + c * square;
        const s = pairs.get(`${r.id} ${id}`);
        ctx.fillStyle = s ? shadeOf((100 * s.points) / s.games) : id === r.id ? '#55607f' : 'rgba(85, 96, 127, 0.07)';
        ctx.fillRect(px, py, square - 1, rh - 1);
        if (s && square >= 18) write(((100 * s.points) / s.games).toFixed(0), px + square / 2, py + rh / 2, 'center', square - 2);
        if (!live.has(`${r.id} ${id}`)) return;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(px + 0.5, py + 0.5, square - 2, rh - 2);
      });
    });
    sheet.refresh();
    bar.show(t.meetings.reduce((s, m) => s + playedIn(m), 0), gamesIn(t), roundsOf(t) > 1 ? `, round ${roundNow(t)} of ${roundsOf(t)}` : '');
  };
  const bar = progressBar(scene, x + 18, y + 27, w - 380);
  fill();
  const at = y + h - 50;
  const about = scene.add.text(x + 20, at + 20, `${before ? `+/- is against the one of ${dayOf(past!.when)}. In bold: more than luck.` : 'Point at a square to read it.'}${t.plan.kind === 'swiss' && n % 2 ? ' In each round one has nobody to meet, and gets the points.' : ''}${!t.plan.self ? '' : selfCheck(t).enough ? ' ! is for whoever is further from 50 against himself than luck explains.' : ` ${t.plan.games} games a pair are too few to tell whether somebody is even against himself.`}`, { ...lettering(14), color: INK }).setOrigin(0, 0.5).setWordWrapWidth(w - 400);
  const nameOf = (id: string) => t.entrants.find((e) => e.id === id)?.name ?? id;
  // who was free to choose: which strategies they were, beside the name
  let shown: string | undefined;
  const tell = (id: string | undefined, px: number, py: number) => {
    if (id === shown) return;
    shown = id;
    const own = id && odd.has(id) ? shareOf(t, id, id) : null;
    const says = id && [own && `! Against himself the first army made ${own.share.toFixed(0)}% of ${own.games} games. That is more than luck.`, usesIn(t, id)].filter(Boolean).join('\n');
    if (says) help.show(x + px + 24, y + py, 'right', says);
    else help.hide();
  };
  wall.on('pointerout', () => tell(undefined, 0, 0));
  wall.on('pointermove', (_p: Phaser.Input.Pointer, px: number, py: number) => {
    const [c, r] = [Math.floor((px - 18 - side) / square), Math.floor((py - HEAD - top) / rh)];
    const [a, b] = [order[from + r], order[c]];
    tell(c < 0 && r >= 0 && r < rows ? a : undefined, px, py);
    if (r < 0 || r >= rows || !a || !b) return;
    const s = pairs.get(`${a} ${b}`);
    if (a === b) {
      if (t.plan.self) about.setText(`${nameOf(a)} v ${nameOf(a)}: ${s ? `the first army made ${s.points} of ${s.games}` : 'not played'}`);
      return;
    }
    about.setText(`${nameOf(a)} v ${nameOf(b)}: ${s ? `${s.points} of ${s.games}` : 'not played'}`);
  });
  const turn = (by: number) => {
    from = Math.max(0, Math.min(n - rows, from + by * rows));
    fill();
  };
  box.add([scene.add.image(x + 18, y + HEAD, key).setOrigin(0).setScale(1 / SHARP), about, bar.box, ...tableButtons(scene, x + w - 18, y + 24, () => crossText(t), does), makeButton(scene, x + w - 150, at, 130, 38, 'Close', () => does.close(), { fontSize: 16 })]);
  if (rows < n) box.add([makeButton(scene, x + w - 370, at, 100, 38, 'Up', () => turn(-1), { fontSize: 16 }), makeButton(scene, x + w - 262, at, 100, 38, 'Down', () => turn(1), { fontSize: 16 })]);
  return { box, fill };
}
