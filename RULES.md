# Rules of play

The rules of Most Uncivil, set out as for a tabletop game.

**This is the place to change a rule.** Edit it here, then ask a Claude Code session to bring the game in line: an edit does not change the game by itself. `npx vitest run tests/rulebook.test.ts` compares every table, and the numbers in the text, with the code, and names whatever differs. A rule changed in the code is changed here in the same commit. How that works is at [the end](#changing-a-rule).

Contents: [1. The basics](#1-the-basics) · [2. The turn](#2-the-turn) · [3. The units](#3-the-units) · [4. Movement](#4-movement) · [5. Combat](#5-combat) · [6. Objectives](#6-objectives) · [7. Special units](#7-special-units) · [8. Commanders](#8-commanders) · [9. Reinforcements](#9-reinforcements) · [10. Winning](#10-winning) · [11. Optional rules](#11-optional-rules) · [12. Campaigns](#12-campaigns) · [13. Difficulty](#13-difficulty) · [14. The battles](#14-the-battles) · [15. The giant enemy crab](#15-the-giant-enemy-crab) · [16. Rules that no unit of this war uses](#16-rules-that-no-unit-of-this-war-uses)

The units, the ground and the battles in these tables are the Civil War's. Those of the ancient game are in [macedon/RULES.md](macedon/RULES.md).

## 1. The basics

1. Two sides, the Union and the Confederates, fight on a map of square tiles, at most 22 by 15.
2. One unit to a tile. A unit is about a brigade, a few batteries or a ship.
3. Distance is counted in steps up, down, left and right, never diagonally.
4. A unit has up to 10 health. Inside the game it is kept from 0 to 100, and shown divided by ten and rounded up: 41 shows as 5. At 0 the unit is destroyed.
5. A weaker unit hits less hard: its attack power goes down in steps of 20% ([damage](#damage)).

## 2. The turn

1. A battle lasts a set number of turns ([the battles](#14-the-battles)). In each, the side that goes first moves all of its units, then the other side.
2. On its side's turn each unit may do one thing, in any order: move and then act, or act where it stands. Then it is done until the next turn.
3. The acts are: attack, capture, an engineer's or an ambulance's work, wait, or guard.
4. **Guard:** the unit stays where it is, on later turns too, until it gets another order. At the end of each of its side's later turns it attacks an enemy in range, if there is one: the one most worth it, for the damage it does, the danger that the enemy is, and the return fire. It does not move for that, fights back as usual, and is not counted among the units still to act.
5. **March:** a unit sent somewhere too far for one turn goes on by itself at the end of each of its side's turns. It takes no notice of the enemy, but it cannot walk through him, and an enemy beside its way stops it for the turn like any unit that moves. It halts if the way is blocked.
6. **Attack move:** like March, but the unit goes for any enemy that can fight and is near where it stands or the way it would go this turn: within its longest range and 2 tiles more. It attacks the one most worth it, if it can this turn, and otherwise goes toward the nearest. Those who fight from a distance stop as soon as he is in range. It does not go after an enemy whose place takes a long way around to reach. With nobody near, it marches on.
7. **Line of works:** engineers can be given a line to dig, to set spiked logs along, or to bridge. At the end of each of their side's turns they do one turn's work, or move on if there is none left beside them. They stop if an enemy that can fight is next to them, and move no further with one within 3 tiles. A tile that one unit has orders for is left out of another unit's line: one unit does a tile in one turn, and a second one adds nothing.
8. **One order for several units:** each carries it out as if it had been given to it alone, one after another. In an attack those who fight from a distance go first; on a march, those in front. A unit that cannot carry it out ignores it and may still do its one thing this turn.
9. The last order can be taken back, with all the units it was given to. The luck stays the same.

## 3. The units

| Unit | Move | Range | Moves and attacks | Takes objectives | Nerve |
| --- | --- | --- | --- | --- | --- |
| Infantry | 4 | 1–2 | yes | yes | 6 |
| Cavalry | 7 | 1 | yes | no | 6 |
| Dismounted Cavalry | 4 | 1–2 | yes | yes | 6 |
| Artillery | 4 | 2–3 | no | no | 7 |
| Horse Artillery | 5 | 2 | yes | no | 7 |
| Mortars | 2 | 3–5 | no | no | 7 |
| Sharpshooters | 4 | 1–3 | no | no | 7 |
| Civilians | 4 | – | – | no | – |
| Wagons | 4 | – | – | no | 5 |
| Engineers | 4 | 1–2 | yes | no | 6 |
| Signal Corps | 4 | – | – | no | 5 |
| Ambulances | 4 | – | – | no | 5 |
| Ironclads | 3 | 1–3 | yes | no | 8 |
| Gunboats | 5 | 1–3 | yes | no | 7 |

Nerve is how many times in 10 a unit holds when it is hit hard ([morale](#morale)); – is a unit that makes no nerve checks. A ship has a Nerve only for [firing back](#firing-back). What a unit does and withstands is in the table [Damage, armor and toughness](#damage-armor-and-toughness).

- **Hand to hand and from a distance:** infantry, dismounted cavalry, engineers and sharpshooters have two ways to fight. An enemy 2 tiles away or more gets the musket, the carbine or the rifle, and one in the next tile gets the bayonet or the butt. The first is their **ranged** damage and the second their **melee** damage.
- **Ammunition** does not run out.
- **Dismounted cavalry** are troopers who have left their horses behind and fight on foot, usually as light skirmishers with short-barreled carbines. They hit less hard than infantry, partly because one man in four stays back to hold the horses. Cavalry can dismount after moving, and mount up again later. Either ends its turn. It can take objectives only while dismounted.
- **Range from high ground:** artillery and horse artillery on a hill or in a fort reach 1 tile further. Mortars do not.
- **Moves and attacks:** a unit with "no" may move, or attack, but not both in one turn. It answers an attack only hand to hand, if it can fight that way: sharpshooters do, artillery and mortars do not.

## 4. Movement

1. Entering a tile costs movement points by the [terrain](#terrain-table). A unit may go as far as its Move allows.
2. A unit may pass through friends, but not stop on them. It may not pass through enemies.
3. Units on land cross a creek or deep water only by a bridge or a ford. At Williamsport the river falls during the battle, and a part of it becomes a ford. There is a ferry too, out in the river: a Confederate unit that ends its move at its landing goes over and off the map, and then the ferry is away until it has come back. It does not take engineers. Those have to build the landing first. Ships keep to deep water.
4. Where there is a current, a step against it costs a ship 1 more.
5. A ship that is aground or at anchor can fire, but not move.

### Terrain table

| Terrain | Cover | Nerve | Inf, Dis, SS, Sig | Cav | Art, HA, Amb | Mor | Civ | Wag | Eng | Iron | Gun |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Fields | ★ | – | 1 | 1 | 1 | 1 | 1 | 1 | 1 | – | – |
| Road | – | – | 1 | 1 | 1 | 1 | 1 | 1 | 1 | – | – |
| Railroad | – | – | 1 | 1 | 1 | 1 | 1 | 1 | 1 | – | – |
| Woods | ★★ | – | 1 | 2 | 2 | 2 | 1 | 2 | 1 | – | – |
| Hill | ★★★ | – | 2 | 2 | 2 | 2 | 2 | 2 | 2 | – | – |
| Creek | – | – | – | – | – | – | – | – | – | – | – |
| Deep water | – | – | – | – | – | – | – | – | – | 1 | 1 |
| Torpedoes | – | – | – | – | – | – | – | – | – | 2 | 2 |
| Chain of hulks | – | – | – | – | – | – | – | – | – | – | 4 |
| Ford | – | – | 2 | 2 | 3 | 2 | 2 | 3 | 2 | – | – |
| Bridge | – | – | 1 | 1 | 1 | 1 | 1 | 1 | 1 | – | – |
| Farmhouse | ★★ | +1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | – | – |
| Village | ★★★ | +1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | – | – |
| Sunken road | ★★★ | – | 1 | 1 | 1 | 1 | 1 | 1 | 1 | – | – |
| Fort wall | ★★★ | – | 1 | 1 | 1 | 1 | 1 | 1 | 1 | – | – |
| Earthworks | ★★★ | – | 1 | 2 | 2 | 2 | 1 | 2 | 1 | – | – |
| Crater | -💀💀💀 | – | 3 | – | – | – | – | – | 3 | – | – |
| Ditch | -💀💀💀 | – | 2 | – | – | – | – | – | 2 | – | – |
| Standing corn | ★★ | – | 1 | 2 | 2 | 2 | 1 | 2 | 1 | – | – |
| Trampled corn | – | – | 1 | 1 | 1 | 1 | 1 | 1 | 1 | – | – |
| Burnt woods | – | – | 1 | 1 | 1 | 1 | 1 | 1 | 1 | – | – |
| Ruins | – | – | 1 | 1 | 1 | 1 | 1 | 1 | 1 | – | – |
| Spiked logs | -💀💀 | – | 2 | – | – | – | 2 | – | 1 | – | – |
| Stumps and wire | -💀 | – | 2 | 3 | – | – | 2 | – | 1 | – | – |
| Deep mud | – | – | 2 | 3 | 3 | 3 | 2 | – | 2 | – | – |
| Cliff | – | – | – | – | – | – | – | – | – | – | – |
| City wall | – | – | – | – | – | – | – | – | – | – | – |
| Breach | – | – | – | – | – | – | – | – | – | – | – |
| Objective | ★★★ | – | 1 | 1 | 1 | 1 | 1 | 1 | 1 | – | – |

Each ★ is a star of cover ([damage](#damage)). [Rifle pits](#rifle-pits) add one to the tile they are dug in, up to ★★★. Each 💀 after a minus is the opposite: a unit there is hit 10% harder. – under a unit means that it cannot go there. The letters are those of the [damage tables](#damage-table-melee).

A **chain of hulks** is a row of old ships, stripped and anchored across a river to hold up a heavy chain that keeps ships out. A gunboat can shove through it, slowly. Only New Orleans has one.

**Standing corn** is higher than a man. As soon as a unit in it loses any health to an attack, or to the fire that comes back when it attacks, the bullets have cut the corn on that tile down, and it is trampled corn for the rest of the battle. That hit itself still has the corn as cover. Only Antietam has any.

## 5. Combat

### Attacking

1. A unit may attack one enemy within its range.
2. **Line of fire:** a unit cannot fire through cover, but it can fire from cover, and at a unit in cover. Woods, hills, farmhouses and villages block fire at anything 2 or more tiles away. So does a fort wall, which some battles call earthworks, a trench or breastworks, but only the fire of rifles: artillery, horse artillery and ships' guns fire over it. The shot is clear if one of the shortest ways of steps to the target has none of them in between. Other units do not block it.
   - Mortars, and mortar boats, fire over everything.
   - The walls of a fort do not block fire from inside it, or at it.
   - Earthworks that engineers dig, rifle pits, ditches and spiked logs block no fire at all.
   - Guns that [can fire over a hill](#conditions-of-single-battles) do so.
3. The attacker hits first. Then the target fires back, if it can.

### Firing back

1. A unit fires back if it survived, the attacker is within its range with a clear line of fire, and it is one that fires back ([the units](#3-the-units)).
2. It fires back with 100% of the health it had before the hit: the two volleys count as fired together.
3. It always fires back at the first enemy that attacks it in each side's turn. To fire back at another it makes a **nerve check** ([morale](#morale)), with the same things counting for and against its Nerve as when it is hit, and also
   - 2 less for each time after the first that it has already fired back this turn: a unit with Nerve 6 fires back 6 times in 10 at the second attacker, 4 times in 10 at the third and 2 times in 10 at the fourth;
   - 3 more in a fort, earthworks or a sunken road.

   If it fails, it is marked with a crossed-out circle, and does not fire back again in that turn. Ships have a Nerve for this and for nothing else. A replay from before this rule goes by the old one: a unit fires back once a turn, and ships, troops behind works and units that stand firm every time.
4. A stunned unit does not fire back. Artillery stuns, and so does [the mine](#the-mine-the-crater).

### Stunning

1. A hit by artillery, horse artillery or mortars, and in Rather Ancient by siege engines and siege ships, that takes at least 20% of the health the target had left can stun it for the rest of the turn. It then makes a saving throw: the chance to fail, and be stunned, is the share it lost. Infantry at full health that loses 27 of its 100 is stunned 27% of the time, and one that loses 19 never is.
2. The target still fires back at the guns that stunned it, if it can: the two volleys count as fired together.
3. Only an attack stuns, not return fire. Ships do not stun and are not stunned, nor are artillery, mortars and sharpshooters.
4. A unit stunned by artillery moves and attacks as usual on its own next turn.

### Morale

1. Every unit that fights on land has a **Nerve**, from 1 to 9 ([the units](#3-the-units)): how many times in 10 it holds when it is hit hard. It is never 0 and never 10, whatever counts for or against a unit: no unit is sure to run, and none is sure to hold. A few brigades have one of their own ([below](#brigades-known-for-their-nerve)), and in [some battles](#conditions-of-single-battles) both armies are raw.
2. A unit that loses at least 20% of the health it had to one attack makes a **nerve check**, after it has fired back. It holds as many times in 10 as its Nerve says: Nerve 6 holds 60% of the time, 7 70% and 8 80%.
3. For the check its Nerve counts as follows, but never less than 1 nor more than 9:
   - 1 less if the attack took at least 40% of its health;
   - 1 less with two or more enemies that can fight beside it;
   - 1 less if it is attacked at its side, 2 less if it is attacked from behind, and 1 less if it is fired on from behind at a distance ([facing](#facing));
   - 1 more with a friend that can fight beside it;
   - 1 more in rifle pits, or on a farmhouse or village tile: cover that men dug or built. Woods and hills give none. The [terrain table](#terrain-table) has what each kind of ground gives, and of rifle pits and the ground under them only the greater counts;
   - 1 more for each [veteran star](#12-campaigns);
   - as many more as its commander's number, from 1 to 3, while the commander is on the field ([commanders](#8-commanders));
   - 1 less while nobody commands its side.
4. A unit that fails the check, and has more than 3 health left, is
   - **pinned**, if the attacker is 2 or more tiles away: on its side's next turn it may act where it stands, but not move, and until that turn is over it does not turn to face an attack ([facing](#facing));
   - **driven back**, if the attacker is beside it: it goes one tile away from the attacker, to a free tile that it can stand on, out of the enemy's reach if it can be. If its own men stand in the way, it passes through one of them to the free tile straight behind him. If there is neither, it stays and loses 1 more health.
5. A unit that fails the check, if it has 3 health or less left, is **routed**: it runs as far from the enemy as its move takes it, and its orders are forgotten.
   - At the start of each of its side's turns it rallies, and can act at once, if no enemy that can fight is within 3 tiles. If one is, it runs on and does nothing else.
   - It does not fire back, takes no objectives, and has no zone of control.
   - An attack on it destroys it.
   - In the turn it was routed, only cavalry can attack it: it has got away for now. From its side's next turn on, anyone can.
6. When a unit is driven off an objective its side has to keep, or routed from it, nobody can capture that objective before the turn ends: its side has a turn to come back.
7. These make no nerve checks when they are hit: ships, civilians, and troops in a fort, earthworks or a sunken road. Only an attack calls for one, not return fire.
   - Wagons, ambulances and the Signal Corps do not fight, but have a Nerve of 5 and check it like anyone. Routed, an ambulance tends nobody and a signal station reports nothing.
   - Not in a battle whose goal is to protect them or to get them away ([the battles](#14-the-battles)): there none of that side's make nerve checks.
8. There is no morale in the tutorial, nor in historical mode. A replay, or a battle that was saved, from before this rule goes on without it.

#### Brigades known for their nerve

| Brigade | Side | Nerve |
| --- | --- | --- |
| Iron Brigade | Union | 8 |
| The Iron Brigade | Union | 8 |
| Black Hat Brigade | Union | 8 |
| Irish Brigade | Union | 8 |
| Vermont Brigade | Union | 8 |
| U.S. Regulars | Union | 8 |
| The Regulars | Union | 8 |
| Lightning Brigade | Union | 8 |
| Stonewall Brigade | Confederate | 8 |
| Texas Brigade | Confederate | 8 |
| Orphan Brigade | Confederate | 8 |
| The Orphan Brigade | Confederate | 8 |
| Louisiana Tigers | Confederate | 8 |
| VMI Cadets | Confederate | 7 |
| Georgia Militia | Confederate | 3 |
| N.C. Junior Reserves | Confederate | 3 |

A brigade goes by its name without its commander's, so the Iron Brigade is the same under Gibbon and under Meredith.

### Facing

1. Every unit that fights on land has a **front**: it faces north, east, south or west, north being the top of the map, and a small arrow in the upper right corner of its tile points that way. Ships and units that do not fight have none.
2. Seen from the unit, the tile before it is its front, the two tiles beside it are its sides, and the tile behind it is its rear. At a distance, an attacker is behind it if he is farther back than he is to either side.
3. An attack by an enemy **beside the unit at its side** does 15% more damage.
4. An attack by an enemy **beside the unit behind it** does 30% more damage, and the unit does not fire back.
   - **Cavalry on horseback does twice as much more**: 30% at the side and 60% from behind. On foot it does what the others do.
   - **A charge.** Cavalry on horseback that attacks an enemy beside it, 2 tiles or more from where it began its turn, does 25% more damage on top of that, from any side. The enemy has to be in the open: there is no charge against a unit with more than 1 star of cover. The tiles are counted in a straight line from where the turn began, not along the way ridden.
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

1. An attack on a unit in a farmhouse, a village or among spiked logs can set that ground on fire. The chance is 35% for artillery, horse artillery and mortars, 10% for ships, 5% for infantry, sharpshooters, engineers and dismounted cavalry, and 3% for cavalry on horseback. Woods burn too, but only where they are dry, which the map shows in brown: see [single battles](#conditions-of-single-battles). An objective never burns, return fire starts no fires, and nothing catches fire in rain or snowfall.
2. The fire goes on for 3 rounds. Each round it has a 25% chance to spread to each tile next to it that can burn, or 40% in a battle where the woods are dry, and burns there for 3 rounds of its own. Nobody can move onto it or through it. When it rains, each fire has a 50% chance each round to go out, and then the cover stays.
3. A unit that ends its side's turn in the fire loses 1 health. Until the fire is out the ground still gives its cover, and blocks a line of fire.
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
         × charge × direction × commanders × veteran stars
         × weather × special rules × difficulty
```

- **Base damage** is the attacker's **melee** damage against a unit in the next tile, and its **ranged** damage against one 2 tiles away or more. That is the only difference between the two. Artillery, mortars and ships have only the one kind, and use it at any range they reach.
- **Armor** is what the target wears and carries. It is taken off every hit, so it stops much of a weak blow and little of a strong one. What gets past it is never less than 1. It goes from 0 to 10. Nobody on land has any in this war, and only the ironclads have 10.
- **Toughness** is the target's too. Each point of toughness takes 10% off what gets through. The least is 1.
- **Class multiplier:** some units do more or less to a class of unit. Foot against foot has none. Where it holds for only one of the two ways to fight, the table says which.
- **Power** is how much of its damage the attacker still does. It goes down in steps of 20% as the attacker loses health: 100% with 9 or 10 health on its card, 80% with 7 or 8, 60% with 5 or 6, 40% with 3 or 4, and 20% with 1 or 2. The damage on a unit's card in a battle has power counted already; the base damage is the full number, from [the table](#damage-armor-and-toughness). The target's own health makes no difference.
- **Cover:** each star of the ground the target stands on takes 10% off.
  - Mortars ignore 2 stars of cover.
  - Sharpshooters have 1 star more in woods, standing corn, farmhouses and villages.
  - A unit in a crater or a ditch is hit 30% harder by anyone who is not in one too, among spiked logs 20%, and in stumps and wire 10%. A ditch is not a trench: it is dug in front of a fort, and whoever is in it is stuck below the people shooting. A trench is dug to fight from, and is called earthworks here, with 3 stars.
- **Luck** makes a hit up to 10% more or less: it is from 0.9 to 1.1.
- **The last two lines** are in [the table of factors](#the-factors), with the number of each.

The game works with fractions all the way, and rounds once, at the end, to a whole number. A factor that does not apply is 1, and changes nothing.

### The factors

Those that apply are all multiplied together.

| Factor | When | Number |
| --- | --- | --- |
| Charge | cavalry, attacking the next tile from 2 tiles or more away, at a target in the open | × 1.25 |
| Charge | a bayonet charge that belongs to a battle ([conditions](#conditions-of-single-battles)), against the next tile | × 1.25 |
| Direction | cavalry on horseback, at the side of the target | × 1.3 |
| Direction | the same, from behind it | × 1.6 |
| Direction | anyone else, at the side of the target | × 1.15 |
| Direction | anyone else, from behind it | × 1.3 |
| Commanders | the attacker is led by one known for attack | × 1.15 |
| Commanders | the target is led by one known for defense | × 0.85 |
| Veteran stars | the attacker has 1 or more | × 1.05 |
| Veteran stars | it has 2 or more, and is answering an attack | × 1.1 more |
| Veteran stars | the target has 3 | × 0.95 |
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

### Damage, armor and toughness

| Unit | Class | Melee | Ranged | Armor | Toughness | Its damage to others |
| --- | --- | --- | --- | --- | --- | --- |
| Infantry | foot | 35 | 25 | 0 | 2 | melee: ships ×0.6 |
| Cavalry | horse | 27 | – | 0 | 2 | horse ×1.25, guns ×1.5, light troops ×1.5, wagons ×1.5, ships: none, a charge +25% |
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
| Infantry (Inf) | 28 | 28 | 28 | 32 | 32 | 32 | 32 | 32 | 32 | 32 | 32 | 32 | 9 | 14 |
| Cavalry (Cav) | 22 | 27 | 22 | 36 | 36 | 36 | 36 | 24 | 36 | 36 | 36 | 36 | – | – |
| Dismounted Cavalry (Dis) | 19 | 19 | 19 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 5 | 9 |
| Sharpshooters (SS) | 10 | 10 | 10 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 1 | 4 |
| Engineers (Eng) | 14 | 14 | 14 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 16 | 3 | 7 |

### Damage table: ranged

The same for a target 2 tiles away or more, with the ranged damage as the base damage.

| Attacker | Inf | Cav | Dis | Art | HA | Mor | SS | Civ | Wag | Eng | Sig | Amb | Iron | Gun |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Infantry (Inf) | 20 | 20 | 20 | 23 | 23 | 23 | 23 | 23 | 23 | 23 | 23 | 23 | 9 | 16 |
| Dismounted Cavalry (Dis) | 15 | 15 | 15 | 17 | 17 | 17 | 17 | 17 | 17 | 17 | 17 | 17 | 5 | 12 |
| Artillery (Art) | 30 | 30 | 30 | 27 | 27 | 27 | 33 | 33 | 33 | 33 | 33 | 33 | 24 | 37 |
| Horse Artillery (HA) | 26 | 26 | 26 | 23 | 23 | 23 | 29 | 29 | 29 | 29 | 29 | 29 | 20 | 32 |
| Mortars (Mor) | 26 | 26 | 26 | 29 | 29 | 29 | 29 | 29 | 29 | 29 | 29 | 29 | 13 | 21 |
| Sharpshooters (SS) | 18 | 18 | 18 | 36 | 36 | 36 | 20 | 20 | 20 | 20 | 20 | 20 | 7 | 14 |
| Engineers (Eng) | 10 | 10 | 10 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 11 | 1 | 7 |
| Ironclads (Iron) | 24 | 24 | 24 | 27 | 27 | 27 | 27 | 27 | 27 | 27 | 27 | 27 | 18 | 29 |
| Gunboats (Gun) | 19 | 19 | 19 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 22 | 13 | 23 |

### Worked examples

With average luck.

| Attack | What counts | Calculation | Damage |
| --- | --- | --- | --- |
| Infantry on infantry | With the bayonet, on a road, without cover | (35 - 0) × (1 - 2 / 10) = 28 | 28 |
| Infantry on infantry | With muskets, 2 tiles away, in open fields (1 star) | (25 - 0) × (1 - 2 / 10) × (1 - 1 / 10) = 18 | 18 |
| Infantry on infantry | The attacker has 6 health left: 60% power. The target is in woods (2 stars) | (25 - 0) × (1 - 2 / 10) × 0.6 × (1 - 2 / 10) = 9.6 | 10 |
| Artillery on infantry | In open fields (1 star) | (37 - 0) × (1 - 2 / 10) × (1 - 1 / 10) = 26.64 | 27 |
| Cavalry on artillery | A charge (+25%), in open fields (1 star) | (27 - 0) × (1 - 1 / 10) × 1.5 × (1 - 1 / 10) × 1.25 = 41.01 | 41 |
| Sharpshooters on artillery | The guns are on a hill (3 stars) | (22 - 0) × (1 - 1 / 10) × 1.8 × (1 - 3 / 10) = 24.95 | 25 |
| Infantry on ironclads | Rifles against iron | (25 - 10) × (1 - 4 / 10) = 9 | 9 |

## 6. Objectives

1. Some battles have places to take, each by one side only. Infantry can take them, and cavalry only while it is dismounted: on horseback it cannot. Dismounting ends its turn, so it can start on the place on its next one.
2. An objective has 20 capture points. A unit on it that captures takes off its health in points. At 0 the place is taken. It goes on capturing at the end of each of its side's turns, until the place is taken or it gets another order.
   - **Friends beside it help.** Each friendly unit on one of the 4 tiles beside the place that could take it itself takes off 2 points more. Guns, cavalry on horseback, and units that are routed or stunned do not help. In a replay from before 1.0.1 nobody does.
3. So a unit at full health needs two turns, if nobody drives it off, and no place is taken in one: 10 and four helpers make 18.
4. **Contested ground:** a place that is part taken stays so when the attackers leave. At the end of its owner's turn, a unit of theirs on it that can fight wins back its health in points, and with nobody on it, it gets back 2. It gets back none while an attacker stands on it.

### Winning by objectives, and the counterattack

1. A side needs to hold one of the places it can take, or all of them at once where [the battle](#conditions-of-single-battles) says so.
2. Once it does, the other side has its next turn to win one back: at the end of that turn a unit of theirs that can fight has to be standing on it. Whoever took it has to be driven off first.
3. If they do, the place is theirs again, with as many capture points as the unit has health, and the battle goes on. If not, it is over.
4. If the last turn ends before they had their turn, the place counts as taken.

## 7. Special units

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

An ambulance may move and then tend a unit beside it, which gives back up to 2 health, never above what the unit began the battle with. Over the battle its supplies can give back 15% of the health its army has brought to the field so far, reinforcements included as they arrive. The unit must not have attacked this turn, nor been tended in it by another ambulance, and both are then done. Ships, and units that do not fight, cannot be tended.

### Ships

- Only enemy ships are at risk from torpedoes. One that stops on them has 1 chance in 5 of striking a torpedo, which costs it 8 health.
- A ram hits 2 times as hard when it attacks a ship right beside it on its own turn. Some rams have no guns, and can attack nothing else than what is beside them.
- Mortar boats fire 3 to 7 tiles, only at targets on land, and do not move.

### The mine (the Crater)

Engineers on the marked tile can set it off, once. Whoever stands on the mine loses 9 health, whoever is beside it 2.5, and enemies within 3 tiles are stunned: they cannot fire back, and miss their next turn. It leaves a crater. A battle can send units somewhere the moment its mine goes off, whoever leads them ([the battles](#14-the-battles)): they do nothing more that turn.

### Fires (Fort Sumter)

Hot shot can set the barracks alight. Infantry and engineers of the fort can put out a fire on their tile or next to it, after moving. If three or more are still burning when the fort's own turn ends, one more tile of the barracks catches fire. In the rain the barracks cannot catch fire, and fires there do not spread.

## 8. Commanders

1. A famous commander gives the units they lead one advantage, as long as they are on the field: +15% damage dealt, -15% damage taken, 1 more move, or 1 more range for guns.
2. A commander just off the edge of the map counts, as long as units of theirs are on it.
3. An army's own commander helps only the units directly under them, not the whole army.
4. A unit gets one commander's bonus: the nearest above it whose bonus is of use to it.
5. A commander adds to the Nerve of the units they lead, while they are on the field: 1 for a named commander, 2 for one with an advantage in the table below, and 3 for one whose units **stand firm**. It counts when the units are hit hard ([morale](#morale)) and when they fire back ([firing back](#firing-back)), and it is lost when the commander leaves the field: the game says so by name. The unit's card has it in brackets after the unit's own Nerve: "6 (+3)".
6. Standing firm is that 3, and nothing more on top of it.
7. Under [generals' careers](#12-campaigns) a promoted commander adds 1 more and a relieved one 1 less, never less than 0 nor more than 3.

### Famous commanders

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

### When a commander falls

If the unit a commander is with is destroyed or routed by an attack or by the answer to one, the units under that commander make a nerve check at once:

1. The commander has to be on the map with a unit of their own, one that has their name as its leader. A commander who leads no unit in person cannot fall.
2. The units that the commander leads make the check. For a king or a hero, whom only Rather Ancient has, it is the whole army.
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
5. **Time runs out:** after the last turn the side named in [the table](#14-the-battles) wins. Where a place is contested, it is whoever stands on it, or else whoever has more health within 2 tiles of it.

**An army that cannot break.** The army that wins when time runs out does not break while every objective it has to keep is still its own and at 20 capture points of 20. Only objectives that the other side can take count. The side panel names them: "Confederates cannot break while the courthouse is at 20/20."

1. As soon as the enemy starts to take one of them, so that it has fewer than 20 points, that army can break again. If it is below its mark by then, it breaks at once.
2. It cannot break again once every such objective is back at 20/20 ([contested ground](#6-objectives) says how an objective wins its points back).
3. The other army breaks at its mark whatever it holds.
4. An army with no objective to keep breaks at its mark, as does every army where the battle is for [contested ground at the end](#14-the-battles) or has no objectives.
5. At Second Bull Run the Union army breaks at its mark although it wins when time runs out and holds Henry Hill at 20/20: it spends the battle attacking the unfinished railroad, far from that hill ([conditions of single battles](#conditions-of-single-battles)). At Chancellorsville the Union army breaks at its mark although it holds Chancellorsville at 20/20: the attack that decides the battle falls on the Eleventh Corps, at the other end of its line. At the Wilderness the Union army breaks at its mark although it holds the Brock Road crossroads at 20/20: the flank attack along the unfinished railroad wrecks its line without touching the crossroads.

In some battles a side also [cannot break](#conditions-of-single-battles) before all of its men are up, or before a certain turn. And a few armies cannot break at all, whatever they lose: "never" in [the table](#14-the-battles), as for the Union at Gaines's Mill and at Williamsport, and for both sides at Brandy Station, where only Fleetwood Hill at nightfall decides. The side panel says "The Union cannot break in this battle."

**Medals:** a win earns one star, and two or three for keeping more of the army. How much that takes is set for each battle and side.

## 11. Optional rules

All of them are off unless turned on, in the options.

- **Zones of control:** a unit that steps next to an enemy that can fight must stop there. One that starts next to an enemy may still move away.
- **Flanking:** each other friendly unit that can fight next to the target adds 10% to the damage, up to 30%. It works for return fire too.
- **Scouts' report** (against the computer): arrows show what the enemy units that your scouts can see will do next. Cavalry sees 5 tiles, Signal Corps on a hill or in a fort 4, any other unit 2.
- **Annihilation:** no objectives, no clock and no breaking. The side that destroys the other wins, or has nobody left against it but routed units.

The armies start with the same strength whichever of these rules are on.

## 12. Campaigns

1. A campaign is one army's battles in order. It goes on whether they are won or lost. A win is worth 3 points and a defeat 1.
2. **Veteran brigades:** a brigade that fights in more than one battle earns a star each time it comes through one after taking 2 health off the enemy, up to 3 stars. If it is destroyed it loses them.
   - With ★ it deals 5% more damage.
   - With ★★ it also fires back 10% harder.
   - With ★★★ it also takes 5% less damage.

## 13. Difficulty

Only for a battle against the computer. On Normal and Hard it also has its units attack together, and looks at what could be done to them on the next turn.

| Level | The computer's hits | The player's hits |
| --- | --- | --- |
| Easy | 95% | 102% |
| Normal | 100% | 100% |
| Hard | 103% | 100% |

[LEVELS.md](LEVELS.md) says how these were measured.

## 14. The battles

First: who moves first, U for the Union and C for the Confederates.

| Battle | First | Turns | Time runs out | Union breaks below | Confederates break below | Goals |
| --- | --- | --- | --- | --- | --- | --- |
| Fort Sumter | C | 10 | Union | 35% | 30% | Union: keep fewer than 5 fires burning |
| First Bull Run | U | 14 | Confederates | 20% | 20% | Union: take Henry House Hill or Manassas Junction |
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
| Fredericksburg | U | 18 | Confederates | 20% | 20% | Union: take Marye's Heights or Prospect Hill |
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

One random battle in four has dry woods, but never when there is snow on the ground. In one random battle in twenty something is on fire already when it starts, and in one in four where the woods are dry, but never in the rain or snow.

A random battle is fought somewhere near one of the 20 cities that the weather of the battles is taken from, each as likely as the others, or with snow on the ground near one where it snows in that month. Its [weather](#weather) starts and changes by the climate of that place and month.

The storms at Chantilly and New Market break on their turn whatever the weather would otherwise be, and it does not rain there before. They last to the end. So do the fog at Appomattox Court House and Fort Sanders until it lifts. At Fort Sumter the weather is always the real one from turn 5 to 7: rain, a thunderstorm in the night, and a clear morning. In dry woods it rains less than a third as often as elsewhere.

A random battle starts before dawn, at dawn, in the morning, at noon, in the afternoon, late in the afternoon or in the evening, each as often as the others. One that starts in the morning lasts until night; in the others each turn takes three quarters of an hour, and on the turns that fall in the dark, fire from more than 1 tile away does 40% less.

| Battle | What is different |
| --- | --- |
| Fort Sumter | Dark until turn 1: fire from more than 1 tile away does 40% less. Night on turn 6: fire from more than 1 tile away does 40% less. The rain on turn 5 puts out the fires in the barracks. The weather is settled: rain on turn 5, thunderstorm on turn 6, clear on turn 7. The guns of the Union have powder for 24 shots between them |
| First Bull Run | Both armies are raw: every unit without a Nerve of its own has 1 less |
| Wilson's Creek | Both armies are raw: every unit without a Nerve of its own has 1 less |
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
| Second Bull Run | Night on turn 2: fire from more than 1 tile away does 40% less. 4 Confederate units are out of cartridges on turns 11 to 12 and throw rocks: they fight only what is beside them, for 50% less. Neither side can break while reinforcements are still to come. The Union can break while every objective it has to keep is at 20/20 |
| Chantilly | Night on turn 11: fire from more than 1 tile away does 40% less. Rain from turn 4: fire from more than 1 tile away does 40% less |
| Antietam | The Confederates cannot break while reinforcements are still to come |
| Iuka | Night on turns 6 to 10: fire from more than 1 tile away does 40% less |
| Perryville | Night on turns 13 and 14: fire from more than 1 tile away does 40% less. The Union cannot break while reinforcements are still to come |
| Prairie Grove | Night on turn 12: fire from more than 1 tile away does 40% less. The Union cannot break while reinforcements are still to come |
| Fredericksburg | Night on turns 1 and 18: fire from more than 1 tile away does 40% less. The Union cannot break while reinforcements are still to come |
| Chancellorsville | Night on turns 8 and 9: fire from more than 1 tile away does 40% less. Rifle pits are dug on 13 tiles before the battle. 1st Brigade (von Gilsa), 2nd Brigade (McLean), 1st Brigade (Schimmelfennig), 2nd Brigade (Krzyzanowski) take no orders before turn 6, and cannot fire back when attacked on turns 5 and 6. The woods are dry, and can catch fire. The Confederates cannot break while reinforcements are still to come. The Union can break while every objective it has to keep is at 20/20 |
| Champion Hill | Night on turn 15: fire from more than 1 tile away does 40% less. The Union cannot break while reinforcements are still to come |
| Port Hudson | Night on turn 14: fire from more than 1 tile away does 40% less |
| Gettysburg | Moved forward by General Sickles without orders, 1st Brigade (Graham), 1st Brigade (Carr) and 2nd Brigade (Ward) take no other orders on turns 7 and 8, and march there by themselves when the Union turn ends, until they have arrived. A great cannonade on turns 12 and 13: Confederate artillery and horse artillery reaches 1 tile farther, and every hit stuns. A bayonet charge on turns 9 and 10, by 3rd Brigade (Vincent): 1 tile farther, 25% more damage to the next tile, and no return fire from there. A bayonet charge on turns 13 and 14, by Garnett's Brigade and Kemper's Brigade and Armistead's Brigade: 1 tile farther, 25% more damage to the next tile, and no return fire from there. Neither side can break while reinforcements are still to come. The Confederates cannot break before turn 15 |
| Williamsport | Night on turns 11 to 13: fire from more than 1 tile away does 40% less. A ferry takes 1 unit over, and is back 3 turns later. The river falls on turn 12: 6 tiles of it become a ford |
| Fort Wagner | Dusk until turn 12: fire from more than 1 tile away does 50% less. The Union cannot break while reinforcements are still to come |
| Chickamauga | Night on turns 7 and 14 to 17: fire from more than 1 tile away does 40% less. Ordered to the Kelly field by General Rosecrans, 3rd Brigade (Harker) and 1st Brigade (Buell) take no other orders on turns 10 and 11, and march there by themselves when the Union turn ends, until they have arrived |
| Chattanooga | Night on turn 14: fire from more than 1 tile away does 40% less. The Union has to hold all their places at once |
| Fort Sanders | Dark until turn 3: fire from more than 1 tile away does 40% less. The Confederates cannot break while reinforcements are still to come |
| Olustee | Night on turn 11: fire from more than 1 tile away does 40% less |
| The Wilderness | Night on turn 7: fire from more than 1 tile away does 40% less. A bayonet charge on turns 11 and 12, by Mahone's Virginians and Wofford's Georgians and Anderson's Georgians: 1 tile farther, 25% more damage to the next tile, and no return fire from there. The woods are dry, and can catch fire. Neither side can break while reinforcements are still to come. The Union can break while every objective it has to keep is at 20/20 |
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

## 15. The giant enemy crab

Only for whoever presses Get crabby. While it lives the war waits: the armies cannot attack each other, objectives cannot be taken, and its turns do not count toward the last one. It has 1000 health, and it is not small, it is just simply far away.

## 16. Rules that no unit of this war uses

The engine under this game is made for other games too, and eight of its rules are for kinds of unit, and of ground, that the Civil War does not have. A game says which of its kinds each belongs to. For the ancient one, Rather Ancient, [macedon/RULES.md](macedon/RULES.md) has the units, their numbers and the battles, and everything in this file holds there too.

1. **A hedge of pikes.** With the [Facing](#facing) rule, a kind that is strong to its front takes 30% less damage from an attack by an enemy in the tile before it. Fire from a distance is not lessened. It cannot turn its pikes: an attack at its side or from behind does the bonus of the Facing rule once more, 30% at the side and 60% from behind, and for cavalry on horseback 45% and 90%.
2. **One charge.** A kind with one charge in it does its full damage the first time it attacks. In every attack after that, and whenever it answers an attack, it does 25% of it.
3. **Frightened horses.** A kind on horses has 2 less Nerve while an enemy that frightens horses stands beside it. When such an enemy is itself routed, it runs through the units of its own side that stood beside it: each loses 1.5 health, but is never destroyed by it.
4. **Heroes.** One unit can be a person and the guard around him. A friendly unit on one of the 4 tiles beside a hero that can fight has 2 more Nerve, in place of the 1 more for any other friend beside it. A hero is a commander like any other: when he falls, his units lose his number, and the battle goes on unless it says otherwise ([commanders](#8-commanders)).
5. **Sieges.** A battle can have a city wall. Each tile of it has a strength, which the battle gives, and which may differ from one stretch to another. Only a kind made for it can stand on a wall, and nobody else can cross one; it blocks fire like high ground and gives 3 stars of cover. A kind that batters can, after moving, attack a wall tile of the other side's next to it, for a ship also one that touches its tile only at a corner, and for one that throws from a distance any wall tile within its range, from where it stands if it cannot move and fire. The wall loses 5 of its strength, or less in proportion when the unit is below full health, but never less than 1. If an enemy stands on that tile, the same attack does its full damage to him as well, and he answers it if he can: an attack on the wall and one on the man on it are the same attack. At 0 the tile becomes a breach for good: rough ground with 1 star of cover that men on foot can climb. A ship with troops aboard can, after moving, **Land troops** on a free tile next to it where they can stand: from then on the unit is those troops, at the health the ship had, and it does nothing more that turn. Troops aboard count toward their army's strength, and are lost with their ship.
6. **Stones that scatter.** A kind that throws heavy stones does huge damage to a unit, but hits the tile it aims at only 40% of the time. Otherwise the stone comes down on one of the tiles around it, corners too, each as likely, but never off the map or on the thrower. Whoever is there takes the full damage and may lose their nerve, of either side; one's own men do not fire back. If the stone comes down on a city wall, aimed there or not, the wall is battered as well. A throw at a city wall never strays, whether somebody stands on it or not.
7. **Line relief.** A kind that fights in lines can, after moving, **Relieve** a unit of its own side beside it that fights in lines too and has less health: the two change places. The relieved unit may already have moved and attacked this turn. Neither can be routed. Both are done for the turn, and nobody attacks them for changing places.
8. **Giving ground.** A kind that can give way in good order can, after moving, **Give ground**. It is then done for the turn. Until its side's next turn, an attack by an enemy beside it that meets its front does 40% less damage, and calls for no nerve check. It fires back as usual, and then steps back one tile, chosen as for a unit that is driven back ([morale](#morale)). The attacker goes after it, onto the tile it left, if he can stand there. This happens at every such attack in the turn. An attack at its side, from behind or from a distance is like any other, also where the unit turns to face it: what counts is the way it stood before, and so is every attack while it is pinned or stunned, stands behind works, or has no free tile to go to. A place its side has to keep, when it steps back from one, cannot be captured before the turn ends.

## Changing a rule

For whoever makes the game follow this file:

1. Run `npx vitest run tests/rulebook.test.ts`. It lists every table cell and number that differs from the code. For the text, see what changed with `git diff RULES.md`, or `git log -p RULES.md` if it was committed already.
2. Change the code: units, damage and terrain are in `uncivil/src/units.ts`, the rest in `src/engine/`, and a battle's own numbers in its file in `uncivil/src/scenario/`.
3. Change what else tells of it: the help in the game, the README, the tutorial, and CHANGES.md if it is major. The site's page How to play (`/rules/`) is made from chapters 1 to 13 of this file each time the site is built (`scripts/site.ts`), so it follows by itself; only its first steps, at the top of the page, are written there by hand. A sentence with a new number also stands in `tests/rulebook.ts`.
4. Measure the balance if it could tip battles ([BALANCE.md](BALANCE.md), [LEVELS.md](LEVELS.md)), and say so if it does.
