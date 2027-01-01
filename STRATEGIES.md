# Strategies

The plans the computer's commander can choose from for his whole army, besides sending everyone at an objective together.

This file is where strategies are decided: which ones exist, when each fits, when its second phase starts, and the numbers it uses. Change it here first, and the code (`src/engine/strategies.ts`) follows; `tests/strategies.test.ts` fails when the two disagree. Other files link here instead of repeating it. How a single unit then chooses its move is in [TACTICS.md](TACTICS.md).

## Terms

- **The place:** the objective the army is attacking or defending.
- **Attacking units:** the units with orders to take the place.
- **Free units:** units of a defending army that can leave their posts. They aren't in fortifications and haven't been told to stay with an objective.
- **Cavalry:** every kind of unit that rides into the fight, but not chariots. **Units on foot** are neither mounted nor pulled by horses.
- **Trigger:** what starts a strategy's second phase.
- **Wait limit:** how long an attacker waits for the trigger before starting the second phase anyway. Each strategy says when the count starts.

## How a strategy is chosen

- All strategies are in one list, `STRATEGIES`, shared by every army in every era. No battle names one, and none is made for a single map.
- Each strategy scores how well it fits (`fits`, from 0 to 1), based on the terrain, the available units and where the enemy is. The commander uses the best fit, or none, when he attacks a place (`take` in `src/engine/commander.ts`), defends one (`answer`, same file) or has none and goes for the enemy (`meet`).
- **No third try:** an attack strategy that has failed twice at the same place isn't chosen there again in that battle. It has failed when its second phase has started and it ends without the place being taken. Stop in time and reconnaissance in force don't count.
- Each has two phases. The first starts right away, and the second when its trigger is met (`begins`). An attacker starts it after 3 turns of waiting at most (one more than the usual general's `patience`; good timing adds to that, see [What a commander is like](#what-a-commander-is-like)). Once the second phase has started, it doesn't go back.
- The commanding general's personality (`Manner`) changes it: one who wants better odds than most before attacking (`care`) also wants better odds before the second phase, and is quicker to pick a strategy that avoids a fight: delay, keep out of reach, hold the narrows, or draw the defenders off.
- When time is nearly out (3 turns more than half of the army needs to get there), the commander only picks strategies that get nearly everybody into the fight at once: pin and flank, the breakthrough, cavalry takes the guns, and win on the wings. A second phase that has already started continues.
- **An enemy who is caught off guard isn't waited for.** While at least a quarter of his line, by strength, isn't ready for an attack (Montgisard, Chancellorsville, Okehazama), the commander chooses as if time were nearly out, and the army goes in at once. Tempting out an enemy who is having his lunch only gives him time to finish it.
- **An army within the enemy's reach doesn't wait.** When the enemy has a place to capture, so that he will come, and can hit at least three quarters of the attackers where they stand, by strength, the army goes in at once, and the second phase of its strategy begins: the cavalry that was to ride through later rides now.
- **Nobody misses the battle** (`JOINED` in `src/engine/strategies.ts`). In pin and flank, the breakthrough, the diversion, and hammer and anvil, some units are sent away or wait. Once a third of the enemy line, by strength, is within 2 tiles of our units on foot, the battle has begun, whether the plan was ready or not. The second phase starts, and those who were sent away attack the enemies in that fight from the side and from behind, no more than 2 on the same one. Only when none are left do they go on to where they were sent. The diversion and hammer and anvil also stop waiting when a third of his line comes within 7 tiles, as he is attacking us then.
- **Nobody only stands there.** In forcing a crossing, holding the crossings lightly, moving to our kind of ground, the massed battery, and hammer and anvil, a unit that was sent to a spot or told to wait attacks an enemy who comes within 3 tiles of it, no more than 3 on the same one.
- **An army with no place to take** uses five of the attacks as well (`meets`): the oblique order, beat them one at a time, exploit a success, attack in echelon, and cavalry takes the guns. The middle of the enemy line is the place then. While the enemy is getting away it uses only the two that wait for nobody: exploit a success and cavalry takes the guns.
- A defender's free units include those ordered to attack and those ordered to hold until a certain turn.
- In historical mode (Options, Historical) units keep the orders the battle gave them, whatever the strategy: nobody leaves a post for pin and flank, and there is no counterstroke.
- **An army that has to hold all of its objectives,** like the French at Austerlitz, attacks them all at once. The units that go for the main one use a strategy, and the others go straight for theirs.
- **Traps and fighting withdrawals are chosen first:** double envelopment, feigned retreat, delay, keep out of reach, mobile defense, hold the narrows, wait behind the crest, spoiling attack, hold the crossings lightly, move to our kind of ground, hold the walls when he is inside and second wall behind the breach, and also a strike at a river crossing, shifts on the wall, strike with the free wing, strike him as he goes past and reserve behind the wing once their trigger is met. Units with a role in one of these aren't called away to help elsewhere.
- To add a strategy, add an entry to the list, a section here with the same name, its numbers in the test's list of facts, and two tests on an open field: one where it fits and one where it doesn't.

## What a commander is like

Every commander has the same nine traits, each from 1 to 5. The levels are in `scenario/manners.ts` of each war, each with what it is based on, and `src/engine/manner.ts` turns them into the numbers below. The People screen shows them on the commander's page. A trait is what somebody is like, not one thing he does in one battle, and no trait names a strategy or a map. A battle names who commands in `chief`; a commander nobody has rated plays the usual way and has no traits on his page.

| Trait | Levels 1 to 5 | Usual | What it does |
|---|---|---|---|
| Judgment | 0, 0.3, 0.6, 0.8, 1 | 0 | How well he sees through a decoy or a front that looks weak. At 5 nothing deceives him. |
| Timing | 0, 0.25, 0.5, 0.75, 1 | 0 | How many more turns he waits for the trigger of a strategy: his patience times this times 1.5, rounded, and at most a quarter of the turns that are left. A general with no patience misses his moment, however good his timing. From 0.75 he also keeps to a breakthrough once his assault group is in, and counts 3 or more tiles in a row with no enemy as a gap. |
| Courage | 2, 1.5, 1, 0.75, 0.5 | 1 | How much danger to the unit he fights with counts: below 1 only while he goes in with a strategy whose second phase has begun, above 1 always. Only where he is on the map in person. |
| Tenacity | 0.8, 1.2, 2, 3, Infinity | Infinity | How many times as strong as his own units within 2 tiles of him the enemies there have to be before he draws back up to 3 tiles, with up to 2 units next to him (`src/engine/tenacity.ts`). Only where he is on the map in person. Where losing his unit loses the battle, it also sets how much he minds a tile the enemy could reach next turn: 1.5, 1.5, 1, 0.7 or 0.7 times as much as usual. |
| Caution | 1, 1.2, 1.5, 1.7, 2 | 1.5 | How many times as strong as the enemy he wants to be before he attacks. It also changes when a second phase starts, and how many he leaves behind at an objective he holds. |
| Patience | 0, 1, 2, 3, 4 | 2 | How many turns he waits for his units to come up. |
| Stubbornness | 0.3, 0.4, 0.5, 0.7, 1 | 1 | The share of the attackers he loses before he pulls back to regroup. 1 means he never does. It is also how much better another strategy has to fit before he leaves the one he has: 0.1, 0.25, 0.4, 0.6 or 0.8, usually 0.5. |
| Reserve | 0, 0.1, 0.2, 0.25, 0.33 | 0 | The share of the attackers he holds back, rounded down: those farthest behind, and nobody with a part in a strategy that has begun. His strategy is judged by the others, and carried out by them. |
| Overconfidence | 0, 0.25, 0.5, 0.8, 1 | 0 | How much his numbers lower the odds he wants, and how many cavalry units he sends after a decoy. Where losing his unit loses the battle, it is also how many tiles beyond his post he goes to attack while his army is the stronger: 0, 0, 1, 1 or 2. He never does so where more than one enemy unit at full health could reach him next turn. |

## What a general believes

What a computer general believes is tracked separately from what is true (`src/engine/belief.ts`). He chooses attacks by what he believes, and the fight is resolved by what is true. That makes it possible to deceive him. A player always sees the true numbers, and so do the player's units when they pick a target automatically.

- **A unit ready to give ground looks weak.** He thinks an attack on its front does 1.4 times the usual damage. It really does 40% less, and it draws him in. The bait goes beyond the damage: such an attack is worth 30 points more to him, more than any other fight, so every unit that can reach that front attacks it. The exceptions are the unit his army can't fight on without, units on their way around the enemy, and units that can take or save an objective.
- **A decoy looks like easy prey.** Attacking a unit that shows itself to draw the defenders off is worth the same 30 points more to him, except for his unit on the objective itself.
- **Some generals see through it.** Judgment runs from 1, who believes everything he sees, to 5, who is never fooled. Napoleon has 5, and his page on the People screen says so: "I don't appreciate your ruse".
- **To come:** ambushes and night attacks can be built on this.

## What he thinks the other side is doing

Each turn a computer general guesses what the other side is up to, and lets it count when he picks his own strategy (`src/engine/hunch.ts`). He never looks into the enemy's orders. He goes by signs on the map, and he can read them wrong. For now he sees every enemy unit; when fog of war comes, only what he can see will count.

| Sign | What there is to see | Read right | Read wrong |
| --- | --- | --- | --- |
| Hollow | Most of the middle third of the enemy line is 2 tiles or more behind both ends | They want to surround him | They are weak in the middle |
| Back | The enemy line has moved back 1 tile or more on average since last turn, not counting units it lost | They only pretend to retreat | They are in retreat |
| Round | 3 or more cavalry units are 2 tiles or more beyond the end of his line | They come around his wing | They only hold their ground |
| Middle | 60% of their strength or more is in the middle third of their line | They want to break through the middle | They only hold their ground |
| Wing | 60% of their strength or more is in one outer third | They put their weight on one wing | They want to break through the middle |

- **That they want a place needs no reading.** When an enemy unit stands on an objective he has to hold, or at least 3 are within 3 tiles of it, he says that they are trying to take it, and is sure of it, however many of his own are there. He goes on reading the signs meanwhile, and they alone count when he picks a strategy. Once the enemy is gone from there he says what he makes of them again.
- **It takes a line.** With fewer than 6 enemy units in the line there are no signs.
- **One roll per sign.** When a new sign appears, the battle's own luck decides whether he reads it right. The chance is 35% with Judgment 1 and 95% with Judgment 5, so even Napoleon can be fooled. Overconfidence takes away up to 60% of that chance: he shrugs off what he doesn't want to see. A general without traits reads signs like Judgment 3.
- **He keeps the hunch until a new sign appears.** A sign he has seen in the last 3 turns isn't new: lines sway back and forth in a fight, and that tells nobody anything. Each turn that he still sees the sign he gets surer: by 20% with Judgment 1, up to 50% with Judgment 5, and never above 95%.
- **He acts on it when he is sure enough,** and Caution says when: at 33% with Caution 1, 50% with Caution 3, 67% with Caution 5.
- **What it changes:** strategies that answer what he expects fit better, by 0.1 to 0.3, and those that would play into it fit worse. It never makes a strategy possible that doesn't fit the ground, with one exception: a general who expects to be surrounded can pick the [answer to an envelopment](#answer-to-an-envelopment) without seeing through the trap otherwise. A strategy whose second phase has begun isn't touched. The numbers are in `HUNCHES`.
- **Show commander orders** says what he thinks on the Orders page of the side panel, also when he is wrong, and under it what the enemy is really doing. That is for whoever watches. The general never learns it. Against a player it is left out. Dotted violet arrows show where he thinks each enemy unit will go, and one violet dot that he thinks it stays. Pointing at the name of a strategy explains it. The Strategies page in the Archives plays each one out with a few counters. There are none when he thinks they are weak in the middle or only hold their ground, since nobody moves then.
- **An army led by a player has no general who can be asked,** so the page reads it from the same signs at the end of its turn (`look` in `src/engine/hunch.ts`, kept in `state.looks`). That reading never takes one sign for another and gets surer as Judgment 3 does, by 35% a turn. It is for the players only: no general hears of it. Two players see it for both armies.
- In historical mode there are no hunches, because there are no strategies.

## In the game

### Pin and flank

Units on foot attack the enemy line and keep it busy. The cavalry waits behind them, out of reach, then rides around the line together to the place.

- **Fits:** at least 3 units of cavalry and 4 on foot that are free to go (one fewer of each once it is under way), and either an enemy within 3 tiles of the place or cavalry that can dismount and take it themselves. The farther the enemy line stands from the place, the better it fits.
- **Trigger:** a third of the enemy line, by strength, is pinned: it has one of our units on foot next to it, or has moved past them. Or the battle has begun (above), and then the cavalry attacks the pinned line from the side and from behind before it goes for the place.
- **The route:** a tile within 2 of an enemy counts as 3 tiles longer, 1 if that enemy is pinned, and the enemy's own tile 8 (`fieldRound` in `src/engine/ai.ts`). The cavalry units stay within 2 tiles of each other (each extra tile costs 1.5 points), and ignore enemies who aren't next to them or at the place.
- **When the place is blocked:** if an enemy stands on it and every tile next to him is taken, cavalry that has arrived attacks any other enemy within 3 tiles of the place instead of queuing. The same goes for any unit sent to take a place (`noRoomAt` in `src/engine/ai.ts`).
- **While waiting,** the cavalry values an attack on an enemy who isn't next to it 12 points lower.
- **Everyone joins in.** Units with a post leave it, the cavalry to go around and the rest to attack, even those ordered to wait until a certain turn. Only four groups stay: units in fortifications, units whose wait is history itself (`fixed`), units with a second order for later, and the nearest third of the units within a turn of each objective we hold.
- **One end, or both:** all of the cavalry goes around the same end of the line, the one that is nearer to most of it, and keeps to it once the second phase has started: a tile past the other end counts as 20 tiles longer. Only an army 1.5 times as strong as the enemy line goes around both, each unit around the end that is closer for it, like pincers. Attacking the center and both ends at once is a fatal error for anybody weaker (Jomini, XXI). When only one end is open, they take that one.
- **Taking the place themselves:** cavalry that can dismount doesn't wait for the infantry. When it reaches the place and nobody is on it, one unit dismounts there and starts to take it on its next turn, while the others keep the enemy away. As a group they accept more risk: 5 points of danger for every 100 health, where a lone unit only dismounts at 3 or less. Breaking through the middle ends the same way.
- **A mounted commander** goes with the cavalry and moves last.

### Break through the middle

The strongest units attack together where the enemy line is thinnest, and the cavalry goes through behind them. This is for a line nobody can get around, because it runs from one map edge to the other or its ends rest on water or hills.

- **Fits:** at least 6 attacking units, 2 of them cavalry outside the assault group of 4; no way around either end of the enemy line; and a thin spot in it, where the 4 are 1.5 times as strong as an enemy and those within 2 tiles of him. It is chosen ahead of pin and flank.
- **If a way around opens** before they have broken in (for a general with good timing: before the assault group has been sent in), because the end of the line has moved or fallen, the army switches to pin and flank, provided it has the cavalry and the units on foot.
- **The assault group:** the 4 strongest units on foot, or the 4 strongest of any kind if there aren't enough on foot. The group doesn't change. A commander who fights in person rides through behind it. The group stays on one spot until no enemy is left there.
- **Trigger:** the enemies at that spot average 60 health or less, or the one they went for is gone. The wait limit counts from when the first of the 4 is within 2 tiles of an enemy.
- **Then** the cavalry goes for the place by the route that keeps it farthest from the enemy (as in pin and flank), and the assault group goes on to it too.
- **Decoy:** against an overconfident general (level 4 or 5), the 2 lightest cavalry units set off around the end of his line at once, to draw his cavalry after them. A commander who fights in person is never used as a decoy.
- **Everyone joins in,** as in pin and flank.

An **overconfident** general (the trait Overconfidence) relies on his numbers: at level 5, like Darius, one who is 1.3 times as strong as the enemy accepts odds that much lower. Lower levels do it in part. And when enemy cavalry is more than 3 tiles away from its infantry, he sends his own after it: 2 units for each, and more the more he outnumbers the enemy, if they are within 8 tiles and have no enemy next to them (at level 5, and fewer below it). A player can bait him this way too.

### Oblique order

One wing attacks with the best odds available, while the other stays back out of reach, so the far end of the enemy line has nobody to fight. This is for an army that isn't strong enough to win everywhere at once. Example: Leuctra.

- **Fits:** at least 6 attacking units, no more than 1.2 times as strong as the whole enemy line, against a line at least 4 tiles long. The enemy has no more cavalry than we do, or it would get around the wing that stays back. The attacking half is 1.5 times as strong as the end of his line: the last unit there and those within 2 tiles of it. Pin and flank and the breakthrough are chosen ahead of it.
- **Which end:** the one where the half of our army closest to it has the bigger advantage.
- **The attacking wing:** the half of the army closest to that end. It doesn't change. It attacks the last unit in the line, then the next closest. A commander who fights in person heads for the place itself.
- **Trigger:** the enemies at that end average 60 health or less, or the unit there is gone. The wait limit counts from when the first attacker is within 2 tiles of an enemy.
- **Then** the other wing joins in, and everyone goes for the place.

### Beat them one at a time

When the enemy is split in two, a few units hold one part while the rest attack the other.

- **Fits:** at least 6 attacking units, and an enemy in two groups of 2 units or more with at least 5 tiles between them, neither as strong as our army. The closer group is no more than 3 tiles farther from us than the place is, and our main force is 1.5 times as strong as it. Pin and flank and the breakthrough are chosen ahead of it.
- **Roles:** one unit in 4, those closest to the farther group, stays out of its reach and between the two groups. The rest attack the closer group, no more than 3 on the same enemy. The roles don't change.
- **Trigger:** the enemy is no longer in two such groups. The wait limit counts from when our main force is within 2 tiles of an enemy.
- **Then** everyone goes for the place.

### Stop in time

An attack that has run out of strength holds what it has taken, before a counterattack takes it back.

- **Fits:** a side that has taken at least one objective and wants another, has lost a third of its army, and has a line no more than 0.8 times as strong as the enemy's. It is chosen ahead of everything else.
- **What happens:** every unit that was going to attack goes to the nearest captured objective and holds it.
- **Ends** when our line is as strong as the enemy's, through reinforcements or his losses. Then the attack resumes.

### Turning movement

Part of the army marches around to a second objective behind the enemy. He has to turn away from the first or lose the second. Example: Chancellorsville.

- **Fits:** at least 8 attacking units, and a second objective to take that is at least 6 tiles from the first. The flanking force, a third of the army, is 1.5 times as strong as the enemies within 3 tiles of the second objective, and the rest are at least 0.6 times as strong as the enemy line, so neither part can be beaten alone.
- **The flanking force:** the third of the army that can get there first, cavalry above all. It doesn't change.
- **Meanwhile** the others stay out of reach and threaten the first objective.
- **Trigger:** the flanking force has arrived, and the enemy has turned to it: those still closer to the first objective are no stronger than our units in front of it. It has arrived once one of its units is within 3 tiles of the second objective, or has an enemy within 2 tiles. The wait limit counts from then.
- **Then** the others attack the first objective while the flanking force takes the second.

### Assault on fortifications

A few picked units attack one spot in a trench or wall together, and a second wave follows close behind to hold what they take. Upton broke in at Spotsylvania with twelve regiments in four lines, and was driven out again because he wasn't properly supported.

- **Fits:** at least 8 attacking units, and at least 2 enemies in fortifications within 3 tiles of the place. Pin and flank is chosen ahead of it by an army that can go around.
- **The two waves:** the 3 strongest units on foot, and the next 3 as the second wave. They don't change. They wait out of reach while the other units keep the rest of the defenders busy.
- **Trigger:** the weakest spot in the fortifications, an enemy there and those next to him, averages 70 health or less. Getting it that low is the artillery's job. The wait limit counts from when the other units are within 2 tiles of an enemy.
- **Then** both waves attack that one spot, and move on to the next once it is empty.

### Second wall behind the breach

For the garrison of a city under siege. Units that aren't on the wall stand around the inside of a breach, or of a wall that is about to fall, and attack whoever comes through. (Vegetius, IV 23)

- **Fits:** a defender with a city wall that has a breach, or a stretch with 10 strength or less left (two blows of a ram), and no enemy inside the city.
- **Who goes:** infantry that isn't on the wall, no more than 3 turns away, and at most 2 units for each tile of the breach. Tiles right behind it are filled first. Whoever stands on an objective stays there, and a commander who fights in person isn't sent.
- **There is no trigger.** It ends when an enemy is in the city, by the breach or through a harbor. From then on everyone defends as usual.
- It goes before shifts on the wall, which goes on once nobody is needed behind a breach.

### Cavalry takes the guns

Cavalry charges a poorly guarded battery, with infantry right behind it to hold what it takes. Without the infantry it fails, as at Waterloo. (Jomini, XLV)

- **Fits:** at least 2 cavalry units that can reach the same battery this turn, and at least 1 infantry unit within 4 tiles of it. A battery with no enemy within 2 tiles to guard it needs no infantry: the cavalry goes alone. The battery isn't in fortifications. Together they are at least 1.5 times as strong as the enemies within 2 tiles of the guns.
- **Who goes:** the closest cavalry, 3 units at most, and the 2 closest infantry units behind them. A commander who fights in person isn't sent. Everyone else goes on attacking the objective.
- **Which battery:** the one with the weakest guard. They stay on it until it is gone.
- **There is no trigger:** they charge at once. It goes ahead of every other strategy but stop in time, even one that has begun, because the chance is gone a turn later. The one it interrupts doesn't count as failed. Afterwards the commander picks a strategy again.

### Massed battery

Against fortifications. All the guns fire at one spot, and the infantry waits for a gap to attack. Napoleon's method, and what a dug-in line needs: in the open the time it takes only helps the enemy.

- **Fits:** at least 2 enemies in fortifications within 3 tiles of the place, at least 2 guns that go along with the attack, at least 5 other attacking units with no enemy within 3 tiles of any of them, and a target the guns can fire at within 2 turns, on average. It needs at least 12 turns left, because it holds the attack up by 3 or 4. It comes before the assault on fortifications, which is what an army without the guns or the time for this does.
- **The target:** the enemy in those fortifications whom the guns can reach soonest, preferring one with little cover, low health and a position near the place. They stay on him until he is gone, then pick the next. A named target is worth 15 points more to a gun (`MARKED` in `src/engine/ai.ts`), and guns that can reach him are planned against nobody else (`src/engine/attacks.ts`).
- **While waiting,** everyone else stands about 4 tiles from the enemy, next to the guns. Without infantry beside them the guns wouldn't go within range: an enemy who could reach a gun counts 2.5 points against a tile, and only 0.5 for a gun with a named target.
- **Trigger:** a gun can fire at the target, and he and the enemies next to him average 60 health or less. The wait limit counts from when the first gun can fire at him.
- **Then** the 4 strongest units on foot attack that spot, the rest go for the place, and the guns keep firing at the target.

### Reserve strike

The best units stay out of the fight until part of the enemy line is worn down, then attack there together.

- **Fits:** 8 attacking units or more, as strong as the whole enemy line even without the reserve, when pin and flank doesn't fit. Not for a general who manages his reserve in his own way (the trait Reserve).
- **The reserve:** one unit in 4, the strongest of those that aren't within 2 tiles of an enemy yet. It doesn't change.
- **Trigger:** an enemy in the fight and those next to him average 60 health or less. The wait limit counts from when the fight begins, but only while the attacking units, with the reserve, are at least as strong as the enemy line. An army that is losing keeps its reserve until there is a worn spot to use it on.
- **Where:** the weakest such spot, and among equals the one nearest the place. When no enemy is left there, the next one. When there are none left, the reserve joins the others in going for the place.

### Counterstroke

For a defender. The army holds its ground until the enemy's attack has run out of strength, then attacks.

- **Fits:** at least 4 free units. Not in a siege.
- **Trigger:** the enemy has lost a third of his army and a larger share than we have, our line is 1.2 times as strong as his, and no enemy reinforcements are coming, as far as the arrows at the map edge show. There is no wait limit, so it may never come.
- **What happens:** each free unit attacks the nearest enemy, no more than 8 tiles away, with no more than 3 on the same one. One in 3 of the units within a turn of an objective stays with it, the nearest ones.
- **Ends** when our line is weaker than the enemy's. Then they return to their posts.

### Anchor the line

For a weaker defender. One end of the line rests on something cavalry can't cross, and our cavalry covers the other end.

- **Fits:** the enemy line is stronger than ours, we have at least 4 units on foot in the line and at least 2 free cavalry units, and exactly one end of the line is within 2 tiles of the map edge, or of water or rock that cavalry can't cross. Not in a siege. It is chosen ahead of the counterstroke for as long as the enemy is stronger.
- **What happens:** the cavalry goes to the unit at the open end and stays within 2 tiles of it. Cavalry with an enemy within 2 tiles stays and fights him.
- **No second phase.** Once the enemy is no longer stronger, the counterstroke takes over.

### Double envelopment

The middle of the line falls back on purpose, and both wings close in behind the enemy who follows it. Example: Cannae.

- **Fits:** a defender with at least 4 free units on foot and 2 of cavalry, a line at least 0.8 times as strong as the enemy's, and at least 2 tiles longer than his where he attacks. His line is his units on foot: cavalry out on his wings doesn't make it longer. We have more free cavalry units than he has cavalry, or the wings couldn't close in time. He is within 6 tiles.
- **The middle** is a third of the units on foot: the stretch that is already weakest, with units on both sides of it. An enemy looking for a thin spot goes there anyway, and nothing about the line looks unusual.
- **First** the whole line holds. Once an enemy is within 2 tiles of the middle, the middle falls back 2 tiles, as a line does under pressure, and the wings stay. Units that can give ground in good order (warriors) do that instead, one tile per attack. If nobody comes, the middle never falls back.
- **The cavalry** attacks his cavalry within 9 tiles from the start, no more than 3 units on the same one. Until his riders are gone nobody gets around behind him.
- **Trigger:** a quarter of the enemy line, by strength, is within 2 tiles of where our middle stood. It may never come.
- **Kept secret:** a player fighting this army doesn't see the strategy's name until its second phase starts. The same goes for the feigned retreat.
- **Then** the wings attack the enemies who came in, no more than 3 on the same one. An enemy who has pushed on past the place where our middle stood, up to 8 tiles, is still in the ring. The units of the middle that have fallen back turn around and attack whoever is within 2 tiles of them. The cavalry with no enemy riders left to fight closes the ring from behind: it takes the units on foot that came in last, and those up to 3 tiles behind them.

### Feigned retreat

A few cavalry units show themselves to the enemy and fall back, while the others wait for whoever chases them. Example: Hastings.

- **Fits:** only against an overconfident general (level 4 or 5), since no other can be drawn out, and better the surer he is. At least 5 free units, 2 of them cavalry, and an enemy within 12 tiles.
- **First** the 2 lightest cavalry units ride out to 4 tiles from the nearest enemy cavalry or, if there is none, the nearest enemy. A commander who fights in person doesn't go.
- **Trigger:** an enemy has come within 3 tiles of our other units.
- **Then** the decoys go back behind the others, who attack the enemies who followed, no more than 3 on the same one.

### Strike an army halfway over a river

- **Fits:** a defender behind water that can only be crossed at fords and bridges, with at least 3 free units, while some of the enemy are still on the other bank.
- **Trigger:** at least one enemy is on our bank or on a crossing, no more than half of the enemy line is, and our free units are 1.2 times as strong as those who are.
- **Then** all free units attack the enemies who are across, no more than 3 on the same one. Nobody crosses to the other side.
- **Once it has started,** it goes on for as long as our free units are as strong as the enemies who are across. An army with a single crossing behind it is in trouble even when all of it is over. (Clausewitz, VI 18)
- **Ends** when the whole enemy line is across and holds 2 crossings, with somebody on each or next to it, when those across are stronger than we are, or when no enemy is on our bank.

### Delay

A weaker army trades ground for time. It holds a line until the enemy is about to reach it, falls back to the next one, and repeats. Half of it holds while the other half falls back.

- **Fits:** a side that wins when time runs out, whose line is no more than 0.8 times as strong as the enemy's, with at least 3 free units more than 4 tiles in front of the nearest objective they defend.
- **What happens:** of the units with an enemy within 5 tiles, the half closest to the enemy falls back 3 tiles toward that objective, past the others. The other half holds and fights. Next turn those are the closest, and they fall back in turn. No unit falls back closer to the objective than 3 tiles: there it stands and fights.
- **No second phase.**

### Keep out of reach

A weaker army stays away from the enemy, but close enough that the enemy can't ignore it. This is the "fleet in being".

- **Fits:** a side with no objective to defend that wins when time runs out, whose line is no more than 0.6 times as strong as the enemy's, with at least 3 free units.
- **What happens:** a unit with an enemy within 5 tiles moves 3 tiles farther away from him, and toward the refuge if there is one.
- **The refuge:** the best cover within 10 tiles of the army, at least 2 stars, more than 5 tiles from any enemy and closer to us than to him.
- **Raids:** an enemy with none of his own within 3 tiles is attacked by up to 3 units within 6 tiles of him, the fastest ones, if together they are 1.5 times as strong. One raid at a time, and never by a commander who fights in person.
- **No second phase.** It ends when the armies are closer in strength.

### Converging advance

Two columns go for the same place, one from the front and one from the side or behind. Neither attacks until the other is there, or an enemy between them could beat them one at a time.

- **Fits:** at least 6 attacking units, too little cavalry for pin and flank, and a spot 4 tiles from the place, not on our side of it, with no enemy within 3 tiles, that the column can reach in 3 turns. The units that stay in front are at least 0.6 times as strong as the enemy line. Once an enemy is within 2 tiles of any of them, it is too late to start.
- **The column:** a third of the army, the units closest to that spot. It doesn't change. The others stay out of reach in front of the place.
- **Trigger:** the whole column is within 2 tiles of the spot, or one of its units has an enemy within 2 tiles. The wait limit counts from the start.
- **Then** both go for the place.

### Reconnaissance in force

A few cheap units approach an enemy who is standing and waiting, to find out what he is up to before the army attacks.

- **Fits:** an army of at least 8 units that is still assembling, with no enemy within 2 tiles of any of them, against a line at least 0.8 times as strong and mostly outside fortifications. An enemy that strong who doesn't advance may have set a trap.
- **The scouts:** the 2 weakest units, never a commander who fights in person. They move to 2 tiles from the nearest enemy, and don't have to fight him.
- **What they learn:** the general sees every enemy within 3 tiles of them as he really is from then on. A unit ready to give ground no longer looks weak ([what a general believes](#what-a-general-believes)).
- **Trigger:** a scout has an enemy within 2 tiles. The wait limit counts from the start.
- **Then** it is over, and the general picks another strategy using what he knows.

### Draw the defenders off

A few quick units show themselves in front of the place and run. The others wait, and go in when the defenders have gone after them. Example: Fulvius, who took the camp of the Cimbri this way. (Frontinus, II 5, 8; Sun Tzu, X 11)

- **Fits:** at least 6 attacking units, less than 1.8 times as strong as the whole enemy line, and at least 2 enemies within 3 tiles of the place, fewer than half of them in fortifications. Those enemies are too strong to attack head-on: our waiting units aren't 1.5 times as strong as they are.
- **The decoys:** the 2 fastest units, and among equals the weakest, never a commander who fights in person. They don't change. They show themselves 3 tiles from the enemy, away from our other units, and run once an enemy is within 2 tiles of them.
- **The waiting units:** the half of the army closest to the place, counting only units that can take it. The rest stay back too.
- **What the enemy sees:** a computer general finds a decoy as tempting as a unit that is about to give ground ([what a general believes](#what-a-general-believes)). His unit on the objective itself stays there.
- **Trigger:** the waiting units are 1.5 times as strong as the enemies who are still within 3 tiles of the place. The wait limit counts from when a decoy is within 3 tiles of an enemy.
- **Then** everyone goes for the place.
- **Kept secret** from a player who fights this army, like the double envelopment.

### Diversion

A few quick units threaten a second objective, so that the enemy sends help there, and the real attack goes for the first. They don't mean to take anything: that is what the [turning movement](#turning-movement) is for. (Sun Tzu, VI 2 to 5; Clausewitz, VII 20)

- **Fits:** at least 6 attacking units, and a second objective to take that is at least 6 tiles from the first. The army is at least 0.6 times as strong as the enemy line, but the real attack isn't yet 1.2 times as strong as the enemies closer to the first objective than to the second. If it is, it can go straight in. Not in a siege. Not for an army that has to take every objective, nor while more units are still to come for the enemy than for us: waiting would only help him.
- **Who threatens:** a quarter of the army, at least 2 units: the quickest, and of those the weakest. They don't change.
- **Meanwhile** they show themselves 4 tiles from the second objective, and keep 3 tiles away from every enemy if they can. The others stay out of reach.
- **Trigger:** they can be seen there, and enough of the enemy has gone: the real attack is now 1.2 times as strong as those closer to the first objective. The wait limit counts from the start, because they may never get there.
- **Then** the others attack the first objective, while those few go on threatening the second.

### Go past the strong point

The main objective is held too strongly to storm. A few units stay and watch it, and the rest of the army goes for another objective that can be taken. (Clausewitz, VI 13; Jomini, XLIV; both mean campaigns)

- **Fits:** at least 6 attacking units, less than 1.5 times as strong as the enemies within 3 tiles of the main objective. There is another objective to take at least 6 tiles from it, and those who go for it are 1.5 times as strong as the enemies within 3 tiles of that one. Not in a siege. Not for an army that has to take every objective.
- **Which other one:** the one with the weakest garrison.
- **Who stays:** a quarter of the army, the units closest to the main objective. They stay out of reach and threaten it, and they don't change.
- **Trigger:** it begins at once.
- **Ends** when the other objective has been taken, or the first one can be stormed after all.

### Appear behind the enemy

The army attacks from the front, and a few cavalry units go far around. They attack from behind once the enemy is in the fight. (Onasander, XXII 4; Frontinus, II 4, 2, where they mostly have to be seen and heard)

- **Fits:** at least 6 attacking units, at least 2 of them cavalry, against at least 4 enemy units, with room on the map 4 tiles behind the objective. Not in a siege. With more cavalry than that, [pin and flank](#pin-and-flank) is better, and goes first.
- **Who goes around:** the 2 quickest cavalry units. They don't change, and a commander who fights in person isn't one of them.
- **Meanwhile** the others attack as they would without a strategy.
- **Trigger:** one of the two is within 3 tiles of the spot behind the objective, and at least 2 of the others are within 2 tiles of an enemy. The wait limit counts from when the first is there.
- **Then** the two attack the nearest enemy.

### Exploit a success

When an attack has worked, the fresh units go straight on, before the enemy can form a new line. The tired ones follow. The danger is an enemy who hasn't fought yet. (FM 3-90, 6-1, 6-2 and 6-47)

- **Fits:** the enemy has at most 75% of his army left, and less of it than we have of ours. At least 3 of our attacking units have at least 75 health, but not all of them. Those are at least 0.8 times as strong as the enemy line, and stronger than his own fresh units. Not in a siege.
- **Trigger:** it begins at once.
- **Then** the fresh units attack the nearest enemy, no more than 3 on the same one. The others stay out of reach behind them.
- **Ends** when nobody is fresh any more.

### Hammer and anvil

A few quick units go around and stand across the enemy's way out, and the rest of the army drives him onto them. It is for an army that is much stronger and wants all of him. (FM 3-90, C-24, on an enemy who is surrounded already)

- **Fits:** at least 8 attacking units, 1.5 times as strong as the enemy line of at least 3 units, with room on the map 4 tiles behind the objective. Less than half of the enemy line is behind works. Not in a siege.
- **The anvil:** a quarter of the army, the quickest first, and a commander who fights in person isn't one of them. They stand around the spot behind the objective, in cover if there is any, and stay there.
- **Meanwhile** the others stay out of reach.
- **Trigger:** half of the anvil is within 3 tiles of that spot. The wait limit counts from the start, because they may never get there.
- **Then** the others, the hammer, attack the objective.

### Send his elephants back at him

Whoever can throw or shoot goes for the elephants, and everybody else keeps away from them. An elephant that runs tramples its own side's units beside it. Examples: Panormus, and Zama. (Frontinus, II 5, 4)

- **Fits:** at least 3 of our attacking units can throw or shoot and aren't on horses, against at least 2 elephants, one of them within 8 tiles. Not in a siege. It goes before every other attack, because the elephants come first.
- **Those who throw or shoot** attack the nearest elephant, no more than 4 on the same one.
- **Meanwhile** the others stay out of reach.
- **Trigger:** only the wait limit, which counts from the start. Then everybody goes in.
- **Ends** when there are no elephants left near them, and the commander picks another strategy.

### Ambush the help

Part of the army attacks something the enemy will want to save, and the rest waits on the way that his help will take. Example: Sertorius at Lauron. (Frontinus, II 5, 31)

- **Fits:** at least 8 attacking units. The enemies within 3 tiles of the objective are few: the army is 3 times as strong as they are. At least half of the enemy line is beyond the objective, seen from us, and within 12 tiles of it. Not in a siege.
- **Who attacks the objective:** the units closest to it, until they are 1.5 times as strong as those who hold it. The others are the ambush, and that doesn't change.
- **Where the ambush waits:** 3 tiles from the objective, on the way to it, in cover if there is any.
- **Trigger:** an enemy who doesn't hold the objective is within 4 tiles of that spot. The wait limit counts from the start, because nobody may come.
- **Then** the ambush attacks those who are coming, no more than 3 on the same one. If nobody is, it joins the attack on the objective.
- **It isn't hidden:** there are no rules for that yet.

### His army first

A stronger army with enough time doesn't go straight for the objective. It beats the enemy's army first, and the objective falls to it afterwards. Examples: Scipio at Ilipa and Hannibal at Cannae, who were after the army. (Clausewitz, I 2 and IV 11)

- **Fits:** at least 6 attacking units, 1.2 times as strong as the enemy line, and at least 10 turns left. More than half of the enemy line is in the open and more than 3 tiles from the objective. Not in a siege, and not for an army that has to take every objective. It is only for when no other attack fits.
- **Trigger:** it begins at once.
- **Then** each unit attacks the nearest enemy, no more than 3 on the same one.
- **Ends** when the enemy is as strong as we are, or with fewer than 6 turns left. Then the army goes for the objective.

### Force a crossing

A few units threaten one crossing of the river, and the rest of the army goes over at another. (Jomini, XXVIII and XXXVII)

- **Fits:** at least 6 attacking units, no more than a quarter of our army on the enemy's side of the river yet, enemies on that side, and at least two bridges or fords, 5 tiles or more apart, that lead there from our side. A ford that is several tiles wide is one crossing. Not in a siege.
- **The crossing:** the one with the weakest enemies within 3 tiles, and among equals the closest. It doesn't change.
- **The decoys:** a quarter of the attacking units, those closest to the other crossing, never a commander who fights in person. They show themselves about 2 tiles in front of it, and stay there after the others have crossed.
- **Trigger:** the others are 1.5 times as strong as the enemies within 3 tiles of the crossing. The wait limit counts from when a decoy has reached the other crossing.
- **Then** the others cross. The first ones over make their stand up to 3 tiles beyond the crossing, in the best cover there is, and the next ones come up beside them.
- **Ends** when half of the army is over. That doesn't count as a failure: the army picks the strategy that fits from there.

### Shifts on the wall

For the garrison of a city under siege. Worn units on the wall change places with fresh ones from inside, so that the same few don't have to hold it all the time. (Aeneas Tacticus, XXXVIII 1 and 2)

- **Fits:** a defender with a city wall, at least 6 infantry units, and some of them on the wall and some not.
- **Who changes:** a unit on the wall with 60 health or less, for one with at least 25 more that is no more than 3 turns away, has no enemy next to it and can stand on a wall (only a city's wall guards can; on a breach, any infantry). The most worn go first, and no more than a third of those on the wall in one turn.
- **How:** the worn unit holds its place until the fresh one can get there in one turn. Then it goes back about 3 tiles from the enemy, and the fresh one takes its place and keeps it.
- **Resting doesn't bring health back** in this game. It only keeps a worn unit from being destroyed. A unit that rests goes back to the wall when nobody is left in its place.
- **The reserve:** units without a part in this go wherever help is needed, as in any defense.
- **There is no trigger.** It goes on as long as the wall has somebody on it.

### Center and one wing

The strongest units attack the middle of the enemy line while a wing attacks one end of it at the same time, so the enemies in between are hit from two sides. Jomini calls it the most reasonable order of all. Examples: Wagram, Ligny. (XXXI)

- **Fits:** at least 6 attacking units with fewer than 3 cavalry units (with more, pin and flank is better), at least 0.7 times as strong as the whole enemy line, against a line at least 4 tiles long. Only enemies within 2 tiles of another one count as the line. What matters is the strength at the two spots: at each we are at least as strong as the enemies, who average more than 60 health.
- **The wing:** the third of the army closest to the end it goes for, the one where it has the bigger advantage. It doesn't change, and a commander who fights in person isn't part of it.
- **The middle:** the strongest third of the others goes for the weakest spot of the line between its two ends.
- **Everyone else** goes for the place, and keeps the rest of the enemy line busy.
- **Trigger:** the enemies at one of the two spots average 60 health or less, or are gone. The wait limit counts from when one of our units is next to an enemy.
- **Not picked** by an army that is strong enough for a [reserve strike](#reserve-strike).
- **Then** everyone goes for the place.

### Reserve behind the wing

For a defender against much more cavalry. Some of his best infantry stands at an angle behind the end of the line that the cavalry will come around, and attacks it there. Example: Caesar at Pharsalus. (Frontinus, II 3, 22)

- **Fits:** the enemy has at least 3 cavalry units and at least 2 more than we have, and our line has at least 6 infantry units, 2 of them free. Not in a siege.
- **Which end:** the one closest to the enemy's cavalry. The last unit of the line there stays where it is.
- **The reserve:** a quarter of the infantry, the strongest free units, at least 2 and no more than 3. They don't change, and a commander who fights in person isn't one of them. They stand about 2 tiles behind that end, a little further out.
- **Trigger:** enemy cavalry is within 3 tiles of that end or of the reserve. There is no wait limit.
- **Then** the reserve attacks the cavalry there, no more than 2 on the same unit, and goes back to its place when there is none. The rest of the line holds.

### Attack in echelon

The army attacks from one end to the other, one part after the next, and the later parts go where the enemy line has thinned out. The first part is bait: it draws his reserves, and loses the most. Longstreet and Hill did this on the second day of Gettysburg. It needs close timing, and seldom worked: for whole armies in the Civil War, 2 times in 11. (Salada and Wedo)

- **Fits:** at least 6 attacking units with fewer than 3 cavalry units, at least half as strong as the whole enemy line, against a line at least 6 tiles long. The oblique order, and the center and one wing, are chosen ahead of it, and an army that is strong enough for a [reserve strike](#reserve-strike) does that.
- **The parts:** three, by their place along the line. The part at the end where we are closest to the enemy goes in first. They don't change, and a commander who fights in person isn't in any of them.
- **When:** the first part attacks the closest enemies. From when it is within 2 tiles of an enemy, one more part goes in each turn, and nobody is called back. The parts that wait stay back.
- **Where the later parts go:** the weakest enemy within 6 tiles of the part, counting those next to him, and no more than 3 units on the same enemy.
- **Trigger:** 3 turns after the first part has met the enemy, or when the first part is gone. The wait limit counts from the same moment.
- **Then** everyone goes for the place.

### Answer to an envelopment

When the middle of the enemy line hangs back to draw the army in, nobody follows it. Two parts attack his wings, and a third waits opposite the hollow. (Onasander, XXI 5 to 8)

- **Fits:** at least 6 attacking units, against a line of at least 6 in which most of the middle third is at least 2 tiles further back than both ends. The general also has to see it for what it is: he is never fooled ([what a general believes](#what-a-general-believes)), he expects to be surrounded ([what he thinks the other side is doing](#what-he-thinks-the-other-side-is-doing)), or his scouts have been close to every unit in that middle. Anyone else walks in.
- **The parts:** thirds of the army, by their place along the line. They don't change.
- **The two outer thirds** attack the end of his line on their side: the last unit there and those within 2 tiles of it, no more than 3 on the same one.
- **The middle third** waits about 4 tiles from the enemy.
- **Trigger:** the enemies at one of the ends average 60 health or less, or the middle doesn't hang back any more. The wait limit counts from when one of our units is next to an enemy.
- **Then** everyone goes for the place.

### Win on the wings

When the enemy's best infantry stands in the middle, it gets nobody to fight. Our weakest units come up in front of it and only threaten, and our best beat both ends of his line. If his middle goes to help an end, those who threaten it are behind it. Examples: Pammenes, and Scipio at Ilipa. (Frontinus, II 3, 3 to 5; Polybius, 11.22 to 11.24)

- **Fits:** at least 6 attacking units against a line of at least 6. The typical infantry unit in the middle third is at least 1.2 times as good as that at either end, by what its kind is worth, and each of our wings is at least as strong as the third of his line in front of it.
- **Those who threaten:** units of ours with a post in front of his middle, if there are at least 2. Otherwise a quarter of the attacking units, at least 2: the weakest on foot. They come up to 3 tiles from the enemy, stop there, and don't change.
- **The wings:** all the others, in two parts. Each attacks the third of his line that is on its side, no more than 3 on the same unit. A commander who fights in person isn't part of it.
- **Trigger:** one end averages 60 health or less, or one of the enemies we went for is gone. The wait limit counts from when one of our units is next to an enemy.
- **The reserve** of a general who holds one back is the units that threaten.
- **It comes before** pin and flank and a breakthrough in the middle, which would both go at his best.
- **Then** everyone goes for the place.

### Strike with the free wing

When the enemy goes for one end of the line, the other end goes for him, and when he goes for the middle, both ends do. Nobody who isn't attacked stands and watches. (Sun Tzu, XI 29, who only gives the principle)

- **Fits:** at least half of the enemy line, by strength, is within 2 tiles of our line, and at least 3 of our free units at one end of it, or at both, have no enemy within 4 tiles. Together those are at least a third as strong as the enemies in the fight. Not in a siege.
- **Who goes:** those units. They don't change.
- **Trigger:** it begins at once.
- **Then** they attack the enemies who are fighting the rest of the line, up to 9 tiles away, no more than 3 on the same one. The rest of the line holds.
- **Ends** when nobody is in a fight with our line any more.

### Refused flank

When the enemy is about to come around one end of the line, that end bends back, so that he meets a front there and can't roll the line up from the side.

- **Fits:** our line has at least 6 infantry units, and at least 2 enemy units within 8 tiles of one end of it are past that end, by at least 1 tile. The last 3 units there are free to go. Not in a siege.
- **Which end:** the one with more of the enemy past it.
- **Who bends:** the last 3 infantry units at that end. They don't change, and a commander who fights in person isn't one of them.
- **How:** the last one stands 3 tiles behind its post, the next one 2, and the third 1. From there they attack whoever is within their reach, and go back to it.
- **Trigger:** none. It stays bent for as long as it is the strategy.
- **The better answer** against much more cavalry, for an army with infantry to spare, is a [reserve behind the wing](#reserve-behind-the-wing).

### Let him scatter first

A weaker defender doesn't rush at an enemy who arrives in good order. He waits until a part of the enemy strays from the rest, and then goes for that part with everybody he can spare. (Aeneas Tacticus, XVI 4 to 10, who writes about raiders)

- **Fits:** at least 4 units that can be spared, and at least 6 enemy units. Our line is weaker than the enemy's, but at least 0.6 times as strong. No enemy is within 3 tiles yet, and none has strayed. Not in a siege.
- **A stray:** an enemy within 8 tiles who, together with everybody within 4 tiles of him, makes up no more than a third of the enemy line.
- **Trigger:** there are strays, and our units within 8 tiles of them are 1.2 times as strong as they are. Until then everybody stays at his post.
- **Then** each unit attacks the nearest stray, no more than 3 on the same one.
- **Ends** when there are no strays left.

### Meet him as he comes out

The enemy is coming through woods or over hills, where his cavalry and guns are slow and his line comes apart. The first of his units to come out into the open are attacked by everybody. It is the [strike at a river](#strike-an-army-halfway-over-a-river) without a river. (Clausewitz, VI 21, who means mountains and whole campaigns)

- **Fits:** at least 4 units that can be spared, most of them posted in the open, and at least half as strong as the enemy line. At least half of the enemy line is in woods, on hills or on other ground that slows some kind of unit down, the nearest of it within 8 tiles. Not in a siege.
- **Trigger:** some have come out within 6 tiles of us, and we are 1.2 times as strong as those. Until then everybody stays at his post.
- **Then** each unit attacks the nearest one who is out, up to 6 tiles away, no more than 3 on the same one.
- **Ends** when more than half of the enemy line is out in the open.

### Strike him as he goes past

The army doesn't stand in the enemy's way to its objective, but beside it. If he marches on, he shows it his side, and all of it attacks at once. (Clausewitz, VI 28, who means campaigns and admits that real cases are hard to find)

- **Fits:** at least 4 units that can be spared, all posted at least 4 tiles from the objectives they keep, and at least half as strong as the enemy line. At least a third of the enemy line is going past.
- **Going past:** an enemy within 8 tiles of those units who is closer to one of our objectives than any of our units, not counting the unit that stands on it or beside it.
- **Trigger:** it begins at once.
- **Then** each unit attacks the nearest enemy who is going past, no more than 3 on the same one.
- **Ends** when nobody is going past any more.

### Hold the crossings lightly

One unit stands at each bridge or ford, and half of the army where the ways behind them meet. It is where to stand before the [strike at a river](#strike-an-army-halfway-over-a-river), wherever the enemy comes over. (Jomini, XXVIII; Clausewitz, VI 18; both mean campaigns, and want about double the enemy's number at the crossing he picks)

- **Fits:** at least 6 units that can be spared, and 2 or 3 crossings between the enemy and what we hold. With more than 3 there are too many ways in. Nobody has come over yet. Not in a siege.
- **At each crossing:** the unit posted nearest to it, on our side and within 3 tiles.
- **In the middle:** half of the units that can be spared, halfway between the crossings and the objective. The rest stay at their posts.
- **Trigger:** none. As soon as an enemy is on a crossing or over it, this strategy ends, and the strike at a river takes its place.

### Move to our kind of ground

An army on foot doesn't wait on the plain for an enemy who is strong in cavalry. It goes into the woods or onto the hills beside it, where horses are slow. (Frontinus, II 2, 11; Onasander, XXXI 1, who also has an army strong in cavalry draw the enemy onto the plain: that isn't in the game)

- **Fits:** at least 4 infantry units that can be spared, less than half of them posted on ground that slows horses or guns down, and enough such ground within 4 tiles of their posts. Cavalry makes up at least a third of the enemy line, and is at least 2 times as strong as ours. No enemy is within 3 tiles yet. Not for an army with elephants, which horses are afraid of on any ground, and not in a siege.
- **Who goes:** the infantry, each unit to the nearest free tile of that kind, no more than 4 tiles from its post.
- **Trigger:** none. They stay there, and attack whoever is within their reach.
- **Ends** when cavalry makes up less than a third of the enemy line.

### Hold the walls when he is inside

The enemy has broken in, and the city isn't lost yet. The garrison keeps the walls and the houses, throws and shoots from there, and doesn't go down into the streets to meet him. (Vegetius, IV 25)

- **Fits:** a siege in which the enemy is in the city. As long as he isn't, it is the [second wall behind the breach](#second-wall-behind-the-breach).
- **On the wall:** whoever is up there stays.
- **In the streets:** everybody else on foot goes to the nearest wall or house, no more than 4 tiles away. Whoever is on the objective stays on it.
- **Trigger:** none. They attack whoever is within their reach.
- **Ends** when no enemy is in the city any more.

### Mobile defense

For a defender on open ground. Half of the free units hold the enemy and give ground, and once he has come forward the whole force strikes one part of him together, while he is still fresh. (FM 3-90, 10-2 to 10-4, 10-30 and 10-34)

- **Fits:** at least 6 free units, a line 0.6 to 1 times as strong as the enemy's and on average at least as fast as his, and no enemy within 3 tiles of any of our units yet. Most of the free units stand on ground with 1 star of cover at most, and on average more than 3 tiles in front of the objectives they defend. Not in a siege, and not for units that can give ground in good order (warriors): they draw the enemy in where they stand.
- **The strikers:** the half of the free units that is fastest, never a commander who fights in person. They don't change. They wait 3 tiles behind their posts.
- **The others** hold their posts until an enemy is within 2 tiles of one of them, and then fall back 2 tiles together.
- **Trigger:** a quarter of the enemy line, by strength, is within 3 tiles of the posts in front, and the strikers are 1.2 times as strong as its weakest part: one of those enemies and the ones next to him. There is no wait limit.
- **Then** all free units attack: that part first, no more than 3 on the same enemy, and then the others who have come forward.
- **Ends** when no enemy is near those posts, or our line is less than 0.6 times as strong as his.

### Hold the narrows

For a much weaker defender. His best infantry fills the only way through, a pass, a bridge or a gap, where no more enemies can fight than fit in. Example: Thermopylae. (Frontinus, II 2, 13; Sun Tzu, X 8)

- **Fits:** the enemy line is at least 1.5 times as strong as ours, and every route from his units to the objectives we defend goes through a gap of 3 tiles at most, at least 2 tiles from those objectives. Enemy reinforcements that we know of count too: if they arrive behind the gap, there is a way around. We need at least 2 free units for each tile of the gap, and our infantry must be able to get there no later than he can. Not in a siege.
- **In the gap,** or just behind it, where one enemy at a time can reach each of them: the strongest infantry, one unit on each tile. A unit that is there stays, and when one is lost, the strongest one left takes its place. Nobody makes a stand in a ford.
- **The others** stand close behind the gap, on our side of it.
- **Ends** when there is a way around, for example when an enemy has got through.

### Wait behind the crest

The infantry stands behind the hills, where the enemy's guns can't hit it, and attacks whoever comes up to the top. Wellington's way. (Jomini, second appendix; FM 3-90, 9-101 to 9-104)

- **Fits:** the enemy has at least 2 guns and no fewer than we have, at least 3 of our free infantry units have a hill within 2 tiles of their posts to stand behind, and no enemy is within 2 tiles of those hills yet. An army with more guns than the enemy does better on top. Not in a siege, not for units in fortifications, and not behind a hill that is an objective itself.
- **The infantry:** one unit on the tile right behind each hill, seen from the enemy. A commander who fights in person stays at his post.
- **The others,** guns and cavalry too, stay at their posts and wear the enemy down as he comes.
- **Trigger:** an enemy is on one of those hills or next to one.
- **Then** the infantry attacks the enemies within 2 tiles of the hills, no more than 3 on the same one. Whoever has nobody to attack stays behind his hill.
- **Ends** when no enemy is near the hills any more. That doesn't count as a failure, and the infantry can wait there again.

### Spoiling attack

For a defender. It hits an army that is still assembling, before that army is ready, then goes back to its posts.

- **Fits:** at least 4 free units, an enemy who hasn't come closer since our last turn and isn't within 2 tiles of any of our units yet, and a part of his line within 6 tiles of them that is no more than half of it. Our units are 1.5 times as strong as that part, counting only those at least as fast as somebody in it. Not in a siege.
- **What happens:** they attack that part, no more than 3 on the same enemy, and each only an enemy who is no faster than it is, so that it can get back.
- **Trigger:** the enemies within 3 tiles of our units are as strong as we are, or none are left within 6 tiles. The wait limit counts from the start, so with a usual general it lasts 3 turns at most.
- **Then** they return to their posts.

### Advance guard

Two armies meet with no objective to take. The units in front stop on the best ground nearby and hold it. The others don't line up behind them, but gather on one side and attack from there together. (Jomini, XXXIII; FM 100-5, 511 to 517)

- **Fits:** at least 6 units, the first within 9 tiles of the enemy but not within 3, and the last at least 5 tiles farther from him than the first. At least 6 turns are left. When there are heights to take, [seize the heights](#seize-the-heights) goes first.
- **In front:** the third of the army that is closest to the enemy. It doesn't change. Each unit takes the best cover within 3 tiles.
- **The others** gather 4 tiles to one side of them, where most of them are closer already.
- **Trigger:** 75% of the others are within 3 tiles of that spot. The wait limit counts from the start.
- **Then** everybody attacks.

### Seize the heights

For an army that has no place to take or to defend, and only has to beat the enemy. It takes the high ground between the armies first, and attacks down from it. (Frontinus, II 2, 3 and 4: Caesar against Pharnaces, Lucullus at Tigranocerta)

- **Fits:** at least 3 units on foot ordered to attack, no enemy within 5 tiles of any of our attacking units, and at least 3 hill tiles within 3 tiles of each other that our infantry can reach within 3 turns and before any enemy, with no enemy within 3 tiles of the middle one yet. An army never goes farther from the enemy for it. The commander takes the spot with the most hill tiles his infantry can fill, and of equal ones the closest. It needs at least 10 turns left, because it delays the attack by 3 or 4. Not when either army is trying to leave the map, and not under Annihilation once the battle's usual turn limit has passed: from then on everyone attacks. An army that starts close to the enemy, like Hannibal's at Lake Trasimene, attacks at once.
- **What happens:** the closest units on foot take the hills, one on each tile. The rest, with the artillery and the cavalry, wait within 4 tiles of them, not in front.
- **Trigger:** an enemy is within 3 tiles of those hills, or within 2 tiles of any of our units. The wait limit counts from when half of the hill tiles we want are taken.
- **Then** everyone attacks. An attack from a hill on an enemy below does 10% more damage ([RULES.md](RULES.md)).

## Which strategy beats which

Every strategy against every other, like the score sheet of a chess tournament. A win is 1 point and a draw is a half, and each cell has the points that the strategy in the row took from the one in the column, scaled to 10: 7.5 is three quarters of the points. The numbers at the top are those of the rows. The average is over those it has met.

- **The diagonal** is each strategy against itself. That is always 5, for whatever one of the two wins the other loses, so the cell is split: what it gets when it moves first over the line, and when it moves second under it. It counts in no average.
- **Green** more than half of the points, and **red** less: the further from 5, the stronger the color.
- **D** (gray) both only defend, so nobody would attack.
- **G** (yellow) one of them needs something that those fields don't have, such as a river, a wall or elephants.
- **?** (purple) not played yet.
- **A cell with a diagonal** is for one that can both attack and defend: what it gets when it attacks over the line, and when it defends under it. Only no strategy at all can do both.
- **The two averages** on the right: against those who attack, and against those who defend. A defense never meets another, so it has only the first.

Each side is told its strategy and has to carry it out from the first turn, even where no general would choose it. The scores are 20 games of each pair on each of three fields: an open plain, a field with hills (both version 2.54.0) and one with a river between the armies (version 2.55.1), with equal armies. That is few: a cell can be 2 points off by luck alone. Seven strategies need a wall, a narrow way, elephants or something else that none of these fields has, and have not been played yet. The scores say how well the computer does with a strategy on this field, not how good it was in history. `scripts/tournament.ts` plays them, on GitHub on ten machines at once, and writes the table here (`npm run tournament -- --from=scores.json`).

What they show:

- **Defending beats attacking** when the armies are equal. That holds without any strategy too: an army that only defends its camp gets 8.5 against attacks on the plain, 8.9 on the hills and 9.0 behind the river. So a defense is only worth something if it does better than that.
- **Few defenses do.** On the plain those are the counterstroke (9.1), striking with the free wing and anchoring the line (both 9.0). On the hills they are the counterstroke (9.2), meeting him as he comes out and striking with the free wing (both 9.1). Behind the river, anchoring the line and the spoiling attack (both 9.9) win nearly every game. Apart from those two, the leads are small. The rest get about as much as no strategy, or less.
- **The best attacks** against a defense are drawing the defenders off (4.5) and the oblique order (4.3) on the plain, and the oblique order (4.9) on the hills. Over the river it is the oblique order again (4.3). Attacking without a strategy gets 3.6, 3.0 and 2.2.
- **The hills change the order of the attacks.** Exploiting a success goes from 5.6 to 7.5 against other attacks, and his army first from 5.4 to 6.8. Drawing the defenders off falls from 6.2 to 4.0, and the oblique order from 7.9 to 6.0. The strongest defenses are nearly the same on both.
- **These tables are from before 2.86.0,** which mended seven strategies. In 16 to 24 games each against an army without a strategy, attacking and defending: pin and flank went from 0.4 and 0.4 to 3.8 and 3.3, breaking through the middle from 0 and 0.8 to 3.3 and 3.3, hammer and anvil from 1.7 and 1.3 to 5.0 and 1.3, the diversion from 0.4 and 2.1 to about 2 and 1.3, and forcing a crossing from 0 and 0 to 3.8 and 0.6. Against attacks, holding the crossings lightly went from 4.2 to 9.4, and moving to our kind of ground from 3.6 to 6.3. An army without a strategy gets 6.3 and 1.3 on the plain in the same games. The diversion and hammer and anvil are for an enemy with two places to hold and for a much stronger army, and there they do as well as no strategy.
- **Moving to our kind of ground** gets 3.6 on the hills, where standing still gets 8.9. So it does harm there.
- **Pin and flank, breaking through the middle, the massed battery, the diversion, and hammer and anvil** are far worse than attacking without a strategy, on both fields. The massed battery is for fortifications, and there are none here. The others should work on these fields, so something is wrong with how the computer carries them out.
- **Delay and keeping out of reach** lose nearly every game, most likely because they give up ground, and the game is about a camp that has to be held. They are meant to gain time, which these scores do not count.
- **At the river, whoever crosses first pays for it.** An attack against itself gets 3.0 there on average when it moves first, and a few get 0 of 20 games.
- **The two strategies made for a river do not help.** Forcing a crossing gets 2.3 against a defense, the same as no strategy (2.2), and 3.2 against other attacks, where no strategy gets 4.3. Striking an army halfway over gets 9.0, the same as standing still. Holding the crossings lightly gets 4.1, so it does harm.
- **On the diagonal,** moving first is hardly an advantage over all strategies together on dry ground: 5.2 on the plain and 5.4 on the hills. For single ones it decides nearly everything. With the turning movement on the plain, the side that moves second wins all 20 games: the first one's marching column comes within reach on turn 2 while the rest of the army waits, and the other side answers with everybody. With going past the strong point the side that moves first gets 9.5. For some it even turns around with the ground: the massed battery gets 8.0 for moving first on the plain and 0.5 on the hills.

**The plain**

![The scores on the plain in color: green for more than half of the points, red for less](docs/strategies-plain.svg)

<!-- played plain -->
20 games of each pair, version 2.54.0
<!-- /played plain -->

<details>
<summary>The whole table as text, with those who have not met anybody yet</summary>

<!-- sheet plain -->
| # | Strategy | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 | 26 | 27 | 28 | 29 | 30 | 31 | 32 | 33 | 34 | 35 | 36 | 37 | 38 | 39 | 40 | 41 | 42 | 43 | 44 | 45 | 46 | 47 | 48 | 49 | 50 | 51 | Average |
| ---: | --- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | ---: |
| 1 | counterstroke (defense) | D | D | D | D | D | D | D | D | D | D | 7.5 | 8.0 | 8.5 | 9.0 | 7.5 | 9.5 | 10.0 | 9.0 | 9.0 | 7.0 | 10.0 | 9.5 | 10.0 | 9.5 | 9.5 | 9.5 | 10.0 | 9.0 | 8.0 | 9.0 | 10.0 | 10.0 | D | 10.0 | 10.0 | D | G | G | D | D | D | D | D | D | D | G | G | D | D | D | D | **9.1** |
| 2 | strike with the free wing (defense) | D | D | D | D | D | D | D | D | D | D | 8.0 | 9.0 | 7.0 | 9.0 | 8.5 | 9.5 | 9.0 | 8.5 | 8.5 | 8.0 | 9.5 | 8.5 | 10.0 | 9.5 | 9.5 | 8.5 | 10.0 | 9.0 | 8.5 | 9.5 | 9.0 | 10.0 | D | 10.0 | 10.0 | D | G | G | D | D | D | D | D | D | D | G | G | D | D | D | D | **9.0** |
| 3 | anchor the line (defense) | D | D | D | D | D | D | D | D | D | D | 9.0 | 7.0 | 9.0 | 9.5 | 8.0 | 6.5 | 8.5 | 9.5 | 9.5 | 7.5 | 10.0 | 10.0 | 9.0 | 8.5 | 8.5 | 9.5 | 10.0 | 7.5 | 10.0 | 10.0 | 9.5 | 9.5 | D | 10.0 | 10.0 | D | G | G | D | D | D | D | D | D | D | G | G | D | D | D | D | **9.0** |
| 4 | no strategy (defense) | D | D | D | D | D | D | D | D | D | D | 7.5 | 9.0 | 5.0 | 8.5 | 7.5 | 6.5 | 9.5 | 9.0 | 9.0 | 6.5 | 9.5 | 6.5 | 10.0 | 9.5 | 9.5 | 6.5 | 10.0 | 9.5 | 7.5 | 9.5 | 10.0 | 9.5 | D | 9.5 | 10.0 | D | G | G | D | D | D | D | D | D | D | G | G | D | D | D | D | **8.5** |
| 5 | reserve behind the wing (defense) | D | D | D | D | D | D | D | D | D | D | 5.5 | 7.0 | 4.5 | 8.5 | 7.5 | 8.5 | 9.0 | 7.0 | 9.0 | 7.0 | 9.5 | 5.5 | 10.0 | 8.5 | 8.5 | 8.5 | 10.0 | 9.0 | 9.5 | 8.5 | 8.5 | 9.5 | D | 10.0 | 10.0 | D | G | G | D | D | D | D | D | D | D | G | G | D | D | D | D | **8.3** |
| 6 | feigned retreat (defense) | D | D | D | D | D | D | D | D | D | D | 7.0 | 8.0 | 7.0 | 9.0 | 8.5 | 7.5 | 9.5 | 5.0 | 8.0 | 8.0 | 9.0 | 7.5 | 10.0 | 7.5 | 9.5 | 7.5 | 8.0 | 9.0 | 8.5 | 9.0 | 7.5 | 7.5 | D | 9.0 | 10.0 | D | G | G | D | D | D | D | D | D | D | G | G | D | D | D | D | **8.2** |
| 7 | double envelopment (defense) | D | D | D | D | D | D | D | D | D | D | 4.5 | 8.5 | 5.5 | 7.0 | 8.5 | 8.5 | 6.5 | 7.5 | 7.0 | 7.5 | 9.5 | 7.5 | 10.0 | 9.5 | 9.0 | 8.5 | 9.5 | 8.5 | 7.0 | 5.5 | 7.0 | 9.0 | D | 10.0 | 10.0 | D | G | G | D | D | D | D | D | D | D | G | G | D | D | D | D | **8.0** |
| 8 | let him scatter first (defense) | D | D | D | D | D | D | D | D | D | D | 7.0 | 8.5 | 4.5 | 7.5 | 8.0 | 9.0 | 5.5 | 8.0 | 8.5 | 5.0 | 10.0 | 6.5 | 10.0 | 8.0 | 9.0 | 7.0 | 8.5 | 5.5 | 7.5 | 9.5 | 9.0 | 9.5 | D | 9.5 | 10.0 | D | G | G | D | D | D | D | D | D | D | G | G | D | D | D | D | **8.0** |
| 9 | spoiling attack (defense) | D | D | D | D | D | D | D | D | D | D | 7.5 | 6.5 | 6.0 | 6.0 | 7.5 | 6.5 | 7.5 | 4.5 | 8.0 | 5.5 | 8.0 | 7.0 | 7.5 | 7.5 | 8.0 | 7.0 | 7.5 | 8.0 | 6.5 | 9.5 | 10.0 | 9.0 | D | 10.0 | 9.5 | D | G | G | D | D | D | D | D | D | D | G | G | D | D | D | D | **7.5** |
| 10 | mobile defense (defense) | D | D | D | D | D | D | D | D | D | D | 5.0 | 3.0 | 8.5 | 4.5 | 4.5 | 4.0 | 6.0 | 5.5 | 5.5 | 9.5 | 0.5 | 9.5 | 7.5 | 10.0 | 6.5 | 8.0 | 8.0 | 10.0 | 6.0 | 10.0 | 10.0 | 9.0 | D | 9.5 | 10.0 | D | G | G | D | D | D | D | D | D | D | G | G | D | D | D | D | **7.1** |
| 11 | oblique order | 2.5 | 2.0 | 1.0 | 2.5 | 4.5 | 3.0 | 5.5 | 3.0 | 2.5 | 5.0 | 3.5 / 6.5 | 5.0 | 7.0 | 6.5 | 5.5 | 6.5 | 6.0 | 8.5 | 9.5 | 8.0 | 7.5 | 8.5 | 7.5 | 6.5 | 7.0 | 9.5 | 8.5 | 7.0 | 8.0 | 10.0 | 10.0 | 9.5 | 9.5 | 10.0 | 10.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | **6.7** |
| 12 | reconnaissance in force | 2.0 | 1.0 | 3.0 | 1.0 | 3.0 | 2.0 | 1.5 | 1.5 | 3.5 | 7.0 | 5.0 | 3.0 / 7.0 | 5.5 | 7.5 | 6.5 | 6.0 | 7.0 | 7.0 | 5.5 | 8.5 | 5.5 | 9.5 | 8.0 | 6.0 | 8.0 | 9.0 | 5.5 | 7.5 | 9.5 | 10.0 | 9.5 | 9.0 | 9.0 | 10.0 | 10.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | **6.3** |
| 13 | draw the defenders off | 1.5 | 3.0 | 1.0 | 5.0 | 5.5 | 3.0 | 4.5 | 5.5 | 4.0 | 1.5 | 3.0 | 4.5 | 2.0 / 8.0 | 3.5 | 4.5 | 5.0 | 5.5 | 5.0 | 6.0 | 2.5 | 5.5 | 5.0 | 6.0 | 8.5 | 8.5 | 7.5 | 6.5 | 6.0 | 9.0 | 4.5 | 7.5 | 9.0 | 9.5 | 9.5 | 9.5 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | **5.6** |
| 14 | attack in echelon | 1.0 | 1.0 | 0.5 | 1.5 | 1.5 | 1.0 | 3.0 | 2.5 | 4.0 | 5.5 | 3.5 | 2.5 | 6.5 | 3.5 / 6.5 | 4.5 | 6.0 | 5.5 | 4.5 | 7.5 | 6.5 | 3.5 | 6.5 | 6.5 | 6.5 | 5.0 | 7.5 | 6.5 | 8.5 | 9.0 | 10.0 | 9.0 | 8.5 | 10.0 | 10.0 | 9.5 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | **5.6** |
| 15 | cavalry takes the guns | 2.5 | 1.5 | 2.0 | 2.5 | 2.5 | 1.5 | 1.5 | 2.0 | 2.5 | 5.5 | 4.5 | 3.5 | 5.5 | 5.5 | 4.0 / 6.0 | 5.0 | 5.0 | 6.0 | 4.5 | 7.0 | 5.5 | 7.0 | 6.5 | 5.0 | 7.5 | 6.5 | 4.5 | 8.0 | 7.0 | 8.0 | 9.5 | 9.0 | 8.5 | 10.0 | 10.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | **5.5** |
| 16 | no strategy | 0.5 | 0.5 | 3.5 | 3.5 | 1.5 | 2.5 | 1.5 | 1.0 | 3.5 | 6.0 | 3.5 | 4.0 | 5.0 | 4.0 | 5.0 | 4.5 / 5.5 | 4.0 | 5.5 | 6.0 | 6.0 | 5.5 | 6.5 | 6.0 | 3.5 | 6.5 | 9.0 | 5.0 | 5.5 | 8.5 | 8.0 | 10.0 | 9.0 | 9.5 | 10.0 | 10.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | **5.4** |
| 17 | center and one wing | 0.0 | 1.0 | 1.5 | 0.5 | 1.0 | 0.5 | 3.5 | 4.5 | 2.5 | 4.0 | 4.0 | 3.0 | 4.5 | 4.5 | 5.0 | 6.0 | 5.5 / 4.5 | 4.5 | 7.0 | 7.0 | 3.5 | 6.0 | 6.0 | 5.5 | 5.0 | 7.0 | 8.0 | 7.0 | 8.0 | 9.5 | 9.5 | 9.0 | 8.0 | 10.0 | 10.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | **5.3** |
| 18 | reserve strike | 1.0 | 1.5 | 0.5 | 1.0 | 3.0 | 5.0 | 2.5 | 2.0 | 5.5 | 4.5 | 1.5 | 3.0 | 5.0 | 5.5 | 4.0 | 4.5 | 5.5 | 3.5 / 6.5 | 4.5 | 5.5 | 3.5 | 7.5 | 7.5 | 6.0 | 4.0 | 7.0 | 4.5 | 7.0 | 6.0 | 9.0 | 8.0 | 8.5 | 8.5 | 9.0 | 9.5 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | **5.2** |
| 19 | beat them one at a time | 1.0 | 1.5 | 0.5 | 1.0 | 1.0 | 2.0 | 3.0 | 1.5 | 2.0 | 4.5 | 0.5 | 4.5 | 4.0 | 2.5 | 5.5 | 4.0 | 3.0 | 5.5 | 9.0 / 1.0 | 5.0 | 3.0 | 6.0 | 6.0 | 5.0 | 6.0 | 7.0 | 7.5 | 7.5 | 7.5 | 6.5 | 5.0 | 10.0 | 10.0 | 10.0 | 10.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | **4.8** |
| 20 | turning movement | 3.0 | 2.0 | 2.5 | 3.5 | 3.0 | 2.0 | 2.5 | 5.0 | 4.5 | 0.5 | 2.0 | 1.5 | 7.5 | 3.5 | 3.0 | 4.0 | 3.0 | 4.5 | 5.0 | 0.0 / 10.0 | 4.5 | 6.0 | 2.5 | 5.5 | 4.0 | 5.0 | 5.5 | 6.5 | 8.0 | 7.0 | 4.5 | 7.5 | 8.0 | 9.5 | 10.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | **4.8** |
| 21 | exploit a success | 0.0 | 0.5 | 0.0 | 0.5 | 0.5 | 1.0 | 0.5 | 0.0 | 2.0 | 9.5 | 2.5 | 4.5 | 4.5 | 6.5 | 4.5 | 4.5 | 6.5 | 6.5 | 7.0 | 5.5 | 0.5 / 9.5 | 4.5 | 5.0 | 4.5 | 4.5 | 3.5 | 6.0 | 7.5 | 5.0 | 2.5 | 4.0 | 9.0 | 9.5 | 10.0 | 9.5 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | **4.6** |
| 22 | converging advance | 0.5 | 1.5 | 0.0 | 3.5 | 4.5 | 2.5 | 2.5 | 3.5 | 3.0 | 0.5 | 1.5 | 0.5 | 5.0 | 3.5 | 3.0 | 3.5 | 4.0 | 2.5 | 4.0 | 4.0 | 5.5 | 8.5 / 1.5 | 0.0 | 6.5 | 5.0 | 7.5 | 6.0 | 7.0 | 8.5 | 6.0 | 9.5 | 8.5 | 9.5 | 9.0 | 9.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | **4.6** |
| 23 | assault on fortifications | 0.0 | 0.0 | 1.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 2.5 | 2.5 | 2.5 | 2.0 | 4.0 | 3.5 | 3.5 | 4.0 | 4.0 | 2.5 | 4.0 | 7.5 | 5.0 | 10.0 | 9.0 / 1.0 | 5.0 | 5.5 | 6.0 | 5.0 | 8.5 | 7.0 | 9.5 | 9.0 | 8.5 | 7.0 | 10.0 | 8.5 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | **4.5** |
| 24 | his army first | 0.5 | 0.5 | 1.5 | 0.5 | 1.5 | 2.5 | 0.5 | 2.0 | 2.5 | 0.0 | 3.5 | 4.0 | 1.5 | 3.5 | 5.0 | 6.5 | 4.5 | 4.0 | 5.0 | 4.5 | 5.5 | 3.5 | 5.0 | 5.5 / 4.5 | 6.5 | 4.5 | 5.0 | 7.0 | 4.5 | 6.5 | 6.5 | 8.0 | 8.0 | 10.0 | 9.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | **4.4** |
| 25 | stop in time | 0.5 | 0.5 | 1.5 | 0.5 | 1.5 | 0.5 | 1.0 | 1.0 | 2.0 | 3.5 | 3.0 | 2.0 | 1.5 | 5.0 | 2.5 | 3.5 | 5.0 | 6.0 | 4.0 | 6.0 | 5.5 | 5.0 | 4.5 | 3.5 | 5.0 / 5.0 | 5.0 | 3.5 | 5.5 | 7.5 | 7.5 | 9.0 | 8.5 | 8.0 | 9.0 | 10.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | **4.4** |
| 26 | go past the strong point | 0.5 | 1.5 | 0.5 | 3.5 | 1.5 | 2.5 | 1.5 | 3.0 | 3.0 | 2.0 | 0.5 | 1.0 | 2.5 | 2.5 | 3.5 | 1.0 | 3.0 | 3.0 | 3.0 | 5.0 | 6.5 | 2.5 | 4.0 | 5.5 | 5.0 | 9.5 / 0.5 | 6.0 | 5.0 | 8.5 | 7.0 | 7.5 | 9.0 | 9.5 | 10.0 | 10.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | **4.3** |
| 27 | answer to an envelopment | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 2.0 | 0.5 | 1.5 | 2.5 | 2.0 | 1.5 | 4.5 | 3.5 | 3.5 | 5.5 | 5.0 | 2.0 | 5.5 | 2.5 | 4.5 | 4.0 | 4.0 | 5.0 | 5.0 | 6.5 | 4.0 | 6.0 / 4.0 | 6.5 | 5.0 | 6.5 | 7.5 | 10.0 | 9.0 | 10.0 | 10.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | **4.3** |
| 28 | appear behind the enemy | 1.0 | 1.0 | 2.5 | 0.5 | 1.0 | 1.0 | 1.5 | 4.5 | 2.0 | 0.0 | 3.0 | 2.5 | 4.0 | 1.5 | 2.0 | 4.5 | 3.0 | 3.0 | 2.5 | 3.5 | 2.5 | 3.0 | 1.5 | 3.0 | 4.5 | 5.0 | 3.5 | 7.5 / 2.5 | 6.5 | 4.5 | 7.0 | 10.0 | 6.5 | 9.5 | 9.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | **3.7** |
| 29 | win on the wings | 2.0 | 1.5 | 0.0 | 2.5 | 0.5 | 1.5 | 3.0 | 2.5 | 3.5 | 4.0 | 2.0 | 0.5 | 1.0 | 1.0 | 3.0 | 1.5 | 2.0 | 4.0 | 2.5 | 2.0 | 5.0 | 1.5 | 3.0 | 5.5 | 2.5 | 1.5 | 5.0 | 3.5 | 7.0 / 3.0 | 4.0 | 5.0 | 8.0 | 9.5 | 9.5 | 10.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | **3.5** |
| 30 | hammer and anvil | 1.0 | 0.5 | 0.0 | 0.5 | 1.5 | 1.0 | 4.5 | 0.5 | 0.5 | 0.0 | 0.0 | 0.0 | 5.5 | 0.0 | 2.0 | 2.0 | 0.5 | 1.0 | 3.5 | 3.0 | 7.5 | 4.0 | 0.5 | 3.5 | 2.5 | 3.0 | 3.5 | 5.5 | 6.0 | 2.5 / 7.5 | 1.5 | 5.5 | 7.5 | 7.0 | 8.5 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | **3.0** |
| 31 | diversion | 0.0 | 1.0 | 0.5 | 0.0 | 1.5 | 2.5 | 3.0 | 1.0 | 0.0 | 0.0 | 0.0 | 0.5 | 2.5 | 1.0 | 0.5 | 0.0 | 0.5 | 2.0 | 5.0 | 5.5 | 6.0 | 0.5 | 1.0 | 3.5 | 1.0 | 2.5 | 2.5 | 3.0 | 5.0 | 8.5 | 6.0 / 4.0 | 6.5 | 9.0 | 6.5 | 8.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | **2.9** |
| 32 | pin and flank | 0.0 | 0.0 | 0.5 | 0.5 | 0.5 | 2.5 | 1.0 | 0.5 | 1.0 | 1.0 | 0.5 | 1.0 | 1.0 | 1.5 | 1.0 | 1.0 | 1.0 | 1.5 | 0.0 | 2.5 | 1.0 | 1.5 | 1.5 | 2.0 | 1.5 | 1.0 | 0.0 | 0.0 | 2.0 | 4.5 | 3.5 | 4.0 / 6.0 | 7.0 | 9.0 | 8.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | **2.0** |
| 33 | delay (defense) | D | D | D | D | D | D | D | D | D | D | 0.5 | 1.0 | 0.5 | 0.0 | 1.5 | 0.5 | 2.0 | 1.5 | 0.0 | 2.0 | 0.5 | 0.5 | 3.0 | 2.0 | 2.0 | 0.5 | 1.0 | 3.5 | 0.5 | 2.5 | 1.0 | 3.0 | D | 4.0 | 3.5 | D | G | G | D | D | D | D | D | D | D | G | G | D | D | D | D | **1.5** |
| 34 | break through the middle | 0.0 | 0.0 | 0.0 | 0.5 | 0.0 | 1.0 | 0.0 | 0.5 | 0.0 | 0.5 | 0.0 | 0.0 | 0.5 | 0.0 | 0.0 | 0.0 | 0.0 | 1.0 | 0.0 | 0.5 | 0.0 | 1.0 | 0.0 | 0.0 | 1.0 | 0.0 | 0.0 | 0.5 | 0.5 | 3.0 | 3.5 | 1.0 | 6.0 | 7.5 / 2.5 | 5.5 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | **1.0** |
| 35 | massed battery | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.5 | 0.0 | 0.0 | 0.0 | 0.5 | 0.5 | 0.0 | 0.0 | 0.0 | 0.5 | 0.0 | 0.0 | 0.5 | 1.0 | 1.5 | 1.0 | 0.0 | 0.0 | 0.0 | 1.0 | 0.0 | 1.5 | 2.0 | 2.0 | 6.5 | 4.5 | 8.0 / 2.0 | 9.0 | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | **0.9** |
| 36 | keep out of reach (defense) | D | D | D | D | D | D | D | D | D | D | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | D | 0.0 | 1.0 | D | G | G | D | D | D | D | D | D | D | G | G | D | D | D | D | **0.0** |
| 37 | ambush the help | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |  |
| 38 | force a crossing | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |  |
| 39 | hold the crossings lightly (defense) | D | D | D | D | D | D | D | D | D | D | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | D | G | G | D | G | G | D | D | D | D | D | D | D | G | G | D | D | D | D |  |
| 40 | hold the narrows (defense) | D | D | D | D | D | D | D | D | D | D | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | D | G | G | D | G | G | D | D | D | D | D | D | D | G | G | D | D | D | D |  |
| 41 | hold the walls when he is inside (defense) | D | D | D | D | D | D | D | D | D | D | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | D | G | G | D | G | G | D | D | D | D | D | D | D | G | G | D | D | D | D |  |
| 42 | meet him as he comes out (defense) | D | D | D | D | D | D | D | D | D | D | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | D | G | G | D | G | G | D | D | D | D | D | D | D | G | G | D | D | D | D |  |
| 43 | move to our kind of ground (defense) | D | D | D | D | D | D | D | D | D | D | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | D | G | G | D | G | G | D | D | D | D | D | D | D | G | G | D | D | D | D |  |
| 44 | refused flank (defense) | D | D | D | D | D | D | D | D | D | D | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | D | G | G | D | G | G | D | D | D | D | D | D | D | G | G | D | D | D | D |  |
| 45 | second wall behind the breach (defense) | D | D | D | D | D | D | D | D | D | D | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | D | G | G | D | G | G | D | D | D | D | D | D | D | G | G | D | D | D | D |  |
| 46 | seize the heights | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |  |
| 47 | send his elephants back at him | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |  |
| 48 | shifts on the wall (defense) | D | D | D | D | D | D | D | D | D | D | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | D | G | G | D | G | G | D | D | D | D | D | D | D | G | G | D | D | D | D |  |
| 49 | strike an army halfway over a river (defense) | D | D | D | D | D | D | D | D | D | D | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | D | G | G | D | G | G | D | D | D | D | D | D | D | G | G | D | D | D | D |  |
| 50 | strike him as he goes past (defense) | D | D | D | D | D | D | D | D | D | D | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | D | G | G | D | G | G | D | D | D | D | D | D | D | G | G | D | D | D | D |  |
| 51 | wait behind the crest (defense) | D | D | D | D | D | D | D | D | D | D | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | D | G | G | D | G | G | D | D | D | D | D | D | D | G | G | D | D | D | D |  |
<!-- /sheet plain -->

</details>

**The hills**

![The scores on the field with hills in color: green for more than half of the points, red for less](docs/strategies-hills.svg)

<!-- played hills -->
20 games of each pair, version 2.54.0
<!-- /played hills -->

<details>
<summary>The whole table as text, with those who have not met anybody yet</summary>

<!-- sheet hills -->
| # | Strategy | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 | 26 | 27 | 28 | 29 | 30 | 31 | 32 | 33 | 34 | 35 | 36 | 37 | 38 | 39 | 40 | 41 | 42 | 43 | 44 | 45 | 46 | 47 | 48 | 49 | 50 | 51 | Average |
| ---: | --- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | ---: |
| 1 | counterstroke (defense) | D | D | D | D | D | D | D | D | D | D | D | D | D | 9.5 | 8.0 | 7.5 | 9.5 | 8.0 | 9.5 | 8.5 | 9.0 | 9.0 | 9.0 | 9.0 | 9.0 | 9.5 | 8.0 | 8.5 | 9.0 | D | 9.5 | 10.0 | 10.0 | 10.0 | 10.0 | 10.0 | D | 10.0 | 10.0 | 10.0 | D | G | D | D | D | D | G | G | D | D | D | **9.2** |
| 2 | meet him as he comes out (defense) | D | D | D | D | D | D | D | D | D | D | D | D | D | 9.5 | 9.0 | 7.5 | 9.5 | 9.0 | 9.0 | 7.0 | 8.5 | 8.0 | 9.5 | 9.0 | 9.0 | 9.0 | 7.0 | 10.0 | 9.0 | D | 9.5 | 10.0 | 10.0 | 9.5 | 10.0 | 10.0 | D | 10.0 | 10.0 | 10.0 | D | G | D | D | D | D | G | G | D | D | D | **9.1** |
| 3 | strike with the free wing (defense) | D | D | D | D | D | D | D | D | D | D | D | D | D | 10.0 | 8.5 | 7.5 | 9.0 | 9.5 | 8.5 | 8.5 | 8.0 | 8.0 | 9.0 | 8.5 | 8.5 | 9.5 | 8.0 | 9.5 | 8.5 | D | 10.0 | 10.0 | 10.0 | 9.5 | 10.0 | 10.0 | D | 10.0 | 10.0 | 10.0 | D | G | D | D | D | D | G | G | D | D | D | **9.1** |
| 4 | no strategy (defense) | D | D | D | D | D | D | D | D | D | D | D | D | D | 10.0 | 9.0 | 7.5 | 9.5 | 8.0 | 8.5 | 8.0 | 8.0 | 9.0 | 9.0 | 8.0 | 8.0 | 9.0 | 8.0 | 9.0 | 8.5 | D | 9.5 | 10.0 | 10.0 | 8.5 | 9.5 | 10.0 | D | 9.0 | 10.0 | 10.0 | D | G | D | D | D | D | G | G | D | D | D | **8.9** |
| 5 | feigned retreat (defense) | D | D | D | D | D | D | D | D | D | D | D | D | D | 7.5 | 7.5 | 8.5 | 9.5 | 7.0 | 8.0 | 8.0 | 9.5 | 9.5 | 8.5 | 9.0 | 8.5 | 8.0 | 8.0 | 9.5 | 9.0 | D | 9.5 | 9.5 | 10.0 | 10.0 | 10.0 | 10.0 | D | 9.5 | 9.0 | 10.0 | D | G | D | D | D | D | G | G | D | D | D | **8.9** |
| 6 | double envelopment (defense) | D | D | D | D | D | D | D | D | D | D | D | D | D | 9.5 | 9.0 | 4.0 | 8.0 | 8.0 | 9.0 | 8.0 | 9.5 | 9.0 | 9.0 | 9.5 | 9.0 | 9.5 | 6.5 | 9.5 | 9.5 | D | 9.0 | 8.5 | 10.0 | 9.5 | 10.0 | 9.0 | D | 7.5 | 10.0 | 10.0 | D | G | D | D | D | D | G | G | D | D | D | **8.8** |
| 7 | anchor the line (defense) | D | D | D | D | D | D | D | D | D | D | D | D | D | 10.0 | 9.5 | 8.5 | 9.5 | 6.0 | 6.5 | 9.5 | 7.0 | 10.0 | 7.0 | 7.5 | 8.5 | 9.0 | 10.0 | 8.5 | 9.0 | D | 9.5 | 9.5 | 10.0 | 9.0 | 10.0 | 10.0 | D | 6.5 | 8.0 | 10.0 | D | G | D | D | D | D | G | G | D | D | D | **8.7** |
| 8 | reserve behind the wing (defense) | D | D | D | D | D | D | D | D | D | D | D | D | D | 9.0 | 8.5 | 6.5 | 9.0 | 7.0 | 10.0 | 9.5 | 7.5 | 9.0 | 7.5 | 7.5 | 7.0 | 9.0 | 6.5 | 8.5 | 7.5 | D | 8.5 | 8.5 | 10.0 | 9.5 | 9.5 | 9.5 | D | 9.5 | 9.5 | 10.0 | D | G | D | D | D | D | G | G | D | D | D | **8.6** |
| 9 | let him scatter first (defense) | D | D | D | D | D | D | D | D | D | D | D | D | D | 8.5 | 9.0 | 6.5 | 9.0 | 9.0 | 5.5 | 5.5 | 8.0 | 8.5 | 8.0 | 8.0 | 8.5 | 9.0 | 7.5 | 8.5 | 9.0 | D | 10.0 | 9.5 | 10.0 | 8.5 | 9.5 | 8.0 | D | 7.5 | 10.0 | 9.5 | D | G | D | D | D | D | G | G | D | D | D | **8.4** |
| 10 | refused flank (defense) | D | D | D | D | D | D | D | D | D | D | D | D | D | 6.5 | 5.5 | 5.0 | 5.5 | 8.0 | 8.5 | 6.0 | 8.0 | 6.0 | 8.5 | 9.0 | 8.5 | 6.0 | 8.0 | 8.5 | 8.5 | D | 9.0 | 10.0 | 10.0 | 8.5 | 7.5 | 9.0 | D | 9.5 | 10.0 | 10.0 | D | G | D | D | D | D | G | G | D | D | D | **8.0** |
| 11 | spoiling attack (defense) | D | D | D | D | D | D | D | D | D | D | D | D | D | 7.0 | 8.5 | 5.5 | 8.5 | 6.5 | 6.5 | 5.5 | 8.5 | 7.0 | 6.0 | 7.0 | 8.0 | 7.0 | 10.0 | 8.5 | 7.5 | D | 8.5 | 10.0 | 10.0 | 8.5 | 8.5 | 10.0 | D | 8.0 | 8.5 | 10.0 | D | G | D | D | D | D | G | G | D | D | D | **8.0** |
| 12 | mobile defense (defense) | D | D | D | D | D | D | D | D | D | D | D | D | D | 2.5 | 7.5 | 5.0 | 5.5 | 8.0 | 4.5 | 9.0 | 7.5 | 10.0 | 5.5 | 6.5 | 4.5 | 6.5 | 9.5 | 10.0 | 9.0 | D | 10.0 | 10.0 | 7.5 | 10.0 | 10.0 | 10.0 | D | 6.5 | 9.0 | 10.0 | D | G | D | D | D | D | G | G | D | D | D | **7.8** |
| 13 | wait behind the crest (defense) | D | D | D | D | D | D | D | D | D | D | D | D | D | 3.5 | 2.0 | 1.0 | 5.0 | 6.0 | 7.5 | 6.0 | 7.0 | 8.5 | 3.5 | 7.5 | 7.5 | 6.5 | 7.5 | 9.0 | 5.5 | D | 9.5 | 7.5 | 10.0 | 8.5 | 6.0 | 8.5 | D | 9.5 | 9.0 | 10.0 | D | G | D | D | D | D | G | G | D | D | D | **6.9** |
| 14 | exploit a success | 0.5 | 0.5 | 0.0 | 0.0 | 2.5 | 0.5 | 0.0 | 1.0 | 1.5 | 3.5 | 3.0 | 7.5 | 6.5 | 4.0 / 6.0 | 9.0 | 6.0 | 6.5 | 6.5 | 8.0 | 9.5 | 5.5 | 7.5 | 6.5 | 7.0 | 6.5 | 5.5 | 7.0 | 7.5 | 5.5 | 8.5 | 6.5 | 7.0 | 9.0 | 9.5 | 7.0 | 8.0 | 8.5 | 9.5 | 10.0 | 10.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | **5.9** |
| 15 | attack in echelon | 2.0 | 1.0 | 1.5 | 1.0 | 2.5 | 1.0 | 0.5 | 1.5 | 1.0 | 4.5 | 1.5 | 2.5 | 8.0 | 1.0 | 0.5 / 9.5 | 8.5 | 7.5 | 4.0 | 4.5 | 5.5 | 7.0 | 6.0 | 7.0 | 6.0 | 6.0 | 9.0 | 7.5 | 8.0 | 7.0 | 9.5 | 7.0 | 6.0 | 8.5 | 7.5 | 9.5 | 9.0 | 10.0 | 9.0 | 10.0 | 10.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | **5.7** |
| 16 | oblique order | 2.5 | 2.5 | 2.5 | 2.5 | 1.5 | 6.0 | 1.5 | 3.5 | 3.5 | 5.0 | 4.5 | 5.0 | 9.0 | 4.0 | 1.5 | 7.0 / 3.0 | 3.0 | 4.5 | 4.0 | 6.0 | 4.5 | 7.5 | 5.5 | 3.5 | 4.5 | 6.0 | 8.5 | 4.0 | 5.0 | 10.0 | 5.5 | 8.5 | 5.5 | 6.5 | 9.0 | 9.0 | 9.0 | 9.0 | 9.0 | 9.5 | 10.0 | G | G | G | G | G | G | G | G | G | G | **5.5** |
| 17 | beat them one at a time | 0.5 | 0.5 | 1.0 | 0.5 | 0.5 | 2.0 | 0.5 | 1.0 | 1.0 | 4.5 | 1.5 | 4.5 | 5.0 | 3.5 | 2.5 | 7.0 | 7.5 / 2.5 | 5.5 | 5.5 | 5.5 | 5.5 | 8.5 | 5.0 | 5.5 | 7.5 | 7.5 | 9.5 | 6.0 | 6.0 | 9.5 | 6.5 | 8.5 | 8.0 | 9.5 | 7.5 | 9.5 | 9.5 | 9.0 | 10.0 | 10.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | **5.5** |
| 18 | his army first | 2.0 | 1.0 | 0.5 | 2.0 | 3.0 | 2.0 | 4.0 | 3.0 | 1.0 | 2.0 | 3.5 | 2.0 | 4.0 | 3.5 | 6.0 | 5.5 | 4.5 | 7.5 / 2.5 | 7.5 | 8.5 | 5.0 | 5.0 | 6.5 | 5.0 | 6.0 | 6.0 | 6.5 | 6.0 | 7.0 | 8.0 | 7.0 | 4.5 | 9.5 | 7.5 | 8.5 | 9.0 | 9.5 | 9.5 | 10.0 | 9.5 | 10.0 | G | G | G | G | G | G | G | G | G | G | **5.5** |
| 19 | reconnaissance in force | 0.5 | 1.0 | 1.5 | 1.5 | 2.0 | 1.0 | 3.5 | 0.0 | 4.5 | 1.5 | 3.5 | 5.5 | 2.5 | 2.0 | 5.5 | 6.0 | 4.5 | 2.5 | 4.5 / 5.5 | 6.0 | 8.0 | 6.5 | 4.0 | 6.5 | 3.5 | 8.0 | 4.0 | 6.5 | 6.5 | 7.5 | 6.5 | 7.5 | 8.0 | 6.5 | 10.0 | 9.0 | 7.0 | 9.0 | 10.0 | 9.5 | 10.0 | G | G | G | G | G | G | G | G | G | G | **5.2** |
| 20 | center and one wing | 1.5 | 3.0 | 1.5 | 2.0 | 2.0 | 2.0 | 0.5 | 0.5 | 4.5 | 4.0 | 4.5 | 1.0 | 4.0 | 0.5 | 4.5 | 4.0 | 4.5 | 1.5 | 4.0 | 6.0 / 4.0 | 3.0 | 5.5 | 7.5 | 6.0 | 7.0 | 4.5 | 7.0 | 6.0 | 4.5 | 8.0 | 7.5 | 6.5 | 8.0 | 7.5 | 9.5 | 9.0 | 6.5 | 10.0 | 10.0 | 9.5 | 10.0 | G | G | G | G | G | G | G | G | G | G | **5.1** |
| 21 | go past the strong point | 1.0 | 1.5 | 2.0 | 2.0 | 0.5 | 0.5 | 3.0 | 2.5 | 2.0 | 2.0 | 1.5 | 2.5 | 3.0 | 4.5 | 3.0 | 5.5 | 4.5 | 5.0 | 2.0 | 7.0 | 5.0 / 5.0 | 3.0 | 7.0 | 7.5 | 6.0 | 3.5 | 7.0 | 7.0 | 6.0 | 7.0 | 7.0 | 6.5 | 6.5 | 7.5 | 9.0 | 8.0 | 6.5 | 9.5 | 10.0 | 8.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | **5.0** |
| 22 | answer to an envelopment | 1.0 | 2.0 | 2.0 | 1.0 | 0.5 | 1.0 | 0.0 | 1.0 | 1.5 | 4.0 | 3.0 | 0.0 | 1.5 | 2.5 | 4.0 | 2.5 | 1.5 | 5.0 | 3.5 | 4.5 | 7.0 | 8.5 / 1.5 | 4.0 | 6.5 | 6.5 | 7.5 | 3.5 | 8.0 | 6.5 | 9.0 | 8.5 | 7.5 | 9.5 | 7.0 | 8.5 | 9.0 | 7.5 | 9.0 | 10.0 | 10.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | **4.9** |
| 23 | reserve strike | 1.0 | 0.5 | 1.0 | 1.0 | 1.5 | 1.0 | 3.0 | 2.5 | 2.0 | 1.5 | 4.0 | 4.5 | 6.5 | 3.5 | 3.0 | 4.5 | 5.0 | 3.5 | 6.0 | 2.5 | 3.0 | 6.0 | 4.5 / 5.5 | 3.0 | 5.0 | 5.5 | 7.5 | 5.0 | 7.5 | 9.0 | 6.0 | 6.5 | 3.5 | 6.0 | 8.5 | 9.5 | 8.5 | 10.0 | 9.5 | 9.5 | 10.0 | G | G | G | G | G | G | G | G | G | G | **4.9** |
| 24 | no strategy | 1.0 | 1.0 | 1.5 | 2.0 | 1.0 | 0.5 | 2.5 | 2.5 | 2.0 | 1.0 | 3.0 | 3.5 | 2.5 | 3.0 | 4.0 | 6.5 | 4.5 | 5.0 | 3.5 | 4.0 | 2.5 | 3.5 | 7.0 | 8.5 / 1.5 | 4.5 | 5.0 | 5.5 | 6.5 | 9.0 | 5.0 | 7.0 | 7.0 | 5.5 | 6.5 | 9.0 | 8.5 | 9.5 | 9.5 | 10.0 | 8.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | **4.8** |
| 25 | cavalry takes the guns | 1.0 | 1.0 | 1.5 | 2.0 | 1.5 | 1.0 | 1.5 | 3.0 | 1.5 | 1.5 | 2.0 | 5.5 | 2.5 | 3.5 | 4.0 | 5.5 | 2.5 | 4.0 | 6.5 | 3.0 | 4.0 | 3.5 | 5.0 | 5.5 | 8.5 / 1.5 | 6.5 | 6.5 | 5.5 | 8.0 | 5.5 | 7.5 | 6.5 | 6.0 | 6.0 | 7.0 | 8.5 | 8.5 | 9.5 | 10.0 | 8.5 | 10.0 | G | G | G | G | G | G | G | G | G | G | **4.8** |
| 26 | win on the wings | 0.5 | 1.0 | 0.5 | 1.0 | 2.0 | 0.5 | 1.0 | 1.0 | 1.0 | 4.0 | 3.0 | 3.5 | 3.5 | 4.5 | 1.0 | 4.0 | 2.5 | 4.0 | 2.0 | 5.5 | 6.5 | 2.5 | 4.5 | 5.0 | 3.5 | 6.0 / 4.0 | 4.5 | 4.0 | 5.0 | 9.0 | 6.0 | 4.5 | 8.5 | 7.0 | 7.0 | 10.0 | 9.5 | 9.0 | 8.0 | 10.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | **4.5** |
| 27 | turning movement | 2.0 | 3.0 | 2.0 | 2.0 | 2.0 | 3.5 | 0.0 | 3.5 | 2.5 | 2.0 | 0.0 | 0.5 | 2.5 | 3.0 | 2.5 | 1.5 | 0.5 | 3.5 | 6.0 | 3.0 | 3.0 | 6.5 | 2.5 | 4.5 | 3.5 | 5.5 | 2.0 / 8.0 | 4.0 | 7.0 | 8.5 | 3.5 | 5.5 | 4.0 | 6.0 | 7.0 | 6.5 | 10.0 | 9.0 | 9.0 | 10.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | **4.3** |
| 28 | ambush the help | 1.5 | 0.0 | 0.5 | 1.0 | 0.5 | 0.5 | 1.5 | 1.5 | 1.5 | 1.5 | 1.5 | 0.0 | 1.0 | 2.5 | 2.0 | 6.0 | 4.0 | 4.0 | 3.5 | 4.0 | 3.0 | 2.0 | 5.0 | 3.5 | 4.5 | 6.0 | 6.0 | 8.5 / 1.5 | 8.5 | 5.5 | 8.5 | 6.5 | 5.0 | 6.0 | 9.0 | 9.0 | 6.5 | 9.5 | 9.5 | 8.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | **4.3** |
| 29 | draw the defenders off | 1.0 | 1.0 | 1.5 | 1.5 | 1.0 | 0.5 | 1.0 | 2.5 | 1.0 | 1.5 | 2.5 | 1.0 | 4.5 | 4.5 | 3.0 | 5.0 | 4.0 | 3.0 | 3.5 | 5.5 | 4.0 | 3.5 | 2.5 | 1.0 | 2.0 | 5.0 | 3.0 | 1.5 | 3.5 / 6.5 | 7.0 | 4.5 | 2.0 | 5.0 | 7.5 | 4.5 | 4.0 | 10.0 | 4.0 | 5.5 | 9.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | **3.6** |
| 30 | move to our kind of ground (defense) | D | D | D | D | D | D | D | D | D | D | D | D | D | 1.5 | 0.5 | 0.0 | 0.5 | 2.0 | 2.5 | 2.0 | 3.0 | 1.0 | 1.0 | 5.0 | 4.5 | 1.0 | 1.5 | 4.5 | 3.0 | D | 5.5 | 4.5 | 5.0 | 7.5 | 3.5 | 7.0 | D | 6.5 | 8.0 | 8.0 | D | G | D | D | D | D | G | G | D | D | D | **3.6** |
| 31 | stop in time | 0.5 | 0.5 | 0.0 | 0.5 | 0.5 | 1.0 | 0.5 | 1.5 | 0.0 | 1.0 | 1.5 | 0.0 | 0.5 | 3.5 | 3.0 | 4.5 | 3.5 | 3.0 | 3.5 | 2.5 | 3.0 | 1.5 | 4.0 | 3.0 | 2.5 | 4.0 | 6.5 | 1.5 | 5.5 | 4.5 | 8.0 / 2.0 | 6.0 | 4.5 | 5.0 | 9.0 | 7.0 | 7.5 | 9.0 | 9.5 | 6.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | **3.5** |
| 32 | converging advance | 0.0 | 0.0 | 0.0 | 0.0 | 0.5 | 1.5 | 0.5 | 1.5 | 0.5 | 0.0 | 0.0 | 0.0 | 2.5 | 3.0 | 4.0 | 1.5 | 1.5 | 5.5 | 2.5 | 3.5 | 3.5 | 2.5 | 3.5 | 3.0 | 3.5 | 5.5 | 4.5 | 3.5 | 8.0 | 5.5 | 4.0 | 4.5 / 5.5 | 2.5 | 6.0 | 7.5 | 7.5 | 7.0 | 7.0 | 7.5 | 9.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | **3.5** |
| 33 | assault on fortifications | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 2.5 | 0.0 | 1.0 | 1.5 | 4.5 | 2.0 | 0.5 | 2.0 | 2.0 | 3.5 | 0.5 | 6.5 | 4.5 | 4.0 | 1.5 | 6.0 | 5.0 | 5.0 | 5.0 | 5.5 | 7.5 | 7.0 / 3.0 | 7.0 | 6.0 | 7.5 | 5.5 | 9.0 | 10.0 | 9.5 | 10.0 | G | G | G | G | G | G | G | G | G | G | **3.4** |
| 34 | appear behind the enemy | 0.0 | 0.5 | 0.5 | 1.5 | 0.0 | 0.5 | 1.0 | 0.5 | 1.5 | 1.5 | 1.5 | 0.0 | 1.5 | 0.5 | 2.5 | 3.5 | 0.5 | 2.5 | 3.5 | 2.5 | 2.5 | 3.0 | 4.0 | 3.5 | 4.0 | 3.0 | 4.0 | 4.0 | 2.5 | 2.5 | 5.0 | 4.0 | 3.0 | 5.0 / 5.0 | 8.5 | 5.5 | 7.5 | 9.0 | 9.5 | 8.5 | 10.0 | G | G | G | G | G | G | G | G | G | G | **3.2** |
| 35 | diversion | 0.0 | 0.0 | 0.0 | 0.5 | 0.0 | 0.0 | 0.0 | 0.5 | 0.5 | 2.5 | 1.5 | 0.0 | 4.0 | 3.0 | 0.5 | 1.0 | 2.5 | 1.5 | 0.0 | 0.5 | 1.0 | 1.5 | 1.5 | 1.0 | 3.0 | 3.0 | 3.0 | 1.0 | 5.5 | 6.5 | 1.0 | 2.5 | 4.0 | 1.5 | 7.5 / 2.5 | 5.5 | 7.0 | 5.0 | 8.0 | 5.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | **2.4** |
| 36 | hammer and anvil | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 1.0 | 0.0 | 0.5 | 2.0 | 1.0 | 0.0 | 0.0 | 1.5 | 2.0 | 1.0 | 1.0 | 0.5 | 1.0 | 1.0 | 1.0 | 2.0 | 1.0 | 0.5 | 1.5 | 1.5 | 0.0 | 3.5 | 1.0 | 6.0 | 3.0 | 3.0 | 2.5 | 2.5 | 4.5 | 4.5 | 2.5 / 7.5 | 8.0 | 6.0 | 8.5 | 9.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | **2.3** |
| 37 | delay (defense) | D | D | D | D | D | D | D | D | D | D | D | D | D | 1.5 | 0.0 | 1.0 | 0.5 | 0.5 | 3.0 | 3.5 | 3.5 | 2.5 | 1.5 | 0.5 | 1.5 | 0.5 | 0.0 | 3.5 | 0.0 | D | 2.5 | 3.0 | 4.5 | 2.5 | 3.0 | 2.0 | D | 2.0 | 4.5 | 5.5 | D | G | D | D | D | D | G | G | D | D | D | **2.1** |
| 38 | pin and flank | 0.0 | 0.0 | 0.0 | 1.0 | 0.5 | 2.5 | 3.5 | 0.5 | 2.5 | 0.5 | 2.0 | 3.5 | 0.5 | 0.5 | 1.0 | 1.0 | 1.0 | 0.5 | 1.0 | 0.0 | 0.5 | 1.0 | 0.0 | 0.5 | 0.5 | 1.0 | 1.0 | 0.5 | 6.0 | 3.5 | 1.0 | 3.0 | 1.0 | 1.0 | 5.0 | 4.0 | 8.0 | 1.5 / 8.5 | 6.0 | 7.5 | 10.0 | G | G | G | G | G | G | G | G | G | G | **2.1** |
| 39 | break through the middle | 0.0 | 0.0 | 0.0 | 0.0 | 1.0 | 0.0 | 2.0 | 0.5 | 0.0 | 0.0 | 1.5 | 1.0 | 1.0 | 0.0 | 0.0 | 1.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.5 | 0.0 | 0.0 | 2.0 | 1.0 | 0.5 | 4.5 | 2.0 | 0.5 | 2.5 | 0.0 | 0.5 | 2.0 | 1.5 | 5.5 | 4.0 | 7.5 / 2.5 | 6.5 | 10.0 | G | G | G | G | G | G | G | G | G | G | **1.3** |
| 40 | massed battery | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.5 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.5 | 0.0 | 0.5 | 0.5 | 0.5 | 2.0 | 0.0 | 0.5 | 2.0 | 1.5 | 0.0 | 0.0 | 2.0 | 1.0 | 2.0 | 4.0 | 1.0 | 0.5 | 1.5 | 5.0 | 1.0 | 4.5 | 2.5 | 3.5 | 0.5 / 9.5 | 10.0 | G | G | G | G | G | G | G | G | G | G | **1.2** |
| 41 | keep out of reach (defense) | D | D | D | D | D | D | D | D | D | D | D | D | D | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | D | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | D | 0.0 | 0.0 | 0.0 | D | G | D | D | D | D | G | G | D | D | D | **0.0** |
| 42 | force a crossing | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |  |
| 43 | hold the crossings lightly (defense) | D | D | D | D | D | D | D | D | D | D | D | D | D | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | D | G | G | G | G | G | G | D | G | G | G | D | G | D | D | D | D | G | G | D | D | D |  |
| 44 | hold the narrows (defense) | D | D | D | D | D | D | D | D | D | D | D | D | D | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | D | G | G | G | G | G | G | D | G | G | G | D | G | D | D | D | D | G | G | D | D | D |  |
| 45 | hold the walls when he is inside (defense) | D | D | D | D | D | D | D | D | D | D | D | D | D | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | D | G | G | G | G | G | G | D | G | G | G | D | G | D | D | D | D | G | G | D | D | D |  |
| 46 | second wall behind the breach (defense) | D | D | D | D | D | D | D | D | D | D | D | D | D | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | D | G | G | G | G | G | G | D | G | G | G | D | G | D | D | D | D | G | G | D | D | D |  |
| 47 | seize the heights | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |  |
| 48 | send his elephants back at him | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |  |
| 49 | shifts on the wall (defense) | D | D | D | D | D | D | D | D | D | D | D | D | D | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | D | G | G | G | G | G | G | D | G | G | G | D | G | D | D | D | D | G | G | D | D | D |  |
| 50 | strike an army halfway over a river (defense) | D | D | D | D | D | D | D | D | D | D | D | D | D | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | D | G | G | G | G | G | G | D | G | G | G | D | G | D | D | D | D | G | G | D | D | D |  |
| 51 | strike him as he goes past (defense) | D | D | D | D | D | D | D | D | D | D | D | D | D | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | D | G | G | G | G | G | G | D | G | G | G | D | G | D | D | D | D | G | G | D | D | D |  |
<!-- /sheet hills -->

</details>

**The river**

![The scores on the field with a river in color: green for more than half of the points, red for less](docs/strategies-river.svg)

<!-- played river -->
20 games of each pair, version 2.55.1
<!-- /played river -->

<details>
<summary>The whole table as text, with those who have not met anybody yet</summary>

<!-- sheet river -->
| # | Strategy | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 | 26 | 27 | 28 | 29 | 30 | 31 | 32 | 33 | 34 | 35 | 36 | 37 | 38 | 39 | 40 | 41 | 42 | 43 | 44 | 45 | 46 | 47 | 48 | 49 | 50 | 51 | Average |
| ---: | --- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | ---: |
| 1 | spoiling attack (defense) | D | D | D | D | D | D | D | D | D | D | D | 10.0 | 10.0 | 10.0 | 10.0 | 10.0 | 10.0 | D | 10.0 | 10.0 | 10.0 | 9.5 | 10.0 | 10.0 | D | 10.0 | 10.0 | 10.0 | 10.0 | 10.0 | 9.5 | 10.0 | 10.0 | 10.0 | 9.5 | 9.0 | 10.0 | 10.0 | D | G | D | D | D | D | D | G | G | D | D | D | D | **9.9** |
| 2 | anchor the line (defense) | D | D | D | D | D | D | D | D | D | D | D | 8.5 | 10.0 | 10.0 | 9.5 | 9.5 | 10.0 | D | 10.0 | 10.0 | 10.0 | 10.0 | 10.0 | 10.0 | D | 10.0 | 10.0 | 10.0 | 10.0 | 10.0 | 10.0 | 10.0 | 9.5 | 10.0 | 10.0 | 10.0 | 10.0 | 10.0 | D | G | D | D | D | D | D | G | G | D | D | D | D | **9.9** |
| 3 | counterstroke (defense) | D | D | D | D | D | D | D | D | D | D | D | 7.0 | 9.5 | 8.0 | 9.0 | 9.0 | 9.5 | D | 9.5 | 8.5 | 7.0 | 9.5 | 9.5 | 9.0 | D | 9.5 | 9.0 | 10.0 | 8.0 | 10.0 | 10.0 | 9.5 | 10.0 | 10.0 | 9.0 | 10.0 | 10.0 | 10.0 | D | G | D | D | D | D | D | G | G | D | D | D | D | **9.2** |
| 4 | feigned retreat (defense) | D | D | D | D | D | D | D | D | D | D | D | 7.0 | 8.5 | 10.0 | 10.0 | 8.0 | 10.0 | D | 9.0 | 10.0 | 6.5 | 10.0 | 9.0 | 8.0 | D | 8.5 | 9.5 | 9.5 | 10.0 | 9.5 | 9.5 | 9.0 | 9.0 | 10.0 | 7.0 | 9.5 | 9.5 | 9.5 | D | G | D | D | D | D | D | G | G | D | D | D | D | **9.0** |
| 5 | strike an army halfway over a river (defense) | D | D | D | D | D | D | D | D | D | D | D | 6.5 | 9.5 | 9.0 | 9.0 | 9.5 | 9.0 | D | 9.5 | 7.5 | 7.5 | 9.0 | 9.0 | 9.0 | D | 9.5 | 9.5 | 9.0 | 8.5 | 10.0 | 9.5 | 10.0 | 8.0 | 10.0 | 8.0 | 10.0 | 10.0 | 9.0 | D | G | D | D | D | D | D | G | G | D | D | D | D | **9.0** |
| 6 | no strategy (defense) | D | D | D | D | D | D | D | D | D | D | D | 7.0 | 10.0 | 7.5 | 9.0 | 10.0 | 9.5 | D | 10.0 | 8.5 | 7.0 | 8.0 | 9.5 | 9.0 | D | 9.5 | 8.5 | 9.5 | 8.0 | 8.5 | 8.5 | 8.5 | 10.0 | 10.0 | 9.0 | 10.0 | 10.0 | 9.0 | D | G | D | D | D | D | D | G | G | D | D | D | D | **9.0** |
| 7 | mobile defense (defense) | D | D | D | D | D | D | D | D | D | D | D | 8.0 | 8.5 | 8.5 | 8.0 | 9.5 | 9.0 | D | 8.5 | 8.0 | 10.0 | 9.5 | 10.0 | 9.5 | D | 6.5 | 10.0 | 10.0 | 10.0 | 7.5 | 8.0 | 9.5 | 10.0 | 10.0 | 8.0 | 5.0 | 8.5 | 10.0 | D | G | D | D | D | D | D | G | G | D | D | D | D | **8.8** |
| 8 | reserve behind the wing (defense) | D | D | D | D | D | D | D | D | D | D | D | 6.5 | 9.5 | 8.5 | 8.0 | 9.5 | 9.0 | D | 8.5 | 8.0 | 7.5 | 10.0 | 9.0 | 7.5 | D | 7.5 | 8.5 | 8.5 | 7.0 | 9.0 | 8.0 | 10.0 | 8.0 | 10.0 | 8.5 | 10.0 | 10.0 | 9.5 | D | G | D | D | D | D | D | G | G | D | D | D | D | **8.6** |
| 9 | refused flank (defense) | D | D | D | D | D | D | D | D | D | D | D | 5.5 | 9.5 | 7.5 | 9.0 | 7.0 | 9.5 | D | 10.0 | 8.0 | 6.0 | 8.0 | 9.0 | 8.0 | D | 8.5 | 8.0 | 9.0 | 7.0 | 8.5 | 9.5 | 8.5 | 9.5 | 10.0 | 9.0 | 10.0 | 10.0 | 8.5 | D | G | D | D | D | D | D | G | G | D | D | D | D | **8.5** |
| 10 | double envelopment (defense) | D | D | D | D | D | D | D | D | D | D | D | 5.5 | 8.5 | 7.5 | 7.5 | 7.5 | 9.5 | D | 9.0 | 7.5 | 7.5 | 9.5 | 7.5 | 7.5 | D | 9.5 | 8.5 | 10.0 | 8.0 | 9.0 | 8.5 | 8.0 | 8.0 | 9.0 | 9.5 | 10.0 | 10.0 | 10.0 | D | G | D | D | D | D | D | G | G | D | D | D | D | **8.5** |
| 11 | let him scatter first (defense) | D | D | D | D | D | D | D | D | D | D | D | 5.0 | 9.5 | 10.0 | 8.0 | 9.5 | 9.0 | D | 10.0 | 9.0 | 7.5 | 9.5 | 7.0 | 7.5 | D | 8.0 | 7.0 | 7.5 | 7.5 | 7.5 | 9.5 | 9.5 | 8.0 | 9.5 | 6.5 | 10.0 | 10.0 | 9.0 | D | G | D | D | D | D | D | G | G | D | D | D | D | **8.4** |
| 12 | oblique order | 0.0 | 1.5 | 3.0 | 3.0 | 3.5 | 3.0 | 2.0 | 3.5 | 4.5 | 4.5 | 5.0 | 0.8 / 9.3 | 3.5 | 3.8 | 5.0 | 4.3 | 7.0 | 8.0 | 3.5 | 5.0 | 5.5 | 6.0 | 6.0 | 6.0 | 8.0 | 8.5 | 6.3 | 7.5 | 8.3 | 7.3 | 7.5 | 6.3 | 7.5 | 7.0 | 8.0 | 8.5 | 5.5 | 9.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | **5.6** |
| 13 | attack in echelon | 0.0 | 0.0 | 0.5 | 1.5 | 0.5 | 0.0 | 1.5 | 0.5 | 0.5 | 1.5 | 0.5 | 6.5 | 3.0 / 7.0 | 6.8 | 7.3 | 5.5 | 5.8 | 8.5 | 5.0 | 6.0 | 6.0 | 6.0 | 5.8 | 7.0 | 7.0 | 6.5 | 7.5 | 9.3 | 9.3 | 9.0 | 8.3 | 6.8 | 9.0 | 8.0 | 6.0 | 7.0 | 7.5 | 9.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | **5.3** |
| 14 | his army first | 0.0 | 0.0 | 2.0 | 0.0 | 1.0 | 2.5 | 1.5 | 1.5 | 2.5 | 2.5 | 0.0 | 6.3 | 3.3 | 0.5 / 9.5 | 9.0 | 5.0 | 4.5 | 5.0 | 4.5 | 5.0 | 5.3 | 4.5 | 8.3 | 9.5 | 8.5 | 5.0 | 5.3 | 6.5 | 8.5 | 9.0 | 9.5 | 6.8 | 10.0 | 6.5 | 7.0 | 6.5 | 8.5 | 8.5 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | **5.3** |
| 15 | beat them one at a time | 0.0 | 0.5 | 1.0 | 0.0 | 1.0 | 1.0 | 2.0 | 2.0 | 1.0 | 2.5 | 2.0 | 5.0 | 2.8 | 1.0 | 0.5 / 9.5 | 5.8 | 5.0 | 5.5 | 6.0 | 5.0 | 5.8 | 4.0 | 6.8 | 6.8 | 7.0 | 5.3 | 6.5 | 8.8 | 9.3 | 9.0 | 10.0 | 5.8 | 9.3 | 6.5 | 8.0 | 9.0 | 8.0 | 10.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | **5.1** |
| 16 | center and one wing | 0.0 | 0.5 | 1.0 | 2.0 | 0.5 | 0.0 | 0.5 | 0.5 | 3.0 | 2.5 | 0.5 | 5.8 | 4.5 | 5.0 | 4.3 | 0.0 / 10.0 | 4.8 | 5.5 | 6.0 | 5.0 | 4.3 | 5.0 | 7.5 | 4.8 | 7.5 | 5.0 | 5.0 | 9.0 | 8.0 | 9.0 | 9.5 | 6.8 | 10.0 | 6.0 | 7.5 | 10.0 | 7.5 | 10.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | **5.1** |
| 17 | answer to an envelopment | 0.0 | 0.0 | 0.5 | 0.0 | 1.0 | 0.5 | 1.0 | 1.0 | 0.5 | 0.5 | 1.0 | 3.0 | 4.3 | 5.5 | 5.0 | 5.3 | 0.0 / 10.0 | 6.0 | 5.5 | 4.5 | 4.5 | 6.0 | 6.0 | 7.3 | 5.0 | 7.0 | 4.0 | 7.3 | 9.0 | 7.0 | 8.0 | 6.3 | 8.0 | 4.0 | 9.5 | 9.0 | 8.0 | 8.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | **4.7** |
| 18 | delay (defense) | D | D | D | D | D | D | D | D | D | D | D | 2.0 | 1.5 | 5.0 | 4.5 | 4.5 | 4.0 | D | 4.5 | 5.5 | 4.5 | 4.5 | 5.0 | 5.5 | D | 5.0 | 4.0 | 3.5 | 5.0 | 4.0 | 4.0 | 5.0 | 5.5 | 7.0 | 6.5 | 2.5 | 7.5 | 5.5 | D | G | D | D | D | D | D | G | G | D | D | D | D | **4.6** |
| 19 | draw the defenders off | 0.0 | 0.0 | 0.5 | 1.0 | 0.5 | 0.0 | 1.5 | 1.5 | 0.0 | 1.0 | 0.0 | 6.5 | 5.0 | 5.5 | 4.0 | 4.0 | 4.5 | 5.5 | 1.8 / 8.3 | 5.0 | 5.3 | 3.5 | 6.3 | 8.0 | 6.5 | 6.0 | 5.3 | 7.3 | 6.3 | 5.8 | 6.3 | 6.8 | 5.5 | 5.5 | 6.5 | 7.5 | 9.5 | 10.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | **4.6** |
| 20 | exploit a success | 0.0 | 0.0 | 1.5 | 0.0 | 2.5 | 1.5 | 2.0 | 2.0 | 2.0 | 2.5 | 1.0 | 5.0 | 4.0 | 5.0 | 5.0 | 5.0 | 5.5 | 4.5 | 5.0 | 0.5 / 9.5 | 5.0 | 6.0 | 4.5 | 5.0 | 8.5 | 5.5 | 3.5 | 5.0 | 5.0 | 5.0 | 5.0 | 4.8 | 5.0 | 6.8 | 9.5 | 6.0 | 9.5 | 5.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | **4.4** |
| 21 | turning movement | 0.0 | 0.0 | 3.0 | 3.5 | 2.5 | 3.0 | 0.0 | 2.5 | 4.0 | 2.5 | 2.5 | 4.5 | 4.0 | 4.8 | 4.3 | 5.8 | 5.5 | 5.5 | 4.8 | 5.0 | 2.0 / 8.0 | 5.3 | 3.3 | 5.8 | 4.5 | 5.0 | 6.3 | 4.8 | 4.8 | 5.3 | 4.8 | 5.8 | 5.0 | 4.5 | 5.5 | 6.0 | 6.0 | 6.5 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | **4.4** |
| 22 | win on the wings | 0.5 | 0.0 | 0.5 | 0.0 | 1.0 | 2.0 | 0.5 | 0.0 | 2.0 | 0.5 | 0.5 | 4.0 | 4.0 | 5.5 | 6.0 | 5.0 | 4.0 | 5.5 | 6.5 | 4.0 | 4.8 | 0.0 / 10.0 | 5.5 | 7.0 | 6.0 | 7.0 | 4.5 | 5.3 | 6.0 | 5.8 | 5.5 | 3.8 | 6.3 | 4.5 | 8.0 | 8.5 | 9.0 | 5.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | **4.3** |
| 23 | assault on fortifications | 0.0 | 0.0 | 0.5 | 1.0 | 1.0 | 0.5 | 0.0 | 1.0 | 1.0 | 2.5 | 3.0 | 4.0 | 4.3 | 1.8 | 3.3 | 2.5 | 4.0 | 5.0 | 3.8 | 5.5 | 6.8 | 4.5 | 5.8 / 4.3 | 6.0 | 7.5 | 5.5 | 5.5 | 5.5 | 6.3 | 6.3 | 6.3 | 7.0 | 6.8 | 6.0 | 4.0 | 6.5 | 6.5 | 9.3 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | **4.2** |
| 24 | reserve strike | 0.0 | 0.0 | 1.0 | 2.0 | 1.0 | 1.0 | 0.5 | 2.5 | 2.0 | 2.5 | 2.5 | 4.0 | 3.0 | 0.5 | 3.3 | 5.3 | 2.8 | 4.5 | 2.0 | 5.0 | 4.3 | 3.0 | 4.0 | 6.3 / 3.8 | 5.5 | 6.0 | 4.5 | 5.3 | 7.5 | 7.0 | 7.0 | 6.0 | 6.5 | 6.3 | 6.5 | 7.0 | 6.0 | 8.3 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | **4.1** |
| 25 | hold the crossings lightly (defense) | D | D | D | D | D | D | D | D | D | D | D | 2.0 | 3.0 | 1.5 | 3.0 | 2.5 | 5.0 | D | 3.5 | 1.5 | 5.5 | 4.0 | 2.5 | 4.5 | D | 3.0 | 8.0 | 2.5 | 4.0 | 4.0 | 5.0 | 4.5 | 6.0 | 7.5 | 3.0 | 1.5 | 8.0 | 6.0 | D | G | D | D | D | D | D | G | G | D | D | D | D | **4.1** |
| 26 | pin and flank | 0.0 | 0.0 | 0.5 | 1.5 | 0.5 | 0.5 | 3.5 | 2.5 | 1.5 | 0.5 | 2.0 | 1.5 | 3.5 | 5.0 | 4.8 | 5.0 | 3.0 | 5.0 | 4.0 | 4.5 | 5.0 | 3.0 | 4.5 | 4.0 | 7.0 | 0.5 / 9.5 | 7.0 | 7.5 | 4.0 | 2.5 | 4.5 | 7.5 | 4.5 | 5.0 | 5.5 | 9.5 | 3.5 | 5.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | **3.9** |
| 27 | hammer and anvil | 0.0 | 0.0 | 1.0 | 0.5 | 0.5 | 1.5 | 0.0 | 1.5 | 2.0 | 1.5 | 3.0 | 3.8 | 2.5 | 4.8 | 3.5 | 5.0 | 6.0 | 6.0 | 4.8 | 6.5 | 3.8 | 5.5 | 4.5 | 5.5 | 2.0 | 3.0 | 1.8 / 8.3 | 4.3 | 5.3 | 4.8 | 5.5 | 5.3 | 3.5 | 8.0 | 3.0 | 4.5 | 6.0 | 7.8 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | **3.8** |
| 28 | go past the strong point | 0.0 | 0.0 | 0.0 | 0.5 | 1.0 | 0.5 | 0.0 | 1.5 | 1.0 | 0.0 | 2.5 | 2.5 | 0.8 | 3.5 | 1.3 | 1.0 | 2.8 | 6.5 | 2.8 | 5.0 | 5.3 | 4.8 | 4.5 | 4.8 | 7.5 | 2.5 | 5.8 | 6.8 / 3.3 | 6.0 | 6.5 | 5.3 | 7.0 | 6.3 | 4.3 | 5.0 | 9.0 | 6.5 | 9.3 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | **3.8** |
| 29 | cavalry takes the guns | 0.0 | 0.0 | 2.0 | 0.0 | 1.5 | 2.0 | 0.0 | 3.0 | 3.0 | 2.0 | 2.5 | 1.8 | 0.8 | 1.5 | 0.8 | 2.0 | 1.0 | 5.0 | 3.8 | 5.0 | 5.3 | 4.0 | 3.8 | 2.5 | 6.0 | 6.0 | 4.8 | 4.0 | 7.5 / 2.5 | 5.0 | 5.5 | 6.5 | 5.5 | 5.3 | 7.0 | 8.0 | 7.5 | 7.3 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | **3.7** |
| 30 | reconnaissance in force | 0.0 | 0.0 | 0.0 | 0.5 | 0.0 | 1.5 | 2.5 | 1.0 | 1.5 | 1.0 | 2.5 | 2.8 | 1.0 | 1.0 | 1.0 | 1.0 | 3.0 | 6.0 | 4.3 | 5.0 | 4.8 | 4.3 | 3.8 | 3.0 | 6.0 | 7.5 | 5.3 | 3.5 | 5.0 | 7.5 / 2.5 | 4.5 | 4.8 | 5.5 | 3.5 | 8.8 | 7.0 | 8.0 | 7.8 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | **3.6** |
| 31 | no strategy | 0.5 | 0.0 | 0.0 | 0.5 | 0.5 | 1.5 | 2.0 | 2.0 | 0.5 | 1.5 | 0.5 | 2.5 | 1.8 | 0.5 | 0.0 | 0.5 | 2.0 | 6.0 | 3.8 | 5.0 | 5.3 | 4.5 | 3.8 | 3.0 | 5.0 | 5.5 | 4.5 | 4.8 | 4.5 | 5.5 | 8.0 / 2.0 | 6.3 | 6.5 | 4.5 | 6.5 | 7.0 | 6.5 | 7.5 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | **3.5** |
| 32 | converging advance | 0.0 | 0.0 | 0.5 | 1.0 | 0.0 | 1.5 | 0.5 | 0.0 | 1.5 | 2.0 | 0.5 | 3.8 | 3.3 | 3.3 | 4.3 | 3.3 | 3.8 | 5.0 | 3.3 | 5.3 | 4.3 | 6.3 | 3.0 | 4.0 | 5.5 | 2.5 | 4.8 | 3.0 | 3.5 | 5.3 | 3.8 | 0.0 / 10.0 | 4.8 | 6.0 | 4.0 | 5.5 | 7.5 | 6.3 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | **3.5** |
| 33 | stop in time | 0.0 | 0.5 | 0.0 | 1.0 | 2.0 | 0.0 | 0.0 | 2.0 | 0.5 | 2.0 | 2.0 | 2.5 | 1.0 | 0.0 | 0.8 | 0.0 | 2.0 | 4.5 | 4.5 | 5.0 | 5.0 | 3.8 | 3.3 | 3.5 | 4.0 | 5.5 | 6.5 | 3.8 | 4.5 | 4.5 | 3.5 | 5.3 | 9.0 / 1.0 | 5.3 | 6.0 | 3.8 | 5.5 | 6.5 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | **3.2** |
| 34 | diversion | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 1.0 | 0.5 | 3.0 | 2.0 | 3.5 | 3.5 | 4.0 | 6.0 | 3.0 | 4.5 | 3.3 | 5.5 | 5.5 | 4.0 | 3.8 | 2.5 | 5.0 | 2.0 | 5.8 | 4.8 | 6.5 | 5.5 | 4.0 | 4.8 | 0.3 / 9.8 | 5.5 | 2.0 | 5.5 | 3.3 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | **3.2** |
| 35 | break through the middle | 0.5 | 0.0 | 1.0 | 3.0 | 2.0 | 1.0 | 2.0 | 1.5 | 1.0 | 0.5 | 3.5 | 2.0 | 4.0 | 3.0 | 2.0 | 2.5 | 0.5 | 3.5 | 3.5 | 0.5 | 4.5 | 2.0 | 6.0 | 3.5 | 7.0 | 4.5 | 7.0 | 5.0 | 3.0 | 1.3 | 3.5 | 6.0 | 4.0 | 4.5 | 1.0 / 9.0 | 5.5 | 1.5 | 3.5 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | **3.2** |
| 36 | force a crossing | 1.0 | 0.0 | 0.0 | 0.5 | 0.0 | 0.0 | 5.0 | 0.0 | 0.0 | 0.0 | 0.0 | 1.5 | 3.0 | 3.5 | 1.0 | 0.0 | 1.0 | 7.5 | 2.5 | 4.0 | 4.0 | 1.5 | 3.5 | 3.0 | 8.5 | 0.5 | 5.5 | 1.0 | 2.0 | 3.0 | 3.0 | 4.5 | 6.3 | 8.0 | 4.5 | 2.3 / 7.8 | 5.5 | 4.5 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | **2.9** |
| 37 | massed battery | 0.0 | 0.0 | 0.0 | 0.5 | 0.0 | 0.0 | 1.5 | 0.0 | 0.0 | 0.0 | 0.0 | 4.5 | 2.5 | 1.5 | 2.0 | 2.5 | 2.0 | 2.5 | 0.5 | 0.5 | 4.0 | 1.0 | 3.5 | 4.0 | 2.0 | 6.5 | 4.0 | 3.5 | 2.5 | 2.0 | 3.5 | 2.5 | 4.5 | 4.5 | 8.5 | 4.5 | 2.8 / 7.3 | 4.0 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | **2.5** |
| 38 | appear behind the enemy | 0.0 | 0.0 | 0.0 | 0.5 | 1.0 | 1.0 | 0.0 | 0.5 | 1.5 | 0.0 | 1.0 | 1.0 | 1.0 | 1.5 | 0.0 | 0.0 | 2.0 | 4.5 | 0.0 | 5.0 | 3.5 | 5.0 | 0.8 | 1.8 | 4.0 | 5.0 | 2.3 | 0.8 | 2.8 | 2.3 | 2.5 | 3.8 | 3.5 | 6.8 | 6.5 | 5.5 | 6.0 | 6.5 / 3.5 | 10.0 | G | G | G | G | G | G | G | G | G | G | G | G | **2.4** |
| 39 | keep out of reach (defense) | D | D | D | D | D | D | D | D | D | D | D | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | D | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | D | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | D | G | D | D | D | D | D | G | G | D | D | D | D | **0.0** |
| 40 | ambush the help | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |  |
| 41 | hold the narrows (defense) | D | D | D | D | D | D | D | D | D | D | D | G | G | G | G | G | G | D | G | G | G | G | G | G | D | G | G | G | G | G | G | G | G | G | G | G | G | G | D | G | D | D | D | D | D | G | G | D | D | D | D |  |
| 42 | hold the walls when he is inside (defense) | D | D | D | D | D | D | D | D | D | D | D | G | G | G | G | G | G | D | G | G | G | G | G | G | D | G | G | G | G | G | G | G | G | G | G | G | G | G | D | G | D | D | D | D | D | G | G | D | D | D | D |  |
| 43 | meet him as he comes out (defense) | D | D | D | D | D | D | D | D | D | D | D | G | G | G | G | G | G | D | G | G | G | G | G | G | D | G | G | G | G | G | G | G | G | G | G | G | G | G | D | G | D | D | D | D | D | G | G | D | D | D | D |  |
| 44 | move to our kind of ground (defense) | D | D | D | D | D | D | D | D | D | D | D | G | G | G | G | G | G | D | G | G | G | G | G | G | D | G | G | G | G | G | G | G | G | G | G | G | G | G | D | G | D | D | D | D | D | G | G | D | D | D | D |  |
| 45 | second wall behind the breach (defense) | D | D | D | D | D | D | D | D | D | D | D | G | G | G | G | G | G | D | G | G | G | G | G | G | D | G | G | G | G | G | G | G | G | G | G | G | G | G | D | G | D | D | D | D | D | G | G | D | D | D | D |  |
| 46 | seize the heights | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |  |
| 47 | send his elephants back at him | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G | G |  |
| 48 | shifts on the wall (defense) | D | D | D | D | D | D | D | D | D | D | D | G | G | G | G | G | G | D | G | G | G | G | G | G | D | G | G | G | G | G | G | G | G | G | G | G | G | G | D | G | D | D | D | D | D | G | G | D | D | D | D |  |
| 49 | strike him as he goes past (defense) | D | D | D | D | D | D | D | D | D | D | D | G | G | G | G | G | G | D | G | G | G | G | G | G | D | G | G | G | G | G | G | G | G | G | G | G | G | G | D | G | D | D | D | D | D | G | G | D | D | D | D |  |
| 50 | strike with the free wing (defense) | D | D | D | D | D | D | D | D | D | D | D | G | G | G | G | G | G | D | G | G | G | G | G | G | D | G | G | G | G | G | G | G | G | G | G | G | G | G | D | G | D | D | D | D | D | G | G | D | D | D | D |  |
| 51 | wait behind the crest (defense) | D | D | D | D | D | D | D | D | D | D | D | G | G | G | G | G | G | D | G | G | G | G | G | G | D | G | G | G | G | G | G | G | G | G | G | G | G | G | D | G | D | D | D | D | D | G | G | D | D | D | D |  |
<!-- /sheet river -->

</details>

**The averages on each field**

<!-- averages -->
| Strategy | Plain, against attacks | Plain, against defenses | Hills, against attacks | Hills, against defenses | River, against attacks | River, against defenses |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| anchor the line (defense) | 9.0 |  | 8.7 |  | 9.9 |  |
| counterstroke (defense) | 9.1 |  | 9.2 |  | 9.2 |  |
| meet him as he comes out (defense) |  |  | 9.1 |  |  |  |
| strike with the free wing (defense) | 9.0 |  | 9.1 |  |  |  |
| strike an army halfway over a river (defense) |  |  |  |  | 9.0 |  |
| no strategy (defense) | 8.5 |  | 8.9 |  | 9.0 |  |
| feigned retreat (defense) | 8.2 |  | 8.9 |  | 9.0 |  |
| reserve behind the wing (defense) | 8.3 |  | 8.6 |  | 8.6 |  |
| spoiling attack (defense) | 7.5 |  | 8.0 |  | 9.9 |  |
| double envelopment (defense) | 8.0 |  | 8.8 |  | 8.5 |  |
| let him scatter first (defense) | 8.0 |  | 8.4 |  | 8.4 |  |
| refused flank (defense) |  |  | 8.0 |  | 8.5 |  |
| mobile defense (defense) | 7.1 |  | 7.8 |  | 8.8 |  |
| wait behind the crest (defense) |  |  | 6.9 |  |  |  |
| hold the crossings lightly (defense) |  |  |  |  | 4.1 |  |
| move to our kind of ground (defense) |  |  | 3.6 |  |  |  |
| delay (defense) | 1.5 |  | 2.1 |  | 4.6 |  |
| keep out of reach (defense) | 0.0 |  | 0.0 |  | 0.0 |  |
| oblique order | 7.9 | 4.3 | 6.0 | 4.9 | 6.4 | 4.3 |
| attack in echelon | 6.7 | 3.5 | 7.1 | 3.6 | 7.1 | 2.3 |
| beat them one at a time | 5.7 | 3.2 | 7.0 | 3.3 | 6.6 | 2.5 |
| center and one wing | 6.5 | 3.1 | 6.1 | 3.5 | 6.7 | 2.4 |
| reconnaissance in force | 7.6 | 3.7 | 6.5 | 3.3 | 4.4 | 2.3 |
| his army first | 5.4 | 2.5 | 6.8 | 3.6 | 6.8 | 2.6 |
| exploit a success | 5.6 | 2.8 | 7.5 | 3.4 | 5.4 | 2.7 |
| reserve strike | 5.9 | 3.8 | 5.8 | 3.6 | 5.0 | 2.5 |
| cavalry takes the guns | 6.5 | 3.5 | 6.0 | 3.1 | 4.4 | 2.6 |
| draw the defenders off | 6.2 | 4.5 | 4.0 | 3.0 | 6.1 | 2.0 |
| turning movement | 5.2 | 3.9 | 4.9 | 3.4 | 5.1 | 3.1 |
| no strategy | 6.3 | 3.6 | 6.0 | 3.0 | 4.3 | 2.2 |
| answer to an envelopment | 5.3 | 2.3 | 6.3 | 2.8 | 6.3 | 1.9 |
| go past the strong point | 4.8 | 3.3 | 6.3 | 3.0 | 4.7 | 2.2 |
| ambush the help |  |  | 5.6 | 2.2 |  |  |
| win on the wings | 3.6 | 3.4 | 5.4 | 3.2 | 5.6 | 2.1 |
| assault on fortifications | 5.9 | 1.9 | 4.7 | 1.4 | 5.3 | 2.4 |
| converging advance | 5.2 | 3.5 | 4.6 | 1.8 | 4.4 | 2.0 |
| stop in time | 5.3 | 2.5 | 4.6 | 1.9 | 3.8 | 2.0 |
| appear behind the enemy | 4.3 | 2.6 | 4.1 | 1.9 | 2.9 | 1.7 |
| hammer and anvil | 3.3 | 2.3 | 2.7 | 1.7 | 4.9 | 2.1 |
| force a crossing |  |  |  |  | 3.2 | 2.3 |
| diversion | 3.1 | 2.4 | 2.6 | 2.1 | 4.3 | 1.2 |
| pin and flank | 2.0 | 2.0 | 1.9 | 2.4 | 4.7 | 2.5 |
| break through the middle | 0.8 | 1.5 | 1.1 | 1.5 | 3.5 | 2.6 |
| massed battery | 0.7 | 1.3 | 1.3 | 1.1 | 3.3 | 1.2 |
<!-- /averages -->

## Tit for tat

This is an old idea in game theory. Around 1980 Robert Axelrod, a political scientist, asked for computer programs that play the prisoner's dilemma, and let every one of them play every other many times over. In each round both sides choose, without knowing the other's choice, whether to cooperate or to betray. The simplest program won: tit for tat, sent in by Anatol Rapoport. It cooperates first, and from then on does whatever the other side did last. He held a second tournament with more than 60 entries, who all knew how the first had ended, and it won again.

- **What is the same here:** everybody plays everybody, each with one strategy, and the average says who does well against the whole field and not only against one enemy.
- **What is different:** tit for tat answers what the other side does. The strategies in this table are fixed for the whole battle. And a battle has one winner, so there is nothing to gain from cooperating.
- **What it warns of:** the best average depends on who else is in the tournament. Later studies found that tit for tat doesn't win under every set of rules and scores, and the same goes for the top of this table.
- **To come:** an entry that answers. It guesses what the enemy is doing ([what he thinks the other side is doing](#what-he-thinks-the-other-side-is-doing)), looks up what beats that in this table, and does it. If it does better than every fixed strategy, the hunches are worth having.

Sources: [a study of whether Axelrod's second tournament can be repeated](https://arxiv.org/abs/2510.15438) and [a study of how much tit for tat owes to the design of the tournament](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0134128). Read so far: the summaries only.

## For part of an army

### Break out

Units that are surrounded all attack the weakest spot of the ring together, while the rest of the army goes on with its own strategy. Waiting is worse: units that are hemmed in surrender. (FM 3-90, C-36 to C-40; Sun Tzu, XI 10)

- **Fits:** at least 3 units that are shut in together and weaker than the enemies around them. Shut in means that every way out ends at an enemy or at ground they can't cross before it is 3 tiles from every enemy.
- **Not** when one of them is within 3 tiles of an objective they defend, or next to one they are about to take. Not in historical mode, not for an army that besieges a city, and not for one that is leaving the map.
- **The weakest spot** is the enemy in the ring with the least strength within 2 tiles of him. They stay on him until he is gone.
- **Ends** as soon as there is a gap. Then they fight on with the others. They don't run through it: the enemy is as fast as they are and hits them from behind, and in tests running cost more units than staying. For the same reason there is no rear guard, which the field manual has.

### Close the gap

When an enemy has just broken into a defender's line, the units on both sides of the gap attack him in the same turn, before he can settle in. The rest of the army goes on with its own strategy. (FM 100-5, 666; FM 3-90, 5-127)

- **Fits:** an enemy stands level with our infantry line or behind it, with infantry units of ours within 3 tiles on both sides of him, and he has no more than 2 units there, counting those next to him. The units that go for him are 1.2 times as strong as those in the gap.
- **Who goes:** the closest free unit on each side, and up to 4 units within 3 tiles altogether. Units in fortifications, on an objective, or with a part in a strategy stay where they are.
- **Not** in a siege or in historical mode, and not while a trap is set: there he is let in on purpose.

## What the books say

The advice a commander here can act on, in short:

- **Know what decides the battle.** Put everything into the one place, or the one unit, that wins it: what the war colleges call the "center of gravity". Here that is the main objective, or the unit an army can't fight on without (`heart`). (Clausewitz, VIII 4)
- **Be strong in one spot, and accept being thin elsewhere.** The attack that only pins the enemy gets few units and a wide front. The main attack gets the best troops, a narrow front, and the reserve behind it. (FM 100-5)
- **A pinning attack makes the rest work.** It keeps the enemy in place and makes him send his reserve to the wrong side. Without it, he turns to face the units going around him. (FM 100-5)
- **Keep a reserve, and commit all of it at once.** Send it where the fight is being won, or to a wing in danger. A few units at a time are wasted. Until it's clear where the main fight is, keep it in the middle. (FM 100-5, Vegetius)
- **An attack runs out of strength.** Losses and distance use it up. After that point it should stop and hold what it has, or the counterattack will do more damage than the attack did. (Clausewitz, VII 4, 5 and 22)
- **Defense is the stronger form of fighting, but it only keeps what you have.** So defend while you are weaker, and attack once you aren't: the "flashing sword of vengeance". (Clausewitz, VI 1 and 5)
- **Everything in war is simple, but the simplest thing is difficult.** So a plan with two parts works more often than one with five. (Clausewitz, I 7)
- **Going around the enemy adds no strength.** It raises both what can be won and what can be lost. (Clausewitz, VI 24)
- **Commit the reserve while the fight is still open.** Once it is lost, fresh troops don't save it. (Clausewitz, IV 7)
- **Choose terrain that suits your troops:** open ground for cavalry; hills, woods and marsh for infantry. A weak army should put a river, a hill or a town at one end of its line, and all its cavalry at the other. (Vegetius)
- **Only fight when you have the advantage in most things:** numbers, troop types, morale, terrain. Otherwise avoid a pitched battle, unless you are forced into one or a chance comes up. (Vegetius)
- **Bring all arms to the decisive point together:** artillery, infantry and cavalry at the same spot in the same turn, as Jomini wants it for an attack (XXXI). The computer moves its units one by one, but the artillery does go first.
- **The army in the middle can reach either side sooner** than the enemy can go around it. (Alfred Mahan, *Naval Strategy*) Our defenders use this when they send help to an objective. An attacker can use it to beat one half of a divided enemy, then the other.
- **Holding the middle is a help, not the main thing.** It is of little use if the enemy on both sides is stronger. (Alfred Mahan, the same)
- **An army ties the enemy down just by surviving.** The weaker side avoids the decisive fight, but stays close enough that the enemy can't ignore it: a "fleet in being". It has to stay active, and to have somewhere safe to fall back to. (Corbett, part III, chapter III) This suits a side that wins when time runs out.
- **Leave a beaten enemy a way out,** and don't chase him with scattered units. Trapped men fight to the death. (Vegetius; Sun Tzu, VII 36) Not true in this game: a unit with nowhere to go surrenders and never fights harder, so shutting an enemy in only gains prisoners.
- **Pin him with the force he expects, and win with the one he doesn't.** (Sun Tzu, V 5) That is pin and flank.
- **Attack where he is weak, and avoid where he is strong.** (Sun Tzu, VI 30)
- **Make him come to you.** Threaten something he has to rush to defend, and he leaves his good position. (Sun Tzu, VI 5 and 11)
- **First make sure you can't lose, then wait for his mistake.** (Sun Tzu, IV 1) That is the counterstroke. So is fighting an army after its first enthusiasm has worn off (VII 29).
- **Don't attack uphill, and don't chase an enemy who is only pretending to flee.** (Sun Tzu, VII 33 and 34)
- **Attack an army when half of it is across the river.** (Sun Tzu, IX 4) That is a strategy here, for a defender behind a river.
- **With twice his numbers, split him. With equal numbers, fight. With fewer, stay away.** (Sun Tzu, III 8 and 9)
- **A formation for each situation,** from Japan's Warring States period: the arrowhead breaks through, and the fish scales let a smaller army attack one narrow spot. The crane's wing, as far as we know, opens wide and closes around an enemy who comes in; the source below only names it. Much of this was only put into rules in the peace that followed, and in real battles formations often fell apart.
- **Holding still loses in the end.** A defender in a good position should wait there, then attack at the right moment. (Jomini, XXX) He also warns against bending back the end of a line: a strong reserve behind that end is often better, so think twice about the refused flank.
- **Attack a long thin line in the middle and a short thick one at the end,** and attack both ends only when much stronger. (Jomini, XXXI)
- **A flanking force mustn't leave the rest of the army to be beaten alone.** (Jomini, XXXII)
- **Wear him down first, then send in fresh troops.** (Frontinus, II 1, 4, 5 and 7 to 9) That is the reserve strike.
- **Timing decides:** know when to attack and when not to. (Musashi, the Ground book) Once he starts to collapse, go after him, or he may recover. (The Fire book)
- **Never try the same thing a third time.** If an attack has failed twice, do something else. (Musashi, the Fire book)
- **Strike at the corners.** What is strong is hard to push straight on; when a corner falls, the rest wavers. (Musashi, the same)
- **If you can't tell what he is up to, act as if you were about to attack,** and he shows you. (Musashi, the same) That is reconnaissance in force.
- **Pin with as little as possible, and go around with the most.** (FM 3-90, 2-62)
- **Counterattack when he is most vulnerable,** often while he is still trying to get into the position. (FM 3-90, 5-126)

And from game developers:

- **Look at the map first, then decide:** measure the strength in each part of it, and choose for each whether to attack or to defend. (Strategic Command) A map of who is stronger on which tile shows the front line and its weak spots (an "influence map"). So far ours only measures around objectives.
- **One set of strategies, and generals who differ by numbers** (how bold, how patient), not by code of their own. That is `Manner`.
- **The player has to be able to see it coming and respond.** A plan that takes a turn or two to unfold, and is named in the commander's orders, is more fun than one that is just strong.

## Not in the game yet

The original list is all in the game, and so is what could be built of the second one. These are left, and each says what it waits for:

- **Raid:** light cavalry goes around for the camp, the wagons or the artillery, to make the enemy send units back. It isn't meant to stay. Not worth a strategy of its own so far: in nearly every battle, what stands unguarded is a battery, and cavalry takes the guns goes for that. It would need a camp or wagons that matter.
- **Covering a retreat:** a beaten army goes back to its map edge or its camp while a few good units hold a narrow spot behind it. Delay is for an army that still hopes to win; this one saves what is left. Built and taken out again, for an army that is leaving the map: without Zones of control nobody has to stop for the units that stay behind, so they hold nobody up and are only lost. With 3 of them fewer got away in three of four battles, and with 1 it was no better than without.
- **Ambush and night attack:** both need rules for hidden units, so they wait until there are some.

For armies that meet with no objective to take:

- **Pursuit:** against an army that is getting away. Some units press it from behind, while the cavalry rides past it to cut off its way out. (FM 100-5, 582 and 583; FM 3-90, 7-13) Vegetius, Frontinus (II 6) and Sun Tzu warn against this: a fully surrounded army fights to the death, so leave it a way out and strike it as it runs. Built and taken out again: unless Zones of control is on (an optional rule, off by default), nobody has to stop for a unit in front of him, so whoever is getting away walks around the cavalry, and just as many escape. In front of an enemy who isn't beaten, as at the Trebia, the cavalry is destroyed. It needs a way to stop somebody first.

For sieges, where only the garrison has strategies so far:

- **Several places at once:** the siege engines work on one stretch of wall while other units attack a gate or breach far from it, so the defenders have to split up. (Onasander, XLII 3 to 6)
- **Sally:** the garrison comes out in force for a turn or two, attacks the siege engines, and gets back behind the wall before it is cut off. The best time is when the besiegers are eating, asleep or scattered. (Vegetius, IV 18 and 28; Onasander, XL 3)
- **Cut off a sally:** the besieger falls back in front of it, then gets between it and the gate. Example: Hannibal at Saguntum. (Frontinus, III 10, 4)

In the game already, without a strategy of its own:

- **Cross the fire in one rush:** every attacker waits out of the enemy's reach until most of the army has come up, and then goes in together. Example: Ventidius against the Parthians. (Frontinus, II 2, 5)
- **Relays:** a worn unit in the front line changes places with a fresher one behind it, in every attack and so in a siege too. The defenders do the same with shifts on the wall. (Onasander, XLII 7 to 13)

### Found in the second reading

Ideas from the parts of the books that hadn't been read before. Most of them are strategies above by now. These need a city with a gate, or an army that comes to its relief, and no map has either.

For sieges:

- **Trap inside the gate:** a few defenders go out, skirmish and run back in, and the enemies who follow are caught inside. (Aeneas Tacticus, XXXIX)
- **Leave the siege, beat the relief:** when help comes to a besieged town, every unit that can be spared joins the covering force and attacks it, then goes back. (Jomini, XXVI)

To add to strategies we have or plan:

- **Turn on the pursuers,** for delay and covering a retreat: stop and hit those who have run ahead of the rest. (Jomini, XXXVIII)
- **Which end of his line to attack:** the one nearest his way out, or from which he is pushed against water. (Jomini, XIX and the note on the coup d'oeil)

## Where this comes from

Each entry says what was read. Whatever isn't marked otherwise was read in the text itself. "Gone through" means that every line was read once in search of ideas, and that only the passages used here were read a second time and checked.

- Vegetius, [De re militari, Book III](https://facultystaff.richmond.edu/~wstevens/history331texts/Vegetius.html): the whole book, in an old translation. [Book IV](https://www.thelatinlibrary.com/vegetius4.html), on sieges: chapters 1 to 30, in Latin.
- Sun Tzu, [The Art of War](https://www.gutenberg.org/files/132/132-h/132-h.htm), translated by Lionel Giles, 1910: chapters III to IX. Chapters I, II and X to XIII gone through. (The numbers above are chapter and verse.)
- Frontinus, Stratagems, [Book II](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Frontinus/Strategemata/2*.html): all of it gone through. [Book III](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Frontinus/Strategemata/3*.html): chapters 1 to 9, 10 in part, and 17.
- Onasander, [The General](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Onasander/home.html): chapters 15 to 22 and 39 to 42, and the rest gone through.
- Aeneas Tacticus, [Siege Defense](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Aeneas_Tacticus/home.html): all of it gone through. It has shifts for the defenders, ways to burn engines from the wall, and sallies against the besiegers' camp, but none against the engines.
- Miyamoto Musashi, The Book of Five Rings, in the English translation that Feedbooks publishes: the Fire book, and the Ground book on timing. It is about the duel first, and says that the same holds for ten thousand a side.
- [Samurai battle formations](https://samuraihistoryculture.substack.com/p/samurai-battle-formations): the whole page.
- Jomini, [The Art of War](https://www.gutenberg.org/files/13549/13549-h/13549-h.htm), translated by Mendell and Craighill: articles XXX to XXXIII. The rest of the book gone through; its drawings are missing from this copy.
- Clausewitz, [On War](https://www.gutenberg.org/ebooks/1946), translated by Graham: the chapters named above, and most of Books VI (1 to 10), VII (4 to 14) and VIII (1 to 5). Chapters 11 to 30 of Book VI gone through. Not the whole work.
- Alfred Thayer Mahan, [Naval Strategy](https://www.marines.mil/Portals/1/Publications/FMFRP%2012-32%20%20Naval%20Strategy.pdf), his lectures at the Naval War College: only the passages on the central position and interior lines. Also the first chapter of [The Influence of Sea Power upon History](https://www.gutenberg.org/files/13529/13529-h/13529-h.htm), and part of the selections in [Mahan on Naval Warfare](https://www.gutenberg.org/ebooks/72412).
- Julian Corbett, [Some Principles of Maritime Strategy](https://www.gutenberg.org/files/15076/15076-h/15076-h.htm): the section on the fleet in being.
- US Army, FM 100-5, Operations, 1941, [chapter 9](https://ibiblio.org/hyperwar/USA/ref/FM/FM100-5/FM-100-5-9.html) on the offensive and [chapter 10](https://ibiblio.org/hyperwar/USA/ref/FM/FM100-5/FM-100-5-10.html) on the defensive: most of both.
- US Army, [FM 3-90, Tactics](https://irp.fas.org/doddir/army/fm3-90.pdf), May 2023: most of chapter 10 on the mobile defense, and the parts on penetration, envelopment, turning movement, counterattack, spoiling attack, pursuit, defense in depth, reverse slope and delay. Movement to contact, ambush, exploitation and encirclement gone through, mostly to the end of each. Not the whole manual.
- US Army School of Advanced Military Studies, [Developing a Theory for Dynamic Campaign Planning](https://apps.dtic.mil/sti/html/tr/ADA194882/index.html): only the start of the part on the culminating point.
- Terrence Salada and John Wedo, [The En Échelon Attack in Historical Perspective](https://test.generalmeadesociety.org/wp-content/uploads/2017/01/Echelon-Attack-7-to-Society.pdf): the parts on Lee's choice, and the results of the battles.
- US National Park Service, [Teaching Military Strategy at West Point Before the Civil War](https://www.nps.gov/articles/000/teaching-military-strategy-at-west-point-before-the-civil-war.htm), and [Dennis Hart Mahan](https://www.nps.gov/people/dennis-mahan.htm): both pages. Jomini was taught there, though many cadets took little of him in.
- Attack on works: [Upton's attack at Spotsylvania](https://www.battlefields.org/learn/maps/spotsylvania-court-house-uptons-assault-may-10-1864) (American Battlefield Trust), and the US Army on breaching, [suppress, obscure, secure, reduce, assault](https://www.army.mil/article/286857): both pages. [Vauban](https://en.wikipedia.org/wiki/Vauban) on sieges: the first half of the page.
- University of Michigan, [lecture on strategy in games](https://web.eecs.umich.edu/~sugih/courses/eecs494/fall06/lectures/lecture19-strategy.pdf): the slides on influence maps. Game Developer, [Atriox's commander AI in Halo Wars 2](https://gamedeveloper.com/design/atriox-s-commander-ai-in-halo-wars-2), on traits in tables: the whole article. [Strategic Command](https://en.wikipedia.org/wiki/Strategic_Command_(video_game_series)): the whole page.
- The battles named as examples without a source, how the crane's wing works, and the point about what is fun, are from general knowledge, not from these.
