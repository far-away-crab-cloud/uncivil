import * as ancient from '../../../macedon/src/scenario/places';
import * as crusades from '../../../crusades/src/scenario/places';
import * as sengoku from '../../../sengoku/src/scenario/places';
import * as napoleon from '../../../napoleon/src/scenario/places';
import * as civil from '../../../uncivil/src/scenario/places';

export type Place = civil.Place;

let all: Place[] | null = null;
export const everyPlace = (): Place[] => (all ??= [...ancient.everyPlace(), ...crusades.everyPlace(), ...sengoku.everyPlace(), ...napoleon.everyPlace(), ...civil.everyPlace()]);
export const faceOf = (battle: string): Place | undefined => civil.faceOf(battle) ?? napoleon.faceOf(battle) ?? sengoku.faceOf(battle) ?? crusades.faceOf(battle) ?? ancient.faceOf(battle);
export const captionOf = (p: Place): string => (civil.everyPlace().includes(p) ? civil : napoleon.everyPlace().includes(p) ? napoleon : sengoku.everyPlace().includes(p) ? sengoku : crusades.everyPlace().includes(p) ? crusades : ancient).captionOf(p);
