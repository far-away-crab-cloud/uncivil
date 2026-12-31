// The giant enemy crab of the Crusades: a king and a knight, by its own account, with a ransom list. It jokes about kings, chivalry, singing and money,
// and never about anybody's faith (HUMOR.md, which also has how a crab talks). Every line is made up.

import type { CrabFacts } from '@core/ui/crabFacts';
import { pick } from '@core/ui/pick';
import { ANY_CRAB_LINES, COMMANDER_BACK_TO_WAR, COMMANDER_CRAB_GONE, COMMANDER_RUDE_CRAB } from '../../../macedon/src/ui/crabBronze';

/** Words for the chronicle when the crabs win, about `who`: the commanders of the beaten armies. */
function crabHeadline(who: string[]): string {
  const [a, b] = who;
  const one = [
    `${a} GETS CRABS`,
    `CRABS UNDER ${a}'S CHAIN MAIL`,
    `${a} CANNOT SCRATCH, IS IN ARMOR`,
    `${a} HELD FOR RANSOM BY CRAB`,
    `${a} CAUGHT CRABS AT THE SEASIDE`,
    `KNIGHTED BY CLAW: ${a} NOW SHORTER`,
    `${a} SAYS THE SQUIRE HAD THEM FIRST`,
    `PHYSICIAN SEES ${a}, SEES CRABS, LEAVES`,
  ];
  const two = [
    `${a} AND ${b} BOTH GET CRABS`,
    `${a}, ${b} AGREE AT LAST: IT ITCHES`,
    `${a} GAVE ${b} FRUIT, SNOW AND CRABS`,
    `TRUCE CALLED: ${a}, ${b} NEED BOTH HANDS`,
  ];
  return pick(b ? two : one).toUpperCase();
}

/** The story under the headline: how it went, then the jokes. */
function crabStory(turn: number, armies: string, tutorial: boolean): string {
  const how = tutorial
    ? `The practice yard is gone. A giant crab in a helmet came up through the middle of it and, by turn ${turn}, there was nobody left to practice on.`
    : `By turn ${turn} nobody of ${armies} was left standing. Those who came to bury them found claw marks, a smell of the sea, and a bill.`;
  return [
    how,
    pick([
      'It has asked a hundred thousand gold pieces for each king, fifty for each knight, and has thrown the poets back.',
      'The physicians of both armies have compared notes for the first time in this war. They agree on vinegar, and on running.',
      'Several knights report that they caught them in Cyprus.',
    ]),
    pick([
      'The crab has challenged everybody who is left to single combat, in alphabetical order.',
      'It has written a song about the day. It has forty verses, and all of them rhyme with "pinch."',
      'It took the shore from Acre to Jaffa in an afternoon. It points out that it already lived there.',
    ]),
  ].join('\n\n');
}

/** For the "what really happened" page: the commanders, in all earnestness, and the chronicler's polite doubt. */
function crabWitnesses(who: string[]): string {
  const said = [
    (n: string) => `${n}, who seemed otherwise in good health, swore that the creature was "as large as a siege tower, and better armored." We have written down "large."`,
    (n: string) => `"It challenged me to single combat," said ${n}. "I accepted. I would like that struck out." It has been left in.`,
    (n: string) => `${n} states that the beast wore a crown on top of its helmet and a helmet on top of its shell, and was still hungry.`,
    (n: string) => `${n} brought us, as proof, a dent. It is a very good dent. It is not proof.`,
    (n: string) => `${n} tells of a beam of light from the creature's eyes, a feeling of great heat, and a hole where his tent had been. We have seen the hole. We were shown it twice.`,
    (n: string) => `${n} asked it whether it was perhaps a lobster. The physicians hope to have him talking again by winter.`,
    (n: string) => `"It let me go for a ransom," said ${n}, "and then it said that the ransom was ME."`,
  ];
  const left = [...said];
  return who.map((n) => (left.splice(Math.floor(Math.random() * left.length), 1)[0] ?? said[0])(n)).join('\n\n');
}

/** The headline of the "what really happened" page. */
function crabClaimHeadline(place: string): string {
  return pick([`STRANGE TALES FROM ${place}`, `KNIGHTS SWEAR TO CRAB IN HELMET AT ${place}`, `SUNSTROKE AT ${place}`, `"IT WAS A CRAB," INSIST KINGS`]).toUpperCase();
}

/** The start of the "what really happened" page: the claims, set down with every courtesy and no belief. */
function crabClaimStory(place: string): string {
  return [
    `Men of both armies have told this chronicler that the fighting at ${place} was interrupted by a giant crab in a helmet, which came up out of the ground, proclaimed itself king of the coast, held everybody to ransom without distinction, and went home. They agree in every detail. They have agreed in nothing else for four years.`,
    pick([
      'It is well known that a man in a steel hat at noon will see things. Most of them see water.',
      'We have written down 300,000 enemies in our time without blinking. We cannot write down a crab.',
      'The physicians recommend shade, figs, and taking off the helmet before describing anything.',
    ]),
  ].join('\n\n');
}

export const KNIGHT_CRAB: CrabFacts = {
  eras: ['crusades'],
  CRAB_ART: {
    poses: new URL('../assets/crab/poses.png', import.meta.url).href,
    portrait: new URL('../assets/crab/portrait.png', import.meta.url).href,
    laser: new URL('../assets/crab/laser.png', import.meta.url).href,
  },
  CRAB_NAME: 'Richard the Lionclaw, Giant Enemy Crab',
  CRAB_SHELL: null,
  CRAB_METAL: false,
  CRAB_CHARGING: [
    'IMMA CHARGIN MON LAZER!',
    'Hear ye, hear ye! IMMA CHARGIN MY LAZER!',
    'Six trumpets for the signal! No? Nobody? Then EYES.',
    'I cannot see out of this helmet. I will make a BIGGER HOLE.',
    'Lances have gone out of fashion. Behold: LIGHT.',
    'A knight looks his enemy in the eye. So. LOOK.',
  ],
  CRAB_FIRING: ['SHOOP DA WHOOP!', 'IMMA FIRIN MY LAZER!', 'HAVE AT THEE! BLAAAAAAARGH!', 'FOR THE KING! I AM THE KING!'],
  CRAB_UNITS: ['Knights of the Round Shell', 'The Household Claws', 'Order of the Scuttle', 'The Unhorsed (Always Were)', 'Squires of the Tide Pool', 'The Pincer Movement', 'Sideways Lancers', 'The Iron Bottoms'],
  CRAB_CORPS: ['The Third Crabsade', 'Army of the Rock Pool', 'The Rear Guard (It Is All Rear)', 'The Landward Pinch'],
  CRAB_COMMANDERS: [
    ['Richard the Lionclaw', 'King'],
    ['Crabadin', 'Sultan of the Shallows'],
    ['Hugh of Bisque', 'Duke'],
    ['Sir Clawncelot', 'Knight errant'],
    ['Eleanor of Aquarium', 'Queen Mother'],
    ['Blondel the Barnacle', 'Minstrel'],
    ['Friar Butter', 'Cook'],
  ],
  CRAB_JOKES: [
    ['Fights in full armor', 'grew it himself'],
    ['Ransom: one kingdom', 'or a bucket of fish'],
    ['Six months in England', 'it rained'],
    ['Writes his own songs', 'nobody has said anything'],
    ['Charges sideways', 'ruins every joust'],
    ['Would sell London', 'has had no offers'],
    ['Never been boiled', 'the helmet gets close'],
  ],
  COMMANDER_CRAB_GONE,
  COMMANDER_BACK_TO_WAR,
  COMMANDER_RUDE_CRAB,
  COMMANDER_CRAB_LINES: [
    ...ANY_CRAB_LINES,
    'It is wearing a helmet. Under the helmet is MORE HELMET.',
    'Nobody accept a challenge from it. I mean it. Put your glove back on.',
    'It says that it is a king. We have three of those already, and none of them will talk to each other.',
    'Close up the ranks! No, open them. It LIKES them close.',
    'Has it always been under this beach? We have marched on this beach for TWO WEEKS.',
    'The camel saw it first. The camel tried to tell us.',
    'It is asking for a ransom. For whom? For everyone.',
  ],
  crabHeadline,
  CRAB_DECKS: [
    'Physicians of Both Armies Recommend Vinegar and Distance',
    'Ransom Set; Nobody Left to Pay It',
    'Poets Thrown Back as Too Small',
    'Armor Found to Open From the Inside Only',
    'Camel Unhurt, and Not Surprised',
  ],
  crabStory,
  crabWitnesses,
  crabClaimHeadline,
  CRAB_CLAIM_DECKS: ['Kings Tell of a Crab in a Helmet; Physicians Prescribe Shade', 'The Latest in a Sad Run of Sunstroke', 'Witnesses Earnest, Agreed and Plainly Too Hot', 'Chronicler Offers to Write "Large Dog"'],
  crabClaimStory,
  CRAB_RISING: [
    'WHO GOES THERE? Never mind. I am having ALL of you.',
    'Hear ye! Hear ye! From under this beach: ME!',
    'I am the king of this coast! I was elected by the tide!',
    'A giant enemy crab appears, in full armor, as usual!',
    'You have marched over my ROOF for two weeks. In BOOTS. SINGING.',
    'Halt! Who would cross this field must answer me these questions THREE! One: are you salty?',
    'I heard six trumpets. I thought that it was DINNER.',
    'Two armies in tins! And I did not bring an OPENER. Wait. I have two.',
  ],
  CRAB_LINES: [
    // the king
    'I have the heart of a lion. I have the liver, too. I had him with LEMON.',
    'I am King of England. I have been there. Once. It was SHUT.',
    'I would sell London, if it were bigger. It is one bite. Nobody buys one bite.',
    'I wrote a song in prison. The prison was a bucket. The song is called "BUCKET."',
    'Chivalry says that I may not strike a man who is down. So get UP. I am HUNGRY.',
    'I challenge your best knight! And your second best! In the same MOUTHFUL!',
    'Your ransom is forty thousand marks. You have none? Then we will take it off your LEGS.',
    'My squire polishes me every morning. He is my fourth squire. I SNEEZE.',
    'Do not call it a retreat. I am a crab. I am always leaving in SOME direction.',
    // the war at hand
    'You wear chain mail so that nobody can cut you. Very wise. I do not CUT. I SQUEEZE.',
    'Ten arrows in your coat? That is not a soldier. That is an HORS D\'OEUVRE.',
    'You ride up, you shoot, you ride back. I have eaten the "back."',
    'Which of you is the rear guard? I ask because I start with the REAR.',
    'A camel with drums! Everything you need for dinner and DANCING.',
    'Charge only on the signal, he said. I am the signal. THAT WAS THE SIGNAL.',
    'It must be endured, Master Garnier! It must be CHEWED!',
    'You keep the sea on your right so that nobody comes at you from there. ABOUT THAT.',
    'You hide in the wood and hope that I will not follow. I am following. The wood is going to be a BEACH.',
    'He sent you snow and fruit when you were ill? Nobody has ever sent me ANYTHING. That is why I am LIKE this.',
    // memes, slights and lobsters
    'It is only a flesh wound! You have lost the arm. I have lost the arm? I have EIGHT more!',
    'One does not simply WALK to Jaffa. One goes SIDEWAYS.',
    'What is the airspeed of a laden swallow? I swallowed him LADEN. Quite slow.',
    'You shall not PASS! The salt. You shall not pass the SALT. I am watching my shell.',
    'Winter is coming? I am from the bottom of the SEA. What is "winter"?',
    'I came for single combat. There are forty thousand of you. That is only forty thousand SINGLES.',
    'Did somebody say "surf and turf"? I am the SURF. Lie down.',
    'A lobster was made a baron? He was made a BISQUE. I read it in a hurry.',
    'You there! You called me "a big prawn"! Draw your sword! Good. Now you have a TOOTHPICK for me.',
    'The minstrel sang that I was "a brave little crab." The minstrel is a brave little STAIN.',
    'All this way in a tin, in this heat. You are nearly DONE.',
  ],
  CRAB_WARNINGS: [
    'You pressed the button. I heard it through the helmet.',
    'Pick a field. I shall be under it, in armor, humming.',
    'A giant enemy crab has thrown down its glove. The glove was a claw. It wants it back.',
    'My ransom list has your name on it. Near the top. With a drawing.',
    'Choose your battle, good knight. I have chosen LUNCH.',
    'I come in peace. I LEAVE in pieces. Yours.',
  ],
  CRAB_BALLAD: [
    'Oh, a king there was born at the bottom of the sea,\nwith a crown and ten legs, and the king it was me.',
    'I sailed for the sunrise with wine and with cheer.\nI was sick on Sicily. I was sick on the pier.\nI stopped off at Cyprus and won it at noon,\nand I sold it by supper, and I bought back a spoon.',
    'They sang of my courage in castle and hall.\nI had asked them to. Loudly. I had asked them all.\nThe minstrel he faltered on verse twenty-two.\nHe was salty. He was tender. He was very nearly through.',
    'A duke put a net on me, down by the Rhine,\nand he wrote to my mother, "The large one is mine."\nShe sold every teaspoon in England for me,\nand I came home at Easter, and I went back to sea.',
    'So I say to all kings who go looking for war:\nbring figs and bring sunshade and bring something more.\nBring a tin with a lid. No, the lid is for YOU.\nI have eaten the poet. The last line is due.',
  ],
  CRAB_TRIUMPH: [
    'Write it down! "The king was EVERYWHERE." It is true. I am very WIDE.',
    'The field is mine, the shore is mine, and I found a FIG.',
    'Send to both queens: your husbands were brave, and went well with BREAD.',
    'I held the whole army to ransom. Then I got peckish. I am bad at RANSOM.',
    'Sound the trumpets! Oh. I ate the trumpets. That explains my VOICE.',
    'Nobody could be everywhere, he said. LOOK DOWN.',
  ],
  CRAB_DYING: [
    'Tell my mother... to stop... collecting...',
    'It is... only... a flesh... no. No, that is... all of it...',
    'Shot... by a man... with a FRYING PAN...',
    'Sell... London...',
    'I forgive... the one who... no I do NOT...',
    'Back... to the bucket... minstrel, the slow one...',
    'I should have... had... the salad...',
  ],
  CRAB_BIOS: [
    [
      'Hatched in Aquitaine, or near it, in the wet part. Crowned King of England in 1189, and left before the rain got in.',
      'It is said to have the heart of a lion. The lion has not been heard from.',
      'It once took Cyprus because somebody there had been rude to its sister. It sold it again within the month.',
      'It writes songs. Those who have heard them ask to be exchanged first.',
    ],
    [
      'A knight without fear, reproach, or a neck.',
      'It has jousted eleven times, sideways, and there is not one tent left standing at any of those places.',
      'It does not take off its armor at night. It has tried. It is attached.',
      'Its enemies have sent it snow. It thought that this was very civil, and ate them last.',
    ],
    [
      'Duke, king, crustacean. It rises whenever somebody presses Get crabby, which it takes to be a glove thrown at its feet.',
      'It was held to ransom once, in a bucket, by a duke. The duke has had no visitors since.',
      'It would like it known that it could have taken the city, and did not feel like it.',
      'Its motto is "My right, and my other right."',
    ],
  ],
  CRAB_HEARTS: [
    'Relationship status: married in Cyprus. Left the next week on business. It is unclear who was happier.',
    'Relationship status: corresponds with a worthy enemy. They have never met. There is fruit.',
    'Relationship status: seeks a damsel in distress. Will supply the distress.',
    'Relationship status: its mother is handling it.',
    'Relationship status: very fishy.',
  ],
};
