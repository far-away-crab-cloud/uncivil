// The places of the Places screen: what the maps of the battles name, with a few words on each and a page to read more.
import type { Place } from '../../../uncivil/src/scenario/places';
import { BATTLES } from './index';

const O = 'okehazama-1560';
const PLACES: { id: string; name: string; labels?: string[]; where: string; about: string; page: string; own: boolean; on: string }[] = [
  { id: 'okehazama', name: 'Okehazama', labels: ["Yoshimoto's Camp"], where: 'South-east of Nagoya, where the city meets the town of Toyoake', on: O,
    about: "Low hills with wet hollows between them, and houses on nearly all of it now. The old chronicle says that Yoshimoto camped on the hill, and later books say in the hollow. So there are two parks, half a mile apart, in two towns, each with a monument, and each quite sure. Both hold a festival for the battle every year.", page: 'Battle_of_Okehazama', own: true },
  { id: 'nakajima', name: 'Nakajima Fort', where: 'Between two rivers, below Narumi Castle', on: O,
    about: "One of the small forts that Nobunaga had built around Narumi Castle to starve it out. It lay low, between two streams, and could be seen from every hill. When he said that he was going there, his officers took hold of his horse's bridle. It was the last place where anybody could have stopped him. A stone marks the spot, among houses.", page: 'Battle_of_Okehazama', own: false },
  { id: 'zenshoji', name: 'Zenshoji Fort', where: 'On a hill east of Narumi Castle', on: O,
    about: 'Another of the forts around Narumi, and the largest. Nobunaga came here at about ten in the morning, with 2,000 to 3,000 men who had caught up with him by then. From the hill he could see the smoke of the two forts that had already fallen. The hill is a park now, with a good view of an expressway.', page: 'Battle_of_Okehazama', own: false },
  { id: 'narumi', name: 'Narumi Castle', where: 'On a rise above the East Sea road, now a part of Nagoya', on: O,
    about: "It had belonged to the Oda, until its lord went over to the Imagawa and took it with him. Okabe Motonobu held it in 1560. When the battle was lost he went on holding it, and said that he would leave when he was given back the head of Yoshimoto. He got it. There is a small park with a shrine on the hill now, and nothing else is left.", page: 'Battle_of_Okehazama', own: false },
];

const byId = new Map(BATTLES.map((b) => [b.id, b]));
let all: Place[] | null = null;

export function everyPlace(): Place[] {
  return (all ??= PLACES.map((e): Place => ({
    id: e.id, name: e.name, where: e.where, about: e.about, own: e.own, wikipedia: `https://en.wikipedia.org/wiki/${e.page}`,
    battles: [{ id: e.on, title: byId.get(e.on)?.title ?? e.on, date: byId.get(e.on)?.date ?? '', labels: e.labels ?? [e.name] }],
  })).sort((a, b) => a.name.localeCompare(b.name)));
}

/** What is written under a picture of a place. */
export const captionOf = (p: Place): string => p.name;

/** The place whose picture stands for a battle on the lists. */
const FACE: Record<string, string> = { [O]: 'okehazama' };
export const faceOf = (battle: string): Place | undefined => everyPlace().find((p) => p.id === FACE[battle]);
