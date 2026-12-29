// A quote or an anecdote about somebody, for the People screen. Each note says who tells it: none of these writers was there, and
// the nearest of them wrote three hundred years afterwards.
export interface Story {
  /** In their own words, unless the note says otherwise. Without quote marks. */
  quote?: string;
  note: string;
}

export const STORIES: Record<string, Story> = {
  alexander: { quote: 'I will not steal my victory.', note: 'To Parmenion, who advised attacking the Persians by night. Plutarch, Life of Alexander 31.' },
  parmenion: { note: 'When Darius offered half his empire, Parmenion said that he would accept if he were Alexander. "So would I," said Alexander, "if I were Parmenion." Plutarch, Life of Alexander 29; Arrian 2.25.' },
  cleitus: { note: 'He had saved Alexander\'s life at the Granicus, by cutting off the arm that was about to kill him. Six years later, at a drunken dinner in Samarkand, Alexander killed him with a spear. Arrian 1.15 and 4.8.' },
  philotas: { note: 'Parmenion\'s son. A year after Gaugamela he was accused of knowing of a plot against Alexander and not reporting it, and was executed. Riders on racing camels were sent to kill his father before the news could reach him. Arrian 3.26.' },
  craterus: { note: 'Alexander is said to have told the two men he trusted most apart: Hephaestion loved Alexander, and Craterus loved the king. Plutarch, Life of Alexander 47.' },
  darius: { note: 'When he heard how Alexander had treated his captured mother, wife and daughters, he is said to have prayed that if he could not keep his throne, nobody but Alexander should sit on it. Plutarch, Life of Alexander 30; Arrian 4.20.' },
  memnon: { note: 'He advised the satraps not to fight at all: burn the crops, fall back, and carry the war to Greece by sea. They suspected him of wanting to prolong a war he was paid for. Arrian 1.12; Diodorus 17.18.' },
  arsites: { quote: 'I will not see one house burned that belongs to my people.', note: 'His answer to Memnon, as Arrian reports it (1.12.10), in other words. After the battle he fled to Phrygia and killed himself, because the Persians blamed him for it (1.16.3).' },
  spithridates: { note: 'Arrian has him behind Alexander with his sword raised when Cleitus cut his arm off at the shoulder (1.15.8). Diodorus calls him Spithrobates and has Alexander kill him with a spear, and gives the raised sword to his brother Rhoesaces (17.20).' },
  mithridates: { note: 'He rode ahead of the others at the head of a wedge of horsemen. Alexander rode out to meet him and struck him in the face with a lance. Arrian 1.15.7.' },
  calas: { note: 'After the battle Alexander made him satrap of Hellespontine Phrygia in place of Arsites, and told him to collect the same taxes as before. Arrian 1.17.1.' },
  azemilcus: { note: 'He was at sea with the Persian fleet when the siege began. When the city fell he was in the temple of Melqart with the chief men and the envoys from Carthage, and was spared. Arrian 2.15.7 and 2.24.5.' },
  diades: { note: 'A pupil of Polyidus, who built the engines of King Philip. A list of famous engineers on a papyrus of the second century BC calls him the man who took Tyre with Alexander. Vitruvius says that he wrote a book about his machines, the ram on wheels and the tower that came apart for the march among them (10.13.3).' },
  nabarzanes: { note: 'Three years after Issus he was one of the men who arrested the Great King and then killed him. He gave himself up to Alexander and was pardoned. Curtius 5.9 to 5.12 and 6.5.' },
  oxathres: { note: 'He fought in front of his brother\'s chariot at Issus until the dead lay in a heap there. After the Great King\'s murder he joined Alexander\'s court, and Bessus, the murderer, was handed to him. Diodorus 17.34; Curtius 3.11 and 7.5.' },
  thymondas: { note: 'The son of Mentor of Rhodes and the nephew of Memnon. He brought the hired Greeks from the fleet to the Great King before the battle, and took 8,000 of them away by ship after it. Arrian 2.2 and 2.13.' },
  amyntas: { note: 'A Macedonian noble who fled to Persia when Alexander became king. He told the Great King to wait on the plain at Sochi, and was not listened to. After the battle he took 4,000 of the hired Greeks to Egypt, tried to seize it, and was killed there. Arrian 2.6 and 2.13; Curtius 4.1.' },
  philip: { note: 'He had lost an eye, broken a collarbone and been lamed in the leg before Chaeronea. Demosthenes, his enemy, said that Philip gave up to fortune any part of his body she asked for, so long as he could live in honour with the rest. Demosthenes, On the Crown 67.' },
  demosthenes: { note: 'He ran from Chaeronea with the rest. The Athenians chose him all the same to give the funeral speech over their dead. Plutarch, Life of Demosthenes 20 to 21.' },
  chares: { note: 'An Athenian general for thirty years, and seldom a lucky one. He got away from Chaeronea, and turns up six years later holding Mytilene for the Persians with two thousand men. Arrian 3.2.6.' },
  theagenes: { note: 'He fell at Chaeronea. Three years later, at the sack of Thebes, his sister Timoclea pushed the Thracian officer who had raped her down a well. Alexander asked who she was, and let her and her children go free. Plutarch, Life of Alexander 12.' },
  scipio: { quote: 'Either put yourselves and your country at our mercy, or fight and conquer us.', note: 'His last words to Hannibal at their meeting before Zama. Polybius 15.8.14. Livy has the two meet again as old men, at Ephesus. Hannibal named the three greatest generals: Alexander, Pyrrhus, and himself. And if you had beaten me? asked Scipio. Then, said Hannibal, I would put myself before Alexander. Livy 35.14.' },
  hannibal: { note: 'He told King Antiochus that when he was nine his father took him to an altar and had him swear never to be a friend of the Romans. He told the story at about fifty, to a king who suspected him of being one. Polybius 3.11.' },
  laelius: { note: 'Scipio\'s friend since they were boys, and with him in Spain and in Africa. As an old man he talked with the historian Polybius, who names him as his source for what Scipio was like. Polybius 10.3.' },
  masinissa: { note: 'He fought for Carthage in Spain before he changed sides. At eighty-eight he beat a Carthaginian army, and was seen the next day in front of his tent, eating a dirty piece of bread. Polybius 36.16.' },
  tychaeus: { note: 'A Numidian chief, who had the best horsemen in Africa, according to Polybius. Hannibal wrote to him before the battle that if the Romans won, Masinissa would have his land. He came with two thousand men. Polybius 15.3.' },
  porus: { quote: 'As a king.', note: 'To Alexander, who had asked how he wished to be treated. Asked if he wanted anything more, he said that everything was in that. Arrian 5.19.2; Plutarch, Life of Alexander 60.' },
  taxiles: { note: 'He had opened his city to Alexander and joined him against Porus, his enemy. Sent to ask Porus to surrender, he was nearly killed with a javelin. Alexander made the two of them friends afterwards, Arrian says. Arrian 5.18.6 to 5.18.7 and 5.20.4.' },
  seleucus: { note: 'He led the Hypaspists against the elephants at the Hydaspes. Twenty years later, as a king, he gave up the Indian provinces to Chandragupta in exchange for five hundred elephants, and won the battle of Ipsus with them. Arrian 5.13.4; Strabo 15.2.9.' },
  hephaestion: { note: 'Alexander\'s closest friend since they were boys. When the Great King\'s mother bowed to Hephaestion by mistake, he being the taller, Alexander told her that she had made no mistake: this man was Alexander too. Arrian 2.12.6 to 2.12.7; Curtius 3.12.' },
  ariobarzanes: { note: 'He held the Persian Gates for a month, by the longest count, with a wall and a hillside of boulders, and is remembered in Iran for it. Arrian 3.18; Curtius 5.3 to 5.4.' },
  perdiccas: { note: 'When Alexander lay dying at Babylon, seven years later, he gave Perdiccas his ring. Perdiccas ruled the empire as regent for two years, and was killed by his own officers on the Nile. Diodorus 17.117 and 18.36.' },
  meleager: { note: 'A brigade commander in every great battle, and never promoted. After Alexander\'s death he led the infantry\'s mutiny against the cavalry officers, and Perdiccas had him killed. Curtius 10.7 to 10.9.' },
  ptolemy: { note: 'He ended as King of Egypt, and wrote a history of the campaigns, which is lost. Arrian used it, which may be why Ptolemy\'s three thousand are in Arrian\'s account of this battle and in nobody else\'s.' },
  bessus: { note: 'After the battle he arrested Darius, stabbed him when Alexander\'s pursuit came near, and called himself King Artaxerxes. Alexander caught him two years later and had him tried as a murderer of his king. Arrian 3.21, 3.25 and 4.7.' },
  mazaeus: { note: 'He nearly broke Parmenion\'s wing at Gaugamela, and three weeks later surrendered Babylon without a fight. Alexander made him its governor: the first Persian he gave a province to. Arrian 3.16; Curtius 5.1.' },
};
