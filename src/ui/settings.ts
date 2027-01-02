// Player preferences, remembered in the browser when storage is available. Sound, the phone layout, and rules that only
// change what a map shows are everybody's; the others belong to whoever is playing. The balance test is never remembered.

import type { OrderPart } from './orderWords';
import { canSpeak } from '../audio/speech';
import { to24 } from '../engine/clock';
import { DIFFICULTIES, USUAL_DIFFICULTY, setDifficulty as playAt, type Difficulty } from '../engine/difficulty';
import { ADVANCED_RULES, LOOSE_RULES, rulesNow, type AdvancedRule } from '../engine/rules';

import { own } from '../profiles';
import { UNIT_STYLES, type UnitStyle } from '@setting/ui/armySets';
import { TERRAIN_STYLES, type TerrainStyle } from './terrainStyles';
import { store } from '../store';

export { DIFFICULTIES, difficultyName, getDifficulty, type Difficulty } from '../engine/difficulty';

/**
 * What whoever is playing has chosen. Only what they set themselves is in it, so that everybody else gets a new default
 * when there is one. The rules are kept one by one for the same reason.
 */
const OPTIONS_KEY = 'uncivil.options';
type Kept = Record<string, unknown>;

function readKept(): Kept {
  try {
    const v = JSON.parse(store.getItem(own(OPTIONS_KEY)) ?? 'null') as unknown;
    return v && typeof v === 'object' && !Array.isArray(v) ? (v as Kept) : {};
  } catch {
    return {};
  }
}

function keep(name: string, value: unknown) {
  try {
    store.setItem(own(OPTIONS_KEY), JSON.stringify({ ...readKept(), [name]: value }));
  } catch {
    // not remembered, but it still works until the game is closed
  }
}

export function setDifficulty(d: Difficulty) {
  playAt(d);
  keep('difficulty', d);
}

export type { UnitStyle } from '@setting/ui/armySets';

/**
 * The names that the two styles are kept under. A new name brings everybody to the default once, whatever they had before;
 * what they choose after that is kept. Both were changed when Big heads and Cartoon became the defaults, and the ground's again
 * when Realistic did. The army's was again when Big heads and NATO counters became the only two in the game of all eras.
 */
const ARMY_KEPT = 'armyStyle';
const GROUND_KEPT = 'groundStyle';

const USUAL_STYLE: UnitStyle = 'giants';
let unitStyle: UnitStyle = USUAL_STYLE;

export const getUnitStyle = (): UnitStyle => unitStyle;

export function setUnitStyle(s: UnitStyle) {
  unitStyle = s;
  keep(ARMY_KEPT, s);
}

/** Whether the units of a set that can move do so. */
let unitMotion = true;

export const getUnitMotion = (): boolean => unitMotion;

export function setUnitMotion(on: boolean) {
  unitMotion = on;
  keep('unitMotion', on);
}

/** Whether units, flagpoles and badges have a letter for their side: U for the Union, C for the Confederacy. */
let sideLetters = false;
export const getSideLetters = (): boolean => sideLetters;

export function setSideLetters(on: boolean) {
  sideLetters = on;
  keep('sideLetters', on);
}

/** Go to the next unit: when an order ends a unit's turn, the nearest unit that still waits for one is selected. */
let nextUnit = true;
export const getNextUnit = (): boolean => nextUnit;

export function setNextUnit(on: boolean) {
  nextUnit = on;
  keep('nextUnit', on);
}

/** Show chain of command arrows: the stars over the commanders of the clicked unit, and the lines between them. */
let chainShown = false;
export const getChainShown = (): boolean => chainShown;

export function setChainShown(on: boolean) {
  chainShown = on;
  keep('chainShown', on);
}

/** Show the eval bar down the map's left edge: who is winning, and by how much. */
let evalShown = true;
export const getEvalShown = (): boolean => evalShown;

export function setEvalShown(on: boolean) {
  evalShown = on;
  keep('evalShown', on);
}

/** Name the squares of the map as on a chess board: along its edge, and where the player points. */
let squaresShown = true;
export const getSquares = (): boolean => squaresShown;

export function setSquares(on: boolean) {
  squaresShown = on;
  keep('squares', on);
}

/** The era that the game shows, by its id, 'all', or empty where nobody has chosen (src/war/eras.ts). */
let era = '';
export const getEra = (): string => era;

export function setEra(id: string) {
  era = id;
  keep('era', id);
}

/** The ! on every unit that waits for an order: all through the turn, or only once the player has tried to end it with some left. */
let actionAlert = false;
export const getActionAlert = (): boolean => actionAlert;

export function setActionAlert(on: boolean) {
  actionAlert = on;
  keep('actionAlert', on);
}

/** All that the look of the units on the map depends on. */
export const unitLook = (): string => `${unitStyle} ${unitMotion} ${sideLetters} ${actionAlert}`;

const USUAL_GROUND: TerrainStyle = 'realistic';
let terrainStyle: TerrainStyle = USUAL_GROUND;
const terrainWatchers = new Set<() => void>();

export const getTerrainStyle = (): TerrainStyle => terrainStyle;

export function setTerrainStyle(s: TerrainStyle) {
  terrainStyle = s;
  keep(GROUND_KEPT, s);
  for (const w of terrainWatchers) w();
}

/** Call `watcher` after each change of the terrain style, until the returned function is called. */
export function watchTerrain(watcher: () => void): () => void {
  terrainWatchers.add(watcher);
  return () => terrainWatchers.delete(watcher);
}

/** Historical mode: clicking a unit shows what it really did next. */
let historical = false;

export const getHistorical = (): boolean => historical;

export function setHistorical(on: boolean) {
  historical = on;
  keep('historical', on);
}

/** The advanced rules a new battle or campaign starts with. Campaigns save their own choice. */
let advanced: AdvancedRule[] = [];

// the loose ones, such as Unlock all campaigns, stay as the player left them
const LOOSE_KEY = 'uncivil.rule.';
function looseRules(): AdvancedRule[] {
  try {
    return LOOSE_RULES.filter((r) => store.getItem(LOOSE_KEY + r) === 'on');
  } catch {
    return []; // no storage: off
  }
}

export const getAdvanced = (): AdvancedRule[] => [...advanced];

/** What comes before a rule's name among what is kept. */
const RULE = 'rule.';

/** Called after any rule is turned on or off, for screens that show something by one. */
const ruleWatchers = new Set<() => void>();

export function setRule(rule: AdvancedRule, on: boolean) {
  advanced = rulesNow(on ? [...advanced, rule] : advanced.filter((r) => r !== rule));
  if (LOOSE_RULES.includes(rule)) {
    try {
      store.setItem(LOOSE_KEY + rule, on ? 'on' : 'off');
    } catch {
      // not remembered, but it still works until the game is closed
    }
  } else keep(RULE + rule, on);
  for (const w of ruleWatchers) w();
}

/** Call `watcher` after each change to the rules, until the returned function is called. */
export function watchRules(watcher: () => void): () => void {
  ruleWatchers.add(watcher);
  return () => ruleWatchers.delete(watcher);
}

/**
 * Balance test: battles run with no dialog, music or pauses, the computer moves as fast as it can, and each battle
 * starts again as soon as it ends, keeping a tally. Single battles only, not campaigns or the tutorial.
 */
let balanceTest = false;

export const getBalanceTest = (): boolean => balanceTest;

export function setBalanceTest(on: boolean) {
  balanceTest = on;
}

/** Show commander orders: what the computer's commander tells each unit, on the map (ui/commanderOrders.ts). */
let commanderOrders = false;

export const getCommanderOrders = (): boolean => commanderOrders;

/** Whether the side panel shows the commander's orders, by the tabs on its edge, and not the battle. Turning the orders on opens that page. */
let ordersOpen = false;

export const getOrdersOpen = (): boolean => ordersOpen;

/** How the arena was set up last (war/arena.ts): `readSetup` says whether it still fits the game. */
/** Whose soldiers the strategies and formations in the Archives are shown with (ui/troops.ts), once the player has picked. */
export const getGalleryArmy = (): string | undefined => {
  const id = readKept().galleryArmy;
  return typeof id === 'string' ? id : undefined;
};
export const setGalleryArmy = (id: string): void => keep('galleryArmy', id);
export const getArena = (): unknown => readKept().arena;
export const setArena = (setup: object): void => keep('arena', setup);
/** Whether the orders are shown there: they are, until the box on their page is cleared. */
/** The arena's tournament (war/tourney.ts): what is to be played, and the one that was begun, with its results so far. */
export const getCupPlan = (): unknown => readKept().cupPlan;
export const setCupPlan = (plan: object): void => keep('cupPlan', plan);
export const getCup = (): unknown => readLarge('cup');
export const setCup = (cup: object | null): void => keepLarge('cup', cup);
/** The tables the next ones are held against, the strategies' and the tournament's (war/kept.ts). `arenaLast` is of the run that was over last: the next one is held against that. */
export const getTable = (which: 'arenaPast' | 'arenaLast' | 'cupPast'): unknown => readLarge(which);
export const setTable = (which: 'arenaPast' | 'arenaLast' | 'cupPast', table: object | null): void => keepLarge(which, table);
/** What takes much room has a place of its own: everything else is read many times a second. */
function readLarge(name: string): unknown {
  try {
    return JSON.parse(store.getItem(own(`${OPTIONS_KEY}.${name}`)) ?? 'null');
  } catch {
    return null;
  }
}
function keepLarge(name: string, value: object | null): void {
  try {
    if (value) store.setItem(own(`${OPTIONS_KEY}.${name}`), JSON.stringify(value));
    else store.removeItem(own(`${OPTIONS_KEY}.${name}`));
  } catch {
    // no room, or not allowed: it is there until the game is closed
  }
}

export const getArenaOrders = (): boolean => readKept().arenaOrders !== false;
export const setArenaOrders = (on: boolean): void => keep('arenaOrders', on);

export function setOrdersOpen(on: boolean) {
  ordersOpen = on;
  keep('ordersOpen', on);
}

/** Turning them on ticks none of the boxes under the option: they stay as the player left them. */
export function setCommanderOrders(on: boolean) {
  commanderOrders = on;
  keep('commanderOrders', on);
  if (on) setOrdersOpen(true);
}

/** What of the orders is drawn on the map besides the line about the whole army: nothing, until a box is ticked. */
const ALL_PARTS: readonly OrderPart[] = ['goes', 'waits', 'next', 'attacks', 'guess', 'words'];
const orderParts = new Set<OrderPart>();

export const getOrderPart = (part: OrderPart): boolean => orderParts.has(part);

export function setOrderPart(part: OrderPart, on: boolean) {
  if (on) orderParts.add(part);
  else orderParts.delete(part);
  keep('orderParts', [...orderParts]);
}

/**
 * Get crabby, for fun: a button that calls up the giant crab. In a battle it bursts out of the ground, and both
 * armies must fight it before they can fight each other again (engine/crab.ts); on the title screen it shows itself.
 * It can be pressed as often as you like.
 */
const crabbyWatchers = new Set<() => void>();

/** Only for this session: not kept in the browser, nor in a save file. */
let crabCalled = false;

export function getCrabby() {
  crabCalled = true; // the crab is on the People screen until the game is closed or reloaded
  for (const f of crabbyWatchers) f();
}

/** Whether Get crabby has been pressed in this session, on the title screen or in a battle. */
export const crabSeen = (): boolean => crabCalled;

const despawnWatchers = new Map<() => void, () => boolean>();

/** Despawn crab: sends one crab back into the ground, or calls off one on its way. With none, nothing happens. */
export function despawnCrab() {
  for (const f of despawnWatchers.keys()) f();
}

/** Whether there is a crab to send back. The options leave Despawn crab out when there isn't. */
export const canDespawn = (): boolean => [...despawnWatchers.values()].some((any) => any());

/** Call `f` each time Despawn crab is pressed; `any` says whether there is a crab for it. Returns a function that stops it. */
export function watchDespawn(f: () => void, any: () => boolean): () => void {
  despawnWatchers.set(f, any);
  return () => despawnWatchers.delete(f);
}

/** Call `f` each time Get crabby is pressed; returns a function that stops it. */
export function watchCrabby(f: () => void): () => void {
  crabbyWatchers.add(f);
  return () => crabbyWatchers.delete(f);
}

/** Auto dialog: lines advance by themselves after `dialogSeconds`. */
export const DIALOG_SECONDS = { min: 3, max: 7 };
let autoDialog = false;
let dialogSeconds = 4;

export const getAutoDialog = (): boolean => autoDialog;
export const getDialogSeconds = (): number => dialogSeconds;

export function setAutoDialog(on: boolean) {
  autoDialog = on;
  keep('autoDialog', on);
}

const halfSeconds = (v: number) => Math.min(DIALOG_SECONDS.max, Math.max(DIALOG_SECONDS.min, Math.round(v * 2) / 2));

/** Kept to half seconds between 3 and 7. */
export function setDialogSeconds(v: number) {
  dialogSeconds = halfSeconds(v);
  keep('dialogSeconds', dialogSeconds);
}

/** Dialog style, Typewriter: the words of a speech appear one letter at a time. */
let typeDialog = true;

export const getTypeDialog = (): boolean => typeDialog;

export function setTypeDialog(on: boolean) {
  typeDialog = on;
  keep('typeDialog', on);
}

/** Skip dialog: leave out the story conversations. Orders, results, lessons and historical notes stay. */
let skipDialog = false;

export const getSkipDialog = (): boolean => skipDialog;

export function setSkipDialog(on: boolean) {
  skipDialog = on;
  keep('skipDialog', on);
}

/** How fast the computer's units move and fight in a battle, in times the usual speed. Dialog is not hurried. */
export type TurnSpeed = 'normal' | 'fast' | 'instant';
export const TURN_SPEEDS: Record<TurnSpeed, number> = { normal: 1, fast: 3, instant: 50 };
let turnSpeed: TurnSpeed = 'normal';

export const getTurnSpeed = (): TurnSpeed => turnSpeed;

export function setTurnSpeed(s: TurnSpeed) {
  turnSpeed = s;
  keep('turnSpeed', s);
}

/** How many seconds the banner that opens each turn stays up. 'click': until a click or the space bar. */
export type BannerTime = number | 'click';
export const BANNER_SECONDS = { min: 2, max: 7 };
let bannerTime: BannerTime = BANNER_SECONDS.min;

const asBannerTime = (t: unknown): BannerTime =>
  t === 'click' ? t : typeof t === 'number' && isFinite(t) ? Math.min(BANNER_SECONDS.max, Math.max(BANNER_SECONDS.min, Math.round(t))) : BANNER_SECONDS.min;

export const getBannerTime = (): BannerTime => bannerTime;

export function setBannerTime(t: BannerTime) {
  bannerTime = asBannerTime(t);
  keep('bannerTime', bannerTime);
}

/** The same on a slider from 0 to 1: a stop for each second, and Click at the far end. */
const BANNER_STOPS = BANNER_SECONDS.max - BANNER_SECONDS.min + 1;
export const bannerOnSlider = (): number => (bannerTime === 'click' ? 1 : (bannerTime - BANNER_SECONDS.min) / BANNER_STOPS);
export const slideBanner = (v: number) => setBannerTime(Math.round(v * BANNER_STOPS) >= BANNER_STOPS ? 'click' : BANNER_SECONDS.min + Math.round(v * BANNER_STOPS));

/**
 * How long a turn's banner stays up, in thousandths of a second. The computer's own turns, when it is only watched, go by more
 * quickly, and never wait for a click; a banner with more to read than the turn stays that much longer.
 */
export const bannerMs = (watching: boolean, lines = 1): number => {
  if (bannerTime === 'click' && !watching) return Infinity;
  const ms = !watching ? Number(bannerTime) * 1000 : bannerTime === BANNER_SECONDS.min ? 450 : 2000;
  return ms + (lines - 1) * 400;
};

/** How many seconds the words and numbers over units ("Charge!", "-19") can be read before they fade. */
export const UNIT_TEXT_SECONDS = { min: 1, max: 5 };
const USUAL_UNIT_TEXT = 2;
let unitTextSeconds = USUAL_UNIT_TEXT;
const asUnitText = (s: unknown): number => (typeof s === 'number' && isFinite(s) ? Math.min(UNIT_TEXT_SECONDS.max, Math.max(UNIT_TEXT_SECONDS.min, Math.round(s * 2) / 2)) : USUAL_UNIT_TEXT);

export const getUnitTextSeconds = (): number => unitTextSeconds;

export function setUnitTextSeconds(s: number) {
  unitTextSeconds = asUnitText(s);
  keep('unitText', unitTextSeconds);
}

/** The same on a slider from 0 to 1, with a stop for each half second. */
export const unitTextOnSlider = (): number => (unitTextSeconds - UNIT_TEXT_SECONDS.min) / (UNIT_TEXT_SECONDS.max - UNIT_TEXT_SECONDS.min);
export const slideUnitText = (v: number) => setUnitTextSeconds(UNIT_TEXT_SECONDS.min + v * (UNIT_TEXT_SECONDS.max - UNIT_TEXT_SECONDS.min));

/** Whether times of day are told on the clock of 24 hours or of 12. */
export type TimeFormat = '24' | '12';
let timeFormat: TimeFormat = '24';

export const getTimeFormat = (): TimeFormat => timeFormat;

export function setTimeFormat(f: TimeFormat) {
  timeFormat = f;
  keep('timeFormat', f);
}

/** A text with its times of day as the player wants them. They are written with AM and PM in the battles. */
export const inTime = (text: string): string => (timeFormat === '24' ? to24(text) : text);

/** Whether cannon fire, explosions and crabs shake the screen (shake.ts). */
let screenShake = true;

export const getScreenShake = (): boolean => screenShake;

export function setScreenShake(on: boolean) {
  screenShake = on;
  keep('screenShake', on);
}

/** Whether the side panel of a battle is hidden, for more of the map (its arrow, on a computer). */
let panelHidden = false;

export const getPanelHidden = (): boolean => panelHidden;

export function setPanelHidden(on: boolean) {
  panelHidden = on;
  keep('panelHidden', on);
}

/** Skip historical notes: historical mode still shows where units really went, without the explanations. */
let skipNotes = false;

export const getSkipNotes = (): boolean => skipNotes;

export function setSkipNotes(on: boolean) {
  skipNotes = on;
  keep('skipNotes', on);
}

/** The battle screen made for phones: on by itself on one, unless the player has chosen. Remembered in the browser. */
const PHONE_KEY = 'uncivil.phoneLayout';
let phone: boolean | null = null;
const phoneWatchers = new Set<() => void>();

try {
  const v = store.getItem(PHONE_KEY);
  if (v) phone = v === 'on';
} catch {
  /* storage unavailable: go by the device */
}

/** Whether to use it, given whether this looks like a phone. */
export const usePhoneLayout = (isPhone: boolean): boolean => phone ?? isPhone;

export function setPhoneLayout(on: boolean) {
  phone = on;
  try {
    store.setItem(PHONE_KEY, on ? 'on' : 'off');
  } catch {
    /* ignore */
  }
  for (const w of phoneWatchers) w();
}

/** Call `watcher` after each change, until the returned function is called. */
export function onPhoneLayout(watcher: () => void): () => void {
  phoneWatchers.add(watcher);
  return () => phoneWatchers.delete(watcher);
}

/** Volume sliders, 0-1. Full is the normal loudness. */
export type VolumeKind = 'music' | 'sfx' | 'speech';

const VOLUME_KEY = 'uncivil.volume.';
const volumes: Record<VolumeKind, number> = { music: 0.5, sfx: 1, speech: 1 };

try {
  for (const kind of Object.keys(volumes) as VolumeKind[]) {
    const v = parseFloat(store.getItem(VOLUME_KEY + kind) ?? '');
    if (v >= 0 && v <= 1) volumes[kind] = v;
  }
} catch {
  /* storage unavailable: keep defaults */
}

export const getVolume = (kind: VolumeKind): number => volumes[kind];

/** The gain for a slider position. Squared, so equal steps sound about equal. */
export const loudness = (kind: VolumeKind): number => volumes[kind] ** 2;

export function setVolume(kind: VolumeKind, v: number) {
  volumes[kind] = Math.min(1, Math.max(0, v));
  try {
    store.setItem(VOLUME_KEY + kind, String(volumes[kind]));
  } catch {
    /* ignore */
  }
}

/** How dialog sounds: made-up mumbling, the browser's text-to-speech, or not at all. */
export type DialogVoice = 'mumble' | 'speech' | 'off';

const VOICE_KEY = 'uncivil.dialogVoice';
let dialogVoice: DialogVoice = 'mumble';

try {
  const kept = store.getItem(VOICE_KEY);
  if (kept === 'speech' || kept === 'off') dialogVoice = kept;
} catch {
  /* storage unavailable: keep default */
}

/** The voice dialog is heard in: mumbling instead of speech where the browser has no voice to speak with, though the choice is kept for when it has. */
export const getDialogVoice = (): DialogVoice => (dialogVoice === 'speech' && !canSpeak() ? 'mumble' : dialogVoice);

/** What there is to choose from in this browser. */
export const voiceChoices = (): [DialogVoice, string][] => [['mumble', 'Mumbling'], ...(canSpeak() ? [['speech', 'Speech'] as [DialogVoice, string]] : []), ['off', 'Off']];

/** The choice after the present one, and after the last the first again. */
export function nextVoice(): DialogVoice {
  const all = voiceChoices().map(([v]) => v);
  return all[(all.indexOf(getDialogVoice()) + 1) % all.length];
}

export function setDialogVoice(v: DialogVoice) {
  dialogVoice = v;
  try {
    store.setItem(VOICE_KEY, v);
  } catch {
    /* ignore */
  }
}

/** Take up the options of whoever is playing: what they chose, and the defaults for the rest. */
export function reloadOptions() {
  const kept = readKept();
  const flag = (name: string, usual: boolean) => (typeof kept[name] === 'boolean' ? kept[name] : usual);
  playAt(DIFFICULTIES.find((d) => d === kept.difficulty) ?? USUAL_DIFFICULTY);
  unitStyle = UNIT_STYLES.find((s) => s === kept[ARMY_KEPT]) ?? USUAL_STYLE;
  unitMotion = flag('unitMotion', true);
  sideLetters = flag('sideLetters', false);
  nextUnit = flag('nextUnit', true);
  chainShown = flag('chainShown', false);
  evalShown = flag('evalShown', true);
  squaresShown = flag('squares', true);
  commanderOrders = flag('commanderOrders', false);
  ordersOpen = flag('ordersOpen', false);
  orderParts.clear();
  for (const part of ALL_PARTS) if (Array.isArray(kept.orderParts) && kept.orderParts.includes(part)) orderParts.add(part);
  actionAlert = flag('actionAlert', false);
  era = typeof kept.era === 'string' ? kept.era : '';
  terrainStyle = TERRAIN_STYLES.find((s) => s === kept[GROUND_KEPT]) ?? USUAL_GROUND;
  historical = flag('historical', false);
  autoDialog = flag('autoDialog', false);
  typeDialog = flag('typeDialog', true);
  skipDialog = flag('skipDialog', false);
  skipNotes = flag('skipNotes', false);
  screenShake = flag('screenShake', true);
  panelHidden = flag('panelHidden', false);
  dialogSeconds = typeof kept.dialogSeconds === 'number' ? halfSeconds(kept.dialogSeconds) : 4;
  turnSpeed = kept.turnSpeed === 'fast' || kept.turnSpeed === 'instant' ? kept.turnSpeed : 'normal';
  bannerTime = asBannerTime(kept.bannerTime);
  unitTextSeconds = asUnitText(kept.unitText);
  timeFormat = kept.timeFormat === '12' ? '12' : '24';
  const rules = ADVANCED_RULES.map((r) => r.id).filter((r) => !LOOSE_RULES.includes(r) && flag(RULE + r, false));
  advanced = rulesNow([...rules, ...looseRules()]);
  for (const w of ruleWatchers) w();
}

reloadOptions();
