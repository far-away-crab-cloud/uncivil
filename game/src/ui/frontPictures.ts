import * as ancient from '../../../macedon/src/ui/frontPictures';
import * as civil from '../../../uncivil/src/ui/frontPictures';
import { onEra } from '@core/engine/sides';
import { ofEra } from '../era';

const AFTER = 28; // the pictures of the ancients come first on the sheet: game/art/join.py
const theirs = Object.fromEntries(Object.entries(civil.PAPER).map(([name, at]) => [`civil-${name}`, at + AFTER]));
const named = (pages: string[]) => pages.map((p) => `civil-${p}`);

export const PAPER: Record<string, number> = { ...ancient.PAPER, ...theirs };
export const FRONT_PAGES: Record<string, string[]> = { ...ancient.FRONT_PAGES, ...Object.fromEntries(Object.entries(civil.FRONT_PAGES).map(([b, pages]) => [b, named(pages)])) };
export let FRONT_ANY: string[] = ofEra(ancient.FRONT_ANY, named(civil.FRONT_ANY));
onEra(() => (FRONT_ANY = ofEra(ancient.FRONT_ANY, named(civil.FRONT_ANY))));
