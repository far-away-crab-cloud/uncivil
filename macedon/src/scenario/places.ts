// The places of the Places screen: what the maps of the battles name, with a few words on each and a page to read more.
import { BATTLES, TUTORIAL } from './index';

export interface Place {
  id: string;
  name: string;
  where: string;
  about: string;
  wikipedia: string;
  /** Whether that article is about the place itself, and not about the battle. */
  own: boolean;
  /** The battles whose maps name it, and every name they have for it. */
  battles: { id: string; title: string; date: string; labels: string[] }[];
}

const PLACES: { id: string; name: string; where: string; about: string; page: string; own: boolean; on: string }[] = [
  {
    id: 'gaugamela', name: 'Gaugamela', where: 'Assyria, now northern Iraq', on: 'gaugamela-331bc',
    about: 'A village whose name is said to mean "the camel\'s house". The battle was fought on the plain some miles from it, and the ancient writers often name the battle after the city of Arbela instead, which is seventy miles away and easier to say. The field has not been found for sure: Tel Gomel, north-east of Mosul, is the place most often proposed.',
    page: 'Battle_of_Gaugamela', own: false,
  },
  {
    id: 'bumodus', name: 'Bumodus', where: 'Assyria, now northern Iraq', on: 'gaugamela-331bc',
    about: 'The stream by which Darius camped, according to Arrian. It is probably the Gomel, which runs into the Khazir.',
    page: 'Battle_of_Gaugamela', own: false,
  },
  {
    id: 'camp', name: 'Macedonian camp', where: 'In the low hills west of the field', on: 'gaugamela-331bc',
    about: 'Alexander fortified a camp four days before the battle and left his baggage, his prisoners and the men unfit to fight in it. The family of Darius, captured at Issus two years before, was there. Persian and Indian horse broke through to it during the battle.',
    page: 'Battle_of_Gaugamela', own: false,
  },
];

const byId = new Map([TUTORIAL, ...BATTLES].map((b) => [b.id, b]));
let all: Place[] | null = null;

export function everyPlace(): Place[] {
  return (all ??= PLACES.map((e): Place => ({
    id: e.id, name: e.name, where: e.where, about: e.about, own: e.own, wikipedia: `https://en.wikipedia.org/wiki/${e.page}`,
    battles: [{ id: e.on, title: byId.get(e.on)?.title ?? e.on, date: byId.get(e.on)?.date ?? '', labels: [e.name] }],
  })).sort((a, b) => a.name.localeCompare(b.name)));
}

/** The place whose picture stands for a battle on the lists. */
const FACE: Record<string, string> = { 'gaugamela-331bc': 'gaugamela' };
export const faceOf = (battle: string): Place | undefined => everyPlace().find((p) => p.id === FACE[battle]);

export const captionOf = (p: Place): string => p.name;
