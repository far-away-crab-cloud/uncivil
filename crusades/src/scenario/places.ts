// The places of the Places screen: what the maps of the battles name, with a few words on each and a page to read more.
import type { Place } from '../../../uncivil/src/scenario/places';
import { BATTLES } from './index';

const M = 'montgisard-1177';
const H = 'hattin-1187';
const J = 'jerusalem-1187';
const K = 'acre-1189';
const F = 'jaffa-1192';
const A = 'arsuf-1191';
const PLACES: { id: string; name: string; labels?: string[]; where: string; about: string; page: string; own: boolean; on: string }[] = [
  { id: 'montgisard', name: 'Montgisard', where: 'Probably the hill of Gezer, five miles south-east of Ramla', on: M,
    about: 'Nobody knows for certain where it was. The likeliest place is the hill of Gezer, which had been a city for three thousand years by then, and was given to King Solomon as a wedding present, says the Bible. In 1177 there was a small castle on it. The ruins of the old city have been dug up since 1902.', page: 'Gezer', own: true },
  { id: 'cane-marsh', name: "The Starlings' Marsh", labels: ['The reeds'], where: 'Twelve miles or more south of the battlefield', on: M,
    about: "William of Tyre calls it the cane brake of the starlings. The chase ended here when it got dark. Saladin's men had thrown their armor into the reeds, so that nobody should have it. The victors came back the next day and fished it out. Where the marsh was is not known. The map of the battle has reeds much nearer, by the stream.", page: 'Battle_of_Montgisard', own: false },
  { id: 'horns-of-hattin', name: 'Horns of Hattin', labels: ['The Horns of Hattin'], where: 'Five miles west of the Sea of Galilee', on: H,
    about: 'An old volcano with two low peaks, the Horns, and between them the hollow where its crater was. The army of the Kingdom ended up here in July 1187. Saladin had a small dome built on it afterward to give thanks for his victory. Some of its foundations are still there. The view over the lake is very good, which was of no help.', page: 'Horns_of_Hattin', own: true },
  { id: 'tiberias', name: 'Tiberias', where: 'On the western shore of the Sea of Galilee', on: H,
    about: "A Roman town with hot springs, named for the Emperor Tiberius. In 1187 it belonged to Count Raymond's wife, Eschiva. Saladin took the town in an hour, and she held out in the castle by the lake. After Hattin she surrendered, and he let her go to Tripoli with everything she owned. It is on the map of the battle nearer than it is.", page: 'Tiberias', own: true },
  { id: 'tower-of-david', name: 'Tower of David', labels: ['The Tower of David'], where: 'At the western gate of Jerusalem', on: J,
    about: "It has nothing to do with King David. King Herod built it, a thousand years after him. It was the castle of the kings of Jerusalem, and the strongest place in the city, which is why Saladin gave up trying the wall beside it after five days. It is a museum now, and what stands there was mostly built by later sultans.", page: 'Tower_of_David', own: true },
  { id: 'mount-of-olives', name: 'Mount of Olives', labels: ['The Mount of Olives'], where: 'East of Jerusalem, across the valley', on: J,
    about: 'A long hill higher than the city, from where you can look down into all its streets. The Crusaders camped on it in 1099, and Saladin in 1187. Between it and the wall is the valley of Jehoshaphat, or Kidron, which is steep, and full of graves. The olive trees for which it is named are still there, though not many of them.', page: 'Mount_of_Olives', own: true },
  { id: 'acre', name: 'Acre', where: 'On the coast, north of the bay of Haifa', on: K,
    about: 'The best harbor of the kingdom, and its richest town. Saladin took it in 1187 without a fight. The Crusaders needed almost two years to get it back, and then kept it for a hundred. When it fell in 1291 the kingdom was over. The halls of the Hospitallers are still there, under the houses of the old town, with a tunnel of the Templars down to the port.', page: 'Acre,_Israel', own: true },
  { id: 'mount-turon', name: 'Mount Turon', where: 'Just east of Acre', on: K,
    about: 'A hill of rubble a hundred feet high. It had been a town for some 3,000 years, and nobody had lived on it for a long time when the Crusaders came. They thought that it was the tomb of a hero called Memnon. The camp had streets, churches, kitchens and baths in the end. In 1799 Napoleon put his guns here, against the same town. He did not get in.', page: 'Siege_of_Acre_(1189–1191)', own: true },
  { id: 'jaffa', name: 'Jaffa', labels: ['Jaffa'], where: 'On the coast, now a part of Tel Aviv', on: F,
    about: 'One of the oldest harbors in the world, and the nearest to Jerusalem. Jonah is supposed to have taken ship here before he met the whale. Saladin took it on July 31, 1192, and Richard took it back on the next day. The old town is on a small hill over the port, and has been knocked down and built up again many times since.', page: 'Jaffa', own: true },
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
const FACE: Record<string, string> = { [M]: 'montgisard', [H]: 'horns-of-hattin', [J]: 'tower-of-david', [K]: 'acre', [F]: 'jaffa', [A]: 'arsuf' };
export const faceOf = (battle: string): Place | undefined => everyPlace().find((p) => p.id === FACE[battle]);
