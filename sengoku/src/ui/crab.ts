// The giant enemy crab of Japan's Warring States: a warlord by its own account, and really a relative of the heikegani, a crab of the Inland Sea whose shell looks like
// the face of an angry samurai. It jokes about honor, tea, poetry and conquest, and never about anybody's faith, nor about seppuku
// (HUMOR.md, which also has how a crab talks). Every line is made up.

import type { CrabFacts } from '@core/ui/crabFacts';
import { pick } from '@core/ui/pick';
import { ANY_CRAB_LINES, COMMANDER_BACK_TO_WAR, COMMANDER_CRAB_GONE, COMMANDER_RUDE_CRAB } from '../../../macedon/src/ui/crabBronze';

/** Words for the news when the crabs win, about `who`: the commanders of the beaten armies. */
function crabHeadline(who: string[]): string {
  const [a, b] = who;
  const one = [
    `${a} GETS CRABS`,
    `CRABS IN ${a}'S ARMOR, UNDER THE SILK`,
    `${a} HAS THE ITCH TO CONQUER, AND ANOTHER`,
    `${a} CAUGHT CRABS IN A RICE PADDY`,
    `${a} EATEN BETWEEN TWO VERSES`,
    `${a} SAYS THE PALANQUIN HAD THEM FIRST`,
    `PHYSICIAN BOWS TO ${a} FROM ACROSS THE ROAD`,
  ];
  const two = [
    `${a} AND ${b} BOTH GET CRABS`,
    `${a}, ${b} SHARE TEA, TENT, CRABS`,
    `ALLIANCE AT LAST: ${a}, ${b} SCRATCH EACH OTHER'S BACKS`,
    `${a} FOOLED ${b}. CRAB ATE BOTH`,
  ];
  return pick(b ? two : one).toUpperCase();
}

/** The story under the headline: how it went, then the jokes. */
function crabStory(turn: number, armies: string, tutorial: boolean): string {
  const how = tutorial
    ? `The practice yard is gone. A giant crab in a helmet with golden horns came up through the middle of it and, by turn ${turn}, there was nobody left to practice on.`
    : `By turn ${turn} nobody of ${armies} was left standing. Those who came to look found claw marks, a smell of the sea, and a poem.`;
  return [
    how,
    pick([
      'The poem has five syllables, then seven, then a bite mark.',
      'It has declared itself lord of sixty-six provinces and one bucket.',
      'Several samurai report that they caught them at an inn in Kyoto.',
    ]),
    pick([
      'The crab announced its name, its father\'s name and its grandfather\'s before it began. The battle was over by the grandfather.',
      'It asked for the head of the enemy general. It was offered soy sauce with it. This was an error.',
      'It has invited all the lords of the land to tea. None of them has been seen since the tea.',
    ]),
  ].join('\n\n');
}

/** For the "what really happened" page: the commanders, in all earnestness, and the writer's polite doubt. */
function crabWitnesses(who: string[]): string {
  const said = [
    (n: string) => `${n}, who seemed otherwise in good health, swore that the creature was "as large as a castle, with a better helmet." We have written down "large."`,
    (n: string) => `"It announced its name," said ${n}. "I announced mine. It said that it had never heard of me. Then it ate my horse." We are sorry about the horse.`,
    (n: string) => `${n} brought us, as proof, a sandal. It is one sandal. It is his.`,
    (n: string) => `${n} tells of a beam of light from the creature's eyes, a feeling of great heat, and a hole where his camp had been. We have seen the hole. There are frogs in it.`,
    (n: string) => `${n} asked it politely whether it was perhaps a large shrimp. The physicians hope to have him talking again by the cherry blossom.`,
    (n: string) => `${n} states that it had the face of an angry warrior on its front, and that the face was rude.`,
    (n: string) => `"I would have fought it," said ${n}, "but it was not on my list."`,
  ];
  const left = [...said];
  return who.map((n) => (left.splice(Math.floor(Math.random() * left.length), 1)[0] ?? said[0])(n)).join('\n\n');
}

/** The headline of the "what really happened" page. */
function crabClaimHeadline(place: string): string {
  return pick([`STRANGE TALES FROM ${place}`, `SAMURAI SWEAR TO CRAB WITH HORNS AT ${place}`, `BAD SAKE AT ${place}`, `"IT WAS A CRAB," INSIST TWO LORDS`]).toUpperCase();
}

/** The start of the "what really happened" page: the claims, set down with every courtesy and no belief. */
function crabClaimStory(place: string): string {
  return [
    `Men of both armies have told us that the fighting at ${place} was interrupted by a giant crab in a horned helmet, which came up out of the ground, recited its ancestors, ate everybody without distinction, and went home. They agree in every detail. It is the first thing they have agreed on in a hundred years.`,
    pick([
      'It is well known that there are crabs in the Inland Sea with the face of a warrior on their backs. They are as large as a persimmon.',
      'We have reported armies of 45,000 in our time without blinking. We cannot report a crab.',
      'The physicians recommend rest, plain rice, and no more of whatever was in that jar.',
    ]),
  ].join('\n\n');
}

export const WARLORD_CRAB: CrabFacts = {
  eras: ['sengoku'],
  CRAB_ART: {
    poses: new URL('../assets/crab/poses.png', import.meta.url).href,
    portrait: new URL('../assets/crab/portrait.png', import.meta.url).href,
    laser: new URL('../assets/crab/laser.png', import.meta.url).href,
  },
  CRAB_NAME: 'Oda Nobunipper, Giant Enemy Crab',
  CRAB_SHELL: null,
  CRAB_METAL: false,
  CRAB_CHARGING: [
    'IMMA CHARGIN MAH LAZER, BUT WITH HONOR!',
    'I shall now compose a light verse. Very light. VERY BRIGHT.',
    'You load, you light the match, you wait. I just LOOK at you.',
    'The sun rises in the east. And in my EYES.',
    'Three ranks, firing by turns? I have two eyes, firing at ONCE.',
    'Observe the maple leaf. Observe the moon. Observe THIS.',
  ],
  CRAB_FIRING: ['SHOOP DA WHOOP!', 'IMMA FIRIN MAH LAZER!', 'HATS OFF! ALL OF YOU! BLAAAAAARGH!', 'THE HAIKU IS OVER!'],
  CRAB_UNITS: ['The Red Shells of Kai', 'Ashi-crab-aru', 'Household Pincers', 'The Forty-Seven Claws', 'The Sideways Ninja (You Can Hear Them)', 'Guards of the Golden Net', 'The Low Tide Clan', 'Masterless Shrimp'],
  CRAB_CORPS: ['The Eastern Shallows', 'The Western Shallows', 'The Army That Was Late to Everything', 'The Crane Wing (It Is a Claw)'],
  CRAB_COMMANDERS: [
    ['Oda Nobunipper', 'Lord'],
    ['Toyotomi Hidecrabshi', 'Regent, former sandal'],
    ['Tokugawa Ieyasushi', 'Is waiting'],
    ['Takeda Shellgen', 'The Tiger Prawn of Kai'],
    ['Uesugi Clenchin', 'Dragon of the Rock Pool'],
    ['Miyamoto Mussel', 'Two claws'],
    ['Lady Crabbiko', 'Scuttler'],
  ],
  CRAB_JOKES: [
    ['Fights with two swords', 'they are his hands'],
    ['Wants the whole country', 'and a side of ginger'],
    ['Has been called a fool', 'by people, formerly'],
    ['Bows very low', 'it is lining up'],
    ['Seven times down', 'eight legs up'],
    ['Drinks tea with one claw out', 'the cup did not survive'],
    ['Attacks in the rain', 'lives in worse'],
  ],
  COMMANDER_CRAB_GONE,
  COMMANDER_BACK_TO_WAR,
  COMMANDER_RUDE_CRAB,
  COMMANDER_CRAB_LINES: [
    ...ANY_CRAB_LINES,
    'It has a face on its front! And another face under that one! They are BOTH angry!',
    'Do not announce your name to it. It is reading them out like a MENU.',
    'Is that the enemy\'s great standard? It is WALKING.',
    'Somebody told it that we had rice. All it needed was the RICE.',
    'Hold the hill! No. It IS the hill.',
    'The scouts say that it is coming sideways. The scouts are INSIDE it.',
    'Behind the paddies, all of you! It is a crab, it will never cross... oh.',
  ],
  crabHeadline,
  CRAB_DECKS: [
    'Physicians of Both Clans Recommend Hot Baths, Separately',
    'Sixty-Six Provinces United at Last, in Running',
    'Ransom Offered in Rice; Creature Asks for Vinegar',
    'Palanquin Found Empty, and Licked',
    'Frogs Unhurt, and Not Surprised',
  ],
  crabStory,
  crabWitnesses,
  crabClaimHeadline,
  CRAB_CLAIM_DECKS: ['Lords Tell of a Crab in a Horned Helmet; Physicians Smell the Jar', 'The Latest in a Sad Run of Bad Sake', 'Witnesses Earnest, Agreed and Plainly Soaked', 'Messenger Offers to Say "Large Dog"'],
  crabClaimStory,
  CRAB_RISING: [
    'I am the SON of a crab! The GRANDSON of a crab! And you are all standing on my ROOF!',
    'One of you will unite this land. I have come to eat BOTH, to be fair.',
    'A giant enemy crab appears! This battle is based on one that ACTUALLY TOOK PLACE in ancient Japan!',
    'Massive damage? You want MASSIVE DAMAGE? Look for my weak point. I will WAIT.',
    'It was raining, so I came up. It is as dry as a BISCUIT up here.',
    'Somebody was singing. I know that song. The last line is ME.',
    'Two armies, each with a little umbrella in it! Is this a DRINK?',
    'I was asleep under this paddy for a hundred years. You had a hundred years to find ANOTHER PADDY.',
  ],
  CRAB_LINES: [
    // the warlord
    'If the cuckoo does not sing, WAIT. If the cuckoo does not sing, make it WANT to. If the cuckoo does not sing, I have already EATEN it.',
    'The country is in pieces. Good. I like it in PIECES.',
    'They called me a fool. They were delicious. Who is the fool NOW? Still them. They were not even SEASONED.',
    'A man has fifty years, says the song. I looked at my watch. TIME.',
    'I carried a lord\'s sandals inside my shirt to keep them warm. Then I got hungry. They were very WARM.',
    'I am not outnumbered. You are all in one PLACE.',
    'My great standard is an umbrella. My small standard is what is left of the UMBRELLA MAN.',
    'You brought a list of everybody\'s heads? Leave it here. I shall tick them OFF.',
    // honor, tea and poetry
    'Rain on the still pond. / A frog jumps. A splash. A crab. / There is no more frog.',
    'The way of the warrior is to choose. I choose YOU. And you. And the fat one.',
    'You have tied your topknot very nicely. It makes a HANDLE.',
    'The tea took two hours. Then I ate the guests. One must not RUSH the guests.',
    'You drew your sword, and did not put it back unblooded. I admire that. It is still in my LEG.',
    'Honor above all! LUNCH a close second! I have counted again. LUNCH.',
    'A folded steel blade, a thousand layers! So is my PASTRY. Get in.',
    // memes, slights and lobsters
    'The path to victory: up, up, down, down, left, right, left, right. I can only do the last FOUR.',
    'I am already behind you. I am also in front of you. I am quite WIDE.',
    'Nothing personal, kid. I ate your father, too. It is a TRADITION.',
    'A lobster challenged me to a duel at dawn. I came at midnight. With BUTTER.',
    'You there! You looked at my helmet and thought "bananas." I SAW you think it.',
    'You said "crab stick." Say it again. It was my COUSIN. It was not even my cousin! It was POLLOCK!',
    'I was once put in a roll with cucumber. I have not forgotten the CUCUMBER.',
    'You were polite to the frog. You bowed to the FROG.',
  ],
  CRAB_WARNINGS: [
    'You pressed the button. In my country that is an INVITATION.',
    'Pick a field. I shall be under it, in full armor, writing about the moon.',
    'I have sent you a poem. It is short. So are you, about to be.',
    'You have dishonored my paddy. With your FEET.',
    'Choose your battle, great lord. I have chosen the WASABI.',
    'I come in peace. I LEAVE in pieces. Yours.',
  ],
  CRAB_BALLAD: [
    'Oh, a warlord was hatched where the river runs brown,\nwith a face on his belly, a permanent frown.',
    'He looked at the country, in sixty-six bits,\nand he said, "I shall join it, wherever it fits."\nHe started with breakfast. He started with Kai.\nHe was sick in the mountains. He never knew why.',
    'He sat down to tea with a lord of the west,\nwho was witty, and well-born, and very well-dressed.\nThey talked of the moonlight. They talked about art.\nHe was served, and then served, and we now come to that part.',
    'They sent him three thousand with guns in a row.\nThey fired, and they loaded, and then it was slow.\nHe asked them politely how long it would take.\nIt was longer than he was prepared to awake.',
    'So here is my counsel to lords great and small:\nif the cuckoo won\'t sing, do not wait, or at all.\nFor the paddy is listening, the tide has come through,\nand a crab with a hat on is looking at YOU.',
  ],
  CRAB_TRIUMPH: [
    'The land is united! It is all in ONE PLACE! It is in ME!',
    'A quiet field. The moon. One sandal. I am very MOVED.',
    'Tell the emperor that I shall be there on Thursday. Tell him to put the big pot AWAY.',
    'I took no heads, as ordered. I took the REST.',
    'Sound the conch! What do you mean, that was a RELATIVE?',
    'Now I must write a death poem. It is for you. I have used your NAMES.',
  ],
  CRAB_DYING: [
    'I was... only going to... unite it... a LITTLE...',
    'Like dew... on the... no, a bigger word... than dew...',
    'Beaten... by a man... in a LAMPSHADE...',
    'My weak point... you hit it... for... you KNOW...',
    'Seven times down... eight times... no... seven...',
    'Tell the cucumber... I forgive...',
    'I should have... waited... for the... cuckoo...',
  ],
  CRAB_BIOS: [
    [
      'Hatched in Owari, in the part that is under water. Known in its youth as the Big Fool, mostly by its lunch.',
      'It set out to put sixty-six provinces together, and has got as far as inside.',
      'Its great standard is an umbrella. Nobody has asked twice.',
      'It writes poems of seventeen syllables. The last five are usually chewing.',
    ],
    [
      'A warrior of the old school, which it ate.',
      'It has the face of an angry samurai on its shell, and another, less friendly, above it.',
      'It has fought sixty duels and come late to all of them, sideways.',
      'It keeps a tea room. The door is very low. You have to bow to get in, and that is when it happens.',
    ],
    [
      'Lord, poet, crustacean. It rises whenever somebody presses Get crabby, which it holds to be an insult to its house.',
      'It was once a retainer, and carried sandals. It has never said what happened to the feet.',
      'It does not mind the rain.',
      'Its motto is "All the land under one shell."',
    ],
  ],
  CRAB_HEARTS: [
    'Relationship status: married for an alliance. The alliance was also delicious.',
    'Relationship status: has sent a poem. Has had back only the paper.',
    'Relationship status: its sister is married to its worst enemy. Dinner is difficult.',
    'Relationship status: is waiting for the cuckoo.',
    'Relationship status: very fishy.',
  ],
};
