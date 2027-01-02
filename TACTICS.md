# Tactics

How the computer decides what a unit does: where it goes, whom it attacks, and what it is willing to lose for it. Read this before changing
`src/engine/ai.ts` or `src/engine/targets.ts`, and keep it current.

## What it is for

- It should be fun to play against. It is meant to stop doing foolish things, not to punish every mistake ("we're not trying to build
  stockfish here that will crush any human").
- How hard it is belongs in [LEVELS.md](LEVELS.md): don't make the computer worse here to make a battle easier.
- What the computer wants belongs to its commander (`src/engine/commander.ts`, `strategies.ts`, `belief.ts`): one rule for every kind of unit, every map and every campaign. That goes for what is there to balance a battle too. No switch on one battle, and no special case in what a unit does by itself.
- While it thinks about a move it looks at copies of the units that nobody changes (`src/engine/uniform.ts`). They are much faster to copy and to read, and what was worked out about them once, such as where each can go, still holds. So nothing in there may change a unit.

## Strategy

- **The objective comes first.** What wins the battle counts for more than a good trade.
- **Checkmate** (`decides`): when a place has been taken, or one more turn could take it, and that would win the battle, nothing costs too much to
  take it or to save it: "objective maps are like chess, if you can mate the king it doesn't matter what it costs you".
  The same goes for a unit whose loss loses the battle, a general or a flagship (`isVital` in `src/engine/rules.ts`): an attack that might destroy it is worth as much as one on whoever stands on such a place (`mates`).
- **Nobody waits while the enemy gets away** (`chasing`): the side that has to stop him goes after him, whatever could be done to it next turn.
- **The plan of the battle**, who attacks, who holds and where, comes from the orders written into each battle (`order` on its units). An order can last until a turn and then give way to another (`untilTurn`, `then`): General Pickett's attack on the first day at Five Forks, and the lines at Williamsport that are held until it is a unit's turn to cross.
- **Whoever stands on the place** (`holderAt` in `src/engine/commander.ts`): the commander gives 8 points more for hitting the unit that stands on a place his side is still to take, for every kind of unit that attacks, in every battle. Without it the computer fights everyone but him, because he is in the best cover on the map, and comes to him last or never. At Cannae, Romans beside him hit him in 75 of 80 attacks with it, and in 43 of 62 without.

## The commander

`src/engine/commander.ts`. At the start of its turn, before any unit moves, the computer looks at the whole battle and settles a design, which it keeps until its next turn (`designs` on the battle, saved with it):

1. **What to keep.** For each place of its own, it counts the enemies who could reach it before most of its free units could be back there from where they stand now (at least 2 turns, at most 5), and gives the nearest units, riders last, the task to keep it, until they are strong enough against those enemies: 0.8 times as strong (`GUARD`), whoever the general is, since they stand there and the enemy has to attack them. Nobody goes back for an enemy who would be there less than 1 turn before half of his own army is at the nearest place it wants (`INITIATIVE`): that enemy has to turn around himself, or loses his own place first. How early it sees them, how many it brings back at the most, and when they turn back goes by the general's Judgment (`WARY` and `reckons` in `src/engine/hunch.ts`; [TRAITS.md](TRAITS.md)).
2. **Which place to take.** None, once the side holds all it needs: it has won if the enemy does not win one back in his next turn, so everybody in the attack holds those (`hasWon`). Otherwise: Each is rated by how many turns' march away it is for enough men, who holds it and who could be back there before it is captured (half of their strength), how many turns it takes to capture with the men he can bring (its capture points, less what has been taken, by their average health and 2 friends beside), and whether there is time. March and capture are both counted in turns, one like the other. `worth` on an objective, in turns of marching, says that the army came for this one: Henry House Hill at First Bull Run. An objective that is a unit (`unit`: Darius, Porus) is rated where he stands now, and instead of a capture it takes his health at 50 a turn. The one chosen last turn counts for more, above all once the army has gone in.
3. **Who goes.** The nearest, until they have the odds the general wants, usually 1.5 times those who hold the place. The rest take a second place if they are enough for it, or else join the main attack. A side that has to have all its places (`needsAll`) goes for them at the same time, every unit for the one nearest to it.
4. **Now or later.** The army goes in when enough of it is together, one turn's march apart at most; when it has waited as long as the general has patience (0 to 4 turns, usually 2, and never more than a sixth of the turns left); when time is short; or at once, while a quarter of the enemy's line or more is not ready for an attack (`offGuard`), or while an enemy who has a place to capture can already hit three quarters of the attackers where they stand (`caught`): whoever waits there only gives him the first blow. Until then its units stay off tiles that the enemy could hit.
   - **Men still to come** count as well (`comingFor`), as far as the arrows at the edge of the map tell a player of that side: up to 5 turns ahead, and never those of the enemy that a battle keeps secret. An army too weak for the place waits up to 3 turns longer for men of its own who arrive within 3 turns, could be there soon after the others, and make it strong enough. If the enemy's could be there first, it goes in at once while it is at least as strong as he is, and those who would beat it to the place count by half among those who hold it.

5. **With which strategy** ([STRATEGIES.md](STRATEGIES.md)): the one of a shared list that fits the ground, his army and the enemy best, or none.

**Nobody is without orders** (`everyone`). Whoever has no part of its own in the design is told to go along with the attack (`support`), to keep to what the battle has written for it (`post`), or to make for the way out (`leave`), and so is whoever comes up later. There is no way to switch the commander off, and a test goes through every battle to see that no unit is left out. He steps aside only while a giant crab is about, and in the tutorial.

**What he decides for the whole army at once** (`src/engine/posts.ts`), anew before every move: who leaves his post to save a place, which rider gets down to take one, which worn unit is relieved and by whom, and when a breach is wide enough. A unit only asks there what has been decided for it.

**Every tile and every target** (`giveOut` in `src/engine/army.ts`, `ordersFor` in `ai.ts`). Before every move he looks at all that each of his units still to act could do: the best on each tile it can reach, for each enemy it can attack from there, in points (below), with its task in mind. Then he gives out the tiles so that the sum for the whole army is the highest there is (the Hungarian method, which is exact). Two never get the same tile. Where more go for an enemy than it takes, counting 85% of their average damage, those who do the least are given something else. Only the next to move is told his part, and after that he works it all out again, since nobody knows how an attack ends. Those who do not fight, such as ambulances and wagons, go last and each for itself.

- **Nobody stands about** (`findWork`). A unit that is free to attack, is given nothing better than to stay where it is, has no enemy within 2 tiles, no objective under it and nothing to wait for, is sent for the nearest enemy, and all is given out again. Not one at 50 health or less that has gone as far as it should, nor a commander who fights in person, a ship, an engineer or a signalman.
- **Units do as they are told** (`doesAsTold`). Should some of them ever do something else, by who leads them, that is the one place for it.
- **Measured** against the commander before it, the computer on both sides, with equal armies on open ground and 48 games of each: the new one won 32 attacking, where the old one won 29, and 17 defending, where the old one won 19. With both attacking, the side that has him won 22, and 28 before. So he is about as strong, not stronger: what he gains is that the whole army follows one plan. A turn takes about as long as it did before (First Bull Run 0.2 s, Austerlitz, the slowest measured, 1.3 s): what he asks again and again about a unit, such as who leads it, is looked up once for every move (`whileThinking` in `src/engine/bonus.ts`).

What each unit could do is scored tile by tile, below, with its task in mind: it makes for the place it was given, waits if the army does, and an attack on somebody who is farther from that place than itself, and more than 2 tiles away, is worth 3 points less. Guns, engineers and whoever has no task go along with the main attack. A unit that waits and that the enemy can get at already may attack from where it is, but goes no deeper among them.

- **The orders written into a battle come first.** Units with an `attack` order go for the places to take. Those with a post keep to it, unless the commander calls them away for help, a strike or a strategy (below). An `attack` order is also the order of a unit that has none written down.
- **It is nobody on the map.** A general's own unit is on the map in some battles. Most strategies leave it out of a picked group, and his courage and tenacity count only while he is there ([TRAITS.md](TRAITS.md)). His fall ends those two and changes nothing else here.
- **Riders who can get down count as men who can take a place** (`getsDown` in `src/engine/works.ts`), in every era. One unit gets down on a place that nobody stands on and that no infantry can reach this turn: of all who could, the one who risks the least (`getsDownOn` in `src/engine/posts.ts`), if the danger there is no more than 3 points for each 100 health, or 5 for riders who go around the enemy together. A side that has a place to keep puts a unit on it when such riders could be there in one ride. With an enemy on a place to take, the plan of attack (`src/engine/attacks.ts`) picks those riders last to attack him, so that one of them is free to get down there once he is gone.
- **Riders who shoot and ride back** (`ridesBack` in `src/engine/rules.ts`): `bestAction` counts the danger of the tile they come back to, not of the one they shoot from, so they pick targets they can reach with half their move.
- **Riders who shoot farther on foot than from the saddle get down to hold a place** that they stand on and their side keeps, while the nearest enemy is 3 to 6 tiles away: Buford at Gettysburg. The Civil War's cavalry and Napoleon's do, ancient light cavalry with its javelins, and mounted bowmen in the Crusades. Heavy cavalry with lances has no reason to.
- **A general's way of fighting** is nine traits from 1 to 5, in `scenario/manners.ts` of each war, and a battle names who leads in `chief`. [TRAITS.md](TRAITS.md) says what each does. 74 commanders have them, and nearly every battle names one for at least one side. A side without one plays the usual way.
- **Every side has one** (`planOf`). Four more kinds of plan than taking a place:
  - **keep:** nothing to take, or a city with a wall. The posts of the battle are the plan, and `answer`, below, is what he adds.
  - **fight:** no place to take or to keep, a chase, or a fight to the end. Everyone goes for the nearest enemy (`meet`). Those who are ahead wait for the rest for as long as the general has patience, unless the enemy is upon them or getting away.
  - **siege:** what batters a wall and what lands troops goes by `planSiege`.
  - **leave:** an army that is getting away goes by the battle's orders alone.
- Only a crab is met without one.

**When the enemy does not do what he did in history** (`answer`). For every side but one that is getting away, each turn anew:

1. Each enemy is taken to be on his way to the place or the post he is nearest to, if he could be there in 3 turns. A post that nobody is on his way to, and nobody is within a turn of (2 for a unit in works), is free to leave.
2. Where those who are on their way are stronger than those who are there, the nearest free units are called, from no more than 3 turns off: first to the places the army has to keep, and to the unit that the battle is lost with, which is guarded like a place; then to its other posts. That unit itself is never sent to help. For that turn their order is to defend that spot, 2 tiles around it. Whoever was called to a place and has nothing else to do stays with it while there are enemies within 2.5 turns of it, even if somebody comes for the post he left: he would only be called again next turn, and ride to and fro.
3. A place to keep that is still weaker than the enemies within 2.5 turns of it also calls those who are not free: from 3 turns off at most, with no enemy beside them, a reserve that waits for a turn too. A place is worth more than a post. Whoever has one of those very enemies within a turn of it stays, and counts as a defender of the place.
4. A unit that could be on a place in one turn is spared only if the others who could are as strong as the enemies who threaten it. Each enemy threatens one place only, the one he could be at first. When he counted for both, Jackson and Bee stood on Henry House Hill at First Bull Run while the whole Union army took Manassas Junction.
5. Men still to come count too, where he may know of them: the enemy's as a threat to the place they could be at within 2.5 turns, and his own as defenders if they come next turn and could then be there within one more.
6. An enemy with no other within 2 tiles of him, on ground with 1 star of cover at most, is struck by up to 3 units, at least 2, that can reach him, are not in works, leave no post in danger, and have the odds the general wants.

A unit whose order to wait has run out, because its turn has come (`untilTurn`) or those it waited for are gone (`untilGone`), is the commander's like any other (`toldToGo`), in every army and every era.

A commander who attacks may also cut a wait short (`attackers` and `withAll` in `src/engine/commander.ts`):

- Once at least one of his units attacks, he looks for a strategy with everybody whose turn comes within 2 turns (`CALL_IN.early`) as well. If he finds one, they are all in the attack from then on, whatever becomes of the strategy (`joined` in the design). If not, they go on waiting, and he looks again with the others alone.
- A unit that waits for its turn and has an enemy beside it (`CALL_IN.upon`) is in the attack at once.
- Not if the order says `fixed`: that wait is history itself, such as Soult's men in the mist at Austerlitz, Tyler's division at the Stone Bridge at First Bull Run, Longstreet at Second Bull Run or the crusaders' march to Arsuf. Nor if the unit is in works, or has a second order to go to (`then`). A unit that waits like that does not go to help another post either, only a place that is in danger.

A side that needs every place (`needsAll`) sends each unit to the nearest one, but picks its strategy with all of them, not only with those who go for the main one.

Left alone are orders that say more than where to stand (to chase somebody, a second order for later, an attacker's turn to go), whoever stands on a place to keep, and, but for the danger to a place, whoever is still on the way to a post.

`setAnswers(false)` turns this part off, for measuring. The computer against itself, with it and without: at First Bull Run the Confederates won 27 and 15 of 60, and Manassas Junction fell in 26 and 28; at Seven Pines the Confederates, who attack there, won 13 and 15 of 20.
- He does not look ahead at what the enemy will do next turn. Attacking a second place to split the enemy is the turning movement ([STRATEGIES.md](STRATEGIES.md)).

Measured when he could still be switched off, the computer against itself: at First Bull Run the Union wins 84 of 120 games with it and 29 of 60 without, mostly by taking Manassas Junction; at Seven Pines the Confederates win 23 of 60 with it and 13 of 30 without.

## How it chooses

One unit acts at a time, and everything is worked out again after each. Guns go first, then those on foot, the nearest to the enemy first, then cavalry, and ambulances last.
Every tile the unit can reach, and every attack from there, gets points, and the best is done. This is known as utility scoring. The points are
in strength: a full unit is worth its `value` in `UNIT_STATS`.

**Where to stand:** cover, the way to the objective or the post, taking an objective, keeping guns away from infantry (much less so for guns the commander has given a target, as in a [massed battery](STRATEGIES.md#massed-battery)), and staying out of fires.

**Whom to attack** (`attackWorth`), what is gained less what is lost:

- the damage, and the chance to destroy the target;
- the danger that the target is to our units, more for guns, which hurt without being hurt back;
- the chance to stun it, when others can then attack it for nothing;
- three times as much for the unit the enemy cannot fight on without (`heart` or `flagship` on a battle, `HEART` in `src/engine/targets.ts`), and three times the return fire when the attacker is our own; that unit also keeps away from where it could be hit next turn, as those who cannot fight do, and leaves its post to be safer, or to attack only as far as its commander's Overconfidence takes it and where hardly anybody could hit it (`preciousWay`);
- the forecast it reckons with has the charge of cavalry that has ridden 3 tiles ([facing](RULES.md#facing)), and that fire from a distance no longer turns its target. So that the charge finds a side or a back, cavalry on horseback acts after the guns and after the others who fight (`rank` in `chooseAction`); it does not yet plan who turns a target for whom;
- nothing for a routed unit's danger, as it cannot fight, and all of what is left of it, as any attack destroys it;
- for one that is hemmed in, the chance that its nerve fails counts as the chance to destroy it, as it would surrender;
- where the attack comes from ([facing](RULES.md#facing)): at the side or from behind it does more damage and nothing is fired back, and the target's nerve fails sooner, all of which the forecast it reckons with already has. A target turns to face the first attack on it in a turn, so only the attacks after the first get any of that; the computer does not yet choose which of its units strikes first for the sake of it. **A place it has to keep** (`postAUnit`, `sendToward`, `threatened` in `src/engine/ai.ts`). A place is in danger when an enemy that can capture is within its own move and 2 tiles more of it. Then, before anything else in its turn:

- if nobody stands on the place, the nearest unit that can get there this turn and has half its strength goes onto it, and does from there what it can (it still attacks what is beside it). Guns, ships, engineers and signalmen hold nothing, and a unit standing on another such place stays where it is;
- if nobody can get there this turn, the one unit nearest by the way it would walk, and no more than 3 turns off, goes toward it. Only a unit that is free to: one with no post of its own in the battle's orders, or whose post is that place. One is sent, not a stream of them;
- a unit that stands on the place does not leave it while the danger lasts;
- while an enemy stands on the place, the unit nearest to it that could hold it acts after the others, so that it is still free to step on when they have driven him off.

**The army comes to help** (`placeToHelp` in `src/engine/posts.ts`). The commander sends the nearest, until they and those who are there are twice as strong as the enemies within 3 tiles of the place, and at least 2; the others keep their posts. While an enemy that can capture stands on such a place or within 2 tiles of it, those units with a hold or defend order, no more than 6 tiles from the place, leave their posts and fight for it: for as long as that lasts their order is to defend the place, 2 tiles around it. They go back to their own order when no such enemy is left there. These stay where they are:

- a unit with an enemy of its own to mind: one within 2 tiles of it, or near its post (as near as would make it strike from there), that is more than 3 tiles from the place;
- a unit in a fort, earthworks or a sunken road, which leaves them only for an enemy at the foot of the place, as before;
- guns, ships, engineers and signalmen, and a unit standing on another place its side has to keep.

Units with an attack order are not called back. This is what an army on the inside of a curve has over one on the outside: at Gettysburg the Union's wings are a few tiles from Cemetery Hill, and the Confederates' are a march apart.

Measured with the computer against itself, 144 games of each battle with this and 144 without (`setHelpReach(-1)` turns it off): at First Bull Run the Union took Henry House Hill in 52 games before and 26 after, and the Confederates won 40 before and 61 after. At Gettysburg the Confederates took Cemetery Hill in 38 before and 26 after, and the Union won 6 before and 10 after: the army comes to the hill now, and mostly breaks in the fight for it. At Spotsylvania nothing moved (the Court House fell in 41 and 41), and at Petersburg, Five Forks and the Crater not one game of 48 changed, since nearly everyone there with a post is in works. No battle ended sooner on average.

While no such enemy is near, none of this happens: a place that history left empty until the enemy came (Blandford Church) is empty until then. Measured at First Bull Run, the Crater, Gettysburg, Cold Harbor and Spotsylvania, 6 games each of the computer against itself: at the Crater the church stood empty at 17 of the 21 turn ends in danger before, and at 7 of 33 after, each time with a unit 1 to 3 tiles off and on its way. At the other four it changed little: there the place was empty mostly because an enemy stood on it, or because the last unit to act had driven him off.

The computer looks after its own sides and rear by the way it faces: when it has moved or waited, it faces the way that leaves the fewest enemies within 3 tiles at its side and behind it, one beside it counting three times one farther off (`safestFacing` in `src/engine/facing.ts`). It does not yet choose where to stand by that;
- the chance that its nerve fails ([morale](RULES.md#morale)): a unit that would rout counts as a part of what is left of it (it gets away in that turn from all but cavalry, and most such units rally), and the computer does not count on others finishing it that turn, one that is pinned or driven back as a part of the danger it is, and one driven off a place that its side has to hold as much more;
- less the return fire, by how likely it is: the first to attack a unit in a turn takes its fire for sure, and those after it only if its nerve holds ([firing back](RULES.md#firing-back)). So of those who would attack the same unit, the one who loses least by it goes first (`opener` in `src/engine/ai.ts`), behind works too.

Where it stands, rifle pits and walls count as a star of cover more, for the Nerve they give (`steadies` in `src/engine/morale.ts`). It does not yet reckon that a place whose holder it has just driven off cannot be taken until its next turn: it walks onto it all the same, which is what it would do then anyway.

**The armies' breaking points** (`strain`): the nearer our army is to breaking, the more our losses count, and the nearer the enemy's is, the
more his do. A side that wins when time runs out minds its losses more from the start, as it need not fight. An army that cannot break,
because every objective it has to keep is at 200/200, is not near breaking however few men it has (`shielded`): to break it, an objective
has to be begun first.

**Sieges** (`planSiege`): in a battle with a city wall, a unit that batters does that before anything else. It attacks the weakest wall it can reach this turn, of two as weak as each other the one with somebody on it, and otherwise goes toward the weakest it can get to. What throws stones stays where it is and throws at the weakest wall in range, the nearest of several; it moves only when it has none in range. Once there is a breach in its range (a tile more counts) that is wide enough, it throws at the units behind it instead, if one is worth a stone: wide enough is a tile for every 3 of its side's foot and troop ships close by and still outside, and never more than 3 tiles (`breachWide`). An attack that may stray is worth its chance to hit, plus what the tiles around the target are worth: the enemies on them, less its own side's men. A ship with troops aboard never attacks: it lands them where they can walk to their objective by the shortest way, and until there is such a place it waits two tiles behind the battering ships. Other ships go for the enemy's ships first.

**Relieving whoever holds an objective** (`relieveTheHolder`): a unit at 40 health or less on a place its side has to keep, with an enemy near who could take it, moves off if another that can capture, has at least 30 more health and has not acted yet can get there this turn. That one goes there next (`postAUnit`), so the place is not empty in the enemy's turn. With nobody to take over, it stays.

**Lines that change places** (`relieveTheWorn`): once a unit that fights in lines has done what it could this turn, stands beside an enemy and is at 60 health or less, the freshest unit of such a kind that can get next to it, has at least 25 more health and has no enemy beside it takes its place. The worst hurt are relieved first.

**Giving ground** (`giveWay`): the computer does it in the middle of a double envelopment ([STRATEGIES.md](STRATEGIES.md)), and only once an enemy could reach the unit on his next turn; a unit the commander sends to attack attacks instead. In historical mode it goes by the battle's orders (`give` on a hold or defend order, until the turn it names). So Hannibal's middle bends at Cannae, and warriors elsewhere stand and fight.

**What it believes** may differ from what is so (STRATEGIES.md, What a general believes): it weighs its attacks by that.

**Heroes, pikes, elephants and chariots** have no rule of their own here. What they do to damage and to Nerve is in the forecast that every attack is weighed by, so the computer goes for the side of a phalanx, and keeps horses from elephants only as far as a likely rout costs it. It does not place a hero for the sake of the units beside him.

**A commander who fights in person** (`leaderAt`, for a unit with an `inPerson` character) goes in with his men, not alone: a tile where 3 enemies could get at him costs points for each unit short of 3 within 2 tiles of him. At 50 health or less he keeps out of the enemy's reach, unless what he could do there is worth far more.

**Rifle pits** (`pitsNow`): infantry of an army that has an objective of its own to keep digs them when it means to wait where it stands and the
enemy is within 7 tiles. An army with none to keep does not: it has an objective to get to, or an enemy to catch. Cover is counted with the pits in it (`coverAt`), so a
unit keeps to pits as it keeps to woods.

## On Normal and Hard only

- **Attacks by a group** (`groupsFor` in `src/engine/groups.ts`): before every action the commander plays through, for each enemy, how 2 to 4 of his units could attack him one after the other.
  1. **Who opens.** Up to 5 ways to begin are tried: the two best, and the best from each side of him and from a distance.
  2. **What comes of it.** The enemy turns to face the first to attack from beside him, has fired back, and has lost 85% of the average damage. Each of the others is then weighed against him as he stands now, with what it does more at his side, from behind, or by finishing him, and the one that gains the most goes next.
  3. **Whether it pays.** A group is made if it gains more than its units would each for himself. So one may open from the front though it gains little by that, for the sake of those who come after. The group with the most gain is settled first, and the others are looked at again without its units and tiles.
  4. **Who goes first.** Guns that are in no group, then the groups in order, each in the order that was played through. After every action all of it is worked out again.
  - **Riders who could get down** on a place to take, while an enemy stands on it, stay out of the group unless it gains 20 points more with them: somebody has to be free to have the place.
  - **Measured** against the commander of 2.87.0, equal armies, 48 games of each. On open ground he won 41 attacking and 31 defending, where the one before won 32 and 16 against himself. In the hills he won 45 and 12, where the one before won 41 and 7. In six games at First Bull Run, Cannae and Arsuf 19% of his attacks from beside an enemy came from behind, and 11% of the other's.
- **Hoping for others** (`together`): more points for an enemy that the units still to act could finish. In a group, which has been played through, it doesn't count. The last blow goes to the least of them
  that is sure to do it.
- **Looking ahead** (`exposure`): fewer points for a place where the enemy could hurt the unit badly next turn, so that it is not so easily
  baited. It minds this less on its way to an objective or holding a post, and hardly at all when time is running out.
- **A whim** (`whim`): a little chance between attacks that are as good as each other, so that it can't be read like a book.

A player's units on guard choose their target by `attackWorth` too, at every level.

## Notes from play

- *December 2026:* digging belongs to the army that has an objective of its own to keep, not to the army that wins when time runs out. At
  Williamsport those are different armies, and the Union dug while Lee crossed the river.
- *December 2026:* units with a `hold` order still attack whatever comes beside them, out of their rifle pits, and take the fire that comes
  back. General Lee's seven brigades at Chancellorsville lose two thirds of their health that way in four turns against a Union that goes for them.
  Not changed yet: a holding unit that only fired back would be safer, and duller.
- *December 2026:* at Fredericksburg the computer's Union stood on all four sides of the brigade on Marye's Heights and never attacked it in 18 turns. Simulated games did not show it, as the Union lost them anyway; a game played by hand did. Hence `assault` there and at the Crater, which is now the commander's rule in every battle (`holderAt`, above).
- *December 2026:* units with an `exit` order wade as soon as there is a way on foot, even from the ferry landing a turn before the ferry is back, and engineers leave a marked bridge half built when their army has a way off the map (`goalsFor`, `planEngineer`). Both seen at Williamsport, neither changed: [TODO.md](TODO.md), After 1.0.0.
- *December 2026:* a timed order one row too deep loses the battle for its side. At Five Forks, posts on rows 10 and 11 for the first day cost the Confederates nothing that 12 games show; on rows 11 and 12 they were destroyed to the last unit in four games of 12.

## Rules for changes

- **When something is played badly, look first for an old rule that causes it,** and take it out before adding a new one. Many were made for a weaker commander.
- The same battle must always give the same choice, whether it was saved and loaded or not, and choosing must not use up the battle's own luck.
- It has to be quick: the eval bar plays whole battles with it, and leaves out what only Normal and Hard do (`quick`).
- Measure a change against the computer as it was, from both sides, over many battles, and look at each battle by itself. The first version of
  this won more on the whole, yet at Gaines' Mill and Five Forks it traded blows well and lost: it had forgotten what it was there for.
