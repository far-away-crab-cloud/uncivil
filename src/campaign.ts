// Campaign progress, remembered in the browser when storage is available.

import { hasPlayed, own } from './profiles';
import { dueTurn, GAME_NEWS, ruleList, rulesNow, type AdvancedRule } from './engine/rules';
import type { GameState, Scenario, Side, UnitSpec, WinReason } from './engine/types';
import { lineageOf, MAX_STARS, QUALITY_MOST, qualityAtFirst, qualityWith, STAR_DAMAGE } from './engine/veterans';
import { BATTLES } from '@setting/scenario/index';
import { battlesFor, planOf, PLANS, WAR, WAR_ORDER, whenFought } from './war/campaigns';
import { notOffered } from '@setting/scenario/openPlans';
import { getAdvanced, getHistorical } from './ui/settings';
import { SIDES, FIRST, SECOND, isSide, forBoth } from './engine/sides';
import { store } from './store';

/** How a battle ended. Campaigns saved by older versions only know the winner. */
export interface BattleRecord {
  winner: Side;
  reason?: WinReason;
  /** The game's one-line account of the end, e.g. "Cemetery Hill has fallen." */
  detail?: string;
  turn?: number;
  /** Share of each army still standing, 0-1. */
  left?: Record<Side, number>;
}

export interface Campaign {
  /** Which campaign it is: a plan's id (scenario/campaigns.ts). */
  plan: string;
  /** The player's side, or null when the computer plays both. */
  side: Side | null;
  /** Results by battle id. The latest attempt counts. */
  results: Record<string, BattleRecord>;
  /** Every battle is fought until one army is destroyed. */
  annihilation: boolean;
  /** The advanced rules every battle of the campaign uses. */
  advanced: AdvancedRule[];
  /** Veteran brigades: stars earned, by lineage (veterans.ts). */
  veterans: Record<string, number>;
  /** What changed for the veterans in the battle fought last. */
  veteranNews: VeteranNews[];
  /** Battle ids in the order they were last fought, the latest at the end. */
  order: string[];
  /** The veterans as they were before the battle fought last, for when it is fought again. */
  before?: { battle: string; veterans: Record<string, number> };
}

export interface VeteranNews {
  /** Lineage: the side, a colon and the brigade's name. */
  lineage: string;
  /** How many steps up it has earned by now; 0 when the brigade was destroyed and lost them. */
  stars: number;
}

/** Campaign points for each battle. */
export const WIN_POINTS = 3;
export const LOSS_POINTS = 1;

const KEY = 'uncivil.campaign';
/** Every campaign begun, by plan, the one being played, and the plans that have been finished at least once. */
let all: Record<string, Campaign> = {};
let current = WAR;
let done: string[] = [];
/** Whose whole war is being fought, if any, and whether the player leads that side or watches. The war itself is that side's campaigns. */
export interface March {
  side: Side;
  lead: boolean;
}
let march: March | null = null;

/** Stars, or standings, out of a save: whole numbers from `min` to `max`, without anything damaged. */
function tallies(saved: unknown, min: number, max: number): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [k, n] of Object.entries(saved ?? {})) if (typeof n === 'number' && Number.isFinite(n)) out[k] = Math.max(min, Math.min(max, Math.round(n)));
  return out;
}

type Saved = { current?: unknown; done?: unknown; march?: unknown; all?: Record<string, Parameters<typeof load>[0]> };

/** The campaigns in a save. */
export function readCampaigns(saved: unknown): { all: Record<string, Campaign>; current: string; done: string[]; march: March | null } {
  const s = (saved && typeof saved === 'object' ? saved : {}) as Saved;
  const from = s.all && typeof s.all === 'object' ? s.all : {};
  const out: Record<string, Campaign> = {};
  for (const { id } of PLANS.filter((p) => p.id !== WAR)) {
    const c = load(from[id] ?? null, id);
    if (c) out[id] = c;
  }
  const finished = Array.isArray(s.done) ? s.done : [];
  const m = s.march as Partial<March> | null | undefined;
  return { march: m && typeof m === 'object' && isSide(m.side) ? { side: m.side, lead: m.lead !== false } : null, all: out, current: typeof s.current === 'string' ? planOf(s.current).id : WAR, done: PLANS.map((p) => p.id).filter((id) => id !== WAR && (finished.includes(id) || (out[id] && !nextBattle(out[id])))) };
}

function loadAll(saved: unknown) {
  ({ all, current, done, march } = readCampaigns(saved));
}

function load(c: Partial<Campaign> | null, plan: string): Campaign | null {
  if (!c || !(c.side === null || isSide(c.side))) return null;
  const results: Record<string, BattleRecord> = {};
  for (const [id, r] of Object.entries(c.results ?? {})) if (isSide(r?.winner)) results[id] = r;
  const stars = (saved: unknown) => Object.fromEntries(Object.entries(tallies(saved, 0, MAX_STARS)).filter(([, n]) => n > 0));
  const veterans = stars(c.veterans);
  const veteranNews = Array.isArray(c.veteranNews) ? c.veteranNews.filter((v) => typeof v?.lineage === 'string' && typeof v.stars === 'number') : [];
  const order = Array.isArray(c.order) ? c.order.filter((id) => typeof id === 'string' && !!results[id]) : [];
  const before = typeof c.before?.battle === 'string' && results[c.before.battle] ? { battle: c.before.battle, veterans: stars(c.before.veterans) } : undefined;
  return { plan, side: c.side, results, annihilation: c.annihilation === true, advanced: rulesNow(ruleList(c.advanced)), veterans, veteranNews, order, before };
}

const saving = () => ({ current, done, all, ...(march ? { march } : {}) });

function save() {
  try {
    if (Object.keys(all).length || done.length) store.setItem(own(KEY), JSON.stringify(saving()));
    else store.removeItem(own(KEY));
  } catch {
    /* ignore */
  }
}

/** The campaign being played, or null. */
export const getCampaign = (): Campaign | null => all[current] ?? null;
export const campaignOf = (plan: string): Campaign | null => all[plan] ?? null;
export const campaigns = (): Campaign[] => PLANS.map((p) => all[p.id]).filter((c) => !!c);

/** Go over to another campaign. The one left stays as it is. */
export function chooseCampaign(plan: string) {
  current = planOf(plan).id;
  save();
}

/** The campaign that must be finished before this one opens, or null when it is open. One begun stays open, and Unlock all campaigns opens them all. */
export function lockedBy(plan: string): string | null {
  const { after } = planOf(plan);
  return after && !all[plan] && !done.includes(after) && !getAdvanced().includes('unlocked') ? after : null;
}

/** Whether every battle of a campaign has been fought at least once, leading `side`. */
export const finishedAs = (plan: string, side: Side): boolean => (plan === WAR ? WAR_ORDER[side].every((id) => done.includes(id)) : planOf(plan).side === side && done.includes(plan));

/** The side whose campaigns a campaign belongs with. The whole war goes with the side led in it. */
export const planSide = (c: Campaign | null): Side => (c && (planOf(c.plan).side ?? c.side)) || FIRST;

/** The next campaign in a side's story that has not been finished, among those that are open. */
export const nextPlan = (side: Side): string | null => PLANS.find((p) => p.side === side && !p.aside && !done.includes(p.id) && !lockedBy(p.id) && !notOffered(p.id))?.id ?? null;

/** The whole war being fought, if there is one. It waits in the save while the whole war is not offered. */
export const marching = (): March | null => (notOffered(WAR) ? null : march);

/** Fight the whole war as `side`, or watch it being fought. */
export function takeUpWar(side: Side, lead: boolean) {
  march = { side, lead };
  save();
}

/** Whether a campaign is part of the whole war being fought. */
export const inMarch = (plan: string): boolean => !!marching() && planOf(plan).side === marching()!.side;

/** The campaign that a side's whole war has come to, and its number in it: the first that is not finished. Null when they all are. */
export function warStep(side: Side): { plan: string; at: number } | null {
  const i = WAR_ORDER[side].findIndex((id) => !all[id] || nextBattle(all[id]));
  return i < 0 ? null : { plan: WAR_ORDER[side][i], at: i + 1 };
}

/** All of a side's campaigns so far as if they were one, to show the war and to count its points. Null when none has been begun. */
export function warSoFar(side: Side): Campaign | null {
  const parts = WAR_ORDER[side].map((id) => all[id]).filter((c) => !!c);
  if (!parts.length) return null;
  return {
    plan: WAR,
    side: march?.side === side && !march.lead ? null : side,
    results: Object.assign({}, ...parts.map((c) => c.results)) as Campaign['results'],
    order: parts.flatMap((c) => c.order),
    annihilation: false,
    advanced: [],
    veterans: {},
    veteranNews: [],
  };
}

/** Forget all of a side's campaigns, to fight its whole war afresh. Medals, and what they have opened, are kept. */
export function restartWar(side: Side) {
  for (const id of WAR_ORDER[side]) delete all[id];
  if (march?.side === side) march = null;
  save();
}

/** The battles of a campaign, by date. */
export const battlesOf = (c: Campaign): Scenario[] => battlesFor(c.plan, c.side);

/** The campaigns as they are saved, for a save file. */
export const savedCampaign = (): unknown => (Object.keys(all).length || done.length ? JSON.parse(JSON.stringify(saving())) : null);

/** Put in place the campaigns from a save file, or none. Anything damaged is dropped, as when loading. */
export function replaceCampaign(saved: unknown) {
  try {
    loadAll(saved);
  } catch {
    all = {};
    done = [];
    march = null;
    current = WAR;
  }
  save();
}

/** Take up the campaign of whoever is playing now. */
export function reloadCampaign() {
  let saved: unknown = null;
  try {
    saved = JSON.parse(store.getItem(own(KEY)) ?? 'null');
  } catch {
    /* damaged: no campaign */
  }
  replaceCampaign(saved);
}

/** Another tab has saved the campaigns: take them up here, or this tab's next save would undo what was done there. */
export function campaignSavedElsewhere(key: string | null, saved: string | null) {
  if (key !== own(KEY)) return;
  try {
    loadAll(JSON.parse(saved ?? 'null'));
  } catch {
    /* damaged: go on with what is here */
  }
}

export function startCampaign(plan: string, side: Side | null, annihilation: boolean, advanced: AdvancedRule[] = []) {
  current = plan;
  all[plan] = { plan, side, results: {}, annihilation, advanced: rulesNow(advanced), veterans: {}, veteranNews: [], order: [] };
  save();
}

const TOLD_KEY = 'uncivil.told';

/** Which of GAME_NEWS whoever is playing has been told about. */
function told(): string[] {
  try {
    const v = JSON.parse(store.getItem(own(TOLD_KEY)) ?? '[]') as unknown;
    return Array.isArray(v) ? v.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

/** Everything there is to tell has been told. */
export function allTold() {
  try {
    store.setItem(own(TOLD_KEY), JSON.stringify(GAME_NEWS.map((n) => n.id)));
  } catch {
    /* ignore */
  }
}

/** The changes to tell whoever is playing about, the latest first. None to someone who has never played: to them nothing is a change. */
export function gameNews(): { id: string; name: string; text: string }[] {
  if (!hasPlayed()) {
    allTold();
    return [];
  }
  const seen = told();
  return GAME_NEWS.filter((n) => !seen.includes(n.id));
}

/** Forget the campaign being played. */
export function endCampaign() {
  delete all[current];
  save();
}

/** Whether the campaign uses one of the campaign rules. */
export const campaignRule = (c: Campaign, rule: AdvancedRule): boolean => c.advanced.includes(rule);

/**
 * Note how a battle of the campaign ended, and what it did to the veterans. `state` is the battle
 * as it ended. The battle fought last can be fought again as if the first time had not happened. An older one fought
 * again only changes its result: its brigades have been through other battles since.
 * Returns the steps of quality that it won and cost.
 */
export function recordBattle(id: string, result: BattleRecord, state?: GameState): VeteranNews[] {
  const campaign = getCampaign();
  if (!campaign) return [];
  const again = !!campaign.results[id];
  campaign.results[id] = result;
  if (again && campaign.order.at(-1) !== id) {
    save();
    return [];
  }
  if (again && campaign.before?.battle === id) {
    campaign.veterans = { ...campaign.before.veterans };
  } else if (again) {
    save();
    return []; // a campaign from before this was kept: what it did can't be undone, so it isn't done twice
  } else campaign.before = { battle: id, veterans: { ...campaign.veterans } };
  if (!again) campaign.order = [...campaign.order, id];
  const veterans = state && campaignRule(campaign, 'veterans') ? updateVeterans(campaign, state) : null;
  if (veterans) campaign.veteranNews = veterans;
  if (!nextBattle(campaign)) done = [...new Set([...done, campaign.plan])];
  save();
  return veterans ?? [];
}

/** The lineages of every unit that fought in a battle: there from the start, or arrived by its end. */
function lineagesIn(scenario: Scenario, state?: GameState): Set<string> {
  const specs = [...scenario.units, ...scenario.reinforcements.filter((r) => !state || dueTurn(state, r) <= state.turn).flatMap((r) => r.units)];
  return new Set(specs.map((u) => lineageOf({ side: u.side, name: u.name, type: u.type })).filter((k): k is string => !!k));
}

/** Lineages that fight in more than one battle: the only ones whose stars can ever count. */
const RECURRING: Set<string> = (() => {
  const count = new Map<string, number>();
  for (const b of BATTLES) if (!b.tutorial) for (const k of lineagesIn(b)) count.set(k, (count.get(k) ?? 0) + 1);
  return new Set([...count].filter(([, n]) => n > 1).map(([k]) => k));
})();

/**
 * A star for each brigade that came through the battle after taking STAR_DAMAGE off the enemy, and none left
 * for one destroyed. Returns what changed.
 */
function updateVeterans(c: Campaign, state: GameState): VeteranNews[] {
  const news: VeteranNews[] = [];
  const dealt = new Map<string, number>();
  for (const u of state.units) {
    const k = lineageOf(u);
    if (k) dealt.set(k, (dealt.get(k) ?? 0) + (state.dealt[u.id] ?? 0));
  }
  const away = state.scenario.units.concat(state.scenario.reinforcements.flatMap((r) => r.units)).filter((u) => state.escaped.includes(u.id));
  for (const u of away) {
    const k = lineageOf({ side: u.side, name: u.name, type: u.type });
    if (k) dealt.set(k, (dealt.get(k) ?? 0) + (state.dealt[u.id] ?? 0));
  }
  const start = new Map([...state.scenario.units, ...state.scenario.reinforcements.flatMap((r) => r.units)].map((u) => [lineageOf(u), qualityAtFirst(state.scenario, u)]));
  for (const k of lineagesIn(state.scenario, state)) {
    if (!RECURRING.has(k)) continue;
    const had = c.veterans[k] ?? 0;
    const done = dealt.get(k);
    if (done === undefined) {
      if (had) news.push({ lineage: k, stars: 0 });
      delete c.veterans[k];
    } else if (done >= STAR_DAMAGE && had < MAX_STARS && (start.get(k) ?? 0) + had < QUALITY_MOST) {
      c.veterans[k] = had + 1;
      news.push({ lineage: k, stars: had + 1 });
    }
  }
  return news;
}

/** How good a brigade that has earned something is in a battle it fights in, with that. */
export function qualityIn(battle: Scenario, lineage: string, stars: number): number {
  const u = [...battle.units, ...battle.reinforcements.flatMap((r) => r.units)].find((v) => lineageOf(v) === lineage);
  return u ? qualityWith({ ...battle, veterans: { [lineage]: stars } }, u) : stars;
}

/** The veterans that fight in a battle, with their stars. */
export function veteransIn(c: Campaign, battle: Scenario): Record<string, number> {
  if (!campaignRule(c, 'veterans')) return {};
  const out: Record<string, number> = {};
  for (const k of lineagesIn(battle)) if (c.veterans[k]) out[k] = c.veterans[k];
  return out;
}

/** The next battle not yet fought, or null when they all have been. */
export const nextBattle = (c: Campaign): Scenario | null => battlesOf(c).find((b) => !c.results[b.id]) ?? null;

export type Theater = 'East' | 'West';

/** The battles fought in the West, between the Appalachians and the Mississippi and beyond. The rest are in the East. */
const WEST = new Set([
  'wilsons-creek-1861',
  'fort-henry-1862',
  'fort-donelson-1862',
  'pea-ridge-1862',
  'glorieta-1862',
  'island-10-1862',
  'shiloh-1862',
  'new-orleans-1862',
  'plum-point-1862',
  'memphis-1862',
  'iuka-1862',
  'corinth-1862',
  'perryville-1862',
  'stones-river-1862',
  'galveston-1863',
  'champion-hill-1863',
  'vicksburg-1863',
  'port-hudson-1863',
  'chickamauga-1863',
  'chattanooga-1863',
  'fort-sanders-1863',
  'kennesaw-1864',
  'atlanta-1864',
  'mobile-bay-1864',
  'jonesborough-1864',
  'prairie-grove-1862',
  'westport-1864',
  'resaca-1864',
  'franklin-1864',
  'nashville-1864',
  'bentonville-1865',
]);

export const theaterOf = (b: Scenario): Theater => (WEST.has(b.id) ? 'West' : 'East');

/**
 * The battles that may be fought next, in date order: the next in each theater, for a campaign that has battles in both.
 * Empty when every battle has been fought.
 */
export const openBattles = (c: Campaign): Scenario[] => openIn(c.plan, c.results, c.side);

/** The same for any campaign, begun or not. An army's campaign that begins at Fort Sumter always begins there: it is the first shot of the war. */
export function openIn(plan: string, results: Campaign['results'], side?: Side | null): Scenario[] {
  const left = battlesFor(plan, side).filter((b) => !results[b.id]);
  if (left[0]?.id === 'fort-sumter-1861') return left.slice(0, 1);
  const open = (['East', 'West'] as Theater[]).map((t) => left.find((b) => theaterOf(b) === t)).filter((b): b is Scenario => !!b);
  return open.sort((a, b) => BATTLES.indexOf(a) - BATTLES.indexOf(b));
}

/** The battle fought last, or for campaigns saved before the order was kept, the one before `next` by date. */
export function lastFought(c: Campaign, next: Scenario): Scenario | null {
  const id = c.order.at(-1);
  const mine = battlesOf(c);
  const last = id ? mine.find((b) => b.id === id) : mine[mine.indexOf(next) - 1];
  return last && c.results[last.id] ? last : null;
}

export const victories = (c: Campaign, side: Side): number => battlesOf(c).filter((b) => c.results[b.id]?.winner === side).length;

export const pointsFor = (r: BattleRecord, side: Side): number => (r.winner === side ? WIN_POINTS : LOSS_POINTS);

export interface Standing {
  points: Record<Side, number>;
  /** Average share of the army left after each battle, if every result has it. */
  left: Record<Side, number> | null;
  /** Ahead on points or, if level, with more of its army left. Null for a draw. */
  winner: Side | null;
  tieBroken: boolean;
}

export function standing(c: Campaign): Standing {
  const results = battlesOf(c).map((b) => c.results[b.id]).filter((r) => !!r);
  const points = forBoth(() => 0);
  const sum = forBoth(() => 0);
  for (const side of SIDES)
    for (const r of results) {
      points[side] += pointsFor(r, side);
      sum[side] += r.left?.[side] ?? 0;
    }
  const n = results.length;
  const left = n && results.every((r) => r.left) ? forBoth((s) => sum[s] / n) : null;
  const ahead = (v: Record<Side, number>): Side | null => (v[FIRST] > v[SECOND] ? FIRST : v[SECOND] > v[FIRST] ? SECOND : null);
  const onPoints = ahead(points);
  const winner = onPoints ?? (left && ahead(left));
  return { points, left, winner, tieBroken: !onPoints && !!winner };
}

/**
 * The battle whose winner is rewarded in `battle`: the one fought just before it, or
 * the one before it by date in a campaign from before that was kept.
 */
function rewardedFor(c: Campaign, battle: Scenario): Scenario | undefined {
  const mine = battlesOf(c);
  const byDate = mine[mine.findIndex((b) => b.id === battle.id) - 1];
  const at = c.order.indexOf(battle.id);
  const id = (at < 0 ? c.order : c.order.slice(0, at)).at(-1);
  return id ? BATTLES.find((b) => b.id === id) : at < 0 ? byDate : undefined;
}

/** With battles in both theaters the calendar can jump: a line that says so when `next` is not the next by date. */
export function calendarNote(c: Campaign, next: Scenario): string {
  const mine = battlesOf(c);
  const at = mine.indexOf(next);
  const there = theaterOf(next);
  const other: Theater = there === 'East' ? 'West' : 'East';
  if (mine.some((b, i) => i > at && c.results[b.id])) return `The calendar goes back to ${next.date}, in the ${there}, where the war has some catching up to do.`;
  if (mine.some((b, i) => i < at && !c.results[b.id])) return `The calendar moves on to ${next.date}, in the ${there}. The ${other} can catch up later.`;
  // one army is not always in the news: say so when its story skips a good part of the war
  const months = at > 0 ? Math.round(whenFought(next) - whenFought(mine[at - 1])) : 0;
  if (months >= 5) return `${months >= 21 ? 'Two years' : months >= 11 && months <= 13 ? 'A year' : `${months} months`} later, it is ${next.date}.`;
  return '';
}

/** The extra unit that a side brings to `battle` for winning the one before it. A historical replay has none. */
export function campaignEdge(c: Campaign, battle: Scenario): { side: Side; text: string; unit: UnitSpec } | null {
  const before = rewardedFor(c, battle);
  const side = before && c.results[before.id]?.winner;
  if (!side || !battle.edge) return null;
  if (c.side ? c.side !== side : getHistorical()) return null;
  const edge = battle.edge[side];
  // its text tells of the battle before by date: after another, a plainer one
  const written = BATTLES[BATTLES.findIndex((b) => b.id === battle.id) - 1] === before;
  return { side, unit: edge.unit, text: written ? edge.text : `Your win at ${before.title} means that more men can be spared: ${edge.unit.name} joins you here.` };
}

// last, since it needs what is above
try {
  loadAll(JSON.parse(store.getItem(own(KEY)) ?? 'null'));
} catch {
  all = {}; // storage unavailable or damaged: no campaign
}
