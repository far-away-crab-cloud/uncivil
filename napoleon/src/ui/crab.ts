// The giant enemy crab of Napoleon's wars: an emperor, by its own hand, with one claw in its waistcoat. It never speaks Latin, wears no toga and has no
// heels, which belong to the crabs of the other eras. HUMOR.md has how a crab talks. Every line is made up.

import type { CrabFacts } from '@core/ui/crabFacts';
import { pick } from '@core/ui/pick';
import { ANY_CRAB_LINES, COMMANDER_BACK_TO_WAR, COMMANDER_CRAB_GONE, COMMANDER_RUDE_CRAB } from '../../../macedon/src/ui/crabBronze';

/** Words for the bulletin when the crabs win, about `who`: the commanders of the beaten armies. */
function crabHeadline(who: string[]): string {
  const [a, b] = who;
  const one = [
    `${a} GETS CRABS`,
    `CRABS IN ${a}'S BREECHES`,
    `${a} CAUGHT CRABS ON CAMPAIGN`,
    `${a} HAD CANNON; CRAB HAD CLAWS`,
    `${a} CROWNED BY A CRAB, FROM ABOVE`,
    `${a} RETREATS SCRATCHING`,
    `${a} SAYS IT WAS LIKE THAT WHEN HE GOT HERE`,
    `EMPEROR CRAB DINES ON ${a}'S LEFT WING, THEN RIGHT`,
    `SURGEONS EXAMINE ${a}: "IT IS CRABS"`,
  ];
  const two = [
    `${a} AND ${b} BOTH GET CRABS`,
    `CRABS GOING AROUND: ${a}, ${b} CAUGHT THEM`,
    `${a} BLAMES ${b} FOR CRABS`,
    `${a}, ${b} SIGN PEACE ON THE INSIDE OF A CRAB`,
  ];
  return pick(b ? two : one).toUpperCase();
}

/** The story under the headline: how it went, then the jokes. */
function crabStory(turn: number, armies: string, tutorial: boolean): string {
  const how = tutorial
    ? `The drill ground is no more. A giant crab in a cocked hat rose out of the middle of it and, by turn ${turn}, there was nobody left to drill.`
    : `By turn ${turn} nobody of ${armies} was left on the field. Those who came to look for them found claw marks, a smell of the sea, and a very large cocked hat.`;
  return [
    how,
    pick([
      'The surgeons report that the usual treatments, brandy and a razor, had no effect whatever on a crab as large as an opera house.',
      'Survivors say that it pinched them by the ear and told them that it was pleased with them. It was then more pleased with some than with others.',
      'Officers on both sides insist that they picked them up in Vienna.',
    ]),
    pick([
      'The crab has since made its brothers kings of three countries. It has nine hundred brothers.',
      'Its own bulletin puts its losses at one button.',
      'Painters have been sent for. They have been asked to make it taller.',
    ]),
  ].join('\n\n');
}

/** For the "what really happened" page: the commanders, in all earnestness, and the bulletin's polite doubt. */
function crabWitnesses(who: string[]): string {
  const said = [
    (n: string) => `${n}, who seemed otherwise in good health, insisted that the creature was "as large as an opera house, and louder." He then asked that his name be left out, which we have declined to do.`,
    (n: string) => `"It had a claw in its waistcoat," said ${n}. "It never took it out. It beat us with the OTHER ONE." He has been told to lie down.`,
    (n: string) => `${n} states that the beast took a crown out of a bishop's hands and put it on its own head. No bishop has reported a crown missing.`,
    (n: string) => `${n} produced, as proof, a gold button the size of a drum. This paper notes that it may be a drum.`,
    (n: string) => `${n} reports a beam of light from the creature's eyes, a feeling of great heat, and a hole where his baggage had been. The hole, we confirm, is there.`,
    (n: string) => `${n} says that he asked the creature, politely, whether it was perhaps a lobster. He would not say what happened next. His hat arrived separately.`,
    (n: string) => `"It dictated four letters while it was eating my horse," said ${n}, and wept. "They were GOOD letters."`,
  ];
  const left = [...said];
  return who.map((n) => (left.splice(Math.floor(Math.random() * left.length), 1)[0] ?? said[0])(n)).join('\n\n');
}

/** The headline of the "what really happened" page. */
function crabClaimHeadline(place: string): string {
  return pick([`STRANGE TALES FROM ${place}`, `OFFICERS SWEAR TO CRAB IN COCKED HAT AT ${place}`, `CRAB FEVER AT ${place}`, `"IT WAS A CRAB," INSIST GENERALS`]).toUpperCase();
}

/** The start of the "what really happened" page: the claims, set down with every courtesy and no belief. */
function crabClaimStory(place: string): string {
  return [
    `Officers of both armies have come forward with the extraordinary claim that the fighting at ${place} was interrupted by a giant crab in a cocked hat, which rose out of the earth, declared itself Emperor, made war on everybody without distinction, and went home. Their accounts agree in every detail, and that is what worries their friends.`,
    pick([
      'The Academy of Sciences, asked by letter, replied that there is no such animal, that if there were it would not have a hat, and that it would like to see the hat.',
      'It is the view of the surgeons that such visions come of cold nights, green brandy and the strain of command, and pass off in a week with soup and no excitement.',
      'This bulletin has been known to improve a number now and then. It draws the line at a crab.',
    ]),
  ].join('\n\n');
}

export const EMPEROR_CRAB: CrabFacts = {
  eras: ['napoleon'],
  CRAB_ART: {
    poses: new URL('../assets/crab/poses.png', import.meta.url).href,
    portrait: new URL('../assets/crab/portrait.png', import.meta.url).href,
    laser: new URL('../assets/crab/laser.png', import.meta.url).href,
  },
  CRAB_NAME: 'Giant Enemy Crab Emperor',
  CRAB_SHELL: null,
  CRAB_METAL: false,
  CRAB_CHARGING: [
    'IMMA CHARGIN MON LAZER!',
    'Hold still, mon ami. IMMA CHARGIN MON LAZER.',
    'My star is rising! Both of them! They are my EYES!',
    'Behold the sun of Austerlitz! It is two suns. They are POINTED at you.',
    'I am taking the claw out of my waistcoat. No. I do not need to. EYES!',
    'Artillery! Never mind. I AM the artillery.',
  ],
  CRAB_FIRING: ['LE SHOOP DA WHOOP!', 'IMMA FIRIN MON LAZER!', 'BLAAAAAAAARGH, BUT ELEGANT!', 'VOILÀ!'],
  CRAB_UNITS: [
    'The Old Guard Crabs',
    'First Regiment of Pincers',
    'Hussars of the Tide Pool',
    'The Emperor\'s Own Claws',
    'Cuirassiers (Natural)',
    'The Unboiled Grenadiers',
    'Sideways Voltigeurs',
    'Chasseurs of the Sea Floor',
  ],
  CRAB_CORPS: ['La Grande Armée of Legs', 'The Imperial Shell', 'Corps of Observation (Eyes on Stalks)', 'Army of the Bottom of the Channel'],
  CRAB_COMMANDERS: [
    ['Napoleon Bony-parts', 'Emperor'],
    ['Marshal Neigh-boring Rock', 'Marshal'],
    ['Joséphine de Bernacle', 'Empress'],
    ['Crabert Murat', 'King of Naples'],
    ['Marshal Pinchbeck', 'Marshal'],
    ['Count Scuttlebourg', 'Aide'],
    ['General Bouillabaisse', 'Chef'],
  ],
  CRAB_JOKES: [
    ['Crowned himself', 'nobody else could reach'],
    ['One claw in the waistcoat', 'the other is for you'],
    ['Needs four hours of sleep', 'has not had them'],
    ['His brothers are all kings', 'of buckets'],
    ['Marches on its stomach', 'it is the only way it can'],
    ['Taller than you heard', 'the lobsters spread that'],
    ['Never been boiled', 'immune to garlic and oil'],
  ],
  COMMANDER_CRAB_GONE,
  COMMANDER_BACK_TO_WAR,
  COMMANDER_RUDE_CRAB,
  COMMANDER_CRAB_LINES: [
    ...ANY_CRAB_LINES,
    'It has a HAT. It is wearing it sideways. Of course it is.',
    'What has it got in its waistcoat? No. Do not ask it. DO NOT ASK IT.',
    'Another one who calls himself Emperor. That makes four on this field.',
    'Form square! No, the square is what it LIKES. It has corners to hold on to.',
    'It is only pretending to give up the high ground. I have seen that one before.',
    'I was told that there would be Prussians.',
    'Tell it that peace can be discussed. Tell it from over THERE.',
  ],
  crabHeadline,
  CRAB_DECKS: [
    'Surgeons Recommend a Fine-Toothed Comb and Brandy',
    'Own Losses: One Button',
    'Peace Signed on a Raft, in Which There Is Now a Hole',
    'Guard Not Needed; Guard Eaten Anyway',
    'Cooks of Both Armies Had Asked for a Smaller One',
  ],
  crabStory,
  crabWitnesses,
  crabClaimHeadline,
  CRAB_CLAIM_DECKS: [
    'Officers Tell of a Crab in a Cocked Hat; Surgeons Prescribe Soup',
    'The Latest in a Sad Outbreak of Such Tales',
    'Witnesses Earnest, Agreed and Plainly Exhausted',
    'Academy Asks to See the Hat',
  ],
  crabClaimStory,
  CRAB_RISING: [
    'Soldiers! From the bottom of this field, forty million years of crab look UP at you!',
    'I have crowned myself. The Pope was there. The Pope was DELICIOUS.',
    'You fight for glory? I fight for BUTTER.',
    'So you have two emperors and you have one. Now there are three and I am ALL of them.',
    'Who is making all this noise on my CEILING? I was dictating!',
    'A giant enemy crab appears, in a very good hat!',
    'I let you have the high ground. I like my dinner on a PLATE.',
    'I have come back from exile! What do you mean, which one? The SEA.',
  ],
  CRAB_LINES: [
    // the emperor
    'I am not short. I am WIDE.',
    'An army marches on its stomach. So do I. It is how I am BUILT.',
    'Never interrupt your enemy when he is making a mistake. Eat him afterward.',
    'Impossible is not a word in my dictionary. I ate that page. It was near "infantry."',
    'I sleep four hours a night. I spend them STANDING ON SOMEBODY.',
    'You see this claw? In the waistcoat? You do NOT want to know what it is holding. It is a sandwich.',
    'I have made a new code of laws. Article one: snip. Article two: see article one.',
    'I named my brother King of Spain. I have not told Spain. I have not told my BROTHER.',
    'Every soldier carries a marshal\'s baton in his pack. I have picked the packs out. The batons are good for the TEETH.',
    'The bulletin says that I am winning. I WROTE the bulletin. I was very moved.',
    'Not tonight, Joséphine. I have a WAR in my mouth.',
    'I will sell you Louisiana. It is mostly crabs. We never LEFT.',
    // the war at hand
    'You marched seventy miles in two days? FOR ME? You must be tender.',
    'Fog! I ordered fog! Who let the SUN in?',
    'Take the heights! Leave the heights! Take them AGAIN! I am only watching the calves.',
    'Fine tall hats, your Guard. Very fine. Something to hold them BY.',
    'A breastplate! On a MAN! That is adorable. Did your mother grow it for you?',
    'You formed a square. I am not a horse. I love a square. It is a BOX LUNCH.',
    'The cannonball bounced off me. Everybody saw it. Somebody PAINT it.',
    'Twenty thousand drowned? I live there. I counted TWO, and a hat.',
    'Your Cossacks ride around behind me. I have eyes on STICKS, monsieur.',
    'The Austrian flag has an eagle with two heads. Good. One for lunch.',
    // memes, slights and lobsters
    'Do you hear the people sing? I do. They are singing "AAAARGH."',
    'I came, I saw, I ordered the soup. It was a RELATIVE. We do not speak of it.',
    'It is over, sire. I have the high ground, the low ground and your LEG.',
    'Waterloo? Never heard of it. Sounds DAMP. I shall go at once.',
    'I shall invade Russia in winter. I have a shell. What could go wrong? Do not write that down.',
    'One of you said "Thermidor." I HEARD THAT. We do not make that joke. That joke is about LOBSTERS, and it served them right.',
    'A lobster was made a baron. A LOBSTER. For what? For being RED?',
    'You called me "Your Excellency." It is "Your MAJESTY." That will be six more grenadiers.',
    'David has painted me crossing the Alps on a horse. I was UNDER the horse. He left that out.',
    'Peace? Certainly. Lie down. More peace. PERFECT.',
  ],
  CRAB_WARNINGS: [
    'You pressed the button. The Emperor has been informed.',
    'Go on, pick a battlefield. I will be under it, in full dress.',
    'A giant enemy crab has noticed you. He is looking for his hat.',
    'I have left my island. I left it by EATING it.',
    'Soldiers, I am displeased with you. That comes before lunch.',
    'Pick a battle. Any battle. I will let you have the high ground.',
  ],
  CRAB_BALLAD: [
    'Of glory I sing, and of butter, and me.\nI was born on an island. I was mostly the sea.',
    'I went up to Paris with sand in my claws.\nI asked them for bread, and they gave me applause.\nI asked them for power, they gave me a chair.\nI sat down. It broke. So I sat on the mayor.',
    'They sent for a bishop, a crown and a choir.\nI said, "Hold it lower." I said, "Hold it higher."\nI took it myself, with a snip and a snap,\nand the crown is still on, and the bishop took a nap.',
    'I went down to Egypt and ate by the Nile.\nThe Sphinx had a nose then. It had, for a while.\nI went over the Alps in the wind and the snow.\nThere are now fewer Alps. You can check. You can go.',
    'I drew up a map with my name on each part:\non the towns, on the bridges, on the ox, on the cart.\nMy marshals saluted. My cook gave a cough.\nHe is Duke of the Soup now. I bit his hat off.',
    'So drink to the Emperor, brandy or wine,\nand to all of your countries, which shortly are mine,\nand if somebody asks you how tall I was, say:\nHE WAS FIVE HUNDRED FEET. IT WAS ALL THE OTHER WAY.',
  ],
  CRAB_TRIUMPH: [
    'Soldiers, I am pleased with you! You were DELICIOUS.',
    'It will be enough to say, "I was at the battle," and people will answer, "How did you get OUT?"',
    'Build me an arch. No, wider. WIDER. I go through it sideways.',
    'Write to Paris: enemy destroyed. Own losses: one button. FIND THE BUTTON.',
    'There were three emperors this morning. Now there is a VACANCY. I have filled it.',
    'The Guard was not needed. I ate it anyway. It would have been RUDE not to.',
  ],
  CRAB_DYING: [
    'France... the army... the head of the... soup...',
    'It was... the mud... tell them it was... the MUD...',
    'I abdicate... in favor of... my other claw...',
    'Send me to... a small island... with a BUFFET...',
    'I shall be back... in... a hundred days...',
    'Take the claw... out of my waistcoat... there is still... half a sandwich...',
    'Impossible... is... a word... after all...',
  ],
  CRAB_BIOS: [
    [
      'Hatched on an island, sent to a military school, and top of its class in everything that did not need fingers.',
      'It was made Emperor in 1804, by itself. The vote was free, and those who voted against are still being looked for.',
      'It sleeps four hours a night, dictates to six secretaries at once, and has eaten five of them.',
      'It keeps one claw in its waistcoat. Historians have proposed an old wound, a watch and a sandwich.',
    ],
    [
      'A crab of modest beginnings and immodest everything else.',
      'It has given kingdoms to its brothers, duchies to its marshals, and indigestion to itself.',
      'It is not short. It was measured in French feet, lengthwise, by an Englishman, who was not paid.',
      'It has forbidden the word "lobster" by decree, along with the dish.',
    ],
    [
      'Emperor, lawgiver, crustacean. It rises whenever somebody presses Get crabby, which it regards as being recalled by the nation.',
      'It once gave up a hill to lure an army down from it. It then remembered that it could have eaten the hill.',
      'It has been exiled twice, both times to an island, which is where it lives. It said that this would teach it.',
      'It would like it known that the hat goes sideways on purpose.',
    ],
  ],
  CRAB_HEARTS: [
    'Relationship status: married a barnacle for love, and an Austrian for an heir. The barnacle is still attached.',
    'Relationship status: it wrote "Home in three days, do not wash." She moved.',
    'Relationship status: seeing a lobster from Boulogne. They meet halfway, in the Channel, and argue.',
    'Relationship status: single. It describes itself as "powerful, driven, and TALL." Those who answered have described it as "wide."',
    'Relationship status: very fishy.',
  ],
};
