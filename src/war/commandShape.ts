// What a command is: an army, a corps or a division at one battle, who led it and what was under it. A war writes its own with
// these (@setting/scenario/chains), so this file asks nothing of the war.

import type { Point } from '../engine/types';

export type Stars = 1 | 2 | 3 | 4;

export interface Command {
  stars: Stars;
  name: string;
  leader: string;
  /** Units directly under this commander. */
  units: string[];
  under: Command[];
  /** Where the commander is: a tile, the units they ride with (the first still on the map), or 'away'. By default, with one of their own units. */
  at?: Point | string[] | 'away';
  /** Present only after this event... */
  from?: string;
  /** ...and until this one. */
  until?: string;
  /** Who takes over after an event; a list when the command changes hands more than once, in order. */
  next?: Succession | Succession[];
}

export interface Succession {
  event: string;
  leader: string;
  at?: Point;
}

/** Everyone who takes over a command, in order. */
export const successors = (c: Command): Succession[] => (!c.next ? [] : Array.isArray(c.next) ? c.next : [c.next]);

type Extra = Partial<Pick<Command, 'at' | 'from' | 'until' | 'next'>>;

const ids = (s: string) => s.split(' ').filter(Boolean);
export const make =
  (stars: Stars) =>
  (name: string, leader: string, units: string, under: Command[] = [], extra: Extra = {}): Command => ({ stars, name, leader, units: ids(units), under, ...extra });
export const army = make(4);
export const corps = make(3);
export const div = (name: string, leader: string, units: string, extra: Extra = {}) => make(2)(name, leader, units, [], extra);
