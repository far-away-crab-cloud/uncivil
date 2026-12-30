// What the generals of this war are like, for the computer that plays them and for their pages on the People screen: every trait from 1 to 5
// (src/engine/manner.ts says what each level does). A battle names the general of each side in `chief`. They are judged by the battles they are in
// here, and what each is judged by stands above him, with what was read for it: mostly articles of the English Wikipedia. A trait it says nothing
// about has its middle level, 3, or 1 for reserve and confidence. Of whom nothing is told that shows how he led, nobody has been rated.

import type { Levels } from '@core/engine/manner';

export const MANNERS: Record<string, Levels> = {
  // He thought that the enemy was twice as many as he was, sent his corps in at Antietam one after the other, and never sent the last of them.
  mcclellan: { sees: 1, timing: 1, courage: 2, tenacity: 3, odds: 5, patience: 4, losses: 2, reserve: 4, confidence: 1 },
  // He attacked at Atlanta as soon as he had the army, and at Franklin over two miles of open field without waiting for his guns.
  hood: { sees: 2, timing: 1, courage: 5, tenacity: 5, odds: 1, patience: 2, losses: 5, reserve: 1, confidence: 1 },
  // Moved to Sumter on his own account, and spared his gunners and his powder (Fort Sumter).
  anderson: { sees: 4, timing: 3, courage: 4, tenacity: 4, odds: 4, patience: 3, losses: 3, reserve: 1, confidence: 1 },
  // Marched because he was pressed to, against his own better judgment, waited two days at Centreville, was late around the flank, and sent in about half of his army (First Battle of Bull Run).
  mcdowell: { sees: 2, timing: 2, courage: 3, tenacity: 3, odds: 3, patience: 3, losses: 3, reserve: 3, confidence: 1 },
  // Attacked twice his number, and was killed leading a charge (Battle of Wilson's Creek).
  lyon: { sees: 2, timing: 3, courage: 5, tenacity: 4, odds: 1, patience: 2, losses: 4, reserve: 1, confidence: 2 },
  // Was surprised at Donelson and Shiloh and stayed, didn't wait for Banks, and took Lee for beaten before Cold Harbor (Fort Donelson, Shiloh, Vicksburg campaign, Overland Campaign).
  grant: { sees: 3, timing: 3, courage: 4, tenacity: 5, odds: 2, patience: 2, losses: 5, reserve: 1, confidence: 3 },
  // Held at Pea Ridge when others would have gone, misread the retreat, and led a battery to the front at Westport (Pea Ridge, Westport).
  curtis: { sees: 2, timing: 4, courage: 4, tenacity: 3, odds: 2, patience: 3, losses: 3, reserve: 2, confidence: 2 },
  // Fought on with his ship aground (Battle of Hampton Roads).
  vanbrunt: { sees: 3, timing: 3, courage: 3, tenacity: 4, odds: 3, patience: 3, losses: 3, reserve: 1, confidence: 1 },
  // Split his few men in two, and attacked and held on for hours (Battle of Glorieta Pass).
  slough: { sees: 2, timing: 3, courage: 3, tenacity: 3, odds: 2, patience: 2, losses: 4, reserve: 1, confidence: 1 },
  // Was sure that Jackson was running, wouldn't wait or withdraw, and attacked in pieces (Second Battle of Bull Run).
  pope: { sees: 1, timing: 2, courage: 2, tenacity: 4, odds: 1, patience: 1, losses: 4, reserve: 2, confidence: 5 },
  // Took his own ship to the head of the line through the torpedoes (Capture of New Orleans, Battle of Mobile Bay).
  farragut: { sees: 4, timing: 3, courage: 4, tenacity: 4, odds: 2, patience: 3, losses: 3, reserve: 1, confidence: 1 },
  // Was caught at anchor without steam (Battle of Plum Point Bend, First Battle of Memphis).
  chdavis: { sees: 2, timing: 2, courage: 3, tenacity: 3, odds: 3, patience: 3, losses: 3, reserve: 1, confidence: 1 },
  // Left Winchester late, and threw his men at Port Hudson piece by piece (First Battle of Winchester, Siege of Port Hudson).
  banks: { sees: 2, timing: 2, courage: 3, tenacity: 4, odds: 3, patience: 3, losses: 4, reserve: 1, confidence: 4 },
  // Held all afternoon with two divisions in hand (Battle of Gaines's Mill, Battle of Malvern Hill).
  porter: { sees: 3, timing: 3, courage: 3, tenacity: 4, odds: 3, patience: 3, losses: 3, reserve: 3, confidence: 1 },
  // Rode his lines under fire at Stones River and stayed, and was misled by a false report at Chickamauga (Battle of Stones River, Battle of Chickamauga).
  rosecrans: { sees: 2, timing: 2, courage: 4, tenacity: 4, odds: 4, patience: 3, losses: 3, reserve: 1, confidence: 1 },
  // Put off his attack for a day, and didn't know that a battle was being fought (Battle of Perryville).
  buell: { sees: 2, timing: 2, courage: 3, tenacity: 2, odds: 4, patience: 4, losses: 1, reserve: 5, confidence: 1 },
  // Marched for days, attacked alone, and again after he had been thrown back (Battle of Prairie Grove).
  herron: { sees: 2, timing: 2, courage: 3, tenacity: 4, odds: 2, patience: 2, losses: 4, reserve: 1, confidence: 3 },
  // Sent brigade after brigade up Marye's Heights until dark (Battle of Fredericksburg).
  burnside: { sees: 2, timing: 2, courage: 2, tenacity: 2, odds: 3, patience: 3, losses: 5, reserve: 3, confidence: 3 },
  // Would not surrender, and died blowing up his own ship (Battle of Galveston).
  renshaw: { sees: 3, timing: 3, courage: 5, tenacity: 4, odds: 3, patience: 3, losses: 3, reserve: 1, confidence: 1 },
  // Stopped when he had the better of it, wouldn't hear of the danger to his flank, and never used a third of his army (Battle of Chancellorsville).
  hooker: { sees: 2, timing: 2, courage: 3, tenacity: 2, odds: 4, patience: 3, losses: 2, reserve: 4, confidence: 4 },
  // Surprised Stuart at dawn, and took him for weaker than he was (Battle of Brandy Station).
  pleasonton: { sees: 2, timing: 3, courage: 3, tenacity: 3, odds: 2, patience: 3, losses: 3, reserve: 1, confidence: 4 },
  // Foresaw where the third day's attack would come, and wouldn't risk one of his own after it (Battle of Gettysburg).
  meade: { sees: 4, timing: 3, courage: 3, tenacity: 4, odds: 4, patience: 3, losses: 3, reserve: 1, confidence: 1 },
  // Shelled the fort all day, and stormed it again the way that had failed (Second Battle of Fort Wagner).
  gillmore: { sees: 3, timing: 3, courage: 3, tenacity: 3, odds: 3, patience: 3, losses: 4, reserve: 3, confidence: 1 },
  // Took an army for militia, and sent his men in piece by piece (Battle of Olustee).
  seymour: { sees: 1, timing: 2, courage: 3, tenacity: 2, odds: 2, patience: 2, losses: 3, reserve: 1, confidence: 4 },
  // Was caught with his men still coming up (Battle of New Market).
  sigel: { sees: 2, timing: 2, courage: 3, tenacity: 2, odds: 3, patience: 3, losses: 3, reserve: 1, confidence: 1 },
  // Went around, again and again, and once straight at Kennesaw (Atlanta campaign).
  sherman: { sees: 3, timing: 3, courage: 3, tenacity: 4, odds: 4, patience: 3, losses: 3, reserve: 2, confidence: 2 },
  // Stood before an almost empty city, and waited for morning (Second Battle of Petersburg).
  wfsmith: { sees: 2, timing: 1, courage: 3, tenacity: 3, odds: 4, patience: 4, losses: 3, reserve: 1, confidence: 1 },
  // Stood against twice his number to win a day (Battle of Monocacy).
  lewwallace: { sees: 4, timing: 3, courage: 3, tenacity: 4, odds: 3, patience: 3, losses: 3, reserve: 1, confidence: 1 },
  // Turned a beaten army around, and then waited until all was ready (Battle of Cedar Creek, Third Battle of Winchester).
  sheridan: { sees: 3, timing: 4, courage: 4, tenacity: 4, odds: 4, patience: 3, losses: 3, reserve: 3, confidence: 2 },
  // Didn't believe that Hood would attack, and held when he did (Battle of Franklin).
  schofield: { sees: 2, timing: 3, courage: 3, tenacity: 4, odds: 3, patience: 3, losses: 3, reserve: 1, confidence: 1 },
  // Would not be hurried, by Hood, the ice or Grant (Battle of Nashville).
  thomas: { sees: 4, timing: 4, courage: 3, tenacity: 3, odds: 4, patience: 5, losses: 3, reserve: 3, confidence: 1 },
  // Saw that the fort could be stormed, went in himself, and kept at it into the night (Second Battle of Fort Fisher).
  ahterry: { sees: 4, timing: 4, courage: 4, tenacity: 3, odds: 3, patience: 3, losses: 4, reserve: 3, confidence: 1 },
  // Took an army for some cavalry, and sent one division to brush it aside (Battle of Bentonville).
  slocum: { sees: 1, timing: 2, courage: 3, tenacity: 3, odds: 2, patience: 3, losses: 3, reserve: 1, confidence: 3 },
  // Saw where the blow would fall at Petersburg, held against many times his number, and gave up a line in time (Second Battle of Petersburg).
  beauregard: { sees: 4, timing: 3, courage: 3, tenacity: 4, odds: 3, patience: 3, losses: 2, reserve: 1, confidence: 1 },
  // Saw that he had to beat them one at a time (Battle of Westport).
  price: { sees: 4, timing: 3, courage: 3, tenacity: 3, odds: 3, patience: 3, losses: 3, reserve: 1, confidence: 1 },
  // Sent his men away and gave up the fort after an hour or so (Battle of Fort Henry).
  tilghman: { sees: 2, timing: 2, courage: 3, tenacity: 2, odds: 3, patience: 3, losses: 2, reserve: 1, confidence: 1 },
  // Had opened the road, and went back into the fort (Battle of Fort Donelson).
  floyd: { sees: 2, timing: 1, courage: 3, tenacity: 2, odds: 4, patience: 3, losses: 2, reserve: 1, confidence: 4 },
  // Went around Curtis without his supply trains, and had to leave when the ammunition ran out (Battle of Pea Ridge).
  vandorn: { sees: 3, timing: 2, courage: 3, tenacity: 2, odds: 2, patience: 3, losses: 2, reserve: 2, confidence: 1 },
  // Fought from the open deck, and was wounded in both of his battles (Franklin Buchanan).
  buchanan: { sees: 3, timing: 3, courage: 5, tenacity: 3, odds: 3, patience: 3, losses: 3, reserve: 1, confidence: 1 },
  // Attacked before Buell could come up, over Beauregard's objections, and died at the front (Albert Sidney Johnston).
  asjohnston: { sees: 3, timing: 3, courage: 5, tenacity: 4, odds: 2, patience: 2, losses: 4, reserve: 1, confidence: 4 },
  // Ran at ironclads in river steamers, and drew off when their guns told (Battle of Plum Point Bend).
  jemontgomery: { sees: 3, timing: 3, courage: 3, tenacity: 3, odds: 2, patience: 2, losses: 2, reserve: 1, confidence: 4 },
  // Got behind Pope, and held until the army was there (Stonewall Jackson).
  jackson: { sees: 4, timing: 4, courage: 3, tenacity: 4, odds: 2, patience: 4, losses: 3, reserve: 1, confidence: 1 },
  // Gave ground rather than fight at a disadvantage, and struck when the enemy was divided (Joseph E. Johnston).
  johnston: { sees: 3, timing: 2, courage: 3, tenacity: 3, odds: 4, patience: 5, losses: 1, reserve: 3, confidence: 1 },
  // Divided a smaller army in front of a larger one, and couldn't be talked out of the third day at Gettysburg (Robert E. Lee).
  relee: { sees: 4, timing: 4, courage: 3, tenacity: 5, odds: 1, patience: 2, losses: 4, reserve: 1, confidence: 3 },
  // Couldn't tell whether he had won, and held men back who were wanted (Battle of Chickamauga, Braxton Bragg).
  bragg: { sees: 2, timing: 2, courage: 3, tenacity: 2, odds: 3, patience: 3, losses: 4, reserve: 3, confidence: 1 },
  // Marched out to attack, and then waited on a hill to be attacked (Battle of Prairie Grove).
  hindman: { sees: 2, timing: 2, courage: 3, tenacity: 3, odds: 3, patience: 3, losses: 2, reserve: 1, confidence: 3 },
  // Marched one way and then the other, and didn't know who was on his flank (Battle of Champion Hill).
  pemberton: { sees: 2, timing: 2, courage: 3, tenacity: 2, odds: 3, patience: 3, losses: 2, reserve: 1, confidence: 1 },
  // Made a fortress of the place, and wouldn't give it up while Vicksburg stood (Siege of Port Hudson).
  gardner: { sees: 3, timing: 3, courage: 3, tenacity: 4, odds: 3, patience: 3, losses: 3, reserve: 1, confidence: 1 },
  // Was surprised twice in one morning (Battle of Brandy Station).
  stuart: { sees: 2, timing: 2, courage: 3, tenacity: 3, odds: 3, patience: 3, losses: 3, reserve: 1, confidence: 3 },
  // Led men back to a bastion that was lost (Second Battle of Fort Wagner).
  taliaferro: { sees: 3, timing: 4, courage: 4, tenacity: 4, odds: 3, patience: 3, losses: 3, reserve: 1, confidence: 1 },
  // Waited for more men, and then took the ditch for a small thing (Battle of Fort Sanders).
  longstreet: { sees: 2, timing: 2, courage: 3, tenacity: 3, odds: 3, patience: 4, losses: 3, reserve: 1, confidence: 4 },
  // Meant to lure the enemy into his works, and sent in his last men in the open woods instead (Battle of Olustee).
  finegan: { sees: 3, timing: 2, courage: 3, tenacity: 3, odds: 3, patience: 3, losses: 3, reserve: 1, confidence: 1 },
  // Went for Sigel rather than wait for him, and put in the cadets when his line had a hole (Battle of New Market).
  breckinridge: { sees: 4, timing: 3, courage: 3, tenacity: 4, odds: 2, patience: 3, losses: 3, reserve: 2, confidence: 1 },
  // Surprised an army twice as large at dawn, and stopped when it was half beaten (Battle of Cedar Creek).
  early: { sees: 2, timing: 2, courage: 3, tenacity: 3, odds: 2, patience: 3, losses: 3, reserve: 1, confidence: 4 },
  // Gathered even the sick for a last charge, and was shot at the head of it (Second Battle of Fort Fisher).
  wlamb: { sees: 3, timing: 3, courage: 4, tenacity: 4, odds: 3, patience: 3, losses: 3, reserve: 1, confidence: 1 },
  // Was at lunch when the attack came (Battle of Five Forks).
  pickett: { sees: 2, timing: 2, courage: 3, tenacity: 3, odds: 3, patience: 3, losses: 3, reserve: 2, confidence: 4 },
};
