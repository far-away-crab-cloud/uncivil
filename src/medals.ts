// Medals for battles won, remembered in the browser when storage is available.

import { own } from './profiles';
import type { BattleRecord } from './campaign';
import { campaignOf, campaigns, finishedAs, nextBattle, standing, type Campaign } from './campaign';
import { battlesFor, PLANS } from './war/campaigns';
import { wholePercent } from './engine/rules';
import type { Side } from './engine/types';
import { BATTLES, TUTORIAL } from '@setting/scenario/index';
import { GOALS } from '@setting/scenario/medalGoals';
import { ALL_SIDES, otherSide } from './engine/sides';
import { store } from './store';

/** The best win from one side of a battle. */
export interface Win {
  stars: number;
  /** Percent of the army still standing. Missing for wins saved before this was kept. */
  left?: number;
}

export type Medal = Partial<Record<Side, Win>>;

/** Every battle there is a medal for, in date order. */
export const MEDAL_BATTLES = [TUTORIAL, ...BATTLES];
export const MAX_STARS = 3;

/** The same for any battle fought until one army is destroyed, which leaves few men even on the winning side. */
export const ANNIHILATION_GOALS: [number, number] = [10, 20];

/** Percent of the army to keep for two and three stars. Null for the tutorial, where finishing is enough. */
export const goalsFor = (battle: string, side: Side, annihilation = false): [number, number] | null =>
  battle === TUTORIAL.id ? null : annihilation ? ANNIHILATION_GOALS : GOALS[battle]?.[side] ?? [25, 35];

/** Percent of the army still standing at the end. */
const percentLeft = (r: BattleRecord, side: Side) => (r.left ? wholePercent(r.left[side]) : undefined);

function score(battle: string, side: Side, r: BattleRecord, annihilation: boolean): Win {
  const goals = goalsFor(battle, side, annihilation);
  const left = percentLeft(r, side);
  const stars = !goals ? MAX_STARS : 1 + goals.filter((g) => (left ?? 0) >= g).length;
  return { stars, left };
}

/** The stars a battle of a campaign was won with: none for one lost. Null when the computer leads both sides. */
export const starsIn = (c: Campaign, battle: string): number | null => {
  const r = c.results[battle];
  if (!c.side || !r) return null;
  return r.winner === c.side ? score(battle, c.side, r, c.annihilation).stars : 0;
};

/** How a battle that the player led a side in came out, for its label on the map: "★★☆ Won, 2 of 3 stars". */
export function wonOrLost(c: Campaign, battle: string): string {
  const stars = starsIn(c, battle);
  return stars ? `${'★'.repeat(stars)}${'☆'.repeat(MAX_STARS - stars)} Won, ${stars} of ${MAX_STARS} stars` : '✕ Lost';
}

const KEY = 'uncivil.medals';
const medals: Record<string, Medal> = {};

/** Take in saved medals, skipping anything damaged. */
function readMedals(saved: Record<string, Medal> | null) {
  // the tutorial was once at Fort Sumter: a medal won there is the tutorial's
  if (saved && !saved[TUTORIAL.id] && saved['sumter-1861']) saved = { ...saved, [TUTORIAL.id]: saved['sumter-1861'] };
  for (const { id } of MEDAL_BATTLES)
    for (const side of ALL_SIDES) {
      const win = saved?.[id]?.[side];
      if (win && typeof win.stars === 'number' && win.stars >= 1 && win.stars <= MAX_STARS) keep(id, side, { stars: Math.floor(win.stars), left: typeof win.left === 'number' ? win.left : undefined });
    }
}

try {
  readMedals(JSON.parse(store.getItem(own(KEY)) ?? '{}') as Record<string, Medal> | null);
} catch {
  /* storage unavailable or damaged: no medals yet */
}
// battles already won in the saved campaigns count too
for (const played of campaigns()) {
  if (played.side) for (const [id, r] of Object.entries(played.results)) if (r.winner === played.side && GOALS[id]) keep(id, played.side, score(id, played.side, r, played.annihilation));
}
if (campaigns().length) save();

/** Campaign points of the best campaign won as each side. */
export type Honor = Record<Side, number>;
const HONOR_KEY = 'uncivil.honors';
const honors: Partial<Record<Side, Honor>> = {};
function readHonors(saved: Partial<Record<Side, Honor>> | null) {
  for (const side of ALL_SIDES) {
    const h = saved?.[side];
    const other = otherSide(side);
    if (h && typeof h[side] === 'number' && typeof h[other] === 'number') honors[side] = { [side]: h[side], [other]: h[other] } as Honor;
  }
}
try {
  readHonors(JSON.parse(store.getItem(own(HONOR_KEY)) ?? '{}') as Partial<Record<Side, Honor>> | null);
} catch {
  /* storage unavailable or damaged */
}
// a campaign already won counts too
for (const c of campaigns()) awardCampaign(c);

export const honorFor = (side: Side): Honor | null => honors[side] ?? null;

/** Points for the war medal, from all the campaigns of a side's armies. Null until all are won. */
function medalPoints(side: Side): Honor | null {
  const needed = PLANS.filter((p) => p.side === side).map((p) => campaignOf(p.id));
  const pair = [side, otherSide(side)];
  const sum = Object.fromEntries(pair.map((s) => [s, 0])) as Honor;
  for (const one of needed) {
    if (!one || one.side !== side || nextBattle(one)) return null;
    const { points, winner } = standing(one);
    if (winner !== side) return null;
    for (const s of pair) sum[s] += points[s];
  }
  return sum;
}

/**
 * The war medal, for the campaigns of all the side's armies won. Kept if it is the first from that side or
 * won by more points. Returns the side when the medal is new, otherwise null.
 */
export function awardCampaign(c: Campaign): Side | null {
  const side = c.side;
  const points = side && medalPoints(side);
  if (!side || !points) return null;
  const best = honors[side];
  const margin = (h: Honor) => h[side] - h[otherSide(side)];
  if (best && margin(best) >= margin(points)) return null;
  honors[side] = { ...points };
  try {
    store.setItem(own(HONOR_KEY), JSON.stringify(honors));
  } catch {
    /* ignore */
  }
  return best ? null : side;
}

function save() {
  try {
    store.setItem(own(KEY), JSON.stringify(medals));
  } catch {
    /* ignore */
  }
}

/** The medals and campaign honors as they are saved, for a save file. */
export const savedMedals = (): { medals: unknown; honors: unknown } => JSON.parse(JSON.stringify({ medals, honors }));

/** Put in place the medals and honors from a save file, or none at all. Anything damaged is dropped. */
export function replaceMedals(saved: { medals?: unknown; honors?: unknown } | null) {
  for (const k of Object.keys(medals)) delete medals[k];
  for (const s of ALL_SIDES) delete honors[s];
  const object = (v: unknown) => (v && typeof v === 'object' ? v : null);
  readMedals(object(saved?.medals) as Record<string, Medal> | null);
  readHonors(object(saved?.honors));
  save();
  try {
    store.setItem(own(HONOR_KEY), JSON.stringify(honors));
  } catch {
    /* ignore */
  }
}

/** Take up the medals and honors of whoever is playing now. */
export function reloadMedals() {
  const read = (key: string): unknown => {
    try {
      return JSON.parse(store.getItem(own(key)) ?? 'null');
    } catch {
      return null;
    }
  };
  replaceMedals({ medals: read(KEY), honors: read(HONOR_KEY) });
}

/** Another tab has saved medals or honors: take them up here, or this tab's next save would undo what was won there. */
export function medalsSavedElsewhere(key: string | null, saved: string | null) {
  try {
    if (key === own(KEY)) {
      const next = JSON.parse(saved ?? '{}') as Record<string, Medal> | null;
      for (const k of Object.keys(medals)) delete medals[k];
      readMedals(next);
    } else if (key === own(HONOR_KEY)) {
      const next = JSON.parse(saved ?? '{}') as Partial<Record<Side, Honor>> | null;
      for (const s of ALL_SIDES) delete honors[s];
      readHonors(next);
    }
  } catch {
    /* damaged: go on with what is here */
  }
}

/** How many medals have been won, from either side. */
export const medalCount = (): number => Object.values(medals).reduce((n, m) => n + ALL_SIDES.filter((s) => m[s]).length, 0);

/** Keep a win if it is the best so far from that side. Returns whether it is. */
function keep(battle: string, side: Side, win: Win): boolean {
  const medal = (medals[battle] ??= {});
  const best = medal[side];
  if (best && (best.stars > win.stars || (best.stars === win.stars && (best.left ?? 0) >= (win.left ?? 0)))) return false;
  medal[side] = win;
  return true;
}

export const medalFor = (battle: string): Medal | null => medals[battle] ?? null;

/** The most stars earned in a battle, from one side or from either. */
export const starsFor = (battle: string, side?: Side): number => Math.max(0, ...(side ? [side] : ALL_SIDES).map((s) => medals[battle]?.[s]?.stars ?? 0));

/**
 * The medal for a campaign fought to its end: the average of the stars of its battles' medals, won leading `side`,
 * always rounded down, so three stars need three in every battle. A battle not won has none, but one win is enough for
 * a star. It gets better as the battles' medals do. No stars until the campaign is finished.
 */
export function campaignMedal(plan: string, side: Side): { stars: number; average: number; finished: boolean } {
  const battles = battlesFor(plan, side);
  const sum = battles.reduce((n, b) => n + starsFor(b.id, side), 0);
  const finished = finishedAs(plan, side);
  return { stars: finished && sum ? Math.max(1, Math.floor(sum / battles.length)) : 0, average: sum / battles.length, finished };
}

export interface Award {
  win: Win;
  /** The battle had no medal until now. */
  first: boolean;
  /** The most stars from this side before now, 0 for none. */
  before: number;
}

/** Score a battle that the player has won as `side`, and save it if it is their best. */
export function awardMedal(battle: string, side: Side, r: BattleRecord, annihilation: boolean): Award {
  const first = !medals[battle];
  const before = medals[battle]?.[side]?.stars ?? 0;
  const win = score(battle, side, r, annihilation);
  if (keep(battle, side, win)) save();
  return { win, first, before };
}
