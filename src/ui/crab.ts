import * as Phaser from 'phaser';
import { PERCH } from './crabDreamPath';
import { music } from '../audio/music';
import { sfx, type Voice } from '../audio/sfx';
import { GAME_H, GAME_W, INK, lettering } from './theme';
import { shake } from './shake';
import { touching } from './touch';
import { dialogPanel, plaque } from './widgets';
import { pick } from './pick';
import { CRABS } from '@setting/ui/crab';
import type { CrabFacts } from './crabFacts';

// What it looks like and what is said, by it and of it, is the era's own.
export { CRABS, pick };
let now: CrabFacts = CRABS[0];
export let {
  CRAB_NAME,
  CRAB_SHELL,
  CRAB_METAL,
  CRAB_CHARGING,
  CRAB_FIRING,
  CRAB_UNITS,
  CRAB_CORPS,
  CRAB_COMMANDERS,
  CRAB_JOKES,
  COMMANDER_CRAB_GONE,
  COMMANDER_BACK_TO_WAR,
  COMMANDER_RUDE_CRAB,
  COMMANDER_CRAB_LINES,
  crabHeadline,
  CRAB_DECKS,
  crabStory,
  crabWitnesses,
  crabClaimHeadline,
  CRAB_CLAIM_DECKS,
  crabClaimStory,
  CRAB_RISING,
  CRAB_LINES,
  CRAB_WARNINGS,
  CRAB_BALLAD,
  CRAB_TRIUMPH,
  CRAB_DYING,
  CRAB_BIOS,
  CRAB_HEARTS,
} = now;

/**
 * The giant crab's four poses: standing, scuttling, striking, hurt. Each is drawn 128 pixels square in a frame
 * 192 wide, so that the striking claw, which reaches past the square, has room and stays out of the next pose.
 */
export let CRAB_KEY = 'giant-crab';
export const CRAB_FRAME = 128;
const CRAB_FRAME_W = 192;
export const CRAB_POSE = { stand: 0, scuttle: 1, strike: 2, hurt: 3 } as const;

/** Its 256x256 portrait, for the speech box. */
export let CRAB_FACE = 'giant-crab-portrait';

/** Charging and firing its laser eyes, crackling with lightning: 256x256, drawn a little larger than its poses. */
export let CRAB_LASER_POSE = 'giant-crab-laser';
/** Scale for the laser pose, as a share of the scale for its 128-pixel poses: the crab fills more of this picture. */
export const LASER_POSE_SCALE = 120 / 239;

/** Its laser's blue energy: a 4x4 sheet of 64x64 frames. */
export const CRAB_ZAP = 'crab-laser';
const ZAP_URL = new URL('../assets/effects/crab-laser.png', import.meta.url).href;
export const ZAP = {
  spark: 0,
  burst: 2,
  /** A straight beam, left to right across the whole frame: stretched along the laser. */
  beam: 4,
  bolt: 5,
  star: 9,
  blast: 10,
  ring: 11,
  lightning: 12,
  crackle: 13,
} as const;

/** The effects of its attacks: a 4x4 sheet of 64x64 frames, a row at a time. */
export const CRAB_FX = 'crab-effects';
const FX_URL = new URL('../assets/effects/crab-effects.png', import.meta.url).href;
export const CRAB_FX_FRAMES = {
  /** A tile on fire, looping. */
  fire: [0, 1, 2, 3],
  /** A small flame over a unit that is on fire, looping. */
  flame: [4, 5],
  /** A puff of its fire breath. */
  ball: [6, 7],
  /** Its mouth missile in flight, pointing right. */
  missile: [8, 9],
  /** A laser striking. */
  impact: [10, 11],
  /** The ring of its ground smash. */
  shock: [12, 13, 14, 15],
} as const;

/** The names its pictures go by. Every crab has its own, or a battle of one era would show the crab of another. */
export function crabKeys(crab: CrabFacts) {
  const n = CRABS.indexOf(crab);
  const own = n > 0 ? `-${n}` : '';
  return { poses: `giant-crab${own}`, face: `giant-crab-portrait${own}`, laser: `giant-crab-laser${own}` };
}

/** Its voice: a slow, grinding growl. */
const growl = (): Voice => ({ pitch: CRAB_METAL ? 46 : 52, size: 1.3, speed: 0.75, rough: 0.95, seed: 7, crab: true });
export let CRAB_VOICE = growl();

/**
 * From now on the crab is that of this era. A screen that may show it says so as it opens, and a battle again when it is taken up from
 * the main menu. Without an era, where all of them are shown, it is any of them.
 */
export function crabOf(era: string | null): void {
  now = era ? (CRABS.find((c) => c.eras.includes(era)) ?? CRABS[0]) : CRABS[Math.floor(Math.random() * CRABS.length)];
  ({
    CRAB_NAME,
    CRAB_SHELL,
    CRAB_METAL,
    CRAB_CHARGING,
    CRAB_FIRING,
    CRAB_UNITS,
    CRAB_CORPS,
    CRAB_COMMANDERS,
    CRAB_JOKES,
    COMMANDER_CRAB_GONE,
    COMMANDER_BACK_TO_WAR,
    COMMANDER_RUDE_CRAB,
    COMMANDER_CRAB_LINES,
    crabHeadline,
    CRAB_DECKS,
    crabStory,
    crabWitnesses,
    crabClaimHeadline,
    CRAB_CLAIM_DECKS,
    crabClaimStory,
    CRAB_RISING,
    CRAB_LINES,
    CRAB_WARNINGS,
    CRAB_BALLAD,
    CRAB_TRIUMPH,
    CRAB_DYING,
    CRAB_BIOS,
    CRAB_HEARTS,
  } = now);
  ({ poses: CRAB_KEY, face: CRAB_FACE, laser: CRAB_LASER_POSE } = crabKeys(now));
  CRAB_VOICE = growl();
  unsaid = [];
}

/** Every crab there is: the main menu shows any of them. */
export function loadCrab(scene: Phaser.Scene) {
  for (const crab of CRABS) {
    const art = crab.CRAB_ART;
    const { poses, face, laser } = crabKeys(crab);
    if (!scene.textures.exists(poses)) scene.load.spritesheet(poses, art.poses, { frameWidth: CRAB_FRAME_W, frameHeight: CRAB_FRAME });
    if (!scene.textures.exists(face)) scene.load.image(face, art.portrait);
    if (!scene.textures.exists(laser)) scene.load.image(laser, art.laser);
  }
  if (!scene.textures.exists(CRAB_FX)) scene.load.spritesheet(CRAB_FX, FX_URL, { frameWidth: 64, frameHeight: 64 });
  if (!scene.textures.exists(CRAB_ZAP)) scene.load.spritesheet(CRAB_ZAP, ZAP_URL, { frameWidth: 64, frameHeight: 64 });
}

/** The animations from the effects sheet, made once the sheet is loaded. */
export function crabAnims(scene: Phaser.Scene): boolean {
  if (!scene.textures.exists(CRAB_FX)) return false;
  scene.textures.get(CRAB_FX).setFilter(Phaser.Textures.FilterMode.NEAREST);
  const make = (key: keyof typeof CRAB_FX_FRAMES, frameRate: number, repeat: number) => {
    if (!scene.anims.exists(`crab-${key}`)) scene.anims.create({ key: `crab-${key}`, frames: scene.anims.generateFrameNumbers(CRAB_FX, { frames: [...CRAB_FX_FRAMES[key]] }), frameRate, repeat });
  };
  make('fire', 7, -1);
  make('flame', 6, -1);
  make('ball', 10, -1);
  make('missile', 12, -1);
  make('impact', 10, 0);
  make('shock', 12, 0);
  return true;
}

/** Who speaks for the crab in dialog. */
export const CRAB_SPEAKER = 'giant-crab';

export interface CrabLook {
  unit: string;
  corps: string;
  commander: string;
  rank: string;
  joke: [string, string];
}

/** Who a crab is: its regiment, corps, commander and its joke bonus, from its `look` (or its id, for an old save). */
export function crabLook(c: { id: number; look?: number }): CrabLook {
  const n = c.look ?? c.id * 37;
  const [commander, rank] = CRAB_COMMANDERS[n % CRAB_COMMANDERS.length];
  return {
    unit: CRAB_UNITS[n % CRAB_UNITS.length],
    corps: CRAB_CORPS[Math.floor(n / 7) % CRAB_CORPS.length],
    commander,
    rank,
    joke: CRAB_JOKES[Math.floor(n / 3) % CRAB_JOKES.length],
  };
}

/** One crab in so many recites its ballad. */
const BALLAD_ODDS = 1 / 20;

/** The voice for one of the crab's lines: a verse of its ballad is gurgled from beginning to end, other lines only begun. */
export const crabVoice = (text: string, voice: Voice = CRAB_VOICE): Voice => (CRAB_BALLAD.includes(text) ? { ...voice, whole: true } : voice);

/** How long a verse of the ballad must stay up, in milliseconds: its gurgling takes about 60 a letter, and then a breath. Nothing for other lines. */
export const verseMs = (text: string): number => (CRAB_BALLAD.includes(text) ? text.length * 65 + 1200 : 0);

/** What a crab says when it has come up: one line, or on a rare day the whole ballad. */
export const risingSpeech = (): string[] => (Math.random() < BALLAD_ODDS ? CRAB_BALLAD : [pick(CRAB_RISING)]);

/** What it shouts from there: always the first time, and now and then after that. */
const FAR_AWAY = "I'M NOT SMALL! I'M JUST FAR AWAY!";
let toldThem = false;

/**
 * The crab's cameo when Get crabby is turned on outside a battle: the screen shakes, its portrait rises beside
 * the cannon and it growls a warning in a speech box, or on a rare day recites its ballad, to its boss music. With `logo`, which says where the game's name is
 * on the screen, it may come up on top of that instead, far away. A click, or ten seconds, sends it back down (or brings the next verse)
 * and the title music returns.
 */
let cameoUp = false;
export const cameoShown = () => cameoUp;

/** What is left for it to say outside battles: its warnings and battle lines, shuffled, none twice until all are said. */
let unsaid: string[] = [];
let lastSaid = '';

function nextCameoLine(): string {
  if (!unsaid.length) {
    unsaid = Phaser.Utils.Array.Shuffle([...CRAB_WARNINGS, ...CRAB_LINES]);
    if (unsaid[unsaid.length - 1] === lastSaid) unsaid.reverse(); // not the same line twice across a reshuffle
  }
  return (lastSaid = unsaid.pop()!);
}

export function crabCameo(scene: Phaser.Scene, logo?: { left: number; top: number; scale: number }) {
  if (cameoUp) return; // one crab at a time
  cameoUp = true;
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => (cameoUp = false)); // left the screen while it was up
  sfx.play((s, t) => s.explosion(t));
  if (CRAB_METAL) {
    sfx.play((s, t) => s.toll(t + 0.9));
    sfx.play((s, t) => s.clang(t + 0.9, 1.7));
  }
  const ballad = Math.random() < BALLAD_ODDS;
  const far = !ballad && scene.textures.exists(CRAB_KEY) && Math.random() < 0.5 ? logo : undefined;
  const pages = ballad ? CRAB_BALLAD : [far && (!toldThem || Math.random() < 0.35) ? FAR_AWAY : nextCameoLine()];
  if (far) toldThem = true;
  shake(scene, 1200, far ? 0.006 : 0.012);
  music.unlock();
  music.play('crab'); // its boss music while it is up
  const layer = scene.add.container(0, 0).setDepth(300);
  const size = far ? PERCH.tall * far.scale : 300;
  const fx = far ? far.left + ((PERCH.from + PERCH.to) / 2) * far.scale : GAME_W - size / 2 - 120;
  // low on the screen, with room above for what it says
  const fy = far ? far.top + PERCH.feet * far.scale - size / 2 : GAME_H - size / 2 - 50;
  const body = far ? scene.add.image(fx, fy, CRAB_KEY, CRAB_POSE.stand).setScale(size / CRAB_FRAME) : null;
  /** How much of it is out of the ground, 0-1. */
  const rise = { out: 0 };
  const dig = () => body?.setPosition(body.x, fy + (1 - rise.out) * size).setCrop(0, 0, CRAB_FRAME_W, Math.round(CRAB_FRAME * rise.out));
  dig();
  const face = !far && scene.textures.exists(CRAB_FACE) ? scene.add.image(fx, GAME_H + size, CRAB_FACE).setScale(size / 256) : null;
  const w = ballad ? 540 : 470;
  const words = scene.add.text(0, 0, pages[pages.length - 1], { ...lettering(18), color: INK, lineSpacing: 4 }).setWordWrapWidth(w - 56);
  const h = Math.max(150, Math.ceil(words.height) + (ballad ? 84 : 62)); // taller for its longer speeches
  // a speech bubble over its head, kept on the screen, with a tail down to it, or under it when it stands at the top
  const bx = Math.max(12, Math.min(GAME_W - w - 12, fx - w / 2));
  const under = far && fy + size / 2 + 60 + h < GAME_H;
  const by = under ? fy + size / 2 + 40 : Math.max(24, fy - size / 2 - 24 - h);
  const box = scene.add.container(0, 0).setAlpha(0);
  const tail = scene.add.graphics();
  const tx = fx - 10;
  const [root, out] = under ? [by, -1] : [by + h, 1];
  tail.fillStyle(0x101c44, 1).fillTriangle(tx - 18, root - 4 * out, tx + 18, root - 4 * out, tx + 4, root + 26 * out);
  tail.fillStyle(0xfffdf0, 1).fillTriangle(tx - 11, root - 6 * out, tx + 11, root - 6 * out, tx + 3, root + 17 * out);
  box.add(tail);
  box.add(dialogPanel(scene, bx, by, w, h));
  box.add(plaque(scene, bx + 24, by, ballad ? 'The Ballad of the Crab' : `The ${CRAB_NAME}`, 'red', { size: 16 }));
  box.add(words.setPosition(bx + 28, by + 30).setText(pages[0])); // the box was measured for a whole verse, the opening is shorter
  const verse = scene.add.text(bx + w - 26, by + h - 20, '', { ...lettering(14), color: '#55607f' }).setOrigin(1, 1);
  box.add(verse);
  // a click anywhere puts it away
  const shade = scene.add.rectangle(-400, -400, GAME_W + 800, GAME_H + 800, 0x000000, far ? 0.15 : 0.35).setOrigin(0).setInteractive();
  layer.add([shade, box, ...(face ? [face] : []), ...(body ? [body] : [])]);
  let gone = false;
  /** Which page it is on, -1 while it is still coming up. */
  let page = -1;
  let timer: Phaser.Time.TimerEvent | null = null;
  const turnPage = () => {
    if (gone) return;
    if (++page >= pages.length) return away();
    words.setText(pages[page]);
    if (ballad) verse.setText(`${page + 1} of ${pages.length}${page + 1 < pages.length ? `  ·  ${touching() ? 'tap' : 'click'} for more` : ''}`);
    sfx.speak(pages[page], crabVoice(pages[page]));
    timer?.remove();
    timer = scene.time.delayedCall(verseMs(pages[page]) || 8400, turnPage);
  };
  const away = () => {
    if (gone) return;
    gone = true;
    cameoUp = false;
    sfx.hush();
    if (scene.sys.isActive()) music.play('title');
    if (face) scene.tweens.add({ targets: face, y: GAME_H + size, duration: 500, ease: 'Back.In' });
    if (body) scene.tweens.add({ targets: rise, out: 0, duration: 400, onUpdate: dig });
    scene.tweens.add({ targets: [box, shade], alpha: 0, duration: 400, onComplete: () => layer.destroy() });
  };
  shade.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
    ev.stopPropagation();
    if (!ballad) away();
    else if (page >= 0) turnPage();
  });
  scene.time.delayedCall(900, () => {
    if (face) scene.tweens.add({ targets: face, y: fy, duration: 800, ease: 'Back.Out' });
    if (body) {
      scene.tweens.add({ targets: rise, out: 1, duration: 800, onUpdate: dig });
      // it cannot stand still for long
      scene.tweens.add({ targets: body, x: fx + size * (far ? 0.6 : 0.12), duration: far ? 900 : 500, delay: 900, yoyo: true, repeat: -1, hold: 700, repeatDelay: 700, onUpdate: (t) => body.active && body.setFrame(Math.floor(t.totalElapsed / 160) % 2 ? CRAB_POSE.scuttle : CRAB_POSE.stand) });
    }
    scene.time.delayedCall(700, () => {
      if (gone) return;
      scene.tweens.add({ targets: box, alpha: 1, duration: 250 });
      turnPage();
    });
  });
}

/** Everything it has said, for the quote on its own page. */
export const crabSayings = (): string[] => [...CRAB_RISING, ...CRAB_LINES, ...CRAB_WARNINGS, ...CRAB_TRIUMPH];
