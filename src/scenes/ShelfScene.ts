import { toColumn, wayOut } from '../ui/wayOut';
import { SOUND_TABS, soundTabs } from './SoundsScene';
import * as Phaser from 'phaser';
import { ALL_TUNES, music, tuneLength } from '../audio/music';
import { BREVET_TUNE } from '../audio/brevet';
import { erasOfTune, isCrabTune, tunesIn } from '../audio/allTunes';
import { brevetSong } from '../ui/brevetSong';
import type { TuneDef } from '../audio/tune';
import { sfx } from '../audio/sfx';
import { everyone, type Person, type Tab } from '@setting/scenario/people';
import { everyPlace, type Place, captionOf } from '@setting/scenario/places';
import { drawBackdrop, drawHeading } from '../ui/menu';
import { enlarge, PHONE_END, phoneEnds, phoneScreen, PHONE_BOTTOM, PHONE_TOP, phoneBar, type PhoneScreen } from '../ui/phoneMenu';
import { addAudioControls, MENU_OPTIONS } from '../ui/musicToggle';
import { isDrawn, makePortrait, portraitIds } from '../ui/portraits';
import { crabOf, loadCrab, CRAB_SPEAKER } from '../ui/crab';
import { CARD_MIDDLE, crabPerson, drawnTag, personCard } from '../ui/personCard';
import { popPage } from '../ui/personPopup';
import { placeCard } from '../ui/placeCard';
import { PICTURE, placePicture } from '../ui/placePictures';
import { crabSeen, getVolume } from '../ui/settings';
import { lettering, GAME_H, GAME_W, INK } from '../ui/theme';
import { Finder } from '../ui/finder';
import { search } from '../ui/search';
import { tabRow, type Bar } from '../ui/tabRow';
import { slug } from '../battleLink';
import { keepShown, takeShown, tellAddress, type Shown } from '../screenLink';
import { makeButton, makeScrollbar, panel, type Scrollbar } from '../ui/widgets';
import { onTap } from '../ui/touch';
import { onAction } from '../ui/controls';
import { SIDES, tabOf } from '../engine/sides';
import type { Side } from '../engine/types';
import { crowdsOf, ERAS, eraOf, eraShown, livedIn, showEra, type Crowd } from '../war/eras';
import { EraBox } from '../ui/eraBox';

const FAINT = '#55607f';

/** Where the portraits and the list of tunes go: how many, how large, and `k` times the size of the desktop's. */
interface Layout {
  cols: number;
  rows: number;
  cellW: number;
  cellH: number;
  left: number;
  top: number;
  k: number;
  tuneW: number;
  tuneH: number;
  tuneRows: number;
  /** Pictures of places in a row. */
  placeCols: number;
}
const DESKTOP: Layout = { cols: 8, rows: 3, cellW: 145, cellH: 180, left: 36, top: 88, k: 1, tuneW: 1140, tuneH: 68, tuneRows: 8, placeCols: 5 };
/** As many portraits to a row as the phone is wide enough for, a little larger. */
function phoneLayout(phone: PhoneScreen): Layout {
  const w = phone.w - 100;
  const h = PHONE_BOTTOM - PHONE_TOP - 16;
  const rows = Math.round(h / 185); // whole rows, as high as the screen allows
  const cellH = h / rows;
  const k = (cellH - 36) / 140;
  const cols = Math.floor(w / Math.max(150, 145 * k));
  const tuneRows = Math.floor(h / 96);
  return { cols, rows, cellW: w / cols, cellH, left: phone.left + 24, top: PHONE_TOP + 8, k, tuneW: w, tuneH: h / tuneRows, tuneRows, placeCols: Math.floor(w / (212 * k)) };
}
const WHERE = { menus: 'Menus', idle: 'Main menu', campaign: 'Campaign map', battle: 'Battles', defeat: 'After a defeat', costly: 'After a costly battle' };

/** What is on the screen, 'all', 'places' or 'music', or a tab of the people: by its name in a game with eras, or the places or the music, which have screens of their own without tabs. */
type Shelf = Crowd['name'];
const TABS: [Tab | 'all', string][] = [
  ['all', 'All'],
  ...SIDES.map((s): [Tab, string] => [s, tabOf(s)]),
  ['politicians', 'Politicians'],
  ['people', 'Others'],
];

/** Three screens of the Archives menu that are laid out alike: everyone in the game or the places they fought at, with a closer look at each, or all the music to listen to. A portrait that is still drawn in code is marked, so it is plain which are left to make. */
class ShelfScene extends Phaser.Scene {
  private phone: PhoneScreen | null = null;
  private at: Layout = DESKTOP;
  private tab: Shelf = 'all';
  /** The box to type a name in. */
  private finder!: Finder;
  private heading: Phaser.GameObjects.Text | null = null;
  /** Where the box goes. */
  private finderAt = { x: 0, y: 0, w: 0, h: 0 };
  /** The first row of portraits on the screen. */
  private row = 0;
  /** Fills along the row of the tune now playing. */
  private progress: Phaser.GameObjects.Rectangle | null = null;
  private foot: Phaser.GameObjects.Text | null = null;
  private bar!: Scrollbar;
  private tuneBar!: Scrollbar;
  /** The first tune on the screen. */
  private tuneRow = 0;
  private people: Person[] = [];
  private places: Place[] = [];
  private grid: Phaser.GameObjects.Container | null = null;
  private detail: Phaser.GameObjects.Container | null = null;
  private eras: EraBox | null = null;
  /** The tabs of the era that is shown. */
  private row1: Phaser.GameObjects.GameObject[] = [];
  /** What the page's address asked for, until it is shown. */
  private wanted: Shown | null = null;
  /** Puts what is shown into the page's address. */
  private tell = () => {};
  /** Chamberlain singing, over his page. */
  private song: Phaser.GameObjects.Container | null = null;

  constructor(private kind: 'people' | 'places' | 'music') {
    super(kind);
  }

  preload() {
    loadCrab(this);
  }

  create() {
    crabOf(eraShown());
    this.grid = null;
    this.detail = null;
    this.song = null;
    this.progress = null;
    this.foot = null;
    this.tab = this.kind === 'people' ? 'all' : this.kind;
    this.row = this.tuneRow = 0;
    this.wanted = takeShown(this.kind);
    this.tell = () => {};
    this.arriving = this.kind === 'music' && !this.wanted;
    this.people = everyone();
    this.places = everyPlace();
    // a portrait nobody has written up in scenario/people.ts still shows, under its id
    const known = new Set(this.people.map((p) => p.character.id));
    for (const id of portraitIds())
      if (!known.has(id)) this.people.push({ character: { id, name: id, title: '', side: 'neutral' }, tab: 'people', years: '', wikipedia: null, about: ['Their story is still to be written.'], story: null, waiting: true });
    // the crab, once Get crabby has been pressed in this session
    if (crabSeen())
      this.people.push(crabPerson());
    const phone = (this.phone = phoneScreen(this, () => {
      if (this.kind !== 'music') keepShown(this.kind, this.showing());
      return {};
    }));
    this.at = phone ? phoneLayout(phone) : DESKTOP;
    drawBackdrop(this, phone);
    this.heading = phone ? null : drawHeading(this, { people: 'People', places: 'Places', music: 'Music and Sound' }[this.kind]);
    music.play('title');
    const options = addAudioControls(this, MENU_OPTIONS.x, MENU_OPTIONS.y, GAME_W - 40, GAME_H - 52, () => sfx.speak('Form line of battle!', { pitch: 120, size: 1, speed: 1.1, rough: 0.3, seed: 0 }), undefined, { size: MENU_OPTIONS, button: !phone });
    const off = music.onChange(() => {
      if (music.current?.id !== BREVET_TUNE.id) sfx.hush(); // nobody sings on after the band has stopped
      if (this.tab !== 'music') return;
      this.eras?.draw();
      if (this.arriving) this.goToTune();
      else this.followTune();
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      off();
      sfx.hush();
    });
    this.finder = new Finder(this, {
      at: () => this.finderAt,
      hidden: () => !!this.detail || !!this.song || !!this.eras?.open || (!!phone && options()),
      heading: () => this.eras?.box ?? this.heading,
      changed: () => this.fromTheTop(),
    });
    this.eras = null;
    this.row1 = [];
    if (ERAS.length) this.drawEras(phone, options);
    else if (this.kind === 'people') this.drawTabs(phone, options);
    else {
      const back = () => toColumn(this, 'intel');
      if (phone) {
        // the Sound screen has a second tab, the sound effects, which is a screen of its own (SoundsScene)
        const effects = this.kind === 'music' ? [{ label: 'Effects', w: 176, go: () => this.scene.start('sounds') }] : [];
        this.finderAt = { x: phone.left + 220, y: 13, w: phone.w - 220 - 10 - 232 - 78 - 2 * 12 - (effects.length ? 188 : 0), h: 58 };
        this.heading = phoneBar(this, phone, this.kind === 'places' ? 'Places' : 'Music and Sound', { label: 'Menu', w: 196, picture: 'back', go: back }, [
          ...effects,
          { label: '', w: 78, picture: 'magnifier', go: () => this.finder.toggle() },
          { label: 'Options', w: 232, picture: 'gear', go: () => options.toggle(0, 0) },
        ]);
      } else {
        this.finderAt = { x: 32, y: 18, w: this.kind === 'music' ? 366 : 210, h: 44 };
        // on the Sound screen the two tabs come first, then the magnifying glass
        if (this.kind === 'music') soundTabs(this, 'music');
        this.finder.button(this.kind === 'music' ? SOUND_TABS.x + SOUND_TABS.music + SOUND_TABS.effects + 2 * SOUND_TABS.gap : 256, 18, 44, 44);
        wayOut(this);
      }
    }
    if (phone) panel(this, phone.left + 10, PHONE_TOP, phone.w - 20, PHONE_BOTTOM - PHONE_TOP);
    else panel(this, 30, 76, 1220, 568);

    const [sx, sy, sh, drag] = phone ? [phone.right - 58, PHONE_TOP + 12, PHONE_BOTTOM - PHONE_TOP - 24, phone.w - 80] : [1204, 92, 536, 1180];
    this.bar = makeScrollbar(this, sx, sy, sh, {
      total: 1,
      visible: this.at.rows,
      onScroll: (row) => {
        this.row = row;
        this.showRows();
      },
      paused: () => !!this.detail || !!this.eras?.open,
      drag,
    });
    this.tuneBar = makeScrollbar(this, sx, sy, sh, {
      total: 1,
      paused: () => !!this.eras?.open,
      visible: this.at.tuneRows,
      onScroll: (row) => {
        this.tuneRow = row;
        if (this.tab === 'music') this.showRows();
      },
      drag,
    });
    const step = (people: number, rows: number) => (this.song ? undefined : this.detail ? this.turnDetail(people) : this.tab === 'music' ? this.tuneBar.scrollTo(this.tuneRow + rows) : this.bar.scrollTo(this.row + rows));
    onAction(this, 'left', () => step(-1, -this.at.rows));
    onAction(this, 'right', () => step(1, this.at.rows));
    onAction(this, 'up', () => step(-1, -1));
    onAction(this, 'down', () => step(1, 1));
    onAction(this, 'back', () => (this.eras?.open ? this.eras.close() : this.song ? this.closeSong() : this.detail ? this.closeDetail() : this.finder.open ? this.finder.close() : toColumn(this, 'intel')));
    this.fromTheTop();
    if (this.arriving) this.goToTune();
    this.showWanted();
    this.tell = tellAddress(this, this.kind, () => this.showing());
  }

  /** The tab and the page that are open, as an address has them. */
  private showing(): Shown {
    return { side: this.kind === 'people' && this.tab !== 'all' ? this.groups().find((g) => g.tab === this.tab)?.name : null, open: this.opened() };
  }

  /** What is open: a page, or the tune now playing, if it is on the list. */
  private opened(): string | null {
    if (this.kind !== 'music') return this.detail?.name || null;
    const now = music.current?.id;
    return this.allTunes().some((t) => t.id === now) ? now! : null;
  }

  /** The page, or the tune, that the address asked for. The tab was opened with the tabs. */
  private showWanted() {
    const open = this.wanted?.open;
    this.wanted = null;
    if (!open) return;
    if (this.kind === 'music') {
      const every = this.allTunes();
      const at = every.findIndex((t) => t.id === open);
      if (at >= 0) music.playChosen([...every.slice(at), ...every.slice(0, at)]);
      return this.followTune();
    }
    // whoever is not on the tab is on the page of all of them
    if (this.kind === 'people' && !this.shown().some((p) => p.character.id === open)) return;
    const all = this.kind === 'places' ? this.shownPlaces() : this.shown();
    const at = all.findIndex((p) => ('character' in p ? p.character.id : p.id) === open);
    if (at >= 0) this.turnTo(all, at);
  }

  /** How many this screen has of an era, whatever was searched for. */
  private inEra(era: string | null): number {
    if (this.kind === 'music') return this.allTunes(era).length;
    if (this.kind === 'places') return this.places.filter((p) => !era || p.battles.some((b) => eraOf(b.id) === era)).length;
    return era ? this.ofEra('all', era).length : this.people.length;
  }

  /** In a game that has eras: a select box for them, with the magnifying glass after it, and then the tabs. */
  private drawEras(phone: PhoneScreen | null, options: ReturnType<typeof addAudioControls>) {
    const at = (this.finderAt = phone ? { x: phone.left + PHONE_END, y: 7, w: 380, h: 70 } : { x: 30, y: 18, w: 370, h: 44 });
    const glass = phone ? 70 : 44;
    const tabs = () => {
      for (const o of this.row1) o.destroy();
      const before = new Set(this.children.list);
      if (this.kind === 'people') {
        this.tab = this.askedTab();
        const x = at.x + at.w + glass + 20;
        this.tabRow({ x, y: at.y, w: (phone ? phone.right - PHONE_END - 4 : MENU_OPTIONS.x - 4) - x, h: at.h }, !!phone);
        this.heading?.setVisible(!eraShown());
      }
      this.row1 = this.children.list.filter((o) => !before.has(o));
    };
    this.eras = new EraBox(this, at, !!phone, () => {
      // after the click that chose it has run its course
      this.time.delayedCall(0, tabs);
      if (this.kind === 'people') this.tab = 'all';
      this.fromTheTop();
    }, (era) => this.inEra(era), this.kind === 'music' ? (era) => erasOfTune(music.current?.id).includes(era) : undefined);
    if (this.kind === 'music') {
      this.heading?.setVisible(false);
      if (phone) makeButton(this, at.x + at.w + 12, 7, 176, 70, 'Effects', () => this.scene.start('sounds'), { fontSize: 23 });
      else soundTabs(this, 'music');
      this.finder.button(phone ? at.x + at.w + 200 : SOUND_TABS.x + SOUND_TABS.music + SOUND_TABS.effects + 2 * SOUND_TABS.gap, at.y, glass, at.h, phone ? 2 : 1);
    } else this.finder.button(at.x + at.w + 8, at.y, glass, at.h, phone ? 2 : 1);
    this.heading?.setX(at.x + at.w + 70);
    if (phone) phoneEnds(this, phone, () => toColumn(this, 'intel'), () => options.toggle(0, 0));
    else wayOut(this);
    tabs();
  }

  /** The tab that the address asked for, or all. */
  private askedTab(): Shelf {
    const { side } = this.wanted ?? {};
    return (side && this.groups().find((g) => slug(g.name) === side)?.tab) || 'all';
  }

  /** The people of an era, or those on one of its tabs. */
  private ofEra(tab: Shelf, era: string): Person[] {
    return tab === 'all' ? this.people.filter((p) => livedIn(era, p)) : (crowdsOf(era, this.people).find((c) => c.name === tab)?.people ?? []);
  }

  /** The tabs of the people, each with how many it has. An era has its own, and all eras together have none. */
  private groups(): { tab: Shelf; name: string; side?: Side; n: number }[] {
    const era = eraShown();
    if (era) return [{ tab: 'all', name: 'All', n: this.ofEra('all', era).length }, ...crowdsOf(era, this.people).map((c) => ({ tab: c.name, name: c.name, side: c.side, n: c.people.length }))];
    if (ERAS.length) return [];
    // a group with nobody in it has no tab: a war may have no politicians
    return TABS.map(([tab, name]) => ({ tab, name, side: SIDES.find((s) => s === tab), n: this.people.filter((p) => tab === 'all' || p.tab === tab).length })).filter((g) => g.tab === 'all' || g.n);
  }

  /** The groups of people, and the magnifying glass after them. */
  private drawTabs(phone: PhoneScreen | null, options: ReturnType<typeof addAudioControls>) {
    // the row of tabs, with the magnifying glass after them; on a phone between the way back and the options
    const glass = phone ? 78 : 52;
    const bar = phone ? { x: phone.left + PHONE_END, y: 7, w: phone.w - 2 * PHONE_END - glass, h: 70 } : { x: 222, y: 18, w: MENU_OPTIONS.x - 4 - 222 - glass, h: 44 };
    if (phone) phoneEnds(this, phone, () => toColumn(this, 'intel'), () => options.toggle(0, 0));
    this.tab = this.askedTab();
    this.tabRow(bar, !!phone);
    // in the place of the heading, or on a phone over the tabs
    this.finderAt = phone ? { x: bar.x, y: bar.y + 6, w: bar.w - 10, h: bar.h - 12 } : { x: 32, y: bar.y, w: 176, h: bar.h };
    this.finder.button(bar.x + bar.w, bar.y, glass - 8, bar.h, phone ? 2 : 1);
    if (!phone) wayOut(this);
  }

  /** The tabs from left to right, with the one marked that is open. */
  private tabRow(bar: Bar, phone: boolean) {
    const shown = this.groups();
    tabRow(this, bar, phone, shown, Math.max(0, shown.findIndex((g) => g.tab === this.tab)), (i) => {
      this.tab = shown[i].tab;
      this.fromTheTop();
    });
  }

  /** Show what is on this tab from its first row on. */
  private fromTheTop() {
    const listening = this.tab === 'music';
    this.tuneBar.reset(listening ? this.tunes().length : 1);
    this.tell();
    this.bar.reset(listening ? 1 : Math.ceil((this.kind === 'places' ? this.shownPlaces().length / this.at.placeCols : this.shown().length / this.at.cols)));
  }

  private on(tab: Shelf, era = eraShown()): Person[] {
    const people = era ? this.ofEra(tab, era) : this.people.filter((p) => tab === 'all' || p.tab === tab);
    return search(people, this.finder.typed, (p) => p.character.name, (p) => [p.character.title, p.years, ...p.about].join(' '));
  }

  private shown(): Person[] {
    return this.on(this.tab);
  }

  private shownPlaces(era = eraShown()): Place[] {
    return search(this.places.filter((p) => !era || p.battles.some((b) => eraOf(b.id) === era)), this.finder.typed, (p) => p.name, (p) => [p.where, p.about, ...p.battles.map((b) => b.title)].join(' '));
  }

  /** The crab's boss music is a surprise, like the crab, until it has been called up. */
  private allTunes(era = eraShown()): TuneDef[] {
    return tunesIn(era).filter((t) => !isCrabTune(t) || crabSeen());
  }

  private tunes(era = eraShown()): TuneDef[] {
    return search(this.allTunes(era), this.finder.typed, (t) => t.title, (t) => t.note);
  }

  /** In the place of a list with nothing in it. */
  private nothing(grid: Phaser.GameObjects.Container) {
    const elsewhere = (this.kind === 'music' && !eraShown()) || (this.tab === 'all' && !eraShown()) ? 0 : this.kind === 'music' ? this.tunes(null).length : this.kind === 'places' ? this.shownPlaces(null).length : this.on('all', null).length;
    const [one, many] = this.kind === 'music' ? ['tune', 'tunes'] : this.kind === 'places' ? ['place', 'places'] : ['person', 'people'];
    const says = `Nothing here for "${this.finder.typed.trim()}".${elsewhere ? `\nThere ${elsewhere === 1 ? `is 1 ${one}` : `are ${elsewhere} ${many}`} under All${ERAS.length ? ' eras' : ''}.` : ''}`;
    grid.add(this.add.text(GAME_W / 2, 320, says, { ...lettering(26, 'bold'), color: FAINT, align: 'center' }).setOrigin(0.5));
  }

  /** Whether the music page has just been opened, and no tune has been playing on it yet. */
  private arriving = false;

  /** Open the page at the tune now playing, in its own era if another one is shown. */
  private goToTune() {
    const eras = erasOfTune(music.current?.id);
    if (!eras.length) return;
    this.arriving = false;
    const era = eraShown();
    if (era && !eras.includes(era)) {
      showEra(eras[0]);
      this.eras?.draw();
      this.fromTheTop();
    }
    this.followTune();
  }

  /** The music has changed: show it, with the tune now playing in view. */
  private followTune() {
    const at = this.tunes().findIndex((t) => t.id === music.current?.id);
    if (at >= 0 && at < this.tuneRow) this.tuneBar.scrollTo(at);
    else if (at >= this.tuneRow + this.at.tuneRows) this.tuneBar.scrollTo(at - this.at.tuneRows + 1);
    this.showRows();
    this.tell();
  }

  private showTunes(grid: Phaser.GameObjects.Container) {
    const tunes = this.tunes();
    const every = this.allTunes(); // after the one chosen come all the others, whatever was searched for
    if (!tunes.length) this.nothing(grid);
    const now = music.current?.id;
    const { left, top, tuneW, tuneH, tuneRows } = this.at;
    const big = !!this.phone;
    const [bw, bh] = big ? [140, 76] : [96, 42]; // the Play button
    const [y1, y2, s1, s2] = big ? [8, 44, 26, 19] : [3, 27, 21, 15];
    tunes.slice(this.tuneRow, this.tuneRow + tuneRows).forEach((t, n) => {
      const y = top + n * tuneH;
      const on = t.id === now;
      if (on) {
        grid.add(this.add.rectangle(left, y, tuneW, tuneH - 6, 0xffc21a, 0.28).setOrigin(0));
        grid.add((this.progress = this.add.rectangle(left, y + tuneH - 10, tuneW, 4, 0xb8860b).setOrigin(0).setScale(0, 1)));
      }
      const seconds = Math.round(tuneLength(t));
      const where = isCrabTune(t) ? 'The giant crab' : t === BREVET_TUNE ? "Chamberlain's page" : (t.heard ?? WHERE[t.where ?? 'battle']) + (t.side ? `  ·  ${tabOf(t.side)}` : '');
      const note = this.add.text(left + bw + 30, y + y2, t.note, { ...lettering(s2), color: FAINT, wordWrap: { width: tuneW - bw - 120 } }); // (all of one size: a long one has two lines)
      grid.add([
        makeButton(this, left + 10, y + 9, bw, bh, on ? 'Stop' : 'Play', () => (on ? music.stop() : music.playChosen([...every.slice(every.indexOf(t)), ...every.slice(0, every.indexOf(t))])), { look: on ? 'gold' : 'cream', fontSize: big ? 24 : 17 }),
        this.add.text(left + bw + 30, y + y1, t.title, { ...lettering(s1, 'bold'), color: INK }),
        note,
        this.add.text(left + tuneW - 20, y + y1, where, { ...lettering(big ? 21 : 17, 'bold'), color: INK }).setOrigin(1, 0),
        this.add.text(left + tuneW - 20, y + y2, `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`, { ...lettering(big ? 19 : 17), color: FAINT }).setOrigin(1, 0),
      ]);
    });
    if (big) return;
    grid.add((this.foot = this.add.text(GAME_W / 2, GAME_H - 41, this.footText(), { ...lettering(18, 'bold'), color: '#fff8e0' }).setOrigin(0.5).setStroke('#101c44', 5)));
  }

  private footText() {
    if (!music.isEnabled || !getVolume('music')) return 'The music is off. Turn it on in Options to listen.';
    return ALL_TUNES.some((t) => isCrabTune(t) && t.id === music.current?.id) ? 'This one goes round until you stop it' : 'When a tune ends, the next one plays';
  }

  update() {
    this.foot?.setText(this.footText()); // Options can be open over the list, and turn the music off
    if (this.progress) this.progress.scaleX = music.current?.done ?? 0;
  }

  private showRows() {
    this.progress = null;
    this.foot = null;
    this.grid?.destroy();
    const grid = (this.grid = this.add.container(0, 0));
    if (this.tab === 'music') return this.showTunes(grid);
    if (this.kind === 'places') return this.showPlaces(grid);
    const { cols, rows, cellW, cellH, left, top, k } = this.at;
    const all = this.shown();
    if (!all.length) this.nothing(grid);
    const from = this.row * cols;
    const people = all.slice(from, from + rows * cols);
    people.forEach((p, i) => {
      const x = left + (i % cols) * cellW + cellW / 2;
      const y = top + Math.floor(i / cols) * cellH;
      const mark = this.add.graphics().lineStyle(4, 0xffc21a, 1).strokeRect(x - 55 * k, y + 1, 110 * k, 138 * k).setVisible(false);
      const name = this.add
        .text(x, y + 143 * k, p.character.name, { ...lettering(this.phone ? 17 : 15, 'bold'), color: INK, align: 'center' })
        .setOrigin(0.5, 0)
        .setWordWrapWidth(this.phone ? 0 : cellW - 12);
      if (this.phone) name.setScale(Math.min(1, (cellW - 18) / name.width));
      const zone = this.add.zone(x, y + cellH / 2, cellW - 6, cellH - 4).setInteractive({ useHandCursor: true });
      zone.on('pointerover', () => mark.setVisible(true));
      zone.on('pointerout', () => mark.setVisible(false));
      onTap(zone, () => {
        music.unlock();
        sfx.play((s, t) => s.beep(t));
        this.showDetail(p);
      });
      grid.add([makePortrait(this, p.character, x, y + 70 * k, 132 * k), mark, name, zone]);
      if (isDrawn(p.character)) grid.add(drawnTag(this, x, y + 124 * k));
    });
    if (this.phone) return;
    const drawn = all.filter((p) => isDrawn(p.character)).length;
    this.count(grid, (people.length < all.length ? `${from + 1}-${from + people.length} of ${all.length}` : all.length === 1 ? '1 person' : `${all.length} people`) + (drawn ? `  ·  ${drawn} still drawn` : ''));
  }

  private count(grid: Phaser.GameObjects.Container, says: string) {
    grid.add(this.add.text(GAME_W / 2, GAME_H - 41, says, { ...lettering(18, 'bold'), color: '#fff8e0' }).setOrigin(0.5).setStroke('#101c44', 5));
  }

  private showPlaces(grid: Phaser.GameObjects.Container) {
    const { rows, cellH, left, top, placeCols: cols, cellW, cols: portraits } = this.at;
    const w = (cellW * portraits) / cols;
    const k = this.phone ? this.at.k * 0.94 : 1;
    const [pw, ph] = [PICTURE.w * k, PICTURE.h * k];
    const all = this.shownPlaces();
    if (!all.length) this.nothing(grid);
    const from = this.row * cols;
    const places = all.slice(from, from + rows * cols);
    places.forEach((p, i) => {
      const x = left + (i % cols) * w + w / 2;
      const y = top + Math.floor(i / cols) * cellH;
      const mark = this.add.graphics().lineStyle(4, 0xffc21a, 1).strokeRect(x - pw / 2 - 4, y + 2, pw + 8, ph + 8).setVisible(false);
      const name = this.add.text(x, y + ph + 13, captionOf(p), { ...lettering(this.phone ? 19 : 15, 'bold'), color: INK }).setOrigin(0.5, 0);
      // a long one takes two lines, and doesn't shrink until nobody can read it
      if (name.width > (w - 22) * 1.15) name.setText(captionOf(p).replace(' (', '\n(')).setFontSize(lettering(this.phone ? 17 : 14, 'bold').fontSize).setAlign('center').setWordWrapWidth(w - 14).setLineSpacing(-5).setY(y + ph + 6);
      name.setScale(Math.min(1, (w - 14) / name.width));
      const zone = this.add.zone(x, y + cellH / 2, w - 6, cellH - 4).setInteractive({ useHandCursor: true });
      zone.on('pointerover', () => mark.setVisible(true));
      zone.on('pointerout', () => mark.setVisible(false));
      onTap(zone, () => {
        music.unlock();
        sfx.play((s, t) => s.beep(t));
        this.showDetail(p);
      });
      grid.add([placePicture(this, p, x, y + ph / 2 + 6, k), mark, name, zone]);
    });
    if (!this.phone) this.count(grid, places.length < all.length ? `${from + 1}-${from + places.length} of ${all.length}` : all.length === 1 ? '1 place' : `${all.length} places`);
  }

  private closeSong() {
    this.song?.destroy();
    this.song = null;
    sfx.hush();
    music.play('title');
  }

  private closeDetail() {
    this.detail?.destroy();
    this.detail = null;
    this.tell();
    music.play('title'); // the crab's boss music stops when its page is put away
  }

  /** Everyone on this tab, or every place, in turn, round and round. */
  private turnDetail(by: number) {
    const places = this.kind === 'places';
    const all = places ? this.shownPlaces() : this.shown();
    const at = all.findIndex((p) => ('character' in p ? p.character.id : p.id) === this.detail?.name);
    this.turnTo(all, (at + by + all.length) % all.length);
  }

  /** One of a list, with the row it is in on the screen behind its page. */
  private turnTo(all: readonly (Person | Place)[], next: number) {
    const places = this.kind === 'places';
    // keep whoever it is in view behind the panel
    const row = Math.floor(next / (places ? this.at.placeCols : this.at.cols));
    if (row < this.row) this.bar.scrollTo(row);
    else if (row >= this.row + this.at.rows) this.bar.scrollTo(row - this.at.rows + 1);
    this.showDetail(all[next]);
  }

  private showDetail(p: Person | Place) {
    this.closeDetail();
    this.finder.leave();
    if (!('character' in p)) {
      this.detail = placeCard(this, p, { close: () => this.closeDetail(), open: (who) => popPage(this, who), turn: (by) => this.turnDetail(by) });
      if (this.phone) enlarge(this.detail, 1.25, CARD_MIDDLE);
      return this.tell();
    }
    // the crab's page brings its boss music
    if (p.character.id === CRAB_SPEAKER) music.play('crab');
    this.detail = personCard(this, p, {
      close: () => this.closeDetail(),
      open: (who) => popPage(this, who),
      turn: (by) => this.turnDetail(by),
      sing: () => {
        this.song = brevetSong(this, p.character, () => this.closeSong());
        if (this.phone) enlarge(this.song, 1.19, CARD_MIDDLE);
      },
    });
    if (this.phone) enlarge(this.detail, 1.25, CARD_MIDDLE);
    this.tell();
  }
}

export class PeopleScene extends ShelfScene {
  constructor() {
    super('people');
  }
}

export class PlacesScene extends ShelfScene {
  constructor() {
    super('places');
  }
}

export class MusicScene extends ShelfScene {
  constructor() {
    super('music');
  }
}
