// The places of the Places screen: what the maps of the battles name, with a few words on each and a page to read more.
import type { Place } from '../../../uncivil/src/scenario/places';
import { BATTLES } from './index';

const A = 'arsuf-1191';
const PLACES: { id: string; name: string; labels?: string[]; where: string; about: string; page: string; own: boolean; on: string }[] = [
  { id: 'arsuf', name: 'Arsuf', where: 'On the coast, ten miles north of Tel Aviv', on: A,
    about: 'A Greek town, Apollonia, long before it was a fortress on a cliff above the sea. In 1191 its walls were down: Saladin had them pulled to pieces so that nobody could use them. The castle whose ruins stand there now was built fifty years later, and lasted 24 years. The moat and thousands of stone balls are still there.', page: 'Apollonia–Arsuf', own: true },
  { id: 'wood-of-arsuf', name: 'Wood of Arsuf', where: 'It ran along the plain, a few miles from the sea', on: A,
    about: 'The largest wood on this coast, of low oaks on red sand. Saladin hid his army in it, and the Crusaders marched past it in fear that he would set fire to it. They did not follow him into it either. Most of it was cut down for the railroads in the First World War, and a few old oaks are left.', page: 'Battle_of_Arsuf', own: false },
  { id: 'rochetaillee', name: 'Rochetaillée', where: 'A stream five miles north of Arsuf, now Nahal Poleg', on: A,
    about: 'The name means "cut rock": the stream reaches the sea through a gap that was cut in the ridge by hand, in Roman times or before. Behind it was a marsh. The Crusaders rested here for a day and two nights before the battle, with the marsh in front of them.', page: 'Poleg_River', own: false },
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
const FACE: Record<string, string> = { [A]: 'arsuf' };
export const faceOf = (battle: string): Place | undefined => everyPlace().find((p) => p.id === FACE[battle]);
