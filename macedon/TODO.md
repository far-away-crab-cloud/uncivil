# Macedon

A second war on the same engine: Alexander against Persia. `macedon/` is the project's name for its tree, as `uncivil/` is for the American Civil War's; a player never sees either.

It has six battles, Chaeronea (August, 338 BC), the Granicus (May, 334 BC), Issus (November, 333 BC), Gaugamela (October 1, 331 BC), the Persian Gates (January, 330 BC) and the Hydaspes (May, 326 BC), each led from either side, a campaign of them for each side, and a lesson (The Scouts). It is built and run with `npm run dev --setting=macedon`, or `SETTING=macedon` before any build or test.

## Decided for now

- **One art style only: the big heads.** Every unit is one big cartoon figure with a big head, like the Civil War's Army style Big heads, and the portraits and menu pictures are cartoons to match. No counters, no small figures, no other Army styles. Others may be chosen later.
- **The title is "Rather Ancient"**, and under it "Bronze, iron, and the occasional bad omen." (`macedon/src/title.ts`, `macedon/page.json`, and the logo drawn by `macedon/art/build_art.py`). One game for several ancient wars, Alexander's the first. The folder is still `macedon/`, and Alexander and Darius are still the two on the main menu.
- **Where it is played:** `https://uncivil.zaptillion.net/macedon/`, a folder of the Civil War game's site, until it has a name and a place of its own. The deploy on `v1.x` builds it there from `main`, as it builds `/next/`.
- **The interface is the engine's:** buttons, tabs, sliders, markers and stars are in `src/assets/ui`, and the recorded notes of the instruments in `src/assets/notes`. Only what shows a war is made for it.
- **Losing Alexander does not end the battle.** A rule for it exists (`heart` on a battle, RULES.md chapter 10), and Darius uses it: when the King's Kinsmen are destroyed or routed, the Persians have lost. With the same rule for the Royal Squadron the computer's Persians won 16 games of 16 by turn 5, by killing that one unit, so the Macedonians do not have it.
- **Every number of damage is halved** (`HAND_TO_HAND` in `macedon/src/units.ts`). On a plain with no cover, half of both armies was gone in four turns without it.

## What is made

- The units: eleven kinds, one sheet of big heads for each army (`macedon/art/pixellab/sets/`), cut into `units/sets/giants.png` and the silhouettes by `macedon/art/build_art.py`.
- The crab: a giant of bronze, after Talos, with its own pictures (`macedon/src/assets/crab`), words (`macedon/src/ui/crab.ts`) and boss music (`macedon/src/audio/crabTune.ts`). It walks in jerks, as in the old stop-motion films, and creaks.
- The people: sixteen portraits (`portraits/portraits-1.png`). Nobody knows what most of them looked like, and the game says so.
- The main menu: the two kings, the backdrop, the stripes and the logo.
- Pictures for a victory of each side and for a defeat, the two standards, the flags, the medals, the map of Assyria and the picture of Gaugamela.
- The narrator's notices on papyrus, drawn by script.
- The music (`macedon/src/audio/tunes.ts`): the menu's tune is written out from the Song of Seikilos, which is some 400 years younger than the battle. The rest was written for this game, as hardly a tune of the time survives. They are played by a band of its own (`ownBand.ts`, `instruments.ts`): a lyre, reed pipes, pan pipes, low horns and a frame drum, single notes made with ElevenLabs (`macedon/art/notes.ts`), with the engine's flute and bugle. All the battles share them.
- [ ] Notes still to make, when there are ElevenLabs credits: a high natural trumpet, finger taps on the rim of a drum (`trumpet-E4`, `-A4`, `-D5`, `flute-F5`, `tak-3`, `tak-4` and `dum-3` in `macedon/art/notes.ts`), and a carnyx that growls, for Caesar's Gauls.
- The sounds of an attack are recorded (`macedon/art/sounds.ts`, made with ElevenLabs): a clash of spears and shields, cavalry riding in, arrows. The rest is made by the engine as it plays (`src/audio/sfx.ts`).

PixelLab: 46 generations for Gaugamela and the menus, 10 for the buildings, 20 for the Granicus (sixteen portraits and the river), 20 for Issus (sixteen portraits and the plain), 10 for the Persian Gates (the gorge), 10 for the Hydaspes (the river), 10 for Chaeronea (the plain), 49 for 37 more places of all the battles (one each, and twelve made again).

## The campaign

Seven battles are planned, built one at a time, in the order they were fought. The two campaigns (`macedon/src/scenario/plans.ts`) grow as each is added.

- [x] Chaeronea, 338 BC: Alexander at eighteen, under his father Philip, against Athens and Thebes.
- [x] The Granicus, 334 BC.
- [x] Issus, 333 BC.
- [x] Tyre, 332 BC: the last day of the siege. Walls that are battered down, ships that land troops and the mole are in the engine (RULES.md, 16). Not in it: starving a city out, building engines during a battle, mines under a wall, fireships.
- [x] Gaugamela, 331 BC.
- [x] The Persian Gates, 330 BC.
- [x] The Hydaspes, 326 BC.

After the maps:

- [x] **A hero** (`hero` in `macedon/src/units.ts`, the trait `inspires`): one person and his guard, shown as one figure, who can fight a unit of infantry alone. Alexander and Darius, in the six battles they rode in. Alexander's fall costs his army his command and does not end the battle; Darius's does. The units keep the names of their guards, which the orders and the history use.
- [ ] **Heroes on foot.** The kind rides, so Philip at Chaeronea is still with the Royal Guards, and Alexander at Tyre with the Hypaspists: a hero on foot needs a figure and a kind of his own. Porus has his elephant.
- [ ] **Issus is harder for the Macedonians with heroes.** Eight games of the computer against itself: they won one, and four with both kings as plain heavy cavalry. Darius is harder to rout.
- [ ] **Slingers.** They would be Javelineers as the kind stands, but they outranged javelins: either a reach of their own or the archers' kind.

## Left to do

- [ ] **The map of Asia** (`asia()` in `macedon/art/build_art.py`) is rough shapes: coasts from the small map, mountains by formula.
- [ ] **The Granicus is not balanced.** Ten games of the computer against itself at ten turns: the Macedonians won all ten, on turns 7 to 9. It stands at nine turns, not measured again.
- [ ] **The Persian Gates are not balanced.** Ten games of the computer against itself at six turns: the Macedonians won eight, on turn 5 or 6. At eight turns they won all ten.
- [ ] **A battle that begins before sunrise shows no time of day**, in a year before Christ: the moon is worked out from a year of four figures (`timeOf` in `src/engine/clock.ts`). The Persian Gates begin at sunrise for that reason.
- [x] **Pages for search engines**: 14 of them, made with the build ([SEO.md](../SEO.md), Another war's pages). `/macedon/` may be indexed since 1.8.1.
- [x] **Pictures of the places.** All 51 have one, and a test sees to it that a new one gets one too.
- [x] **A battle names its sides** (`sides` on a battle, `sideIn` in `src/engine/sides.ts`): the rules, the battle screen, the summary, the scrolls and the list of battles use them.
- [ ] **The second side has no name that fits all its battles.** A battle's own screens say "Indian" at the Hydaspes, the campaign's table and map and the list of replays too. The tabs of the Units, People and Achievements screens and the campaign of the second side still say "Persian" and "The Great King's Army", with an Indian battle in it: it wants a wider name once it leads Indians and Greeks.
- [ ] **Indians look like Persians.** The Indian foot, horse and bowmen at the Hydaspes are drawn with the Persian figures, and Porus's chariots as scythed ones. Figures of their own would cost about 40 generations.
- [ ] **A battle of three sides, all against each other**, is wanted some day. The engine knows exactly two (`otherSide`, the first side). Candidates to look into, with what is history and what is not said plainly: Messana, 264 BC (Rome, Carthage and Syracuse around one city, though the last two joined against Rome for a while), and the wars of Alexander's successors.
- [ ] **Issus is not balanced.** Ten games of the computer against itself: the Macedonians won four and the Great King six, every one on turn 9 or 10.
- [ ] **Fifteen portraits wait for their battles**: the lower half of `portraits-2.png` (Porus, Philip, Azemilcus, a Scythian chief, Demosthenes) and most of `portraits-3.png` (the Great King's mother, Sitalces, a Cretan, Seleucus, Porus's son, Taxiles, an elephant driver, Theagenes, Chares, the engineer Diades).

- [ ] **A page of its own.** The page's title and the text under the game come from `macedon/page.json` (`warPage` in `vite.config.ts`); the icons, the description for links and the rest of `index.html` are still the Civil War's (TODO.md, "The site and the game's name").
- [x] **Publishing:** the deploy builds this war from `main` into `/macedon/` each time it runs on `v1.x`, with saves of its own, and asks search engines to leave it alone.
- [ ] **A charge bonus:** more melee damage for a unit that moves in and attacks in the same turn, for heavy cavalry and the Gauls above all. Scythed chariots have a charge rule already. Show the numbers in a table first.
- [ ] **Indian chariots as a unit of their own.** Porus's carried two archers and drivers who threw javelins (Curtius 8.14.2 to 8.14.3), and had no scythes: a ranged attack at 2 tiles, and no single charge. They need figures.
- [ ] **More recorded sounds:** chariots, an elephant, horns.
- [ ] **A line that opens** to let the chariots through unharmed. The chariots have one charge, and do a quarter of their damage after it: that is all.
- [ ] **The balance.** The computer against itself, 16 games by the standard rules: the Macedonians won 7 with every number at 0.6 of the first table and 13 at 0.45. It stands at 0.5, not measured further. Battles end around turn 7 of 14.
- [ ] **The jokes** have not been read against HUMOR.md.
- [ ] **What the two wars still write twice:** the shape of the papers, the climate, the flags and the places is copied from `uncivil/src`, where `src/war` should have it.

## The war with Hannibal

A second war in this game, 218 to 202 BC, with a campaign for Rome and one for Carthage. Rome has the first side's place in the engine (red, square, from the left) and Carthage the second's. `rome` and `carthage` are peoples of their own (README.md, More than two peoples).

- [x] **Zama, 202 BC**, from either side, with legionaries, triarii, warriors, slingers and lines that relieve each other. The computer against itself, 16 games: Rome 10, Carthage 6, nearly all on the last turn.
- [x] **Polybius and Livy tell the Roman battles**, in place of the year as the narrator, and bicker about it: Polybius is proud of having talked to people who were there, and Livy has the better stories. What they really wrote is kept apart from what is made up for them. Zama gets them too.
- [x] **Ilipa, 206 BC**: Scipio puts his weak troops in the middle, holds Hasdrubal's best there, and breaks the two ends. The computer against itself, 16 games: 8 each, nearly all on turn 9 or 10. Hasdrubal's foot starts at 90 for want of breakfast; at 100 Rome won 2 of 16, at 85 it won 14.
- [x] **Cannae, 216 BC**: the ring. The middle that gives way is an order of its own, Give ground. The computer against itself, 16 games: Hannibal 9, Rome 7. With a turn less Rome won 3, and without the bonus for the Libyans' Roman armor 13.
- [x] **The Trebia, 218 BC**: in the snow. Rome wins by getting four of its ten legions off the map, as ten thousand men did. Mago's ambush is not shown to a player who leads the Romans (`secret` on reinforcements). The computer against itself, 16 games: Rome 9, Hannibal 7.
- [x] **Lake Trasimene, 217 BC**: the column on the shore road, in the mist. Rome wins if it still stands when the mist lifts, and loses if Flaminius is killed. The computer against itself, 16 games: 8 each, with 8 turns and the Romans at full strength. At 90 they won 3. The objective box names the one unit an army cannot lose (`preciousUnit`).
- [x] **The Metaurus, 207 BC**: Nero goes round behind the Roman army. The computer against itself, 16 games: 8 each, with Hasdrubal's foot at 95. At 85, with one Roman unit more and one of Ligurians less, Rome won all 16.
- [x] **Syracuse, 213 BC**: the assault that Archimedes beat off. The computer against itself, 16 games: Syracuse 9, Rome 7. With a third set of engines and a wall of 25 Rome won none.
- [x] **Pictures on the scrolls** of all seven battles, old prints and paintings in the public domain (`macedon/src/assets/papers/CREDITS.md`), and of Alexander's battles too. A test sees to it that every battle has one whichever side wins.
- [ ] **Units that move.** Every big head here is one still picture. Some of the Civil War's sets have eight pictures for each unit, the frames of its motion (`uncivil/src/assets/units/sets/sets.txt`): the ancient units can have the same later.
- [ ] Appian on Zama has not been read directly, only Polybius and Livy.

## What history does not settle

- The elephants. Arrian lists fifteen in the Persian order of battle (3.11) and says nothing of them in the fighting. They are in, at 60 of 100.
- The iron spikes are Curtius's (4.13), and no other writer has them.
- The numbers and the losses. The ancient figures disagree widely, and the game says so where it gives them.
- The raid on the Macedonian camp is told by Curtius (4.15) and Diodorus (17.59), not by Arrian in the same way.

## To decide

- The game's title, and where it is published.
- Whether Gaugamela stands alone or opens a campaign (the Granicus and Issus come before it).
