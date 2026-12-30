// Casualties: what the game's battle cost each side, put into men, and what the real battle cost.

import { PAGES, REAL } from '@setting/scenario/realLosses';
import type { GameState, Scenario, Side, UnitType } from './types';
import { forBoth } from './sides';
import { MEN } from '@setting/units';


/** One side's losses in the real battle. A total can be a range, given as words. */
export interface RealLoss {
  total: number | string;
  killed?: number;
  wounded?: number;
  missing?: number;
}

export interface RealBattle {
  /** Each army's strength as the sources give it, and a number to scale the game's armies to. */
  strength: Record<Side, { text: string; men: number }>;
  losses: Record<Side, RealLoss>;
  /** Where the figures come from, and anything to know about them. */
  note: string;
}

/**
 * The share of its army a side lost in the real battle, 0-1, to set beside the strength lost in the game. A range
 * counts as its middle.
 */
export function realShare(id: string, s: Side): number | null {
  const real = REAL[id];
  if (!real) return null;
  const { total } = real.losses[s];
  if (typeof total === 'string' && /the rest captured/.test(total)) return 1;
  const found = typeof total === 'string' && /([\d,]*\d)(?: (?:to|and) ([\d,]*\d))?/.exec(total);
  const men = typeof total === 'number' ? [total] : found ? found.slice(1).filter(Boolean).map((x) => Number(x.replace(/,/g, ''))) : [];
  if (!men.length) return null;
  return Math.min(1, men.reduce((a, b) => a + b, 0) / men.length / real.strength[s].men);
}

/** The sources named in a battle's note: which words of it, and the page they stand for. `wikipedia` is the battle's article. */
export function sourcesOf(id: string, wikipedia: string | undefined): { at: number; length: number; url: string }[] {
  const note = REAL[id]?.note ?? '';
  const pages: Record<string, string> = { ...PAGES[id], ...(wikipedia && { [/Wikipedia article/.test(note) ? 'Wikipedia article' : 'Wikipedia']: wikipedia }) };
  return Object.entries(pages).flatMap(([words, url]) => (note.includes(words) ? [{ at: note.indexOf(words), length: words.length, url }] : []));
}

/** How the losses of the real battles divide, all of them together: what a battle of this war usually cost. Null where no battle's losses are known so closely. */
export const TYPICAL = (() => {
  let k = 0;
  let w = 0;
  let m = 0;
  for (const b of Object.values(REAL)) {
    for (const l of Object.values(b.losses)) {
      if (l.killed === undefined || l.wounded === undefined || l.missing === undefined) continue;
      k += l.killed;
      w += l.wounded;
      m += l.missing;
    }
  }
  const all = k + w + m;
  return all ? { killed: k / all, wounded: w / all, missing: m / all } : null;
})();

// --- the game's losses -----------------------------------------------------------

export interface Losses {
  /** Strength points lost. */
  hp: number;
  /** The same in men, before a real battle's armies are scaled to their real size. */
  men: number;
  /** Fighting units destroyed. */
  units: number;
  /** Men of units that surrendered, reckoned as `men` is, and not in it: every one of them is a prisoner. */
  taken?: number;
}

export const noLosses = (): Record<Side, Losses> => forBoth(() => ({ hp: 0, men: 0, units: 0 }));

/** Count a hit: `hp` points off a unit of this kind, and whether it was destroyed. */
export function recordLoss(state: GameState, s: Side, type: UnitType, hp: number, destroyed: boolean, prisoners = false): void {
  if (!MEN[type]) return; // civilians and wagons are counted as scattered or taken, not as casualties
  const l = state.losses[s];
  l.hp += hp;
  if (prisoners) l.taken = (l.taken ?? 0) + (hp / 100) * MEN[type];
  else l.men += (hp / 100) * MEN[type];
  if (destroyed) l.units += 1;
}

/** Men per man of the game's own reckoning, so the game's army is the real army's size; 1 where those are not known. */
function scale(sc: Scenario, s: Side): number {
  const real = REAL[sc.id];
  if (!real) return 1;
  const units = [...sc.units, ...sc.reinforcements.flatMap((r) => r.units)].filter((u) => u.side === s);
  const men = units.reduce((n, u) => n + ((u.hp ?? 100) / 100) * MEN[u.type], 0);
  return men ? real.strength[s].men / men : 1;
}

/**
 * The share of lost strength that stands for men killed, wounded or missing. Game units fight on until
 * nothing is left, but a real brigade broke long before most of its men were hit: the rest of a unit's
 * lost strength is men scattered, shaken or straggling. A third or so brings a hard-fought game battle
 * close to what real battles cost, about a quarter of an army.
 */
export const HIT_SHARE = 0.35;

/** The men a side has lost so far, killed, wounded and missing together. */
export function menLost(state: GameState, s: Side): number {
  if (state.scenario.bloodless) return 0;
  return Math.round(state.losses[s].men * scale(state.scenario, s) * HIT_SHARE) + menTaken(state, s);
}

/** Those of them who surrendered with their units. */
export function menTaken(state: GameState, s: Side): number {
  return state.scenario.bloodless ? 0 : Math.round((state.losses[s].taken ?? 0) * scale(state.scenario, s));
}

/** The men a side's army stands for, to compare its losses with. */
export function menFielded(sc: Scenario, s: Side): number {
  const units = [...sc.units, ...sc.reinforcements.flatMap((r) => r.units)].filter((u) => u.side === s);
  return Math.round(units.reduce((n, u) => n + ((u.hp ?? 100) / 100) * MEN[u.type], 0) * scale(sc, s));
}

/** Whether the real battle's losses on this side are known as killed, wounded and missing. */
function divided(sc: Scenario, s: Side): boolean {
  const l = REAL[sc.id]?.losses[s];
  return !!l && l.killed !== undefined && l.wounded !== undefined && l.missing !== undefined && l.killed + l.wounded + l.missing > 0;
}

/** A sentence on how `divide` divides a side's losses, or none where it can't. */
export const howDivided = (sc: Scenario, s: Side): string =>
  divided(sc, s) ? ' The losses are divided as the real losses divided.' : TYPICAL ? ' The losses are divided as those of the real battles did, taken together.' : '';

/** A number of men lost, divided as the real battle's losses were, or as a typical battle's. Null where neither is known. */
export function divide(sc: Scenario, s: Side, lost: number, taken = 0): { killed: number; wounded: number; missing: number } | null {
  const l = REAL[sc.id]?.losses[s];
  const known = divided(sc, s) && l;
  const mix = known ? { killed: l.killed! / (l.killed! + l.wounded! + l.missing!), wounded: l.wounded! / (l.killed! + l.wounded! + l.missing!) } : TYPICAL;
  if (!mix) return null;
  const men = lost - taken; // the prisoners are known, and the rest are divided
  const killed = Math.round(men * mix.killed);
  const wounded = Math.round(men * mix.wounded);
  return { killed, wounded, missing: Math.max(0, men - killed - wounded) + taken };
}
