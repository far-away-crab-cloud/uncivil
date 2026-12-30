// The giant enemy crab of Alexander's wars (Get crabby): a crab of bronze, after Talos, the bronze giant who guarded Crete in the
// Greek stories, had one weak point, at his ankle, and was made by the smith god Hephaestus. The crab itself is made up, and so is
// every line here. It moves in jerks, a picture at a time, as creatures did in the films of stop-motion.
// What it does is the engine's: src/engine/crab.ts and src/ui/crab.ts. HUMOR.md has how it talks.

import type { CrabFacts } from '@core/ui/crabFacts';
import { pick } from '@core/ui/pick';

/** Four poses, a portrait for the speech box, and the pose for its laser eyes: src/ui/crab.ts says how they are laid out. */
export const CRAB_ART = {
  poses: new URL('../assets/crab/poses.png', import.meta.url).href,
  portrait: new URL('../assets/crab/portrait.png', import.meta.url).href,
  laser: new URL('../assets/crab/laser.png', import.meta.url).href,
};
/** What it is called, after "The" or "A". */
export const CRAB_NAME = 'Giant Bronze Enemy Crab';
/** The color of its end of the eval bar, over a picture of old shell. Null leaves the shell as it is. */
export const CRAB_SHELL: string | null = '#b8862e';
/** A crab of metal moves in jerks, a picture at a time, creaks, and rings when it is struck. */
export const CRAB_METAL = true;

/** What it says as it charges its eyes, and as it fires them. */
export const CRAB_CHARGING = [
  'IMMA CHARGIN MAH LAZER!',
  'Hold still. IMMA CHARGIN MAH LAZER.',
  'Zeus throws his. I keep mine in my EYES.',
  "My daddy didn't give me a Thunderbird. He gimme a THUNDERBOLT.",
  'Ten bronze years I polished these eyes. IMMA CHARGIN MAH LAZER!',
  'Slings? Cute. IMMA CHARGIN MAH LAZER.',
  'Nobody move. I only get one picture at a time.',
];
export const CRAB_FIRING = ['SHOOP DA WHOOP!', 'IMMA FIRIN MAH LAZER!', 'BLAAAAAAAARGH!', 'SHOOP DA ZEUS!'];

/** The crab's units, armies, commanders and bonuses: each crab is dealt one of each by its `look`. */
export const CRAB_UNITS = [
  'The Bronze Shields, and Claws',
  'Companions of the Crab',
  'Phalanx of the Lower Tide',
  'The Ten-Legged Legion',
  'The Sacred Band of One',
  'First Cohort, Sideways',
  'The Unboiled',
  'The Ten Thousand Barnacles',
  'Rhodian Snappers',
  'Royal Guard of the Rock Pool',
];
export const CRAB_CORPS = ['Army of the Wine-Dark Deep', 'League of the Seabed', 'Hephaestus and Sons, Smiths', 'Left Claw of Poseidon', 'Allies of the Low Tide', 'The Foundry of Crete'];
export const CRAB_COMMANDERS: [string, string][] = [
  ['Talos Pinch', 'King'],
  ['Crabbius Maximus', 'Consul'],
  ['Clawdius Pulcher', 'Admiral'],
  ['Archiclawmedes', 'Engineer'],
  ['Pincerander the Grate', 'King'],
  ['Shellucus', 'Satrap'],
  ['Scuttlio Asinus', 'Proconsul'],
  ['Crustopher of Corinth', 'Tyrant'],
];
export const CRAB_JOKES: [string, string][] = [
  ['Cast in one piece', 'cannot be taken apart'],
  ['Sideways is a direction', 'cannot be outflanked'],
  ['Forged by a god', 'on a Friday afternoon'],
  ['Ten heels', 'good luck finding the one'],
  ['Never been boiled', 'immune to garlic and oil'],
  ['Tarnished, never tired', 'does not waver'],
  ['Older than the omens', 'IS the omen'],
];

/** A commander, when a crab sinks back into the ground (Despawn crab) and others are still up. */
export const COMMANDER_CRAB_GONE = [
  'One of them has gone back down. Nobody lean over that hole.',
  'It left! Did we win? We did not win. There are more of them.',
  'Mark the place on the map: "Here be crabs." Then mark it again, larger.',
  'It sank like a statue. A statue with opinions. Keep your eyes on the others.',
  'One has gone home. Sacrifice something, quickly, before it changes its mind.',
  'Cheer if you like, men, but cheer quietly. The rest are listening.',
  'If they can leave whenever they please, I should like the priests to explain the others.',
];

/** A commander, when the last crab sinks back into the ground and the two armies have only each other again. */
export const COMMANDER_BACK_TO_WAR = [
  'The crab is gone. Now, where were we? Ah yes. Spears.',
  'The crab has left the field. Let the scroll say that we asked it to.',
  'Did anyone wish it good day on its way out? Good. Now, the other matter.',
  'The alarm of the crab is over. Everybody may go back to hating each other.',
  'Strange. For a moment there I almost liked those people across the field. It has passed.',
  'Tell the men the truce is off. Tell them gently: some of them made friends.',
  'Back to the war, then. At least the enemy has the decency to have only two arms.',
  'Not one word about the crab to the historians. We were fighting the enemy all along.',
  'Give the other side back the arrows we borrowed for the crab. One at a time. From here.',
  'Somebody fill in the crab hole before a poet sees it.',
  'We have lost a good deal of time to that crab, and I am told an oracle saw it coming and SAID NOTHING.',
  'About face! The enemy is back where he belongs: over there.',
];

/** A commander on the crab's manners, said only while Skip dialog is on, which the crab ignores. */
export const COMMANDER_RUDE_CRAB = [
  'I ticked Skip dialog in the Options. In wax. The crab is still talking.',
  'Skip dialog is on, and still the crab speaks. Good day, crab. GOOD DAY.',
  'The Options say Skip dialog. Plain as day. Can the crab not read the Options?',
  'Every one of us was skipped. Every speech, every rousing word. And this crab gets a line.',
  'I had a fine speech ready, with a pause in it for weeping. Skip dialog cut it. The crab has made three.',
  'They skip a king, but not the crab. I shall be writing to whoever is in charge of the Options.',
  'Even with Skip dialog on, it will not be quiet. I have met camels with better manners.',
  'Whoever is pressing the buttons: the crab has found a way around your Skip dialog.',
];

/** What the commanders say about the crabs, and only while there are crabs: first what is said of any crab of the ancient world. */
export const ANY_CRAB_LINES = [
  'I looked the creature in the eye and wished it good day. It knew exactly what I meant.',
  'Good day to you, crab. Good day indeed.',
  'It ate my standard bearer. I have wished it a good day, and I am not proud of it.',
  'I came, I saw, I went back to my tent.',
  'Come back with your shield or on it. Or run. Running is also good.',
  'So many arrows that they blot out the sun, and not one of them has made it blink.',
  'Beware of Greeks bearing gifts. Beware even more of gifts with legs.',
  'Another victory like this one and I shall have to be carried home in a bucket.',
  'The priest opened up a goose this morning and said "crab." I had him moved to another tent.',
  'I was told to expect a bad omen. I expected an owl.',
  'I have fought elephants. An elephant can at least be reasoned with.',
  'It has ten legs and I have two flanks. I do not care for that arithmetic.',
  'A truce with the other side? For this? Yes. At once. Yes.',
  'Quartermaster, how much olive oil do we have? And garlic? Find a larger pan. A MUCH larger pan.',
  'Steady, men. It can only go sideways. Probably.',
  'Our flanks are secure. Its flanks, I regret to say, are also secure.',
  'I asked for allies. I was not specific enough.',
  'Tell the cavalry to stop calling it "the big lobster." It can hear them, and it is sensitive.',
  'Write this down for the historians. They will leave it out. They always leave out the good part.',
  'If we live, not one person at home is going to believe a word of it. They believed the one about the wooden horse.',
  'Courage! It is only one crab! ... I am told it is not only one crab.',
  'The physicians want to know what to write on the tablets. Write "crab."',
  'Is it hostile? It is hostile. Right. Thank you. Very clear.',
];
export const COMMANDER_CRAB_LINES = [
  ...ANY_CRAB_LINES,
  // the bronze, the crest and the heels
  'Give me a lever long enough and a place to stand, a long way from here.',
  'Know thyself, says the oracle. I know myself. I am leaving.',
  'The die is cast. So is the crab. In BRONZE.',
  'Which god did we offend? All of them? Very well. Which one works in bronze?',
  'Form the phalanx! Do pikes work on it? Form it anyway!',
  'It gleams. It creaks. It has a crest nicer than mine. I hate it.',
  'Aim for the heel! WHICH heel? How should I know which heel?',
  'It comes at us a little at a time. A little, and a stop. A little, and a stop. It is unbearable.',
  'Somebody MADE this. Somebody woke up one morning, had breakfast, and made this.',
  'Do not try to pay it. It is worth more than the army.',
  'Melt it down and we could all have new helmets. You go first.',
  'The engineers would like to look inside it. The engineers may go in through the front.',
];

/** Words for the scroll when the crabs win, about `who`: the commanders of the beaten armies. */
export function crabHeadline(who: string[]): string {
  const [a, b] = who;
  const one = [
    `${a} GETS CRABS`,
    `CRABS! ${a} CANNOT SHAKE THEM`,
    `${a} INSISTS HE HAS NEVER HAD CRABS BEFORE`,
    `${a}'S WHOLE ARMY HAS CRABS`,
    `${a} FEELS THE PINCH`,
    `${a} CAUGHT WITH HIS FLANKS OPEN; CRABS GET IN`,
    `${a} SENT SCUTTLING`,
    `PHYSICIANS EXAMINE ${a}: "IT IS CRABS"`,
    `${a} TOLD TO KEEP HIS CRABS TO HIMSELF`,
    `${a} SHOULD NOT HAVE CAMPED BY THE WATER`,
    `${a} WINS NOTHING; CRAB TAKES BRONZE`,
    `${a} HAMMERED`,
    `${a} SHOWS HIS METAL; CRAB HAS MORE`,
    `${a} LOSES HIS TEMPER; CRAB KEEPS ITS OWN`,
    `${a} CAME, SAW, WAS CRABBED`,
    `ORACLE TO ${a}: "I DID SAY CRAB"`,
  ];
  const two = [
    `${a} AND ${b} BOTH GET CRABS`,
    `CRABS GOING AROUND: ${a}, ${b} CAUGHT THEM`,
    `${a} BLAMES ${b} FOR CRABS`,
    `${a} AND ${b} SHARE A TENT, AND NOW A CRAB`,
    `NO GOLD, NO SILVER FOR ${a}, ${b}: CRAB TAKES BRONZE`,
    `${a}, ${b} AGREE ON ONE THING AT LAST: CRABS`,
  ];
  return pick(b ? two : one).toUpperCase();
}

export const CRAB_DECKS = [
  'Physicians Recommend a Fine-Toothed Comb and a Sacrifice',
  'Outbreak Spreads Through Both Camps in a Single Afternoon',
  'Nothing Left on the Field but Claw Marks and Filings',
  'Kings Ask That It Not Be Carved Anywhere',
  'Oracle Claims to Have Mentioned It',
];

/** The story under the headline: how it went, then the jokes. */
export function crabStory(turn: number, armies: string, tutorial: boolean): string {
  const how = tutorial
    ? `The training ground is no more. A giant crab of bronze rose out of the middle of it and, by turn ${turn}, there was nobody left to train.`
    : `By turn ${turn} nobody of ${armies} was left on the field. The help that was on its way found sand, claw marks, and a smell of the sea and hot metal.`;
  return [
    how,
    pick([
      'The physicians report that the usual treatments, vinegar and a haircut, had no effect whatever on a crab as large as a temple.',
      'Witnesses say the men scratched their heads at the sight of it. It did not help.',
      'One captain, asked how his men came to have crabs, said only that it was very sudden and that he would rather not discuss it.',
      'Officers on both sides insist that they picked them up in the last port.',
    ]),
    pick([
      'The crab could not be reached for comment. It has gone back into the deep, and is believed to be pleased with itself.',
      'A spokesman for the crab said only: "Sideways is a direction."',
      'The smith god Hephaestus has been asked whether it is one of his. He says that he makes a great many things.',
    ]),
  ].join('\n\n');
}

/**
 * For the "what really happened" page: the commanders of the battle swearing in all earnestness that there was a giant bronze crab, and
 * the scroll reporting it the way it reports people who claim to have been carried off by an eagle. Made up, of course, like the crab.
 */
export function crabWitnesses(who: string[]): string {
  const said = [
    (n: string) => `${n}, who seemed otherwise in good health, insisted that the creature was "as large as a temple, made of bronze, and possessed of opinions." He then asked that his name be left out, which we have declined to do.`,
    (n: string) => `"I know what I saw," said ${n}, gripping this writer's sleeve. "It looked at me. It knew my name." ${n} has been told to lie down.`,
    (n: string) => `${n} produced, as proof, a sketch of the animal scratched on a broken pot. It shows a crab. This scroll is not persuaded.`,
    (n: string) => `${n} states that the beast spoke to him at some length, and that its views on kings were "unkind, but not without insight."`,
    (n: string) => `${n} reports a beam of light from the creature's eyes, a feeling of great heat, and a hole where his tent had been. The hole, we confirm, is there.`,
    (n: string) => `"They will not believe me at home," said ${n}. "They believed the one about the bull. But not this."`,
    (n: string) => `${n} wishes it known that he had not been drinking. His guards wish it known that he had mixed it with water.`,
    (n: string) => `${n} has written to the oracle, to the smiths' guild and to his mother. Only his mother has replied.`,
    (n: string) => `${n} states that on meeting the creature he wished it "good day," and would not be drawn on what he meant by it. Those who were present call the remark "very nearly unforgivable."`,
    (n: string) => `${n} says that it did not walk like any living thing, but moved a little, and stopped, and moved a little, "as if somebody were pushing it when nobody looked." He has been given a day off.`,
  ];
  const left = [...said];
  return who
    .map((n) => {
      const line = left.splice(Math.floor(Math.random() * left.length), 1)[0] ?? said[0];
      return line(n);
    })
    .join('\n\n');
}

/** The headline of the "what really happened" page. */
export function crabClaimHeadline(place: string): string {
  return pick([`STRANGE TALES FROM ${place}`, `COMMANDERS SWEAR TO BRONZE MONSTER AT ${place}`, `CRAB FEVER AT ${place}`, `"IT WAS A CRAB," INSIST OFFICERS`]).toUpperCase();
}

export const CRAB_CLAIM_DECKS = [
  'Officers Tell of a Crab of Bronze; Physicians Prescribe Rest',
  'The Latest in a Sad Outbreak of Such Tales',
  'Witnesses Earnest, Agreed and Plainly Exhausted',
  'A Visit From the Deep, or the Summer Heat?',
];

/** The start of the "what really happened" page: the claims, set down with every courtesy and no belief. */
export function crabClaimStory(place: string): string {
  return [
    `Officers of both armies have come forward with the extraordinary claim that the fighting at ${place} was interrupted by a giant crab of bronze, which rose out of the earth, made war on everybody without distinction, and then went home. Their accounts agree in every detail, which is what one would expect of men who have spoken to each other.`,
    pick([
      'A philosopher of Athens, asked by letter, replied that the crab "may exist as an idea," and that he would rather it stayed one.',
      'It is the view of the physicians that such visions come of heat, want of sleep, bad oysters and the strain of command, and pass off in a week with plain barley and no excitement.',
      'Similar reports have come from Crete, where they say a man of bronze walks around the island three times a day throwing rocks at ships. Crete has always been like this.',
    ]),
  ].join('\n\n');
}

/** What it says as it comes up out of the ground, one picked at random. */
export const CRAB_RISING = [
  'From the deep places I come. Your little war is over. Now you fight ME.',
  'You dug your ditch too deep, soldiers. You dug right into my bedroom.',
  'I slept in the dark for a thousand years. Then somebody drove a tent peg through my ceiling.',
  'You prayed for a sign. Hello. I am the sign.',
  'Somebody rubbed the wrong statue.',
  'SURPRISE. The ground was never on your side.',
  'A giant bronze enemy crab appears! Attack its heel for massive damage. It has ten. Enjoy.',
  'This is based on a famous battle in history. It was famous for the crab.',
  'Hephaestus made me out of what was left over. He had a LOT left over.',
  'Which of you called me a lobster? Nobody leaves until somebody owns up.',
  'I was not invited to your war. I am never invited to anything. I came anyway, and I am OFFENDED.',
  'You were expecting a wooden horse? Budget cuts. You get a bronze crab.',
  'There were seven wonders. They did not count me. I have come to discuss it.',
];

/** What it says at the start of each of its moves, one picked at random. */
export const CRAB_LINES = [
  'I smell horses. And fear. Mostly fear.',
  'Your arrows tickle. Bring more.',
  'Red cloak, blue cloak. All taste the same.',
  'Run, little soldiers. Sideways is faster.',
  'Your kings cannot save you. Your kings are crunchy.',
  'Lock your shields. Go on. I like a hard shell on my dinner.',
  'You have spears that are six paces long. I have an arm that is seven.',
  'You call this a battle? I have fought tides.',
  'There is no retreat. There is only the claw.',
  'Snip. Snip. CLANG.',
  'Pray to your gods. One of them made me. He gives no refunds.',
  'I do not take prisoners. I take snacks.',
  'I have a shell. You have a leather skirt. Think about that.',
  'You sound the trumpet. I hear the dinner bell.',
  'Hold the line! Yes. Hold it nice and still for me.',
  'Your flanks are exposed. All of your flanks. Every flank.',
  'Charge me, brave ones. It saves me the walk.',
  'You brought me an ELEPHANT? For me? Nobody ever brings me anything.',
  'Your war elephant is afraid of mice. I ate the mice.',
  'This field was a beach once. It will be a beach again.',
  'You fought for your king. Now you fight for your lives.',
  'I have no orders, no baggage train, no king. I need none.',
  'You call this cover? I call it a lunchbox.',
  'Click. Clack. Creak. That is the sound of your doom, walking.',
  'You thought this was history. It was always a crab story.',
  'Let the record show: the crab was undefeated. CARVE IT IN HUGE CRABBY LETTERS!',
  'Is that a sword? How adorable. I have two, and they are part of me.',
  'Your pack mules have deserted. Smart mules.',
  'Somewhere, a blind man is making up a song about this. It will be twenty-four books long, and I am in all of them.',
  // the bronze, the heel and the smith
  'Go on, look for my heel. Everyone looks for my heel. I have TEN heels.',
  'The last bronze giant had one weak spot. They fixed that. They gave me none and a hat.',
  'Do you like the crest? It is horse. It was HIS horse. He does not need it any more.',
  'I am not rusty. Iron rusts. I am DISTINGUISHED.',
  'Hit me all you like. Hephaestus took out the extended warranty.',
  'The warranty covers nine of my heels. I am not telling you which nine.',
  'We have been trying to reach you about your shield\'s extended warranty.',
  'Stop hitting me. You are putting dents in a work of ART.',
  'Iron Age, they call it. We shall see. I am here to ask for the bronze one back.',
  'Do you know what I am worth? Neither does the man you are standing on.',
  'You are flesh, soldier. I am a limited edition.',
  // the way it moves
  'I move a little. I stop. I move a little. I stop. It is called STYLE.',
  'Do not blink. I only move when nobody is looking. ...You blinked.',
  'It took somebody four months to make me walk this far. Show some respect.',
  'I once fought seven skeletons and a man in a skirt. The skeletons were the talkative ones.',
  // memes and famous lines, bent to the crab
  'I have a fever, soldiers. And the only cure is MORE CRAB.',
  'All your phalanx are belong to crab.',
  'It is over, king. I have the LOW ground.',
  'Look at me. LOOK at me. I am the king now.',
  'One does not simply walk past the crab.',
  'THIS! IS! SIDEWAYS!',
  'Are you not entertained? No? I will pinch harder.',
  'Veni. Vidi. Pisces.',
  'I am Spartacrab. No, I am Spartacrab. There is only me, but I like to say it.',
  'You were an adventurer once, soldier. Then you took a claw to the knee.',
  'Such spear. Much shield. Very crunch.',
  'I am once again asking for your infantry.',
  'Your tents are on fire. Your camels are on fire. This is fine.',
  'Sentries. You had ONE job.',
  'Say hello to my little claw. Good. Now say hello to the big one.',
  'Eureka! That is Greek for "there you are."',
  'I think, therefore I am... hungry. I will finish the thought later.',
  'Never get involved in a land war in Asia. I live UNDER Asia, so it does not count.',
  // lobsters and slights
  'I could have been a lobster. I had the claws. But the mold was already poured. \'Crab,\' they said. \'It is always a crab.\'',
  'I am not a lobster. Lobsters are long and stupid and beloved. I am short and clever and nobody brings me flowers.',
  'Did you just salute that officer? I did not get a salute. I am counting.',
  'That trumpeter looked at me. With his EYES. Unforgivable.',
  'You call that a charge? You did not even introduce yourselves. Rude. Very rude.',
  'Somebody painted me on a vase with eight legs. I have TEN. I will be speaking to his family.',
  'You put your king on a coin. Where is MY coin? I am already the right METAL.',
];

/** What it says when Get crabby is turned on away from a battle, one picked at random. */
export const CRAB_WARNINGS = [
  'So. You have called me. Choose your battle, little king. I will be waiting beneath it.',
  'I hear your drums from the deep. March out, and I will meet you on the field.',
  'Persia, Rome, it makes no difference. Every army I find, I eat.',
  'Go on. Pick a battlefield. I have already dug my way under it.',
  'Ah, a fresh recruit. You will taste of barley and bad decisions.',
  'The war can wait. I cannot. I am VERY hungry, and VERY bronze.',
  'You have awakened the crab. There is no un-awakening the crab.',
  'The oracle told you not to press that button. The oracle is never clear, but she was clear about that.',
  'I am not a statue. Statues do not do THIS.',
  'A giant bronze enemy crab has noticed you. Look for its heel. Good luck with that.',
];

/**
 * Once in a long while a crab comes up who recites this instead, a box at a time. It brags in the manner of an old sailors' toast,
 * but the verses are made up for this game. It starts on the most famous first line there is, and thinks better of it.
 */
export const CRAB_BALLAD = [
  'Sing, goddess, of the anger of...\nwho? HIM?\n... err never mind',
  'Sit down, little soldier, and put down your spear.\nThis is MY epic. It is long. You stay here.\nI was poured in a mountain, all glowing and hot,\nby a god with a limp and a very large pot.',
  'He gave me ten legs and he hung on two claws.\nHe stepped back to look, and he waited. Applause!\nHe gave me a crest, for a king ought to shine.\nThe horse had objections. The crest is still mine.',
  'I walked around Crete before breakfast, for fun.\nI threw rocks at the ships till I had hit every one.\nI have arm-wrestled Titans. I let the big one win.\nHe was holding the sky up. It would have fallen in.',
  'The sirens once sang to me. I sang along.\nThey have moved to the country. They gave up on song.\nA hydra once fought me, with nine heads in all.\nI have only the one, and it won every brawl.',
  'A hero once came with a sword and a plan.\nHe had read of my heel. He was that sort of man.\nHe tried number one, and he tried number two.\nHe got up to seven. I stepped on him, too.',
  'They ask how I walk. It is simple, you see:\na god moves my leg, and then looks up at me,\nand then moves it again, and again, bit by bit.\nIt took him all summer. I am proud of it.',
  'The ladies all sigh when I gleam on the strand.\nI once danced with a statue. I came off with her hand.\nI am gentle, and polished, and single, and clean,\nwith the prettiest lasers that Greece has ever seen.',
  'So drink to the crab, boys, unwatered and neat,\nto the claw, to the crest, to the ten bronze feet,\nand if somebody asks you how large I was, say:\nHE WAS NOT SMALL AT ALL. HE WAS JUST FAR AWAY.',
];

/** What it says when it has wiped out the army, one picked at random. */
export const CRAB_TRIUMPH = [
  'The army is GONE. I will now stand very still and be admired.',
  'VENI. VIDI. VICI. Lateraliter. That is "sideways," for those of you who did not finish school.',
  'Silence at last. The field is mine. Back to the deep I go... until your drums wake me again.',
  'No more drums. No more trumpets. Only the sound of the tide, and one very full crab.',
  'History will forget your names. It will remember mine. It will remember CLAW.',
  'First place, second place, I do not care. I am BRONZE. I won.',
  'A fine battle. Delicious, even. Do call again.',
  'Let that be a lesson. Next time, wipe your sandals before you fight on my roof.',
  'A lobster could not have done that. Write it down. Carve it in STONE.',
  'Ten heels. You tried NONE of them. I am almost disappointed.',
  'And the crab lived happily ever after. That is the end of the epic. Clap.',
];

/** How it goes when it dies, one picked at random. */
export const CRAB_DYING = [
  'Impossible... I was... the giant... bronze... enemy... crab...',
  'You... fought together... I did not... plan for that...',
  'Not... the heel... how did you know... which heel...',
  'Tell the lobsters... I died... with my crest... on...',
  'I will... return... in a sequel... they always... make a sequel...',
  'Do not... melt me... into... spoons...',
  'Everything that has a beginning... has an end... even bronze...',
  'The warranty... it ran out... YESTERDAY...',
  'Tell Hephaestus... the left hind leg... always squeaked...',
  'So... stiff... somebody... move me... one more... picture...',
  'Killed... by people... who never once said... please...',
  'Put me... in a museum... NOT... in the basement...',
];

/** The giant crab's life story for its own page: a different one each time the page is opened. */
export const CRAB_BIOS: string[][] = [
  [
    'Cast, by its own account, "by a god, in one pour, on a good day." The god has not confirmed the day.',
    'Educated privately, which is to say not at all. It left school at an early age, taking the school with it.',
    'First sighted off Crete by a fisherman, who told his village, and was asked how much wine he had taken to sea. He had taken none. He started that evening.',
    'It has since appeared at most of the great battles of the age, on no fixed side. Asked its politics, it replied that all kings are equal, and that some have more garlic on them.',
  ],
  [
    'A crab of the old school: hard on the outside, hard on the inside, and bronze all the way through.',
    'It is said to be a cousin of Talos, the man of bronze who guarded Crete, and died of one weak spot at the ankle. The crab does not speak of him, except to say that TEN ankles is just good planning.',
    'It once came ashore at Athens and asked the way to the sea. A philosopher asked it what it meant by "sea." It has disliked philosophy ever since, and there is one philosopher fewer.',
    'It keeps a list of everyone who has offended it. The list is carved on a cliff, and the cliff is nearly full.',
  ],
  [
    'Of uncertain age. A priest who tried to count the hammer marks on its shell gave up at four thousand, saying that he had left something on the altar, and has not been seen since.',
    'It speaks Greek, Latin, Persian and Punic, all of them rudely. Its grammar was learned from rowers, and it shows.',
    'Its way of walking, a little at a time, with a stop after every step, has been called majestic by those far away, and worse things by those who were not.',
    'It once applied to be a lobster. The mold had been broken. It has not been the same since.',
  ],
  [
    'The creature first came to public notice at a wedding on Rhodes, where it ate the feast, the altar and, by some accounts, the groom\'s side.',
    'The Rhodians later built a bronze giant of their own beside their harbor. The crab maintains that this was an apology.',
    'A distinguished officer once wished it good day. The crab has not forgotten. Neither has the officer, who now takes his meals standing up.',
    'It wishes it known that it is not a lobster, and that the next poet to say so will be visited.',
  ],
  [
    'Crustacean, warrior, work of art. It rises from the earth whenever someone presses Get crabby, which it regards as an invitation and will not be told otherwise.',
    'It has no quarrel with the kings of the east, nor with the cities of the west. It has a quarrel with everyone in between, and that is everyone.',
    'Its one known weakness is its heel. Nobody has lived to say which.',
    'It polishes itself every morning with a legion.',
  ],
];

/** The giant crab's love life, for its own page: one picked at random. */
export const CRAB_HEARTS = [
  "Relationship status: it's complicated. Engaged to a lighthouse in Egypt, which has not been told.",
  'Relationship status: in a relationship with a reef. They are taking things slowly. She has been taking them slowly since the Flood.',
  'Relationship status: widowed, eleven times. It does not wish to discuss the circumstances, and it is not asked twice.',
  'Relationship status: single. It describes itself as "loyal, ambitious, and enormous." Those who answered have described it as "the last thing I saw."',
  'Relationship status: seeing a statue. She is marble, and rather cold, but a wonderful listener.',
  'Relationship status: courting a trireme, by letter. Her replies are thought to have been written by the rowers.',
  'Relationship status: very fishy.',
  'Relationship status: seeing a lobster. Her parents disapprove. So does everyone who has met either of them.',
];

/** This crab, whole. */
export const BRONZE_CRAB: CrabFacts = {
  eras: ['asia'],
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
