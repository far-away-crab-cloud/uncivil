import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { STRATEGIES } from '../engine/strategies';
import { onAction } from '../ui/controls';
import { drawBackdrop, drawHeading } from '../ui/menu';
import { addAudioControls, MENU_OPTIONS } from '../ui/musicToggle';
import { phoneBar, phoneScreen, PHONE_BOTTOM, PHONE_TOP, together, type PhoneScreen } from '../ui/phoneMenu';
import { takeShown, tellAddress } from '../screenLink';
import { counter, loadStage, playStrategy, STAGE } from '../ui/strategyStage';
import { STRATEGY_FILMS } from '../ui/strategyFilms';
import { STRATEGY_TIPS } from '../ui/strategyTips';
import { GAME_H, INK, lettering } from '../ui/theme';
import { onTap } from '../ui/touch';
import { toColumn, wayOut } from '../ui/wayOut';
import { makeScrollbar, panel, type Scrollbar } from '../ui/widgets';

type Row = string | { id: string; name: string };
const titled = (name: string) => name[0].toUpperCase() + name.slice(1);
const those = (keeps: boolean): Row[] => STRATEGIES.filter((s) => (s.plan === 'keep') === keeps).map((s) => ({ id: s.id, name: titled(s.name) }));
/** A heading for each group, then its strategies. */
const ROWS: Row[] = ['To attack', ...those(false), 'To defend', ...those(true)];
const IDS = ROWS.flatMap((r) => (typeof r === 'string' ? [] : [r.id]));

const LIST = { x: 30, y: 76, w: 330, h: 568, row: 36, visible: 15 };
const PAGE = { x: 374, w: 876 };
const FAINT = '#55607f';
const RULE = 0x8a97bd;

/** Every strategy a commander may choose: a list, and the chosen one in a sentence or two over a small battle that plays it out. */
export class StrategiesScene extends Phaser.Scene {
  constructor() {
    super('strategies');
  }

  /** Kept while the game is open, so the screen comes back where it was left. */
  private chosen = IDS[0];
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
    this.chosen = takeShown('strategies')?.open ?? this.chosen;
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
    panel(this, at.x, at.y, at.w, at.h);
    if (phone) phoneBar(this, phone, 'Strategies', { label: 'Menu', w: 196, picture: 'back', go: () => toColumn(this, 'intel') }, [{ label: 'Options', w: 232, picture: 'gear', go: () => options.toggle(0, 0) }]);
    else {
      panel(this, PAGE.x, LIST.y, PAGE.w, LIST.h);
      wayOut(this);
    }
    this.bar = makeScrollbar(this, at.x + at.w - (phone ? 50 : 42), at.y + 14, at.h - 28, {
      total: ROWS.length,
      visible: at.visible,
      drag: at.w,
      onScroll: (row) => {
        this.top = row;
        this.showList();
      },
    });
    const step = (by: number) => this.choose(IDS[(IDS.indexOf(this.chosen) + by + IDS.length) % IDS.length]);
    onAction(this, 'up', () => step(-1));
    onAction(this, 'down', () => step(1));
    onAction(this, 'back', () => toColumn(this, 'intel'));
    this.choose(this.chosen);
    this.tell = tellAddress(this, 'strategies', () => ({ open: this.chosen }));
    void loadStage(this).then(() => {
      if (!this.scene.isActive()) return;
      this.ready = true;
      if (!phone) this.showKey(350, GAME_H - 41, 17, '#fff8e0', true);
      this.showPage();
    });
  }

  private choose(id: string) {
    this.chosen = id;
    const row = ROWS.findIndex((r) => typeof r !== 'string' && r.id === id);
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
    ROWS.slice(this.top, this.top + at.visible).forEach((r, i) => {
      const x = at.x + 14;
      const y = at.y + 14 + i * at.row;
      if (typeof r === 'string') {
        c.add(big ? this.text(x + 4, y + 26, r, 20, FAINT, 'bold') : this.text(x + 4, y + 13, r, 14, FAINT, 'bold'));
        c.add(this.add.rectangle(x, y + at.row - 3, w, 1, RULE).setOrigin(0));
        return;
      }
      const on = r.id === this.chosen;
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

  /** What the counters mean, in a line from x. */
  private showKey(x: number, y: number, size: number, color: string, edged = false): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0);
    let right = x;
    const say = (s: string) => {
      const t = this.text(right, y, s, size, color).setOrigin(0, 0.5);
      if (edged) t.setStroke('#101c44', 4);
      c.add(t);
      right += t.width + 18;
    };
    for (const [kind, means] of [['f', 'Infantry'], ['h', 'Cavalry'], ['g', 'Artillery'], ['F', 'The enemy, with round ends']] as const) {
      c.add(counter(this, kind, right + 22, y));
      right += 48;
      say(means);
    }
    return c;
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
    const row = ROWS.find((r) => typeof r !== 'string' && r.id === this.chosen) as Exclude<Row, string>;
    c.add(this.text(left, at.y + 14, row.name, phone ? 30 : 26, INK, 'bold'));
    const about = this.text(left, at.y + (phone ? 54 : 48), STRATEGY_TIPS[row.id], phone ? 22 : 17).setWordWrapWidth(w);
    c.add(about);
    const top = at.y + (phone ? 118 : 98);
    if (!this.ready) return;
    const key = phone ? 34 : 0;
    const scale = Math.min(2, w / (STAGE.w + 4), (bottom - key - top) / (STAGE.h + 4));
    c.add(playStrategy(this, STRATEGY_FILMS[row.id]).setPosition(Math.round((left + right) / 2), Math.round(top + ((STAGE.h + 4) * scale) / 2)).setScale(scale));
    if (phone) c.add(this.showKey(left, bottom - 14, 19, INK));
  }
}
