import * as ancient from '../../../macedon/src/scenario/places';
import * as civil from '../../../uncivil/src/scenario/places';

export type Place = civil.Place;

let all: Place[] | null = null;
export const everyPlace = (): Place[] => (all ??= [...ancient.everyPlace(), ...civil.everyPlace()]);
export const faceOf = (battle: string): Place | undefined => civil.faceOf(battle) ?? ancient.faceOf(battle);
export const captionOf = (p: Place): string => (civil.everyPlace().includes(p) ? civil : ancient).captionOf(p);
