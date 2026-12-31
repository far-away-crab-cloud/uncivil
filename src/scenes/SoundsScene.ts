// The Sound screen's second tab: every sound effect of the war, to listen to. On the left what makes a sound, a kind of unit
// or something that happens in a battle; on the right its sounds, each with a Play button and, where it is a recording with
// more than one take, a button for each take. The first tab is the music (ShelfScene).

import { tellAddress } from '../screenLink';
import * as Phaser from 'phaser';
import { listening } from '../audio/clips';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { soundings, takesOf, type Heard, type Sounding } from '../audio/soundList';
import { onAction } from '../ui/controls';
import { drawBackdrop, drawHeading } from '../ui/menu';
import { addAudioControls, MENU_OPTIONS } from '../ui/musicToggle';
import { phoneBar, PHONE_END, phoneEnds, phoneScreen, PHONE_BOTTOM, PHONE_TOP } from '../ui/phoneMenu';
import { EraBox } from '../ui/eraBox';
import { ERAS, eraShown } from '../war/eras';
import { getVolume } from '../ui/settings';
import { INK, lettering } from '../ui/theme';
import { makeButton, makeScrollbar, markButton, panel, type Scrollbar } from '../ui/widgets';
import { toColumn, wayOut } from '../ui/wayOut';

const FAINT = '#55607f';

/** Where the two tabs of the Sound screen stand on a desk, after its name, or the box for the era, and before the Options. */
export const SOUND_TABS = { x: 412, y: 18, h: 44, music: 130, effects: 200, gap: 8 };

/** The two tabs, with the open one marked. `open` is the tab this screen is. */
export function soundTabs(scene: Phaser.Scene, open: 'music' | 'effects') {
  const { x, y, h, music: mw, effects: ew, gap } = SOUND_TABS;
  makeButton(scene, x, y, mw, h, 'Music', () => open !== 'music' && scene.scene.start('music'), { fontSize: 17 });
  makeButton(scene, x + mw + gap, y, ew, h, 'Sound effects', () => open !== 'effects' && scene.scene.start('sounds'), { fontSize: 17 });
  const at = open === 'music' ? [x, mw] : [x + mw + gap, ew];
  markButton(scene.add.graphics().setDepth(1), at[0], y, at[1], h);
}

export class SoundsScene extends Phaser.Scene {
  private all: Sounding[] = [];
  /** Kept while the game is open, so the screen comes back as it was left. */
  private picked = 0;
  private top = 0;
  private list: Phaser.GameObjects.GameObject[] = [];
  private side: Phaser.GameObjects.GameObject[] = [];
  private bar: Scrollbar | null = null;
  private eras: EraBox | null = null;

  constructor() {
    super('sounds');
  }

  create() {
    this.list = [];
    this.side = [];
    this.all = soundings(eraShown());
    tellAddress(this, 'sounds'); // another era starts the screen again
    this.picked = Math.min(this.picked, this.all.length - 1);
    const phone = phoneScreen(this);
    const box = phone ? { x: phone.left + 10, y: PHONE_TOP, w: phone.w - 20, h: PHONE_BOTTOM - PHONE_TOP } : { x: 30, y: 76, w: 1220, h: 568 };
    drawBackdrop(this, phone);
    this.eras = null;
    if (!phone && !ERAS.length) drawHeading(this, 'Music and Sound');
    music.play('title');
    sfx.play(() => {}); // the first sound of a visit fetches the recordings
    const options = addAudioControls(this, MENU_OPTIONS.x, MENU_OPTIONS.y, MENU_OPTIONS.x - 16, 18, () => sfx.play((s, t) => s.strike(t, undefined, 0.5)), undefined, { size: MENU_OPTIONS, button: !phone });
    const back = () => toColumn(this, 'intel');
    panel(this, box.x, box.y, box.w, box.h);
    if (ERAS.length) {
      const at = phone ? { x: phone.left + PHONE_END, y: 7, w: 380, h: 70 } : { x: 30, y: 18, w: 370, h: 44 };
      this.eras = new EraBox(this, at, !!phone, () => this.time.delayedCall(0, () => this.scene.restart()), (era) => soundings(era).length);
      if (phone) {
        phoneEnds(this, phone, back, () => options.toggle(0, 0));
        makeButton(this, at.x + at.w + 12, 7, 170, 70, 'Music', () => this.scene.start('music'), { fontSize: 23 });
      }
    }
    if (phone && ERAS.length) {
      // the bar has its buttons
    } else if (phone) {
      phoneBar(this, phone, 'Music and Sound', { label: 'Menu', w: 196, picture: 'back', go: back }, [
        { label: 'Music', w: 170, go: () => this.scene.start('music') },
        { label: 'Options', w: 232, picture: 'gear', go: () => options.toggle(0, 0) },
      ]);
    } else {
      soundTabs(this, 'effects');
      wayOut(this);
    }
    onAction(this, 'back', () => (this.eras?.open ? this.eras.close() : back()));

    // the list on the left, a third of the box
    const rowH = phone ? 72 : 46;
    const listW = Math.round(box.w * (phone ? 0.38 : 0.3));
    const rows = Math.floor((box.h - 24) / rowH);
    const size = phone ? 23 : 17;
    const drawList = () => {
      for (const o of this.list) o.destroy();
      this.list = [];
      const marks = this.add.graphics().setDepth(1);
      this.list.push(marks);
      this.all.slice(this.top, this.top + rows).forEach((thing, n) => {
        const i = this.top + n;
        const y = box.y + 14 + n * rowH;
        this.list.push(makeButton(this, box.x + 16, y, listW - 60, rowH - 8, thing.name, () => pick(i), { look: thing.unit ? 'cream' : 'blue', fontSize: size }));
        if (i === this.picked) markButton(marks, box.x + 16, y, listW - 60, rowH - 8);
      });
    };
    // its sounds on the right
    const drawSide = () => {
      for (const o of this.side) o.destroy();
      this.side = [];
      const thing = this.all[this.picked];
      const x = box.x + listW + 30;
      const w = box.x + box.w - 24 - x;
      const text = (tx: number, ty: number, words: string, s: number, color = INK, bold = true) => {
        const t = this.add.text(tx, ty, words, { ...lettering(s, bold ? 'bold' : ''), color, wordWrap: { width: w } });
        this.side.push(t);
        return t;
      };
      text(x, box.y + 18, thing.name, phone ? 32 : 28);
      text(x, box.y + (phone ? 62 : 54), thing.unit ? 'A kind of unit' : 'In a battle', phone ? 20 : 16, FAINT, false);
      const [bw, bh, gap] = phone ? [150, 70, 96] : [104, 44, 84];
      thing.sounds.forEach((heard, n) => {
        const y = box.y + (phone ? 110 : 100) + n * gap;
        const takes = takesOf(heard.clip);
        text(x, y + (phone ? 6 : 2), heard.label, phone ? 26 : 21);
        text(x, y + (phone ? 40 : 30), takes > 1 ? (phone ? `${takes} takes, one at random` : `A recording, ${takes} takes: one is picked each time`) : takes ? 'A recording' : 'Made by the game as it plays', phone ? 19 : 15, FAINT, false);
        const bx = x + Math.min(w - bw, phone ? 330 : 330);
        this.side.push(makeButton(this, bx, y, bw, bh, 'Play', () => this.play(heard, null), { fontSize: phone ? 24 : 17 }));
        // each take by itself, as many as there is room for
        const tw = phone ? 64 : 46;
        for (let take = 0; take < takes && takes > 1 && bx + bw + 14 + (take + 1) * (tw + 6) <= x + w; take++)
          this.side.push(makeButton(this, bx + bw + 14 + take * (tw + 6), y, tw, bh, String(take + 1), () => this.play(heard, take), { look: 'blue', fontSize: phone ? 24 : 17 }));
      });
      if (!sfx.isEnabled || !getVolume('sfx')) text(x, box.y + box.h - 44, 'The sounds are off. Turn them on in Options to listen.', phone ? 20 : 17, '#8a1c1c');
    };
    const pick = (i: number) => {
      this.picked = Phaser.Math.Clamp(i, 0, this.all.length - 1);
      if (this.picked < this.top || this.picked >= this.top + rows) this.bar?.scrollTo(this.picked < this.top ? this.picked : this.picked - rows + 1);
      drawList();
      drawSide();
    };
    this.bar = makeScrollbar(this, box.x + listW - 36, box.y + 14, box.h - 28, {
      total: this.all.length,
      visible: rows,
      onScroll: (row) => {
        this.top = row;
        drawList();
      },
      paused: () => options() || !!this.eras?.open,
    });
    this.bar.reset(this.all.length, Math.min(this.top, Math.max(0, this.all.length - rows)));
    this.side.push(this.add.rectangle(box.x + listW + 6, box.y + 14, 2, box.h - 28, 0x8b7d5a, 0.6).setOrigin(0));
    this.side = []; // the rule between the two stays
    onAction(this, 'up', () => pick(this.picked - 1));
    onAction(this, 'down', () => pick(this.picked + 1));
    onAction(this, 'confirm', () => this.play(this.all[this.picked].sounds[0], null));
    drawList();
    drawSide();
  }

  /** Play a sound: any take of its recording, or one take by itself. */
  private play(heard: Heard | undefined, take: number | null) {
    if (!heard) return;
    music.unlock();
    listening.take = take;
    sfx.play((s, at) => heard.play(s, at));
    listening.take = null;
  }
}
