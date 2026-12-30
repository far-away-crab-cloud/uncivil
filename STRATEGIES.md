# Strategies

What the computer's commander can do with a whole army besides sending everybody at a place together.

This file is where the strategies are decided: which there are, when each fits, when its second part begins, and with which numbers. Change it here first, and the code (`src/engine/strategies.ts`) follows; `tests/strategies.test.ts` fails when the two say different things. Other files point here and repeat none of it. How a single unit then chooses its move is in [TACTICS.md](TACTICS.md).

## How one is picked

- Every strategy is in one list, `STRATEGIES`, for every army of every era. No battle names one, and none is made for one map.
- Each says how well it fits (`fits`, from 0 to 1): the ground, the units he has, and where the enemy stands. The commander takes the one that fits best, or none, when he goes for a place (`take` in `src/engine/commander.ts`), or keeps one (`answer` there).
- Each has two parts. The army begins the first at once, and the second when the moment has come (`begins`). An attacker begins it after 3 turns of waiting at most (one more than the general's `patience`), which count as each strategy says. Once begun, it goes on.
- The general in command changes it (`Manner`): one who wants more odds than most before he goes in (`care`) also waits for more before the second part.
- None is used by a side that has to have all its places, or that has hardly any time left.
- In historical mode (Options, Historical) units keep the orders that the battle gave them, whatever is picked: no post is left for pin and flank, and there is no counterstroke.
- A new one needs an entry in the list, a part here under its name, its numbers in the test's list of facts, and a test on an open field where it fits and one where it does not.

## In the game

### Pin and flank

The foot attacks the enemy's line and holds it there. The riders wait behind the foot, out of reach, and then go around the line together to the place the army came for.

- **Fits:** at least 3 units of riders and 4 on foot that are free to go (one fewer of each once it is under way), and an enemy within 3 tiles of the place, or riders who can get down and take it themselves. It fits better the more of his line stands away from the place.
- **The moment:** a third of his line, by strength, has a unit of ours on foot beside it or has gone past our foot.
- **The way around:** a tile within 2 of an enemy counts as 3 tiles longer, 1 where he is pinned, and the one he stands on 8 (`fieldRound` in `src/engine/ai.ts`). The riders keep within 2 tiles of each other (each tile more costs 1.5 points), and leave alone whoever is not beside them or at the place.
- **No room beside him:** when an enemy stands on the place and every tile beside him is taken, a rider who has come round fights whoever else is within 3 tiles of the place, and does not queue. The same goes for anybody sent to take a place (`noRoomAt` in `src/engine/ai.ts`).
- **While they wait,** an attack on anybody who is not beside them is worth 12 points less to the riders.
- **Nobody sits it out.** Whoever has a post joins in as well, the riders to go around and the others to attack. That goes for those who were to wait for some turn, too. Only those in works stay, those with a second order for later, and at each place of ours the nearest third of those within a turn of it.
- **Both ends:** each unit of riders goes around whichever end is the shorter way for it. With riders on both wings, that closes on the enemy from two sides, like a pincer.
- **Taking it themselves:** riders who can dismount do not wait for the foot. When they reach the place and nobody stands on it, one unit gets down there and starts to take it on its next turn, and the others keep the enemy off. Together they dare more than a unit of riders alone: 5 points of danger for each 100 health, where one alone gets down only at 3. Breaking through the middle ends the same way.
- **A commander who rides** goes with them, and moves last of them.

### Break through the middle

The strongest units go in together where the enemy's line is thinnest, and the riders go through behind them. For a line that nobody can get around, because it reaches from one edge of the map to the other, or its ends rest on water or hills.

- **Fits:** at least 6 units that go for the place, 2 of them riders who are not among the 4 who go in, no way around either end of his line, and a thin spot in it: the 4 are 1.5 times as strong as an enemy there and those within 2 tiles of him. It comes before pin and flank.
- **When a way around opens** before they have broken in, because the end of his line has moved or fallen, the army changes to pin and flank, if it has the riders and the foot for that.
- **Who goes in:** the strongest 4 on foot, or of all if there are fewer on foot, the same ones all through. A commander who fights in person rides through behind them. They stay with one spot until nobody is left there.
- **The moment:** the enemies at that spot have 60 health or less on average, or the one they went for is gone. The turns of waiting count from when the first of the 4 is within 2 tiles of an enemy.
- **Then** the riders go for the place, by the way that keeps them farthest from the enemy (as in pin and flank), and the strongest go on to it as well.
- **The bait:** against a general who is sure of himself, the 2 lightest units of riders go off around the end of his line at once, to draw his riders after them. A commander who fights in person is never bait.
- **Nobody sits it out,** as in pin and flank.

A general who is **sure of himself** (`confidence` in a `Manner`; Darius) reckons with his numbers: when he is 1.3 times as strong as the enemy, he asks for that much lower odds. And when riders of the enemy come more than 3 tiles away from their foot, he sends his own after them, 2 units for each and more the more he outnumbers him, if they are within 8 tiles and have no enemy beside them. A player can bait him too.

### Oblique order

One wing goes in with the best odds that can be had there, and the other hangs back out of reach, so that the enemy's far wing has nobody to fight. For an army that is not strong enough to win everywhere at once. Leuctra.

- **Fits:** at least 6 units that go for the place, no more than 1.2 times as strong as the enemy's whole line, against a line at least 4 tiles long. He has no more riders than we have, or they would get around the wing that hangs back. The half that goes in is 1.5 times as strong as the end of his line: the last unit there and those within 2 tiles of it. Pin and flank and the breakthrough come before it.
- **Which end:** the one where our near half is the stronger against what stands there.
- **Who goes in:** the half of the army that is nearest to that end, the same ones all through. They go for the last unit of his line, then for the next one that is nearest to them. A commander who fights in person makes for the place itself.
- **The moment:** the end they went for has 60 health or less on average, or the unit there is gone. The turns of waiting count from when the first of them is within 2 tiles of an enemy.
- **Then** the wing that hung back comes in too, and everybody goes for the place.

### Beat them one at a time

An army that meets an enemy in two parts holds one with a few units, and goes at the other with the rest.

- **Fits:** at least 6 units that go for the place, and an enemy in two groups of 2 units or more with at least 5 tiles between them, neither of them as strong as our army. The group that is nearer to us is no more than 3 tiles farther from us than the place is, and our main body is 1.5 times as strong as it. Pin and flank and the breakthrough come before it.
- **Who does what:** one unit in 4, those nearest to the farther group, hang back out of its reach and keep between. The others go for the nearer group, no more than 3 at the same enemy. They stay the same ones all through.
- **The moment:** the enemy no longer stands in two such groups. The turns of waiting count from when our main body is within 2 tiles of an enemy.
- **Then** everybody goes for the place.

### Stop in time

An attack that has spent itself holds what it has taken, before the blow that comes back takes it away again.

- **Fits:** a side that has taken at least one place and still wants another, has lost a third of its army, and has a line no more than 0.8 times as strong as the enemy's. It comes before everything else.
- **What they do:** everybody who was to go on goes to the nearest place that was taken, and holds it.
- **It ends** when our line is as strong as his, with men who have come up or by his losses. Then the attack goes on.

### Reserve strike

The best units stay out of the fight until a part of the enemy's line is worn, and go in there together.

- **Fits:** 8 units or more that go for the place, as strong as the enemy's whole line without the ones who wait, when pin and flank does not fit. Not for a general who keeps a reserve in a way of his own (`reserve` in a `Manner`).
- **Who waits:** one unit in 4, the strongest of those who are not within 2 tiles of an enemy yet. They stay the same ones all through.
- **The moment:** an enemy in the fight and those beside him have 60 health or less on average. The turns of waiting count from when the fight begins.
- **Where:** the weakest such spot, and of equal ones the nearest to the place. When there is no enemy left there, the next one. With none left, they go for the place with the others.

### Counterstroke

For a side that keeps a place. The army holds its ground until the attack on it has spent itself, and then goes over to the attack.

- **Fits:** at least 4 units that can be spared from their posts: not in works, not staying with a place, and without orders of their own that name a turn. Not in a siege.
- **The moment:** the enemy has lost a third of his army and a larger share than we have, our line is 1.2 times as strong as his, and nobody is on the way to help him, as far as the arrows at the edge of the map say. It may never come, so nobody goes just because time has passed.
- **What they do:** each strikes the nearest enemy, no more than 8 tiles off, and no more than 3 go for the same one. One in 3 of those within a turn of a place stays with it, the nearest.
- **It ends** when our line is weaker than his. Then they go back to their posts.

### Anchor the line

For the weaker side, when it keeps a place. One end of its line rests on something nobody rides through, and its riders stand at the other.

- **Fits:** the enemy's line is stronger than ours, at least 4 of ours on foot hold the line and at least 2 units of riders can be spared from their posts, and exactly one end of the line has the edge of the map, or water or rock that riders cannot cross, within 2 tiles. Not in a siege. It comes before the counterstroke for as long as the enemy is the stronger.
- **What they do:** the riders go to the unit at the open end and stay within 2 tiles of it. Any who have an enemy within 2 tiles stay where they are and fight him.
- **It has no second part.** Once the enemy is no longer the stronger, the counterstroke takes its place.

## What the books say

What a commander here can act on, boiled down:

- **Know what decides the battle.** Everything goes toward the one place, or the one unit, that wins it: the "center of gravity" of the war colleges. Here: the main place, or the unit an army cannot fight on without (`heart`).
- **Be strong in one spot, and thin everywhere else on purpose.** The attack that only holds the enemy gets few men and a wide front. The main attack gets the best troops, a narrow front, and the reserve behind it. (FM 100-5)
- **A holding attack is what makes the rest work.** It keeps the enemy where he is and makes him send his reserve to the wrong side. Without it, he turns to face whoever goes around. (FM 100-5)
- **Keep a reserve, and send it in whole.** It goes where the fight is being won, or to a wing in danger. A few units at a time are wasted. Until it is clear where the main fight is, it stays in the middle. (FM 100-5, Vegetius)
- **An attack runs out of strength.** After that point it should stop and hold what it has, or the blow that comes back is worse than the one it gave. Losses and distance are what use it up. (Clausewitz)
- **To defend is the stronger way to fight, but it only keeps what one has.** So a defender holds while he is the weaker, and goes over to the attack once he is not: the "flashing sword of vengeance". (Clausewitz)
- **Everything in war is simple, and the simplest thing is difficult.** A plan with two parts works more often than one with five. (Clausewitz)
- **To go around is worth nothing in itself:** only for the fight that it wins. (Clausewitz)
- **Choose the ground for the troops:** open ground with many horses; hills, woods and marsh with many on foot. Weak armies put a river, a hill or a town at one end of their line, and all their horses at the other. (Vegetius)
- **Fight only when better in most things:** numbers, kinds of troops, nerve, ground. If not, wait, raid, or let him come. (Vegetius)
- **All arms at the decisive point, together:** guns, foot and horse at the same spot in the same turn, which is what West Point taught before the Civil War. (Dennis Hart Mahan, after Jomini) The computer sends each unit when its turn comes; the guns do go first.
- **Whoever is in the middle can go to either side sooner** than the enemy can go around him. (Jomini, and Alfred Mahan at the Naval War College) Our defenders use it when they send help to a place; an attacker could beat one half of a divided enemy, and then the other.
- **The middle is a help, and not the point:** the point is still to be the stronger where it is decided. (Alfred Mahan)
- **An army that only stays alive ties the enemy down.** The weaker one avoids the decisive fight, and stays near enough that he cannot turn his back on it: a "fleet in being". (Corbett) It fits a side that wins when time runs out.
- **Leave a beaten enemy a way out**, and do not chase him with scattered units. Trapped men fight to the death. (Vegetius; Sun Tzu, VII 36)
- **Hold him with the ordinary force, and win with the one he does not expect.** (Sun Tzu, V 5) Pin and flank is this.
- **Go where he is weak, and past where he is strong.** (Sun Tzu, VI 30)
- **Make him come to you:** go for something he has to hurry to defend, and he leaves his good ground. (Sun Tzu, VI 5 and 11)
- **First be safe from defeat, then wait for his mistake.** (Sun Tzu, IV 1) That is the counterstroke, and so is meeting an army once its first spirit is gone (VII 29).
- **Do not attack uphill, and do not run after an enemy who only seems to flee.** (Sun Tzu, VII 33 and 34)
- **Strike an army when half of it is over the river.** (Sun Tzu, IX 4) Nothing here does this yet. It would suit Fredericksburg and the Granicus.
- **Twice his number: split him. The same: fight. Fewer: keep away.** (Sun Tzu, III 8 and 9)
- **A formation for each case**, from the Japan of the warring states: the arrowhead breaks through, the fish scales are for the smaller army that goes at one narrow spot, and the crane's wing opens wide to close around whoever comes in. Much of this was only written down in the peace that followed, and in the battles themselves formations often fell apart.
- **Timing is what decides:** know when to attack and when not to, and once he begins to give way, do not let him recover. (Musashi)

And from the makers of games:

- **Three layers:** measure the strength on each part of the map, choose what to do in each part, and only then give orders to units. A map of who is stronger on which tile shows the front line and the weak spots in it. Ours measures around places only, so far.
- **One set of strategies, and generals who differ by numbers** (how bold, how patient), not by code of their own. That is `Manner`.
- **The player has to be able to see it coming and answer it.** A plan that takes a turn or two to unfold, and is named in the commander's orders, is more fun than one that is merely strong.

## Not in the game yet

The most useful first. Each with when it fits, when it does not, and how it could work here.

1. **Double envelopment.** The middle gives ground on purpose, and both wings close behind whoever follows it. Cannae. *Fits* an army with riders on both sides, against a narrower one that comes at it. *Not* without a good deal more strength on the wings. *Here:* pin and flank goes around both ends already; what is missing is the middle that gives ground.
2. **Turning movement.** A part of the army marches far around to a place behind the enemy, and he has to leave his ground. Chancellorsville. *Fits* a wide map with a second place to take. *Not* when either part could be beaten alone.
3. **Feigned retreat.** Units fall back to draw the enemy off good ground, and others wait for him there. Hastings. *Fits* only an enemy who can be drawn, and a player seldom is.
4. **Stay in being.** The weaker army stays just out of reach, near the place, and strikes only at whoever is alone. *Fits* a side that wins when time runs out. *Not* where it has a place to hold. It may be dull to play against.
5. **Assault on works.** The guns go for one stretch of a wall or a trench, a picked few go in there together without stopping to fire, a second wave follows close behind to hold what they take, and the others keep the rest of the defenders busy. Upton at Spotsylvania got in with twelve regiments in four lines, and was thrown out again because nobody came behind him. *Fits* an enemy in works whose place cannot be gone around. *Not* without a second wave. *Here:* the reserve strike and the breakthrough together, with the guns told where to fire.
6. **Delay.** The weaker army sells ground for time: it holds a line until the enemy is about to close with it, falls back to the next one, and so on. *Fits* a side that wins when time runs out and has ground behind it.
7. **Strike an army halfway over a river.** *Fits* a side that keeps a place behind a river with few crossings. *Here:* the counterstroke, with another moment: enemies on both banks.

An ambush, and an attack by night, need rules for units that are not seen, and are left until there are some.

## Where this comes from

- Vegetius, [De re militari, Book III](https://facultystaff.richmond.edu/~wstevens/history331texts/Vegetius.html): the seven orders of battle, reserves, ground. (Read in part, in an old translation.)
- US Army, [FM 100-5, Operations, chapter 9](https://ibiblio.org/hyperwar/USA/ref/FM/FM100-5/FM-100-5-9.html): holding and main attack, envelopment, turning movement, penetration, reserves.
- Sun Tzu, [The Art of War](https://www.gutenberg.org/files/132/132-h/132-h.htm), translated by Lionel Giles, 1910: chapters III to IX. (Read; the numbers above are chapter and verse.)
- [Samurai battle formations](https://samuraihistoryculture.substack.com/p/samurai-battle-formations), and the [Koyo Gunkan](https://en.wikipedia.org/wiki/K%C5%8Dy%C5%8D_Gunkan) of the Takeda. (Search summaries only; which of the formations that chronicle itself describes is not checked.)
- Miyamoto Musashi, [The Book of Five Rings](https://en.wikipedia.org/wiki/The_Book_of_Five_Rings), the Fire book. (A search summary, and general knowledge.) It is about the duel first, and says that the same holds for armies.
- Clausewitz, [On War](https://gutenberg.org/files/1946/1946-h/1946-h.htm), Books I, VI and VII: friction, defense and its turn to the attack, the culminating point. (Search summaries, and general knowledge.)
- US Army School of Advanced Military Studies, [Developing a Theory for Dynamic Campaign Planning](https://apps.dtic.mil/sti/html/tr/ADA194882/index.html): center of gravity, decisive points, culminating point. (Its summary only.)
- US National Park Service, [Teaching Military Strategy at West Point Before the Civil War](https://www.nps.gov/articles/000/teaching-military-strategy-at-west-point-before-the-civil-war.htm), and [Dennis Hart Mahan](https://www.nps.gov/people/dennis-mahan.htm). Historians disagree on how much of Jomini the cadets took with them. (Search summaries only.)
- Alfred Thayer Mahan, [Naval Strategy](https://www.marines.mil/Portals/1/Publications/FMFRP%2012-32%20%20Naval%20Strategy.pdf), his lectures at the Naval War College, and Julian Corbett, [Some Principles of Maritime Strategy](https://www.gutenberg.org/files/15076/15076.txt). (Search summaries only.) The college's own [Milan Vego](https://usnwc.edu/Faculty-and-Departments/Directory/Milan-Vego) wrote its textbook on operational art, which is not online.
- University of Michigan, [lecture on strategy in games](https://web.eecs.umich.edu/~sugih/courses/eecs494/fall06/lectures/lecture19-strategy.pdf): influence maps. Game Developer, [Atriox's commander AI in Halo Wars 2](https://gamedeveloper.com/design/atriox-s-commander-ai-in-halo-wars-2): traits in tables. [Strategic Command](https://www.wikipedia.org/wiki/Strategic_Command_(video_game_series)): three layers. (Search summaries only.)
- Attack on works: [Upton's attack at Spotsylvania](https://www.battlefields.org/learn/maps/spotsylvania-court-house-uptons-assault-may-10-1864) (American Battlefield Trust), [Vauban](https://en.wikipedia.org/wiki/Vauban) on sieges, and the US Army on breaching: [suppress, obscure, secure, reduce, assault](https://www.army.mil/article/286857). (Search summaries only.)
- US Army, [FM 3-90, Tactics](https://irp.fas.org/doddir/army/fm3-90.pdf): the forms of attack (envelopment, penetration, turning movement, infiltration, frontal), and of defense, with delay and withdrawal. (A search summary only.)
- The battles named as examples, and the point about what is fun, are from general knowledge, not from these.
