import { tellAddress } from '../screenLink';
import { PAPER_LOOK } from '@setting/ui/paperLook';
import { toColumn, wayOut } from '../ui/wayOut';
import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { findBattles } from '../ui/battleSearch';
import { doAction, onAction, type Heard } from '../ui/controls';
import { Finder } from '../ui/finder';
import { drawBackdrop, drawHeading } from '../ui/menu';
import { addAudioControls, MENU_OPTIONS } from '../ui/musicToggle';
import { archive, type ArchiveRow } from '../ui/frontPages';
import { loadPicture, miniature, showPapers } from '../ui/newspaper';
import { popupOpen } from '../ui/personPopup';
import { EraBox } from '../ui/eraBox';
import { ERAS, eraShown } from '../war/eras';
import { phoneBar, PHONE_END, phoneEnds, phoneScreen, PHONE_BOTTOM, PHONE_TOP, type PhoneScreen } from '../ui/phoneMenu';
import { INK, lettering } from '../ui/theme';
import { onTap } from '../ui/touch';
import { makeScrollbar, panel, type Scrollbar } from '../ui/widgets';
import { BATTLES } from '@setting/scenario/index';

const FAINT = '#55607f';
/** The size of a front page as it is printed (ui/newspaper.ts). */
const PAPER = { w: 860, h: 614 };

const papersIn = (rows: ArchiveRow[]) => rows.reduce((n, r) => n + r.papers.length, 0);

/** Every front page in the game, small, a battle to a row. A click opens one. */
export class NewspapersScene extends Phaser.Scene {
  private phone: PhoneScreen | null = null;
  private all: ArchiveRow[] = [];
  private rows: ArchiveRow[] = [];
  private finder!: Finder;
  /** Kept while the game is open, so the screen comes back where it was left. */
  private top = 0;
  private shown: Phaser.GameObjects.Container | null = null;
  private bar: Scrollbar | null = null;
  private box = { x: 30, y: 76, w: 1220, h: 568 };
  private eras: EraBox | null = null;
  /** A paper is open. */
  private reading = false;
  /** Counts the times the list was drawn: what still arrives for an older one is thrown away. */
  private drawn = 0;

  /** Puts the era that is shown into the page's address. */
  private tell = () => {};

  constructor() {
    super('newspapers');
  }

  create() {
    this.shown = null;
    this.bar = null;
    this.reading = false;
    this.tell = tellAddress(this, 'news');
    this.rows = this.all = archive();
    const phone = (this.phone = phoneScreen(this));
    this.box = phone ? { x: phone.left + 10, y: PHONE_TOP, w: phone.w - 20, h: PHONE_BOTTOM - PHONE_TOP } : { x: 30, y: 76, w: 1220, h: 568 };
    drawBackdrop(this, phone);
    let heading: Phaser.GameObjects.Text | null = phone ? null : drawHeading(this, PAPER_LOOK.shelf);
    music.play('title');
    const options = addAudioControls(this, MENU_OPTIONS.x, MENU_OPTIONS.y, MENU_OPTIONS.x - 16, 18, () => sfx.speak('Read all about it!', { pitch: 150, size: 0.9, speed: 1.1, rough: 0.2, seed: 0 }), undefined, { size: MENU_OPTIONS, button: !phone });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => sfx.hush());
    this.eras = null;
    const box = phone ? { x: phone.left + PHONE_END, y: 7, w: 380, h: 70 } : { x: 30, y: 18, w: 370, h: 44 };
    if (ERAS.length) this.eras = new EraBox(this, box, !!phone, () => this.refind(), (era) => papersIn(this.all.filter((r) => !era || r.era === era)));
    this.finder = new Finder(this, {
      at: () => (this.eras ? box : phone ? { x: phone.left + 220, y: 13, w: phone.w - 220 - 10 - 232 - 78 - 2 * 12, h: 58 } : { x: 32, y: 18, w: 250, h: 44 }),
      hidden: () => this.reading || !!this.eras?.open || (!!phone && options()),
      heading: () => this.eras?.box ?? heading,
      changed: () => this.refind(),
    });
    const back = () => toColumn(this, 'intel');
    panel(this, this.box.x, this.box.y, this.box.w, this.box.h);
    if (this.eras) {
      this.finder.button(box.x + box.w + 8, box.y, phone ? 70 : 44, box.h, phone ? 2 : 1);
      heading?.setX(box.x + box.w + 70);
      if (phone) phoneEnds(this, phone, back, () => options.toggle(0, 0));
      else wayOut(this);
    } else if (phone) {
      heading = phoneBar(this, phone, PAPER_LOOK.shelf, { label: 'Menu', w: 196, picture: 'back', go: back }, [
        { label: '', w: 78, picture: 'magnifier', go: () => this.finder.toggle() },
        { label: 'Options', w: 232, picture: 'gear', go: () => options.toggle(0, 0) },
      ]);
    } else {
      this.finder.button(296, 18, 44, 44);
      wayOut(this);
    }
    // Escape puts an open paper away first
    onAction(this, 'back', () => (this.eras?.open ? this.eras.close() : this.reading ? doAction(this.game, 'next') : this.finder.open ? this.finder.close() : back()));
    const step = (by: number) => (ev: Heard) => {
      ev.preventDefault(); // or the page scrolls as well
      if (!this.reading) this.bar?.scrollTo(this.top + by);
    };
    onAction(this, 'up', step(-1));
    onAction(this, 'down', step(1));
    this.rows = this.ofEra();
    this.fill(this.top);
  }

  /** The rows of the era that is shown. */
  private ofEra(): ArchiveRow[] {
    return this.all.filter((r) => !eraShown() || r.era === eraShown());
  }

  private refind() {
    const typed = this.finder.typed;
    const found = new Set(findBattles(typed, true).map((i) => BATTLES[i].id));
    this.rows = this.ofEra().filter((r) => !typed || (r.battle && found.has(r.battle)));
    this.fill(0);
    this.tell();
  }

  /** The bar for as many rows as there are, and the rows from `top` on. */
  private fill(top: number) {
    this.bar?.destroy();
    const { x, y, w, h } = this.box;
    this.top = Phaser.Math.Clamp(top, 0, Math.max(0, this.rows.length - this.visible));
    const width = this.phone ? 50 : 42;
    this.bar = makeScrollbar(this, x + w - width, y + 14, h - 28, {
      total: this.rows.length,
      visible: this.visible,
      drag: w,
      paused: () => this.reading || !!this.eras?.open || popupOpen(),
      onScroll: (row) => {
        this.top = row;
        this.draw();
      },
    });
    this.bar.scrollTo(this.top);
    this.draw();
  }

  /** Rows of papers at a time: a tablet has the room for three. */
  private get visible() {
    return this.box.h > 660 ? 3 : 2;
  }

  private draw() {
    this.shown?.destroy();
    const c = (this.shown = this.add.container(0, 0));
    const mine = ++this.drawn;
    const { x, y, w, h } = this.box;
    if (!this.rows.length) {
      c.add(this.add.text(x + w / 2, y + h / 2, PAPER_LOOK.none, { ...lettering(18), color: FAINT }).setOrigin(0.5));
      return;
    }
    const big = !!this.phone;
    const names = big ? 230 : 180;
    const rowH = (h - 28) / this.visible;
    const cell = (w - names - (big ? 80 : 58)) / 3;
    const k = Math.min((cell - 14) / PAPER.w, (rowH - 40) / PAPER.h);
    this.rows.slice(this.top, this.top + this.visible).forEach((row, r) => {
      const at = y + 14 + r * rowH;
      if (r) c.add(this.add.rectangle(x + 16, at - 3, w - (big ? 80 : 58), 1, 0x8a97bd).setOrigin(0));
      const title = this.add.text(x + 20, at + 26, row.title, { ...lettering(big ? 24 : 20, 'bold'), color: INK, wordWrap: { width: names - 14 } });
      c.add([title, this.add.text(x + 20, title.y + title.height + 4, row.date, { ...lettering(big ? 18 : 14), color: FAINT, wordWrap: { width: names - 14 } })]);
      row.papers.forEach(({ caption, page }, i) => {
        const mid = x + names + 14 + (i + 0.5) * cell;
        c.add(this.add.text(mid, at + 14, caption, { ...lettering(big ? 18 : 14), color: FAINT }).setOrigin(0.5));
        const middle = at + 26 + (PAPER.h * k) / 2;
        const zone = this.add.rectangle(mid, middle, PAPER.w * k, PAPER.h * k, 0xfffdf0).setInteractive({ useHandCursor: true });
        c.add(zone);
        onTap(zone, () => void this.read(page));
        // the papers come one after another, or scrolling would stick
        void (page.picture ? loadPicture(this, page.picture) : Promise.resolve()).then(() =>
          this.time.delayedCall((r * 3 + i) * 16, () => {
            if (mine === this.drawn && this.scene.isActive()) c.add(miniature(this, page, k).setPosition(mid, middle));
          }),
        );
      });
    });
  }

  private async read(page: ArchiveRow['papers'][number]['page']) {
    if (this.reading) return;
    this.finder.leave();
    this.reading = true;
    if (page.picture) await loadPicture(this, page.picture);
    if (!this.scene.isActive()) return;
    await showPapers(this, [page]);
    // not until the click that closed it is over
    this.time.delayedCall(0, () => (this.reading = false));
  }
}
