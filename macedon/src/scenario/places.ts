// The places of the Places screen: what the maps of the battles name, with a few words on each and a page to read more.
import { BATTLES, TUTORIAL } from './index';

export interface Place {
  id: string;
  name: string;
  where: string;
  about: string;
  wikipedia: string;
  /** Whether that article is about the place itself, and not about the battle. */
  own: boolean;
  /** The battles whose maps name it, and every name they have for it. */
  battles: { id: string; title: string; date: string; labels: string[] }[];
}

const PLACES: { id: string; name: string; where: string; about: string; page: string; own: boolean; on: string }[] = [
  {
    id: 'trebia', name: 'The river Trebia', where: 'It comes down from the Apennines to the Po, just west of Piacenza', on: 'trebia-218bc',
    about: 'A wide bed of stones with a little water in it for most of the year, and a great deal after rain. The Romans waded it at dawn, in December. It is argued to this day on which side of it the battle was. French and Russian armies fought on the same river in 1799.',
    page: 'Trebbia', own: true,
  },
  {
    id: 'the-stream-bed', name: 'The stream bed', where: 'On the plain between the two camps', on: 'trebia-218bc',
    about: 'Hannibal found it himself: a small stream with steep banks, overgrown with thorns. He let his brother Mago choose a hundred horsemen and a hundred foot, and had each of them choose nine more like himself. The Romans looked for ambushes in woods.',
    page: 'Battle_of_the_Trebia', own: false,
  },
  {
    id: 'the-road-to-placentia', name: 'The road to Placentia', where: 'Now Piacenza, on the Po', on: 'trebia-218bc',
    about: 'Placentia was a Roman colony half a year old, with 6,000 settlers, and the Gauls had already driven them out of their fields once. It kept its walls through the whole war.',
    page: 'Piacenza', own: false,
  },
  {
    id: 'trasimene', name: 'Lake Trasimene', where: 'In Umbria, west of Perugia', on: 'trasimene-217bc',
    about: 'The largest lake of the Italian peninsula, and only some twenty feet deep. No river runs out of it, so its shore has moved in and out, and nobody is certain where the road ran in 217 BC. A stream on the north side is called Sanguineto, for the blood.',
    page: 'Lake_Trasimeno', own: true,
  },
  {
    id: 'the-way-in', name: 'The way in', where: 'By Borghetto, where the hills come down to the water', on: 'trasimene-217bc',
    about: 'A narrow place between the hills and the lake. Hannibal left it open and unwatched until the last Roman was through, and then sent his horse to close it.',
    page: 'Battle_of_Lake_Trasimene', own: false,
  },
  {
    id: 'hannibals-hill', name: "Hannibal's hill", where: 'At the far end of the shore, by Tuoro', on: 'trasimene-217bc',
    about: 'He put his camp here in plain sight, across the road, with the Libyans and Spaniards. The Romans marched toward the camp that they could see.',
    page: 'Tuoro_sul_Trasimeno', own: false,
  },
  {
    id: 'syracuse', name: 'The sea wall', where: 'Achradina, on the east side of Syracuse, Sicily', on: 'syracuse-213bc',
    about: 'The wall of the city along the open sea, where Marcellus came with his ships. The story that Archimedes set fire to the fleet with mirrors is told only centuries later.',
    page: 'Syracuse,_Sicily', own: true,
  },
  {
    id: 'the-hexapylon', name: 'The Hexapylon', where: 'The gate on the north side, on the road to Leontini', on: 'syracuse-213bc',
    about: 'The name means six gates. A year later a thousand picked men climbed the wall near here at night, walked along it to this gate, and opened it from inside.',
    page: 'Siege_of_Syracuse', own: false,
  },
  {
    id: 'epipolae', name: 'Epipolae', where: 'The heights above the city', on: 'syracuse-213bc',
    about: 'The empty high ground behind the city, which a tyrant had walled in two hundred years before, some seventeen miles of wall. Its fort, the Euryalus, is still there.',
    page: 'Epipolae', own: false,
  },
  {
    id: 'the-market', name: 'The market', where: 'In Achradina', on: 'syracuse-213bc',
    about: 'The great square of the largest quarter, with colonnades round it, a town hall and a temple of Zeus, as Cicero describes it 140 years later, when he was there to find out what a Roman governor had stolen.',
    page: 'Syracuse,_Sicily', own: false,
  },
  {
    id: 'metaurus', name: 'The river Metaurus', where: 'In the Marche; it comes to the Adriatic by Fano', on: 'metaurus-207bc',
    about: 'It winds between steep banks, and Hasdrubal followed it all night and always came out at the same river. Nobody knows which bend the battle was at. The road along it through the mountains is the one that Consul Flaminius had built.',
    page: 'Metauro', own: true,
  },
  {
    id: 'the-hill-of-the-gauls', name: 'The hill of the Gauls', where: "On Hasdrubal's left", on: 'metaurus-207bc',
    about: 'It was so steep that the Gauls on it and Nero in front of it could not get at each other. Hasdrubal had put them there because he trusted them least. When all was over they had hardly fought.',
    page: 'Battle_of_the_Metaurus', own: false,
  },
  {
    id: 'hasdrubals-camp-metaurus', name: "Hasdrubal's camp", where: 'On the bank of the Metaurus', on: 'metaurus-207bc',
    about: 'He had meant to spend no more time here than it took to find a ford. The Romans found many of the Gauls asleep on their straw, and prisoners worth more than 300 talents.',
    page: 'Battle_of_the_Metaurus', own: false,
  },
  {
    id: 'cannae', name: 'The plain of Cannae', where: 'By the river Ofanto in Apulia, not far from Barletta', on: 'cannae-216bc',
    about: 'Hannibal had taken the hill of Cannae for the grain that the Romans kept there. The plain below it is flat and without trees, which suited his horsemen. There is a museum on the hill now, and a column on the edge of it that looks out over the field.',
    page: 'Cannae', own: true,
  },
  {
    id: 'the-aufidus', name: 'The river Aufidus', where: 'Now the Ofanto, between Apulia and the sea', on: 'cannae-216bc',
    about: 'The Romans had a camp on each side of it, and crossed it on the morning of the battle. It has changed its bed since, so that it is argued to this day on which bank the armies stood.',
    page: 'Ofanto', own: false,
  },
  {
    id: 'hannibals-standard', name: "Hannibal's standard", where: 'Behind the middle of the line', on: 'cannae-216bc',
    about: 'What the Romans had to get through to. Hannibal stood with his weakest men, the Celts and Spaniards in the middle, because everything hung on how slowly they went back. The standard itself is this game\'s.',
    page: 'Battle_of_Cannae', own: false,
  },
  {
    id: 'ilipa', name: 'The plain of Ilipa', where: 'By the Guadalquivir, a little upstream of Seville', on: 'ilipa-206bc',
    about: 'A town at the last ford of the river that the Romans called the Baetis. Ships came up as far as this. It is usually put at Alcalá del Río, and the field somewhere near it. Livy calls the place Silpia, and nobody else does.',
    page: 'Alcalá_del_Río', own: true,
  },
  {
    id: 'hasdrubals-camp', name: "Hasdrubal's camp", where: 'Under the hills at the edge of the plain', on: 'ilipa-206bc',
    about: 'Hasdrubal son of Gesco put it there to have the hills at his back and level ground in front, for the elephants. The Romans were about to take it when the storm broke.',
    page: 'Battle_of_Ilipa', own: false,
  },
  {
    id: 'the-roman-camp', name: 'The Roman camp', where: 'On low hills across the plain', on: 'ilipa-206bc',
    about: 'Mago and Masinissa rode against it with all their horse while it was still being dug. Scipio had expected them, and had his own horse waiting behind a hill.',
    page: 'Battle_of_Ilipa', own: false,
  },
  {
    id: 'zama', name: 'The plain of Zama', where: 'Inland Tunisia, five days\' march west of Carthage', on: 'zama-202bc',
    about: 'Hannibal made his camp near a town called Zama, went on to meet Scipio, and fought him somewhere between the two camps. There were several towns of that name, and nobody has proved where the field was. A century and a half later a Zama was the capital of the last kings of Numidia, the descendants of Masinissa.',
    page: 'Zama_Regia', own: true,
  },
  {
    id: 'hannibals-camp', name: "Hannibal's camp", where: 'On a hill above the plain', on: 'zama-202bc',
    about: 'A hill about three miles from the Romans, safe and well placed, but too far from water: Polybius says that his men suffered for it the day before the battle.',
    page: 'Battle_of_Zama', own: false,
  },
  {
    id: 'scipios-camp', name: "Scipio's camp", where: 'Near Naraggara, on the west side of the plain', on: 'zama-202bc',
    about: 'Scipio chose it for the water, which was within a javelin\'s throw. Three of Hannibal\'s spies were caught in it, and were shown round and sent home.',
    page: 'Battle_of_Zama', own: false,
  },
  {
    id: 'ring-of-wagons', name: 'The ring of wagons', where: 'Behind the line of the Helvetii', on: 'bibracte-58bc',
    about: 'The Helvetii had walked from the lake of Geneva with three months\' flour and everything that they owned. When the fighting began they drew the wagons together, and at the end of it they stood on them and threw their javelins from there, and from between the wheels. It was long after dark when Caesar\'s men got in.',
    page: 'Battle_of_Bibracte', own: false,
  },
  {
    id: 'caesars-baggage', name: "Caesar's baggage", where: 'On top of the hill, behind the legions', on: 'bibracte-58bc',
    about: 'Caesar had all the packs brought to one place, and the men of the line on top dig a ditch around it. Colonel Stoffel dug on a hill near Montmort in 1886, and found a ditch that may be it.',
    page: 'Battle_of_Bibracte', own: false,
  },
  {
    id: 'helvetian-hill', name: 'The hill of the Helvetii', where: 'About a mile from where the battle began', on: 'bibracte-58bc',
    about: 'The Helvetii went back to it when they could no longer stand at the bottom of the other one, and the Romans came up after them. Then the Boii and the Tulingi arrived on the Romans\' right, and those on the hill came down again.',
    page: 'Battle_of_Bibracte', own: false,
  },
  {
    id: 'road-to-bibracte', name: 'The road to Bibracte', where: 'Bibracte is Mont Beuvray, in Burgundy', on: 'bibracte-58bc',
    about: 'Bibracte was the chief town of the Aedui, on top of a mountain, behind a wall of timber, earth and stone more than three miles long. Caesar turned off toward it to find grain, because they had promised him some and it had not come. He spent the winter there six years later, and is thought to have finished his book in it. It has been dug up since 1867.',
    page: 'Bibracte', own: true,
  },
  {
    id: 'wagons-of-the-germans', name: 'The wagons of the Germans', where: 'Behind their line', on: 'vosges-58bc',
    about: 'The Germans had drawn up their carts and wagons around the back of their army, so that nobody could hope to run away. Their wives and children sat on top, and begged the men as they went out to battle not to let them become slaves of the Romans.',
    page: 'Battle_of_Vosges_(58_BC)', own: false,
  },
  {
    id: 'the-small-camp-58', name: 'The small camp', where: 'About six hundred paces from the Germans', on: 'vosges-58bc',
    about: 'Ariovistus had put his camp across the road on which the grain came. So Caesar marched past him in three lines. Two of them stood and fought, and the third dug. By the evening there was a second camp, and the road was open again. The next day the Germans attacked it until the sun went down.',
    page: 'Battle_of_Vosges_(58_BC)', own: false,
  },
  {
    id: 'the-mound', name: 'The mound', where: 'In the middle of a wide plain', on: 'vosges-58bc',
    about: 'Caesar and Ariovistus met here to talk, on horseback, with ten men each. The rest waited two hundred paces off. It went on for some time, and neither asked the other a question that he wanted answered. Then the horsemen of the Germans began to throw stones, and Caesar went home. Where it was nobody knows. Alsace has several mounds.',
    page: 'Battle_of_Vosges_(58_BC)', own: false,
  },
  {
    id: 'the-rhine', name: 'The Rhine', where: 'A long way behind the Germans', on: 'vosges-58bc',
    about: 'Everybody who could still run ran for the river. A few swam it, and a few found boats. Ariovistus found a small one tied to the bank. Three years later Caesar crossed the Rhine as well. He thought a boat beneath his dignity, and built a bridge, and after eighteen days he took it down again.',
    page: 'Rhine', own: true,
  },
  {
    id: 'the-ring-of-dyrrhachium', name: 'The ring around Pompey', where: 'On the hills south of Dyrrhachium', on: 'dyrrhachium-48bc',
    about: 'Caesar took the hilltops around the camp of Pompey, built a fort on each, and joined them with a ditch and a rampart: seventeen miles of it, with twenty-four forts or more. Pompey built a ring of his own inside it, fifteen miles around. Nobody had ever besieged an army that was larger than the one outside, and had more to eat.',
    page: 'Battle_of_Dyrrhachium_(48_BC)', own: false,
  },
  {
    id: 'the-old-camp', name: 'The old camp', where: 'By a wood, near the sea', on: 'dyrrhachium-48bc',
    about: 'The Ninth had begun this camp, and left it. Then Pompey took it, built a larger one around it, and left that as well. On the day of the battle one of his legions was there by itself. In the gate was a beam full of iron spikes. From the corner of the camp a rampart ran down to a stream, for fetching water. Caesar\'s right wing followed it, looking for a gate, and was soon a long way from everybody else.',
    page: 'Battle_of_Dyrrhachium_(48_BC)', own: false,
  },
  {
    id: 'pharsalus', name: 'The plain of Pharsalus', where: 'In Thessaly, in the middle of Greece', on: 'pharsalus-48bc',
    about: 'A wide flat plain full of ripe grain, with a river with steep banks, the Enipeus. Lucan wrote a whole poem about the battle a century later. Even so nobody is sure where it was: on the north bank or the south, and near which of two towns. Historians have had at least eight opinions.',
    page: 'Battle_of_Pharsalus', own: false,
  },
  {
    id: 'pompeys-camp', name: 'The camp of Pompey', where: 'On a hill over the plain', on: 'pharsalus-48bc',
    about: 'When Caesar\'s soldiers got into it they found arbors with tables laid for a feast, a great deal of silver, floors of fresh turf, and the tents of Lentulus and some others shaded with ivy. These people, Caesar writes, had called his poor and hungry army spoiled.',
    page: 'Battle_of_Pharsalus', own: false,
  },
  {
    id: 'thapsus', name: 'Thapsus', where: 'On the coast of Tunisia, near Bekalta', on: 'thapsus-46bc',
    about: 'A town on a low cape, with the sea on one side and a salt lagoon on the other. The land between them was so narrow that an army could shut it with a ditch. Scipio was busy doing that when Caesar came. After the battle sixty-four elephants were drawn up before the town with their towers on, so that the garrison could count them. It gave up a little later.',
    page: 'Battle_of_Thapsus', own: false,
  },
  {
    id: 'the-half-built-camp', name: 'The camp without gates', where: 'Between the lagoon and the sea', on: 'thapsus-46bc',
    about: 'A Roman army on the march built a camp every evening, with a ditch and a rampart. It took some hours. Scipio had begun this one before sunrise, after marching all night. When the elephants turned around, they made for the gates, which were not finished, and the horsemen after them. Caesar\'s soldiers came in behind.',
    page: 'Battle_of_Thapsus', own: false,
  },
  {
    id: 'munda', name: 'Munda', where: 'In Andalusia, perhaps near Osuna', on: 'munda-45bc',
    about: 'A walled town on a hill, which nobody can find any more. The best guess is a hill near La Lantejuela or Osuna, where sling bullets have been dug up. Those who got away from the battle held it for weeks. Caesar had left the siege to others by then.',
    page: 'Battle_of_Munda', own: false,
  },
  {
    id: 'the-bog-of-munda', name: 'The stream below Munda', where: 'At the foot of the hill', on: 'munda-45bc',
    about: 'Between the two camps was a plain of five miles, which was good for horses, with a stream at the far end of it. On the right the ground was soft and full of holes. Caesar\'s soldiers thought that the others would come down and meet them in the plain. So did Caesar. They had to go through the bog and then up the hill.',
    page: 'Battle_of_Munda', own: false,
  },
  {
    id: 'the-sabis', name: 'The Sabis', where: 'A river in the north of Gaul', on: 'sabis-57bc',
    about: 'Caesar calls the river the Sabis, and says that it was some three feet deep. For centuries everybody took it for the Sambre. Since 1955 most have it on the Selle, a smaller river to the west, near the village of Saulzoir. At the end of his story he makes it a very wide one.',
    page: 'Selle_(Scheldt_tributary)', own: true,
  },
  {
    id: 'camp-at-the-sabis', name: "Caesar's camp", where: 'On the hill over the Sabis', on: 'sabis-57bc',
    about: 'A Roman army dug a camp with a ditch and a wall every evening, and left it in the morning. This one had been measured out, and the first ditch begun, when the Belgae came. Later that day the Nervii were in it, and the servants ran out by the back gate.',
    page: 'Battle_of_the_Sabis', own: false,
  },
  {
    id: 'the-hedges', name: 'The hedges', where: 'All over the country of the Nervii', on: 'sabis-57bc',
    about: 'The Nervii had few horsemen, and had grown hedges against those of their neighbors. They cut into young trees, bent them down, and let brambles and thorns grow through the branches, until it was like a wall that nobody could get through, or even see through. In the battle one legion could not see the next.',
    page: 'Nervii', own: false,
  },
  {
    id: 'the-baggage', name: 'The baggage', where: 'On the road behind the hill', on: 'sabis-57bc',
    about: 'The Belgae had been told that each legion marched with its own carts behind it, and meant to fall on the first legion before the second could come up. Near an enemy Caesar did it another way: six legions first, then all the carts together, and two legions behind them. The first carts coming over the hill were the sign to attack.',
    page: 'Battle_of_the_Sabis', own: false,
  },
  {
    id: 'the-woods', name: 'The woods', where: 'On the hill across the river', on: 'sabis-57bc',
    about: 'The whole army of the Belgae stood in these woods in line of battle, and waited. Below them was a meadow with a few horsemen on it. When Caesar\'s own horse chased these into the trees, it did not follow them in, and did not say why.',
    page: 'Battle_of_the_Sabis', own: false,
  },
  {
    id: 'ciceros-camp', name: "Cicero's camp", where: 'In the country of the Nervii', on: 'wintercamp-54bc',
    about: 'The winter quarters of one legion, with a ditch, a rampart and a palisade. In the first night of the siege the soldiers put up 120 towers, out of timber that they had cut for other things. Nobody knows where the camp was. Many places in the south of Belgium would like it to have been there.',
    page: 'Nervii', own: false,
  },
  {
    id: 'the-straw-roofs', name: 'The straw roofs', where: "In Cicero's winter camp", on: 'wintercamp-54bc',
    about: 'For the winter the soldiers built huts, and covered them with straw, as people did in Gaul. On the seventh day there was a strong wind, and the Nervii slung red-hot balls of clay onto the roofs. The fire ran through the whole camp. Everything that the men owned was burning behind them, and hardly anybody turned around to look.',
    page: "Ambiorix's_revolt", own: false,
  },
  {
    id: 'the-line-of-the-nervii', name: 'The line of the Nervii', where: "Around Cicero's winter camp", on: 'wintercamp-54bc',
    about: 'A rampart eleven feet high and a ditch thirteen feet deep, right around the Roman camp. Roman prisoners had told the Nervii how it was done. They had no spades, so they cut the turf with their swords and carried the earth away in their cloaks. Caesar writes that ten miles of it took them less than three hours, and concludes that there were a great many of them.',
    page: 'Nervii', own: false,
  },
  {
    id: 'the-stream-in-the-valley', name: 'The stream', where: "On Caesar's way to the winter camp", on: 'wintercamp-54bc',
    about: 'Four miles from his last camp Caesar saw the Gauls across a wide valley with a stream in it. He did not want to attack over it with seven thousand men. He had a very small camp put up, and told everybody to run about and look frightened. The next morning the Gauls came over the stream to him.',
    page: "Ambiorix's_revolt", own: false,
  },
  {
    id: 'gergovia', name: 'Gergovia', where: 'On a mountain in the middle of Gaul', on: 'gergovia-52bc',
    about: 'The chief town of the Arverni lay on a high flat mountain south of what is now Clermont-Ferrand, with a wall round the edge. Vercingetorix was born here. For a long time people argued over which mountain it was. Roman ditches, and the iron bolts of a catapult, have been dug up below this one.',
    page: 'Gergovia', own: true,
  },
  {
    id: 'the-stone-wall', name: 'The stone wall', where: 'Halfway up the mountain of Gergovia', on: 'gergovia-52bc',
    about: 'About halfway up, as the ground ran, the Gauls had built a wall of big stones, six feet high, to slow an attack. All the ground below it they had left empty. Above it their camps stood close together, up to the wall of the town. The legions were over it at once.',
    page: 'Battle_of_Gergovia', own: false,
  },
  {
    id: 'the-small-camp', name: 'The small camp', where: 'On a steep hill opposite Gergovia', on: 'gergovia-52bc',
    about: 'A steep hill at the foot of the mountain, which the Gauls held with too few men. Caesar took it one night, and put two legions on it. It is thought to be the white hill over the village of La Roche-Blanche, where the ditches of a small Roman camp have been found.',
    page: 'La_Roche-Blanche,_Puy-de-Dôme', own: false,
  },
  {
    id: 'the-double-trench', name: 'The double trench', where: 'Between the two camps of Caesar', on: 'gergovia-52bc',
    about: 'Two ditches side by side, each twelve feet wide, from the great camp to the small one. Even a single man could go across between them without being surprised. On the morning of the battle the legions went over this way a few at a time, with their standards covered, so that nobody in the town would notice.',
    page: 'Battle_of_Gergovia', own: false,
  },
  {
    id: 'alesia', name: 'Alesia', where: 'On a hill in eastern Gaul', on: 'alesia-52bc',
    about: 'The town of the Mandubii stood on a long hill with a river on either side, above what is now Alise-Sainte-Reine in Burgundy. Napoleon III had the ditches of Caesar dug up here in the 1860s, and put up a statue of Vercingetorix seven meters high, with the face, some say, of Napoleon III.',
    page: 'Alesia_(city)', own: true,
  },
  {
    id: 'the-two-lines', name: 'The outer line', where: 'Around Alesia', on: 'alesia-52bc',
    about: 'Caesar dug two lines around the town: eleven miles facing in, and outside them fourteen miles facing out. Each had ditches, one of them filled from the river, and behind them a rampart with a palisade, twelve feet high, and wooden towers. Digging has shown that the ditches and the towers were less regular than in his book.',
    page: 'Battle_of_Alesia', own: false,
  },
  {
    id: 'the-lilies', name: 'The lilies', where: 'In front of the works at Alesia', on: 'alesia-52bc',
    about: 'Pits three feet deep, in eight slanting rows, each with a stake as thick as a thigh, sharpened and hardened in fire, and hidden under twigs. The soldiers called them lilies, because they looked like the flower. In front of them were iron hooks on buried logs, and behind them five rows of sharpened branches.',
    page: 'Battle_of_Alesia', own: false,
  },
  {
    id: 'the-camp-under-the-hill', name: 'The camp under the hill', where: 'North of Alesia', on: 'alesia-52bc',
    about: 'A hill in the north was too big to be taken into the works, so the camp there had to be built on a slope with the hill above it. Two legions held it. It is usually looked for at the foot of Mont Réa, where weapons of all sides have been dug up, with coins of the Gauls.',
    page: 'Battle_of_Alesia', own: false,
  },
  {
    id: 'chaeronea', name: 'Chaeronea', where: 'Boeotia, in central Greece', on: 'chaeronea-338bc',
    about: 'A small town under a rocky hill, at the narrowest part of the plain on the road from the north into Boeotia. Plutarch was born there four hundred years later, and wrote much of what is known of the battle. The stone lion over the grave of the dead was found in pieces in 1818 and stands there again.',
    page: 'Chaeronea', own: true,
  },
  {
    id: 'the-cephisus', name: 'The Cephisus', where: 'Boeotia, in central Greece', on: 'chaeronea-338bc',
    about: 'The river that closed the plain on the north-east. The Thebans stood with their right on it, and the Sacred Band at the end of the line. Alexander broke in there.',
    page: 'Cephissus_(Boeotia)', own: false,
  },
  {
    id: 'the-hills', name: 'The hills', where: 'Above the town of Chaeronea', on: 'chaeronea-338bc',
    about: 'The high ground on the south-west of the plain, with the town at its foot. Polyaenus says that King Philip gave ground toward higher ground, and turned on the Athenians from it when they had followed him out of their line.',
    page: 'Battle_of_Chaeronea_(338_BC)', own: false,
  },
  {
    id: 'the-road-to-thebes', name: 'The road to Thebes', where: 'Through the Kerata pass, behind the Greek line', on: 'chaeronea-338bc',
    about: 'Behind the Greeks the road ran on to Thebes, a day and a half away, and to Athens. Most of those who got away from the battle went by the pass behind the town.',
    page: 'Battle_of_Chaeronea_(338_BC)', own: false,
  },
  {
    id: 'granicus', name: 'Granicus', where: 'Hellespontine Phrygia, now north-western Turkey', on: 'granicus-334bc',
    about: 'A river that runs north from Mount Ida into the Sea of Marmara, now the Biga Çayı. In May it can be waded almost anywhere, but its banks are steep in places. Where on it the battle was fought is not surely known.',
    page: 'Biga_Çayı', own: true,
  },
  {
    id: 'far-bank', name: 'The far bank', where: 'The east bank of the Granicus', on: 'granicus-334bc',
    about: 'The satraps lined the east bank with their cavalry, which gave up the room a horseman needs to charge. Ancient and modern writers alike have called it a mistake.',
    page: 'Battle_of_the_Granicus', own: false,
  },
  {
    id: 'ridge', name: 'The ridge', where: 'Behind the east bank of the Granicus', on: 'granicus-334bc',
    about: 'The Greeks in Persian pay stood on rising ground behind the cavalry, and took no part until the cavalry had gone. Then they were surrounded on it.',
    page: 'Battle_of_the_Granicus', own: false,
  },
  {
    id: 'the-mole', name: 'The mole', where: 'Between the shore and the island of Tyre, Phoenicia', on: 'tyre-332bc',
    about: 'A causeway that Alexander built through the sea to reach the island: four stades long and two hundred feet wide, by Diodorus, of stone from Old Tyre and timber from Lebanon. The Tyrians burned the towers on its end with a fireship, and he built them again. Sand has gathered against it ever since, and Tyre is now the end of a neck of land.',
    page: 'Siege_of_Tyre_(332_BC)', own: false,
  },
  {
    id: 'the-shore', name: 'The shore', where: 'The mainland opposite Tyre', on: 'tyre-332bc',
    about: 'Old Tyre stood here, on the mainland. The Tyrians told Alexander that he could sacrifice to Heracles there and not in the city. He pulled it down for stone for the mole.',
    page: 'Ushu', own: false,
  },
  {
    id: 'the-south-wall', name: 'The south wall', where: 'The side of Tyre that faced Egypt', on: 'tyre-332bc',
    about: 'Rams carried on ships were tried all round the island. On the south side the wall shook, and three days later, in a calm, a long stretch of it was brought down. The Hypaspists went in there over gangways. On the map south is at the top.',
    page: 'Siege_of_Tyre_(332_BC)', own: false,
  },
  {
    id: 'the-egyptian-harbor', name: 'The Egyptian harbor', where: 'The south side of Tyre', on: 'tyre-332bc',
    about: 'The harbor that faced Egypt. It was closed with a boom. The Phoenician ships with Alexander broke it on the day of the assault and sank the Tyrian ships moored inside.',
    page: 'Siege_of_Tyre_(332_BC)', own: false,
  },
  {
    id: 'the-sidonian-harbor', name: 'The Sidonian harbor', where: 'The north side of Tyre', on: 'tyre-332bc',
    about: 'The harbor that faced Sidon. It had no boom, and the kings of Cyprus sailed into it and took that side of the city. It is still the harbor of the town.',
    page: 'Siege_of_Tyre_(332_BC)', own: false,
  },
  {
    id: 'the-temple-of-melqart', name: 'The temple of Melqart', where: 'In the island city of Tyre', on: 'tyre-332bc',
    about: 'Melqart was the god of Tyre, and the Greeks called him Heracles, from whom the kings of Macedon said they were descended. Alexander asked to sacrifice in his temple, and the siege began when he was refused. Herodotus saw two pillars in it, one of gold and one of emerald. Those who took refuge in it were spared.',
    page: 'Melqart', own: false,
  },
  {
    id: 'pinarus', name: 'Pinarus', where: 'Cilicia, now the province of Hatay in southern Turkey', on: 'issus-333bc',
    about: 'A stream that runs from the Amanus mountains into the Gulf of Issus. It is either the Payas or the Deli Çay, seven miles apart: the width of the plain as the ancient writers give it fits the Payas better. In November it can be waded anywhere, but its north bank is steep in places.',
    page: 'Battle_of_Issus', own: false,
  },
  {
    id: 'issus', name: 'Issus', where: 'At the head of the Gulf of Issus, Cilicia', on: 'issus-333bc',
    about: 'A town on the coast road. King Alexander left his sick there when he marched south into Syria. The Great King came down on it from the mountains behind him, and had them killed.',
    page: 'Issus_(Cilicia)', own: true,
  },
  {
    id: 'gulf-of-issus', name: 'The sea', where: 'The Gulf of Issus, now the Gulf of İskenderun', on: 'issus-333bc',
    about: 'The north-eastern corner of the Mediterranean. King Alexander ordered General Parmenion to keep the left of the line touching the water, so that nothing could ride round it.',
    page: 'Battle_of_Issus', own: false,
  },
  {
    id: 'stockade', name: 'The stockade', where: 'The north bank of the Pinarus', on: 'issus-333bc',
    about: 'Where his bank was not steep enough, the Great King had it fenced with stakes. Arrian says that the Macedonians took this as proof that he was already beaten in his own mind.',
    page: 'Battle_of_Issus', own: false,
  },
  {
    id: 'mountainside', name: 'The mountainside', where: 'The foot of the Amanus mountains, south of the Pinarus', on: 'issus-333bc',
    about: 'The mountains curve round the plain like a bay. The Great King sent men along them who came out behind the Macedonian right wing, and were chased up the slope by archers.',
    page: 'Battle_of_Issus', own: false,
  },
  {
    id: 'the-hydaspes', name: 'The Hydaspes', where: 'The river Jhelum, in the Punjab, now Pakistan', on: 'hydaspes-326bc',
    about: 'The first of the five rivers of the Punjab. It was in flood, and Porus held the far bank with elephants that no horse would swim toward. King Alexander marched up and down his own bank at night for weeks, until Porus stopped answering, and then crossed seventeen miles upstream in a thunderstorm.',
    page: 'Jhelum_River', own: true,
  },
  {
    id: 'the-ford', name: 'The ford', where: 'On the Hydaspes, between the two camps', on: 'hydaspes-326bc',
    about: 'General Craterus was left in the camp opposite Porus, with orders to cross only if the elephants were taken away from the bank in front of him. He crossed late in the battle, with fresh men, and took over the pursuit.',
    page: 'Battle_of_the_Hydaspes', own: false,
  },
  {
    id: 'the-soft-ground', name: 'The soft ground', where: 'The east bank of the Hydaspes', on: 'hydaspes-326bc',
    about: 'It had rained all night. The chariots of Porus carried six men each, and sank in the mud of the river bank. Curtius says that some of them carried their own crews into the river.',
    page: 'Battle_of_the_Hydaspes', own: false,
  },
  {
    id: 'poruss-camp', name: "Porus's camp", where: 'The east bank of the Hydaspes', on: 'hydaspes-326bc',
    about: 'Where the Indian army had watched the river for weeks. After the battle King Alexander founded two cities, one on each bank: Nicaea, for the victory, and Bucephala, for his horse.',
    page: 'Alexandria_Bucephalous', own: false,
  },
  {
    id: 'the-wall', name: 'The wall', where: 'Across the gorge of the Persian Gates, Persis, now south-western Iran', on: 'gates-330bc',
    about: 'Ariobarzanes walled the gorge where it was narrowest. King Alexander attacked it from the front, lost men to stones rolled from above, and could not even carry off his dead. It was never taken from that side.',
    page: 'Battle_of_the_Persian_Gate', own: false,
  },
  {
    id: 'the-gorge', name: 'The gorge', where: 'The Persian Gates, in the Zagros mountains', on: 'gates-330bc',
    about: 'The short road from Susa to Persepolis ran through it. Which gorge it was is argued over: several north-west of Persepolis fit what Arrian and Curtius say.',
    page: 'Persian_Gates', own: true,
  },
  {
    id: 'the-heights', name: 'The heights', where: 'Above the gorge of the Persian Gates', on: 'gates-330bc',
    about: 'The slopes on both sides of the gorge, from which the Persians rolled boulders and shot down into it. Curtius says that the Macedonians were caught like animals in a pit.',
    page: 'Battle_of_the_Persian_Gate', own: false,
  },
  {
    id: 'the-path', name: 'The path', where: 'Over the mountain north of the Persian Gates', on: 'gates-330bc',
    about: 'A track of about twelve miles, in snow, shown to King Alexander by prisoners, according to Arrian, or by a Lycian shepherd, according to everybody else. He marched it in one night and came down behind the Persian camp at dawn.',
    page: 'Battle_of_the_Persian_Gate', own: false,
  },
  {
    id: 'gaugamela', name: 'Gaugamela', where: 'Assyria, now northern Iraq', on: 'gaugamela-331bc',
    about: 'A village whose name is said to mean "the camel\'s house". The battle was fought on the plain some miles from it, and the ancient writers often name the battle after the city of Arbela instead, which is seventy miles away and easier to say. The field has not been found for sure: Tel Gomel, north-east of Mosul, is the place most often proposed.',
    page: 'Battle_of_Gaugamela', own: false,
  },
  {
    id: 'bumodus', name: 'Bumodus', where: 'Assyria, now northern Iraq', on: 'gaugamela-331bc',
    about: 'The stream by which Darius camped, according to Arrian. It is probably the Gomel, which runs into the Khazir.',
    page: 'Battle_of_Gaugamela', own: false,
  },
  {
    id: 'camp', name: 'Macedonian camp', where: 'In the low hills west of the field', on: 'gaugamela-331bc',
    about: 'Alexander fortified a camp four days before the battle and left his baggage, his prisoners and the men unfit to fight in it. The family of Darius, captured at Issus two years before, was there. Persian and Indian horse broke through to it during the battle.',
    page: 'Battle_of_Gaugamela', own: false,
  },
];

const byId = new Map([TUTORIAL, ...BATTLES].map((b) => [b.id, b]));
let all: Place[] | null = null;

export function everyPlace(): Place[] {
  return (all ??= PLACES.map((e): Place => ({
    id: e.id, name: e.name, where: e.where, about: e.about, own: e.own, wikipedia: `https://en.wikipedia.org/wiki/${e.page}`,
    battles: [{ id: e.on, title: byId.get(e.on)?.title ?? e.on, date: byId.get(e.on)?.date ?? '', labels: [e.name] }],
  })).sort((a, b) => a.name.localeCompare(b.name)));
}

/** The place whose picture stands for a battle on the lists. */
const FACE: Record<string, string> = { 'trebia-218bc': 'trebia', 'trasimene-217bc': 'trasimene', 'syracuse-213bc': 'syracuse', 'metaurus-207bc': 'metaurus', 'cannae-216bc': 'cannae', 'ilipa-206bc': 'ilipa', 'zama-202bc': 'zama', 'tyre-332bc': 'the-mole', 'chaeronea-338bc': 'chaeronea', 'granicus-334bc': 'granicus', 'issus-333bc': 'pinarus', 'gaugamela-331bc': 'gaugamela', 'gates-330bc': 'the-gorge', 'hydaspes-326bc': 'the-hydaspes', 'bibracte-58bc': 'ring-of-wagons', 'dyrrhachium-48bc': 'the-ring-of-dyrrhachium', 'pharsalus-48bc': 'pharsalus', 'thapsus-46bc': 'thapsus', 'munda-45bc': 'munda', 'vosges-58bc': 'wagons-of-the-germans', 'sabis-57bc': 'the-sabis', 'wintercamp-54bc': 'ciceros-camp', 'gergovia-52bc': 'gergovia', 'alesia-52bc': 'alesia' };
export const faceOf = (battle: string): Place | undefined => everyPlace().find((p) => p.id === FACE[battle]);

export const captionOf = (p: Place): string => p.name;
