// The moving pictures that open the campaigns (src/ui/interlude.ts): what has happened, and who is on the road.
//
// Sources: Plutarch, Alexander 8 (Aristotle, and the Iliad under the pillow with the dagger) and 15 (food for thirty days, after Duris); Polybius 3.56 (the fifteen days in the Alps, and how many came down) and
// 3.42 (the thirty-seven elephants); Caesar, Gallic War 1.1 and 1.5 (the three parts, and the burned villages), 1.29 (the 368,000) and 6.14 (the twenty years of the druids).

import { line, mixed, ride, type Shot } from '@core/ui/storyShots';

export const OPENINGS: Record<string, Shot[]> = {
  alexander: [
    { place: 'greece', text: 'Macedonia, 338 BC. The cities of Greece think of it as a country of shepherds. King Philip has given the shepherds spears eighteen feet long, and has made them drill all year.', columns: [line(1, 9, 'macedon/pike')] },
    { place: 'greece', text: 'His son Alexander is eighteen. His teacher was Aristotle, and he sleeps with Homer\'s Iliad under his pillow, beside a dagger.', columns: [ride(1, 4, 'macedon/lancer')], with: ['night'] },
    { place: 'persia', text: 'Far to the east lies the richest empire in the world. The Great King of Persia has never had to pay much attention to Macedonia.', columns: [line(-1, 7, 'persia/archer')] },
  ],
  darius: [
    { place: 'persia', text: 'The Great King of Persia rules from the Aegean Sea to the Indus. When he needs Greeks to fight for him, he pays other Greeks.', columns: [line(1, 7, 'persia/archer')] },
    { place: 'greece', text: 'In Greece, in 338 BC, King Philip of Macedon is taking one city after another. Athens and Thebes, who cannot stand each other, are about to stand together.', columns: [line(-1, 9, 'persia/hoplite')] },
    { place: 'greece', text: 'Philip has a son. In four years he will cross over to Asia with some forty thousand men and, one historian says, food for thirty days.', columns: [mixed(1, ['macedon/lancer', 2], null, ['macedon/pike', 6])] },
  ],
  rome: [
    { place: 'rome', text: 'Rome, 218 BC. It has beaten Carthage once already, taken Sicily and then Sardinia, and sent Carthage the bill.', columns: [line(1, 9, 'rome/legion')] },
    { place: 'alps', text: 'Carthage has a general in Spain named Hannibal. The Romans mean to fight him there. So he comes to Italy instead, over the Alps, with elephants.', columns: [line(1, 3, 'carthage/elephant', { gap: 50, speed: 14 })], with: ['snow'] },
    { place: 'rome', text: 'Consul Sempronius is called back from Sicily with his army. His year in office is nearly over, and he would like to win something first.', columns: [mixed(-1, ['rome/lancer', 1], null, ['rome/legion', 8])] },
  ],
  carthage: [
    { place: 'alps', text: 'Autumn, 218 BC. Hannibal has marched from Spain with an army and thirty-seven elephants. Between him and Italy are the Alps, and it has begun to snow.', columns: [line(1, 3, 'carthage/elephant', { gap: 50, speed: 14 })], with: ['snow'] },
    { place: 'alps', text: 'It takes them fifteen days. About twenty-six thousand men come down on the other side, a good deal fewer than went up.', columns: [line(1, 8, 'carthage/guard')], with: ['snow'] },
    { place: 'gaul', text: 'The Gauls of northern Italy have been fighting Rome for years. They look at Hannibal\'s army, and then at his elephants, and many of them join.', columns: [mixed(1, ['carthage/elephant', 1], null, ['carthage/warband', 7])] },
  ],
  caesar: [
    { place: 'rome', text: 'Rome, 58 BC. Gaius Julius Caesar was consul last year, and some people would like to take him to court for it. A governor cannot be taken to court. He has become a governor.', columns: [line(1, 7, 'caesar/cohort')] },
    { place: 'legion-camp', text: 'He has the Roman part of Gaul, a great many debts, and four legions. What he still needs is somebody to defend it against.', columns: [line(1, 9, 'caesar/cohort')] },
    { place: 'gaul', text: 'The Helvetii have burned their own villages, packed food for three months, and set out for the other side of Gaul. They only want to pass.', columns: [line(-1, 8, 'gaul/warband')], with: ['fire'] },
  ],
  gaul: [
    { place: 'gaul', text: 'Caesar\'s book will begin by dividing Gaul into three parts. The people who live there have divided it into a good many more.', columns: [line(1, 7, 'gaul/warband')] },
    { place: 'gaul', text: 'They have towns, gold, good roads, and druids who study for twenty years. What they have hardly ever had is an agreement.', columns: [line(1, 4, 'gaul/warband'), line(-1, 4, 'gaul/warband', { y: 172 })] },
    { place: 'legion-camp', text: 'In 58 BC a whole people sets out for the west with its wagons: 368,000 of them, by Caesar\'s count. He is on his way to stop them, and is not planning to go home again.', columns: [line(1, 9, 'caesar/cohort')] },
  ],
  die: [
    { place: 'gaul', text: 'January, 49 BC. Caesar has conquered Gaul, and his time as its governor is up. The Senate wants him to send his army home and come to Rome by himself. There are some people there who would like to see him in court.', columns: [line(1, 9, 'caesar/cohort')] },
    { place: 'legion-camp', text: 'A small river called the Rubicon is the edge of his province. To bring an army over it is treason. He stops for a while to think about it. Then he says that the die is cast, and gets his feet wet.', columns: [line(1, 8, 'caesar/cohort')] },
    { place: 'rome', text: 'Most of the Senate leaves Rome in such a hurry that it forgets the treasury. Pompey the Great has taken it over the sea to Greece, where he is collecting another army. The Senate, that is. Caesar has the treasury.', columns: [line(-1, 7, 'pompey/cohort')] },
  ],
  'best-men': [
    { place: 'rome', text: 'Rome, 49 BC. Pompey the Great has been the first man in the city for twenty years. Caesar was his father-in-law once, and his friend. Now Caesar is coming home from Gaul, and has brought his army.', columns: [line(-1, 8, 'pompey/cohort')] },
    { place: 'rome', text: 'The best people in Rome, who call themselves the Best Men, are all on his side. They follow him to Greece, with their servants, their silver and their advice.', columns: [mixed(-1, ['pompey/lancer', 1], null, ['pompey/cohort', 6])] },
    { place: 'legion-camp', text: 'He has nine legions, all the ships, and the kings of the East. He only has to wait until Caesar is hungry. He is good at waiting. Nobody else in his camp is.', columns: [line(-1, 9, 'pompey/cohort')] },
  ],
};
export const HANDOVERS: Record<string, Shot> = {};
