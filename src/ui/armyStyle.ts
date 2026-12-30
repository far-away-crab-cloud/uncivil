// The window where the look of the units is chosen (Army style, in the options): a button for each style, and every kind of
// unit of both sides of the war being played in the one chosen. It is the same on a computer and on a phone, so everything in it is large.
// The window for the ground (terrainStyle.ts) has the same frame.

import type * as Phaser from 'phaser';
import { UNIT_STATS } from '../engine/data';
import type { Unit } from '../engine/types';
import { wanted as onPhone } from './phoneSize';
import { STYLE_NAMES, STYLE_NOTES, UNIT_STYLES } from '@setting/ui/armySets';
import { makeUnitCounter } from './draw';
import { getUnitMotion, getUnitStyle, setUnitMotion, setUnitStyle } from './settings';
import { lettering } from './theme';
import { dialogPanel, makeButton, makeScrollbar, plaque } from './widgets';
import { FIRST, SIDE } from '../engine/sides';
import { kindsOfWar } from '../war/kindsIn';
import { wearersOf } from '../war/peoples';

const W = 1120;
const H = 596;
const LEFT = 640 - W / 2;
const COLUMNS = 5;
/** Rows of units at a time. */
const SEEN = 3;

interface Choice<S extends string> {
  styles: readonly S[];
  names: Record<S, string>;
  notes: Record<S, string>;
  /** Buttons in a row; there is room for two rows. */
  across: number;
  get: () => S;
  set: (style: S) => void;
  /** Called after every choice. */
  changed: () => void;
}

/**
 * A window with a button for each style, in the middle of a screen `height` tall. `show` puts the one chosen on the page, in the
 * box given, and again after each choice.
 */
export function styleWindow<S extends string>(scene: Phaser.Scene, to: Phaser.GameObjects.Container, height: number, title: string, choice: Choice<S>, show: (page: Phaser.GameObjects.Container, box: { x: number; y: number; w: number; h: number }, again: () => void) => void) {
  // on a phone the buttons are taller, for a finger, as far as the screen has room
  const taller = onPhone() ? Math.max(0, Math.min(18, Math.floor((height - H - 40) / 2))) : 0;
  const tall = H + 2 * taller;
  const y = Math.max(20, Math.round((height - tall) / 2));
  const layer = scene.add.container(0, 0);
  to.add(layer);
  const stop = (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => ev.stopPropagation();
  const shade = scene.add.rectangle(-400, -400, 2080, 1700, 0x000000, 0.55).setOrigin(0).setInteractive();
  shade.on('pointerdown', (p: Phaser.Input.Pointer, px: number, py: number, ev: Phaser.Types.Input.EventData) => {
    stop(p, px, py, ev);
    layer.destroy();
  });
  const back = scene.add.rectangle(LEFT, y, W, tall, 0x000000, 0).setOrigin(0).setInteractive();
  back.on('pointerdown', stop);
  const box = { x: LEFT + 26, y: y + 182 + 2 * taller, w: W - 52, h: 322 };
  const frame = scene.add.graphics();
  frame.fillStyle(0x101c44, 1).fillRoundedRect(box.x - 2, box.y - 2, box.w + 4, box.h + 4, 8);
  layer.add([shade, back, dialogPanel(scene, LEFT, y, W, tall), plaque(scene, 640, y, title, 'brown', { size: 22, centered: true }), frame]);

  let page = scene.add.container(0, 0);
  layer.add(page);
  // the line about the style is under the last row of buttons
  const lower = (2 - Math.ceil(choice.styles.length / choice.across)) * (30 + taller / 2);
  const draw = () => {
    page.destroy();
    page = scene.add.container(0, 0);
    layer.add(page);
    const step = (W - 48) / choice.across;
    choice.styles.forEach((s, i) => {
      const button = makeButton(scene, LEFT + 24 + (i % choice.across) * step + 4, y + 32 + Math.floor(i / choice.across) * (60 + taller), step - 8, 54 + taller, choice.names[s], () => {
        choice.set(s);
        again();
      }, { look: s === choice.get() ? 'gold' : 'cream', fontSize: 17 });
      page.add(button);
    });
    page.add(scene.add.text(640, y + 164 + 2 * taller - lower, choice.notes[choice.get()], { ...lettering(17), color: '#55607f' }).setOrigin(0.5));
    show(page, box, again);
    page.add(makeButton(scene, LEFT + W - 208, y + tall - 78, 180, 54, 'Close', () => layer.destroy(), { look: 'blue', fontSize: 19 }));
  };
  const again = () => {
    draw();
    choice.changed();
  };
  draw();
  return layer;
}

/** Adds the window to `to`, in the middle of a screen `height` tall. `changed` is called after every choice. */
export function openArmyStyle(scene: Phaser.Scene, to: Phaser.GameObjects.Container, height: number, changed: () => void) {
  const { types, battles } = kindsOfWar(FIRST);
  const rows = Math.ceil(types.length / COLUMNS);
  let top = 0;
  return styleWindow(scene, to, height, 'Army style', { styles: UNIT_STYLES, names: STYLE_NAMES, notes: STYLE_NOTES, across: Math.min(7, UNIT_STYLES.length), get: getUnitStyle, set: setUnitStyle, changed }, (page, box, again) => {
    // the units stand on grass, as on the map
    page.add(scene.add.graphics().fillStyle(0x6b8a45, 1).fillRoundedRect(box.x, box.y, box.w, box.h, 7));
    const barred = rows > SEEN;
    const wide = (box.w - (barred ? 50 : 0)) / COLUMNS;
    const units = scene.add.container(0, 0);
    page.add(units);
    const fill = () => {
      units.removeAll(true);
      types.slice(top * COLUMNS, (top + SEEN) * COLUMNS).forEach((type, i) => {
        const cx = box.x + ((i % COLUMNS) + 0.5) * wide;
        const cy = box.y + 50 + Math.floor(i / COLUMNS) * 107;
        // of those who have it, facing each other as in battle
        const wearers = wearersOf(battles, type).sort((a, b) => Number(SIDE[a.side].facesLeft) - Number(SIDE[b.side].facesLeft));
        wearers.forEach(({ side, people }, k) => {
          const unit = { id: `style-${type}`, side, people, type, x: 0, y: 0, hp: 100, acted: false } as Unit;
          units.add(makeUnitCounter(scene, unit).setPosition(cx + (wearers.length === 1 ? 0 : k ? 48 : -48), cy).setScale(1.35));
        });
        units.add(scene.add.text(cx, cy + 43, UNIT_STATS[type].label, { ...lettering(17, 'bold'), color: '#fff8e0' }).setOrigin(0.5).setStroke('#1a1a1a', 4));
      });
    };
    fill();
    if (barred) {
      const bar = makeScrollbar(scene, box.x + box.w - 44, box.y + 8, box.h - 16, {
        total: rows,
        visible: SEEN,
        drag: box.w,
        onScroll: (row) => {
          top = row;
          fill();
        },
      });
      page.add(bar);
      if (top) bar.scrollTo(top);
    }
    page.add(
      makeButton(scene, box.x + 2, box.y + box.h + 14, 300, 54, `Units that move: ${getUnitMotion() ? 'on' : 'off'}`, () => {
        setUnitMotion(!getUnitMotion());
        again();
      }, { fontSize: 17 }),
    );
  });
}
