// The giant enemy crab of Rome's wars: a senator in a toga, with bad manners and worse Latin. It never mentions bronze or its heels, which
// belong to the crab of Alexander's wars (crab.ts). HUMOR.md has how a crab talks. The Latin is wrong on purpose, and every line is made up.

import type { CrabFacts } from '@core/ui/crabFacts';
import { pick } from '@core/ui/pick';
import { ANY_CRAB_LINES, COMMANDER_BACK_TO_WAR, COMMANDER_CRAB_GONE, COMMANDER_RUDE_CRAB } from './crabBronze';

export const CRAB_ART = {
  poses: new URL('../assets/crab-rome/poses.png', import.meta.url).href,
  portrait: new URL('../assets/crab-rome/portrait.png', import.meta.url).href,
  laser: new URL('../assets/crab-rome/laser.png', import.meta.url).href,
};
export const CRAB_NAME = 'Giant Enemy Crab Senator';

export const CRAB_SHELL: string | null = null;
export const CRAB_METAL = false;

export const CRAB_CHARGING = [
  'IMMA CHARGIN MEUM LAZERUM!',
  'Hold still, citizen. IMMA CHARGIN MEUM LAZERUM.',
  'Oculi mei! That is Latin for "duck."',
  'Lux! Fiat LUX! Fiat a LOT of lux!',
  'The motion before the Senate is: LASERS. All in favor? Me.',
  'Mind the toga. IMMA CHARGIN MEUM LAZERUM!',
];
export const CRAB_FIRING = ['SHOOPUS DA WHOOPUS!', 'IMMA FIRIN MEUM LAZERUM!', 'BLAAAAAAAARGHUS!', 'THE AYES HAVE IT! THE EYES, TOO!'];

export const CRAB_UNITS = [
  'Legio X Lateralis',
  'The Senator\'s Own Claws',
  'First Cohort, Sideways',
  'The Unboiled',
  'Velites of the Rock Pool',
  'Praetorian Pincers',
  'The Low Tide Maniple',
  'Triarii of the Second Shell',
];
export const CRAB_CORPS = ['The Senate and People of the Seabed', 'Army of Ostia, at Low Tide', 'The Two Consuls and One Crab', 'Friends of the Fish Market', 'League of the Mudflats'];
export const CRAB_COMMANDERS: [string, string][] = [
  ['Crabbius Maximus', 'Dictator'],
  ['Clawdius Pulcher', 'Consul'],
  ['Scuttlio Asinus', 'Proconsul'],
  ['Marcus Pincius', 'Senator'],
  ['Crustus the Elder', 'Censor'],
  ['Snippio Africanus', 'Consul'],
  ['Lateralus', 'Tribune'],
];
export const CRAB_JOKES: [string, string][] = [
  ['Senator for life', 'whose life is not specified'],
  ['Voted for itself', 'ten times, once with each leg'],
  ['Wears the purple stripe', 'and will tell you about it'],
  ['Freshly laundered', 'does not kneel in mud'],
  ['Speaks fluent Latin', 'the Latin disagrees'],
  ['Sideways is a direction', 'cannot be outflanked'],
  ['Never been boiled', 'immune to garlic and oil'],
];

export const CRAB_RISING = [
  'Salvete, snackes! That is Latin. I am very educated.',
  'Order! ORDER! The Senate of me is now in session.',
  'Which of you dug a latrine through my ceiling? I was in the BATH.',
  'I have come up to say a few words. The words are "snip" and "snip."',
  'You sent for the reserves? I am the reserves. I am not YOUR reserves.',
  'Ave! Those who are about to be eaten salute me. Go on. SALUTE me.',
  'The sacred chickens would not eat this morning. I would. I ate the chickens.',
  'A giant enemy crab appears, in a toga! Mind the hem. It is new.',
  'You crossed the Alps. I crossed the Alps underneath. Sideways. Nobody wrote THAT down.',
  'Carthage must be destroyed? Everybody must be destroyed. I am very fair.',
];

export const CRAB_LINES = [
  // Latin, as it was never spoken
  'Veni. Vidi. Pinchy.',
  'Carpe dinner.',
  'Et tu, crouton?',
  'Cogito, ergo yum.',
  'In vino veritas. In armor, dinner.',
  'Quid pro quo. That means you give me your infantry, and I take it.',
  'Semper sideways.',
  'Caveat eater.',
  'Tempus fugit. You should, too.',
  'Alea iacta est. It says "crab." It ALWAYS says "crab." I made the dice.',
  'Habeas corpus. I have ALL the corpuses.',
  'Mea culpa! No. Wait. TUA culpa. I always mix those up.',
  'Persona non grata. Persona au gratin.',
  'E pluribus lunch.',
  'I studied Latin for six years. The teacher lasted one afternoon.',
  'Ego sum crabbus. Crabbus, crabba, crabbum. I conjugate as I please.',
  'My declension? I have never declined ANYTHING. Pass the centurion.',
  // the Senate
  'Furthermore, I am of the opinion that everybody must be eaten.',
  'I move that the army be eaten. Seconded. By my other claw. Carried.',
  'You may speak when the speaker has finished. The speaker has forty more points.',
  'I was elected. There was one vote. There was one voter. There is one voter LEFT.',
  'I promised bread and circuses. You are the bread.',
  'Friends, Romans, countrymen, lend me your ears. And the rest.',
  'My opponent is soft on lunch.',
  'I will not be interrupted by a man in a borrowed helmet.',
  'No, you may not see my tax returns. I pay in fish.',
  'Point of order: AAAAAARGH. The point is noted.',
  // the toga
  'Do you know how long it takes to put this on with claws? ALL MORNING.',
  'Not on the toga! That is wool! It has to be sent OUT!',
  'It took four senators and a sailmaker to drape this. I have only the sailmaker left. He is nervous.',
  'The stripe is purple. It is made of ten thousand sea snails. I knew some of them.',
  'You fight in a skirt and a hairbrush. I am the best-dressed thing on this field.',
  'Who threw that javelin? I have a HOLE. In my good one.',
  'The wreath is laurel. No, you may not cook with it.',
  // the war at hand
  'Legions fight in three lines. I eat in three courses. It works out.',
  'You make a shell out of shields and call it a tortoise. A TORTOISE. I was standing right here.',
  'You marched elephants over the mountains. For me? You should not have. Where is the sauce?',
  'Fabius had the right idea: never fight it. Fabius is still alive. Nobody invites him anywhere.',
  'Both of your consuls want to be in command today. Problem solved. I ate the one in front.',
  'You decimate one man in ten? Amateurs. I round up.',
  'Surrounded on all sides! Finally, a seat in the middle of the table.',
  'All roads lead to Rome. I come from below, so I do not pay the toll.',
  'Hold the line. Good. Now hold it a little closer to my mouth.',
  // memes, slights and lobsters
  'Are you not entertained? I am. I am having a LOVELY time.',
  'It is over, consul. I have the LOW ground.',
  'What have the Romans ever done for me? Baths. Fine. Baths. And the sandals. Sandals keep the feet fresh.',
  'I am Spartacrab. Too early? You will laugh in a hundred and thirty years.',
  'I have a fever, tribune. And the only cure is MORE CRAB. Write it down in Roman numbers.',
  'You counted my legs as X. Correct. It is the nicest thing anybody has said to me today.',
  'One of you said "lobster." In the SENATE. I heard it. Lock the doors.',
  'The lobster has a villa in Baiae. I have a hole in a field. I am not bitter. I am BRINY.',
  'You wished me good day and did not use my full title. That is six more names you owe me.',
  'My bust in the Forum has the wrong nose. I do not HAVE a nose. That is how wrong it is.',
];

export const CRAB_WARNINGS = [
  'Salve. You pressed the button. The Senate has voted. I come.',
  'Go on, pick a battlefield. I will be under it, getting dressed.',
  'Rome, Carthage, it is all one to me. It is all one COURSE.',
  'A giant enemy crab has noticed you. He is putting on a toga. It may take a while.',
  'The sacred chickens warned you. I have had a word with the chickens.',
  'Veni, vidi... no. You veni to me. Pick a battle. I will wait.',
  'I accept the nomination.',
];

/** Its epic, begun like the Romans' own and at once off the rails. */
export const CRAB_BALLAD = [
  'Arms and the man I... no.\nARMS AND THE CRAB.\nMore arms. Better arms.',
  'I was hatched by the Tiber one wet afternoon,\nin a drain, by a temple, a bit after noon.\nA she-wolf came past with a pair of small boys.\nShe took one look at me, and she chose the less noise.',
  'I went to the Senate. I sat in a chair.\nThey asked what I wanted. I said, "To be there."\nThey put it to vote, and the voting was tight,\ntill I ate the front bench. Then they saw I was right.',
  'I learned Latin from sailors, and grammar from cooks.\nI have eaten a poet. I have eaten his books.\nI say "veni" and "vidi" and "vici" and "vum,"\nand if that is not Latin, then tell me. Come. Come.',
  'I once raced a chariot nine times round the ring.\nI went sideways. I won it. I ate everything.\nThe crowd threw me roses, the crowd threw me bread,\nand the driver in second threw himself in the shed.',
  'They sent me a legion. I sent back the hats.\nThey sent me ten more, and a box full of cats.\nThey sent me an augur to ask what I meant.\nI showed him my insides. He read them. He went.',
  'So drink to the crab, boys, in water and wine,\nto the wreath and the claw and the purple, all mine,\nand if somebody asks you how large I was, say:\nHE WAS NOT SMALL AT ALL. HE WAS JUST FAR AWAY.',
];

export const CRAB_TRIUMPH = [
  'VENI. VIDI. PINCHY. I told you I spoke Latin.',
  'I shall have a triumph. I shall ride in the front, and I shall ride in the back. There is nobody else.',
  'All those against? ... The motion is carried.',
  'I made a desert of it, and I called it dessert.',
  'The Senate thanks the armies for coming. The Senate is full.',
  'Not one stain on the toga. NOT ONE. That is what they should carve on the arch.',
  'A lobster could not have done that. A lobster could not have done it in WHITE.',
  'Send word to Rome: we won. Send word to Carthage: we won. I am "we."',
];

export const CRAB_DYING = [
  'Et tu... everybody...?',
  'Not... the toga... it was... dry-clean... only...',
  'Veni... vidi... whoopsie...',
  'You fought... together... that is... unconstitutional...',
  'I yield... the floor...',
  'Tell the lobsters... I died... in WHITE...',
  'Bury me... in the Forum... facing... sideways...',
  'Mea... culpa... I got it right... that time...',
  'I move... that we... adjourn...',
];

export const CRAB_BIOS: string[][] = [
  [
    'Hatched, by its own account, on one of the seven hills. The other six have asked not to be mentioned.',
    'Entered the Senate as a young crab, through the wall. It has not missed a sitting since, and few of those beside it have attended two.',
    'It speaks for hours, in a Latin that has made grown men weep, among them its Latin teacher.',
    'Asked whether it stood for Rome or for Carthage, it replied that it did not stand for anything. It scuttled.',
  ],
  [
    'A crab of good family, with a mask of every ancestor in the hall. They are all of crabs, and all of them look offended.',
    'It has held every office of the republic, some of them in its claws until they stopped moving.',
    'It wears the toga with the purple stripe, and has it washed by a man in Ostia who has never been paid and has never brought it up.',
    'Its enemies call it a lobster. Its enemies are fewer every year.',
  ],
  [
    'Senator, orator, crustacean. It rises whenever someone presses Get crabby, which it regards as a vote.',
    'It once crossed the Alps in winter for a dinner, and arrived to find that Hannibal had come the same way and had the last of the bread.',
    'It proposed a law against garlic. The law was passed without a debate, or survivors.',
    'It would like it known that the laurel wreath was awarded, and not, as has been said, still attached to a consul.',
  ],
];

export const CRAB_HEARTS = [
  'Relationship status: married, for politics, to an aqueduct. They do not speak, but she is always running.',
  'Relationship status: divorced by a Vestal Virgin, who was not aware that they had met.',
  'Relationship status: seeing a lobster from Baiae. Her parents have a villa and an opinion.',
  'Relationship status: single. It describes itself as "senatorial, ambitious, and enormous." Those who answered have described it as "in a toga."',
  'Relationship status: very fishy.',
];

/** What commanders say of this one. */
export const COMMANDER_CRAB_LINES = [
  ...ANY_CRAB_LINES,
  'It has a TOGA on. Who made it a toga? Who MEASURED it?',
  'That is a senator\'s stripe. Salute it. We can fight it afterward.',
  'I have heard worse Latin in the Senate. Not much worse.',
  'It is making a speech. Quickly, men, while it is on the second point.',
  'Form the tortoise! No, not THAT word. Look how you have upset it.',
  'The sacred chickens refused their breakfast. Now I see why. I am with the chickens.',
  'Hannibal crossed the Alps for this? I would have stayed in Spain.',
  'If it is elected consul I am going to live in Greece.',
];

/** Words for the scroll when the crabs win, about `who`: the commanders of the beaten armies. */
export function crabHeadline(who: string[]): string {
  const [a, b] = who;
  const one = [
    `${a} GETS CRABS`,
    `CRABS! ${a} CANNOT SHAKE THEM`,
    `${a}'S WHOLE ARMY HAS CRABS`,
    `${a} INSISTS THEY ARE THE ENEMY'S CRABS`,
    `${a} FEELS THE PINCH`,
    `${a} OUTVOTED, THEN EATEN`,
    `${a} LEFT OFF HIS TOGA; CRAB DID NOT`,
    `${a} HAD LEGIONS; CRAB HAD LEGS`,
    `${a} CAUGHT WITH HIS FLANKS OPEN; CRABS GET IN`,
    `${a} SHOULD HAVE ASKED THE CHICKENS`,
    `VENI, VIDI, PINCHY: ${a} UNDONE`,
    `PHYSICIANS EXAMINE ${a}: "IT IS CRABS"`,
  ];
  const two = [
    `${a} AND ${b} BOTH GET CRABS`,
    `CRABS GOING AROUND: ${a}, ${b} CAUGHT THEM`,
    `${a} BLAMES ${b} FOR CRABS`,
    `${a}, ${b} AGREE ON ONE THING AT LAST: CRABS`,
    `SENATE OF ONE FINDS AGAINST ${a}, ${b}`,
  ];
  return pick(b ? two : one).toUpperCase();
}

export const CRAB_DECKS = [
  'Physicians Recommend a Fine-Toothed Comb and the Baths',
  'The Motion Carried by Ten Legs to None',
  'Toga Reported Spotless; Field Is Not',
  'Augurs Say the Chickens Did Mention It',
  'Senators Ask Who Gave It a Seat; Nobody Will Say',
];

/** The story under the headline: how it went, then the jokes. */
export function crabStory(turn: number, armies: string, tutorial: boolean): string {
  const how = tutorial
    ? `The training ground is no more. A giant crab in a toga rose out of the middle of it and, by turn ${turn}, there was nobody left to train.`
    : `By turn ${turn} nobody of ${armies} was left on the field. The help that was on its way found claw marks, a smell of the sea, and one laurel leaf.`;
  return [
    how,
    pick([
      'The physicians report that the usual treatments, vinegar and a haircut, had no effect whatever on a crab as large as a temple.',
      'Survivors say the speech was the worst of it. It had forty points, and the crab lost its place at thirty-one and began again.',
      'Officers on both sides insist that they picked them up at the baths.',
    ]),
    pick([
      'The Senate has met to condemn the creature, and found it in the front row.',
      'Grammarians have asked to see the Latin. They have been advised to lie down first.',
      'The crab has since claimed a triumph. Nobody has been found to tell it no.',
    ]),
  ].join('\n\n');
}

/** For the "what really happened" page: the commanders, in all earnestness, and the scroll's polite doubt. */
export function crabWitnesses(who: string[]): string {
  const said = [
    (n: string) => `${n}, who seemed otherwise in good health, insisted that the creature was "as large as a temple, and better dressed than the consul." He then asked that his name be left out, which we have declined to do.`,
    (n: string) => `"I know what I saw," said ${n}, gripping this writer's sleeve. "It had the purple stripe. It had it on the correct side." ${n} has been told to lie down.`,
    (n: string) => `${n} states that the beast addressed him at length in what it called Latin. He has been unable to decline a noun since.`,
    (n: string) => `${n} produced, as proof, a scrap of white wool as wide as a sail. This scroll notes that sails are also as wide as sails.`,
    (n: string) => `${n} reports a beam of light from the creature's eyes, a feeling of great heat, and a hole where his tent had been. The hole, we confirm, is there.`,
    (n: string) => `${n} wishes it known that he had not been drinking. His guards wish it known that he had mixed it with water.`,
    (n: string) => `${n} says that on meeting the creature he wished it "good day," and would not be drawn on what he meant by it. Those who were present call the remark "very nearly unforgivable."`,
    (n: string) => `"It asked for my vote," said ${n}, and wept. "I gave it. You would have given it."`,
  ];
  const left = [...said];
  return who.map((n) => (left.splice(Math.floor(Math.random() * left.length), 1)[0] ?? said[0])(n)).join('\n\n');
}

/** The headline of the "what really happened" page. */
export function crabClaimHeadline(place: string): string {
  return pick([`STRANGE TALES FROM ${place}`, `COMMANDERS SWEAR TO CRAB IN TOGA AT ${place}`, `CRAB FEVER AT ${place}`, `"IT WAS A CRAB," INSIST OFFICERS`]).toUpperCase();
}

export const CRAB_CLAIM_DECKS = [
  'Officers Tell of a Crab in a Toga; Physicians Prescribe Rest',
  'The Latest in a Sad Outbreak of Such Tales',
  'Witnesses Earnest, Agreed and Plainly Exhausted',
  'Censor Finds No Crab on the Roll of the Senate',
];

/** The start of the "what really happened" page: the claims, set down with every courtesy and no belief. */
export function crabClaimStory(place: string): string {
  return [
    `Officers of both armies have come forward with the extraordinary claim that the fighting at ${place} was interrupted by a giant crab in a toga, which rose out of the earth, made war on everybody without distinction, made a speech, and then went home. Their accounts agree in every detail, and that is what worries their friends.`,
    pick([
      'The keepers of the sacred chickens, asked by letter, replied that the birds had been off their food all week and that nobody ever listens to them.',
      'It is the view of the physicians that such visions come of heat, want of sleep, bad oysters and the strain of command, and pass off in a week with plain barley and no excitement.',
      'Livestock have been seen to talk in several towns this year, and it has rained stones on the Alban Mount. Next to these, the priests rate a crab as "ordinary."',
    ]),
  ].join('\n\n');
}

/** This crab, whole. */
export const ROMAN_CRAB: CrabFacts = {
  eras: ['hannibal'],
  CRAB_ART,
  CRAB_NAME,
  CRAB_SHELL,
  CRAB_METAL,
  CRAB_CHARGING,
  CRAB_FIRING,
  CRAB_UNITS,
  CRAB_CORPS,
  CRAB_COMMANDERS,
  CRAB_JOKES,
  COMMANDER_CRAB_GONE,
  COMMANDER_BACK_TO_WAR,
  COMMANDER_RUDE_CRAB,
  COMMANDER_CRAB_LINES,
  crabHeadline,
  CRAB_DECKS,
  crabStory,
  crabWitnesses,
  crabClaimHeadline,
  CRAB_CLAIM_DECKS,
  crabClaimStory,
  CRAB_RISING,
  CRAB_LINES,
  CRAB_WARNINGS,
  CRAB_BALLAD,
  CRAB_TRIUMPH,
  CRAB_DYING,
  CRAB_BIOS,
  CRAB_HEARTS,
};
