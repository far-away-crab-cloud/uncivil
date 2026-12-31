# To do

Ideas and loose ends for later. Take an item off when it's done or dropped, and add new ones as
they come up.

## Next

- [ ] **Commanders without traits:** nothing was found that shows how Scurry, Mackall, J. K. Duncan, Magruder, Chares, Azemilcus or Epicydes led (`scenario/manners.ts`). Most of the others are judged by articles of the English Wikipedia alone; better sources may change them.
- [ ] **A general who learns a player's habits** (waits for more ideas): one with good judgment notices during a battle what the player does again and again, say always going around the same flank, and answers it, using only what he could see on the field. Goes with tempting a person into a trap.
- [ ] **More than one commander on a side** (talk it through first): only the army's commander counts now. The leading idea: his levels are the base, and each general under him adds or takes away a point on some traits for his own units (Parmenion's wing at Gaugamela, Jackson's under Lee).
- [ ] **Traits on a commander's page drawn like a unit's numbers in the battle panel,** once the traits are final. For now they are five small boxes each (`src/ui/traitList.ts`).
- [ ] **More for the computer's commander** (`src/engine/commander.ts`): ways of fighting for more generals, Alexander, Hannibal and Lee first.
- [ ] **What a general believes** (`src/engine/belief.ts`, [STRATEGIES.md](STRATEGIES.md)) is an important idea for the tactics to come. Use it for an ambush, an attack by night, and generals who are harder to deceive (Napoleon) or easier (Darius).
- [ ] **How to tempt a person into a trap.** What a general believes only deceives the computer: a player sees the true numbers. It is like poker: he may well know the ruse, and has to want to take it anyway. So the bait is something worth having (a shot at the camp, a badly hurt unit, an open road to the objective), and he goes because he thinks he will be there before the sides close. Waits for more ideas; nothing is built until then. What it has to do:
  - Work on somebody who has played the battle 20 times. Surprise works once, so the same soft middle has to be a trap in one game and really weak in the next.
  - Cost a lot to guess wrong, either way: go for the center when it is a trap, and the wings crush you; go for the sides when it is not, and the center does.
  - Not be a pure gamble. There are tells for whoever looks: where the best troops and the riders stand, and whether the middle is thin because he is short of men or because he hides them on the wings. Hard but fun, not a chess engine: whoever wants to learn all 20 tells can, and nobody needs them to enjoy the battle.
- [ ] **More strategies** ([STRATEGIES.md](STRATEGIES.md), Not in the game yet):
  - [ ] Diversion, on top of what a general believes.
  - [ ] Raid on the camp or the wagons, once a battle has some that matter. For the guns there is cavalry takes the guns.
  - [ ] Refused flank.
  - [ ] Give his best troops nothing to fight, which is what Scipio did at Ilipa: the center comes up and only threatens, and the best infantry hits both wings.
  - [ ] The enemy's army first and the objective second. Every strategy leads to the objective when there is one, though Scipio at Ilipa and Hannibal at Cannae were after the army.
  - [ ] Covering a retreat, and pursuit: both were tried and taken out, because nobody has to stop for a unit in front of him ([STRATEGIES.md](STRATEGIES.md)). They only make sense with Zones of control, which is an optional rule and off by default.
  - [ ] Armies that meet with no place to take: advance guard, pursuit. Pursuit was tried and taken out: cavalry in front of a fleeing unit doesn't stop it ([STRATEGIES.md](STRATEGIES.md)). Advance guard can wait: of 76 battles only Chaeronea, under Annihilation, starts with the armies far enough apart for seize the heights. The rest are in reach of each other within a turn or two.
  - [ ] Sieges: relays. Several places at once: Tyre is attacked from three sides already. A sally, and cutting one off, needs a city with a gate to come out of, and neither Tyre nor Syracuse has one.
  - [ ] Ambush, and attack by night: both wait for units that are not seen.
  - [ ] 19 more from the second reading of the books (STRATEGIES.md, Found in the second reading).
- [ ] **The commander decides everything the computer does** ([TACTICS.md](TACTICS.md), What it is for): which tile each unit goes to, whom it attacks, who goes first and who waits. A unit decides nothing, and a way or the odds of an attack are only worked out for him. He thinks again after every move, since nobody knows how an attack will end. A piece at a time, each measured before the next, the time a turn takes too; and once that is done, some freedom is given back to units on purpose, where it makes them more interesting: leave one clear place for it. Whoever stands on a place moved in 2.12.1. Still decided unit by unit in `src/engine/ai.ts`, or by a battle:
  - [ ] The tile and the target (`bestAction`). A tile that two want goes to the one who needs it most (`neediest`); the rest of the choice is still each unit's own.
  - [ ] Whom those go for who are free of their posts in an army that keeps a place: each goes for the nearest. Seen at Cannae, where the end is a brawl. Tried twice and taken out: sending them against named enemies, those nearest to the place first, cost Carthage more than it gained, both with the order to strike (Rome won 5 of 12, and none without) and as a direction only (the lead in strength at the end fell from 351 to 35).
  - [ ] Slingers at Cannae that stand about for the last five turns, one of them unhurt.
  - [ ] Who saves a place that is about to fall (`placeToHelp`, `sendToward`), and `reserveFor` and `alarm` on an order.
  - [ ] `press` on an order: how hard foot goes for a place past the fights on its way.
  - [ ] Which riders get down to take a place, and which come back (`changeHorses`).
  - [ ] Which bridges, breaches and gaps are opened, and how many (`WIDEST`, `MEN_A_BREACH`).
  - [ ] Which worn units are relieved, and by whom (`RELIEF`).
- [ ] **Commanders who still have no strategy.** Since 2.14.0 an attacker has one on 52% of his turns (16% before) and a defender on 51% (32%), in 1 to 6 games of each of 26 battles. Left are:
  - [ ] an army with no place to take or to keep, that only goes for the enemy (`meet` in `src/engine/commander.ts`: Chantilly, Trasimene, Trebia, Williamsport), and both sides of a siege (Tyre, Syracuse): no strategy is made for those;
  - [ ] small Civil War armies, with fewer than 4 units to spare in defense or fewer than 6 in the attack (Brandy Station, Seven Pines, Gaines' Mill, First Bull Run), and sides that need all their places (Seven Pines).
- [ ] **What it costs an army to break,** after the commander decides everything. Units that are hemmed in surrender since 2.13.0. Next: the losses of the retreat go by how surrounded the army is and how many fresh riders the winner has left. One rule for every era, no numbers for single battles. Measured before building it, computer against computer, 2 to 7 games a battle: when an army breaks there are only 1 to 10 units of it left (Gettysburg 1 to 4, Cannae 4 to 6), so a retreat that costs those alone changes little. Of the units that fell, those with no way to the edge of the map past the enemy were 57% of the Romans at Cannae, but 40% of the Confederates at Gettysburg, whose losses are already high enough. The most of an army shut in at one time was 26% at Cannae, and 16% for a Union army that won Gettysburg. Since 2.34.0 Hannibal closes the ring, so this can be measured again. No rule could tell the two battles apart until the commander closed the ring at Cannae: that comes first, then measure again.
  - Gettysburg, where the beaten army got away, is right without it: 23,500 to 25,000 and 23,800 to 25,300 lost in four games, against about 23,000 and 23,000 to 28,000. At Austerlitz the French lose too many, for the Allies' bill has to come from the fighting alone, and about 12,000 of theirs were prisoners. Cannae is the other one to check.
- [ ] **What is left from balancing by win rates.** The historical outcome is what it is, and a person can win by not making the same mistake ([BALANCE.md](BALANCE.md)). Found by searching the battles; to be decided one by one:
  - [ ] Gaines' Mill: the Union army can't break. The Fifth Corps got away in order, but the change was made for its win rate.
  - [ ] Seven Pines: `press: 4` on the Confederates' orders was fitted to one, for an objective the battle no longer has.
  - [ ] Turn limits and breaking points that were changed for a win rate before 1.0.0: not visible in the battles' files, only in the history of the project. Island No. 10 and Fort Wagner got more turns that way.
- [ ] **Hunches, more of them** (`src/engine/hunch.ts`): a general guesses the other side's strategy from five signs. Still to come: signs for a reserve that is held back, guns that are massed and a river that is being crossed, and measuring whether acting on a hunch helps a general who reads well.
- **Fog of war**, later: an army sees only what its own units can see, players and computer alike. How far a unit sees and how fast word of it reaches the general depend on the era and the kind of unit: a rider's report takes time in an ancient army, and a modern one knows almost at once, down to what woods, night, cloud and decoys hide. That is the main difference between the eras, more than the weapons: whoever sees the other first picks the time, the place and the odds. Knowing more wins the choice of the fight, not the fight itself. The guesses about the other side's strategy are first tried with perfect vision, and ask one function what a general can see, so that only that one has to change. A second kind of fog is whether orders arrive in time, or at all: messengers and signals are slow and unreliable, and an order can be late, lost or misread (with Balaclava). Hard parts: remembering where an enemy was last seen, sending out scouts, and keeping it readable for a player.
- [ ] **A chess clock for two players:** a total time for each and an increment, both set before the battle. End turn stops the clock and adds the increment, and the other's starts when his turn opens. Whoever runs out of time loses the battle.
- [ ] **First Bull Run** has gone from 71% Union wins to about 30%, computer against computer, with the strategies of 2.8.0 to 2.11.0 (24 games), and to 1 in 21 by 2.13.0 and none in 15 with 2.14.0.
- [ ] **Attacks that go in piecemeal.** Before the later strategies were in, the Confederates won 3 of 28 games at Gaines' Mill, computer against computer, and 12 of 12 when they gathered for 3 turns first. With 2.27.0 they win 7 of 10 as it is and 8 of 9 when they gather, so there is little left to gain there. Two general rules were tried and taken out, since neither won more: holding back each wave until most of it can attack in the same turn, and going in only when most of the army is up, counting the enemy's whole line (First Bull Run: 10 of 26 Union wins with it, 11 of 28 without).
- [ ] **Fredericksburg:** the Union wins 9 of 10 games, computer against computer, and lost the real battle badly.
- [ ] **Pin and flank loses to nearly everything**, even to an army with no strategy (1 point of 10, STRATEGIES.md, Which strategy beats which), also when it is told to carry it out from the first turn. **Breaking through the middle** does no better: 0 of 10. Find out what goes wrong, and begin it again or take it out.
- [ ] **Cannae's briefing for the Romans explains the trick** (the Celts give ground, the Libyans wait on both sides), which the game itself no longer tells. Decide what it should say.
- [ ] **An entry in the tournament that answers**, as tit for tat does (STRATEGIES.md, Tit for tat): it guesses what the enemy is doing and picks what beats that in the table. Then see whether it beats every fixed strategy.
- [ ] **Train a small neural network on the computer's own games** (to talk through first). The games are played on processors, as in the tournament; the training can run on a graphics card with CUDA, such as an NVIDIA 2060.
  - A first step that is small: a network that looks at a position and says who will win. It could check the eval bar, or help a commander to weigh his strategies.
  - It has to stay fun to play against and in character: the traits decide how a general plays, and a network that only wants to win would make them all the same. It is not to become a Stockfish.
  - It must run in the browser, on a phone too, without a graphics card and without slowing the turns down.
  - To settle: what it is for, what it sees of the map, and how many games it needs. A change of the rules makes old games, and what was learned from them, out of date.
- [ ] **More of the tournament of strategies** (`scripts/tournament.ts`): the plain is played with every strategy forced. Next the hills, and fields for those that need a river, a wall or a narrow way, with an average for each field. Find out why stopping in time beats the oblique order 10 to 0. After pin and flank is mended, look at the hunches again (`HUNCHES` in `src/engine/hunch.ts`): a general who expects to be surrounded, or a weight on one wing, now leans toward pin and flank, which the scores speak against.
- [ ] **Manassas Junction** still falls in 26 of 60 games the computer plays against itself at First Bull Run, 28 before the defenders had a commander, though they win 27 of them now and 15 then.
- [ ] **One set of rules for both games:** what is left is the cover of the ground. Rather Ancient gives none in the open or on an objective, 2 stars on a hill and 1 in corn; the Civil War gives 1, 3, 3 and 2. With the ancient numbers, and the computer on both sides, the Union won First Bull Run 38 times in 40.

## One game: (Un)Civilization

The Civil War becomes an era beside Alexander's and Rome's, in one game (README.md, One engine, more than one war).

- [x] **One build that holds all eras** (`game/`), with its own title picture and main menu.
- [x] **The campaign list and Select battle:** one list for both sides and all wars, the oldest first (`campaignList` in `src/war/campaigns.ts`).
- [x] **One test job:** `npm test` runs everything under the joined game, but for the 40 files that count or check everything of one war, which run with that war alone in the same job (`vitest.config.ts`). `npm run dev` and `npm run build` mean the joined game.
- [x] **The Archives, Achievements and the main menu, era by era:** the era is chosen once, at the top left of any of their screens, with a count beside each (`src/ui/eraBox.ts`, `src/war/eras.ts`). A new era brings its tabs, counts, tunes and dispatches from its own data.
- [ ] **One set of profiles, saves and achievements** for all eras. The medal box of the war medals under "All eras" shows only the two sides of the era that was opened last.
- [ ] **The tutorial:** the ancient one is everybody's, for the basics. The Civil War's camp becomes a short second lesson on what is new there (muskets and bayonets, cannon, digging in), offered when somebody begins their first Civil War campaign.
- [x] **Music:** picking a campaign changes the music to the tunes of its era. The main menu plays one of the title themes there are, of any era, picked at random each time the game opens.
- [ ] **The crab who came in from the cold:** the main menu's crab. The cabin door opens, a crab shuffles in with snow on its shell, warms its claws and goes for somebody's cocoa. Then everybody at the table flaps a cut-out jaw, Python style, and mumbles gibberish at the others (`cutOutMouth` in `src/ui/cutoutMouth.ts` does it for portraits; each face in the title picture needs a mouth of its own cut). It covers no face and no button.
- [ ] **An era of Napoleon** (`napoleon/`). Austerlitz is in, with a campaign of that one battle for each side.
  - A general who sees through a trap says so to whoever set it: "I don't appreciate your ruse, sir", and to Joan of Arc, one day, "Maid of Orleans". Nobody at Austerlitz sets one yet.
  - Prussia's flag has an eagle with one head. Wellington comes with Waterloo.
  - Proposed campaign, in order: Rivoli (1797), the Pyramids (1798), Marengo (1800), Austerlitz (1805), Friedland (1807), Borodino (1812), Waterloo (1815). Austerlitz is built first.
  - These battles are documented unit by unit. Order of battle, ground, times and commanders come from named sources, looked up before anything is built, and noted in the scenario file. Where sources disagree (how many drowned in the Satschan ponds), the notes say so. Whatever is made up for play is marked as made up.
  - Chicken Marengo in the victory dialog of Marengo: the story that it was cooked for Napoleon after the battle is probably a later one.
- [ ] **The Crimean War, an era of its own, with Balaclava** (October 25, 1854), after the commander decides everything. Two campaigns: **Someone Had Blundered** for the British, French and Turks (Tennyson's line), and **The Road to Balaclava** for the Russians.
  - The whole day: the redoubts, the Thin Red Line, the Heavy Brigade, and then the valley.
  - The order that goes wrong. Led by the computer, Lord Raglan means the guns on the heights and the Light Brigade rides for those at the end of the valley. Led by a player, the order goes by messenger, and he sees how it was understood only as they set off. What he does about it is the game: the French cavalry cleared the heights on one side of them.
  - Sources first: who was to blame is still argued about (Raglan, Airey, Nolan, Lucan, Cardigan).
  - Its front pages in the look of the paper prints and wood engravings of the time (the Illustrated London News), as a trial: if it does not work, they go back to the look of the others. The battle itself is big-head pixel art, as everywhere.
  - Russians, Cossacks, hussars and horse artillery are there from Austerlitz, and works and rifles from the Civil War. New are the British and the Turks, the uniforms of 1854, the people, the map, and a crab.
- [ ] **An era of Japan**, soon: which battles is not decided. Its crab could be the heikegani, the real one with the face of a drowned samurai on its shell. The strategies are for every era, and STRATEGIES.md has what Japan's own books and formations add.
- **Every era has a giant crab of its own**, with its own pictures and lines (`CRABS` in each tree's `ui/crab.ts`): a new era brings one, or its battles get another era's. Rome's boss music is still the bronze crab's.
- [x] **Ready for its release:** the pages of the site are for all eras (SEO.md, Several eras), with a new picture for shared links, and the build finds what Most Uncivil's players saved at the top of the site. It is the game at the top since the release of 2.7.3.

## Always

- **A new kind of unit goes on the Unit types screen in the same commit**, the ones that cannot fight included: civilians, wagons, ambulances, whatever comes next. Its description is in `UNIT_STATS` (`src/engine/data.ts`), and its group and tips in `uncivil/src/ui/unitNotes.ts`, with how it sounds in `unitLooks.ts` beside it. The build fails without them. It goes in the tutorial too, and needs a figure for each side.
- **A new person goes on the People screen in the same commit**, even with only a drawn portrait. Whoever speaks or leads in a battle appears by themself; add their Wikipedia page and years to `LIVES` and a story to `stories.ts`. Anyone with a portrait but no battle goes in `WAITING` (`uncivil/src/scenario/people.ts`). Drawn portraits carry a **Drawn** tag there, and each tab counts them: those are the ones still to generate.

## Phones and tablets

Touch controls (`src/ui/touch.ts`) and the phone layouts for battles (`src/ui/phoneView.ts`) and menus (`src/ui/phoneMenu.ts`) are done. What is left:

- [ ] **Held upright**, if it is wanted.
- [ ] **A replay as a QR code or a link.** Share shows the game's address as a QR code (`src/ui/qr.ts`, up to 106 bytes). A replay could be shared the same way: scan it, and the game opens on that battle. The files are 3 to 10 KB now, 1 to 3 KB zipped, and the largest QR code holds 2,953 bytes, too dense to read well from a screen. It needs a packed form of a replay first, a few bytes an order instead of JSON (not measured yet, perhaps under 1 KB), larger sizes of code in `qr.ts`, and a way into the game by the address.

## Another war on the same engine

Everything of the American Civil War is to be in `uncivil/`, so that another war can be a tree beside it (README.md, One engine, more than one war). On December 28, 2026 the code outside `uncivil/` still named the two sides or the war 3,318 times in 169 files (`tests/settingLeft.json`): 1,485 in `src/`, 1,612 in `tests/`, the rest in `e2e/` and `scripts/`. In the order to do it:

- [x] **The battles, people, places and texts** (`src/scenario`), **the pictures and sounds**, the art's sources and the site's pictures are in `uncivil/`.
- [x] **Tables of the war's own facts that were in `src/`:** the real casualties, the tunes, the medals' goals, the newspapers' pictures and the campaign maps' regions are in `uncivil/src/scenario`, `uncivil/src/audio` and `uncivil/src/ui`. That took 662 of the 3,318 away.
- [ ] **Facts that are still woven into code in `src/`:** the newspapers' words (`src/ui/newspaper.ts`, `src/ui/frontPages.ts`), the flags and standards, Chamberlain's song (`src/audio/brevet.ts`). Each is split into the part that draws or plays and the part that says what.
- [x] **The two sides.** The war names its own two (`uncivil/src/sides.ts`), with their words, colors, letters and shapes, and `src/` asks `src/engine/sides.ts`: no file there spells a side. The words in the battles, the save files and the replays are as they were, so nothing old had to be translated.
- [ ] **Sentences and pictures in `src/` that are still this war's:** the news of which campaigns are open (`src/engine/rules.ts`), the note under the last campaign's table, the shoulder straps and collar stars of a portrait drawn by hand (`src/ui/portraits.ts`), the star and the bar on a small flag (`src/ui/draw.ts`), the old replays' adjustments for single battles that are still in `src/replay.ts`.
- [x] **The kinds of unit.** The war lists its own (`uncivil/src/units.ts`), with what each can do, the damage table, what ground costs each, its volleys and its men. The rules name none: they ask `src/engine/kinds.ts` (`can(type, 'builds')`).
- [x] **The pictures and sounds of each kind.** The war brings each kind's pictures, the figures drawn by hand, the counters' symbols, the silhouettes, the sets of Army style, the notes and the sounds (`uncivil/src/ui/unitPictures.ts`, `unitLooks.ts`, `unitNotes.ts`, `armySets.ts`), and the screens ask there. They name a kind 11 times now, in 3 files (`tests/kindsLeft.json`): 9 are the columns that march between battles (`src/ui/interlude.ts`), which go with the screens below, and 2 are a button's picture that is called as a kind is.
- [ ] **The kinds of ground.** `Terrain` is still listed in `src/engine/types.ts`, and the rules ask for a kind of ground by name (torpedoes, a chain of hulks, standing corn). What each is called and costs is the war's already (`TERRAIN` in `uncivil/src/units.ts`).
- [ ] **The screens that are this war:** the two generals of the main menu, the map of the country and the timeline from 1861 to 1865, the campaigns by army, the newspaper.
- [ ] **The tests.** Those about a battle or the war's own data go to `uncivil/tests`. Those about a rule get a made-up battle to stand on, where they now use Bull Run or Shiloh.
- [ ] **The site and the game's name:** `index.html`, `public/`, `scripts/site.ts`, the address, and the keys in the browser's storage (`uncivil.options`) are this game's, not the engine's.
- [ ] **One way in.** A war hands the engine everything through one file (`uncivil/src/index.ts`), and choosing a war is one line. Today `src/` reaches into `uncivil/src/scenario` in about 200 places.
- [ ] **The notes.** RULES.md, LEVELS.md, BALANCE.md, HUMOR.md and CHANGES.md are partly the engine's and partly this war's.
- [x] **Three rules that a war of pikes, chariots and elephants needs.** They are things a kind can do (`Trait` in `src/engine/kinds.ts`: `frontStrong`, `oneCharge`, `frightensHorses`, and `horses` for who is afraid) and name no war; RULES.md chapter 7 has them, `tests/traits.test.ts` tests them by lending them to this war's kinds. No kind of the Civil War has any of them.
  - Not built: a line that opens to let a charge through unharmed. The one charge does a quarter of its damage when it is spent, and that is all.
- [x] **A second war: Macedon.** Alexander against Persia, with Gaugamela as its one battle, led from either side (`npm run dev --setting=macedon`). [macedon/TODO.md](macedon/TODO.md) has what is made, what is left and what is not decided. It is not published.
- [x] **The interface's pictures and the instruments' notes are the engine's** (`src/assets/ui`, `src/assets/notes`), and a war names its own pictures, title and medals in one place each (`<war>/src/ui/pictures.ts`, `title.ts`).

## After 1.0.0

1.0.0 went out on December 27, 2026, with the six open campaigns. Before it every one of their battles was played by hand ([TESTING.md](TESTING.md), Playing by hand). These came out of that and were left for afterward. Each needs a decision first.

- [ ] **Williamsport: the computer never finishes the bridge at Falling Waters.** Its Engineers of the Army lay two of the five tiles and wander off north, and the Union's orders warn of a bridge that never comes. Why: `planEngineer` (`src/engine/ai.ts`) keeps a crew at a marked `bridgeSite` only in a battle without an `exit`, and otherwise bridges only where men who fight are within 6 tiles of the bank (`wanted`), and by then they have gone to the ferry. With the crew kept at it, Longstreet walks over on turns 12 and 13: of 12 games each, the computer on Normal as the Union won 9 before and 4 with it, and computer against computer the Union won 9 and then 6. It is truer to July 1863, when the army crossed there in the night, and too much without fitting the battle again: more units to get over, or a bridge that takes longer.
- [ ] **Williamsport: the computer leaves the ferry landing a turn too soon.** When the river falls on turn 12 its units stop waiting for the ferry and wade, and guns wade one tile a turn. Hill's guns stood on the landing on turn 12, the ferry was back on turn 13, and they were 2 tiles from Virginia when turn 15 ended. Tried: in `goalsFor`, a unit at the landing still takes the ferry when it is in or due on the next turn. In the battle as it is that changed nothing that 12 games show. But in the test "an army that leaves its trenches at once and runs for the ferry mostly does not get away" the Union went from 5 or more wins in 9 to 2: running for the ferry at once becomes the better plan. It goes in together with the bridge, when the battle is fitted again.
- [ ] **Where a routed unit runs.** The rule is "as far from the enemy as half its move takes it" (`fleeTile` in `src/engine/morale.ts`). When it was the whole move, that at Gettysburg sent two Union brigades through the Confederate army and out behind it, where they stood at 13 health: from the edge of the town to the Chambersburg Pike, and from the Peach Orchard to the far side of Seminary Ridge. In 1863 the routed corps ran back through the town to Cemetery Hill. "Away from the enemy and toward its own men" fits better, and makes a rout deadlier in every battle, since a unit that runs to its own line is still near the enemy on the next turn. Look at First Bull Run with it before anything else.
- [ ] **Mistakes of the real generals, as timed orders.** In already, for the computer's units only: the Fifth Corps forming up at Five Forks, and General Pickett's attack on the first day there (`sortie` in `uncivil/src/scenario/fiveforks.ts`). General Sickles moves the player's own brigades at Gettysburg. Not decided: the charge in pieces at Malvern Hill, General Burnside's three hours at Antietam, General Crawford marching off at Five Forks, and General Smith's hesitation at Petersburg.
- [ ] **Cold Harbor on Easy:** the computer on Normal, playing the Union against the computer on Easy, won 12 of 12.
- [ ] **Small things seen in play:**
  - Williamsport ends with "The guns and the main body got away." also when no gun did.
  - Chantilly's Confederate orders say that the Union is about to attack. The computer's Union waits at the road for three turns.
  - A routed unit that cannot get off an objective, because its own men stand all around it, keeps its side from putting a fresh unit there (Gettysburg, Cemetery Hill).
  - A unit that stops within reach of guns in a fort is pinned, and pinned again each turn: a brigade went from 100 health to 14 in three turns, 4 tiles from the guns at Petersburg. That is the rule; the orders could warn of it.
  - The unit card is full to its last line. A new fact about a unit needs something else to go.
  - An idea: draw the edge of the selected unit's range on the map.

## To decide

Questions that came up during the work, with what was chosen meanwhile. Nothing waits for them.

- [ ] **The crab's newspaper** is not on the Newspapers screen, so as not to give the joke away. Should it be there for a player who has met the crab?
- [ ] **Which places get a page:** every name on the maps except signs ("to Nashville") and plain words ("The ford"). Roads have one if something happened on them. Is that too many?

## Content

- [ ] **Appomattox: say why the cavalry rides off.** The Confederate cavalry leaves by the Lynchburg Road on purpose, as most of Fitzhugh Lee's did on April 9, 1865, and each brigade that gets away counts toward the six the Confederates need. To the player it looks like a rout. A note is wanted when the first of them leaves, and a line in the Union's orders.
- [ ] **Newspapers the player has seen** (much later on). Archives > Newspapers shows every front page for now. Later it is to show only those the player has actually read, and the others grayed out. Each profile then has to remember which were shown.
- [ ] **The range of Nerve, to look at again.** It runs from 1 to 9 and is never 0 or 10 (`NERVE_LEAST` and `NERVE_MOST` in `src/engine/morale.ts`), so the steadiest unit still runs 1 time in 10 and the worst still holds 1 time in 10. Whether 0 and 10 should be possible, and whether a point should be worth a tenth everywhere, is open.
- [ ] **Nerve of their own for more brigades.** Only sixteen names have one (`KNOWN` in `src/engine/morale.ts`); everybody else has that of their kind. Green regiments, militia and the hardest veterans of each battle could have theirs.
- [ ] **The computer and facing.** It gains from attacking at the side and from behind, because its forecast counts them, but it does not turn a unit by choice, keep a line so that no rear can be reached, or send cavalry round on purpose.
- [ ] **Advance after a unit is driven back.** The attacker has acted and stays where it is; another unit can step into the tile. A choice to follow up could come later.
- [ ] **Portraits, the rest:** about 80 division commanders on the armies tab still have only a shadow (the full names in `WHO` in `uncivil/src/scenario/leaders.ts`). That is fine for now; anyone who gets a portrait also goes on the People screen, and their name in `WHO` becomes an `@` id.
- [x] **New battles.** The final list is done, and Williamsport came after it: 61 battles (a siege of trenches doesn't suit the game; one with a wall to break does, and Rather Ancient has two). Should there ever be another, a new battle also needs a `CAMPAIGN_STORY` entry, an `edge` reward, a theater (`WEST` in `src/campaign.ts`), a medal column (`build_medals.py`, `COLUMNS` in `src/ui/medal.ts`), star goals (`GOALS` in `src/medals.ts`), a place on the campaign map (`BATTLE_PLACES` in `src/ui/warMap.ts`) and portraits for any new commanders (those who already have one are in `WAITING` in `uncivil/src/scenario/people.ts`).
- [ ] **More battles with boats:** Galveston has the cottonclads, Mobile Bay the Tennessee, and Hampton Roads the Monitor and the Virginia, and Memphis the rams. New Orleans has the run past the forts, and Island No. 10 an army that waits for a boat. Fort Henry has a fort that must be silenced before its garrison gets away, and Plum Point Bend an ironclad that must be kept afloat until help comes. Vicksburg has mortar boats behind an assault on land. A scenario can use `naval`, `upstream`, `dark`, `mortars`, the `chain` terrain, `flagship`, `torpedoes`, `armor`, `aground`, `rams`, `unarmed` and `ferry`. Williamsport has a river that falls (`falls`) and an army that has to bridge it.
- [ ] **Battles outside the six open campaigns are put away** (December 2026): not under Select battle, and their medals not under Achievements. They come back by themselves when a campaign that has them is added to `OFFERED` in `uncivil/src/scenario/openPlans.ts`. The browser tests begin Glorieta Pass and Shiloh by their ids (`fight`) meanwhile.
- [ ] **Random battles, built anew.** The old ones are gone from the code. The weather stations are there to draw the weather from (`STATIONS` in `uncivil/src/scenario/climate.ts`), a battle can start with something on fire (`startFires`) or in a given weather (`startWeather`), and there are spare faces for made-up generals (`portraits-random`).

## Balance

- [ ] **Balance the battles over again**, First Bull Run first, then the other Potomac battles. First Bull Run stays as it is for now: played and won as the Union, and fun. Still to be played as the Confederates. 0.9.0 took out every hidden correction of the armies'
  strength, and every cut made for balance: all units are at full strength unless history or the plot gives a reason, and both
  armies break below 20%. So nothing is balanced now. Use only what a player can see (BALANCE.md). First Bull Run has the Union
  at full strength again (it was cut by 3%) and breaking below 20% like the Confederates (it was 39%). With the computer on both sides the Union wins 39% of 546 games;
  it was 10% with all the corrections. It breaks while holding Henry House or Manassas Junction in 1 to 2% (it was 15%). The Confederates win the place back in 4% of the times
  it is taken, so the full turn it has to be held seldom matters. The medal goals (`src/medals.ts`) of every battle are still those of the old balance.
- [ ] **Battles one side never wins, computer against itself** (December 27, 2026, 0.24.4, 12 games each, standard rules): Gettysburg, the Union won 1 (since 0.24.6, with four more Union brigades, it wins 9 and the Confederates 3); Chantilly, the Confederates won none (since 0.24.7, with Union regiments at 7/10, they win 14 of 24); Petersburg and Five Forks, the Confederates win none; Brandy Station, none of 24; Seven Pines, 1 (since 0.24.9, with the crossroads and Fair Oaks Station as the goal in place of Savage's Station, they win 9 of 24). A player has won each of them except Seven Pines as the Confederates, by a careless script. Check a battle's unit counts and what a unit stands for against the record first: that was the fault at Gettysburg and at Chantilly. For when the balance is looked at; not tuned now.
- [ ] **Nerve, from the six campaigns** (December 27, 2026): half of all routed units were destroyed before they rallied, since any attack destroys one (since 0.24.10 only cavalry can attack a unit in the turn it is routed, and about a quarter are destroyed); and a unit is pinned in only 2 attacks of 100, since few attacks from 2 tiles or more take a fifth of a unit's health. The second is still to be decided.
- [ ] **Star goals after the 20/20 rule** (December 2026). An army that holds its objective at 20/20 cannot break, so going to take a place costs more than when the goals were set. Antietam as the Union: won with 23% left, 1 star, where the goals are 25% and 35%. Look at every battle where the player has to take a place, or count the turn it was won on.
- [ ] **The default difficulty.** The computer plays on Easy unless told otherwise, only because the game was still being balanced (December 2026). All balance numbers are measured on Normal, so on Easy the player wins big: one Gaines' Mill cost the Confederates 86% of their strength. Not yet Normal as the default (December 2026). What the levels change, and how to balance them, is in LEVELS.md. Decide again after a few battles played on Normal: is it fair, and not too hard for somebody new?
- [ ] **Repeating carbines** for Union cavalry from about 1864 (Spencers), set for each unit in the battle's data: on foot, under Dismounted cavalry, they would hit about as hard as infantry or a little harder. Mounted, a small bonus at most: they were fired from the saddle, but not well. Confederates mostly had no cartridges for captured ones. Talk it through first, above all whether they should run out sooner under Ammunition as the price. Needs a balance check of the late battles, Third Winchester and Five Forks first.

## Campaign

- [ ] **Make the campaigns more fun** (December 2026): first the Army of the Potomac's three. What works there goes to the others when they open again.
- [ ] **Open the other campaigns again.** Only the Army of the Potomac's could be played since 0.6.2, and the Army of Northern Virginia's again since 0.17.0. The others are not listed. `OFFERED` in `uncivil/src/scenario/openPlans.ts` says which; `only: null` opens them all, and the skipped browser tests of the whole war run again.
- [ ] **Campaigns by army** (December 2026). The Union armies have theirs, ten campaigns, and Lee's army and the Army of Tennessee three each, the defenders of the Mississippi two, and the Valley, the coast and the Far West one each, in `uncivil/src/scenario/campaigns.ts`, each with its own save, map and ending, and a timeline. To add a battle that is still to build, make sure its id is the one in the list there: `resaca-1864`, `jonesborough-1864`, `petersburg-1864`, `third-winchester-1864`, `fort-fisher-1865`, `prairie-grove-1862`, `westport-1864`. Still to do:
  - Play them, and settle the lists. Army of the Potomac III, Grant and Lee, is the last and perhaps the hardest, but not marked so yet.
  - **The whole war** leads through one side's campaigns in turn (`WAR_ORDER`). Veterans begin afresh with each campaign; carrying them from one to the next of the same army is an idea, not decided.
  - The animated scenes that open each campaign are in `uncivil/src/scenario/openings.ts`, and `src/ui/interlude.ts` plays them. A new campaign needs its own there, and so does one whose battles change. The front page after them is in `uncivil/src/scenario/meanwhile.ts`.
- [ ] **The last five battles of the third campaigns** (December 2026): Petersburg, the Crater, Five Forks, Sailor's Creek and Appomattox. As the Union on Easy none could be lost (by hand in 0.24.46 and 0.24.47, with the standard rules, Petersburg and Five Forks were both lost as the Union, each by two turns), and as the Confederates the campaign ends in five defeats. Give each a clock or a catch: how much got away, and how fast. Done for the last two in 0.20.2: six units away win Sailor's Creek, and five by the Lynchburg Road win Appomattox. As the Union, Petersburg and the Crater can now be lost on time. With commanders counting for Nerve (0.24.0) the Confederates can hold Petersburg, the Crater and Five Forks to the last turn or two. Still open: stars for how many got away.
- [ ] **Several units at once on a phone or tablet** (December 2026). With a mouse a box is dragged over them since 1.25.0. A finger's drag moves the map, so there it needs a way of its own, such as a button that turns choosing on. Orders through commanders, to all their units, are still being thought about.
- [ ] **First Bull Run: it's all right to lose** (December 2026). On hold until it has been played from both sides. Tell the player so before the battle: the Union army really lost it, and the campaign goes on. Then work out better outcomes than won or lost, based on what happens in the fight. The idea for every battle is **better than history**, next.
- [ ] *An idea, not decided:* **better than history.** For battles an army really lost, a defeat could count as a success if it is not too bad a one: more of the army kept than the real general kept, or a longer stand. Each battle would need its own target. Play Army of the Potomac I first, to see whether its early defeats feel bad enough to need it.

- [ ] Balance the battles with the campaign rules on: veterans and promotions make the winning side stronger over time.

## Testing

- [ ] **More tests of the screens** (`e2e/`, with Playwright): the options, one by one. The others open every screen, and play battles (with a mouse, a controller and on a phone), a campaign battle from the map and back, and the tutorial, and save a video.

## The site and search engines

How the site is made for them is in the README, under Found by search engines, and why in [SEO.md](SEO.md).

- [ ] **When a campaign comes back,** take the maps of its battles (`npx tsx scripts/site-shots.ts`): `tests/site.test.ts` fails until each has one.
- [ ] **More pages to read:** the formations (corps and divisions), the newspapers.
- [ ] **A page for each commander,** once the pages by side grow too long: all the campaigns together have several hundred people.

## Dropped for now

Decided in December 2026. Not to be proposed again.

- **Telling Bing and the others at once (IndexNow):** it needs a key file on the site, and nothing that looks like a key or a token is published. They read the sitemap by themselves.
- **Branching battles:** winning some battles opens others.
- **Taking the Civil War out of the engine**, so that the core can serve a game in another setting, such as Rome.
