// The giant enemy crab of Caesar's wars: the senator of the war with Hannibal (crabRome.ts), who is still in office. What it says of Hannibal, his
// elephants and Carthage is left out here, and it has a few things to say of Gaul. Every line is made up.

import type { CrabFacts } from '@core/ui/crabFacts';
import { ROMAN_CRAB } from './crabRome';

/** What belongs to the other war. */
const OLD_WAR = /hannibal|carthag|elephant|\balps\b|fabius|africanus|both of your consuls|hundred and thirty|maniple|triarii|velites|sacred chickens would/i;

const kept = <T>(lines: readonly T[]): T[] => lines.filter((l) => !OLD_WAR.test(JSON.stringify(l)));

export const GALLIC_CRAB: CrabFacts = {
  ...ROMAN_CRAB,
  eras: ['gaul'],
  CRAB_NAME: 'Giant Enemy Crab Proconsul',
  CRAB_UNITS: [...kept(ROMAN_CRAB.CRAB_UNITS), 'Tenth Cohort, Going Left', 'The Wagon Eaters', 'Auxiliaries of the Estuary'],
  CRAB_COMMANDERS: [...kept(ROMAN_CRAB.CRAB_COMMANDERS), ['Crabivius', 'Chief of the Low Tide']],
  CRAB_RISING: [
    ...kept(ROMAN_CRAB.CRAB_RISING),
    'All Gaul is divided into three parts: starter, main and dessert.',
    'I have come to protect you from each other. It is purely defensive. OPEN WIDE.',
    'Who parked a wagon on my ceiling? You will be hearing from the Senate. I am the Senate.',
  ],
  CRAB_LINES: [
    ...kept(ROMAN_CRAB.CRAB_LINES),
    'I speak of myself in the third person, too. The crab is hungry. The crab is NEVER not hungry.',
    'I am also writing a book about this. It is short. You are in chapter one. You are not in chapter two.',
    'You burned your own houses before you left? I respect that. I ate mine.',
    'Your horn has the head of a pig on it. Mine is just a head. It is louder.',
    'You may cross my province. Come back in two weeks for your answer. The answer is SNIP.',
    'A wall nineteen miles long! For me? I went under it. It took me a morning.',
    'You move your whole people with their wagons. I move with my house ON. Think about it.',
    'I have pacified the wagons. There are no more wagons.',
  ],
  CRAB_WARNINGS: [...kept(ROMAN_CRAB.CRAB_WARNINGS), 'Rome, Gaul, it is all one to me. It is all one COURSE.'],
  CRAB_TRIUMPH: [...kept(ROMAN_CRAB.CRAB_TRIUMPH), 'Send word to Rome: we won. Send word to Gaul: we won. I am "we."'],
  CRAB_BIOS: [
    ROMAN_CRAB.CRAB_BIOS[1],
    [
      'Senator, orator, crustacean. It rises whenever someone presses Get crabby, which it regards as a vote.',
      'It asked for Gaul as its province, and was given it by a majority of those who were still in the room.',
      'It proposed a law against garlic. The law was passed without a debate, or survivors.',
      'It dictates its memoirs to four secretaries at once. It gets through a good many secretaries.',
    ],
  ],
  COMMANDER_CRAB_LINES: [
    ...kept(ROMAN_CRAB.COMMANDER_CRAB_LINES),
    'We came all this way to get away from Germans. Nobody said anything about THAT.',
    'Leave the wagons. LEAVE THE WAGONS.',
  ],
};
