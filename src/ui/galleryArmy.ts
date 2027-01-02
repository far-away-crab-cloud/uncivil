// Which army shows the strategies and the formations in the Archives, which of its kinds do what, and where they stand. troops.ts draws them.

import { UNIT_STATS } from '../engine/data';
import type { UnitType } from '../engine/types';
import { asPeople, FORMATIONS, lineUp, type People, peoples, usualSetup } from '../war/arena';
import { getGalleryArmy, getUnitStyle } from './settings';

/** The map symbols, as the army that was picked. */
export const NATO = 'nato';

/** Whose soldiers are shown: what the player picked last, or else symbols for who plays with those, or else the first army there is. */
export function armyShown(): string {
  const picked = getGalleryArmy();
  if (picked === NATO || peoples().some((p) => p.id === picked)) return picked!;
  return getUnitStyle() === 'traditional' ? NATO : peoples()[0].id;
}
export const armyName = (id: string): string => peoples().find((p) => p.id === id)?.name ?? 'NATO symbols';

/** Whom this army fights here: another of its era, with other uniforms, from the other side if there is one. */
export const rivalOf = (own: People): People => {
  const others = peoples().filter((p) => p.era === own.era && p.looks !== own.looks);
  return others.find((p) => p.side !== own.side) ?? others[0] ?? own;
};

export type Arm = 'f' | 'h' | 'g';
/** Which of its kinds an army sends for infantry, cavalry and artillery: without guns or engines, who shoots or throws for it. */
export const kindOf = (army: People, arm: Arm): UnitType =>
  arm === 'f' ? army.kinds[0] : arm === 'h' ? army.kinds[1] : UNIT_STATS[army.kinds[2]].guns ? army.kinds[2] : ([...army.had].find((k) => UNIT_STATS[k].guns) ?? army.kinds[2]);

/** How many of its first kind and of its second stand in a formation here: enough for a point with one in front, and to close a square. */
export const shownIn = (formation: string): [number, number] => [formation === 'square' ? 12 : 7, 4];

/** Where each unit stands in a formation that faces right: the column and the row, from 0. */
export function drawnUp(formation: string): { kind: 'f' | 'h'; x: number; y: number }[] {
  const setup = usualSetup();
  const army = asPeople({ ...setup.armies[0], formation, goal: 'destroy' }, peoples()[0].id);
  const [f, h] = army.groups;
  const all = lineUp({ ...setup, mirror: false, armies: [{ ...army, groups: [{ ...f, n: shownIn(formation)[0] }, { ...h, n: shownIn(formation)[1] }], places: {} }, { ...setup.armies[1], goal: 'destroy' }] }, 0);
  const [left, top] = [Math.min(...all.map((u) => u.x)), Math.min(...all.map((u) => u.y))];
  return all.map((u) => ({ kind: u.id.startsWith('0') ? 'f' : 'h', x: u.x - left, y: u.y - top }));
}
export const FORMATION_IDS = Object.keys(FORMATIONS);
