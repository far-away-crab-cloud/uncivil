// The table of what a unit can do, in the side panel: movement, health, range, moving and attacking in one
// turn, Nerve, veteran stars, ammunition, notes.

import type * as Phaser from 'phaser';
import { STAR_GIVES } from '../engine/veterans';
import { notesThatFit, type UnitRow } from './unitRow';
import { INK, INK_NUM, lettering } from './theme';

const URL_ = new URL('../../uncivil/src/assets/units/attributes.png', import.meta.url).href;
const KEY = 'unit-attributes';
const ICON = { w: 56, h: 32 };
const HEAD = 24;
const LINE = 0x8a97bd;

type Column = 'move' | 'health' | 'range' | 'both' | 'nerve' | 'veteran' | 'supply';
/** What each heading means, its letter if the pictures are missing, which picture it has, and how wide it is, of 256. */
const COLUMNS: { of: Column; letter: string; word?: string; means: string; w: number; frame: number }[] = [
  { of: 'move', letter: 'M', means: 'Movement: how far it can go in a turn. Rough ground costs more', w: 30, frame: 0 },
  { of: 'health', letter: '+', means: 'Health, out of 10. With less of it, a unit also hits less hard', w: 40, frame: 1 },
  { of: 'range', letter: 'R', means: 'Range: how many tiles away it can attack', w: 36, frame: 2 },
  { of: 'both', letter: 'A+', means: 'Attack move: whether it can move and then attack in the same turn', w: 36, frame: 3 },
  { of: 'nerve', letter: 'N', means: 'Nerve, from 1 to 9: how many times in 10 it holds when one attack takes a fifth of its health. The number in brackets is its commander\'s, and is lost when the commander leaves the field', w: 40, frame: -1 },
  { of: 'veteran', letter: '★', means: `Veterans: stars earned in earlier battles of a campaign. ★ ${STAR_GIVES[0]}, ★★ also ${STAR_GIVES[1]}, ★★★ also ${STAR_GIVES[2]}`, w: 36, frame: 4 },
  { of: 'supply', letter: 'A', means: 'Ammunition left. ∞ means it cannot run out in this battle', w: 38, frame: 5 },
];
/** The pictures after those of the headings. */
const FRAME = { medical: 6, Y: 7, N: 8 };
const MEDICAL = 'Medical supplies: how much health it can still give back to units beside it. The more of your army is on the field, the more it carries';

export function loadAttributes(scene: Phaser.Scene) {
  if (!scene.textures.exists(KEY)) scene.load.spritesheet(KEY, URL_, { frameWidth: ICON.w, frameHeight: ICON.h });
}

/** How many lines of notes a card has at most, where nothing else needs the room. */
export const NOTE_LINES = 3;

/**
 * Draws the table into `into`, `w` wide, by its top left corner, and returns its height. Pointing at a heading says what it means.
 * The notes take `lines` lines at most: those that say what the unit always is go first (notesThatFit).
 */
export function drawUnitTable(scene: Phaser.Scene, into: Phaser.GameObjects.Container, row: UnitRow, x: number, y: number, w: number, lines = NOTE_LINES): number {
  const text = (tx: number, ty: number, s: string, size: number, style: '' | 'bold' = '') => scene.add.text(tx, ty, s, { ...lettering(size, style || undefined), color: INK });
  // the notes have a line of their own: beside six columns they would be a word wide
  const under = HEAD + 26;
  // the whole width of the table, with no heading: they are plainly notes, and a heading beside them cost a fifth of every line
  const note = text(x + 6, y + under + 4, '', 13).setWordWrapWidth(w - 12).setName('unit notes');
  // (the dot stays with the note before it, at the end of a line and never at the start of one)
  const joined = (notes: string[]) => notes.join('\u00a0· ');
  note.setText(joined(notesThatFit(row, (notes) => note.setText(joined(notes)).getWrappedText().length <= lines)));
  const h = row.notes.length ? under + note.height + 8 : under;
  const g = scene.add.graphics();
  g.fillStyle(LINE, 0.22).fillRect(x, y, w, HEAD);
  g.lineStyle(1, LINE).strokeRect(x + 0.5, y + 0.5, w - 1, h - 1).lineBetween(x, y + HEAD + 0.5, x + w, y + HEAD + 0.5);
  if (row.notes.length) g.lineBetween(x, y + under + 0.5, x + w, y + under + 0.5);
  const tip = scene.add.container(0, 0).setVisible(false);
  into.add([g, note]);
  let cx = x;
  COLUMNS.forEach((c, i) => {
    const medical = c.of === 'supply' && row.medical;
    const cw = Math.round((c.w * w) / 256);
    const mid = cx + cw / 2;
    // Nerve has its word for a heading: no picture says it, and a flag is an objective elsewhere
    const picture = c.frame < 0
      ? text(mid, y + HEAD / 2, 'Nerve', 12, 'bold').setOrigin(0.5)
      : scene.textures.exists(KEY)
      ? scene.add.image(Math.round(mid), y + HEAD / 2, KEY, medical ? FRAME.medical : c.frame).setScale(0.62).setTint(INK_NUM)
      : text(mid, y + HEAD / 2, c.letter, 14, 'bold').setOrigin(0.5);
    if (c.frame < 0) picture.setScale(Math.min(1, (cw - 4) / picture.width));
    const value = text(mid, y + HEAD + 4, row[c.of], 15, 'bold').setOrigin(0.5, 0).setName(`unit ${c.of}`);
    if (row[c.of] === '∞') value.setFontFamily('sans-serif').setFontSize(24).setY(y + HEAD - 2); // the pixel letters have only a dot for it
    value.setScale(Math.min(1, (cw - 6) / Math.max(1, value.width)));
    const zone = scene.add.zone(cx, y, cw, under).setOrigin(0).setInteractive().setName(`heading ${c.of}`);
    zone.on('pointerover', () => {
      tip.removeAll(true);
      const says = text(x + 8, y - 8, medical ? MEDICAL : c.means, 14).setWordWrapWidth(w - 16).setOrigin(0, 1).setName('heading means'); // over the table, so that its values can still be read
      const box = scene.add.rectangle(x, y - 2, w, says.height + 13, 0xfffdf0).setOrigin(0, 1).setStrokeStyle(2, INK_NUM);
      tip.add([box, says]).setVisible(true);
    });
    zone.on('pointerout', () => tip.setVisible(false));
    // yes and no are a green check mark and a red X
    const answer = row[c.of];
    if (c.of === 'both' && (answer === 'Y' || answer === 'N') && scene.textures.exists(KEY)) {
      value.setVisible(false);
      into.add(scene.add.image(Math.round(mid), y + HEAD + 13, KEY, FRAME[answer]).setScale(0.62).setTint(answer === 'Y' ? 0x2e7d32 : 0xb3261e).setName(answer === 'Y' ? 'yes' : 'no'));
    }
    into.add([picture, value, zone]);
    cx += cw;
    if (i < COLUMNS.length - 1) g.lineBetween(cx + 0.5, y, cx + 0.5, y + under);
  });
  into.add(tip);
  return h;
}
