import * as ancient from '../../../macedon/src/ui/unitPictures';
import * as crusades from '../../../crusades/src/ui/unitPictures';
import * as sengoku from '../../../sengoku/src/ui/unitPictures';
import * as napoleon from '../../../napoleon/src/ui/unitPictures';
import * as civil from '../../../uncivil/src/ui/unitPictures';
import type * as Phaser from 'phaser';
import type { Side, UnitType } from '@core/engine/types';
import { UNIT_NOTES as ANCIENT } from '../../../macedon/src/ui/unitNotes';

export const SPRITES: Record<string, string> = { ...ancient.SPRITES, ...civil.SPRITES };
export const POSES: Record<string, string> = { ...ancient.POSES, ...civil.POSES };
export const COUNTERS_URL = civil.COUNTERS_URL;
export const COUNTER_TYPES: UnitType[] = civil.COUNTER_TYPES;
/** Joined by game/art/join.py. */
export const SILHOUETTE_SHEET: { url: string; cell: number; height: number; widths: Record<UnitType, number> } = {
  ...civil.SILHOUETTE_SHEET,
  url: new URL('../assets/silhouettes.png', import.meta.url).href,
  widths: { ...ancient.SILHOUETTE_SHEET.widths, ...crusades.SILHOUETTE_WIDTHS, ...sengoku.SILHOUETTE_WIDTHS, ...napoleon.SILHOUETTE_WIDTHS, ...civil.SILHOUETTE_SHEET.widths },
};

const its = (type: UnitType) => (type in ANCIENT ? ancient : type in crusades.SILHOUETTE_WIDTHS ? crusades : type in sengoku.SILHOUETTE_WIDTHS ? sengoku : type in napoleon.SILHOUETTE_WIDTHS ? napoleon : civil);
export const drawCounterSymbol = (g: Phaser.GameObjects.Graphics, type: UnitType, fx: number, fy: number, fw: number, fh: number): void => its(type).drawCounterSymbol(g, type as never, fx, fy, fw, fh);
export const drawStandIn = (g: Phaser.GameObjects.Graphics, type: UnitType, side: Side): number => its(type).drawStandIn(g, type as never, side as never);
