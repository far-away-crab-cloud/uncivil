// The table of what a unit can do, in the side panel: movement, health, range, moving and attacking in one
// turn, Nerve, quality, ammunition, notes.

import type * as Phaser from 'phaser';
import { STAR_GIVES } from '../engine/veterans';
import { TOUGH } from '../engine/hits';
import { notesThatFit, type UnitRow } from './unitRow';
import { drawQuality } from './qualitySign';
import { INK, INK_NUM, lettering } from './theme';

const URL_ = new URL('../assets/ui/attributes.png', import.meta.url).href;
const KEY = 'unit-attributes';
const HITS_URL = new URL('../assets/ui/hits.png', import.meta.url).href;
const HITS_KEY = 'unit-hits';
const ICON = { w: 56, h: 32 };
const HEAD = 24;
const LINE = 0x8a97bd;

type Column = 'move' | 'health' | 'range' | 'both' | 'nerve' | 'veteran' | 'supply' | keyof NonNullable<UnitRow['hit']>;
/** What a heading means, its letter if the pictures are missing, which picture it has (of attributes.png, or of hits.png), and how wide it is, of 256. */
interface Heading {
  of: Column;
  letter: string;
  /** Its name and what it is in a few words, for the list on the Unit types screen. */
  name: string;
  short: string;
  means: string;
  w: number;
  frame: number;
  hits?: true;
}
const COLUMNS: Heading[] = [
  { of: 'move', letter: 'M', name: 'Movement', short: 'tiles it can go in a turn on open ground', means: 'Movement: how far it can go in a turn. Rough ground costs more', w: 30, frame: 0 },
  { of: 'health', letter: '+', name: 'Health', short: 'out of 100. A unit that has less hits less hard', means: 'Health, out of 100. With less of it, a unit also hits less hard', w: 40, frame: 1 },
  { of: 'range', letter: 'R', name: 'Range', short: 'how many tiles away it can attack', means: 'Range: how many tiles away it can attack', w: 36, frame: 2 },
  { of: 'both', letter: 'A+', name: 'Move and attack', short: 'whether it can do both in the same turn', means: 'Attack move: whether it can move and then attack in the same turn', w: 36, frame: 3 },
  { of: 'nerve', letter: 'N', name: 'Nerve', short: 'times in 10 it holds when it is hit hard', means: 'Nerve, from 1 to 9: how many times in 10 it holds when one attack takes a fifth of its health. The number in brackets is its commander\'s, and is lost when the commander leaves the field', w: 40, frame: 5, hits: true },
  { of: 'veteran', letter: '±', name: 'Quality', short: 'green, regular or veteran, from −3 to +3', means: `Quality: how good it is for its kind, from −3 for the greenest to +3 for the best there were. Each step is 1 Nerve. From +1 also ${STAR_GIVES[0]}, from +2 ${STAR_GIVES[1]}, at +3 ${STAR_GIVES[2]}. Veterans get better in a campaign`, w: 36, frame: 4 },
  { of: 'supply', letter: 'A', name: 'Ammunition', short: 'how many times it can fire, where that is counted', means: 'Ammunition left. ∞ means it cannot run out in this battle', w: 38, frame: 5 },
];
/** What a war with base damage, armor and toughness has besides. */
const HITS: Heading[] = [
  { of: 'melee', letter: 'Me', name: 'Melee damage', short: 'what it takes off a unit in the next tile, of 100 health', means: 'Melee: its damage, out of 100 health, to a unit in the next tile, before the armor and toughness of that unit count. It goes down by a fifth at 80, 60, 40 and 20 health', w: 0, frame: 0, hits: true },
  { of: 'ranged', letter: 'Ra', name: 'Ranged damage', short: 'the same from farther away. In brackets: how many tiles', means: 'Ranged: its damage, out of 100 health, from a distance, before the armor and toughness of its target count. The number in brackets is how many tiles away it can be', w: 0, frame: 1, hits: true },
  { of: 'armor', letter: 'Ar', name: 'Armor', short: 'taken off every hit on it. 0 is none, 10 is full plate', means: 'Armor: this much is taken off the base damage of every hit on it, melee or ranged', w: 0, frame: 2, hits: true },
  { of: 'toughness', letter: 'To', name: 'Toughness', short: `each point takes ${Math.round(TOUGH * 100)}% off what gets through the armor`, means: `Toughness: each point takes ${Math.round(TOUGH * 100)}% off what gets through its armor, melee or ranged`, w: 0, frame: 3, hits: true },
  // javelins, and not a cartridge
  { of: 'supply', letter: 'A', name: 'Ammunition', short: 'how many times it can throw in a battle. Most kinds never run out', means: 'Ammunition: how many times it can still throw in this battle, of how many. ∞ means it cannot run out, or that it fights hand to hand only', w: 0, frame: 4, hits: true },
];
const heading = (of: Column): Heading => HITS.find((c) => c.of === of) ?? COLUMNS.find((c) => c.of === of)!;
/** The columns such a war has, in two rows of as many: how far it reaches is in the box of its ranged damage. */
const TWO_ROWS = ([['move', 'health', 'melee', 'ranged', 'nerve'], ['toughness', 'armor', 'both', 'supply', 'veteran']] as Column[][]).map((r) => r.map((of) => ({ ...heading(of), w: 256 / r.length })));
/** The headings of a row's table, in their order. */
export const headingsOf = (row: UnitRow): readonly Heading[] => (row.hit ? TWO_ROWS.flat() : COLUMNS);

/** The picture of a heading, or its letter where the pictures did not load. */
export const headingPicture = (scene: Phaser.Scene, c: Heading, x: number, y: number, scale = 0.62): Phaser.GameObjects.Image | Phaser.GameObjects.Text => {
  const key = c.hits ? HITS_KEY : KEY;
  return scene.textures.exists(key)
    ? scene.add.image(x, y, key, c.frame).setScale(scale).setTint(INK_NUM)
    : scene.add.text(x, y, c.letter, { ...lettering(14, 'bold'), color: INK }).setOrigin(0.5);
};

/** The pictures after those of the headings. */
const FRAME = { medical: 6, Y: 7, N: 8 };
const MEDICAL = 'Medical supplies: how much health it can still give back to units beside it. The more of your army is on the field, the more it carries';

export function loadAttributes(scene: Phaser.Scene) {
  if (!scene.textures.exists(KEY)) scene.load.spritesheet(KEY, URL_, { frameWidth: ICON.w, frameHeight: ICON.h });
  if (!scene.textures.exists(HITS_KEY)) scene.load.spritesheet(HITS_KEY, HITS_URL, { frameWidth: ICON.w, frameHeight: ICON.h });
}

/** How many lines of notes a card has at most, where nothing else needs the room. */
export const NOTE_LINES = 3;

/** The notes under a table, in as many lines as they may take. */
function notesUnder(scene: Phaser.Scene, row: UnitRow, x: number, y: number, w: number, lines: number): Phaser.GameObjects.Text {
  // the whole width of the table, with no heading: they are plainly notes, and a heading beside them cost a fifth of every line
  const note = scene.add.text(x + 6, y, '', { ...lettering(13), color: INK }).setWordWrapWidth(w - 12).setName('unit notes');
  // (the dot stays with the note before it, at the end of a line and never at the start of one)
  const joined = (notes: string[]) => notes.join('\u00a0· ');
  return note.setText(joined(notesThatFit(row, (notes) => note.setText(joined(notes)).getWrappedText().length <= lines)));
}

/** How high the table will be, without drawing it. */
export function unitTableHeight(scene: Phaser.Scene, row: UnitRow, w: number, lines: number): number {
  const under = (HEAD + 26) * (row.hit ? TWO_ROWS.length : 1);
  if (!row.notes.length) return under;
  const note = notesUnder(scene, row, 0, 0, w, lines);
  const h = under + note.height + 8;
  note.destroy();
  return h;
}

/**
 * Draws the table into `into`, `w` wide, by its top left corner, and returns its height. Pointing at a heading says what it means.
 * The notes take `lines` lines at most: those that say what the unit always is go first (notesThatFit).
 */
export function drawUnitTable(scene: Phaser.Scene, into: Phaser.GameObjects.Container, row: UnitRow, x: number, y: number, w: number, lines = NOTE_LINES): number {
  const text = (tx: number, ty: number, s: string, size: number, style: '' | 'bold' = '') => scene.add.text(tx, ty, s, { ...lettering(size, style || undefined), color: INK });
  // the notes have a line of their own: beside six columns they would be a word wide
  const columns = HEAD + 26;
  const rows = row.hit ? TWO_ROWS : [COLUMNS];
  const under = columns * rows.length;
  const note = notesUnder(scene, row, x, y + under + 4, w, lines);
  const h = row.notes.length ? under + note.height + 8 : under;
  const g = scene.add.graphics();
  g.fillStyle(LINE, 0.22);
  rows.forEach((_, i) => g.fillRect(x, y + i * columns, w, HEAD));
  g.lineStyle(1, LINE).strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  rows.forEach((_, i) => {
    if (i) g.lineBetween(x, y + i * columns + 0.5, x + w, y + i * columns + 0.5);
    g.lineBetween(x, y + i * columns + HEAD + 0.5, x + w, y + i * columns + HEAD + 0.5);
  });
  if (row.notes.length) g.lineBetween(x, y + under + 0.5, x + w, y + under + 0.5);
  const tip = scene.add.container(0, 0).setVisible(false);
  into.setDataEnabled();
  const explain = (zone: Phaser.GameObjects.Zone, means: string) => {
    zone.on('pointerover', () => {
      into.data.set('open', zone.name);
      tip.removeAll(true);
      const says = text(x + 8, y - 8, means, 14).setWordWrapWidth(w - 16).setOrigin(0, 1).setName('heading means'); // over the table, so that its values can still be read
      const box = scene.add.rectangle(x, y - 2, w, says.height + 13, 0xfffdf0).setOrigin(0, 1).setStrokeStyle(2, INK_NUM);
      tip.add([box, says]).setVisible(true);
    });
    zone.on('pointerout', () => {
      into.data.remove('open');
      tip.setVisible(false);
    });
  };
  into.add([g, note]);
  const medical = (c: Heading) => c.of === 'supply' && row.medical;
  rows.forEach((all, n) => {
    const top = y + n * columns;
    let cx = x;
    all.forEach((c, i) => {
      const said = String(c.of in (row.hit ?? {}) ? row.hit![c.of as keyof NonNullable<UnitRow['hit']>] : row[c.of as Exclude<Column, keyof NonNullable<UnitRow['hit']>>]);
      const [key, frame] = medical(c) ? [KEY, FRAME.medical] : [c.hits ? HITS_KEY : KEY, c.frame];
      const cw = Math.round((c.w * w) / 256);
      const mid = cx + cw / 2;
      const picture = scene.textures.exists(key)
        ? scene.add.image(Math.round(mid), top + HEAD / 2, key, frame).setScale(0.62).setTint(INK_NUM)
        : text(mid, top + HEAD / 2, c.letter, 14, 'bold').setOrigin(0.5);
      const value = text(mid, top + HEAD + 4, said, 15, 'bold').setOrigin(0.5, 0).setName(`unit ${c.of}`);
      if (said === '∞') value.setFontFamily('sans-serif').setFontSize(24).setY(top + HEAD - 2); // the pixel letters have only a dot for it
      value.setScale(Math.min(1, (cw - 6) / Math.max(1, value.width)));
      const zone = scene.add.zone(cx, top, cw, columns).setOrigin(0).setInteractive().setName(`heading ${c.of}`);
      explain(zone, medical(c) ? MEDICAL : c.of === 'nerve' && row.nerveNow ? `${row.nerveNow}.\n${c.means}` : c.of === 'veteran' && row.veteranNow ? `${row.veteranNow}.\n${c.means}` : (c.of === 'melee' || c.of === 'ranged') && row.powerNow?.[c.of] ? `${row.powerNow[c.of]}.\n${c.means}` : c.means);
      // yes and no are a green check mark and a red X
      const answer = said;
      if (c.of === 'both' && (answer === 'Y' || answer === 'N') && scene.textures.exists(KEY)) {
        value.setVisible(false);
        into.add(scene.add.image(Math.round(mid), top + HEAD + 13, KEY, FRAME[answer]).setScale(0.62).setTint(answer === 'Y' ? 0x2e7d32 : 0xb3261e).setName(answer === 'Y' ? 'yes' : 'no'));
      }
      if (c.of === 'veteran' && row.veteranNow) {
        // the sign that is on its counter, and how far it goes
        const sign = scene.add.graphics().setName('quality');
        value.setX(mid + 9);
        drawQuality(sign, Math.round(mid - 8), top + HEAD + 13, Number(row.veteran.replace('−', '-')));
        into.add(sign);
      }
      into.add([picture, value, zone]);
      cx += cw;
      if (i < all.length - 1) g.lineBetween(cx + 0.5, top, cx + 0.5, top + columns);
    });
  });
  into.add(tip);
  return h;
}
