// The places of the Places screen: what the maps of the battles name, with a few words on each and a page to read more.
import type { Place } from '../../../uncivil/src/scenario/places';
import { BATTLES } from './index';

const R = 'rivoli-1797';
const P = 'pyramids-1798';
const M = 'marengo-1800';
const A = 'austerlitz-1805';
const F = 'friedland-1807';
const B = 'borodino-1812';
const W = 'waterloo-1815';
const PLACES: { id: string; name: string; labels?: string[]; where: string; about: string; page: string; own: boolean; on: string }[] = [
  { id: 'rivoli', name: 'Rivoli', labels: ['Rivoli', 'Trambasore Heights'], where: 'Between Lake Garda and the Adige, north-west of Verona', on: R,
    about: 'A village on a plateau like an amphitheater, with the hills as the seats. The French put up a column here in 1807, and the Austrians knocked it down again in 1814. The Rue de Rivoli in Paris is named for it, and a good many shops on it for that street.', page: 'Rivoli_Veronese', own: true },
  { id: 'san-marco', name: 'San Marco', where: 'On the edge of the gorge above Osteria', on: R,
    about: 'A chapel on a ridge, from which one could look down on the road through the gorge. Both armies wanted it, and it changed hands three times in a morning. There is a fort on the ridge now, which the Austrians built fifty years later, facing the other way.', page: 'Battle_of_Rivoli', own: false },
  { id: 'osteria', name: 'Osteria', labels: ['Osteria', 'The Adige'], where: 'At the top of the road out of the gorge', on: R,
    about: 'An inn where the road from the Tyrol climbs out of the gorge of the Adige. Everything that had wheels had to come past it. Some 7,000 Austrians stood on that road one behind another when two powder wagons blew up in the middle.', page: 'Battle_of_Rivoli', own: false },
  { id: 'pyramids', name: 'The Pyramids', labels: ['The desert'], where: 'At Giza, nine miles southwest of the battlefield', on: P,
    about: 'They were some 4,300 years old, and had nothing to do with it. General Bonaparte named the battle for them because nobody in Paris had heard of Embabeh. The story that his gunners shot the nose off the Sphinx is not true: a Danish traveler drew it without one sixty years before.', page: 'Giza_pyramid_complex', own: true },
  { id: 'embabeh', name: 'Embabeh', where: 'On the west bank of the Nile, across from Cairo', on: P,
    about: 'A village with a bank and a ditch around it, and some 40 guns that could not be turned. When the French broke in, the garrison found that the only way out was the Nile. It is a part of the city now, and one of the most crowded.', page: 'Imbaba', own: true },
  { id: 'cairo', name: 'Cairo', labels: ['Cairo', 'The Nile'], where: 'On the east bank', on: P,
    about: 'The largest city in Africa, with some 250,000 people. The French moved in on July 24, lit the streets, numbered the houses and opened an institute for the scholars. In October the city rose against them.', page: 'Cairo', own: true },
  { id: 'marengo', name: 'Marengo', labels: ['Marengo', 'Fontanone'], where: 'A farm and a few houses, two miles from Alessandria', on: M,
    about: 'It was the brook in front of it that mattered, which had steep banks and mud. In the 1840s a chemist from Alessandria built a villa there in memory of the battle. There is a museum in it now. First Consul Bonaparte called his gray horse Marengo, and its skeleton is in London.', page: 'Battle_of_Marengo', own: false },
  { id: 'marengo-plain', name: 'San Giuliano', labels: ['San Giuliano', 'Cascina Grossa'], where: 'On the road to Tortona', on: M,
    about: 'The French went back this far, four miles, in fairly good order. There is a rise in the ground here, hardly to be seen, with vines. It was enough to hide General Desaix\'s men behind until the Austrian column was close.', page: 'Battle_of_Marengo', own: false },
  { id: 'castel-ceriolo', name: 'Castel Ceriolo', where: 'North of Marengo, by a ford', on: M,
    about: 'General Ott had been told that there was a French army here, and there was not. So he turned right and became the only one that day who arrived behind anybody.', page: 'Battle_of_Marengo', own: false },
  { id: 'friedland', name: 'Friedland', labels: ['Friedland', 'The Alle'], where: 'On the river Alle, now the Lava, south-east of Königsberg', on: F,
    about: 'A small Prussian town with a church, in a bend of the river. It has been called Pravdinsk since 1946, and is in Russia, so that the Russians have it after all. The church is the one that stood there during the battle.', page: 'Pravdinsk', own: true },
  { id: 'sortlack-wood', name: 'Sortlack Wood', labels: ['Sortlack Wood', 'Sortlack'], where: 'South-west of the town', on: F,
    about: 'Skirmishers fought here from three in the morning, tree by tree. In the afternoon Marshal Ney hid a whole corps behind it. The signal for him to come out was a salvo of guns at Posthenen.', page: 'Battle_of_Friedland', own: false },
  { id: 'posthenen', name: 'Posthenen', labels: ['Posthenen', 'Mill stream'], where: 'On the road from the west', on: F,
    about: 'Marshal Lannes held it all morning, and the Emperor Napoleon had a look at the Russians from here through his glass. The stream that starts near it cut their army in two. They had put four little bridges over it, and that was not enough.', page: 'Battle_of_Friedland', own: false },
  { id: 'borodino', name: 'Borodino', labels: ['Borodino', 'Kolocha'], where: 'On the new road to Moscow, seventy miles west of it', on: B,
    about: 'A village with a white church, which was hit and is still there. The French took it in the first half hour and it did not matter much after that. They call the battle after the Moskva, a river on the far right of the Russians, where nobody attacked. There was another great battle on the same field in October 1941.', page: 'Borodino_(village),_Mozhaysky_District,_Moscow_Oblast', own: true },
  { id: 'great-redoubt', name: 'Great Redoubt', where: 'On a hill south of Borodino', on: B,
    about: 'The Russians call it the Raevsky battery. It had some eighteen guns in it. It was open at the back, which is how the cavalry got in. Prince Bagration was buried there in 1839, beside a tall monument.', page: 'Battle_of_Borodino', own: false },
  { id: 'fleches', name: 'The flèches', labels: ['The flèches', 'Semyonovskaya'], where: 'A mile south of the redoubt', on: B,
    about: 'Three earthworks shaped like arrowheads, dug in a hurry in loose soil. They were taken and lost so often that the sources do not agree how many times. A convent stands there now.', page: 'Bagration_flèches', own: true },
  { id: 'hougoumont', name: 'Hougoumont', where: 'In front of the right of the ridge', on: W,
    about: 'A small country house with a farm, a chapel, a garden wall and an orchard. It was attacked all day, and was meant only to keep the English busy. It kept a French corps busy instead. The house, the haystacks and several of the barns burned. The chapel is still there. The gate is a new one, made after what was left of the old.', page: 'Hougoumont', own: true },
  { id: 'la-haye-sainte', name: 'La Haye Sainte', where: 'On the Brussels road, just below the ridge', on: W,
    about: 'A farm with a white wall and a barn, whose door had been burned for firewood the night before. Major Baring\'s riflemen had to hold the hole. It is still a farm, and still belongs to somebody.', page: 'La_Haye_Sainte', own: true },
  { id: 'plancenoit', name: 'Plancenoit', labels: ['Plancenoit', 'Paris Wood'], where: 'Behind the French right', on: W,
    about: 'A village around a church on a small hill. The Prussians and the Young Guard took it from each other again and again, house by house and grave by grave. Whoever has it can see the road by which the French would have to leave.', page: 'Plancenoit', own: true },
  { id: 'pratzen-heights', name: 'Pratzen Heights', labels: ['Pratzen Heights', 'Pratzeberg', 'Stare Vinohrady', 'Pratzen'], where: 'In Moravia, now in the Czech Republic, south-east of Brno', on: A,
    about: 'A long bare ridge of plowed clay, with a summit at each end and the village of Pratzen in the dip between them. The Emperor Napoleon held it two days before the battle, and left it. A chapel on the southern summit, the Mound of Peace, has stood there since 1912 for the dead of all three armies.', page: 'Prace_(Brno-Country_District)', own: false },
  { id: 'goldbach', name: 'Goldbach', where: 'It runs south in front of the French line to the ponds', on: A,
    about: 'A brook that a man could jump, with a marsh beside it that he could not. So the villages with the bridges were what the two armies fought for. Its Czech name is Říčka, which means "little river".', page: 'Battle_of_Austerlitz', own: false },
  { id: 'telnitz', name: 'Telnitz', where: 'Now Telnice, on the Goldbach', on: A,
    about: 'The first shots of the battle were fired here. One French regiment held it against the Austrian advance guard for more than an hour. It was taken, retaken and taken again.', page: 'Telnice_(Brno-Country_District)', own: true },
  { id: 'sokolnitz', name: 'Sokolnitz', where: 'Now Sokolnice, on the Goldbach', on: A,
    about: 'A village with a castle, barns, and a park for pheasants with a stone wall round it. Two Russian columns came at it from two sides, got in each other\'s way, and stayed there most of the day.', page: 'Sokolnice', own: true },
  { id: 'satschan-pond', name: 'Satschan pond', where: 'South of Telnitz; it was drained long ago', on: A,
    about: 'A large, shallow fishpond, frozen on the day of the battle, with a narrow dike beside it. The ice broke under guns and men who were getting away. The bulletin says that 20,000 drowned. When it was emptied, some 30 guns, 150 horses and two or three men were found.', page: 'Battle_of_Austerlitz', own: false },
  { id: 'santon', name: 'Santon', where: 'Beside the high road, at the north end of the field', on: A,
    about: 'A steep round hill on the French left. It had a small chapel on it, which reminded men who had been with Napoleon in Egypt of the tomb of a holy man, a santon. They dug it in and put 18 guns there. The chapel was in the way, and was rebuilt later.', page: 'Tvarožná_(Brno-Country_District)', own: false },
  { id: 'zuran', name: 'Zuran', where: 'A mound south of the high road', on: A,
    about: 'The Emperor Napoleon\'s post in the first half of the battle. The mound is a grave from the time of the migrations, a thousand years older than he was, and is still French ground in one sense: a stone there has the map of the battle on it.', page: 'Žuráň', own: true },
  { id: 'schlapanitz', name: 'Schlapanitz', where: 'Now Šlapanice, behind the French center', on: A,
    about: 'The Allied plan was to wheel north from the Goldbach and roll up the French line toward this village. None of them saw it that day except as prisoners.', page: 'Šlapanice', own: true },
  { id: 'vienna-road', name: 'Vienna road', where: 'By way of Raigern, south-west of the field', on: A,
    about: 'The French way home. The Allied plan was to cut it. Marshal Davout\'s men came up it from Vienna, and slept a few hours in the abbey of Raigern before the battle.', page: 'Rajhrad', own: false },
  { id: 'austerlitz', name: 'Austerlitz', where: 'Now Slavkov u Brna, behind the Allied army', on: A,
    about: 'The town was three miles from the fighting. The two emperors slept in its castle before the battle, and the Emperor Napoleon after it. He named the battle for the place where he wrote the bulletin.', page: 'Slavkov_u_Brna', own: true },
  { id: 'olmutz-road', name: 'Olmütz road', where: 'The high road from Brünn, now Brno, to Olmütz, now Olomouc', on: A,
    about: 'The Allies had come down it, and expected to leave by it only if they lost. Prince Bagration did, in good order. The post house beside it, where he had his quarters, is still an inn.', page: 'Battle_of_Austerlitz', own: false },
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
const FACE: Record<string, string> = { [R]: 'rivoli', [P]: 'pyramids', [M]: 'marengo', [F]: 'friedland', [B]: 'great-redoubt', [W]: 'la-haye-sainte', [A]: 'pratzen-heights' };
export const faceOf = (battle: string): Place | undefined => everyPlace().find((p) => p.id === FACE[battle]);
