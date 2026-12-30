// The sides of both eras: Alexander's wars and Hannibal's, which are fought by the same two sides under other names, and the
// American Civil War. No side of one has the name of a side of the other, so one table has them all.
//
// This tree joins the trees of the single eras (macedon/, uncivil/). What each of them says about its own is checked with that
// tree alone (tsconfig.json, tsconfig.macedon.json), so a side or a kind of unit is any word here. A module that is not in this
// tree is macedon's.
import * as ancient from '../../macedon/src/sides';
import * as civil from '../../uncivil/src/sides';

export type { SideFacts } from '@core/engine/sideFacts';
export type Side = string;

/** The oldest first: the era that is played until a battle of another begins. */
export const PAIRS: readonly (readonly [Side, Side])[] = [ancient.SIDES, civil.SIDES];

type Every<T> = Record<Side, T>;
export const SIDE: Every<ancient.SideFacts> = { ...ancient.SIDE, ...civil.SIDE };
export const SIDE_COLORS: Every<(typeof ancient.SIDE_COLORS)['macedon']> = { ...ancient.SIDE_COLORS, ...civil.SIDE_COLORS };
export const UNIFORMS: Every<(typeof ancient.UNIFORMS)['macedon']> = { ...ancient.UNIFORMS, ...civil.UNIFORMS };
export const COATS: Every<(typeof ancient.COATS)['macedon']> = { ...ancient.COATS, ...civil.COATS };
