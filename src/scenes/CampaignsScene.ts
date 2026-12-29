import { toColumn, wayOut } from '../ui/wayOut';
import * as Phaser from 'phaser';
import { withChoices } from '@setting/scenario/formationNames';
import { linkNames } from '../ui/links';
import { popPage } from '../ui/personPopup';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { campaignOf, chooseCampaign, getCampaign, lockedBy, LOSS_POINTS, marching, nextBattle, nextPlan, openBattles, openIn, planSide, restartWar, standing, startCampaign, takeUpWar, theaterOf, victories, warSoFar, warStep, WIN_POINTS, type Campaign } from '../campaign';
import type { Side } from '../engine/types';
import { battlesIn, planOf, plansFor, spanOf, WAR, WAR_ORDER, type Plan } from '../war/campaigns';
import { HANDOVERS } from '@setting/scenario/openings';
import { notOffered } from '@setting/scenario/openPlans';
import { starsIn, wonOrLost } from '../medals';
import { unfinishedBattle } from '../saves';
import { dropBattle } from './resume';
import { playOpening } from '../ui/interlude';
import { drawBackdrop, drawHeading } from '../ui/menu';
import { addAudioControls, MENU_OPTIONS } from '../ui/musicToggle';
import { campaignPages, showPapers } from '../ui/newspaper';
import { phoneBar, phoneScreen, PHONE_BOTTOM, PHONE_TOP, type PhoneScreen } from '../ui/phoneMenu';
import { getAdvanced, getAnnihilation, watchRules } from '../ui/settings';
import { INK, INK_NUM, lettering, SIDE_COLORS } from '../ui/theme';
import { campaignState, fought } from '../ui/campaignWords';
import { drawTimeline } from '../ui/timeline';
import { onTap } from '../ui/touch';
import { drawWarMap, loadMaps, MAP_H, MAP_W, MARKER_FRAME, MARKERS_KEY, MARKERS_URL, type MapMarker, type MarkerState } from '../ui/warMap';
import { makeButton, markButton, panel } from '../ui/widgets';
import { onAction, type Heard } from '../ui/controls';
import { SIDES, SIDE, otherSide, sideIn, tabOf } from '../engine/sides';
import { FIRST, forBoth, sidesWith, sidesWithIn } from '../engine/sides';

const GREY = '#55607f';
/** Whether a campaign can't be begun: not offered for now, or waiting for an earlier one. */
const closed = (plan: string): boolean => notOffered(plan) || !!lockedBy(plan);
const LIST = { x: 30, y: 80, w: 324, h: 560 };
const BOX = { x: 366, y: 80, w: 884, h: 560 };
/** The map, and beside it the facts. */
const MAP = { x: BOX.x + 16, y: BOX.y + 50 };
const SIDE_X = MAP.x + MAP_W + 14;
/** `order` is for the whole war only: its campaigns one after another. */
const TABS = { order: 'In order', map: 'The map', timeline: 'Timeline', battles: 'Battles' } as const;
type Tab = keyof typeof TABS;

/** A side's campaigns as the list has them: only those on offer. */
const listed = (side: Side): Plan[] => plansFor(side);

/** The campaign to show for a side when none was asked for: the next in its story, or else the first in its list. */
const firstOf = (side: Side): string => nextPlan(side) ?? listed(side)[0]?.id ?? WAR;

/** A campaign as it stands. The whole war is made up of `side`'s campaigns. */
const progressOf = (plan: string, side: Side): Campaign | null => (plan === WAR ? warSoFar(side) : campaignOf(plan));

/** How far a campaign has got, in a few words. */
function stateOf(plan: Plan, side: Side): string {
  if (plan.id === WAR && warSoFar(side)) {
    const step = warStep(side);
    if (step) return `Campaign ${step.at} of ${WAR_ORDER[side].length}`;
  }
  const after = lockedBy(plan.id);
  const c = progressOf(plan.id, side);
  const winner = c && !nextBattle(c) ? standing(c).winner : undefined;
  const over = !c || winner === undefined ? null : !c.side ? 'Finished' : !winner ? 'Finished, a draw' : winner === c.side ? '★ Finished, won' : '✕ Finished, lost';
  return campaignState({ lockedAfter: after && `${planOf(after).army} ${planOf(after).numeral}`.trim(), begun: !!c, over });
}

/** Choose a campaign: the list, and for each a map with the battles fought and the next one (in gray while it is locked), or the timeline of them all. */
export class CampaignsScene extends Phaser.Scene {
  private picked = WAR;
  /** Whose campaigns are listed. */
  private side: Side = FIRST;
  private tab: Tab = 'map';
  private page: Phaser.GameObjects.GameObject[] = [];
  private lens: Phaser.Cameras.Scene2D.Camera | null = null;
  private phone: PhoneScreen | null = null;
  /** On a phone the list and a campaign each have the whole screen: whether it is the campaign. */
  private opened = false;
  private started = false;
  /** Starting the whole war over has been clicked once, and asks for a second click. */
  private sure = false;
  private optionsOpen: () => boolean = () => false;
  private openOptions = () => {};

  constructor() {
    super('campaigns');
  }

  preload() {
    loadMaps(this);
    if (!this.textures.exists(MARKERS_KEY)) this.load.spritesheet(MARKERS_KEY, MARKERS_URL, { frameWidth: MARKER_FRAME, frameHeight: MARKER_FRAME });
  }

  /** `goOn`: the whole war goes on at once with its next campaign. */
  create(data?: { plan?: string; side?: Side; opened?: boolean; tab?: Tab; goOn?: boolean }) {
    this.page = [];
    this.lens = null;
    this.started = false;
    this.sure = false;
    this.opened = data?.opened ?? !!data?.plan;
    this.tab = data?.tab ?? 'map';
    const now = getCampaign();
    this.side = data?.side ?? (data?.plan ? planOf(data.plan).side : null) ?? planSide(now);
    const asked = data?.plan && !notOffered(data.plan) ? data.plan : null;
    this.picked = asked ?? (now && nextBattle(now) && !notOffered(now.plan) && planSide(now) === this.side ? now.plan : (marching()?.side === this.side ? WAR : firstOf(this.side)));
    if (this.picked === WAR && !data?.tab) this.tab = 'order';
    const phone = (this.phone = phoneScreen(this, () => ({ plan: this.picked, side: this.side, opened: this.opened, tab: this.tab })));
    drawBackdrop(this, phone);
    if (!phone) drawHeading(this, 'Campaigns');
    music.play('campaign');
    const options = addAudioControls(this, MENU_OPTIONS.x, MENU_OPTIONS.y, MENU_OPTIONS.x - 16, 18, () => sfx.speak('Forward, march!', { pitch: 120, size: 1, speed: 1.1, rough: 0.3, seed: 0 }), undefined, { size: MENU_OPTIONS, button: !phone });
    this.optionsOpen = options;
    this.openOptions = () => options.toggle(0, 0);
    const unwatch = watchRules(() => this.draw(phone));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      sfx.hush();
      unwatch();
    });
    const leave = () => toColumn(this, 'play');
    if (!phone) wayOut(this, LIST.x);
    onAction(this, 'back', () => {
      if (this.started) return;
      if (phone && (this.opened || this.tab === 'timeline')) this.go(phone, { opened: false, tab: 'map' });
      else leave();
    });
    const step = (by: number) => (ev: Heard) => {
      ev.preventDefault(); // or the page scrolls as well
      const plans = listed(this.side);
      const i = Phaser.Math.Clamp(plans.findIndex((p) => p.id === this.picked) + by, 0, plans.length - 1);
      if (!phone && !this.started && plans[i].id !== this.picked) this.go(phone, { plan: plans[i].id });
    };
    onAction(this, 'up', step(-1));
    onAction(this, 'down', step(1));
    this.draw(phone);
    if (data?.goOn) void this.goOn();
  }

  update() {
    this.lens?.setVisible(!this.started && !this.optionsOpen());
  }

  private go(phone: PhoneScreen | null, to: { plan?: string; opened?: boolean; tab?: Tab }) {
    // after this click has run its course: the page under it is about to go
    this.time.delayedCall(0, () => {
      const was = this.picked;
      this.picked = to.plan ?? this.picked;
      this.opened = to.opened ?? this.opened;
      this.tab = to.tab ?? this.tab;
      // the whole war opens on its campaigns, and nothing else has that page
      if (this.picked === WAR ? was !== WAR && this.tab === 'map' && !phone : this.tab === 'order') this.tab = this.picked === WAR ? 'order' : 'map';
      this.sure = false;
      this.draw(phone);
    });
  }

  /** Go over to the other side's campaigns: to the one being played, if it is among them, or the next in its story. */
  private turnTo(phone: PhoneScreen | null, side: Side) {
    if (side === this.side) return;
    const now = getCampaign();
    this.side = side;
    this.go(phone, { plan: now && nextBattle(now) && !notOffered(now.plan) && planSide(now) === side ? now.plan : firstOf(side) });
  }

  /** The two tabs over the list. The one shown has a gold frame. */
  private sideTabs(phone: PhoneScreen | null, x: number, y: number, w: number, h: number) {
    const gap = phone ? 20 : 8;
    const each = (w - gap) / 2;
    SIDES.forEach((side, i) => {
      const at = x + i * (each + gap);
      makeButton(this, at, y, each, h, tabOf(side), () => this.turnTo(phone, side), { look: SIDE[side].look, fontSize: phone ? 26 : 15 });
      if (side === this.side) markButton(this.add.graphics(), at, y, each, h);
    });
  }

  private draw(phone: PhoneScreen | null) {
    for (const o of this.page) o.destroy();
    if (this.lens) this.cameras.remove(this.lens);
    this.lens = null;
    const before = new Set(this.children.list);
    if (!phone) this.drawDesktop();
    else if (this.opened) this.drawPhoneCampaign(phone);
    else if (this.tab === 'timeline') this.drawPhoneTimeline(phone);
    else this.drawPhoneList(phone);
    this.page = this.children.list.filter((o) => !before.has(o));
  }

  private text(x: number, y: number, text: string, size: number, color = INK, style = '') {
    return this.add.text(x, y, text, { ...lettering(size, style), color, lineSpacing: 3 });
  }

  /** One campaign in the list: its name, when it was, and how far it has got. */
  private row(plan: Plan, x: number, y: number, w: number, h: number, size: number, pick: () => void) {
    const picked = plan.id === this.picked;
    const locked = closed(plan.id);
    const plain = 0xd9e2f7;
    const fill = (over: boolean) => box.setFillStyle(picked ? 0xffd84a : over ? 0xfff0a0 : plain, picked || over ? 1 : 0.55);
    const box = this.add.rectangle(x, y, w, h).setOrigin(0).setInteractive({ useHandCursor: true });
    fill(false);
    if (picked) box.setStrokeStyle(2, INK_NUM);
    box.on('pointerover', () => fill(true)).on('pointerout', () => fill(false));
    onTap(box, () => {
      sfx.play((s, t) => s.beep(t));
      pick();
    });
    // the battles fought, of all it has: 1/7, and 0/8 before it is begun
    const battles = battlesIn(plan.id);
    const c = progressOf(plan.id, this.side);
    const count = fought(battles.filter((b) => c?.results[b.id]).length, battles.length);
    const name = this.text(x + 10, y + h * 0.31, `${plan.name} (${count})`, size, locked ? GREY : INK, 'bold').setOrigin(0, 0.5);
    name.setScale(Math.min(1, (w - 20) / name.width));
    const says = this.text(x + 10, y + h * 0.72, `${spanOf(plan.id)}  ·  ${stateOf(plan, this.side)}`, size * 0.8, GREY).setOrigin(0, 0.5);
    says.setScale(Math.min(1, (w - 20) / says.width));
  }

  /** The battles on the map: those fought, and those that can be fought next. All of them with the option for it. */
  private drawMap(x: number, y: number) {
    const c = progressOf(this.picked, this.side);
    const step = this.picked === WAR ? warStep(this.side)?.plan : this.picked;
    const now = step ? campaignOf(step) : null;
    const locked = closed(this.picked);
    const all = getAdvanced().includes('allbattles');
    const mine = battlesIn(this.picked);
    const open = locked || !step ? [] : now ? openBattles(now) : openIn(step, {});
    const parts = this.picked === WAR ? WAR_ORDER[this.side].map(campaignOf) : [c];
    const markers: MapMarker[] = mine.flatMap((b) => {
      const winner = c?.results[b.id]?.winner;
      const state: MarkerState = winner ?? (open.includes(b) ? 'open' : 'closed');
      if (state === 'closed' && !all && !(locked && b === mine[0])) return []; // a locked campaign shows where it begins
      // in the whole war each campaign has its own rules, which the stars depend on
      const own = parts.find((p) => p?.results[b.id]) ?? c;
      const says = winner ? (c.side ? wonOrLost(own ?? c, b.id) : `★ ${sideIn(planOf(this.picked), winner).name} victory`) : state === 'open' ? 'Can be fought next' : locked && b === mine[0] ? 'Begins here, once it is open' : 'To come';
      return [{ id: b.id, label: `${b.title}, ${b.date}\n${says}`, state, stars: own ? starsIn(own, b.id) ?? 0 : 0, theater: theaterOf(b), last: !!winner && (now ?? c).order.at(-1) === b.id }];
    });
    const routes = parts.flatMap((p) => (p ? (['East', 'West'] as const).map((t) => p.order.filter((id) => theaterOf(mine.find((b) => b.id === id)!) === t)) : []));
    drawWarMap(this, x, y, markers, routes, this.lens ?? undefined, { key: `${this.picked}:${c?.order.length ?? '-'}:list`, ids: planOf(this.picked).battles, map: planOf(this.picked).map });
  }

  /** When it was, how many battles, and how it stands. */
  private facts(): string[] {
    const c = progressOf(this.picked, this.side);
    const mine = battlesIn(this.picked);
    const out = [spanOf(this.picked), `${mine.length} ${mine.length === 1 ? 'battle' : 'battles'}`];
    if (!c) return [...out, `A win is worth ${WIN_POINTS} points and a loss ${LOSS_POINTS}.`];
    const { points } = standing(c);
    const fought = mine.filter((b) => c.results[b.id]).length;
    out.push(!fought ? 'None fought yet' : `${fought} fought${c.side ? `: ${victories(c, c.side)} won,\u00a0${fought - victories(c, c.side)}\u00a0lost` : ''}`);
    if (fought) out.push(`Points: ${sidesWithIn(planOf(this.picked), (s) => points[s])}`);
    const next = nextBattle(c);
    if (this.picked !== WAR && next && openBattles(c).length === 1) out.push(`Next: ${next.title}`);
    return out;
  }

  /** What can be done with the campaign: carry on, or begin it as one side, or watch. */
  private actions(): { label: string; look?: 'gold' | 'blue' | 'red'; go: () => void }[] {
    if (notOffered(this.picked)) return [];
    if (this.picked === WAR) return this.warActions();
    if (lockedBy(this.picked)) return [];
    const c = campaignOf(this.picked);
    if (c)
      return [
        {
          label: nextBattle(c) ? 'Continue this campaign' : 'See the results',
          look: 'gold',
          go: () => {
            music.unlock();
            chooseCampaign(this.picked);
            this.scene.start('campaign');
          },
        },
      ];
    return [
      ...SIDES.filter((s) => planOf(this.picked).side !== otherSide(s)).map((s) => ({ label: `Lead the ${sideIn(planOf(this.picked), s).cause}`, look: SIDE[s].look, go: () => void this.begin(s) })),
      { label: 'Watch the computer', go: () => void this.begin(null) },
    ];
  }

  /** The same for the whole war: carry on, or begin it, or fight it all again. */
  private warActions(): ReturnType<CampaignsScene['actions']> {
    const side = this.side;
    const begun = !!warSoFar(side) || marching()?.side === side;
    const lead = (label: string, look: 'gold' | 'blue' | 'red' | undefined, as: boolean) => ({
      label,
      look,
      go: () => {
        takeUpWar(side, as);
        void this.goOn();
      },
    });
    return !warStep(side)
      ? [{
          label: this.sure ? 'Erase all its campaigns?' : 'Start the war over',
          look: this.sure ? ('red' as const) : undefined,
          go: () => {
            if (this.sure) {
              const waiting = unfinishedBattle(this);
              if (waiting?.campaign && WAR_ORDER[side].includes(waiting.plan)) dropBattle(this); // it belongs to the old war
              restartWar(side);
            }
            const sure = !this.sure;
            this.time.delayedCall(0, () => {
              this.sure = sure;
              this.draw(this.phone);
            });
          },
        }]
      : begun
        ? [lead('Continue the war', 'gold', marching()?.side === side ? marching()!.lead : true)]
        : [lead(`Lead the ${SIDE[side].cause}`, SIDE[side].look, true), lead('Watch the computer', undefined, false)];
  }

  /** The whole war goes on, with the campaign that it has come to. */
  private async goOn() {
    const war = marching();
    const step = war && warStep(war.side);
    if (!step || this.started) return;
    if (!campaignOf(step.plan)) return this.begin(war.lead ? war.side : null, step.plan, step.at > 1);
    music.unlock();
    chooseCampaign(step.plan);
    this.scene.start('campaign');
  }

  /** Begin a campaign, with its opening. `handover`: in the whole war, the scene that leads to it from the one before. */
  private async begin(side: Side | null, plan = this.picked, handover = false) {
    if (this.started) return;
    this.started = true;
    music.unlock();
    startCampaign(plan, side, getAnnihilation(), getAdvanced());
    // the news of Fort Sumter, or of what the other armies have been doing
    const news = await campaignPages(this, plan, side, 'To the war');
    if (!this.scene.isActive()) return;
    await playOpening(this, plan, this.phone, news ? 'Read the news' : 'To the war', handover ? HANDOVERS[plan] : undefined);
    if (!this.scene.isActive()) return;
    if (news) await showPapers(this, news);
    this.scene.start('campaign');
  }

  private drawDesktop() {
    panel(this, LIST.x, LIST.y, LIST.w, LIST.h);
    const plans = listed(this.side);
    const top = LIST.y + 54;
    const rowH = Math.min(48, (LIST.h - 68) / plans.length);
    this.sideTabs(null, LIST.x + 17, LIST.y + 15, LIST.w - 34, 30);
    plans.forEach((p, i) => this.row(p, LIST.x + 14, top + i * rowH, LIST.w - 28, rowH - 4, 16, () => this.go(null, { plan: p.id })));

    panel(this, BOX.x, BOX.y, BOX.w, BOX.h);
    (Object.keys(TABS) as Tab[]).filter((tab) => tab !== 'order' || this.picked === WAR).forEach((tab, n) => makeButton(this, MAP.x + n * 130, BOX.y + 11, 122, 32, TABS[tab], () => this.go(null, { tab }), { look: tab === this.tab ? 'gold' : 'cream', fontSize: 15 }));
    const plan = planOf(this.picked);
    const right = BOX.x + BOX.w - 18;
    const name = this.text(right, BOX.y + 27, plan.name, 24, INK, 'bold').setOrigin(1, 0.5);
    name.setScale(Math.min(1, (BOX.w - 34 - (this.picked === WAR ? 4 : 3) * 130 - 8) / name.width));
    if (this.tab === 'map') {
      this.drawMap(MAP.x, MAP.y);
      this.text(SIDE_X, MAP.y, this.facts().join('\n\n'), 16).setWordWrapWidth(right - SIDE_X);
    } else if (this.tab === 'order') this.drawOrder(MAP.x, MAP.y, BOX.w - 34, MAP_H, 16, (id) => this.go(null, { plan: id }));
    else if (this.tab === 'battles') this.drawBattles(MAP.x, MAP.y, BOX.w - 34, MAP_H, 18);
    else drawTimeline(this, MAP.x, MAP.y, BOX.w - 34, MAP_H, this.side, this.picked, (id) => this.go(null, { plan: id }));

    const under = MAP.y + MAP_H + 9;
    const y = BOX.y + BOX.h - 60;
    const about = this.text(MAP.x, under, withChoices(plan.about, null), 16).setWordWrapWidth(BOX.w - 34);
    // a long one in smaller letters, so that it ends above the buttons (tests/campaignText.test.ts has how long it may be)
    for (const size of [15, 14, 13]) if (under + about.height > y - 2) about.setFontSize(lettering(size).fontSize);
    linkNames(this, this.add.container(0, 0), about, null, (p) => popPage(this, p));
    const after = lockedBy(this.picked);
    const shut = after && `Locked: this opens once you have finished ${planOf(after).name}.`;
    if (shut) this.text(BOX.x + BOX.w / 2, y + 22, shut, 18, GREY, 'bold').setOrigin(0.5);
    const actions = this.actions();
    const gap = 12;
    const w = Math.min(320, (BOX.w - 34 - gap * (actions.length - 1)) / Math.max(1, actions.length));
    const x0 = BOX.x + (BOX.w - actions.length * w - (actions.length - 1) * gap) / 2;
    actions.forEach((a, i) => makeButton(this, x0 + i * (w + gap), y, w, 46, a.label, a.go, { look: a.look, fontSize: 19 }));
  }

  /** The whole war: how it stands, and its campaigns one after another. A click on one goes to it. */
  private drawOrder(x: number, y: number, w: number, h: number, size: number, pick: (id: string) => void) {
    const order = WAR_ORDER[this.side];
    const step = warStep(this.side);
    const war = warSoFar(this.side);
    const finished = order.filter((id) => campaignOf(id) && !nextBattle(campaignOf(id)!)).length;
    const { points, winner } = war ? standing(war) : { points: forBoth(() => 0), winner: null };
    const top = step
      ? `${finished} of ${order.length} campaigns finished${war ? `.  Points: ${sidesWith((s) => points[s])}` : ''}`
      : `${winner ? `The ${SIDE[winner].cause} wins the war` : 'The war is a draw'}.  Points: ${sidesWith((s) => points[s])}`;
    this.text(x + 4, y, top, size * 1.1, INK, 'bold');
    const head = size * 2;
    const rowH = (h - head) / order.length;
    order.forEach((id, i) => {
      const plan = planOf(id);
      const c = campaignOf(id);
      const mine = battlesIn(id);
      const here = step?.plan === id && !notOffered(WAR);
      const over = !!c && !nextBattle(c);
      const cy = y + head + (i + 0.5) * rowH;
      const box = this.add.rectangle(x, y + head + i * rowH, w, rowH - 3, here ? 0xffd84a : 0xd9e2f7, here ? 1 : 0.55).setOrigin(0).setInteractive({ useHandCursor: true });
      box.on('pointerover', () => box.setStrokeStyle(2, INK_NUM)).on('pointerout', () => box.setStrokeStyle());
      onTap(box, () => {
        sfx.play((s, t) => s.beep(t));
        pick(id);
      });
      const cell = (at: number, words: string, room: number, color = INK, style = '') => {
        const t = this.text(x + at * w, cy - 1, words, size, color, style).setOrigin(0, 0.5);
        t.setScale(Math.min(1, (room * w) / Math.max(1, t.width)));
      };
      let says = here && !c ? '▶ Next' : (here ? '▶ ' : '') + campaignState({ lockedAfter: lockedBy(id) && '', begun: !!c });
      if (over) {
        const end = standing(c);
        const score = `${end.points[this.side]} to ${end.points[otherSide(this.side)]}`;
        says = !end.winner ? `Draw, ${score}` : `${end.winner === this.side ? '★ Won' : '✕ Lost'}, ${score}`;
      }
      const faint = here || c ? INK : GREY;
      cell(0.012, `${i + 1}`, 0.03, faint, 'bold');
      cell(0.05, plan.name, 0.34, faint, 'bold');
      cell(0.41, spanOf(id), 0.24, faint);
      cell(0.67, fought(mine.filter((b) => c?.results[b.id]).length, mine.length), 0.07, faint);
      cell(0.76, says, 0.23, faint, 'bold');
    });
  }

  /** Every battle of the campaign, by date, with how it ended or whether it can be fought next. The whole war's take three columns. */
  private drawBattles(x: number, y: number, w: number, h: number, size: number) {
    const mine = battlesIn(this.picked);
    const c = progressOf(this.picked, this.side);
    const step = this.picked === WAR ? warStep(this.side)?.plan : this.picked;
    const now = step ? campaignOf(step) : null;
    const open = !step || closed(this.picked) ? [] : now ? openBattles(now) : openIn(step, {});
    const cols = mine.length > 20 ? 3 : 1;
    const rows = Math.ceil(mine.length / cols);
    const colW = w / cols;
    const rowH = Math.min(size * 2.4, h / rows);
    const small = Math.min(size, rowH * 0.62);
    mine.forEach((b, i) => {
      const left = x + Math.floor(i / rows) * colW;
      const top = y + (i % rows) * rowH;
      const winner = c?.results[b.id]?.winner;
      const next = open.includes(b);
      this.add.rectangle(left, top, colW - (cols > 1 ? 6 : 0), rowH - 2, next ? 0xffd84a : 0xd9e2f7, next ? 1 : 0.55).setOrigin(0);
      const color = closed(this.picked) ? GREY : INK;
      const cell = (at: number, words: string, room: number, style = '') => {
        const t = this.text(left + at * colW, top + rowH / 2 - 1, words, small, color, style).setOrigin(0, 0.5);
        t.setScale(Math.min(1, (room * colW) / Math.max(1, t.width)));
      };
      const mark = !winner ? (next ? '▶' : '') : winner === (c.side ?? FIRST) ? '★' : '✕';
      if (cols > 1) {
        cell(0.02, `${i + 1}`, 0.08);
        cell(0.11, b.title, 0.76, 'bold');
        cell(0.89, mark, 0.07, 'bold');
        return;
      }
      const says = winner ? (c.side ? (winner === c.side ? '★ Won' : '✕ Lost') : `★ ${sideIn(planOf(this.picked), winner).name} victory`) : next ? '▶ Can be fought next' : '';
      cell(0.015, `${i + 1}`, 0.04, 'bold');
      cell(0.06, b.title, 0.36, 'bold');
      cell(0.44, b.date, 0.29);
      cell(0.75, says, 0.23, 'bold');
    });
  }

  private bar(phone: PhoneScreen, title: string, back: { label: string; go: () => void }, tab?: { label: string; go: () => void }) {
    phoneBar(this, phone, title, { label: back.label, w: 240, picture: 'back', go: back.go }, [...(tab ? [{ label: tab.label, w: 200, look: 'gold' as const, go: tab.go }] : []), { label: 'Options', w: 232, picture: 'gear', go: () => this.openOptions() }]);
  }

  private drawPhoneList(phone: PhoneScreen) {
    this.bar(phone, 'Campaigns', { label: 'Menu', go: () => toColumn(this, 'play') }, { label: 'Timeline', go: () => this.go(phone, { tab: 'timeline' }) });
    const x = phone.left + 10;
    const w = phone.w - 20;
    const h = PHONE_BOTTOM - PHONE_TOP;
    panel(this, x, PHONE_TOP, w, h);
    // down the left column, then the right
    const plans = listed(this.side);
    const rows = Math.ceil(plans.length / 2);
    const tabs = 80;
    // a tablet has the room for taller rows: down to the foot of the page
    const rowH = Math.min(130, (h - 28 - tabs) / rows);
    const cell = (w - 32) / 2;
    // both over the left column: one over each, they would look like the headings of the two
    this.sideTabs(phone, x + 16, PHONE_TOP + 16, cell - 10, 66);
    this.text(x + 16 + cell + 10, PHONE_TOP + 49, `${tabOf(this.side)}: ${plans.length} ${plans.length === 1 ? 'campaign' : 'campaigns'}`, 26, SIDE_COLORS[this.side].css, 'bold').setOrigin(0, 0.5);
    plans.forEach((p, i) => this.row(p, x + 16 + Math.floor(i / rows) * cell, PHONE_TOP + 14 + tabs + (i % rows) * rowH, cell - 10, rowH - 9, 26, () => this.go(phone, { plan: p.id, opened: true })));
  }

  private drawPhoneTimeline(phone: PhoneScreen) {
    this.bar(phone, 'Timeline', { label: 'Campaigns', go: () => this.go(phone, { tab: 'map' }) });
    const x = phone.left + 10;
    panel(this, x, PHONE_TOP, phone.w - 20, PHONE_BOTTOM - PHONE_TOP);
    drawTimeline(this, x + 16, PHONE_TOP + 16, phone.w - 52, PHONE_BOTTOM - PHONE_TOP - 30, this.side, this.picked, (id) => this.go(phone, { plan: id, opened: true }), 1.6);
  }

  private drawPhoneCampaign(phone: PhoneScreen) {
    const plan = planOf(this.picked);
    this.bar(phone, plan.name, { label: this.tab !== 'timeline' ? 'Campaigns' : 'Timeline', go: () => this.go(phone, { opened: false }) }, this.tab === 'battles' ? { label: this.picked === WAR ? TABS.order : TABS.map, go: () => this.go(phone, { tab: 'map' }) } : { label: TABS.battles, go: () => this.go(phone, { tab: 'battles' }) });
    const SW = 460;
    const FAR = 3000; // the map is drawn off the screen, and looked at through a camera that enlarges it
    const x = phone.left + 10;
    const w = phone.w - SW - 30;
    const h = PHONE_BOTTOM - PHONE_TOP;
    const zoom = Math.min((w - 20) / MAP_W, (h - 20) / MAP_H);
    panel(this, x, PHONE_TOP, w, h);
    const mw = Math.round(MAP_W * zoom);
    const mh = Math.round(MAP_H * zoom);
    if (this.tab === 'battles') this.drawBattles(x + 16, PHONE_TOP + 14, w - 32, h - 28, 27);
    else if (this.picked === WAR) this.drawOrder(x + 16, PHONE_TOP + 14, w - 32, h - 24, 24, (id) => this.go(phone, { plan: id }));
    else {
      this.lens = this.cameras.add(x - phone.left + (w - mw) / 2, PHONE_TOP + (h - mh) / 2, mw, mh).setZoom(zoom).centerOn(MAP_W / 2, FAR + MAP_H / 2);
      this.drawMap(0, FAR);
    }

    const sx = phone.right - SW - 10;
    panel(this, sx, PHONE_TOP, SW, h);
    const actions = this.actions();
    const after = lockedBy(this.picked);
    const [span, count, ...rest] = this.facts();
    const words = [`${span}, ${count}`, withChoices(plan.about, null), ...rest, ...(after ? [`Locked: this opens once you have finished ${planOf(after).name}.`] : [])].join('\n\n');
    const room = h - 36 - actions.length * 88;
    const t = this.text(sx + 24, PHONE_TOP + 20, words, 25).setWordWrapWidth(SW - 48);
    for (const size of [24, 23, 22, 21, 20, 19, 18]) if (t.height > room) t.setFontSize(lettering(size).fontSize);
    linkNames(this, this.add.container(0, 0), t, null, (p) => popPage(this, p));
    actions.forEach((a, i) => makeButton(this, sx + 20, PHONE_BOTTOM - 14 - (actions.length - i) * 88 + 8, SW - 40, 78, a.label, a.go, { look: a.look, fontSize: 25 }));
  }
}
