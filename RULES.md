# Rules of play

The rules of (Un)Civilization, set out as for a tabletop game. What holds in every battle comes first, then what belongs to the Civil War, to the ancient eras, to Napoleon's wars, to the Crusades and to Japan's Warring States.

**This is the place to change a rule.** Edit it here, then ask a Claude Code session to bring the game in line: an edit does not change the game by itself. Tests compare every table, and the numbers in the text, with the code, and name whatever differs. A rule changed in the code is changed here in the same commit. How that works is at [the end](#changing-a-rule).

Contents:

- **The rules of every battle:** [1. The basics](#1-the-basics) · [2. The turn](#2-the-turn) · [3. The units](#3-the-units) · [4. Movement](#4-movement) · [5. Combat](#5-combat) · [6. Objectives](#6-objectives) · [7. What only some units can do](#7-what-only-some-units-can-do) · [8. Commanders](#8-commanders) · [9. Reinforcements](#9-reinforcements) · [10. Winning](#10-winning) · [11. Optional rules](#11-optional-rules) · [12. Campaigns](#12-campaigns) · [13. Difficulty](#13-difficulty)
- **The Civil War:** [14. The brigades, guns and ships](#14-the-brigades-guns-and-ships) · [15. The ground](#15-the-ground) · [16. Special units](#16-special-units) · [17. Famous commanders](#17-famous-commanders) · [18. The battles](#18-the-battles)
- **The ancient eras:** [19. The ancient units](#19-the-ancient-units) · [20. Ancient sieges](#20-ancient-sieges) · [21. Ancient damage](#21-ancient-damage) · [22. The ancient ground](#22-the-ancient-ground) · [23. The ancient commanders](#23-the-ancient-commanders) · [24. The ancient battles](#24-the-ancient-battles)
- **Napoleon's wars:** [25. The Napoleonic units](#25-the-napoleonic-units) · [26. Napoleonic damage](#26-napoleonic-damage) · [27. The Napoleonic ground](#27-the-napoleonic-ground) · [28. The Napoleonic commanders](#28-the-napoleonic-commanders) · [29. The Napoleonic battles](#29-the-napoleonic-battles)
- **The Crusades:** [30. The units of the Crusades](#30-the-units-of-the-crusades) · [31. Damage in the Crusades](#31-damage-in-the-crusades) · [32. The ground of the Crusades](#32-the-ground-of-the-crusades) · [33. The commanders of the Crusades](#33-the-commanders-of-the-crusades) · [34. The battles of the Crusades](#34-the-battles-of-the-crusades)
- **Japan's Warring States:** [35. The units of Japan](#35-the-units-of-japan) · [36. Damage in Japan](#36-damage-in-japan) · [37. The ground of Japan](#37-the-ground-of-japan) · [38. The commanders of Japan](#38-the-commanders-of-japan) · [39. The battles of Japan](#39-the-battles-of-japan)
- **The rest:** [40. The giant enemy crab](#40-the-giant-enemy-crab)

# The rules of every battle

Chapters 1 to 13 hold in every era. Their examples are mostly from the Civil War.

## 1. The basics

1. Two sides fight on a map of square tiles, at most 22 by 15.
2. One unit to a tile. A unit is about a brigade, a few batteries or a ship.
3. Distance is counted in steps up, down, left and right, never diagonally.
4. A unit has up to 100 health. Its number stands on it once it has less. At 0 the unit is destroyed.
5. A weaker unit hits less hard: its attack power goes down in steps of 20% ([damage](#damage)).

## 2. The turn

1. A battle lasts a set number of turns ([the battles](#18-the-battles)). In each, the side that goes first moves all of its units, then the other side.
2. On its side's turn each unit may do one thing, in any order: move and then act, or act where it stands. Then it is done until the next turn.
3. The acts are: attack, capture, an engineer's or an ambulance's work, wait, or guard.
4. **Guard:** the unit stays where it is, on later turns too, until it gets another order. At the end of each of its side's later turns it attacks an enemy in range, if there is one: the one most worth it, for the damage it does, the danger that the enemy is, and the return fire. It does not move for that, fights back as usual, and is not counted among the units still to act.
5. **March:** a unit sent somewhere too far for one turn goes on by itself at the end of each of its side's turns. It takes no notice of the enemy, but it cannot walk through him, and an enemy beside its way stops it for the turn like any unit that moves. It halts if the way is blocked.
6. **Attack move:** like March, but the unit goes for any enemy that can fight and is near where it stands or the way it would go this turn: within its longest range and 2 tiles more. It attacks the one most worth it, if it can this turn, and otherwise goes toward the nearest. Those who fight from a distance stop as soon as he is in range. It does not go after an enemy whose place takes a long way around to reach. With nobody near, it marches on.
7. **Line of works:** engineers can be given a line to dig, to set spiked logs along, or to bridge. At the end of each of their side's turns they do one turn's work, or move on if there is none left beside them. They stop if an enemy that can fight is next to them, and move no further with one within 3 tiles. A tile that one unit has orders for is left out of another unit's line: one unit does a tile in one turn, and a second one adds nothing.
8. **One order for several units:** each carries it out as if it had been given to it alone, one after another. In an attack those who fight from a distance go first; on a march, those in front. A unit that cannot carry it out ignores it and may still do its one thing this turn.
9. The last order can be taken back, with all the units it was given to. The luck stays the same.

## 3. The units

Each game has units of its own, with a table of what they can do: [the Civil War's](#14-the-brigades-guns-and-ships), [the ancient ones](#19-the-ancient-units), [Napoleon's](#25-the-napoleonic-units), [those of the Crusades](#30-the-units-of-the-crusades) and [those of Japan](#35-the-units-of-japan). The columns mean the same in all of them.

Nerve is how many times in 10 a unit holds when it is hit hard ([morale](#morale)); – is a unit that makes no nerve checks. A ship has a Nerve only for [firing back](#firing-back).

- **Melee and ranged:** some units have two ways to fight. An enemy in the next tile gets their **melee** damage, and one 2 tiles away or more their **ranged** damage.
- **Moves and attacks:** a unit with "no" may move, or attack, but not both in one turn. It answers an attack only hand to hand, if it can fight that way: sharpshooters do, artillery and mortars do not.

## 4. Movement

1. Entering a tile costs movement points by the [terrain](#15-the-ground). A unit may go as far as its Move allows.
2. A unit may pass through friends, but not stop on them. It may not pass through enemies.
3. Units on land cross a creek or deep water only by a bridge or a ford. At Williamsport the river falls during the battle, and a part of it becomes a ford. There is a ferry too, out in the river: a Confederate unit that ends its move at its landing goes over and off the map, and then the ferry is away until it has come back. It does not take engineers. Those have to build the landing first. Ships keep to deep water.
4. Where there is a current, a step against it costs a ship 1 more.
5. A ship that is aground or at anchor can fire, but not move.
6. What each kind of ground costs and gives is in a table for each game: [the Civil War's](#terrain-table), [the ancient one](#ancient-terrain-table), [Napoleon's](#27-the-napoleonic-ground), [that of the Crusades](#32-the-ground-of-the-crusades) and [that of Japan](#37-the-ground-of-japan).

## 5. Combat

### Attacking

1. A unit may attack one enemy within its range.
2. **Line of fire:** a unit cannot fire through cover, but it can fire from cover, and at a unit in cover. Woods, hills, farmhouses, villages, boulders and mountains block fire at anything 2 or more tiles away. Water, swamps, ravines and cliffs do not. So does a fort wall, which some battles call earthworks, a trench or breastworks, but only the fire of rifles: artillery, horse artillery and ships' guns fire over it. The shot is clear if one of the shortest ways of steps to the target has none of them in between. Other units do not block it.
   - Mortars, and mortar boats, fire over everything.
   - The walls of a fort do not block fire from inside it, or at it.
   - Earthworks that engineers dig, rifle pits, ditches and spiked logs block no fire at all.
   - Guns that [can fire over a hill](#conditions-of-single-battles) do so.
3. The attacker hits first. Then the target fires back, if it can.

### Firing back

1. A unit fires back if it survived, the attacker is within its range with a clear line of fire and not beside it at its side or behind it ([facing](#facing)), and it is one that fires back ([the units](#3-the-units)).
2. It fires back with 100% of the health it had before the hit: the two volleys count as fired together.
3. It always fires back at the first enemy that attacks it in each side's turn. To fire back at another it makes a **nerve check** ([morale](#morale)), with the same things counting for and against its Nerve as when it is hit, and also
   - 2 less for each time after the first that it has already fired back this turn: a unit with Nerve 6 fires back 6 times in 10 at the second attacker, 4 times in 10 at the third and 2 times in 10 at the fourth;
   - 3 more in a fort, earthworks or a sunken road.

   If it fails, it is marked with a crossed-out circle, and does not fire back again in that turn. Ships have a Nerve for this and for nothing else. A replay from before this rule goes by the old one: a unit fires back once a turn, and ships, troops behind works and units that stand firm every time.
4. A stunned unit does not fire back. Artillery stuns, and so does [the mine](#the-mine-the-crater).

### Stunning

1. A hit by artillery, horse artillery or mortars, and in the ancient eras by siege engines and siege ships, that takes at least 20% of the health the target had left can stun it for the rest of the turn. It then makes a saving throw: the chance to fail, and be stunned, is the share it lost. Infantry at full health that loses 27 of its 100 is stunned 27% of the time, and one that loses 19 never is.
2. The target still fires back at the guns that stunned it, if it can: the two volleys count as fired together.
3. Only an attack stuns, not return fire. Ships do not stun and are not stunned, nor are artillery, mortars and sharpshooters.
4. A unit stunned by artillery moves and attacks as usual on its own next turn.

### Morale

1. Every unit that fights on land has a **Nerve**, from 1 to 9 ([the units](#3-the-units)): how many times in 10 it holds when it is hit hard. It is never 0 and never 10, whatever counts for or against a unit: no unit is sure to run, and none is sure to hold. A few brigades have one of their own ([below](#brigades-known-for-their-nerve)), and in [some battles](#conditions-of-single-battles) both armies are raw.
2. A unit that loses at least 20% of the health it had to one attack makes a **nerve check**, after it has fired back. It holds as many times in 10 as its Nerve says: Nerve 6 holds 60% of the time, 7 70% and 8 80%. Its Nerve is that of its kind, and more or less for a [veteran or a green unit](#quality).
3. For the check its Nerve counts as follows, but never less than 1 nor more than 9:
   - 1 less if the attack took at least 40% of its health;
   - 1 less with two or more enemies that can fight beside it;
   - 1 less if it is attacked at its side, 2 less if it is attacked from behind, and 1 less if it is fired on from behind at a distance ([facing](#facing));
   - 1 more with a friend that can fight beside it;
   - 1 more in rifle pits, or on a farmhouse or village tile: cover that men dug or built. Woods and hills give none, and earthworks count another way, for firing back. The [terrain table](#terrain-table) has what each kind of ground gives, and of rifle pits and the ground under them only the greater counts;
   - as many more as its commander's number, from 1 to 3, while the commander is on the field ([commanders](#8-commanders));
   - 1 less while nobody commands its side.
4. A unit that fails the check, and has more than 30 health left, is
   - **pinned**, if the attacker is 2 or more tiles away: on its side's next turn it may act where it stands, but not move, and until that turn is over it does not turn to face an attack ([facing](#facing));
   - **driven back**, if the attacker is beside it: it goes one tile away from the attacker, to a free tile that it can stand on, out of the enemy's reach if it can be. If its own men stand in the way, it passes through one of them to the free tile straight behind him. If there is neither, it stays and loses 10 more health, or surrenders if it is hemmed in (rule 5).
5. A unit that fails the check, if it has 30 health or less left, is **routed**: it runs toward its own side's edge of the map and away from the enemy, with half its move, rounded up, and its orders are forgotten. If half its move is not enough for any tile beside it, it runs one tile.
   - Its own side's edge is the one behind its army as the battle begins, and for reinforcements the one they came in at. If no tile it can reach is both nearer to that edge and farther from the enemy, it runs as far from the enemy as it can, whichever way that is. In a replay from before 2.100.0 it always does.
   - At the start of each of its side's turns it rallies, and can act at once, if no enemy that can fight is within 3 tiles: 2 tiles for a veteran, and 4 for a green unit. If one is, it runs on and does nothing else.
   - It does not fire back, takes no objectives, and has no zone of control.
   - An attack on it destroys it.
   - In the turn it was routed, only cavalry can attack it: it has got away for now. From its side's next turn on, anyone can.
   - A unit that should be driven back or run and has nowhere to go **surrenders**, whatever its health, if at least 2 enemies that can fight are beside it. So does a routed unit that has nowhere to run at the start of its side's turn. It is off the map, and its men count as captured.
6. When a unit is driven off an objective its side has to keep, or routed from it, nobody can capture that objective before the turn ends: its side has a turn to come back.
7. These make no nerve checks when they are hit: ships, civilians, and troops in a fort, earthworks or a sunken road. Only an attack calls for one, not return fire.
   - Wagons, ambulances and the Signal Corps do not fight, but have a Nerve of 5 and check it like anyone. Routed, an ambulance tends nobody and a signal station reports nothing.
   - Not in a battle whose goal is to protect them or to get them away ([the battles](#18-the-battles)): there none of that side's make nerve checks.
8. There is no morale in the tutorial, nor in historical mode. A replay, or a battle that was saved, from before this rule goes on without it.

### Quality

1. A unit is green, regular or a veteran for its kind: its **quality** goes from −3 for the greenest to +3 for the best there were, and is 0 for most. The battle says so, by what history says of the unit. Its counter shows a green chevron with a − or a gold one with a +.
2. Each step up adds 1 to its Nerve, and each step down takes 1 off. Its own Nerve is never less than 1 nor more than 9.
3. From +1 it deals 5% more damage. From +2 it also fires back 10% harder. At +3 it also takes 5% less damage.
4. A green unit deals 5% less damage, however green it is.
5. Routed, a veteran rallies sooner and a green unit later ([morale](#morale)).
6. In a campaign with veteran brigades, a unit gets better from battle to battle ([campaigns](#12-campaigns)).

Who they are: [the Civil War](#green-and-veteran-units), [the ancient battles](#green-and-veteran-units-of-the-ancient-battles), [the Napoleonic ones](#green-and-veteran-units-of-the-napoleonic-battles), [the Crusades](#green-and-veteran-units-of-the-crusades) and [Japan](#green-and-veteran-units-of-japan).

### Facing

1. Every unit that fights on land has a **front**: it faces north, east, south or west, north being the top of the map, and a small arrow in the upper right corner of its tile points that way. Ships and units that do not fight have none.
2. Seen from the unit, the tile before it is its front, the two tiles beside it are its sides, and the tile behind it is its rear. At a distance, an attacker is behind it if he is farther back than he is to either side.
3. An attack by an enemy **beside the unit at its side** does 15% more damage, and the unit does not fire back: it fights only whom it faces. In a replay from before 2.101.0 it does.
4. An attack by an enemy **beside the unit behind it** does 30% more damage, and the unit does not fire back.
   - **Cavalry on horseback does twice as much more**: 30% at the side and 60% from behind. On foot it does what the others do.
   - **A charge.** Cavalry on horseback that attacks an enemy beside it, 2 tiles or more from where it began its turn, does 25% more damage on top of that, from any side. The enemy has to be in the open: there is no charge against a unit with any cover but that of an open field. The tiles are counted in a straight line from where the turn began, not along the way ridden.
5. Both shake its nerve, and so does fire from behind it at a distance ([morale](#morale)).
6. A unit turns on its own side's turn:
   - toward the enemy it attacks;
   - the way the player says, with **Face**: it stays where it has moved to, without firing, and is done for the turn;
   - by itself, when it has done anything else it was told: toward the nearest enemy that can fight within 3 tiles, and with none so near, the way it came. A unit that is given no order keeps its facing.
   - A unit on guard turns toward the nearest enemy in its range, or within 3 tiles if that is more, each time its side ends the turn.
7. On the enemy's turn a unit turns once: **to face the first enemy beside it that attacks it in that turn**, before the attack is worked out. So that attack always meets its front: it does no more damage, takes nothing from its Nerve, and is fired back at. The unit does not turn again before the turn ends, and every attack after it finds the unit as that one left it. It takes two beside a unit to get at its side or rear: one to turn it, and one to strike.
   - **Fire from 2 or more tiles away turns nobody.** The unit stays as it stands, and still has its turn for the first enemy beside it.
   - A unit that is stunned, **pinned**, or not ready for an attack, does not turn: it is taken as it stands. So guns and sharpshooters that pin a unit open its sides and rear to whoever comes next, for as long as it is pinned.
8. A unit that comes onto the field, or rallies, faces the nearest enemy.
9. Troops in a fort, earthworks or a sunken road have no side and no rear, and neither have the routed.
10. There is no facing in the tutorial, nor in historical mode. A replay, or a battle that was saved, from before this rule goes on without it, and in a replay from before units turned to face an attack they stand as they stood. In a replay from before 1.0.1 a unit turns to face the first attack of a turn from any distance, and when it is pinned.

### Fire

1. An attack on a unit in a farmhouse, a village or among spiked logs can set that ground on fire. The chance is 35% for artillery, horse artillery and mortars, 10% for ships, 5% for infantry, sharpshooters, engineers and dismounted cavalry, and 3% for cavalry on horseback. Woods burn too, but only where they are dry, which the map shows in brown: see [single battles](#conditions-of-single-battles). An objective never burns, return fire starts no fires, and nothing catches fire in rain or snowfall. The rule holds in the ancient eras too, but of their units only those can start a fire who throw it in a [single battle](#conditions-of-single-battles), such as red-hot clay. Each has a chance of its own, and if the ground under the target does not burn, a tile beside it that does catches fire instead.
2. The fire goes on for 3 rounds. Each round it has a 25% chance to spread to each tile next to it that can burn, or 40% in a battle where the woods are dry or the wind is strong, and burns there for 3 rounds of its own. Nobody can move onto it or through it. When it rains, each fire has a 50% chance each round to go out, and then the cover stays.
3. A unit that ends its side's turn in the fire loses 10 health. Until the fire is out the ground still gives its cover, and blocks a line of fire.
4. Then the cover is gone for good: woods become burnt woods, houses become ruins, and spiked logs are gone.

### Weather

The weather can change at the start of each round. It counts for both sides alike.

| Weather | Wet powder | Hard to see | Can turn into |
| --- | --- | --- | --- |
| Clear |  |  | cloudy, fog |
| Cloudy |  |  | clear, fog, rain, thunderstorm, snowfall |
| Fog |  | -40% | clear, cloudy |
| Rain | -20% |  | cloudy, thunderstorm, torrential rain, snowfall |
| Thunderstorm | -20% |  | cloudy, rain |
| Torrential rain | -40% |  | rain |
| Snowfall |  | -20% | cloudy, rain |

1. *Wet powder* takes that much off fire from more than 1 tile away. A bayonet is as sharp when it is wet. *Hard to see* takes it off fire from more than 1 tile away only. In the dark, the worse of the darkness and the weather counts, not both.
2. In torrential rain a step onto open fields, burnt woods or ruins costs 1 more, and everybody's range is 1 tile shorter, but never below 1. Roads, bridges and ships are not slowed. Scouts see 1 tile less far.
3. In fog and torrential rain a [Signal Corps](#signal-corps) unit sees nothing, and does not help the guns.
4. In the rain, a thunderstorm or torrential rain, fires can go out ([fire](#fire)).
5. How likely each kind is depends on the place, the month and the hour: see [the weather of the battles](#weather-of-the-battles). Fog comes mostly around dawn and thunderstorms mostly on summer afternoons, and it never snows where and when it really does not.
6. Each round there is a 20% chance for each change that the table allows, if the new weather is at least as likely as the old. A rarer one comes less often in proportion: with clouds at 40% and rain at 4%, clouds turn to rain 2% of the time. A round that stands for less than three quarters of an hour changes the weather less, and a longer one more: a night between two rounds counts for several.
7. Fields, woods and guns are the same in wind and calm: the wind and the temperature are only for show.
8. In historical mode the weather is what it really was, as far as it is known, and torrential rain does not slow the armies, which go at the pace they really did.

### Damage

Every attack, melee or ranged, is worked out with one equation. It gives what the target loses, out of 100 health:

```
damage = (base damage - armor) × (1 - toughness / 10) × class multiplier
         × power
         × (1 - stars of cover / 10)
         × luck
         × charge × direction × commanders × quality
         × weather × special rules × difficulty
```

- **Base damage** is the attacker's **melee** damage against a unit in the next tile, and its **ranged** damage against one 2 tiles away or more. That is the only difference between the two. Artillery, mortars and ships have only the one kind, and use it at any range they reach.
- **Armor** is what the target wears and carries. It is taken off every hit, so it stops much of a weak blow and little of a strong one. What gets past it is never less than 1. It goes from 0 to 10. In the Civil War nobody on land has any, and only the ironclads have 10. The [ancient units](#ancient-damage-armor-and-toughness), [those of the Crusades](#damage-armor-and-toughness-in-the-crusades) and [those of Japan](#damage-armor-and-toughness-in-japan) go from 0 to 4.
- **Toughness** is the target's too. Each point of toughness takes 10% off what gets through. The least is 1.
- **Class multiplier:** some units do more or less to a class of unit. Foot against foot has none. Where it holds for only one of the two ways to fight, the table says which.
- **Power** is how much of its damage the attacker still does. It goes down in steps of 20% as the attacker loses health: 100% with 81 to 100 health, 80% with 61 to 80, 60% with 41 to 60, 40% with 21 to 40, and 20% with 20 or less. The damage on a unit's card in a battle has power counted already; the base damage is the full number, from [the table](#damage-armor-and-toughness). The target's own health makes no difference.
- **Cover:** each star of the ground the target stands on takes 10% off.
  - The star of an open field counts only against what is shot or thrown: bullets, shells, arrows and javelins. Men lie down in the grass and in the folds of the ground, and that is no help against a bayonet, a sword or a spear in the next tile, nor against a stone from a siege engine. All other cover counts against both.
  - Mortars ignore 2 stars of cover.
  - Sharpshooters have 1 star more in woods, standing corn, farmhouses and villages.
  - A unit in a crater or a ditch is hit 30% harder by anyone who is not in one too, among spiked logs 20%, and in stumps and wire 10%. A ditch is not a trench: it is dug in front of a fort, and whoever is in it is stuck below the people shooting. A trench is dug to fight from, and is called earthworks here, with 3 stars.
- **Luck** makes a hit up to 10% more or less: it is from 0.9 to 1.1.
- **The last two lines** are in [the table of factors](#the-factors), with the number of each.

The game works with fractions all the way, and rounds once, at the end, to a whole number. A factor that does not apply is 1, and changes nothing.

### The factors

Those that apply are all multiplied together. Ancient cavalry, Napoleon's cuirassiers and the horse of the Crusades and of Japan have other numbers for their charge, and a few factors belong to ancient units alone: the ancient ones are in [Ancient factors](#ancient-factors), the others' in [chapter 25](#25-the-napoleonic-units), [chapter 30](#30-the-units-of-the-crusades) and [chapter 35](#35-the-units-of-japan).

| Factor | When | Number |
| --- | --- | --- |
| Charge | cavalry, attacking the next tile from 2 tiles or more away, at a target in the open | × 1.25 |
| Charge | a bayonet charge that belongs to a battle ([conditions](#conditions-of-single-battles)), against the next tile | × 1.25 |
| Direction | cavalry on horseback, at the side of the target | × 1.3 |
| Direction | the same, from behind it | × 1.6 |
| Direction | anyone else, at the side of the target | × 1.15 |
| Direction | anyone else, from behind it | × 1.3 |
| Downhill | from a hill, attacking the next tile, at a target that is not on a hill, in a fort or on a wall | × 1.1 |
| Commanders | the attacker is led by one known for attack | × 1.15 |
| Commanders | the target is led by one known for defense | × 0.85 |
| Quality | the attacker is a veteran, +1 or more | × 1.05 |
| Quality | it is +2 or more, and is answering an attack | × 1.1 more |
| Quality | the attacker is green, −1 or less | × 0.95 |
| Quality | the target is +3 | × 0.95 |
| Weather | ranged, in rain or a thunderstorm | × 0.8 |
| Weather | ranged, in torrential rain | × 0.6 |
| Weather | ranged, in fog or at night | × 0.6 |
| Weather | ranged, in snowfall | × 0.8 |
| Special rules | guns, at a target that a [Signal Corps](#signal-corps) unit watches | × 1.15 |
| Special rules | the target is in ground with 💀, and the attacker is not | × 1.1 for one 💀, × 1.2 for two, × 1.3 for three |
| Special rules | the Flanking rule, if it is turned on: friends of the attacker beside the target, up to 3 | × 1.1 for one, × 1.2 for two, × 1.3 for three |
| Special rules | a ram, on its own turn, at a ship right beside it | × 2 |
| Special rules | men who throw rocks, at Second Bull Run | × 0.5 |
| Special rules | a ship with extra armor in [some battles](#conditions-of-single-battles) | as the battle says |
| Difficulty | Easy: hits by the computer, and hits on it | × 0.95, and × 1.02 |
| Difficulty | Hard: hits by the computer | × 1.03 |

## 6. Objectives

1. Some battles have places to take, each by one side only. Everybody who fights on foot can take them: infantry, sharpshooters, archers and others who shoot or throw. Cavalry can only while it is dismounted: on horseback it cannot. Nor can guns, engines, engineers, signalmen, ships, chariots, elephants, or anybody who does not fight. Dismounting ends its turn, so it can start on the place on its next one.
2. An objective has 200 capture points, and a few that take longer to secure have 300: [the tables of the battles](#18-the-battles) name them. A unit on it that captures takes off its health. At 0 the place is taken. It goes on capturing at the end of each of its side's turns, until the place is taken or it gets another order.
   - **Friends beside it help.** Each friendly unit on one of the 4 tiles beside the place that could take it itself takes off 20 points more. Guns, cavalry on horseback, and units that are routed or stunned do not help. In a replay from before 1.0.1 nobody does.
3. So a unit at full health needs two turns, if nobody drives it off, and no place is taken in one: 100 and four helpers make 180. For 300 points it needs three turns alone, and two with 3 friends beside it or more.
4. **Contested ground:** a place that is part taken stays so when the attackers leave. At the end of its owner's turn, a unit of theirs on it that can fight wins back its health in points, and with nobody on it, it gets back 20. It gets back none while an attacker stands on it.
5. **An objective can be a unit:** a king whose loss ends the battle ([the tables of the battles](#18-the-battles) say "beat Darius"). It is wherever he is, and its points are his health, 100 at most. Nobody captures it by standing there: his unit has to be destroyed, or routed where the battle says that is enough. His army cannot break while he has all his health.

### Winning by objectives, and the counterattack

1. A side needs to hold one of the places it can take, or all of them at once where [the battle](#conditions-of-single-battles) says so.
2. Once it does, the other side has its next turn to win one back: at the end of that turn a unit of theirs that can fight has to be standing on it. Whoever took it has to be driven off first.
3. If they do, the place is theirs again, with as many capture points as the unit has health, and the battle goes on. If not, it is over. Taking all they need from the other side in that turn does not save them: whoever did it first wins.
4. If the last turn ends before they had their turn, the place counts as taken.
5. **From the moment a side holds all it needs until that turn is over, its army cannot break.** It can still be wiped out, or lose its king or commander where the battle hangs on one. If a place is won back, and the army is below its mark by then, it breaks at once.
6. **Nor can it break while it is about to take the last place it needs.** A unit of its own stands there and has begun to take it, and at the rate it takes points off it now (its health, and 20 for each helper beside it) it would be done within its next 2 turns. That ends as soon as the unit is destroyed, routed, driven off or too weak for it. If the army is below its mark by then, it breaks at once.

## 7. What only some units can do

These rules are for kinds of unit, and of ground, that only some battles have. The ancient eras have the first eight, the Crusades the two after them, and Napoleon's wars the eleventh. The last is for the galleys of the ancient eras. The Civil War has none, and Japan has only the great standard of the ancient ones. The table of [the ancient units](#19-the-ancient-units) says who has which.

1. **A hedge of pikes.** With the [Facing](#facing) rule, a kind that is strong to its front takes 30% less damage from an attack by an enemy in the tile before it. Fire from a distance is not lessened. It cannot turn its pikes: an attack at its side or from behind does the bonus of the Facing rule once more, 30% at the side and 60% from behind, and for cavalry on horseback 45% and 90%.
2. **One charge.** A kind with one charge in it does its full damage the first time it attacks. In every attack after that, and whenever it answers an attack, it does 25% of it.
3. **Frightened horses.** A kind on horses has 2 less Nerve while an enemy that frightens horses stands beside it. When such an enemy is itself routed, it runs through the units of its own side that stood beside it: each loses 15 health, but is never destroyed by it.
4. **Heroes.** One unit can be a person and the guard around him. A friendly unit on one of the 4 tiles beside a hero that can fight has 2 more Nerve, in place of the 1 more for any other friend beside it. A hero is a commander like any other: when he falls, his units lose his number, and the battle goes on unless it says otherwise ([commanders](#8-commanders)).
5. **Sieges.** A battle can have a city wall. Each tile of it has a strength, which the battle gives, and which may differ from one stretch to another. Only a kind made for it can stand on a wall, and nobody else can cross one; it blocks fire like high ground and gives 3 stars of cover. A kind that batters can, after moving, attack a wall tile of the other side's next to it, for a ship also one that touches its tile only at a corner, and for one that throws from a distance any wall tile within its range, from where it stands if it cannot move and fire. The wall loses 5 of its strength, or less in proportion when the unit is below full health, but never less than 1. If an enemy stands on that tile, the same attack does its full damage to him as well, and he answers it if he can: an attack on the wall and one on the man on it are the same attack. At 0 the tile becomes a breach for good: rough ground with 1 star of cover that men on foot can climb. A ship with troops aboard can, after moving, **Land troops** on a free tile next to it where they can stand: from then on the unit is those troops, at the health the ship had, and it does nothing more that turn. Troops aboard count toward their army's strength, and are lost with their ship.
6. **Stones that scatter.** A kind that throws heavy stones does huge damage to a unit, but hits the tile it aims at only 40% of the time. Otherwise the stone comes down on one of the tiles around it, corners too, each as likely, but never off the map or on the thrower. Whoever is there takes the full damage and may lose their nerve, of either side; one's own men do not fire back. If the stone comes down on a city wall, aimed there or not, the wall is battered as well. A throw at a city wall never strays, whether somebody stands on it or not.
7. **Line relief.** A kind that fights in lines can, after moving, **Relieve** a unit of its own side beside it that fights in lines too and has less health: the two change places. The relieved unit may already have moved and attacked this turn. Neither can be routed. Both are done for the turn, and nobody attacks them for changing places.
8. **Giving ground.** A kind that can give way in good order can, after moving, **Give ground**. It is then done for the turn. Until its side's next turn, an attack by an enemy beside it that meets its front does 40% less damage, and calls for no nerve check. It fires back as usual, and then steps back one tile, chosen as for a unit that is driven back ([morale](#morale)). The attacker goes after it, onto the tile it left, if he can stand there. This happens at every such attack in the turn. An attack at its side, from behind or from a distance is like any other, also where the unit turns to face it: what counts is the way it stood before, and so is every attack while it is pinned or stunned, stands behind works, or has no free tile to go to. A place its side has to keep, when it steps back from one, cannot be captured before the turn ends. The other side is not told that it is ready for this, and reads that it was driven back.
9. **Shoot and ride back.** A kind that shoots from the saddle goes back to where it began the turn after an attack from more than 1 tile away, if it needed no more than half its Move to get there. The target answers before that, if it can reach it. Only the mounted bowmen of [the Crusades](#30-the-units-of-the-crusades) do it.
10. **Thirst.** In a battle that says so, one army is without water. A unit of it that has begun 1 to 4 turns away from water is thirsty: 1 less Nerve, and 10% less damage. From the fifth such turn on it is parched: 2 less Nerve, and 20% less damage. The battle says how many of these turns the army has behind it when it begins. A unit that begins its turn on or beside a river, a brook, a ford or a lake has drunk: it has neither, and counts from nothing again.
11. **Squares.** A battle can say that an army's infantry fights in squares, with bayonets on every side. A square has no side and no rear, so nobody gets anything for coming from there. A charge gets nothing more for being one, and an attack by men on horseback does 30% less damage. Guns do 25% more. A square can move and attack like any other unit. When it is routed it is a square no longer.
12. **Around the corner.** For a war galley, a unit at the corner of its tile is beside it too. It attacks that unit hand to hand, as if it were in the next tile, and answers an attack from there. Cover is never in the way. Other units reach only the 4 tiles beside them hand to hand.

## 8. Commanders

1. A famous commander gives the units they lead one advantage, as long as they are on the field: +15% damage dealt, -15% damage taken, 1 more move, or 1 more range for guns.
2. A commander just off the edge of the map counts, as long as units of theirs are on it.
3. An army's own commander helps only the units directly under them, not the whole army.
4. A unit gets one commander's bonus: the nearest above it whose bonus is of use to it.
5. A commander adds to the Nerve of the units they lead, while they are on the field: 1 for a named commander, 2 for one with an advantage in the table below, and 3 for one whose units **stand firm**. It counts when the units are hit hard ([morale](#morale)) and when they fire back ([firing back](#firing-back)), and it is lost when the commander leaves the field: the game says so by name. The unit's card has it in brackets after the unit's own Nerve: "6 (+3)".
6. Standing firm is that 3, and nothing more on top of it.

### When a commander falls

If the unit a commander is with is destroyed or routed by an attack or by the answer to one, the units under that commander make a nerve check at once:

1. The commander has to be on the map with a unit of their own, one that has their name as its leader. A commander who leads no unit in person cannot fall.
2. The units that the commander leads make the check. For a king or a hero, whom only the ancient eras have, it is the whole army.
3. Each holds as many times in 10 as its own Nerve says. Nothing counts for or against it: no commander, no friend beside it, no wall.
4. A unit that fails within 3 tiles of where the commander stood is **routed**. One farther off is **pinned** and does not move on its side's next turn, or for the rest of this one if it is its side's turn and it has not moved yet.
5. A unit that is routed by this sets off no more checks, unless it has a commander of its own with it.
6. Units that are running already and ships make no check. Where the fall of a commander ends the battle, it ends at once.

## 9. Reinforcements

1. They arrive at the start of their side's turn, on the turn the battle sets, and may act at once.
2. Two units never share a tile. If the tile of one that arrives is taken, it comes in on the nearest free one that it can stand on. The same goes for a bonus unit that a campaign adds at the start.
3. Arrows at the edge of the map announce them up to 5 turns ahead. A battle can keep them secret: whoever fights that side alone against the computer is then told nothing until they come.
4. At Island No. 10 they wait until a gunboat is there to cover the crossing.

## 10. Winning

A battle ends at once when one of these is true:

1. **The objectives are held:** a side holds every place it needs, and the other side did not win one back on its next turn ([the counterattack](#winning-by-objectives-and-the-counterattack)).
2. **An army breaks:** the health it has left falls below its mark, as a share of all it has brought to the field so far. Reinforcements count from when they arrive, and units that got off the map in time count as still there, with the health they left with. Engineers, signal corps and units that cannot fight do not count, nor do ships, except in a battle of ships.
3. **An army is wiped out:** it has no infantry, cavalry, guns or sharpshooters left on the map. That is a loss even with reinforcements still on the way, with one exception: the battle goes on while more of that army's health is still to come than has reached the map so far, as for the Confederates at Chancellorsville before General Jackson's march arrives. The units that do not count toward breaking do not save it.
4. **A special goal** is met or lost: units that get off the map, wagons, civilians or a flagship to be kept safe, or a fort to be kept from burning.
   - **The unit an army cannot fight on without.** Where a battle names one for a side, its king or its commander in person, that side loses at once when the unit is destroyed, and where the battle says so, when it is routed. No battle of the Civil War has one.
5. **Time runs out:** after the last turn the side named in [the table](#18-the-battles) wins. Where a place is contested, it is whoever stands on it, or else whoever has more health within 2 tiles of it.

**An army that cannot break.** The army that wins when time runs out does not break while every objective it has to keep is still its own and has all its capture points, 200 of 200 for most. Only objectives that the other side can take count. The side panel names them: "Confederates cannot break while the courthouse is at 200/200."

1. As soon as the enemy starts to take one of them, so that it has fewer points than that, that army can break again. If it is below its mark by then, it breaks at once.
2. It cannot break again once every such objective has all its points back ([contested ground](#6-objectives) says how an objective wins its points back).
3. The other army breaks at its mark whatever it holds.
4. An army with no objective to keep breaks at its mark, as does every army where the battle is for [contested ground at the end](#18-the-battles) or has no objectives.
5. At Second Bull Run the Union army breaks at its mark although it wins when time runs out and holds Henry Hill at 200/200: it spends the battle attacking the unfinished railroad, far from that hill ([conditions of single battles](#conditions-of-single-battles)). At Chancellorsville the Union army breaks at its mark although it holds Chancellorsville at 200/200: the attack that decides the battle falls on the Eleventh Corps, at the other end of its line. At the Wilderness the Union army breaks at its mark although it holds the Brock Road crossroads at 200/200: the flank attack along the unfinished railroad wrecks its line without touching the crossroads.

Nor does an army break that has taken all the places it needs, while the enemy has its one turn to win one back, or that is about to take the last of them (within 2 turns) ([the counterattack](#winning-by-objectives-and-the-counterattack)).

Nor does an army break that is getting away. Where a side wins by getting units off the map, there is a zone around the way out: every tile within 3 tiles of it, or of the ferry. Its edge is dashed on the map. While the units that are away, together with those in the zone, are at least as many as that side needs, its army cannot break.

1. Only the units with a star count, and not one that is routed.
2. It ends as soon as there are too few of them, because one is destroyed, routed or leaves the zone. If the army is below its mark by then, it breaks at once.
3. The enemy can still win by keeping them from getting off the map before time runs out.

In some battles a side also [cannot break](#conditions-of-single-battles) before all of its men are up, or before a certain turn. And a few armies cannot break at all, whatever they lose: "never" in [the table](#18-the-battles), as for the Union at Gaines's Mill and at Williamsport, and for both sides at Brandy Station, where only Fleetwood Hill at nightfall decides. The side panel says "The Union cannot break in this battle."

**Medals:** a win earns one star, and two or three for keeping more of the army. How much that takes is set for each battle and side.

## 11. Optional rules

All of them are off unless turned on, in the options.

- **Zones of control:** a unit that steps next to an enemy that can fight must stop there. One that starts next to an enemy may still move away.
- **Flanking:** each other friendly unit that can fight next to the target adds 10% to the damage, up to 30%. It works for return fire too.
- **Scouts' report** (against the computer): arrows show what the enemy units that your scouts can see will do next. Cavalry sees 5 tiles, Signal Corps on a hill or in a fort 4, any other unit 2.

The armies start with the same strength whichever of these rules are on.

## 12. Campaigns

1. A campaign is one army's battles in order. It goes on whether they are won or lost. A win is worth 3 points and a defeat 1.
2. **Veteran brigades:** a brigade that fights in more than one battle gets better by one step of [quality](#quality) each time it comes through one after taking 20 health off the enemy, by 3 steps at most, and never above +3. If it is destroyed it loses what it earned.

## 13. Difficulty

Only for a battle against the computer. On Normal and Hard it also has its units attack together, and looks at what could be done to them on the next turn.

| Level | The computer's hits | The player's hits |
| --- | --- | --- |
| Easy | 95% | 102% |
| Normal | 100% | 100% |
| Hard | 103% | 100% |

[LEVELS.md](LEVELS.md) says how these were measured.

# The Civil War

The units, the ground, the commanders and the battles of the Civil War.

## 14. The brigades, guns and ships

| Unit | Move | Range | Moves and attacks | Takes objectives | Nerve |
| --- | --- | --- | --- | --- | --- |
| Infantry | 4 | 1–2 | yes | yes | 6 |
| Cavalry | 7 | 1 | yes | no | 6 |
| Dismounted Cavalry | 4 | 1–2 | yes | yes | 6 |
| Artillery | 4 | 2–3 | no | no | 7 |
| Horse Artillery | 5 | 2 | yes | no | 7 |
| Mortars | 2 | 3–5 | no | no | 7 |
| Sharpshooters | 4 | 1–3 | no | yes | 7 |
| Civilians | 4 | – | – | no | – |
| Wagons | 4 | – | – | no | 5 |
| Engineers | 4 | 1–2 | yes | no | 6 |
| Signal Corps | 4 | – | – | no | 5 |
| Ambulances | 4 | – | – | no | 5 |
| Ironclads | 3 | 1–3 | yes | no | 8 |
| Gunboats | 5 | 1–3 | yes | no | 7 |

What the columns mean is in [chapter 3](#3-the-units).

- **Hand to hand and from a distance:** infantry, dismounted cavalry, engineers and sharpshooters have two ways to fight. An enemy 2 tiles away or more gets the musket, the carbine or the rifle, and one in the next tile gets the bayonet or the butt. The first is their **ranged** damage and the second their **melee** damage.
- **Ammunition** does not run out.
- **Dismounted cavalry** are troopers who have left their horses behind and fight on foot, usually as light skirmishers with short-barreled carbines. They hit less hard than infantry, partly because one man in four stays back to hold the horses. Cavalry can dismount after moving, and mount up again later. Either ends its turn. It can take objectives only while dismounted.
- **Range from high ground:** artillery and horse artillery on a hill or in a fort reach 1 tile further. Mortars do not.
- **Attacking downhill:** a unit on a hill does 10% more damage to an enemy beside it who is not on a hill, in a fort or on a city wall. Only an attack does, not return fire, and it doesn't count against ships.

### Damage, armor and toughness

| Unit | Class | Melee | Ranged | Armor | Toughness | Its damage to others |
| --- | --- | --- | --- | --- | --- | --- |
| Infantry | foot | 35 | 25 | 0 | 2 | melee: ships ×0.6 |
| Cavalry | horse | 27 | – | 0 | 1 | horse ×1.25, guns ×1.5, light troops ×1.5, wagons ×1.5, ships: none, a charge +25% |
| Dismounted Cavalry | foot | 24 | 19 | 0 | 2 | melee: ships ×0.6 |
| Artillery | guns | – | 37 | 0 | 1 | ranged: guns ×0.8, ranged: ships ×1.5 |
| Horse Artillery | guns | – | 32 | 0 | 1 | ranged: guns ×0.8, ranged: ships ×1.5 |
| Mortars | guns | – | 32 | 0 | 1 | – |
| Sharpshooters | light troops | 12 | 22 | 0 | 1 | melee: ships ×0.6, ranged: guns ×1.8 |
| Civilians | civilians | – | – | 0 | 1 | – |
| Wagons | wagons | – | – | 0 | 1 | – |
| Engineers | light troops | 18 | 12 | 0 | 1 | melee: ships ×0.6 |
| Signal Corps | light troops | – | – | 0 | 1 | – |
| Ambulances | wagons | – | – | 0 | 1 | – |
| Ironclads | ships | – | 30 | 10 | 4 | ranged: ships ×1.5 |
| Gunboats | ships | – | 24 | 2 | 3 | ranged: ships ×1.5 |

Civilians, wagons, the Signal Corps and ambulances do not attack.

### Damage table: melee

What the equation gives for each pair in the next tile, with the attacker at full power, no cover, average luck and no bonuses: all but its first line is then 1. Rows attack, columns are hit, and – is none at all.

| Attacker | Inf | Cav | Dis | Art | HA | Mor | SS | Civ | Wag | Eng | Sig | Amb | Iron | Gun |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Infantry (Inf) | 28 | 32 | 28 | 32 | 32 | 32 | 32 | 32 | 32 | 32 | 32 | 32 | 9 | 14 |
| Cavalry (Cav) | 22 | 30 | 22 | 36 | 36 | 36 | 36 | 24 | 36 | 36 | 36 | 36 | – | – |
| Dismounted Cavalry (Dis) | 19 | 22 | 19 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 5 | 9 |
| Sharpshooters (SS) | 10 | 11 | 10 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 1 | 4 |
| Engineers (Eng) | 14 | 16 | 14 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 3 | 7 |

### Damage table: ranged

The same for a target 2 tiles away or more, with the ranged damage as the base damage.

| Attacker | Inf | Cav | Dis | Art | HA | Mor | SS | Civ | Wag | Eng | Sig | Amb | Iron | Gun |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Infantry (Inf) | 20 | 23 | 20 | 23 | 23 | 23 | 23 | 23 | 23 | 23 | 23 | 23 | 9 | 16 |
| Dismounted Cavalry (Dis) | 15 | 17 | 15 | 17 | 17 | 17 | 17 | 17 | 17 | 17 | 17 | 17 | 5 | 12 |
| Artillery (Art) | 30 | 33 | 30 | 27 | 27 | 27 | 33 | 33 | 33 | 33 | 33 | 33 | 24 | 37 |
| Horse Artillery (HA) | 26 | 29 | 26 | 23 | 23 | 23 | 29 | 29 | 29 | 29 | 29 | 29 | 20 | 32 |
| Mortars (Mor) | 26 | 29 | 26 | 29 | 29 | 29 | 29 | 29 | 29 | 29 | 29 | 29 | 13 | 21 |
| Sharpshooters (SS) | 18 | 20 | 18 | 36 | 36 | 36 | 20 | 20 | 20 | 20 | 20 | 20 | 7 | 14 |
| Engineers (Eng) | 10 | 11 | 10 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 1 | 7 |
| Ironclads (Iron) | 24 | 27 | 24 | 27 | 27 | 27 | 27 | 27 | 27 | 27 | 27 | 27 | 18 | 29 |
| Gunboats (Gun) | 19 | 22 | 19 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 13 | 23 |

### Worked examples

With average luck.

| Attack | What counts | Calculation | Damage |
| --- | --- | --- | --- |
| Infantry on infantry | With the bayonet, on a road, without cover | (35 - 0) × (1 - 2 / 10) = 28 | 28 |
| Infantry on infantry | With muskets, 2 tiles away, in open fields (1 star) | (25 - 0) × (1 - 2 / 10) × (1 - 1 / 10) = 18 | 18 |
| Infantry on infantry | The attacker has 55 health left: 60% power. The target is in woods (2 stars) | (25 - 0) × (1 - 2 / 10) × 0.6 × (1 - 2 / 10) = 9.6 | 10 |
| Artillery on infantry | In open fields (1 star) | (37 - 0) × (1 - 2 / 10) × (1 - 1 / 10) = 26.64 | 27 |
| Cavalry on artillery | A charge (+25%), in open fields, whose star is no use against sabers | (27 - 0) × (1 - 1 / 10) × 1.5 × 1.25 = 45.56 | 46 |
| Sharpshooters on artillery | The guns are on a hill (3 stars) | (22 - 0) × (1 - 1 / 10) × 1.8 × (1 - 3 / 10) = 24.95 | 25 |
| Infantry on ironclads | Rifles against iron | (25 - 10) × (1 - 4 / 10) = 9 | 9 |

### Green and veteran units

| Battle | Veterans | Green |
| --- | --- | --- |
| First Bull Run | – | everybody else (−1) |
| Wilson's Creek | U.S. Regulars (Steele) (+2); U.S. Regulars (Plummer) (+2) | everybody else (−1) |
| Shiloh | – | 1st Brigade (McDowell) (−1); 4th Brigade (Buckland) (−1); 3rd Brigade (Hildebrand) (−1); 1st Brigade (Peabody) (−1); 2nd Brigade (Miller) (−1); 2nd Brigade (Stuart) (−1); 1st Brigade (Gladden) (−1); 2nd Brigade (Chalmers) (−1); 3rd Brigade (Jackson) (−1); 2nd Brigade (Anderson) (−1); 1st Brigade (Gibson) (−1); 3rd Brigade (Pond) (−1) |
| Seven Pines | Texas Brigade (Hood) (+2); Irish Brigade (Meagher) (+2) | Casey's 3rd Brigade (Palmer) (−1); Casey's 2nd Brigade (Wessells) (−1); Casey's 1st Brigade (Naglee) (−1) |
| Gaines's Mill | Sykes's 3rd Brigade (Warren) (+1); Sykes's 2nd Brigade (Chapman) (+2); Sykes's 1st Brigade (Buchanan) (+2); Irish Brigade (Meagher) (+2); Whiting's Texas Brigade (Hood) (+2); Stonewall Brigade (Winder) (+2) | – |
| Malvern Hill | Sykes's 3rd Brigade (Warren) (+1); Sykes's 1st Brigade (Buchanan) (+2); Sykes's 2nd Brigade (Lovell) (+2); Irish Brigade (Meagher) (+2); Stonewall Brigade (Winder) (+2) | – |
| Second Bull Run | Black Hat Brigade (Gibbon) (+2); Stonewall Brigade (Baylor) (+2); Texas Brigade (Wofford) (+2); Regulars (Buchanan) (+2); Regulars (Chapman) (+2); Zouaves (Warren) (+1) | – |
| Chantilly | Stonewall Brigade (Grigsby) (+2) | – |
| Antietam | Iron Brigade (Gibbon) (+2); Louisiana Tigers (Hays) (+2); Stonewall Brigade (Grigsby) (+2); Texas Brigade (Wofford) (+2); Irish Brigade (Meagher) (+2) | 1st Brigade (Crawford) (−1); 3rd Brigade (Weber) (−1) |
| Perryville | – | Jackson's 33rd Brigade (Terrill) (−1); Jackson's 34th Brigade (Webster) (−1) |
| Fredericksburg | Irish Brigade (+2); Texas Brigade (Robertson) (+2); Stonewall Brigade (Paxton) (+2); Iron Brigade (Meredith) (+2) | Humphreys's 1st Brigade (Tyler) (−1); Humphreys's 2nd Brigade (Allabach) (−1) |
| Stones River | Rousseau's Regulars (Shepherd) (+2); Breckinridge's Orphan Brigade (Hanson) (+2) | – |
| Chancellorsville | Stonewall Brigade (Paxton) (+2) | – |
| Gettysburg | Iron Brigade (Meredith) (+2); Irish Brigade (Kelly) (+2); U.S. Regulars (Day) (+2); Louisiana Tigers (Hays) (+2); Texas Brigade (Robertson) (+2) | – |
| Williamsport | – | W. F. Smith's Militia (−2) |
| Chickamauga | U.S. Regulars (King) (+2); Lightning Brigade (Wilder) (+2); Texas Brigade (Robertson) (+2); Orphan Brigade (Helm) (+2) | – |
| Chattanooga | Texas Brigade (Smith) (+1) | – |
| Olustee | – | 8th U.S. Colored Troops (−1) |
| The Wilderness | Iron Brigade (Cutler) (+1); Vermont Brigade (Grant) (+2); Stonewall Brigade (Walker) (+2); Laurel Brigade (Rosser) (+1); Michigan Brigade (Custer) (+1); Texas Brigade (Gregg) (+2) | – |
| Spotsylvania | Wadsworth's Iron Brigade (Cutler) (+1); Getty's Vermont Brigade (L. Grant) (+2); Field's Texas Brigade (Gregg) (+2); Stonewall Brigade (Walker) (+2) | – |
| New Market | VMI Cadets (+1) | – |
| Resaca | – | Hovey's Recruits (McQuiston) (−1); Hovey's Recruits (Swaine) (−1) |
| Cold Harbor | Torbert's Michigan Brigade (Custer) (+1); Neill's Vermont Brigade (L. Grant) (+2); Barlow's Irish Brigade (Byrnes) (+1) | – |
| Petersburg | – | Archer's Militia (−3) |
| Monocacy | – | 144th and 149th Ohio, Hundred Days Men (−2); 11th Maryland, Hundred Days Men (−2) |
| Atlanta | Orphan Brigade (Lewis) (+2); Govan's Arkansans (+1); Lowrey's Brigade (+1); Granbury's Texans (Smith) (+1) | Georgia Militia (Smith) (−3) |
| The Crater | – | Ferrero's 1st Brigade, U.S.C.T. (Sigfried) (−1); Ferrero's 2nd Brigade, U.S.C.T. (H. Thomas) (−1) |
| Jonesborough | The Regulars (Edie) (+2); Granbury's Texans (+1); The Orphan Brigade (Lewis) (+2) | – |
| Third Winchester | Getty's Vermonters (Warner) (+2) | – |
| Cedar Creek | Vermont Brigade (+2); Michigan Brigade (Kidd) (+1) | – |
| Westport | The Iron Brigade (Thompson) (+1) | Dietzler's Kansas Militia (−2); Grant's Topeka Militia (−2); Tyler's Recruits, mostly unarmed (−2) |
| Franklin | Cleburne's Division (Govan) (+1); Cleburne's Texans (Granbury) (+1); Cleburne's Division (Lowrey) (+1); French's Missourians (Cockrell) (+1) | – |
| Nashville | Granbury's Texans (Broughton) (+1) | 1st Colored Brigade (Morgan) (−1); 2nd Colored Brigade (Thompson) (−1) |
| Bentonville | – | N.C. Junior Reserves (−3) |
| Five Forks | Michigan Brigade (Stagg) (+1); Iron Brigade (Kellogg) (+1) | – |
| Sailor's Creek | Michigan Brigade (Stagg) (+1); Miles's Irish Brigade (Nugent) (+1) | – |

A brigade goes by its name without its commander's, so the Iron Brigade is the same under Gibbon and under Meredith, unless a battle says otherwise.

## 15. The ground

The ground does the same in every war: the same cover, and the same cost for whoever goes on foot, on horseback, with guns or with wagons. Only its names differ, so each war has a table with its own, for its own units. An open field's star counts [only against shots](#damage), and so the tables say.

### Terrain table

| Terrain | Cover | Nerve | Inf, Dis, SS, Sig | Cav | Art, HA, Mor, Amb | Civ | Wag | Eng | Iron | Gun |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Fields | ★ shots | – | 1 | 1 | 1 | 1 | 1 | 1 | – | – |
| Road | – | – | 1 | 1 | 1 | 1 | 1 | 1 | – | – |
| Railroad | – | – | 1 | 1 | 1 | 1 | 1 | 1 | – | – |
| Woods | ★★ | – | 1 | 2 | 2 | 1 | 2 | 1 | – | – |
| Hill | ★★★ | – | 2 | 2 | 2 | 2 | 2 | 2 | – | – |
| Creek | – | – | – | – | – | – | – | – | – | – |
| Deep water | – | – | – | – | – | – | – | – | 1 | 1 |
| Torpedoes | – | – | – | – | – | – | – | – | 2 | 2 |
| Chain of hulks | – | – | – | – | – | – | – | – | – | 4 |
| Ford | – | – | 2 | 2 | 3 | 2 | 3 | 2 | – | – |
| Bridge | – | – | 1 | 1 | 1 | 1 | 1 | 1 | – | – |
| Farmhouse | ★★ | +1 | 1 | 1 | 1 | 1 | 1 | 1 | – | – |
| Village | ★★★ | +1 | 1 | 1 | 1 | 1 | 1 | 1 | – | – |
| Sunken road | ★★★ | – | 1 | 1 | 1 | 1 | 1 | 1 | – | – |
| Fort wall | ★★★ | – | 1 | 2 | 2 | 1 | 2 | 1 | – | – |
| Earthworks | ★★★ | – | 1 | 2 | 2 | 1 | 2 | 1 | – | – |
| Crater | -💀💀💀 | – | 3 | – | – | – | – | 3 | – | – |
| Ditch | -💀💀💀 | – | 2 | – | – | – | – | 2 | – | – |
| Standing corn | ★★ | – | 1 | 2 | 2 | 1 | 2 | 1 | – | – |
| Trampled corn | – | – | 1 | 1 | 1 | 1 | 1 | 1 | – | – |
| Burnt woods | – | – | 1 | 1 | 1 | 1 | 1 | 1 | – | – |
| Ruins | – | – | 1 | 1 | 1 | 1 | 1 | 1 | – | – |
| Spiked logs | -💀💀 | – | 2 | – | – | 2 | – | 1 | – | – |
| Stumps and wire | -💀 | – | 2 | – | – | 2 | – | 1 | – | – |
| Deep mud | – | – | 2 | 3 | 3 | 2 | – | 2 | – | – |
| Cliff | – | – | – | – | – | – | – | – | – | – |
| Mountain | – | – | – | – | – | – | – | – | – | – |
| Boulders | ★★★ | – | 2 | – | – | 2 | – | 2 | – | – |
| Ravine | ★★ | – | 2 | – | – | 2 | – | 2 | – | – |
| Swamp | – | – | 3 | – | – | 3 | – | 3 | – | – |
| City wall | ★★★ | +1 | – | – | – | – | – | – | – | – |
| Breach | ★ | – | 2 | – | – | 2 | – | 2 | – | – |
| Objective | ★★★ | – | 1 | 1 | 1 | 1 | 1 | 1 | – | – |

Each ★ is a star of cover ([damage](#damage)). [Rifle pits](#rifle-pits) add one to the tile they are dug in, up to ★★★, and theirs counts against everything. Each 💀 after a minus is the opposite: a unit there is hit 10% harder. – under a unit means that it cannot go there. The letters are those of the [damage tables](#damage-table-melee).

A **chain of hulks** is a row of old ships, stripped and anchored across a river to hold up a heavy chain that keeps ships out. A gunboat can shove through it, slowly. Only New Orleans has one.

**Standing corn** is higher than a man. As soon as a unit in it loses any health to an attack, or to the fire that comes back when it attacks, the bullets have cut the corn on that tile down, and it is trampled corn for the rest of the battle. That hit itself still has the corn as cover. Only Antietam has any.

## 16. Special units

### Engineers

Work takes a whole turn: only an engineer that has not moved can do it.

- **Lay bridge** on a free creek or deep water tile next to them.
- **Burn bridge** next to them, if nobody is on it.
- **Spiked Logs** on a free tile of field or road next to them. Men on foot push through slowly and are hit harder there; horses, guns and wagons cannot cross.
- **Clear logs**, on their own tile or one next to it, whoever set them. The ground is as it was before.
- **Dig in**, on their own tile or one next to it: earthworks, in fields, woods or on a road.

### Rifle pits

Infantry can **Dig rifle pits** where it stands, in fields, corn, woods or on a road. It takes the whole turn: the unit must not have moved or done anything else, and no enemy that can fight may be next to it.

- The tile has 1 star of cover more for the rest of the battle, for whoever stands on it, the enemy too.
- No tile has more than ★★★. Woods with rifle pits have ★★★, and rifle pits cannot be dug twice on the same tile.
- Rifle pits are not earthworks: troops in them have nothing more for firing back, and make nerve checks when they are hit.
- Where infantry can dig earthworks (Cold Harbor, from turn 6), it digs those instead. Earthworks dug on a tile with rifle pits take their place.
- There are none in the tutorial.

### Signal corps

On a hill or in a fort they watch the fall of the shot. Guns hit a target 15% harder if it is within 4 tiles of a friendly Signal Corps unit there. They cannot fight.

### Ambulances

An ambulance may move and then tend a unit beside it, which gives back up to 20 health, never above what the unit began the battle with. Over the battle its supplies can give back 15% of the health its army has brought to the field so far, reinforcements included as they arrive. The unit must not have attacked this turn, nor been tended in it by another ambulance, and both are then done. Ships, and units that do not fight, cannot be tended.

### Ships

- Only enemy ships are at risk from torpedoes. One that stops on them has 1 chance in 5 of striking a torpedo, which costs it 80 health.
- A ram hits 2 times as hard when it attacks a ship right beside it on its own turn. Some rams have no guns, and can attack nothing else than what is beside them.
- Mortar boats fire 3 to 7 tiles, only at targets on land, and do not move.

### The mine (the Crater)

Engineers on the marked tile can set it off, once. Whoever stands on the mine loses 90 health, whoever is beside it 25, and enemies within 3 tiles are stunned: they cannot fire back, and miss their next turn. It leaves a crater. A battle can send units somewhere the moment its mine goes off, whoever leads them ([the battles](#18-the-battles)): they do nothing more that turn.

### Fires (Fort Sumter)

Hot shot can set the barracks alight. Infantry and engineers of the fort can put out a fire on their tile or next to it, after moving. If three or more are still burning when the fort's own turn ends, one more tile of the barracks catches fire. In the rain the barracks cannot catch fire, and fires there do not spread.

## 17. Famous commanders

| Commander | Side | Known for | Their units | Stand firm |
| --- | --- | --- | --- | --- |
| Winfield Scott Hancock | Union | Hancock the Superb | -15% damage taken | – |
| John Buford | Union | Held the high ground | -15% damage taken | – |
| Joshua L. Chamberlain | Union | Little Round Top | -15% damage taken | yes |
| George H. Thomas | Union | Rock of Chickamauga | -15% damage taken | yes |
| John Gibbon | Union | Iron Brigade | -15% damage taken | – |
| Philip Sheridan | Union | Little Phil | +15% damage dealt | – |
| George A. Custer | Union | Boy General | +15% damage dealt | – |
| John T. Wilder | Union | Lightning Brigade | +15% damage dealt | – |
| Emory Upton | Union | Upton's column | +15% damage dealt | – |
| Thomas Francis Meagher | Union | Irish Brigade | +15% damage dealt | – |
| Emerson Opdycke | Union | Tigers | +15% damage dealt | – |
| William T. Sherman | Union | Uncle Billy | +1 move | – |
| John F. Reynolds | Union | Rode to the guns | +1 move | – |
| James Wilson | Union | Wilson's raiders | +1 move | – |
| Henry J. Hunt | Union | Master of the guns | +1 artillery range | – |
| Thomas "Stonewall" Jackson | Confederate | Foot cavalry | +1 move | yes |
| J. E. B. Stuart | Confederate | Jeb Stuart's ride | +1 move | – |
| Joseph Wheeler | Confederate | Fightin' Joe | +1 move | – |
| James Longstreet | Confederate | Old War Horse | -15% damage taken | – |
| Patrick Cleburne | Confederate | Stonewall of the West | -15% damage taken | yes |
| Nathan Bedford Forrest | Confederate | Get there first | +1 move | – |
| John Bell Hood | Confederate | Texas Brigade | +15% damage dealt | – |
| A. P. Hill | Confederate | Light Division | +1 move | – |
| John B. Gordon | Confederate | Gordon's dawn attack | +15% damage dealt | – |
| George Pickett | Confederate | Pickett's Charge | +15% damage dealt | – |
| Lewis Armistead | Confederate | Hat on his sword | +15% damage dealt | – |
| Robert E. Lee | Confederate | Marse Robert | +15% damage dealt | – |
| William Mahone | Confederate | Hero of the Crater | +15% damage dealt | – |
| E. Porter Alexander | Confederate | Chief of artillery | +1 artillery range | – |
| William Pegram | Confederate | Boy gunner | +1 artillery range | – |

## 18. The battles

First: who moves first, U for the Union and C for the Confederates.

| Battle | First | Turns | Time runs out | Union breaks below | Confederates break below | Goals |
| --- | --- | --- | --- | --- | --- | --- |
| Fort Sumter | C | 10 | Union | 35% | 30% | Union: keep fewer than 5 fires burning |
| First Bull Run | U | 14 | Confederates | 20% | 20% | Union: take Henry House Hill or Manassas Junction (300 points) |
| Wilson's Creek | U | 14 | Union | 20% | 20% | Union: take Price's headquarters; Confederates: take Bloody Hill |
| Fort Henry | U | 12 | Confederates | 20% | 20% | Confederates: get 6 units off the map (The garrison of Fort Henry); Confederates: keep Fort Henry's guns |
| Fort Donelson | C | 14 | Union | 20% | 20% | Union: take Fort Donelson; Confederates: take Forge Road |
| Pea Ridge | C | 12 | whoever holds it | 20% | 20% | Both: hold Elkhorn Tavern at the end |
| Hampton Roads | C | 12 | Union | 20% | 20% | Union: keep USS Minnesota |
| Glorieta Pass | U | 13 | Union | 20% | 20% | Confederates: take Kozlowski's Ranch; Confederates: lose fewer than 4 wagons |
| Island No. 10 | U | 20 | Confederates | 20% | never | Union: take Tiptonville |
| Shiloh | C | 14 | Union | 20% | 20% | Confederates: take Pittsburg Landing |
| New Orleans | U | 12 | Confederates | never | never | Union: get 7 units off the map (Farragut's fleet) |
| Plum Point Bend | C | 10 | Union | 20% | 20% | Union: keep USS Cincinnati |
| First Winchester | C | 10 | Confederates | 20% | 20% | Union: get 4 units off the map (Banks's wagons) |
| Seven Pines | C | 13 | Union | 20% | 20% | Confederates: hold Seven Pines and Fair Oaks Station |
| Memphis | U | 12 | Confederates | 20% | 20% | Break the enemy army |
| Gaines's Mill | C | 14 | Union | never | 20% | Union: take Gaines's Mill; Confederates: take Turkey Hill |
| Malvern Hill | C | 12 | whoever holds it | 20% | 20% | Both: hold The crest at the end |
| Second Bull Run | C | 15 | Union | 20% | 20% | Union: take Deep Cut; Confederates: take Henry Hill |
| Chantilly | U | 11 | whoever holds it | 20% | 20% | Both: hold The Ox Road at the end |
| Antietam | U | 16 | Confederates | 20% | 20% | Union: take Sharpsburg |
| Iuka | U | 11 | Union | 20% | 20% | Confederates: get 4 units off the map (Price's wagons) |
| Corinth | C | 14 | Union | 20% | 20% | Confederates: take Corinth |
| Perryville | C | 14 | Union | 20% | 20% | Union: take Perryville; Confederates: take Dixville Crossroads |
| Prairie Grove | U | 12 | Confederates | 20% | 20% | Union: take the Borden house; Confederates: take the ford |
| Fredericksburg | U | 18 | Confederates | 20% | 20% | Union: take Marye's Heights (300 points) or Prospect Hill |
| Stones River | C | 14 | Union | 20% | 20% | Union: take Murfreesboro; Confederates: take Nashville Pike |
| Galveston | C | 10 | Union | 20% | 20% | Confederates: take Kuhn's Wharf |
| Chancellorsville | U | 17 | Union | 20% | 20% | Confederates: take Chancellorsville |
| Champion Hill | U | 15 | Confederates | 20% | 20% | Union: take Baker's Creek bridge |
| Vicksburg | U | 13 | Confederates | 20% | 20% | Union: take Vicksburg or The depot |
| Port Hudson | U | 14 | Confederates | 20% | 20% | Union: take Commissary Hill or Port Hudson |
| Brandy Station | U | 14 | whoever holds it | never | never | Both: hold Fleetwood Hill at the end |
| Gettysburg | C | 17 | Union | 20% | 20% | Confederates: take Cemetery Hill |
| Williamsport | C | 15 | Union | never | 20% | Confederates: get 4 of 12 units off the map (The guns and the main body) |
| Fort Wagner | U | 12 | Confederates | 20% | never | Union: take Battery Wagner |
| Chickamauga | U | 17 | Union | 20% | 20% | Confederates: take Snodgrass Hill |
| Chattanooga | U | 14 | Confederates | 20% | 20% | Union: hold Bragg's headquarters and Cravens house |
| Fort Sanders | C | 11 | Union | 20% | 20% | Confederates: take Fort Sanders |
| Olustee | U | 11 | whoever holds it | 20% | 20% | Both: hold The old field at the end |
| The Wilderness | U | 16 | Union | 20% | 20% | Union: take Lee's headquarters; Confederates: take Brock Road crossroads |
| Spotsylvania | U | 14 | Confederates | 20% | 20% | Union: take Spotsylvania Court House; Confederates: take Piney Branch Church |
| New Market | C | 12 | Union | 20% | 20% | Confederates: take Bushong's Hill |
| Resaca | U | 12 | Confederates | 20% | 20% | Union: take Corput's battery; Confederates: take the hill by the railroad |
| Cold Harbor | C | 15 | Confederates | 20% | 20% | Union: take New Cold Harbor; Confederates: take Old Cold Harbor |
| Petersburg | U | 12 | Confederates | 20% | 20% | Union: take the courthouse |
| Kennesaw Mountain | U | 13 | Confederates | 20% | 20% | Union: take Pigeon Hill or Cheatham Hill |
| Monocacy | C | 12 | Union | 20% | 20% | Confederates: take the Washington road |
| Atlanta | C | 16 | Union | 20% | 20% | Confederates: take Bald Hill |
| The Crater | U | 12 | Confederates | 20% | 20% | Union: take Blandford Church |
| Mobile Bay | U | 12 | Confederates | 20% | never | Confederates: keep CSS Tennessee |
| Jonesborough | U | 10 | Confederates | 20% | 20% | Union: take the angle |
| Third Winchester | U | 11 | Confederates | 20% | 20% | Union: take the redoubt |
| Cedar Creek | C | 16 | Union | 20% | 20% | Confederates: take Sheridan's line |
| Westport | U | 11 | Confederates | 20% | 20% | Union: take the crossroads; Confederates: take Westport |
| Franklin | C | 14 | Union | 20% | 20% | Union: take Winstead Hill; Confederates: take Carter House |
| Nashville | U | 14 | Confederates | 20% | 20% | Union: take Shy's Hill; Confederates: take Fort Negley |
| Second Fort Fisher | U | 12 | Confederates | 20% | 20% | Union: take the magazine |
| Bentonville | U | 12 | whoever holds it | 20% | 20% | Both: hold the Morris farm at the end |
| Five Forks | U | 14 | Confederates | 20% | 20% | Union: take Five Forks |
| Sailor's Creek | C | 12 | Union | 20% | 20% | Confederates: get 7 units off the map (Lee's rear guard) |
| Appomattox Court House | C | 9 | Union | 20% | 20% | Confederates: take the crossroads; Confederates: get 6 units off the map (Part of Lee's army) |

### Conditions of single battles

The storms at Chantilly and New Market break on their turn whatever the weather would otherwise be, and it does not rain there before. They last to the end. So do the fog at Appomattox Court House and Fort Sanders until it lifts. At Fort Sumter the weather is always the real one from turn 5 to 7: rain, a thunderstorm in the night, and a clear morning. In dry woods it rains less than a third as often as elsewhere.

| Battle | What is different |
| --- | --- |
| Fort Sumter | Dark until turn 1: fire from more than 1 tile away does 40% less. Night on turn 6: fire from more than 1 tile away does 40% less. The rain on turn 5 puts out the fires in the barracks. The weather is settled: rain on turn 5, thunderstorm on turn 6, clear on turn 7. The guns of the Union have powder for 24 shots between them |
| First Bull Run | Both armies are raw: every unit without a quality of its own is −1 |
| Wilson's Creek | Both armies are raw: every unit without a quality of its own is −1 |
| Fort Henry | The Union cannot break while reinforcements are still to come |
| Fort Donelson | The Union cannot break while reinforcements are still to come |
| Pea Ridge | Night on turn 7: fire from more than 1 tile away does 40% less |
| Hampton Roads | Night on turn 6: fire from more than 1 tile away does 40% less. A battle of ships: ships count toward when a side breaks |
| Glorieta Pass | The Union cannot break while reinforcements are still to come |
| Island No. 10 | Dark until turn 5: fire from more than 1 tile away does 40% less. Night on turns 7, 9, 16 and 17: fire from more than 1 tile away does 40% less. The Union cannot break while reinforcements are still to come |
| Shiloh | The woods are dry, and can catch fire |
| New Orleans | Dark until turn 6: fire from more than 1 tile away does 50% less. Current: a step west costs ships 1 more. A battle of ships: ships count toward when a side breaks |
| Plum Point Bend | Current: a step west costs ships 1 more. A battle of ships: ships count toward when a side breaks. The Union cannot break while reinforcements are still to come |
| First Winchester | Fog until turn 3: fire from more than 1 tile away does 40% less |
| Seven Pines | Night on turn 8: fire from more than 1 tile away does 40% less. The Confederates have to hold all their places at once |
| Memphis | A battle of ships: ships count toward when a side breaks |
| Gaines's Mill | A bayonet charge on turns 10 to 12, by Whiting's Texas Brigade (Hood) and Whiting's 3rd Brigade (Law): 1 tile farther, 25% more damage to the next tile, and no return fire from there. The Confederates cannot break while reinforcements are still to come |
| Malvern Hill | Night on turns 10 to 12: fire from more than 1 tile away does 40% less. 2 ships can fire over the hill, 7 tiles far, for 25% less. Neither side can break while reinforcements are still to come |
| Second Bull Run | Night on turn 2: fire from more than 1 tile away does 40% less. 4 Confederate units are out of cartridges on turns 11 to 12 and throw rocks: they fight only what is beside them, for 50% less. Neither side can break while reinforcements are still to come. The Union can break while every objective it has to keep is at 200/200 |
| Chantilly | Night on turn 11: fire from more than 1 tile away does 40% less. Rain from turn 4: fire from more than 1 tile away does 40% less |
| Antietam | The Confederates cannot break while reinforcements are still to come |
| Iuka | Night on turns 6 to 10: fire from more than 1 tile away does 40% less |
| Perryville | Night on turns 13 and 14: fire from more than 1 tile away does 40% less. The Union cannot break while reinforcements are still to come |
| Prairie Grove | Night on turn 12: fire from more than 1 tile away does 40% less. The Union cannot break while reinforcements are still to come |
| Fredericksburg | Night on turns 1 and 18: fire from more than 1 tile away does 40% less. The Union cannot break while reinforcements are still to come |
| Chancellorsville | Night on turns 8 and 9: fire from more than 1 tile away does 40% less. Rifle pits are dug on 13 tiles before the battle. 1st Brigade (von Gilsa), 2nd Brigade (McLean), 1st Brigade (Schimmelfennig), 2nd Brigade (Krzyzanowski) take no orders before turn 6, and cannot fire back when attacked on turns 5 and 6. The woods are dry, and can catch fire. The Confederates cannot break while reinforcements are still to come. The Union can break while every objective it has to keep is at 200/200 |
| Champion Hill | Night on turn 15: fire from more than 1 tile away does 40% less. The Union cannot break while reinforcements are still to come |
| Port Hudson | Night on turn 14: fire from more than 1 tile away does 40% less |
| Gettysburg | Moved forward by General Sickles without orders, 1st Brigade (Graham), 1st Brigade (Carr) and 2nd Brigade (Ward) take no other orders on turns 7 and 8, and march there by themselves when the Union turn ends, until they have arrived. A great cannonade on turns 12 and 13: Confederate artillery and horse artillery reaches 1 tile farther, and every hit stuns. A bayonet charge on turns 9 and 10, by 3rd Brigade (Vincent): 1 tile farther, 25% more damage to the next tile, and no return fire from there. A bayonet charge on turns 13 and 14, by Garnett's Brigade and Kemper's Brigade and Armistead's Brigade: 1 tile farther, 25% more damage to the next tile, and no return fire from there. Neither side can break while reinforcements are still to come. The Confederates cannot break before turn 15 |
| Williamsport | Night on turns 11 to 13: fire from more than 1 tile away does 40% less. A ferry takes 1 unit over, and is back 3 turns later. The river falls on turn 12: 6 tiles of it become a ford |
| Fort Wagner | Dusk until turn 12: fire from more than 1 tile away does 50% less. The Union cannot break while reinforcements are still to come |
| Chickamauga | Night on turns 7 and 14 to 17: fire from more than 1 tile away does 40% less. Ordered to the Kelly field by General Rosecrans, 3rd Brigade (Harker) and 1st Brigade (Buell) take no other orders on turns 10 and 11, and march there by themselves when the Union turn ends, until they have arrived |
| Chattanooga | Night on turn 14: fire from more than 1 tile away does 40% less. The Union has to hold all their places at once |
| Fort Sanders | Dark until turn 3: fire from more than 1 tile away does 40% less. The Confederates cannot break while reinforcements are still to come |
| Olustee | Night on turn 11: fire from more than 1 tile away does 40% less |
| The Wilderness | Night on turn 7: fire from more than 1 tile away does 40% less. A bayonet charge on turns 11 and 12, by Mahone's Virginians and Wofford's Georgians and Anderson's Georgians: 1 tile farther, 25% more damage to the next tile, and no return fire from there. The woods are dry, and can catch fire. Neither side can break while reinforcements are still to come. The Union can break while every objective it has to keep is at 200/200 |
| Spotsylvania | Night on turn 14: fire from more than 1 tile away does 40% less. Second Corps Guns (Page) cannot fire on turns 5 to 7. A bayonet charge on turns 5 and 6, by Wright's 2nd Brigade (Upton): 1 tile farther, 25% more damage to the next tile, and no return fire from there. A bayonet charge on turns 7 and 8, by Barlow's 1st Brigade (Miles) and Barlow's 4th Brigade (Brooke): 1 tile farther, 25% more damage to the next tile, and no return fire from there. A bayonet charge on turns 8 and 9, by Gordon's Georgians (Evans) and Gordon's Virginians (Hoffman): 1 tile farther, 25% more damage to the next tile, and no return fire from there. The Union cannot break while reinforcements are still to come |
| New Market | Rain from turn 5: fire from more than 1 tile away does 20% less. The Union cannot break while reinforcements are still to come |
| Resaca | Night on turn 12: fire from more than 1 tile away does 40% less |
| Cold Harbor | Night on turns 5 and 15: fire from more than 1 tile away does 40% less. From turn 6 infantry of both sides can dig earthworks where it stands, as engineers do. The Union cannot break while reinforcements are still to come |
| Petersburg | Night on turns 8 to 12: fire from more than 1 tile away does 40% less. The Confederates cannot break while reinforcements are still to come |
| Kennesaw Mountain | Night on turn 13: fire from more than 1 tile away does 40% less. The Union cannot break while reinforcements are still to come |
| Atlanta | Night on turns 14 to 16: fire from more than 1 tile away does 40% less. The Confederates cannot break while reinforcements are still to come |
| The Crater | Sent into the crater with no word to go around it, Ledlie's 2nd Brigade (Marshall) and Ledlie's 1st Brigade (Bartlett) take no other orders on the turn the mine goes off and the 2 after it, and march there by themselves when the Union turn ends, until they have arrived. The Confederates cannot break while reinforcements are still to come |
| Mobile Bay | The Confederates laid the torpedoes. A battle of ships: ships count toward when a side breaks |
| Jonesborough | The Union cannot break while reinforcements are still to come |
| Third Winchester | Neither side can break while reinforcements are still to come |
| Franklin | Night on turns 8 to 14: fire from more than 1 tile away does 40% less. The Confederates cannot break while reinforcements are still to come |
| Second Fort Fisher | Night on turns 6 to 12: fire from more than 1 tile away does 40% less. The Union cannot break while reinforcements are still to come |
| Bentonville | Night on turns 11 and 12: fire from more than 1 tile away does 40% less. Neither side can break while reinforcements are still to come |
| Five Forks | Night on turn 5: fire from more than 1 tile away does 40% less. Nobody commands the Confederates on turns 10 to 12: every unit of theirs goes 1 tile less, but at least 1, and George Pickett and Fitzhugh Lee give no advantage. The Union cannot break while reinforcements are still to come |
| Sailor's Creek | Night on turn 12: fire from more than 1 tile away does 40% less. Neither side can break while reinforcements are still to come |
| Appomattox Court House | Fog until turn 2: fire from more than 1 tile away does 40% less. The Union cannot break while reinforcements are still to come |

### Weather of the battles

How likely each kind of weather is on an average turn, from the days of rain and snow and the hours of sunshine there in that month, 1991 to 2020. How much of a wet day it rains, and how often there is thunder and fog, are estimates. The storms of Chantilly and New Market, and the fog of two others, are not counted.

| Battle | Near | Clear | Cloudy | Fog | Rain | Thunderstorm | Torrential rain | Snowfall |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Fort Sumter | Charleston | 63% | 26% | 4% | 5% | 2% | 1% | 0% |
| First Bull Run | Washington | 56% | 34% | <1% | 3% | 6% | 1% | 0% |
| Wilson's Creek | Springfield | 61% | 26% | 5% | 5% | 2% | 1% | 0% |
| Fort Henry | Nashville | 51% | 38% | <1% | 7% | <1% | 1% | 2% |
| Fort Donelson | Nashville | 48% | 36% | 6% | 0% | 0% | 0% | 10% |
| Pea Ridge | Fort Smith | 51% | 37% | 2% | 7% | 1% | 1% | <1% |
| Hampton Roads | Richmond | 55% | 32% | 3% | 8% | 1% | 1% | 1% |
| Glorieta Pass | Santa Fe | 78% | 18% | <1% | 2% | <1% | <1% | 1% |
| Island No. 10 | Memphis | 57% | 31% | 4% | 7% | 2% | 1% | 0% |
| Shiloh | Memphis | 62% | 33% | 2% | 2% | 1% | <1% | 0% |
| New Orleans | New Orleans | 54% | 29% | 11% | 5% | 1% | 1% | 0% |
| Plum Point Bend | Memphis | 59% | 26% | 5% | 7% | 2% | 1% | 0% |
| First Winchester | Washington | 51% | 35% | 4% | 8% | 2% | 1% | 0% |
| Seven Pines | Richmond | 58% | 31% | 1% | 5% | 4% | 1% | 0% |
| Memphis | Memphis | 64% | 22% | 6% | 5% | 2% | 1% | 0% |
| Gaines's Mill | Richmond | 62% | 28% | <1% | 2% | 7% | 1% | 0% |
| Malvern Hill | Richmond | 59% | 29% | 1% | 1% | 8% | 1% | 0% |
| Second Bull Run | Washington | 56% | 34% | 1% | 2% | 5% | 1% | 0% |
| Chantilly | Washington | 55% | 36% | 1% | 4% | 3% | 1% | 0% |
| Antietam | Washington | 53% | 35% | 4% | 5% | 2% | 1% | 0% |
| Iuka | Memphis | 61% | 29% | 4% | 4% | 2% | 1% | 0% |
| Corinth | Memphis | 64% | 27% | 2% | 6% | 1% | <1% | 0% |
| Perryville | Lexington | 56% | 35% | 1% | 7% | 1% | 1% | 0% |
| Prairie Grove | Fort Smith | 47% | 45% | 1% | 6% | <1% | <1% | <1% |
| Fredericksburg | Washington | 39% | 48% | 4% | 7% | <1% | 1% | 1% |
| Stones River | Nashville | 41% | 41% | 7% | 9% | <1% | 1% | <1% |
| Galveston | Galveston | 34% | 43% | 15% | 8% | <1% | 1% | 0% |
| Chancellorsville | Richmond | 62% | 34% | 1% | 2% | 1% | <1% | 0% |
| Champion Hill | Jackson | 59% | 32% | 1% | 4% | 3% | 1% | 0% |
| Vicksburg | Jackson | 60% | 32% | <1% | 4% | 3% | 1% | 0% |
| Port Hudson | New Orleans | 60% | 31% | 2% | 4% | 3% | 1% | 0% |
| Brandy Station | Washington | 57% | 32% | 2% | 4% | 4% | 1% | 0% |
| Gettysburg | Harrisburg | 60% | 28% | 1% | 3% | 7% | 1% | 0% |
| Williamsport | Washington | 55% | 33% | 2% | 4% | 5% | 1% | 0% |
| Fort Wagner | Charleston | 57% | 29% | 2% | 6% | 5% | 1% | 0% |
| Chickamauga | Chattanooga | 56% | 36% | 1% | 4% | 2% | 1% | 0% |
| Chattanooga | Chattanooga | 45% | 43% | 3% | 7% | 1% | 1% | 0% |
| Fort Sanders | Knoxville | 35% | 37% | 19% | 0% | 0% | 0% | 9% |
| Olustee | Jacksonville | 57% | 35% | <1% | 6% | <1% | <1% | 0% |
| The Wilderness | Richmond | 61% | 33% | 3% | 2% | 1% | <1% | 0% |
| Spotsylvania | Richmond | 57% | 31% | 2% | 6% | 3% | 1% | 0% |
| New Market | Washington | 53% | 37% | <1% | 5% | 5% | 1% | 0% |
| Resaca | Chattanooga | 57% | 32% | <1% | 3% | 5% | 1% | 0% |
| Cold Harbor | Richmond | 60% | 27% | 3% | 4% | 4% | 1% | 0% |
| Petersburg | Richmond | 61% | 28% | 1% | 3% | 6% | 1% | 0% |
| Kennesaw Mountain | Atlanta | 59% | 30% | <1% | 5% | 4% | 1% | 0% |
| Monocacy | Washington | 56% | 34% | <1% | 3% | 6% | 1% | 0% |
| Atlanta | Atlanta | 56% | 33% | 1% | 2% | 8% | 1% | 0% |
| The Crater | Richmond | 58% | 29% | 2% | 6% | 4% | 1% | 0% |
| Mobile Bay | Mobile | 51% | 31% | 5% | 8% | 4% | 1% | 0% |
| Jonesborough | Atlanta | 57% | 36% | <1% | 3% | 3% | 1% | 0% |
| Third Winchester | Washington | 55% | 37% | <1% | 5% | 3% | 1% | 0% |
| Cedar Creek | Washington | 50% | 35% | 7% | 6% | 1% | 1% | 0% |
| Westport | Kansas City | 56% | 34% | 4% | 5% | 1% | <1% | <1% |
| Franklin | Nashville | 50% | 39% | 2% | 7% | 1% | 1% | <1% |
| Nashville | Nashville | 41% | 41% | 7% | 9% | <1% | 1% | <1% |
| Second Fort Fisher | Wilmington | 52% | 37% | 2% | 8% | <1% | 1% | <1% |
| Bentonville | Wilmington | 58% | 33% | 1% | 7% | 1% | 1% | 0% |
| Five Forks | Richmond | 55% | 33% | 2% | 7% | 1% | 1% | 1% |
| Sailor's Creek | Richmond | 59% | 31% | <1% | 6% | 3% | 1% | 0% |
| Appomattox Court House | Richmond | 58% | 30% | 3% | 8% | 1% | 1% | 0% |

# The ancient eras

The units, the ground, the sieges, the commanders and the battles of the ancient eras.

## 19. The ancient units

| Unit | Move | Range | Moves and attacks | Takes objectives | Nerve | Special |
| --- | --- | --- | --- | --- | --- | --- |
| Phalanx (Pha) | 3 | 1 | yes | yes | 7 | Hedge of pikes |
| Guards (Gua) | 3 | 1 | yes | yes | 8 | – |
| Hoplites (Hop) | 3 | 1 | yes | yes | 6 | – |
| Levies (Lev) | 4 | 1 | yes | yes | 4 | – |
| Heavy cavalry (HC) | 6 | 1 | yes | no | 7 | – |
| Horsemen on foot (HoF) | 3 | 1 | yes | yes | 7 | – |
| Light cavalry (LC) | 7 | 1 | yes | no | 5 | – |
| Horse archers (HAr) | 7 | 1–3 | yes | no | 5 | – |
| Javelineers (Jav) | 4 | 1–3 | yes | yes | 5 | – |
| Archers (Arc) | 4 | 1–3 | no | yes | 5 | – |
| Scythed chariots (Cha) | 6 | 1 | yes | no | – | One charge |
| Indian chariots (ICh) | 5 | 1–2 | yes | no | 5 | – |
| Elephants (Ele) | 3 | 1–2 | yes | no | 6 | Frightens horses |
| War galleys (Gal) | 5 | 1 | yes | no | 6 | – |
| Siege ships (SSh) | 3 | 1 | yes | no | 6 | Batters walls, Stuns |
| Troop ships (TSh) | 4 | 1 | yes | no | 6 | Lands troops |
| Wall guards (WG) | 4 | 1–3 | yes | yes | 6 | Stands on a city wall |
| Siege engines (Eng) | 1 | 2–6 | no | no | 6 | Batters walls, Throws over cover, Stones scatter, Stuns |
| Legionaries (Leg) | 3 | 1–2 | yes | yes | 6 | Line relief |
| Caesar's legionaries (CLe) | 3 | 1–2 | yes | yes | 7 | Line relief |
| Triarii (Tri) | 3 | 1 | yes | yes | 8 | Line relief |
| Warriors (War) | 4 | 1 | yes | yes | 5 | Gives ground |
| Slingers (Sli) | 4 | 1–3 | no | yes | 5 | – |
| Hero (Hero) | 6 | 1 | yes | no | 8 | Hero |

- **Nerve** is how many times in 10 a unit holds when it is hit hard. Scythed chariots make no nerve checks, and neither do ships when they are hit.
- **Move:** men on foot move 4 tiles and horses 7, and armor of 3 or more costs 1. The phalanx is the exception: its pikes slow it to 3.
- **Moves and attacks:** a unit with "no" may move, or attack, but not both in one turn, and it answers an attack only hand to hand. Siege engines never answer.
- **Dismounting:** all cavalry can dismount and mount up again; either one ends its turn. On foot it takes objectives. Heavy cavalry becomes horsemen on foot, light cavalry javelineers, and horse archers archers, each with everything that kind has. Heroes stay in the saddle, and nobody gets down from a chariot or an elephant.
- **Mounted units** cannot take an objective, and nor can chariots, elephants, ships or engines. Everybody who fights on foot can, javelineers, archers and slingers too.
- **Special:** what these words mean is in [chapter 7](#7-what-only-some-units-can-do).
- **Charge:** heavy cavalry and heroes do 30% more damage hand to hand, warriors 25% and light cavalry 15%, when they attack 2 tiles or more from where they began the turn. There is no charge into the front of a phalanx. The rest is as in [facing](#facing).
- **Indian chariots** have archers aboard and no scythes. They shoot 2 tiles, can move and shoot in one turn, and have no single charge.
- **Two throws:** legionaries, Hannibal's enemies and Caesar's alike, can throw their javelins at a unit 2 tiles away, twice in a battle. They throw only when they attack, not in answer. The ammunition column of their card counts the throws, and after the second they have the sword only.

## 20. Ancient sieges

How a siege works is in [chapter 7](#7-what-only-some-units-can-do). This is how it goes in the battles there are.

1. **The wall.** Only wall guards can stand on a city wall, and nobody can cross it. Every tile of it has a strength. At Tyre the wall has a strength of 20, at Syracuse 20, and 15 at the gate. A bar over a tile that has been hit shows what is left.
2. **Battering.** Siege ships and siege engines attack a wall like any other target. A blow takes up to 5 off it, less if the unit is hurt, and does the unit's full damage to whoever stands on that part. They cannot batter a wall of their own side.
   - A siege ship has to touch the wall, and a corner is enough.
   - A siege engine throws 2 to 6 tiles, so it can stay out of reach: wall guards on it reach 3. It throws over the wall too, at anybody in range inside the city.
3. **A breach.** At 0 the tile is a breach for the rest of the battle. Men on foot can climb it, and horses, chariots, elephants and engines cannot.
4. **Stones go wide.** A stone thrown at a unit does huge damage, but hits the tile it is aimed at only 40% of the time. Otherwise it comes down on one of the tiles around it, and whoever is there takes all of it, one's own men too. A stone thrown at a wall never misses.
5. **Stunned.** A hit by a siege engine or a siege ship can stun whoever it does not destroy, as in [stunning](#stunning): with 70 of 100 health lost, 7 times in 10. A stunned unit does not answer attacks for the rest of the turn.
6. **Landing.** A troop ship beside a breach, a quay or a beach can put its men ashore, and is those men from then on. Troops aboard are lost with their ship.

## 21. Ancient damage

The equation, and what each part of it is, are in [chapter 5](#damage). These are the ancient numbers for it.

- **Armor** here: 0 is a tunic, 1 or 2 a light shield or padded linen, 3 mail or bronze, 4 the same with a great shield, and 10 would be a knight in full plate. No unit has more than 4 today.
- Two exceptions: the stones of siege engines ignore armor and toughness, and the ram of a siege ship goes by its own rule against wall guards: it takes 75 off them.

### Ancient damage, armor and toughness

| Unit | Class | Melee | Ranged | Armor | Toughness | Its damage to others |
| --- | --- | --- | --- | --- | --- | --- |
| Phalanx | foot | 20 | – | 2 | 3 | ships ×0.5 |
| Guards | foot | 21 | – | 3 | 2 | ships ×0.5 |
| Hoplites | foot | 20 | – | 4 | 1 | ships ×0.5 |
| Levies | foot | 14 | – | 1 | 2 | ships ×0.5 |
| Heavy cavalry | horse | 22 | – | 3 | 2 | elephants ×0.5, ships: none, a charge +30% |
| Horsemen on foot | foot | 17 | – | 3 | 1 | ships ×0.5 |
| Light cavalry | horse | 18 | – | 0 | 2 | foot ×0.75, elephants ×0.5, ships: none, a charge +15% |
| Horse archers | horse | 10 | 14 | 0 | 2 | ships: none |
| Javelineers | light troops | 10 | 14 | 0 | 2 | ranged: elephants ×1.5, ranged: chariots ×1.5 |
| Archers | light troops | 8 | 14 | 0 | 1 | ranged: elephants ×1.5, ranged: chariots ×1.5 |
| Scythed chariots | chariots | 14 | – | 0 | 1 | foot ×1.5, ships: none |
| Indian chariots | chariots | 10 | 14 | 0 | 3 | ships: none |
| Elephants | elephants | 18 | 10 | 0 | 4 | ships: none, melee: horse ×1.5, melee: light troops ×0.75 |
| War galleys | ships | 12 | – | 0 | 4 | ships ×2 |
| Siege ships | ships | 8 | – | 0 | 4 | ships ×1.5 |
| Troop ships | ships | 9 | – | 0 | 4 | – |
| Wall guards | foot | 14 | 14 | 2 | 1 | ships ×1.5 |
| Siege engines | engines | – | 70 | 3 | 3 | ignores armor and toughness |
| Legionaries | foot | 21 | 14, 2 times a battle | 4 | 2 | ships ×0.5, melee: elephants ×1.25 |
| Caesar's legionaries | foot | 21 | 14, 2 times a battle | 5 | 2 | ships ×0.5, melee: horse ×1.25 |
| Triarii | foot | 21 | – | 4 | 2 | horse ×1.25, ships ×0.5 |
| Warriors | foot | 18 | – | 0 | 3 | ships ×0.5, a charge +25% |
| Slingers | light troops | 8 | 13 | 0 | 1 | – |
| Hero | horse | 25 | – | 4 | 3 | elephants ×0.75, ships: none, a charge +30% |

### Ancient damage table: melee

What the equation gives for each pair in the next tile, with the attacker at full power, on open ground, with average luck and no bonuses: all but its first line is then 1. Rows attack, columns are hit, and – is none at all.

| Attacker | Pha | Gua | Hop | Lev | HC | HoF | LC | HAr | Jav | Arc | Cha | ICh | Ele | Gal | SSh | TSh | WG | Eng | Leg | CLe | Tri | War | Sli | Hero |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Phalanx | 13 | 14 | 14 | 15 | 14 | 15 | 16 | 16 | 16 | 18 | 18 | 14 | 12 | 6 | 6 | 6 | 16 | 12 | 13 | 12 | 13 | 14 | 18 | 11 |
| Guards | 13 | 14 | 15 | 16 | 14 | 16 | 17 | 17 | 17 | 19 | 19 | 15 | 13 | 6 | 6 | 6 | 17 | 13 | 14 | 13 | 14 | 15 | 19 | 12 |
| Hoplites | 13 | 14 | 14 | 15 | 14 | 15 | 16 | 16 | 16 | 18 | 18 | 14 | 12 | 6 | 6 | 6 | 16 | 12 | 13 | 12 | 13 | 14 | 18 | 11 |
| Levies | 8 | 9 | 9 | 10 | 9 | 10 | 11 | 11 | 11 | 13 | 13 | 10 | 8 | 4 | 4 | 4 | 11 | 8 | 8 | 7 | 8 | 10 | 13 | 7 |
| Heavy cavalry | 14 | 15 | 16 | 17 | 15 | 17 | 18 | 18 | 18 | 20 | 20 | 15 | 7 | – | – | – | 18 | 13 | 14 | 14 | 14 | 15 | 20 | 13 |
| Horsemen on foot | 11 | 11 | 12 | 13 | 11 | 13 | 14 | 14 | 14 | 15 | 15 | 12 | 10 | 5 | 5 | 5 | 14 | 10 | 10 | 10 | 10 | 12 | 15 | 9 |
| Light cavalry | 8 | 9 | 9 | 10 | 12 | 10 | 14 | 14 | 14 | 16 | 16 | 13 | 5 | – | – | – | 11 | 11 | 8 | 8 | 8 | 9 | 16 | 10 |
| Horse archers | 6 | 6 | 5 | 7 | 6 | 6 | 8 | 8 | 8 | 9 | 9 | 7 | 6 | – | – | – | 7 | 5 | 5 | 4 | 5 | 7 | 9 | 4 |
| Javelineers | 6 | 6 | 5 | 7 | 6 | 6 | 8 | 8 | 8 | 9 | 9 | 7 | 6 | 6 | 6 | 6 | 7 | 5 | 5 | 4 | 5 | 7 | 9 | 4 |
| Archers | 4 | 4 | 4 | 6 | 4 | 5 | 6 | 6 | 6 | 7 | 7 | 6 | 5 | 5 | 5 | 5 | 5 | 4 | 3 | 2 | 3 | 6 | 7 | 3 |
| Scythed chariots | 13 | 13 | 14 | 16 | 9 | 15 | 11 | 11 | 11 | 13 | 13 | 10 | 8 | – | – | – | 16 | 8 | 12 | 11 | 12 | 15 | 13 | 7 |
| Indian chariots | 6 | 6 | 5 | 7 | 6 | 6 | 8 | 8 | 8 | 9 | 9 | 7 | 6 | – | – | – | 7 | 5 | 5 | 4 | 5 | 7 | 9 | 4 |
| Elephants | 11 | 12 | 13 | 14 | 18 | 14 | 22 | 22 | 11 | 12 | 16 | 13 | 11 | – | – | – | 14 | 11 | 11 | 10 | 11 | 13 | 12 | 15 |
| War galleys | 7 | 7 | 7 | 9 | 7 | 8 | 10 | 10 | 10 | 11 | 11 | 8 | 7 | 14 | 14 | 14 | 9 | 6 | 6 | 6 | 6 | 8 | 11 | 6 |
| Siege ships | 4 | 4 | 4 | 6 | 4 | 5 | 6 | 6 | 6 | 7 | 7 | 6 | 5 | 7 | 7 | 7 | 75 | 4 | 3 | 2 | 3 | 6 | 7 | 3 |
| Troop ships | 5 | 5 | 5 | 6 | 5 | 5 | 7 | 7 | 7 | 8 | 8 | 6 | 5 | 5 | 5 | 5 | 6 | 4 | 4 | 3 | 4 | 6 | 8 | 4 |
| Wall guards | 8 | 9 | 9 | 10 | 9 | 10 | 11 | 11 | 11 | 13 | 13 | 10 | 8 | 13 | 13 | 13 | 11 | 8 | 8 | 7 | 8 | 10 | 13 | 7 |
| Legionaries | 13 | 14 | 15 | 16 | 14 | 16 | 17 | 17 | 17 | 19 | 19 | 15 | 16 | 6 | 6 | 6 | 17 | 13 | 14 | 13 | 14 | 15 | 19 | 12 |
| Caesar's legionaries | 13 | 14 | 15 | 16 | 18 | 16 | 21 | 21 | 17 | 19 | 19 | 15 | 13 | 6 | 6 | 6 | 17 | 13 | 14 | 13 | 14 | 15 | 19 | 15 |
| Triarii | 13 | 14 | 15 | 16 | 18 | 16 | 21 | 21 | 17 | 19 | 19 | 15 | 13 | 6 | 6 | 6 | 17 | 13 | 14 | 13 | 14 | 15 | 19 | 15 |
| Warriors | 11 | 12 | 13 | 14 | 12 | 14 | 14 | 14 | 14 | 16 | 16 | 13 | 11 | 5 | 5 | 5 | 14 | 11 | 11 | 10 | 11 | 13 | 16 | 10 |
| Slingers | 4 | 4 | 4 | 6 | 4 | 5 | 6 | 6 | 6 | 7 | 7 | 6 | 5 | 5 | 5 | 5 | 5 | 4 | 3 | 2 | 3 | 6 | 7 | 3 |
| Hero | 16 | 18 | 19 | 19 | 18 | 20 | 20 | 20 | 20 | 23 | 23 | 18 | 11 | – | – | – | 21 | 15 | 17 | 16 | 17 | 18 | 23 | 15 |

### Worked examples: melee

| Attack | Calculation | In the table |
| --- | --- | --- |
| Legionaries on warriors | (21 - 0) × (1 - 3 / 10) = 14.7 | 15 |
| Warriors on legionaries | (18 - 4) × (1 - 2 / 10) = 11.2 | 11 |
| Heavy cavalry on legionaries | (22 - 4) × (1 - 2 / 10) = 14.4 | 14 |
| Elephants on heavy cavalry | (18 - 3) × (1 - 2 / 10) × 1.5 = 18 | 18 |
| Light cavalry on phalanx | (18 - 2) × (1 - 3 / 10) × 0.75 = 8.4 | 8 |

### Ancient damage table: ranged

The same for a target 2 tiles away or more, with the ranged damage as the base damage.

| Attacker | Pha | Gua | Hop | Lev | HC | HoF | LC | HAr | Jav | Arc | Cha | ICh | Ele | Gal | SSh | TSh | WG | Eng | Leg | CLe | Tri | War | Sli | Hero |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Horse archers | 8 | 9 | 9 | 10 | 9 | 10 | 11 | 11 | 11 | 13 | 13 | 10 | 8 | – | – | – | 11 | 8 | 8 | 7 | 8 | 10 | 13 | 7 |
| Javelineers | 8 | 9 | 9 | 10 | 9 | 10 | 11 | 11 | 11 | 13 | 19 | 15 | 13 | 8 | 8 | 8 | 11 | 8 | 8 | 7 | 8 | 10 | 13 | 7 |
| Archers | 8 | 9 | 9 | 10 | 9 | 10 | 11 | 11 | 11 | 13 | 19 | 15 | 13 | 8 | 8 | 8 | 11 | 8 | 8 | 7 | 8 | 10 | 13 | 7 |
| Indian chariots | 8 | 9 | 9 | 10 | 9 | 10 | 11 | 11 | 11 | 13 | 13 | 10 | 8 | – | – | – | 11 | 8 | 8 | 7 | 8 | 10 | 13 | 7 |
| Elephants | 6 | 6 | 5 | 7 | 6 | 6 | 8 | 8 | 8 | 9 | 9 | 7 | 6 | – | – | – | 7 | 5 | 5 | 4 | 5 | 7 | 9 | 4 |
| Wall guards | 8 | 9 | 9 | 10 | 9 | 10 | 11 | 11 | 11 | 13 | 13 | 10 | 8 | 13 | 13 | 13 | 11 | 8 | 8 | 7 | 8 | 10 | 13 | 7 |
| Siege engines | 70 | 70 | 70 | 70 | 70 | 70 | 70 | 70 | 70 | 70 | 70 | 70 | 70 | 70 | 70 | 70 | 70 | 70 | 70 | 70 | 70 | 70 | 70 | 70 |
| Legionaries | 8 | 9 | 9 | 10 | 9 | 10 | 11 | 11 | 11 | 13 | 13 | 10 | 8 | 4 | 4 | 4 | 11 | 8 | 8 | 7 | 8 | 10 | 13 | 7 |
| Caesar's legionaries | 8 | 9 | 9 | 10 | 9 | 10 | 11 | 11 | 11 | 13 | 13 | 10 | 8 | 4 | 4 | 4 | 11 | 8 | 8 | 7 | 8 | 10 | 13 | 7 |
| Slingers | 8 | 8 | 8 | 10 | 8 | 9 | 10 | 10 | 10 | 12 | 12 | 9 | 8 | 8 | 8 | 8 | 10 | 7 | 7 | 6 | 7 | 9 | 12 | 6 |

### Worked examples: ranged

| Attack | Calculation | In the table |
| --- | --- | --- |
| Archers on levies | (14 - 1) × (1 - 2 / 10) = 10.4 | 10 |
| Archers on legionaries | (14 - 4) × (1 - 2 / 10) = 8 | 8 |
| Legionaries on warriors | (14 - 0) × (1 - 3 / 10) = 9.8 | 10 |
| Javelineers on elephants | (14 - 0) × (1 - 4 / 10) × 1.5 = 12.6 | 13 |
| Siege engines on hoplites | 70: armor and toughness are ignored | 70 |

### Ancient factors

These are for ancient units, and stand beside those that count in every era: direction, commanders, quality, weather and difficulty ([the factors](#the-factors)).

| Factor | When | Number |
| --- | --- | --- |
| Charge | heavy cavalry or hero, attacking the next tile from 2 tiles or more away, at a target in the open and not into the front of a phalanx | × 1.3 |
| Charge | light cavalry, attacking the next tile from 2 tiles or more away, at a target in the open and not into the front of a phalanx | × 1.15 |
| Charge | warriors, attacking the next tile from 2 tiles or more away, at a target in the open and not into the front of a phalanx | × 1.25 |
| Direction | anyone else, at the side of a phalanx, or from behind it | × 1.3, or × 1.6 |
| Direction | heavy or light cavalry or a hero, at the side of a phalanx, or from behind it | × 1.45, or × 1.9 |
| Direction | into the front of a phalanx, from the next tile | × 0.7 |
| Special rules | scythed chariots after their first attack, or answering one | × 0.25 |
| Special rules | at the front of warriors who give ground, from the next tile | × 0.6 |

A unit turns to face the first enemy beside it that attacks it in a turn, so that attack always meets its front ([facing](#facing)).

### Every number: a melee attack

No one attack has every factor at work: there is no charge into cover, and weather counts only for ranged attacks. So here are two, with every number of the equation in the order it has there. Between them each factor counts at least once.

Light cavalry charges legionaries in the open:

| Factor | Number | Where it comes from | So far |
| --- | --- | --- | --- |
| Melee damage | 18 | the light cavalry. From [the table of units](#ancient-damage-armor-and-toughness) | 18 |
| Armor | - 4 | the legionaries. From [the table of units](#ancient-damage-armor-and-toughness), and the card | 14 |
| Toughness | × 0.8 | the legionaries have 2: 1 - 2 / 10. From [the table of units](#ancient-damage-armor-and-toughness), and the card | 11.2 |
| Class multiplier | × 0.75 | light cavalry against foot. From [the table of units](#ancient-damage-armor-and-toughness) | 8.4 |
| Power | × 0.8 | the light cavalry have 76 of 100 health left | 6.72 |
| Cover | × 1 | none: they are in the open, or there would be no charge | 6.72 |
| Luck | × 1.1 | drawn by the game for each attack, from 0.9 to 1.1: this is the best there is | 7.392 |
| Charge | × 1.15 | light cavalry, from 2 tiles or more away | 8.501 |
| Direction | × 1.3 | cavalry at the side of the legionaries, who have turned to another enemy | 11.051 |
| Commanders | × 1.15 | the commander of the light cavalry is known for attack | 12.709 |
| Quality | × 1.05 | the light cavalry are veterans, +1 | 13.344 |
| Weather | × 1 | none: it counts only for ranged attacks | 13.344 |
| Special rules | × 1.1 | the Flanking rule is turned on, and one friend of the light cavalry is beside the legionaries | 14.679 |
| Difficulty | × 1.02 | Easy, and the player attacks the computer | 14.972 |
| Damage |  | rounded, only here | **15** |

### Every number: a ranged attack

Archers shoot at elephants in woods, in the rain:

| Factor | Number | Where it comes from | So far |
| --- | --- | --- | --- |
| Ranged damage | 14 | the archers. From [the table of units](#ancient-damage-armor-and-toughness) | 14 |
| Armor | - 0 | the elephants. From [the table of units](#ancient-damage-armor-and-toughness), and the card | 14 |
| Toughness | × 0.6 | the elephants have 4: 1 - 4 / 10. From [the table of units](#ancient-damage-armor-and-toughness), and the card | 8.4 |
| Class multiplier | × 1.5 | archers against elephants. From [the table of units](#ancient-damage-armor-and-toughness) | 12.6 |
| Power | × 0.6 | the archers have 55 of 100 health left | 7.56 |
| Cover | × 0.8 | the elephants are in woods, with 2 stars: 1 - 2 / 10. From [the terrain table](#ancient-terrain-table) | 6.048 |
| Luck | × 0.9 | drawn by the game for each attack, from 0.9 to 1.1: this is the worst there is | 5.443 |
| Charge | × 1 | none: only for an attack on the next tile | 5.443 |
| Direction | × 1 | none: only for an attack on the next tile | 5.443 |
| Commanders | × 0.85 | the commander of the elephants is known for defense | 4.627 |
| Quality | × 0.95 | the elephants are veterans, +3 | 4.395 |
| Weather | × 0.8 | it rains | 3.516 |
| Special rules | × 1 | none applies | 3.516 |
| Difficulty | × 0.95 | Easy, and the computer attacks | 3.34 |
| Damage |  | rounded, only here | **3** |

### Worked examples: power, cover and a charge

With average luck.

| Attack | What counts | Calculation | Damage |
| --- | --- | --- | --- |
| Legionaries on warriors | Full power, in the open | (21 - 0) × (1 - 3 / 10) = 14.7 | 15 |
| Legionaries on warriors | The legionaries have 55 health left: 60% power | (21 - 0) × (1 - 3 / 10) × 0.6 = 8.82 | 9 |
| Legionaries on warriors | The warriors stand in woods (2 stars) | (21 - 0) × (1 - 3 / 10) × (1 - 2 / 10) = 11.76 | 12 |
| Heavy cavalry on legionaries | A charge (+30%) | (22 - 4) × (1 - 2 / 10) × 1.3 = 18.72 | 19 |
| Heavy cavalry on legionaries | A charge, with 45 health left: 60% power | (22 - 4) × (1 - 2 / 10) × 0.6 × 1.3 = 11.23 | 11 |
| Archers on levies | Archers with 75 health left, 80% power, at levies in woods | (14 - 1) × (1 - 2 / 10) × 0.8 × (1 - 2 / 10) = 6.66 | 7 |

## 22. The ancient ground

The number is what a tile costs to enter, and – means that the unit cannot go there. The letters are those of [the units](#19-the-ancient-units). Each ★ takes 10% off a hit on a unit there. Each 💀 is the opposite: a unit there is hit 10% harder by anyone who is not in the same kind of ground.

### Ancient terrain table

| Terrain | Cover | Nerve | Pha, Gua, Hop, Lev, HoF, Jav, Arc, Leg, CLe, Tri, War, Sli | HC, LC, HAr, Ele, Hero | Cha, ICh, Eng | Gal, SSh, TSh | WG |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Plain | ★ shots | – | 1 | 1 | 1 | – | 1 |
| Road | – | – | 1 | 1 | 1 | – | 1 |
| Woods | ★★ | – | 1 | 2 | – | – | 1 |
| Hill | ★★★ | – | 2 | 2 | 3 | – | 2 |
| Stream | – | – | – | – | – | – | – |
| Deep water | – | – | – | – | – | 1 | – |
| Ford | – | – | 2 | 2 | 3 | – | 2 |
| Bridge | – | – | 1 | 1 | 1 | – | 1 |
| Farm | ★★ | +1 | 1 | 1 | 2 | – | 1 |
| Village | ★★★ | +1 | 1 | 1 | 2 | – | 1 |
| Sunken road | ★★★ | – | 1 | 1 | 2 | – | 1 |
| Wall | ★★★ | – | 1 | 2 | – | – | 1 |
| Ditch | -💀💀💀 | – | 2 | – | – | – | 2 |
| Iron spikes | -💀💀 | – | 2 | – | – | – | 2 |
| Stakes | -💀 | – | 2 | – | – | – | 2 |
| Soft ground | – | – | 2 | 3 | – | – | 2 |
| Cliff | – | – | – | – | – | – | – |
| Mountain | – | – | – | – | – | – | – |
| City wall | ★★★ | +1 | – | – | – | – | 1 |
| Breach | ★ | – | 2 | – | – | – | 2 |
| Objective | ★★★ | – | 1 | 1 | 1 | – | 1 |

## 23. The ancient commanders

A commander's units have more Nerve while the commander is on the field ([chapter 8](#8-commanders)). An advantage of their own is given to them battle by battle:

**When a commander falls**, the units under that commander make a nerve check: the rule is in [chapter 8](#when-a-commander-falls). For a king or a hero it is the whole army. Several units led by "Driver of the elephants" or "Libyan captain" have no one man to lose.

### Famous ancient commanders

| Commander | Known for | Their units | Stand firm | At |
| --- | --- | --- | --- | --- |
| Philip | Gives ground in good order | -15% damage taken | – | Chaeronea |
| Alexander | Leads the charge himself | +15% damage dealt | – | Chaeronea, The Granicus, Issus, Gaugamela, The Persian Gates, The Hydaspes |
| Theagenes | The Sacred Band does not give ground | -15% damage taken | – | Chaeronea |
| Parmenion | Sixty-five years old, and never yet surprised | -15% damage taken | – | The Granicus |
| Memnon | Has fought Macedonians before, and won | -15% damage taken | – | The Granicus |
| Spithridates | Rides for the king himself | +15% damage dealt | – | The Granicus |
| Parmenion | Sixty-six years old, and never yet surprised | -15% damage taken | – | Issus |
| Nabarzanes | Nearly all of the cavalry, in one place | +15% damage dealt | – | Issus |
| Oxathres | Stands in front of his brother | -15% damage taken | – | Issus |
| Alexander | First across the gangway | +15% damage dealt | – | Tyre |
| Azemilcus | Nowhere else to go | -15% damage taken | – | Tyre |
| Parmenion | Seventy years old, and never yet surprised | -15% damage taken | – | Gaugamela |
| Bessus | The best cavalry of the empire | +15% damage dealt | – | Gaugamela |
| Mazaeus | Knows this ground | +15% damage dealt | – | Gaugamela |
| Craterus | Has been waiting for the trumpets | +15% damage dealt | – | The Persian Gates |
| Ariobarzanes | Has beaten him here once already | -15% damage taken | – | The Persian Gates |
| Coenus | Sent round the far wing | +15% damage dealt | – | The Hydaspes |
| Seleucus | Opens the ranks for an elephant, and closes them behind it | -15% damage taken | – | The Hydaspes |
| Porus | Does not leave the field | -15% damage taken | – | The Hydaspes |
| Sempronius | Wants this over before the elections | +15% damage dealt | – | The Trebia |
| Hannibal | Has had breakfast | -15% damage taken | – | The Trebia |
| Mago | From behind | +15% damage dealt | – | The Trebia |
| Flaminius | In a hurry | +15% damage dealt | – | Lake Trasimene |
| Hannibal | Above the mist | +15% damage dealt | – | Lake Trasimene |
| Maharbal | Closes the door | +15% damage dealt | – | Lake Trasimene |
| Paullus | Was against this | -15% damage taken | – | Cannae |
| Servilius | Straight through the middle | +15% damage dealt | – | Cannae |
| Hannibal | Has thought about it | -15% damage taken | – | Cannae |
| Maharbal | In a hurry | +15% damage dealt | – | Cannae |
| Libyan captain | In Roman armor | -15% damage taken | – | Cannae |
| Captain of horse | Round the back | +15% damage dealt | – | Cannae |
| Marcellus | The Sword of Rome | +15% damage dealt | – | Syracuse |
| Archimedes | Has worked it out | +15% damage dealt | – | Syracuse |
| Epicydes | Behind a good wall | -15% damage taken | – | Syracuse |
| Nero | Has marched for a week | +15% damage dealt | – | The Metaurus |
| Livius | Not in a hurry | -15% damage taken | – | The Metaurus |
| Hasdrubal | Barca | -15% damage taken | – | The Metaurus |
| Scipio | Has had breakfast | +15% damage dealt | – | Ilipa |
| Marcius | Saved this army once already | +15% damage dealt | – | Ilipa |
| Masinissa | Will remember this | +15% damage dealt | – | Ilipa |
| Libyan captain | The best men Hasdrubal has | -15% damage taken | – | Ilipa |
| Scipio | Has thought about elephants beforehand | -15% damage taken | – | Zama |
| Laelius | Comes back | +15% damage dealt | – | Zama |
| Centurion of the Fifth | Has been waiting for this for fourteen years | -15% damage taken | – | Zama |
| Hannibal | Seventeen years together | -15% damage taken | – | Zama |
| Celtic chief | Has been paid in advance | +15% damage dealt | – | Zama |
| Caesar | Will be writing about this | +15% damage dealt | – | Bibracte |
| Labienus | Looks to the right | -15% damage taken | – | Bibracte |
| Divico | Has done this before | +15% damage dealt | – | Bibracte |
| Chief of the Boii | The open side | +15% damage dealt | – | Bibracte |
| Caesar | With the Tenth alone, if he must | +15% damage dealt | – | Below the Vosges |
| Publius Crassus | Has a good view from here | +15% damage dealt | – | Below the Vosges |
| Ariovistus | Fourteen years without a roof | +15% damage dealt | – | Below the Vosges |
| Caesar | Knows the centurions by name | -15% damage taken | – | The Sabis |
| Labienus | Downhill | +15% damage dealt | – | The Sabis |
| Boduognatus | All at once | +15% damage dealt | – | The Sabis |
| Quintus Cicero | Works all night | -15% damage taken | – | Cicero's Winter Camp |
| Titus Pullo | What are you waiting for? | +15% damage dealt | – | Cicero's Winter Camp |
| Lucius Vorenus | Right behind you | +15% damage dealt | – | Cicero's Winter Camp |
| Caesar | By long marches | +1 move | – | Cicero's Winter Camp |
| Ambiorix | Conquerors forever | +15% damage dealt | – | Cicero's Winter Camp |
| Caesar | Knows when to stop | -15% damage taken | – | Gergovia |
| Lucius Fabius | First into the town | +15% damage dealt | – | Gergovia |
| Vercingetorix | All of Gaul | +15% damage dealt | – | Gergovia, Alesia |
| Caesar | The red cloak | -15% damage taken | – | Alesia |
| Labienus | If it cannot be held, charge | +15% damage dealt | – | Alesia |
| Vercassivellaunus | Down the hill | +15% damage dealt | – | Alesia |
| Caesar | Anxious to make up for it | +15% damage dealt | – | Dyrrhachium |
| Mark Antony | Down the hill with twelve cohorts | +15% damage dealt | – | Dyrrhachium |
| Pompey the Great | Never lost one yet | -15% damage taken | – | Dyrrhachium |
| Labienus | Knows how he thinks | +15% damage dealt | – | Dyrrhachium |
| Titus Pullo | With singular courage | -15% damage taken | – | Dyrrhachium |
| Caesar | A fourth line | +15% damage dealt | – | Pharsalus |
| Mark Antony | Two legions make one | -15% damage taken | – | Pharsalus |
| Crastinus | You will thank me today, living or dead | +15% damage dealt | – | Pharsalus |
| Pompey the Great | Stand still | -15% damage taken | – | Pharsalus |
| Labienus | I was at all those battles | +15% damage dealt | – | Pharsalus |
| Caesar | Good luck | +15% damage dealt | – | Thapsus |
| Soldier of the Fifth | Goes for the trunk | -15% damage taken | – | Thapsus |
| Metellus Scipio | A Scipio cannot lose in Africa | -15% damage taken | – | Thapsus |
| Caesar | Will you hand me over to boys? | +15% damage dealt | – | Munda |
| Soldier of the Tenth | The last of the Tenth | +15% damage dealt | – | Munda |
| Gnaeus Pompey | Nobody goes down the hill | -15% damage taken | – | Munda |
| Labienus | Knows how he thinks | -15% damage taken | – | Munda |

## 24. The ancient battles

A battle can also be won by breaking the enemy army: it breaks when the health it has left falls below its share of all that it has brought to the field.

| Battle | First | Turns | Time runs out | Goals | Breaks below |
| --- | --- | --- | --- | --- | --- |
| Chaeronea | Macedonian | 9 | Greek | Macedonian: take The road to Thebes | 20% each |
| The Granicus | Macedonian | 9 | Persian | Macedonian: take The ridge | 20% each |
| Issus | Macedonian | 10 | Persian | Macedonian: beat Darius; Persian: do not lose King's Kinsmen | 20% each |
| Tyre | Macedonian | 14 | Tyrian | Macedonian: take The temple of Melqart | 20% each |
| Gaugamela | Macedonian | 14 | Persian | Macedonian: beat Darius; Persian: take Macedonian camp; Persian: do not lose King's Kinsmen | 20% each |
| The Persian Gates | Macedonian | 6 | Persian | Macedonian: take The Persian camp | 20% each |
| The Hydaspes | Macedonian | 10 | Indian | Macedonian: beat Porus; Indian: do not lose Porus's Elephant | 20% each |
| The Trebia | Roman | 10 | Carthaginian | Roman: get 4 units off the map | 20% each |
| Lake Trasimene | Carthaginian | 8 | Roman | Roman: do not lose Flaminius's Escort | 20% each |
| Cannae | Roman | 10 | Carthaginian | Roman: take Hannibal's standard | 20% each |
| Syracuse | Roman | 14 | Syracusan | Roman: take The market of Achradina | 20% each |
| The Metaurus | Roman | 10 | Carthaginian | Roman: take Hasdrubal's camp | 20% each |
| Ilipa | Roman | 10 | Carthaginian | Roman: take Hasdrubal's camp | 20% each |
| Zama | Roman | 11 | Carthaginian | Roman: take Hannibal's camp | 20% each |
| Bibracte | Roman | 12 | Helvetian | Roman: take The ring of wagons; Helvetian: take Caesar's baggage | 20% each |
| Below the Vosges | Roman | 12 | Germanic | Roman: take The wagons of the Germans; Germanic: take The small camp | 20% each |
| The Sabis | Belgic | 10 | Roman | Belgic: hold Caesar's camp and The baggage | 20% each |
| Cicero's Winter Camp | Belgic | 12 | Roman | Belgic: take Cicero's Quarters | 20% each |
| Gergovia | Roman | 11 | Gallic | Roman: take Gergovia | 20% each |
| Alesia | Gallic | 11 | Roman | Gallic: take The Camp under the Hill or The Gate in the Plain (300 points) | 20% each |
| Dyrrhachium | Pompeian | 12 | Caesarian | Caesarian: take The old camp; Pompeian: take Marcellinus's camp | 20% each |
| Pharsalus | Caesarian | 12 | Pompeian | Caesarian: take Pompey's camp; Pompeian: take Caesar's camp | 20% each |
| Thapsus | Caesarian | 11 | Pompeian | Caesarian: take Scipio's camp; Pompeian: take Caesar's camp | 20% each |
| Munda | Caesarian | 13 | Pompeian | Caesarian: take Pompey's camp; Pompeian: take Caesar's camp | 20% each |

An army that wins when time runs out does not break while its objective is untouched ([chapter 10](#10-winning)). At the Trebia, at Lake Trasimene and at Bibracte some men are still to come when the battle begins, and it keeps that secret: a player alone against the computer is told only if they are the player's own.

### Green and veteran units of the ancient battles

| Battle | Veterans | Green |
| --- | --- | --- |
| Chaeronea | Sacred Band (+2) | Athenians, First (−1); Athenians, Second (−1); Athenians, Third (−1) |
| The Granicus | Agrianians (+2); Companions (+1); Royal Squadron (+1); Thessalians (+1) | – |
| Issus | Thessalians (+1); Companions (+1); Royal Squadron (+1); Agrianians (+2) | – |
| Tyre | Royal Hypaspists (+2); Hypaspists (+2) | – |
| Gaugamela | Royal Squadron (+1); Companions (+1); Thessalians (+1); Agrianians (+2); Old Mercenaries (+1); Greek Mercenaries, Right (+1); Greek Mercenaries, Left (+1) | – |
| The Persian Gates | Royal Squadron (+1); Agrianians (+2) | – |
| The Hydaspes | Agrianians (+2); Royal Squadron (+1) | – |
| The Trebia | Libyans, First (+1); Libyans, Second (+1) | – |
| Lake Trasimene | Libyans, First (+1); Libyans, Second (+1) | – |
| Cannae | Libyans, Right, First (+1); Libyans, Right, Second (+1); Libyans, Left, First (+1); Libyans, Left, Second (+1) | – |
| The Metaurus | Nero's Picked Men, First (+1); Nero's Picked Men, Second (+1) | – |
| Zama | Hastati, Fifth Legion (+1); Hastati, Sixth Legion (+1); Principes, Fifth Legion (+1); Principes, Sixth Legion (+1); Triarii, Fifth Legion (+1); Triarii, Sixth Legion (+1); Hannibal's Veterans, Right (+1); Hannibal's Veterans, Middle (+1); Hannibal's Veterans, Left (+1) | – |
| Bibracte | Seventh Legion, Left (+1); Seventh Legion, Right (+1); Seventh Legion, Third Line (+1); Eighth Legion, Left (+1); Eighth Legion, Right (+1); Eighth Legion, Third Line (+1); Ninth Legion, Left (+1); Ninth Legion, Right (+1); Ninth Legion, Third Line (+1); Tenth Legion, Left (+1); Tenth Legion, Right (+1); Tenth Legion, Third Line (+1) | Eleventh Legion, Left (−1); Eleventh Legion, Right (−1); Twelfth Legion, Left (−1); Twelfth Legion, Right (−1) |
| Below the Vosges | Seventh Legion, First Line (+1); Eighth Legion, First Line (+1); Ninth Legion, First Line (+1); Tenth Legion, First Line (+2); Seventh Legion, Second Line (+1); Eighth Legion, Second Line (+1); Ninth Legion, Second Line (+1); Tenth Legion, Second Line (+2); Horsemen, First (+1); Runners, First (+1); Horsemen, Second (+1); Runners, Second (+1) | Eleventh Legion, First Line (−1); Twelfth Legion, First Line (−1); Eleventh Legion, Second Line (−1); Twelfth Legion, Second Line (−1); Guard of the Small Camp (−1) |
| The Sabis | Ninth Legion, Left (+1); Ninth Legion, Right (+1); Tenth Legion, Left (+1); Tenth Legion, Right (+1); Eighth Legion, Left (+1); Eighth Legion, Right (+1); Seventh Legion, Left (+1); Seventh Legion, Right (+1); Nervii, First (+1); Nervii, Second (+1); Nervii, Third (+1); Nervii, Fourth (+1); Nervii, Fifth (+1); Nervii, Sixth (+1); Nervii, Seventh (+1); Nervii, Eighth (+1); Nervii, Ninth (+1) | Thirteenth Legion, Left (−1); Thirteenth Legion, Right (−1); Fourteenth Legion, Left (−1); Fourteenth Legion, Right (−1) |
| Cicero's Winter Camp | Men of Pullo (+1); Men of Vorenus (+1); Nervii, First (+1); Nervii, Second (+1) | Centrones (−1); Levaci and Grudii (−1); Geidumni and Pleumoxii (−1) |
| Gergovia | Eighth Legion, Left (+1); Eighth Legion, Right (+1); Eleventh Legion, Left (+1); Eleventh Legion, Right (+1); Tenth Legion, Left (+2); Tenth Legion, Right (+2); Thirteenth Legion, Left (+1); Thirteenth Legion, Right (+1) | Mule Drivers in Helmets, First (−3); Mule Drivers in Helmets, Second (−3) |
| Alesia | Six Cohorts of Labienus (+1); Tenth Legion, Left (+2); Tenth Legion, Right (+2); Legion of Antony, Left (+1); Legion of Trebonius, Left (+1); Picked Men, First (+1); Picked Men, Second (+1); Lemovices (+1) | Santones (−1); Bituriges (−1); Men of the Ocean Coast (−1) |
| Dyrrhachium | Ninth Legion, by the Sea (+1); Ninth Legion, Center (+1); Ninth Legion, Right (+1); Ninth Legion, in the Camp (+1); First Legion, Left (+1); First Legion, Right (+1); Men at the Gate (+1); Antony's Cohorts, First (+1); Antony's Cohorts, Second (+1); Antony's Cohorts, Third (+1); Caesar's Left Wing, First (+1); Caesar's Left Wing, Second (+1); Caesar's Right Wing, First (+1); Caesar's Right Wing, Second (+1); Caesar's Second Line, Left (+1); Caesar's Second Line, Right (+1) | Legion of Lentulus, Left (−1); Legion of Lentulus, Right (−1); Twin Legion, Left (−1); Twin Legion, Right (−1) |
| Pharsalus | Ninth Legion (+2); Eighth Legion (+2); Seventh Legion (+1); Eleventh Legion (+1); Twelfth Legion (+1); Thirteenth Legion (+1); Tenth Legion, Left (+2); Tenth Legion, with Crastinus (+2); Third Line, by the River (+1); Third Line, Left Center (+1); Third Line, Center (+1); Third Line, Right Center (+1); Third Line, Right (+1); Fourth Line, First (+2); Fourth Line, Second (+2); Caesar's Horsemen (+1); Young Men among the Horses (+1); Cilician Legion (+1); Spanish Cohorts (+1); Third Legion (+1); First Legion (+1) | Legion of Lentulus, Left (−1); New Legion, First (−1); Legion of Lentulus, Right (−1); Legion from Crete (−1); New Legion, Second (−1); New Legion, Third (−1); Horsemen of Cappadocia (−1); Horsemen of Thrace (−1); Horsemen of Syria (−1) |
| Thapsus | Tenth Legion (+2); Seventh Legion (+2); Eighth Legion (+2); Ninth Legion (+2); Fifth Legion, by the Sea (+1); Fifth Legion, by the Lagoon (+1) | Twenty-Fifth Legion (−1); Twenty-Sixth Legion (−1); Twenty-Eighth Legion (−1); Twenty-Ninth Legion (−1); First Legion of Scipio (−1); Third Legion of Scipio (−1); Fifth Legion of Scipio (−1); Sixth Legion of Scipio (−1); Men with Spades, First (−1); Men with Spades, Second (−1) |
| Munda | Third Legion (+2); Fifth Legion (+2); Sixth Legion (+1); Seventh Legion (+1); Twenty-First Legion (+1); Thirtieth Legion (+1); Tenth Legion, First (+3); Tenth Legion, Second (+3); Second Legion (+1); Native Legion (+1); Legion of the Settlers (+1); Old Soldiers of Afranius (+1) | New Legion, First (−1); New Legion, Second (−1); New Legion, Third (−1); New Legion, Fourth (−1); New Legion, Fifth (−1); New Legion, Sixth (−1); New Legion, Seventh (−1); New Legion, Eighth (−1); New Legion, Ninth (−1) |

# Napoleon's wars

The units, the ground, the commanders and the battles of Napoleon's wars.

## 25. The Napoleonic units

| Unit | Move | Range | Moves and attacks | Takes objectives | Nerve |
| --- | --- | --- | --- | --- | --- |
| Line Infantry (Line) | 4 | 1–2 | yes | yes | 6 |
| Light Infantry (Light) | 5 | 1–2 | yes | yes | 6 |
| Guards and Grenadiers (Gren) | 4 | 1–2 | yes | yes | 8 |
| Cuirassiers (Cui) | 6 | 1 | yes | no | 7 |
| Dragoons (Dra) | 7 | 1 | yes | no | 6 |
| Cavalry on Foot (CaF) | 4 | 1–2 | yes | yes | 6 |
| Light Cavalry (LCav) | 8 | 1 | yes | no | 6 |
| Cossacks (Cos) | 8 | 1 | yes | no | 5 |
| Foot Artillery (Foot) | 4 | 2–3 | no | no | 7 |
| Horse Artillery (Horse) | 5 | 2 | yes | no | 7 |

- **Nerve** is how many times in 10 a unit holds when it is hit hard.
- **Moves and attacks:** foot artillery may move, or fire, but not both in one turn. Horse artillery can do both, and fires back at range 2. From a hill, foot artillery reaches 1 tile farther.
- **Mounted units** cannot take an objective. All cavalry can dismount: it becomes cavalry on foot, which takes objectives like infantry, and can mount up again. Either one ends its turn.
- **Charge:** cuirassiers do 35% more damage, and all other cavalry 25%, when they attack 2 tiles or more from where they began the turn, at a target in the open. The rest is as in [facing](#facing).
- **Muskets are smoothbores.** They reach 2 tiles, and do less there than the rifles of the Civil War. Light infantry aims, and is the other way about: more from 2 tiles away, and less hand to hand.

## 26. Napoleonic damage

The equation, and what each part of it is, are in [chapter 5](#damage). These are the numbers for it.

### Napoleonic damage, armor and toughness

| Unit | Class | Melee | Ranged | Armor | Toughness | Its damage to others |
| --- | --- | --- | --- | --- | --- | --- |
| Line Infantry | foot | 35 | 22 | 0 | 2 | – |
| Light Infantry | foot | 29 | 26 | 0 | 2 | ranged: guns ×1.3 |
| Guards and Grenadiers | foot | 42 | 25 | 0 | 3 | – |
| Cuirassiers | horse | 34 | – | 4 | 2 | horse ×1.25, guns ×1.5, a charge +35% |
| Dragoons | horse | 29 | – | 0 | 2 | horse ×1.25, guns ×1.5, a charge +25% |
| Cavalry on Foot | foot | 25 | 17 | 0 | 2 | – |
| Light Cavalry | horse | 25 | – | 0 | 2 | horse ×1.25, guns ×1.6, a charge +25% |
| Cossacks | horse | 21 | – | 0 | 1 | horse ×1.1, guns ×1.6, a charge +25% |
| Foot Artillery | guns | – | 36 | 0 | 1 | ranged: guns ×0.8 |
| Horse Artillery | guns | – | 31 | 0 | 1 | ranged: guns ×0.8 |

Of the cavalry only cuirassiers wear armor, a steel breastplate. The Russian heavy cavalry had laid theirs aside in 1805, so its regiments are dragoons here.

### Napoleonic damage table: melee

With the attacker at full power, on open ground, with average luck and no bonuses. Rows attack, columns are hit, and – is none at all.

| Attacker | Line | Light | Gren | Cui | Dra | CaF | LCav | Cos | Foot | Horse |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Line Infantry | 28 | 28 | 25 | 25 | 28 | 28 | 28 | 32 | 32 | 32 |
| Light Infantry | 23 | 23 | 20 | 20 | 23 | 23 | 23 | 26 | 26 | 26 |
| Guards and Grenadiers | 34 | 34 | 29 | 30 | 34 | 34 | 34 | 38 | 38 | 38 |
| Cuirassiers | 27 | 27 | 24 | 30 | 34 | 27 | 34 | 38 | 46 | 46 |
| Dragoons | 23 | 23 | 20 | 25 | 29 | 23 | 29 | 33 | 39 | 39 |
| Cavalry on Foot | 20 | 20 | 18 | 17 | 20 | 20 | 20 | 23 | 23 | 23 |
| Light Cavalry | 20 | 20 | 18 | 21 | 25 | 20 | 25 | 28 | 36 | 36 |
| Cossacks | 17 | 17 | 15 | 15 | 18 | 17 | 18 | 21 | 30 | 30 |

### Napoleonic damage table: ranged

| Attacker | Line | Light | Gren | Cui | Dra | CaF | LCav | Cos | Foot | Horse |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Line Infantry | 18 | 18 | 15 | 14 | 18 | 18 | 18 | 20 | 20 | 20 |
| Light Infantry | 21 | 21 | 18 | 18 | 21 | 21 | 21 | 23 | 30 | 30 |
| Guards and Grenadiers | 20 | 20 | 18 | 17 | 20 | 20 | 20 | 23 | 23 | 23 |
| Cavalry on Foot | 14 | 14 | 12 | 10 | 14 | 14 | 14 | 15 | 15 | 15 |
| Foot Artillery | 29 | 29 | 25 | 26 | 29 | 29 | 29 | 32 | 26 | 26 |
| Horse Artillery | 25 | 25 | 22 | 22 | 25 | 25 | 25 | 28 | 22 | 22 |

## 27. The Napoleonic ground

The number is what a tile costs to enter, and – means that the unit cannot go there. Each ★ takes 10% off a hit on a unit there.

| Terrain | Cover | Nerve | Line, Light, Gren, CaF | Cui, Dra, LCav, Cos | Foot, Horse |
| --- | --- | --- | --- | --- | --- |
| Fields | ★ shots | – | 1 | 1 | 1 |
| Road | – | – | 1 | 1 | 1 |
| Woods | ★★ | – | 1 | 2 | 2 |
| Hill | ★★★ | – | 2 | 2 | 2 |
| Brook | – | – | – | – | – |
| Deep water | – | – | – | – | – |
| Ford | – | – | 2 | 2 | 3 |
| Bridge | – | – | 1 | 1 | 1 |
| Farmhouse | ★★ | +1 | 1 | 1 | 1 |
| Village | ★★★ | +1 | 1 | 1 | 1 |
| Fort wall | ★★★ | – | 1 | 2 | 2 |
| Cliff | – | – | – | – | – |
| Mountain | – | – | – | – | – |
| Objective | ★★★ | – | 1 | 1 | 1 |

## 28. The Napoleonic commanders

A commander's units have more Nerve while the commander is on the field ([chapter 8](#8-commanders)). Some have an advantage of their own:

| Commander | Known for | Their units | At |
| --- | --- | --- | --- |
| General Bonaparte | Began as a gunner | +1 artillery range | Rivoli |
| General Joubert | On foot, with a musket | -15% damage taken | Rivoli |
| General Masséna | Wide awake | +15% damage dealt | Rivoli |
| Major Lasalle | Twenty-six men and a pipe | +15% damage dealt | Rivoli |
| General Koblos | Up the middle | +15% damage dealt | Rivoli |
| General Liptay | Around the left | +15% damage dealt | Rivoli |
| General Quosdanovich | Up out of the gorge | +15% damage dealt | Rivoli |
| General Lusignan | Behind them already | +1 move | Rivoli |
| General Bonaparte | Began as a gunner | +1 artillery range | The Pyramids |
| General Desaix | Not to be hurried | -15% damage taken | The Pyramids |
| General Rampon | Over the bank | +15% damage dealt | The Pyramids |
| Murad Bey | First into it | +15% damage dealt | The Pyramids |
| Ayyub Bey | The best horse in Egypt | +1 move | The Pyramids |
| First Consul Bonaparte | Began as a gunner | +1 artillery range | Marengo |
| General Victor | Behind the brook | -15% damage taken | Marengo |
| General Lannes | Always in front | +15% damage dealt | Marengo |
| General Kellermann | At the right minute | +15% damage dealt | Marengo |
| General Desaix | To win another | +15% damage dealt | Marengo |
| General Marmont | Close enough to see them | +1 artillery range | Marengo |
| General Hadik | Straight at the brook | +15% damage dealt | Marengo |
| General Ott | Around by the north | +1 move | Marengo |
| Marshal Soult | Up the Pratzen | +15% damage dealt | Austerlitz |
| General Vandamme | Straight at them | +15% damage dealt | Austerlitz |
| General Legrand | Every village twice | -15% damage taken | Austerlitz |
| Marshal Davout | The Iron Marshal | -15% damage taken | Austerlitz |
| General Friant | Seventy miles in two days | +1 move | Austerlitz |
| Marshal Lannes | Always in front | +15% damage dealt | Austerlitz |
| Marshal Murat | The best-dressed man in the army | +1 move | Austerlitz |
| General Rapp | Bareheaded, with the Mamelukes | +15% damage dealt | Austerlitz |
| General Kutuzov | In no hurry | -15% damage taken | Austerlitz |
| General Dokhturov | Last to leave | -15% damage taken | Austerlitz |
| Prince Bagration | The rear guard of an army | -15% damage taken | Austerlitz |
| Emperor Napoleon | The anniversary of Marengo | +1 artillery range | Friedland |
| Marshal Lannes | In the high rye | -15% damage taken | Friedland |
| General Grouchy | First to Heinrichsdorf | +1 move | Friedland |
| Marshal Ney | Neither right nor left | +15% damage dealt | Friedland |
| Prince Bagration | The rear guard of an army | -15% damage taken | Friedland |
| General Dokhturov | Last to leave | -15% damage taken | Friedland |
| Emperor Napoleon | Five hundred guns | +1 artillery range | Borodino |
| Marshal Davout | The Iron Marshal | -15% damage taken | Borodino |
| Marshal Ney | In front of everybody | +15% damage dealt | Borodino |
| King Murat | The best-dressed man in the army | +1 move | Borodino |
| General Caulaincourt | In by the back door | +15% damage dealt | Borodino |
| General Kutuzov | In no hurry | -15% damage taken | Borodino |
| General Barclay | In full dress uniform | -15% damage taken | Borodino |
| Prince Bagration | The rear guard of an army | -15% damage taken | Borodino |
| General Raevsky | Raevsky's redoubt | -15% damage taken | Borodino |
| Ataman Platov | Around the back | +1 move | Borodino |
| General Kutaisov | Until they sit on the cannon | +1 artillery range | Borodino |
| Emperor Napoleon | The Emperor's daughters | +1 artillery range | Waterloo |
| Marshal Ney | Five horses in one day | +15% damage dealt | Waterloo |
| General d'Erlon | Straight up the hill | +15% damage dealt | Waterloo |
| General Lobau | My sheep is a lion | -15% damage taken | Waterloo |
| General Cambronne | One word | -15% damage taken | Waterloo |
| The Duke of Wellington | On the other side of the hill | -15% damage taken | Waterloo |
| Lord Uxbridge | At a gallop | +15% damage dealt | Waterloo |
| General Picton | Umbrella and top hat | +15% damage dealt | Waterloo |
| General Ponsonby | Does not stop | +15% damage dealt | Waterloo |
| Colonel Macdonell | Shuts the gate | -15% damage taken | Waterloo |
| Major Baring | To the last cartridge | -15% damage taken | Waterloo |
| Marshal Blücher | Marshal Forwards | +1 move | Waterloo |
| General Bülow | By way of Plancenoit | +15% damage dealt | Waterloo |

Nobody can deceive Napoleon when the computer leads his army: a unit that is ready to give ground looks to him as tough as it is.

## 29. The Napoleonic battles

| Battle | First | Turns | Time runs out | Goals | Breaks below |
| --- | --- | --- | --- | --- | --- |
| Rivoli | French | 11 | French | French: take ; Austrian: hold Rivoli and Osteria | French 20%, Austrian 20% |
| The Pyramids | French | 10 | Mamluk | French: hold Embabeh and Biktil; Mamluk: take  | French 20%, Mamluk 20% |
| Marengo | Austrian | 12 | French | French: take ; Austrian: hold Marengo and San Giuliano | French 20%, Austrian 20% |
| Austerlitz | Allied | 14 | Allied | French: hold Pratzeberg and Stare Vinohrady; Allied: take Vienna road or Schlapanitz | French 20%, Allied 20% |
| Friedland | Russian | 11 | Russian | French: take Friedland; Russian: hold Posthenen and Heinrichsdorf | French 20%, Russian 20% |
| Borodino | French | 12 | Russian | French: hold Great Redoubt and The flèches; Russian: take  | French 20%, Russian 20% |
| Waterloo | French | 13 | Allied | French: hold Mont-Saint-Jean and La Haye Sainte; Allied: take  | French 20%, Allied 20% |

**Rivoli.** The Austrians have to hold both Rivoli and Osteria at once. The cliffs beside the gorge stop everybody, but can be fired over. Masséna comes on turn 3, Lusignan behind the French on turn 5, and Rey behind him on turn 8. The French army cannot break until all of its men have come.

**The Pyramids.** The French infantry fights in [squares](#7-what-only-some-units-can-do). The French have to hold both Embabeh and Biktil at once. The guns of Embabeh stand on frames, and the computer never moves them.

**Marengo.** The Austrians have to hold both Marengo and San Giuliano at once. The brook in front of Marengo can be crossed only at one bridge and two fords. Bonaparte comes with the Guard on turn 4, and Desaix on turn 8. Neither army can break until all of its men have come.

**Friedland.** The French need only the town. The Russians have to hold both Posthenen and Heinrichsdorf at once, or keep the town until dark. The mill stream can be crossed only at the bridge and the fords. The Emperor comes with Ney on turn 5, and Victor on turn 6. Neither army can break until all of its men have come. After that the Russians can, even while the town is at 200/200.

**Borodino.** The French have to hold both the Great Redoubt and the flèches at once. The Kolocha can be crossed only at the bridge and the fords, and the ravine of the Semyonovka slows everybody down like a ford. Neither army can break until all of its men have come. Only the guns of the French Guard are in the battle.

**Waterloo.** The French have to hold both La Haye Sainte and Mont-Saint-Jean at once before dark. The Prussians come from the east on turns 8, 9, 10 and 11. The Allies cannot break until all of them have come; the French can break at any time.

**Austerlitz.** Fog until turn 2: fire from more than 1 tile away does 35% less. The French have to hold both ends of the Pratzen heights at once. The Allies need only one of their two places. Davout's men come up the road from Vienna on turns 3 and 4.

### Green and veteran units of the Napoleonic battles

| Battle | Veterans | Green |
| --- | --- | --- |
| Rivoli | 4th Light Infantry (+1); 17th Light Infantry (+1); 32nd Regiment of the Line (+1); 18th Regiment of the Line (+1); 75th Regiment of the Line (+1) | Liptay's Brigade, First (−1); Liptay's Brigade, Second (−1); Koblos's Brigade, First (−1); Koblos's Brigade, Second (−1); Ocskay's Brigade, First (−1); Reuss's Brigade, First (−1); Reuss's Brigade, Second (−1); Lusignan's Brigade, First (−1); Lusignan's Brigade, Second (−1) |
| The Pyramids | Reynier's Square, Front (+1); Dugua's Square, Front (+1); Dugua's Square, Rear (+1); Vial's Square, Front (+1); Bon's Square (+1); Rampon's Column (+1); Murad Bey's Own (+2); Murad Bey's Household (+1); Ayyub Bey's Mamluks (+1); Mamluks of the Older Houses (+1) | Villagers of the Delta (−2); Villagers of the Nile (−2); Guns of Embabeh, North (−1); Guns of Embabeh, Corner (−1); Guns of Embabeh, West (−1) |
| Marengo | Kellermann's Heavy Cavalry (+2); Grenadiers of the Consular Guard (+1); Horse of the Consular Guard (+1); 9th Light Infantry (+1) | – |
| Austerlitz | Morand's Brigade (+1); Thiébault's Brigade (+1); Grenadiers and Chasseurs of the Guard (+1); Horse of the Guard (+2); Preobrazhensky Guards (+1); Semenovsky and Izmailovsky Guards (+1); Horse Guards (+2); Friant's Men (Heudelet) (+1); Friant's Men (Lochet) (+1); Friant's Men (Kister) (+1) | Jurczek's Brigade (−1) |
| Friedland | Sénarmont's Battery (+1) | – |
| Borodino | Morand's Division (+1); The Guard's Twelve-Pounders (+1); Compans's First Line (+1); Friant's Division (+1) | Neverovsky's Division (−1) |
| Waterloo | Foy's First Brigade (+1); Foy's Second Brigade (+1); Bachelu's Division (+1); Quiot's First Brigade (+1); Quiot's Second Brigade (+1); Donzelot's First Brigade (+1); Donzelot's Second Brigade (+1); Marcognet's Division (+1); Milhaud's Cuirassiers (+1); Kellermann's Cuirassiers (+1); Light Horse of the Guard (+1); Heavy Horse of the Guard (+1); Grenadiers of the Old Guard (+2); Chasseurs of the Old Guard (+2); Horse Guns of the Guard (+1); Baring's German Riflemen (+1); Byng's Foot Guards (+1); Maitland's Foot Guards (+1); Kempt's Brigade and the 95th Rifles (+1) | Kielmansegge's Hanoverians (−1); Bylandt's Dutch and Belgians (−1); Best's and Vincke's Hanoverians (−1); Trip's Dutch Carabiniers (−1); Brunswickers (−1); Chassé's Dutch and Belgians (−1); Hiller's Brigade (−1); Ryssel's Brigade (−1) |

# The Crusades

The units, the ground, the commanders and the battles of the Crusades.

## 30. The units of the Crusades

| Unit | Move | Range | Moves and attacks | Takes objectives | Nerve |
| --- | --- | --- | --- | --- | --- |
| Spearmen (Spear) | 4 | 1 | yes | yes | 6 |
| Crossbowmen (XBow) | 4 | 1–2 | yes | yes | 6 |
| Foot bowmen (Bow) | 4 | 1–3 | no | yes | 5 |
| Mailed men on foot (MoF) | 3 | 1 | yes | yes | 8 |
| Knights (Kn) | 6 | 1 | yes | no | 7 |
| Brother knights (Bro) | 6 | 1 | yes | no | 9 |
| Mounted bowmen (MBow) | 7 | 1–2 | yes | no | 5 |
| Mamluks (Mam) | 6 | 1–2 | yes | no | 7 |
| Raiders (Raid) | 8 | 1 | yes | no | 5 |
| Great Standard (Std) | 3 | 1 | yes | no | 9 |
| Wall guards (Wall) | 4 | 1–2 | yes | yes | 6 |
| Miners (Min) | 4 | 1 | yes | no | 6 |
| Mangonels (Mang) | 1 | 2–5 | no | no | 6 |

- **Nerve** is how many times in 10 a unit holds when it is hit hard.
- **Shoot and ride back:** mounted bowmen who move, attack from more than 1 tile away, and needed no more than half their Move to get there, go back at once to where they began the turn. The target answers first, if it can reach them. They stay where they are if they are routed, or if somebody else stands there by then.
- **Moves and attacks:** foot bowmen may move, or shoot, but not both in one turn.
- **Mounted units** cannot take an objective. All of them can dismount: on foot they take objectives, and can mount up again. Either one ends their turn. Knights, brother knights and mamluks become mailed men on foot, mounted bowmen foot bowmen, and raiders spearmen, each with everything that kind has.
- **Charge:** knights and brother knights do 35% more damage, mamluks 20% and raiders 15%, when they attack 2 tiles or more from where they began the turn, at a target in the open. The rest is as in [facing](#facing).
- **The great standard** gives a friendly unit on one of the 4 tiles beside it 2 more Nerve, in place of the 1 more for any other friend beside it. It takes no objectives.

## 31. Damage in the Crusades

The equation, and what each part of it is, are in [chapter 5](#damage). These are the numbers for it.

### Damage, armor and toughness in the Crusades

| Unit | Class | Melee | Ranged | Armor | Toughness | Its damage to others |
| --- | --- | --- | --- | --- | --- | --- |
| Spearmen | foot | 19 | – | 2 | 2 | horse ×1.25 |
| Crossbowmen | foot | 11 | 18 | 2 | 1 | – |
| Foot bowmen | light troops | 8 | 14 | 0 | 1 | – |
| Mailed men on foot | foot | 21 | – | 4 | 2 | – |
| Knights | horse | 23 | – | 4 | 2 | a charge +35% |
| Brother knights | horse | 23 | – | 4 | 2 | a charge +35% |
| Mounted bowmen | horse | 10 | 14 | 0 | 2 | – |
| Mamluks | horse | 20 | 13 | 3 | 2 | a charge +20% |
| Raiders | horse | 18 | – | 0 | 2 | foot ×0.75, a charge +15% |
| Great Standard | foot | 18 | – | 3 | 4 | – |
| Wall guards | foot | 14 | 14 | 2 | 1 | – |
| Miners | foot | 12 | – | 3 | 1 | – |
| Mangonels | engines | – | 60 | 3 | 3 | ignores armor and toughness |

### Damage table of the Crusades: melee

With the attacker at full power, on open ground, with average luck and no bonuses. Rows attack, columns are hit, and – is none at all.

| Attacker | Spear | XBow | Bow | MoF | Kn | Bro | MBow | Mam | Raid | Std | Wall | Min | Mang |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Spearmen | 14 | 15 | 17 | 12 | 15 | 15 | 19 | 16 | 19 | 10 | 15 | 14 | 11 |
| Crossbowmen | 7 | 8 | 10 | 6 | 6 | 6 | 9 | 6 | 9 | 5 | 8 | 7 | 6 |
| Foot bowmen | 5 | 5 | 7 | 3 | 3 | 3 | 6 | 4 | 6 | 3 | 5 | 5 | 4 |
| Mailed men on foot | 15 | 17 | 19 | 14 | 14 | 14 | 17 | 14 | 17 | 11 | 17 | 16 | 13 |
| Knights | 17 | 19 | 21 | 15 | 15 | 15 | 18 | 16 | 18 | 12 | 19 | 18 | 14 |
| Brother knights | 17 | 19 | 21 | 15 | 15 | 15 | 18 | 16 | 18 | 12 | 19 | 18 | 14 |
| Mounted bowmen | 6 | 7 | 9 | 5 | 5 | 5 | 8 | 6 | 8 | 4 | 7 | 6 | 5 |
| Mamluks | 14 | 16 | 18 | 13 | 13 | 13 | 16 | 14 | 16 | 10 | 16 | 15 | 12 |
| Raiders | 10 | 11 | 16 | 8 | 11 | 11 | 14 | 12 | 14 | 7 | 11 | 10 | 11 |
| Great Standard | 13 | 14 | 16 | 11 | 11 | 11 | 14 | 12 | 14 | 9 | 14 | 14 | 11 |
| Wall guards | 10 | 11 | 13 | 8 | 8 | 8 | 11 | 9 | 11 | 7 | 11 | 10 | 8 |
| Miners | 8 | 9 | 11 | 6 | 6 | 6 | 10 | 7 | 10 | 5 | 9 | 8 | 6 |

### Damage table of the Crusades: ranged

| Attacker | Spear | XBow | Bow | MoF | Kn | Bro | MBow | Mam | Raid | Std | Wall | Min | Mang |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Crossbowmen | 13 | 14 | 16 | 11 | 11 | 11 | 14 | 12 | 14 | 9 | 14 | 14 | 11 |
| Foot bowmen | 10 | 11 | 13 | 8 | 8 | 8 | 11 | 9 | 11 | 7 | 11 | 10 | 8 |
| Mounted bowmen | 10 | 11 | 13 | 8 | 8 | 8 | 11 | 9 | 11 | 7 | 11 | 10 | 8 |
| Mamluks | 9 | 10 | 12 | 7 | 7 | 7 | 10 | 8 | 10 | 6 | 10 | 9 | 7 |
| Wall guards | 10 | 11 | 13 | 8 | 8 | 8 | 11 | 9 | 11 | 7 | 11 | 10 | 8 |
| Mangonels | 60 | 60 | 60 | 60 | 60 | 60 | 60 | 60 | 60 | 60 | 60 | 60 | 60 |

## 32. The ground of the Crusades

The number is what a tile costs to enter, and – means that the unit cannot go there. Each ★ takes 10% off a hit on a unit there.

| Terrain | Cover | Nerve | Spear, XBow, Bow, MoF, Min | Kn, Bro, MBow, Mam, Raid | Std, Mang | Wall |
| --- | --- | --- | --- | --- | --- | --- |
| Plain | ★ shots | – | 1 | 1 | 1 | 1 |
| Road | – | – | 1 | 1 | 1 | 1 |
| Woods | ★★ | – | 1 | 2 | 2 | 1 |
| Hillock | ★★★ | – | 2 | 2 | 2 | 2 |
| Stream | – | – | – | – | – | – |
| Sea | – | – | – | – | – | – |
| Ford | – | – | 2 | 2 | 3 | 2 |
| Farm | ★★ | +1 | 1 | 1 | 1 | 1 |
| Town | ★★★ | +1 | 1 | 1 | 1 | 1 |
| Orchard | ★★ | – | 1 | 2 | 2 | 1 |
| Stakes | – | – | 2 | – | – | 2 |
| Deep sand | – | – | 2 | 3 | 3 | 2 |
| Ravine | ★★ | – | 2 | – | – | 2 |
| Marsh | – | – | 3 | – | – | 3 |
| City wall | ★★★ | +1 | – | – | – | 1 |
| Breach | ★ | – | 2 | – | – | 2 |
| Objective | ★★★ | – | 1 | 1 | 1 | 1 |

## 33. The commanders of the Crusades

A commander's units have more Nerve while the commander is on the field ([chapter 8](#8-commanders)). Some have an advantage of their own:

| Commander | Known for | Their units | At |
| --- | --- | --- | --- |
| King Baldwin | Sixteen, and in front | +15% damage dealt | Montgisard |
| Raynald of Châtillon | Fifteen years in a dungeon | +15% damage dealt | Montgisard |
| Odo of Saint-Amand | Straight for the Sultan | +15% damage dealt | Montgisard |
| Saladin | A thousand men in saffron | -15% damage taken | Montgisard |
| Taqi al-Din | He rode at the Templars | +15% damage dealt | Montgisard |
| Ivelin the Armenian | Ahead of everybody | +1 move | Montgisard |
| King Guy | Three charges from the hill | -15% damage taken | Hattin |
| Raymond of Tripoli | He got through | +1 move | Hattin |
| Gerard de Ridefort | He never counted the enemy | +15% damage dealt | Hattin |
| Raynald of Châtillon | Nothing to hope for | +15% damage dealt | Hattin |
| Saladin | He could wait | -15% damage taken | Hattin |
| Taqi al-Din | Between them and the spring | -15% damage taken | Hattin |
| Gokbori | The Blue Wolf | +15% damage dealt | Hattin |
| Balian of Ibelin | Let off his promise | -15% damage taken | Jerusalem |
| Saladin | In no hurry | -15% damage taken | Jerusalem |
| Miner of Aleppo | Knows where to dig | +15% damage dealt | Jerusalem |
| King Guy | Nothing left to lose | -15% damage taken | Acre |
| Conrad of Montferrat | Saved Tyre | +15% damage dealt | Acre |
| Geoffrey of Lusignan | Holds the camp | -15% damage taken | Acre |
| Gerard de Ridefort | Still not counting | +15% damage dealt | Acre |
| Saladin | Waits until they turn | +15% damage dealt | Acre |
| Taqi al-Din | Only pretending | +1 move | Acre |
| Gokbori | The Blue Wolf | +15% damage dealt | Acre |
| Qaraqush | His own wall | -15% damage taken | Acre |
| King Richard | The Lionheart | +15% damage dealt | Arsuf |
| Garnier de Nablus | It must be endured | -15% damage taken | Arsuf |
| Robert de Sablé | Always in the van | -15% damage taken | Arsuf |
| Henry of Champagne | The wall of the column | -15% damage taken | Arsuf |
| James of Avesnes | The best knight in the army | +15% damage dealt | Arsuf |
| William des Barres | The third charge | +15% damage dealt | Arsuf |
| Saladin | Seventeen men and a drum | -15% damage taken | Arsuf |
| Al-Adil | He stood | -15% damage taken | Arsuf |
| Taqi al-Din | The yellow banners | +15% damage dealt | Arsuf |
| Musek | Down from the mountains | +1 move | Arsuf |
| King Richard | The Lionheart | +15% damage dealt | Jaffa |
| Count Henry | Down on one knee | -15% damage taken | Jaffa |
| Earl of Leicester | Will not move | -15% damage taken | Jaffa |
| Saladin | One more time | +15% damage dealt | Jaffa |
| Al-Zahir | The only one who went in | +15% damage dealt | Jaffa |

## 34. The battles of the Crusades

| Battle | First | Turns | Time runs out | Goals | Breaks below |
| --- | --- | --- | --- | --- | --- |
| Montgisard | Crusader | 10 | Ayyubid | Crusader: take Montgisard; Ayyubid: take The road to Ascalon | Crusader 20%, Ayyubid 20% |
| Hattin | Crusader | 12 | Ayyubid | Crusader: take The springs of Hattin or Tiberias (300 points); Ayyubid: take  | Crusader 20%, Ayyubid 20% |
| Jerusalem | Ayyubid | 14 | Crusader | Crusader: take ; Ayyubid: take The Market | Crusader 20%, Ayyubid 20% |
| Acre | Crusader | 12 | Ayyubid | Crusader: take Saladin's Tent; Ayyubid: take Mount Turon | Crusader 20%, Ayyubid 20% |
| Arsuf | Ayyubid | 12 | Ayyubid | Crusader: hold Arsuf and Saladin's hillock; Ayyubid: take The baggage | Crusader 20%, Ayyubid 20% |
| Jaffa | Ayyubid | 11 | Crusader | Crusader: take ; Ayyubid: take Richard's Camp or The Gate of Jaffa | Crusader 20%, Ayyubid 20% |

**Montgisard.** The battle is over at once if the Sultan's Guard, which Saladin leads himself, is destroyed or routed. Six units of his horsemen are not ready on turn 1: they do not strike back, and lose that turn.

**Jaffa.** The tent pegs in front of the Crusader line stop horses. Men on foot pick their way through, and are hit 10% harder there. Two more units come to Richard on turn 5. When the computer leads Saladin's army, it attacks in waves, on turns 1, 2 and 4.

**Hattin.** The Crusaders are [thirsty](#7-what-only-some-units-can-do) from the start, and parched from turn 5. They win with either of the two places. Some brush between the armies is on fire on turn 1.

**Jerusalem.** The city's wall has a strength of 30, and of 18 at the northeast corner. Mangonels and miners bring it down, up to 5 a turn for each unit. Only wall guards can stand on it. Where it falls there is a breach, and men on foot can climb in. Three more units come to Saladin on turn 3.

**Acre.** Nobody can bring down the walls of the city. Its garrison comes and goes by a gate at the top. The computer keeps it inside until turn 4.

**Arsuf.** The Crusaders have to hold Arsuf and Saladin's hillock at once. Saladin's army cannot break until one of the two has begun to be taken ([chapter 10](#10-winning)).

### Green and veteran units of the Crusades

| Battle | Veterans | Green |
| --- | --- | --- |
| Montgisard | Knights Templar (+1); The Sultan's Guard (+1); Mamluks in Saffron (+1) | Horsemen of Egypt, First (−1); Horsemen of Egypt, Second (−1); Horsemen of Egypt, Third (−1); Horsemen of Egypt, Fourth (−1) |
| Hattin | Knights Templar (+1); Knights Hospitaller (+1); Taqi al-Din's Horsemen (+1); The Sultan's Guard (+1); Royal Mamluks (+1) | Volunteers on Foot (−1); Volunteers (−1) |
| Jerusalem | Miners of Aleppo (+1); Royal Mamluks on Foot (+1); The Sultan's Guard (+1); Miners of Khurasan (+1) | Knights Since Yesterday (−1); Bakers of Jerusalem (−1); Refugees of Nablus (−1); Volunteers (−1) |
| Acre | Knights Templar (+1); Knights Hospitaller (+1); The Sultan's Guard (+1); Shirkuh's Old Mamluks (+1) | Pilgrims in the Ditch (−1); Horsemen of Diyar Bakr (−1); Servants of the Tents (−1) |
| Arsuf | Richard's Household Knights (+1); Taqi al-Din's Yellow Banners (+1); The Sultan's Guard (+1); Royal Mamluks (+1) | – |
| Jaffa | Sergeants of the Left (+1); Count Henry's Knights (+1); Sergeants of the Center (+1); Leicester's Knights (+1); Sergeants of the Right (+1); Genoese, First (+1); Everybody with a Horse (+1); The Sultan's Guard (+1) | Al-Janah's Horsemen (−1); Royal Mamluks, Second (−1); Horsemen of Egypt (−1); Kurds on Foot (−1); More Kurds on Foot (−1) |

# Japan's Warring States

The units, the ground, the commanders and the battles of Japan's Warring States.

## 35. The units of Japan

| Unit | Move | Range | Moves and attacks | Takes objectives | Nerve |
| --- | --- | --- | --- | --- | --- |
| Ashigaru Spearmen (Spear) | 4 | 1 | yes | yes | 5 |
| Ashigaru Archers (Bow) | 4 | 1–3 | no | yes | 5 |
| Matchlock Gunners (Gun) | 4 | 1–2 | yes | yes | 5 |
| Samurai on Foot (Sam) | 4 | 1 | yes | yes | 7 |
| Mounted Samurai (SamH) | 6 | 1 | yes | no | 7 |
| Household Guard (Guard) | 4 | 1 | yes | yes | 9 |
| Great Standard (Std) | 4 | 1 | yes | no | 8 |

- **Samurai** can mount and dismount, as knights do. On foot they take objectives, and on a horse they do not.
- **Charge.** Mounted samurai do 25% more damage when they come from 2 tiles away or more over open ground.
- **Matchlocks** are fired on the move and in one turn with it. A wet day makes them and the bows weaker, and nothing else: a spear is as sharp in the rain.
- **The great standard** gives a friendly unit on one of the 4 tiles beside it 2 more Nerve, in place of the 1 more for any other friend beside it. It takes no objectives.

## 36. Damage in Japan

The equation, and what each part of it is, are in [chapter 5](#damage). These are the numbers for it.

### Damage, armor and toughness in Japan

| Unit | Class | Melee | Ranged | Armor | Toughness | Its damage to others |
| --- | --- | --- | --- | --- | --- | --- |
| Ashigaru Spearmen | foot | 18 | – | 2 | 2 | horse ×1.3 |
| Ashigaru Archers | light troops | 9 | 13 | 1 | 1 | – |
| Matchlock Gunners | light troops | 9 | 20 | 1 | 1 | – |
| Samurai on Foot | foot | 22 | – | 3 | 2 | – |
| Mounted Samurai | horse | 21 | – | 3 | 2 | a charge +25% |
| Household Guard | foot | 23 | – | 4 | 2 | – |
| Great Standard | foot | 14 | – | 3 | 3 | – |

### Damage table of Japan: melee

| Attacker | Spear | Bow | Gun | Sam | SamH | Guard | Std |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Ashigaru Spearmen | 13 | 15 | 15 | 12 | 16 | 11 | 11 |
| Ashigaru Archers | 6 | 7 | 7 | 5 | 5 | 4 | 4 |
| Matchlock Gunners | 6 | 7 | 7 | 5 | 5 | 4 | 4 |
| Samurai on Foot | 16 | 19 | 19 | 15 | 15 | 14 | 13 |
| Mounted Samurai | 15 | 18 | 18 | 14 | 14 | 14 | 13 |
| Household Guard | 17 | 20 | 20 | 16 | 16 | 15 | 14 |
| Great Standard | 10 | 12 | 12 | 9 | 9 | 8 | 8 |

### Damage table of Japan: ranged

| Attacker | Spear | Bow | Gun | Sam | SamH | Guard | Std |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Ashigaru Archers | 9 | 11 | 11 | 8 | 8 | 7 | 7 |
| Matchlock Gunners | 14 | 17 | 17 | 14 | 14 | 13 | 12 |

## 37. The ground of Japan

The number is what a tile costs to enter, and – means that the unit cannot go there. Each ★ takes 10% off a hit on a unit there.

| Terrain | Cover | Nerve | Spear, Bow, Gun, Sam, Guard, Std | SamH |
| --- | --- | --- | --- | --- |
| Grass | ★ shots | – | 1 | 1 |
| Road | – | – | 1 | 1 |
| Pine woods | ★★ | – | 1 | 2 |
| Hill | ★★★ | – | 2 | 2 |
| River | – | – | – | – |
| Sea | – | – | – | – |
| Ford | – | – | 2 | 2 |
| Bridge | – | – | 1 | 1 |
| Farm | ★★ | +1 | 1 | 1 |
| Village | ★★★ | +1 | 1 | 1 |
| Palisade | ★★★ | – | 1 | 2 |
| Horse fence | – | – | 2 | – |
| Rice paddy | – | – | 2 | 3 |
| Mountain | – | – | – | – |
| Ravine | ★★ | – | 2 | – |
| Bog | – | – | 3 | – |
| Objective | ★★★ | – | 1 | 1 |

## 38. The commanders of Japan

A commander's units have more Nerve while the commander is on the field ([chapter 8](#8-commanders)). Some have an advantage of their own:

| Commander | Known for | Their units | At |
| --- | --- | --- | --- |
| Oda Nobunaga | Straight up the hill | +15% damage dealt | Okehazama |
| Mori Yoshinari | First through the gate | +15% damage dealt | Okehazama |
| Sassa Narimasa | For his brother | +15% damage dealt | Okehazama |
| Maeda Toshiie | Wants his job back | +15% damage dealt | Okehazama |
| Ii Naomori | Holds the road | -15% damage taken | Okehazama |
| Matsui Munenobu | Will not leave | -15% damage taken | Okehazama |
| Okabe Motonobu | Does not hand over castles | -15% damage taken | Okehazama |
| Sakai Tadatsugu | Seen worse | -15% damage taken | Mikatagahara |
| Honda Tadakatsu | Not a scratch | +15% damage dealt | Mikatagahara |
| Okubo Tadayo | After dark | +15% damage dealt | Mikatagahara |
| Hirate Hirohide | Stays | -15% damage taken | Mikatagahara |
| Takeda Shingen | As a mountain | -15% damage taken | Mikatagahara |
| Takeda Katsuyori | Me first | +15% damage dealt | Mikatagahara |
| Yamagata Masakage | The red armor | +15% damage dealt | Mikatagahara |
| Baba Nobuharu | Knows a trap | -15% damage taken | Mikatagahara |
| Oda Nobunaga | In a hurry | +15% damage dealt | Nagashino |
| Sassa Narimasa | Not yet. Now | +15% damage dealt | Nagashino |
| Okubo Tadayo | In front of the fence | +15% damage dealt | Nagashino |
| Honda Tadakatsu | Not a scratch | +15% damage dealt | Nagashino |
| Sakai Tadatsugu | Out of the dark | +15% damage dealt | Nagashino |
| Okudaira Sadamasa | Not one step | -15% damage taken | Nagashino |
| Baba Nobuharu | Last to leave | -15% damage taken | Nagashino |
| Yamagata Masakage | The red armor | +15% damage dealt | Nagashino |
| Naito Masatoyo | All the same | +15% damage dealt | Nagashino |
| Hashiba Hideyoshi | His great chance | +15% damage dealt | Yamazaki |
| Kuroda Kanbei | Thought of it before | -15% damage taken | Yamazaki |
| Takayama Ukon | His own doorstep | -15% damage taken | Yamazaki |
| Ikeda Tsuneoki | For his foster brother | +15% damage dealt | Yamazaki |
| Saito Toshimitsu | Too late to stop | +15% damage dealt | Yamazaki |
| Mimaki Kaneaki | Get away, my lord | -15% damage taken | Yamazaki |
| Tokugawa Ieyasu | Had waited for this | +15% damage dealt | Nagakute |
| Ii Naomasa | The red devils | +15% damage dealt | Nagakute |
| Sakakibara Yasumasa | Before breakfast | +15% damage dealt | Nagakute |
| Niwa Ujishige | Not past here | -15% damage taken | Nagakute |
| Mori Nagayoshi | The Demon | +15% damage dealt | Nagakute |
| Hori Hidemasa | Let them come close | -15% damage taken | Nagakute |
| Tokugawa Ieyasu | Has waited longer than this | -15% damage taken | Sekigahara |
| Fukushima Masanori | The first spear | +15% damage dealt | Sekigahara |
| Ii Naomasa | The red devils | +15% damage dealt | Sekigahara |
| Kuroda Nagamasa | For Ishida in person | +15% damage dealt | Sekigahara |
| Honda Tadakatsu | Never been wounded | -15% damage taken | Sekigahara |
| Ishida Mitsunari | Everything on the list | -15% damage taken | Sekigahara |
| Shima Sakon | His voice alone | +15% damage dealt | Sekigahara |
| Shimazu Yoshihiro | We fight our own battle | -15% damage taken | Sekigahara |
| Ukita Hideie | For Hideyoshi's son | -15% damage taken | Sekigahara |
| Otani Yoshitsugu | Knew it, and came | -15% damage taken | Sekigahara |

## 39. The battles of Japan

| Battle | First | Turns | Time runs out | Goals | Breaks below |
| --- | --- | --- | --- | --- | --- |
| Okehazama | Oda | 12 | Imagawa | Oda: take Yoshimoto's Camp; Imagawa: take Nakajima Fort | Oda 20%, Imagawa 20% |
| Mikatagahara | Tokugawa | 12 | Takeda | Tokugawa: take Hoda Slope; Takeda: take Hamamatsu Castle | Tokugawa 20%, Takeda 20% |
| Nagashino | Oda | 12 | Oda | Oda: hold Tobigasu and Katsuyori's Camp; Takeda: hold Nagashino Castle and Nobunaga's Camp | Oda 20%, Takeda 20% |
| Yamazaki | Hashiba | 12 | Akechi | Hashiba: take Gobozuka; Akechi: hold Yamazaki and Mount Tennozan | Hashiba 20%, Akechi 20% |
| Nagakute | Tokugawa | 12 | Hashiba | Tokugawa: take Nagakute; Hashiba: hold Iwasaki Castle and Fujigane Hill | Tokugawa 20%, Hashiba 20% |
| Sekigahara | East | 14 | West | East: take Mount Sasao; West: take Momokubari | East 20%, West 20% |

**Okehazama.** The battle is over at once if Yoshimoto's Household, which he leads himself, is destroyed. All of his army is at lunch, but for the samurai of Ii Naomori and Matsui Munenobu and the garrison of Narumi Castle: it loses turns 1 and 2, and does not strike back until the end of turn 4. There is a thunderstorm on turns 2 and 3. Two more units come to the Imagawa from the south on turn 8.

**Mikatagahara.** Either general can be killed, and that ends the battle at once: Tokugawa Ieyasu leads his Horse Guards himself, and Takeda Shingen his Household. It snows on turns 3 and 4, and the sun sets at about five, on turn 5. Two more units come to the Takeda from the north on turn 3.

**Nagashino.** Each side has two places to take, and wins at once with both: Tobigasu and Katsuyori's Camp for the Oda and Tokugawa, Nagashino Castle and Nobunaga's Camp for the Takeda. Oda Nobunaga leads his Horse Guards himself, and if they are destroyed the battle is lost. Takeda Katsuyori got away, and here his army fights on without him. No horse can cross the horse fence. Units on foot can, but are easier to hit on it, and bows and matchlocks shoot over it.

**Yamazaki.** Either general can be killed, and that ends the battle at once: Hashiba Hideyoshi leads his Household himself, and Akechi Mitsuhide his Horse Guards. The Akechi need both Yamazaki and Mount Tennozan to win by places, and nobody is on the mountain at the beginning. It rains on turns 1 to 3 and 7 and 8. Three more units come to the Hashiba from the west on turn 3.

**Nagakute.** Either general can be killed, and that ends the battle at once: Tokugawa Ieyasu leads his Horse Guards himself, and Ikeda Tsuneoki his Household. The Hashiba need both Iwasaki Castle and Fujigane Hill to win by places. Hashiba Hidetsugu's four units in Hakusan Wood are at breakfast on turn 1: they do not hit back, and sit out their own turn. Turn 1 is before sunrise, and shots from farther than the next tile do less damage.

**Sekigahara.** Tokugawa Ieyasu leads his Horse Guards himself, and if they are destroyed the East has lost. Turns 1 and 2 are in fog: shots from farther than the next tile do less damage.

Nine units of the West have three dots over them: they wait to see who wins. They take no orders, and count for neither army, though they fight back when they are attacked. When they make up their minds they look at which army has more of its strength left.

- Kobayakawa's four units on Mount Matsuo look at the start of turn 6, and the two lords beside Otani at the start of turn 7. If the West has as much left as the East, or more, they fight for the West. If not, they change sides, and count as units of the East from then on.
- The three units of the Mori on Mount Nangu look at the start of every turn from turn 7 on. They come down when the West has as much left as the East, or more, and never change sides.
- Whoever is attacked before that makes up his mind when the turn ends. The Mori then fight for the West in any case.

### Green and veteran units of Japan

| Battle | Veterans | Green |
| --- | --- | --- |
| Okehazama | Nobunaga's Horse Guards (+1); Nobunaga's Foot Guards (+1); The Uninvited (+1) | Spears of Iinoya (−1); Archers of the Van (−1); Gunners of the Van (−1); Men of Kuno (−1); Men of Yui (−1); Men of Kanbara (−1); Archers of Sunpu (−1) |
| Mikatagahara | Ieyasu's Horse Guards (+1); Ishikawa Kazumasa's Men (+1); Honda Tadakatsu's Men (+1); Sakai Tadatsugu's Men (+1); Yamagata's Red Horsemen (+1); Yamagata's Red Samurai (+1); Baba Nobuharu's Men (+1); Shingen's Household (+1) | Sakuma Nobumori's Spears (−1); Takigawa Kazumasu's Gunners (−1) |
| Nagashino | Okubo Tadayo's Gunners (+1); Honda Tadakatsu's Men (+1); Garrison of Nagashino (+1); Baba Nobuharu's Men (+1); Naito Masatoyo's Men (+1); Obata's Red Horsemen (+1); Yamagata's Red Horsemen (+1); Yamagata's Red Samurai (+1) | Archers of the Forts (−1) |
| Yamazaki | Takayama Ukon's Men (+1); Nakagawa Kiyohide's Men (+1); Hideyoshi's Household (+1); Saito Toshimitsu's Men (+1); Mimaki Kaneaki's Men (+1) | Ajiki Sadayuki's Spears (−1); Tsuda Nobuharu's Spears (−1) |
| Nagakute | Ieyasu's Horse Guards (+1); Ii Naomasa's Red Horsemen (+1); Ii Naomasa's Red Samurai (+1); Garrison of Iwasaki (+1); Hori Hidemasa's Men (+1); Mori Nagayoshi's Men (+1) | Hidetsugu's Household (−1); Kinoshita Sukehisa's Spears (−1); Hasegawa Hidekazu's Spears (−1) |
| Sekigahara | Honda Tadakatsu's Men (+1); Ii Naomasa's Red Horsemen (+1); Fukushima Masanori's Men (+1); Shima Sakon's Spears (+1); Shimazu Yoshihiro's Men (+1); Gunners of Satsuma (+1); Otani Yoshitsugu's Men (+1) | Wakisaka Yasuharu's Spears (−1); Ogawa Suketada's Spears (−1) |

# The rest

For whoever has read this far.

## 40. The giant enemy crab

Only for whoever presses Get crabby. While it lives the war waits: the armies cannot attack each other, objectives cannot be taken, and its turns do not count toward the last one. It has 1000 health, and it is not small, it is just simply far away.

## Changing a rule

For whoever makes the game follow this file:

1. Run `npx vitest run tests/rulebook.test.ts`, and for the ancient tables `SETTING=macedon npx vitest run macedon/tests/rulebook.test.ts`, and for Napoleon's `npx vitest run --project game napoleon/tests/rulebook.test.ts`, and for the Crusades and Japan the same with `crusades` and `sengoku`. They list every table cell and number that differs from the code, and with `UPDATE_RULES=1` they write the tables anew from the code. For the text, see what changed with `git diff RULES.md`, or `git log -p RULES.md` if it was committed already.
2. Change the code: what the ground does is in `src/engine/ground.ts` for all wars, units, damage and the names of the ground are in `uncivil/src/units.ts`, `macedon/src/units.ts`, `napoleon/src/units.ts`, `crusades/src/units.ts` and `sengoku/src/units.ts`, the rest in `src/engine/`, and a battle's own numbers in its file in `scenario/` beside those.
3. Change what else tells of it: the help in the game, the README, the tutorial, and CHANGES.md if it is major. The site's page How to play (`/rules/`) is made from this file, all but the battles and the crab, each time the site is built (`scripts/site.ts`), so it follows by itself; only its first steps, at the top of the page, are written there by hand. The page of the ancient game has chapter 7 and the ancient part. A sentence with a new number also stands in `tests/rulebook.ts`.
4. Measure the balance if it could tip battles ([BALANCE.md](BALANCE.md), [LEVELS.md](LEVELS.md)), and say so if it does.
