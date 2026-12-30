// Everyone on the People screen: the commanders of the battles, with their years and a page to read more.
import { whoIsWho } from '@core/war/whoIsWho';
import { BATTLES, TUTORIAL } from './index';
import { STORIES } from './stories';

export type { Person, Tab } from '@core/war/whoIsWho';

/** Wikipedia page and years, by character id. Years of birth are uncertain for nearly all of them. */
const LIVES: Record<string, [page: string, years: string]> = {
  alexander: ['Alexander_the_Great', '356–323 BC'],
  parmenion: ['Parmenion', 'c. 400–330 BC'],
  philotas: ['Philotas', 'c. 365–330 BC'],
  cleitus: ['Cleitus_the_Black', 'c. 375–328 BC'],
  nicanor: ['Nicanor_(son_of_Parmenion)', 'died 330 BC'],
  craterus: ['Craterus', 'c. 370–321 BC'],
  coenus: ['Coenus_(general)', 'died 326 BC'],
  darius: ['Darius_III', 'c. 380–330 BC'],
  bessus: ['Bessus', 'died 329 BC'],
  mazaeus: ['Mazaeus', 'c. 385–328 BC'],
  patron: ['Patron_(general)', 'fourth century BC'],
  memnon: ['Memnon_of_Rhodes', 'c. 380–333 BC'],
  arsites: ['Arsites', 'died 334 BC'],
  spithridates: ['Spithridates', 'died 334 BC'],
  mithridates: ['Mithridates_(son-in-law_of_Darius_III)', 'died 334 BC'],
  arsames: ['Arsames_(satrap_of_Cilicia)', 'died 333 BC'],
  rheomithres: ['Rheomithres', 'died 333 BC'],
  calas: ['Calas_(general)', 'fourth century BC'],
  ariobarzanes: ['Ariobarzanes_of_Persis', 'died 330 BC'],
  philip: ['Philip_II_of_Macedon', '382–336 BC'],
  demosthenes: ['Demosthenes', '384–322 BC'],
  chares: ['Chares_of_Athens', 'fourth century BC'],
  theagenes: ['Battle_of_Chaeronea_(338_BC)', 'died 338 BC'],
  azemilcus: ['Azemilcus,_King_of_Tyre', 'king about 349 to 332 BC'],
  diades: ['Diades_of_Pella', 'fourth century BC'],
  scipio: ['Scipio_Africanus', '236 or 235–183 BC'],
  hannibal: ['Hannibal', '247–c. 183 BC'],
  laelius: ['Gaius_Laelius', 'c. 235–after 160 BC'],
  masinissa: ['Masinissa', 'c. 238–148 BC'],
  sempronius: ['Tiberius_Sempronius_Longus_(consul_218_BC)', 'c. 260–210 BC'],
  'publius-scipio': ['Publius_Cornelius_Scipio_(consul_218_BC)', 'died 211 BC'],
  marcellus: ['Marcus_Claudius_Marcellus', 'c. 270–208 BC'],
  archimedes: ['Archimedes', 'c. 287–212 BC'],
  epicydes: ['Epicydes', 'active 214–211 BC'],
  nero: ['Gaius_Claudius_Nero', 'c. 247 – c. 189 BC'],
  livius: ['Marcus_Livius_Salinator', '254–204 BC'],
  hasdrubal: ['Hasdrubal_Barca', 'c. 245–207 BC'],
  flaminius: ['Gaius_Flaminius', 'died 217 BC'],
  varro: ['Gaius_Terentius_Varro', 'consul in 216 BC'],
  paullus: ['Lucius_Aemilius_Paullus_(consul_219_BC)', 'died 216 BC'],
  servilius: ['Gnaeus_Servilius_Geminus', 'died 216 BC'],
  maharbal: ['Maharbal', 'third century BC'],
  marcius: ['Battle_of_the_Upper_Baetis', 'third century BC'],
  silanus: ['Marcus_Junius_Silanus_(praetor_212_BC)', 'third century BC'],
  'hasdrubal-gesco': ['Hasdrubal_Gisco', 'died 202 BC'],
  mago: ['Mago_Barca', '243–203 BC'],
  polybius: ['Polybius', 'c. 200–c. 118 BC'],
  livy: ['Livy', '59 BC–AD 17'],
  tychaeus: ['Battle_of_Zama', 'third century BC'],
  porus: ['Porus', 'died between 321 and 315 BC'],
  taxiles: ['Taxiles', 'fourth century BC'],
  seleucus: ['Seleucus_I_Nicator', 'c. 358–281 BC'],
  hephaestion: ['Hephaestion', 'c. 356–324 BC'],
  perdiccas: ['Perdiccas', 'died 321 or 320 BC'],
  meleager: ['Meleager_(general)', 'died 323 BC'],
  ptolemy: ['Ptolemy_I_Soter', 'c. 367–282 BC'],
  nabarzanes: ['Nabarzanes', 'died c. 330 BC'],
  oxathres: ['Oxyathres_of_Persia', 'fourth century BC'],
  thymondas: ['Thymondas', 'fourth century BC'],
  amyntas: ['Amyntas_(son_of_Antiochus)', 'died c. 332 BC'],
};

/** A name as it is sorted and matched: these people have one. */
export const surname = (name: string): string => name.replace(/,.*$/, '').replace(/ the Black$/, '').trim();

export const { everyone, personNamed, personOf, namedIn } = whoIsWho({
  battles: () => [TUTORIAL, ...BATTLES],
  lives: LIVES,
  stories: STORIES,
  surname,
  titles: 'King|Great King|General|Satrap',
  after: '(?: the Black)?',
});
