import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { STRATEGIES } from '../engine/strategies';
import { onAction } from '../ui/controls';
import { drawBackdrop, drawHeading } from '../ui/menu';
import { addAudioControls, MENU_OPTIONS } from '../ui/musicToggle';
import { phoneBar, phoneScreen, PHONE_BOTTOM, PHONE_TOP, together, type PhoneScreen } from '../ui/phoneMenu';
import { formationId, takeShown, tellAddress } from '../screenLink';
import { FORMATIONS, peoples } from '../war/arena';
import { setGalleryArmy } from '../ui/settings';
import { armyName, armyShown, drawnUp, FORMATION_IDS, NATO } from '../ui/galleryArmy';
import { loadTroops } from '../ui/troops';
import { loadStage, playStrategy, showFormation, STAGE, type Troops } from '../ui/strategyStage';
import { STRATEGY_FILMS } from '../ui/strategyFilms';
import { STRATEGY_TIPS } from '../ui/strategyTips';
import { GAME_H, INK, lettering } from '../ui/theme';
import { onTap } from '../ui/touch';
import { toColumn, wayOut } from '../ui/wayOut';
import { makeButton, makeScrollbar, panel, type Scrollbar } from '../ui/widgets';

type Row = string | { id: string; name: string };
const titled = (name: string) => name[0].toUpperCase() + name.slice(1);
const those = (keeps: boolean): Row[] => STRATEGIES.filter((s) => (s.plan === 'keep') === keeps).map((s) => ({ id: s.id, name: titled(s.name) }));
/** A heading for each group, then its strategies. */
const PLANS: Row[] = ['To attack', ...those(false), 'To defend', ...those(true)];
const SHAPES: Row[] = FORMATION_IDS.map((id) => ({ id: formationId(id), name: FORMATIONS[id].name }));
/** Who can play them out: the symbols, then the armies of each era under its name. */
const armies = (): Row[] => [{ id: NATO, name: 'NATO symbols' }, ...[...new Set(peoples().map((p) => p.era))].flatMap((era): Row[] => [...(era ? [era] : []), ...peoples().filter((p) => p.era === era)])];
const idsIn = (rows: Row[]) => rows.flatMap((r) => (typeof r === 'string' ? [] : [r.id]));

const LIST = { x: 30, y: 76, w: 330, h: 568, row: 36, visible: 15 };
const PAGE = { x: 374, w: 876 };
const FAINT = '#55607f';
const RULE = 0x8a97bd;

/**
 * Every strategy a commander may choose, and on a second tab every formation: a list, and the chosen one in a sentence or two over a small
 * field, where it is played out, or drawn up. The soldiers are those of an army that the player picks from the same list.
 */
export class StrategiesScene extends Phaser.Scene {
  constructor() {
    super('strategies');
  }

  /** Kept while the game is open, so the screen comes back where it was left. */
  private tab: 'plans' | 'shapes' = 'plans';
  private open = { plans: idsIn(PLANS)[0], shapes: idsIn(SHAPES)[0] };
  /** While an army is picked, the list has those. */
  private picking = false;
  private troops: Troops | null = null;
  private top = 0;
  private phone: PhoneScreen | null = null;
  private at = LIST;
  private list: Phaser.GameObjects.Container | null = null;
  private page: Phaser.GameObjects.Container | null = null;
  private bar!: Scrollbar;
  private ready = false;
  /** Puts what is shown into the page's address. */
  private tell = () => {};

  create() {
    this.tell = () => {};
    const asked = takeShown('strategies')?.open;
    if (asked) {
      this.tab = idsIn(SHAPES).includes(asked) ? 'shapes' : 'plans';
      this.open[this.tab] = asked;
    }
    this.picking = false;
    this.troops = null;
    this.list = null;
    this.page = null;
    this.top = 0;
    this.ready = false;
    const phone = (this.phone = phoneScreen(this));
    const h = PHONE_BOTTOM - PHONE_TOP;
    const at = (this.at = phone ? { x: phone.left + 10, y: PHONE_TOP, w: 420, h, row: (h - 28) / 9, visible: 9 } : LIST);
    drawBackdrop(this, phone);
    if (!phone) drawHeading(this, 'Strategies');
    music.play('title');
    const options = addAudioControls(this, MENU_OPTIONS.x, MENU_OPTIONS.y, MENU_OPTIONS.x - 16, 18, () => sfx.speak('Fix bayonets!', { pitch: 120, size: 1, speed: 1.1, rough: 0.3, seed: 0 }), undefined, { size: MENU_OPTIONS, button: !phone });
    const tabs = ([['plans', 'Strategies'], ['shapes', 'Formations']] as const).map(([tab, label]) => ({
      label, w: 190, look: this.tab === tab ? ('gold' as const) : undefined,
      go: () => {
        if (this.tab === tab) return;
        this.tab = tab;
        this.scene.restart();
      },
    }));
    panel(this, at.x, at.y, at.w, at.h);
    if (phone) phoneBar(this, phone, 'Strategies', { label: 'Menu', w: 196, picture: 'back', go: () => toColumn(this, 'intel') }, [...tabs, { label: 'Options', w: 232, picture: 'gear', go: () => options.toggle(0, 0) }]);
    else {
      panel(this, PAGE.x, LIST.y, PAGE.w, LIST.h);
      wayOut(this);
      tabs.forEach((t, i) => makeButton(this, PAGE.x + i * 200, 20, t.w, 44, t.label, t.go, { look: t.look, fontSize: 19 }));
    }
    this.bar = makeScrollbar(this, at.x + at.w - (phone ? 50 : 42), at.y + 14, at.h - 28, {
      total: this.rows().length,
      visible: at.visible,
      drag: at.w,
      onScroll: (row) => {
        this.top = row;
        this.showList();
      },
    });
    const step = (by: number) => {
      const ids = idsIn(this.rows());
      this.choose(ids[(ids.indexOf(this.chosen()) + by + ids.length) % ids.length]);
    };
    onAction(this, 'up', () => step(-1));
    onAction(this, 'down', () => step(1));
    onAction(this, 'back', () => (this.picking ? this.pick(false) : toColumn(this, 'intel')));
    this.choose(this.chosen());
    this.tell = tellAddress(this, 'strategies', () => ({ open: this.open[this.tab] }));
    void loadStage(this).then(() => {
      if (!this.scene.isActive()) return;
      this.ready = true;
      void this.muster();
    });
  }

  private rows(): Row[] {
    return this.picking ? armies() : this.tab === 'plans' ? PLANS : SHAPES;
  }

  private chosen(): string {
    return this.picking ? armyShown() : this.open[this.tab];
  }

  /** Fetches the soldiers of the picked army, and shows the page with them. */
  private async muster() {
    const id = armyShown();
    const troops = await loadTroops(this, id);
    if (!this.scene.isActive() || id !== armyShown()) return;
    this.troops = troops;
    this.showPage();
  }

  /** Opens the list of armies in place of the other, or goes back from it. */
  private pick(on: boolean) {
    this.picking = on;
    this.bar.reset(this.rows().length);
    this.top = 0;
    this.choose(this.chosen());
  }

  private choose(id: string) {
    if (!this.picking) this.open[this.tab] = id;
    else if (id !== armyShown()) {
      setGalleryArmy(id);
      void this.muster();
    }
    const row = this.rows().findIndex((r) => typeof r !== 'string' && r.id === id);
    if (row < this.top) this.bar.scrollTo(row);
    else if (row >= this.top + this.at.visible) this.bar.scrollTo(row - this.at.visible + 1);
    this.showList();
    this.showPage();
    this.tell();
  }

  private text(x: number, y: number, s: string, size: number, color = INK, style = '') {
    return this.add.text(x, y, s, { ...lettering(size, style), color, lineSpacing: 3 });
  }

  private showList() {
    this.list?.destroy();
    const c = (this.list = this.add.container(0, 0));
    const { at } = this;
    const big = !!this.phone;
    const w = at.w - (big ? 72 : 54);
    this.rows().slice(this.top, this.top + at.visible).forEach((r, i) => {
      const x = at.x + 14;
      const y = at.y + 14 + i * at.row;
      if (typeof r === 'string') {
        c.add(big ? this.text(x + 4, y + 26, r, 20, FAINT, 'bold') : this.text(x + 4, y + 13, r, 14, FAINT, 'bold'));
        c.add(this.add.rectangle(x, y + at.row - 3, w, 1, RULE).setOrigin(0));
        return;
      }
      const on = r.id === this.chosen();
      const back = this.add.rectangle(x, y + 1, w, at.row - 2, 0xffc21a, 1).setOrigin(0).setAlpha(on ? 0.75 : 0.001).setInteractive({ useHandCursor: true });
      back.on('pointerover', () => on || back.setAlpha(0.25));
      back.on('pointerout', () => on || back.setAlpha(0.001));
      onTap(back, () => {
        music.unlock();
        sfx.play((s, t) => s.beep(t));
        this.choose(r.id);
      });
      const name = this.text(x + 8, y + at.row / 2, r.name, big ? 23 : 17, INK, on ? 'bold' : '').setOrigin(0, 0.5);
      name.setScale(Math.min(1, (w - 14) / name.width));
      c.add([back, name]);
    });
  }

  /** What the units are, in a line from x that is no longer than `w`. */
  private showKey(x: number, y: number, size: number, color: string, w: number, edged = false): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    let right = 0;
    const words = this.tab === 'plans' ? this.troops!.words : this.troops!.words.slice(0, 2);
    for (const [kind, means] of words) {
      c.add(this.troops!.make(kind, right + 22, 0));
      const t = this.text(right + 48, 0, means, size, color).setOrigin(0, 0.5);
      if (edged) t.setStroke('#101c44', 4);
      c.add(t);
      right += t.width + 66;
    }
    return c.setScale(Math.min(1, w / (right - 18)));
  }

  private showPage() {
    this.page?.destroy();
    const c = (this.page = this.add.container(0, 0));
    const { phone, at } = this;
    const left = phone ? at.x + at.w + 34 : PAGE.x + 26;
    const right = phone ? phone.right - 34 : PAGE.x + PAGE.w - 26;
    const w = right - left;
    const bottom = at.y + at.h - 12;
    if (phone) c.add(together(this, () => panel(this, left - 24, at.y, w + 48, at.h)));
    const id = this.open[this.tab];
    const shape = this.tab === 'shapes' ? FORMATION_IDS.find((f) => formationId(f) === id)! : null;
    const army = phone ? { w: 330, h: 50, size: 20 } : { w: 290, h: 38, size: 16 };
    const title = this.text(left, at.y + 14, shape ? FORMATIONS[shape].name : titled(STRATEGIES.find((s) => s.id === id)!.name), phone ? 30 : 26, INK, 'bold');
    title.setScale(Math.min(1, (w - army.w - 16) / title.width));
    c.add(title);
    c.add(makeButton(this, right - army.w, at.y + 10, army.w, army.h, this.picking ? 'Back to the list' : `Army: ${armyName(armyShown())}`, () => this.pick(!this.picking), { look: this.picking ? 'gold' : 'blue', fontSize: army.size, picture: 'flag' }));
    const about = this.text(left, at.y + (phone ? 64 : 54), shape ? FORMATIONS[shape].help : STRATEGY_TIPS[id], phone ? 22 : 17).setWordWrapWidth(w);
    c.add(about);
    const top = Math.max(at.y + (phone ? 128 : 104), about.y + about.height + 8);
    if (!this.ready || !this.troops) return;
    const key = phone ? 40 : 0;
    const scale = Math.min(2, w / (STAGE.w + 4), (bottom - key - top) / (STAGE.h + 4));
    const field = shape ? showFormation(this, drawnUp(shape), this.troops) : playStrategy(this, STRATEGY_FILMS[id], this.troops);
    c.add(field.setPosition(Math.round((left + right) / 2), Math.round(top + ((STAGE.h + 4) * scale) / 2)).setScale(scale));
    c.add(phone ? this.showKey(left, bottom - 20, 19, INK, w) : this.showKey(350, GAME_H - 41, 17, '#fff8e0', PAGE.x + PAGE.w - 350, true));
  }
}
