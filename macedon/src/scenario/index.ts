// The battles of this war, in the order they were fought.
import type { Scenario, Side } from '@core/engine/types';
import { BIBRACTE } from './bibracte';
import { SABIS } from './sabis';
import { ALESIA } from './alesia';
import { WINTER_CAMP } from './wintercamp';
import { VOSGES } from './vosges';
import { DYRRHACHIUM } from './dyrrhachium';
import { PHARSALUS } from './pharsalus';
import { THAPSUS } from './thapsus';
import { MUNDA } from './munda';
import { GERGOVIA } from './gergovia';
import { CANNAE } from './cannae';
import { CHAERONEA } from './chaeronea';
import { GAUGAMELA } from './gaugamela';
import { GATES } from './gates';
import { GRANICUS } from './granicus';
import { HYDASPES } from './hydaspes';
import { ILIPA } from './ilipa';
import { ISSUS } from './issus';
import { METAURUS } from './metaurus';
import { SYRACUSE } from './syracuse';
import { TRASIMENE } from './trasimene';
import { TREBIA } from './trebia';
import { TYRE } from './tyre';
import { ZAMA } from './zama';
import { DRILL } from './drill';

export type PlayMode = Side | 'hotseat' | 'watch';

/** The lesson: a morning's drill before the battle. */
export const TUTORIAL: Scenario = DRILL;
export const BATTLES: Scenario[] = [CHAERONEA, GRANICUS, ISSUS, TYRE, GAUGAMELA, GATES, HYDASPES, TREBIA, TRASIMENE, CANNAE, SYRACUSE, METAURUS, ILIPA, ZAMA, BIBRACTE, VOSGES, SABIS, WINTER_CAMP, GERGOVIA, ALESIA, DYRRHACHIUM, PHARSALUS, THAPSUS, MUNDA];

export const findBattle = (id: string): Scenario | undefined => [TUTORIAL, ...BATTLES].find((b) => b.id === id);
export const battleById = (id: string): Scenario => findBattle(id) ?? GAUGAMELA;

/** The campaign's story before each battle, told from one side. */
export const CAMPAIGN_STORY: Record<string, Record<Side, string>> = {
  [CHAERONEA.id]: {
    macedon:
      'King Philip has made Macedon, which was a joke when he was a boy, the strongest power in Greece, by drill, by gold and by marrying often. Last autumn he took Elatea, three days from Athens. Demosthenes, who has warned the Athenians about him for thirteen years, has at last been listened to, and has talked Thebes into an alliance. Their army stands at Chaeronea, on the road south. The king has given the left wing to his son Alexander, who is eighteen.',
    persia:
      'For thirteen years Demosthenes has told the Athenians that King Philip of Macedon means to be master of Greece, and for thirteen years they have voted to think about it. Last autumn Philip took Elatea, three days from Athens. Demosthenes went to Thebes, which had been Athens\'s enemy for longer than anyone could remember, and came back with an alliance. The two cities and their friends have chosen their ground at Chaeronea, between the hills and the river.',
  },
  [GRANICUS.id]: {
    macedon:
      'King Philip of Macedon spent twenty years building an army to invade Asia with, and was murdered before he could use it. His son Alexander is twenty-one. He has put down two revolts at home, borrowed the money for the crossing, and landed near Troy with thirty-seven thousand men and food for a month. The satraps of the western provinces are three days ahead, behind a river.',
    persia:
      'The Great King has not come himself: a young king of Macedon with an empty treasury is a matter for the satraps of the coast. They have met at Zeleia with their cavalry and the Greeks in their pay. Memnon of Rhodes has advised them to burn the country and fall back. Arsites, whose country it is, has refused, and the others have agreed with him. They have drawn up behind the river Granicus.',
  },
  [ISSUS.id]: {
    macedon:
      'In a year and a half King Alexander has taken the coast of Asia Minor city by city, so that the Persian fleet has nowhere to land. Memnon of Rhodes, who was carrying the war to Greece by sea, has died of a fever. The Great King has raised an army at Babylon and come west with it himself. King Alexander marched down the coast into Syria to meet him, and has just been told that the Great King is behind him. He did not believe it until he had sent a ship to look.',
    persia:
      'The satraps lost the coast, and Memnon of Rhodes, who might have won it back, is dead. So the Great King has come himself, with the largest army that anybody has seen. He waited for the Macedonian on a wide plain at Sochi, in Syria, and the Macedonian did not come. The Great King has crossed the mountains to look for him, and has come out on the coast at Issus, behind him and across his road home. The plain there is a mile and a half wide.',
  },
  [GAUGAMELA.id]: {
    macedon:
      'Three years ago King Alexander crossed into Asia with an army his father had built and a treasury his father had emptied. He has beaten the Great King once already, at Issus, and taken his family, his coast and Egypt. The Great King has written to offer him everything west of the river Euphrates. General Parmenion said that he would accept, if he were Alexander. Alexander said that so would he, if he were Parmenion.',
    persia:
      'Two years ago, at Issus, the Great King met the Macedonian in a narrow place where numbers did not count, and lost his family and his tent. He has written twice to offer peace, and the western half of the empire with it. The Macedonian has answered that Asia cannot have two kings. So the Great King has called up the eastern half, found the widest plain in Assyria, and had it leveled.',
  },
  [TYRE.id]: {
    macedon:
      'After Issus the Great King fled east, and King Alexander did not follow him. The Persian fleet still holds the sea behind him, and it lives on the ports of Phoenicia, so he has gone down the coast taking them. Sidon opened its gates. Tyre, on its island, sent a gold crown and said that no Macedonian might come in. He has been in front of it since January, building a road through the sea, and it is now July.',
    persia:
      'After Issus the Macedonian came down the coast, and the cities of Phoenicia opened their gates to him one after another. Tyre sent him a gold crown and told him that no Persian and no Macedonian would be let into the city. Tyre is an island; a king of Babylon once sat in front of it for thirteen years. This one has built a road through the sea for seven months, and now the fleets of Sidon and Cyprus have gone over to him.',
  },
  [HYDASPES.id]: {
    macedon:
      'Darius is dead, murdered by his own satrap, and King Alexander is Great King in his place. He has spent three years in the far north-east of the empire, and has now come down through the mountains into India, which the Persians once claimed. The king of Taxila has joined him. Porus, whose country is across the next river, has been asked to submit, and has replied that he will meet King Alexander at the Hydaspes, under arms. He is there, with two hundred elephants, and the river is in flood.',
    persia:
      'A king from the west has come over the mountains with the army that took Persia. The king of Taxila, who is no friend of King Porus, has opened his city to him and joined him. He has asked King Porus to submit and pay tribute. King Porus has brought his army to the Hydaspes, and has watched the far bank for weeks while the Macedonians marched up and down it every night, making noise. Last night it rained, and they crossed.',
  },
  [TREBIA.id]: {
    macedon:
      'This was to have been a war in Spain and in Africa. Instead Hannibal has walked out of Spain, across Gaul and over the Alps in the autumn, with elephants, which nobody had thought of because nobody would. He lost a great part of his army in the mountains, and the Gauls on this side have been filling it up again. Consul Publius Scipio met him with the horse on the Ticinus, and came back wounded. The other consul, Sempronius, has marched the length of Italy to join him by the Trebia. One of them wants to wait.',
    persia:
      'Hannibal left New Carthage in the spring. He has crossed the Pyrenees, the Rhone and the Alps, the last of them in fifteen days, and has come down into Italy with 20,000 foot, 6,000 horse and the elephants. The Romans who came to look at him on the Ticinus did not stay. Now both consuls are across the river Trebia from him with four legions, and one of them would like a battle before his year is out. Hannibal would like to give him one.',
  },
  [TRASIMENE.id]: {
    macedon:
      'Hannibal has come over the Apennines and through the marshes of the Arno, where he lost an eye, and is burning the farms of Etruria one after another. Consul Gaius Flaminius can see the smoke from his camp at Arretium. The other consul, Servilius, is at Ariminum with another army, and everybody advises waiting for him. Flaminius won his last war by not waiting, and by not opening a letter from the Senate until it was over.',
    persia:
      'Hannibal has spent the winter among the Gauls, in several different wigs, for he does not trust them with his life. In spring he marched for four days and three nights through the marshes of the Arno and lost the sight of one eye. Now he has walked past Consul Flaminius, burning everything on the way, so that he will be followed. The road he has chosen to be followed on runs between the hills and a lake.',
  },
  [CANNAE.id]: {
    macedon:
      'Since Lake Trasimene Rome has followed him about at a safe distance, which was sensible, and which nobody could stand any longer. This year the Senate has raised eight legions at once, which it had never done before, and sent both consuls with them. Hannibal has taken the grain store at Cannae. The army of Rome has come to take it back.',
    persia:
      'Hannibal has been in Italy for two years, with no town of his own and no road home. He has won every battle, and the allies of Rome have still not left it. After Trasimene the Romans would not fight him. So he has taken their grain at Cannae, where the country is flat and his horsemen can ride, and has waited. Now they have come, all of them, with two consuls who do not agree about anything.',
  },
  [SYRACUSE.id]: {
    macedon:
      'After Cannae half of the south went over to Hannibal, and so has Syracuse. Its old king Hiero sent Rome grain in every bad year for half a century. His grandson lasted thirteen months, and the two brothers who run the city now were sent there by Hannibal. Marcellus has the fleet, the army and orders to get it back. He stormed Leontini at the first attempt, and expects this to be much the same.',
    persia:
      'Sicily was the prize of the last war, and Carthage would like it back. Syracuse has changed sides, and Hannibal has sent it two generals, the brothers Hippocrates and Epicydes, whose grandfather came from there. It has the best walls in Sicily. It also has a relation of the old king, a man of over seventy, whom the king once talked into making some engines, in case they were ever needed.',
  },
  [METAURUS.id]: {
    macedon:
      'It is nine years since Cannae. Rome has not asked for peace, has twenty-three legions in the field, and has kept Hannibal shut up in the south of Italy. Now his brother Hasdrubal has slipped out of Spain past Scipio, and has come down from the Alps with a second army. Four Gauls and two Numidians, with a letter from him to Hannibal, rode the whole length of Italy, got lost near Tarentum, and were brought to Consul Nero. It says that the brothers are to meet in Umbria.',
    persia:
      'Hannibal has been in Italy for eleven years, and what he needs is another army. His brother Hasdrubal has got one out of Spain and over the Alps, in much less time than Hannibal took, on roads that Hannibal had made, and has written to him to come and meet it in Umbria. There has been no answer. Hasdrubal supposes that the letter is late.',
  },
  [ILIPA.id]: {
    macedon:
      'It is the thirteenth year of the war with Hannibal. While he marches about Italy, the war in Spain has gone back and forth. Two Scipios, father and uncle of this one, were killed there within a month of each other. Nobody of any standing wanted the command after them. Publius Scipio asked for it at twenty-four, took New Carthage in a day, and has made friends of half the Spanish chiefs. One Carthaginian army is left in the country, under Hasdrubal son of Gesco. It is camped near Ilipa.',
    persia:
      'Spain pays for the war: its silver hires the soldiers and its people are the soldiers. Hannibal set out from here twelve years ago. Since then a Roman hardly old enough to vote for has taken New Carthage, with the silver in it, and has been so polite to the Spanish chiefs that they are changing sides. Hasdrubal son of Gesco and Mago, the youngest of Hannibal\'s brothers, have raised one more army, the largest yet, and have come down to Ilipa to finish the matter.',
  },
  [BIBRACTE.id]: {
    macedon:
      'Rome has owned the south coast of Gaul for sixty years, and has left the rest to the Gauls. Gaius Julius Caesar, consul last year, has it as his province, together with two others and a great many debts. The Helvetii, who live between the Alps and the Jura, want to move to the ocean. Caesar has kept them out of the province with a wall. They are going round it, and he has decided that this is a threat as well. He has raised two new legions, and has followed them for two weeks.',
    persia:
      'The Helvetii are shut in by the Rhine, the Jura and the lake of Geneva, with Germans over the river, and for two years they have been getting ready to leave. They have burned their towns and villages, and all the grain that they could not carry, so that nobody would think of going back. The new governor of the Roman province asked for two weeks to think about letting them through, and built a wall. They have gone round by the mountains instead. He is still behind them.',
  },
  [VOSGES.id]: {
    macedon:
      'The chiefs of Gaul have come to thank Caesar for the Helvetii, and to ask him for something else, in secret and in tears. Some years ago they hired Germans from over the Rhine to fight their neighbors. These won, liked it here, and sent for their friends. There are a hundred and twenty thousand of them by now, and King Ariovistus wants another third of the land. Caesar has asked him to stop. He answered that if Caesar wanted anything, Caesar could come to him. Caesar has come.',
    persia:
      'Ariovistus came over the Rhine because Gauls invited him, and beat all the other Gauls in one battle. They gave him land, hostages and tribute, as people do who have lost. Rome sent him presents and called him its Friend. Now Caesar has beaten the Helvetii, and says that the Gauls are under his protection. Ariovistus has met him on a mound, and told him that this is his part of Gaul, as the south is the Romans\'. He added that a number of people in Rome would be grateful to him for killing Caesar. They had written to him.',
  },
  [DYRRHACHIUM.id]: {
    macedon:
      'In January of 49 BC the Senate told Caesar to send his soldiers home. He came over a small river called the Rubicon with one legion instead. Pompey and most of the Senate left for Greece, and forgot to take the treasury. Caesar took it. He beat the armies of Pompey in Spain, came back, and followed him over the sea in the winter with half his men, since he had half the ships. Mark Antony brought the rest in the spring. Now they have dug a ditch around Pompey.',
    persia:
      'Caesar was to give up his army. He crossed the Rubicon with it. Pompey had said that he only had to stamp his foot, and soldiers would rise up all over Italy. He left for Greece and stamped there. He has nine legions by now, the fleet, the money of the East, and two hundred senators. Caesar has half of that, and has shut him in against the sea at Dyrrhachium. Pompey could have fought him in the open at any time. He thinks that hunger will do it for him. So far it is the horses who are hungry.',
  },
  [THAPSUS.id]: {
    macedon:
      'Caesar followed Pompey to Egypt and was given his head. He stayed for the winter, for a war over who should be king there, and for the queen, Cleopatra. Then he beat a king in Asia in five days, and wrote home about it in three words. In the meantime Pompey\'s friends had built up an army in Africa. Caesar landed there in the winter with a few thousand men, and fell on his face as he left the ship. He took hold of the sand and said that he had Africa now. His soldiers chose to believe it.',
    persia:
      'After Pharsalus everybody who would not ask for pardon went to Africa. Cato marched his men there through the desert, on foot. The army wanted him as its general. He said that Scipio had been consul, and he had not, and that rules were rules. Scipio has ten legions, and King Juba of Numidia has brought four of his own, and a hundred and twenty elephants. Juba expects to be given the province. Cato has told them to keep away from Caesar and wait. They have called him a coward for it.',
  },
  [MUNDA.id]: {
    macedon:
      'Caesar has held four triumphs in one month, for Gaul, Egypt, Asia and Africa. There were elephants with torches, and dinner for the whole city. In Spain the legions that he had left there have thrown out his governor, who was a thief, and have called in the sons of Pompey. Caesar traveled from Rome in less than a month, and wrote a poem on the way. His winter there has been cold, and there have been a great many sieges. Nobody is being spared any more.',
    persia:
      'Gnaeus Pompey is the elder son of Pompey the Great, and Sextus the younger. Labienus got away from Africa to join them, and so did Attius Varus. Spain remembers their father well, and Caesar\'s governor even better. They have thirteen legions now, though many of the men in them were slaves last year. All winter Gnaeus has kept to the hills, and his towns have begun to go over to Caesar. He has to win something soon, before he has nobody left to win it with.',
  },
  [PHARSALUS.id]: {
    macedon:
      'Caesar has lost a battle, and has told his soldiers to blame Fortune and then to help her. He has gone into Thessaly, where the corn is ripe, and has stormed a town that would not let him in. His men got drunk there and were cured of everything that they had. Pompey has followed him. For some days Caesar has led his army out in front of Pompey\'s hill, a little nearer every morning. Pompey has looked at it.',
    persia:
      'Since Dyrrhachium everybody in Pompey\'s camp has known that the war is won. They have sent to Rome to rent houses near the Forum for the elections. Domitius, Scipio and Lentulus all want to be high priest when Caesar is dead. Pompey would like to follow him about until he starves. They say that he only wants to be in command a little longer. Yesterday he told the council that the horsemen would win it for him, before the lines had even met.',
  },
  [SABIS.id]: {
    macedon:
      'Caesar has spent the winter over the Alps, and has left his legions in Gaul, where nobody had invited them. In the north the Belgae took it badly. Their peoples swore to stand together, and Caesar raised two more legions and went to meet them. They ran short of food before he did, and went home, each to defend their own. He has taken them one at a time since. The Nervii are next, and have sent to tell him that they will not be sending anybody.',
    persia:
      'All the Belgae swore to stand together against Rome. They met, there was not enough to eat, and they all went home again. The Suessiones have given in, and the Bellovaci, and the Ambiani. The Nervii have told them what they think of that. With the Atrebates and the Viromandui they are waiting in the woods over the Sabis. The Aduatuci are on the way. Some Gauls who had been marching with Caesar came over in the night, and have told Boduognatus how his column goes: legion, carts, legion, carts.',
  },
  [ALESIA.id]: {
    macedon:
      'After Gergovia the Aedui, the oldest friends that Rome had in Gaul, went over to Vercingetorix, and the rest followed. Caesar was on his way out of the country when the Gauls fell on his column with fifteen thousand horsemen. They had sworn not to sleep under a roof until they had ridden through it twice. Caesar had hired Germans, who rode through them. Vercingetorix took his army into Alesia, a town on a hill, to wait there until Caesar gave up. Caesar sent for spades.',
    persia:
      'After Gergovia the Aedui joined at last, and asked at once whether they could be in charge. All of Gaul voted, and chose Vercingetorix again. Caesar was marching away. It would have been enough to let him. But the horsemen wanted to finish it, and swore to ride twice through his column, and Caesar had Germans. So the army is in Alesia, on its hill. Before the ring closed, Vercingetorix sent his riders home, each to his own people, to bring back everybody who could carry a spear. He has had food for thirty days, and that was more than thirty days ago.',
  },
  [WINTER_CAMP.id]: {
    macedon:
      'Three years have gone by since the Sabis. Caesar has been over the Rhine, to show that he could, and twice to Britain. The harvest was poor this year, so he has put his legions into winter quarters a long way from each other, where there was grain. Somebody told the camp of Sabinus and Cotta that all of Gaul was rising, and that they had better leave. They left, seven thousand men, and were killed on the road. The next camp is that of Quintus Cicero, who has one legion, and has not heard.',
    persia:
      'The Romans are spending the winter with the Belgae, each legion by itself, and eating their grain. Ambiorix of the Eburones went to one of their camps as a friend. He told them that all of Gaul was rising, which was not true, and that they had better leave. They left, and his men were waiting in the valley. Now it is nearly true. He has ridden to the Aduatuci and to the Nervii, who lost almost everything at the Sabis three years ago, and has told them that there is one more camp.',
  },
  [GERGOVIA.id]: {
    macedon:
      'Two more years have gone by. Caesar has been over the Rhine a second time, and has burned the land of Ambiorix from end to end without finding him. Most of Gaul has been told that it is at peace. In the winter all of it rose at once, behind Vercingetorix of the Arverni. He burns every farm and town that Caesar could eat from. One town begged to be left standing: Avaricum. Caesar took it, and his men killed nearly everybody in it. He has given four legions to Labienus, to go north, and has followed Vercingetorix south with the other six.',
    persia:
      'In the winter all of Gaul agreed at last on something, and it was Vercingetorix. He is young, and strict. No open battles, he said: burn the barns, burn the towns, and let Caesar go hungry. They burned more than twenty towns in one day. The Bituriges wept for Avaricum until he let them keep it. Caesar took it, and of forty thousand people hardly eight hundred got away. They came to him in the night, and he took them in. He did not say that he had told them so. Now he is at home, on his own mountain, and Caesar has followed him.',
  },
  [ZAMA.id]: {
    macedon:
      'It is the seventeenth year of the war with Hannibal. He came over the Alps with an army when Scipio was seventeen, destroyed three Roman armies in twenty months, the last of them at Cannae, and has marched about Italy ever since without anybody daring to stop him. Scipio took Spain from the Carthaginians instead, and then landed in Africa, two days from Carthage. Carthage asked for peace, and called Hannibal home. When he arrived it stopped asking.',
    persia:
      'Hannibal crossed the Alps at twenty-nine and beat every army that Rome sent against him. He was in Italy for sixteen years, with little help from home, and was never beaten there. Then a Roman general landed in Africa, burned two camps and won a battle on the great plains, and Carthage remembered where Hannibal was. He has come home, to a country he left when he was nine, with the men who are left of his army, and has gone inland to find General Scipio.',
  },
  [GATES.id]: {
    macedon:
      'After Gaugamela, Babylon opened its gates, and then Susa, with fifty thousand talents of silver in it. The Great King is in Media, raising another army. Between King Alexander and Persepolis, the capital of the Persians themselves, are the mountains, in winter. He has sent General Parmenion round by the road with the baggage, and taken the Macedonians the short way, through a gorge called the Persian Gates. There is a wall across it. He has attacked the wall once, and been thrown back.',
    persia:
      'The Great King lost the battle at Gaugamela, and Babylon and Susa after it without a fight. He is in Media, raising another army. Persepolis is still his, with the treasure of two hundred years in it, and the short road to it runs through a gorge that Ariobarzanes, Satrap of Persis, has walled. The Macedonian attacked the wall some days ago and left his dead under it. He has not been seen to leave, and his fires burn every night.',
  },
};
