# Difficulty levels

What Easy, Normal and Hard change, and how to balance them. The numbers live in `HITS` in
`src/engine/difficulty.ts`; change them there and here together, and
in the note of Difficulty in Options (`HELP` in `src/ui/musicToggle.ts`). How the battles themselves are
balanced is in [BALANCE.md](BALANCE.md).

## The levels now

| | Easy | Normal | Hard |
| --- | --- | --- | --- |
| Damage by the computer's units | 5% less | as designed | 3% more |
| Damage by the player's units | 2% more | as designed | as designed |
| Wins for a side played as well as the computer plays | about 80% | about 50% | about 30% |

**Easy is the default** (December 2026: not Normal yet).

**Until further notice (December 27, 2026), of the Civil War only the battles of the campaigns on offer are balanced or measured** (`OFFERED` in `uncivil/src/scenario/openPlans.ts`). The others are put away, and are looked at again when their campaign comes back. The ancient battles and Austerlitz are measured every night.

- The wins are averages over every battle, from both sides. They come from computer-vs-computer games,
  and are older than some of the later changes to the battles. A person who plays better than the
  computer wins more often at every level.
- On Normal, "about 50%" is an average too. Each battle has its own range, about 30–70% for the
  Union, and usually favors whoever really won it.
- The percentages count for every hit: attacks, firing back, and the attack forecast, so what the
  forecast says is always true.

## How the computer thinks

[TACTICS.md](TACTICS.md) says how it chooses. On Normal and Hard its units also attack together, and it looks at what could be done to them next
turn. Easy leaves that out. Easy once made the computer pick weaker moves by guesswork, but in some battles that made it play better.

## The same at every level

- The armies, their strength, reinforcements, and the turn limit.
- Movement, range, terrain, and the rules, standard and advanced.
- What it takes to win, and the goals for stars and medals. A medal won on Easy is the same medal.

## Where the level doesn't count

Two players, watching the computer play itself, and the tutorial. A replay keeps the level that it was
played at. The level can be changed in the middle of a battle, and counts from the next hit.

## How to balance the levels

1. **Balance the battles on Normal first.** Easy and Hard only shift what Normal does, so a battle
   that is lopsided on Normal is lopsided on all three.
2. **Take small steps.** Little edges add up over a battle:

   | Tried | Computer's damage | Player's damage | Player's wins |
   | --- | --- | --- | --- |
   | The first Easy | 20% less | 10% more | 99% |
   | Easy now | 5% less | 2% more | 80% |
   | Hard now | 3% more | the same | 30% |
   | The first Hard | 20% more | 10% less | 1% |

3. **Measure over many battles, from both sides.** Some battles jump from one side to the other on 1%
   of strength, so a single battle says little about a level. `scripts/simulate.ts` always plays with
   neither side's level counted; to measure one, set `state.computer` to the side that is the computer
   and `state.difficulty` to the level, right after `createGame`.
4. **Then play it.** The simulator can't tell whether a level is fun. Write what was played below.

## Goals

Still to be settled. A first proposal:

- **Easy:** a new player wins most battles, but can lose one by being careless.
- **Normal:** an attentive player wins more often than not, and has to think about it.
- **Hard:** an experienced player loses about as often as they win.

## Other things a level could change

Ideas, none of them built or decided: the strength an army starts with, how soon reinforcements come,
the turn limit, or stars that ask for more.

## Notes from play

- **The four notes of December 26, 2026 below were played without the standard rules** (Contested ground, One reprisal a turn, Dismounted
  cavalry): the script started each battle by itself and left them out. The computer playing itself, quoted in them, had the rules on. They say
  how the battles went without those rules. The note after this one is the same campaigns with them, and with Nerve.
- *December 26 and 27, 2026, Easy, all six open campaigns with the standard rules and Nerve (0.23.2 to 0.24.4), by the same script:* 25 of
  41 battles won. About three attacks in ten fail a nerve check, and half of all routed units are destroyed before they rally, so battles end
  sooner and more often by an army breaking (25 of 41) than on time (10). Battles where a small first line waits for the rest of its army
  were over before the rest came: Chancellorsville on turn 5 (0.23.3: an army is not wiped out while most of it is still to come), Brandy
  Station on turn 7 (0.24.4: Gregg's wing comes on when it really reached the hill). Holding a place got harder, then easier: on 0.23.x the
  Confederates lost Petersburg, the Crater and Five Forks when the unit on the objective was driven off; with commanders counting for Nerve
  (0.24.0) all three were held to the last turn or two. The computer against itself, 12 games each on 0.24.4, for when the balance is looked
  at: Gettysburg, Confederates 11 and Union 1; Petersburg, Five Forks and Chantilly, Union 12 of 12; Brandy Station, Union 24 of 24;
  First Bull Run, Union 8 and Confederates 4; the Crater, Union 7 and Confederates 5; Spotsylvania, Confederates 10 and Union 2.
- *December 27, 2026, Seven Pines, the goal (0.24.9):* the Confederates had to take Savage's Station, 13 tiles behind the Union front, and the
  Union army could not break while it stood at 200/200. With `press: 4` one brigade ran there alone on turn 7 or 8 and was driven off by turn 10.
  The goal is now both the crossroads at Seven Pines and Fair Oaks Station (`needsAll`), with no `press`. With the computer on both sides,
  24 games: before, Confederates 1 (the station, turn 8) and Union 23 on time; after, Confederates 9 (both places on turn 12 once, the Union army
  broken on turn 13 eight times) and Union 15 on time. Seven Pines is taken in 16 games, first on turns 11 to 13, and Fair Oaks Station in
  17, first on turns 9 to 12; the Union wins Fair Oaks back in 16 of the 17. Sumner's brigades arrive on turns 5 to 7, so the crossroads falls
  four to eight turns after him and five or more after it really did: the computer's attack on May 31 is slower than Hill's was. Left at the
  end, on average: Union 29%, Confederates 46% (before: 49% and 41%). No strengths and no arrival turns were changed.
- *December 27, 2026, Seven Pines, the number of units (0.24.8):* the Confederates had 14 brigades of infantry to the Union's 17, where 17 were
  on the field. With the computer on both sides, 12 games each: none of the three added, the Confederates take Savage's Station in 1 game and
  their army breaks in 4; Hood's added, 1 and 2; Pryor's, 1 and 0; Pryor's and Colston's, 1 and 1; all three, 1 and 0. What is left at the end
  goes from Union 55% and Confederates 33% to 46% and 39%. So the numbers were not what keeps the Confederates from winning: in every game
  one of their brigades stands on the station, for 1 to 4 turns, and in 11 of 12 it is driven off before the place is taken. All three were added,
  because the record has them.
- *December 27, 2026, Chantilly, what a unit stands for (0.24.7):* a Union unit there is a regiment and a Confederate one a brigade, both
  with 100 health, so 6,000 men outweighed 15,000 to 20,000. With the computer on both sides, 12 games each, by the health a regiment starts
  with: 100, Union 12; 85, Union 12; 75, Union 10; 70, Union 10 of 24; 65, Union 2; 50 and 35, none, broken by turn 8 and turn 6. The true
  size is about 35. The battle is sharp around 70 because both armies are near breaking on turn 10 of 11. It is 70, with the reason on the card.
- *December 27, 2026, Gettysburg, the number of units (0.24.6):* a unit is 100 health whatever its size, so what an army weighs is its number
  of units. The Union had 20 units of infantry to the Confederates' 25, where the armies had 51 brigades to 37. With the computer on both sides,
  12 games each: no Union brigades added, Confederates 12; two added, Confederates 7; four, Confederates 3; six, Confederates 1; eight,
  none. One brigade more or less moves the result by about one game in eight, so a battle can be far out for want of two units. Four were added.
  The script then won it from both sides: as the Confederates on turn 12 (Union 19%, Confederates 38%), as the Union on turn 14 (30% to 6%).
- *December 26, 2026, Easy, Army of the Potomac II as the Union, by a script that plays like a careless player:* five of six won, each by
  breaking the enemy. With the rule that an army holding its objective at 200/200 cannot break, Antietam took two turns longer and left the
  Union 23% instead of 35%: attacking a place costs more now, and the star goals of such battles (`src/medals.ts`) were set before it.
  Chancellorsville went from 4 turns to 14, Gettysburg from 10 to 15. Easy is still easy enough: the one loss, Williamsport, was the
  script digging rifle pits while Lee crossed the river.
- *The same day, Army of Northern Virginia III as the Confederates:* four of eight won. The three battles where the Confederates hold a place
  (Petersburg, the Crater, Five Forks) used to end on turns 10 and 11 with nobody near the objective. They go to the last turn or two now, and
  are decided there: Petersburg was held to midnight with 3% of the army left, the Crater lost when Blandford Church fell on turn 11 of 12,
  Five Forks lost when the last unit died on turn 13 of 14. A script that left the objective empty lost Petersburg on turn 9: keeping a unit
  on the objective is the whole job in these battles.
- *The same day, Chancellorsville as the Confederates:* won on turn 15 with 21% left against 14%. The Union held until the Confederates
  were on Chancellorsville itself. A single game says how a battle goes, not how it is balanced: the computer playing itself still gives the
  Union 30 of 30 there.
- *The same day, Army of the Potomac III as the Union:* five of eight won. The Wilderness went to the last turn. Spotsylvania, Petersburg and
  the Crater were lost on time: at Petersburg the Confederates had 6% of their army left, and one unit of 1 health on the courthouse at 200/200.
  A place that is held ends the battle for the holder however little is left to hold it, so the attacker has to go for the objective from the
  first turn and not for the army.
- *The same day, after 0.20.2, the last two battles as the Confederates:* Sailor's Creek won on turn 9 of 12 with six units away, Appomattox on
  turn 7 of 9 with five away and 20% of the army left. A retreat that succeeds is a win, and the surrender is told afterward. Again with the
  standard rules and Morale: Sailor's Creek lost on turn 10 with five away of the six needed, Appomattox won on turn 6 with five away and 36% left.

- *December 2026, Easy:* won Malvern Hill and Gaines' Mill, the latter at a cost of 86% of the
  Confederates' strength. "i want it to be fun but not this fun".
