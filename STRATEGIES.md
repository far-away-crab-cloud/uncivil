# Strategies

What the computer's commander can do with a whole army besides sending everybody at a place together. Read this, and
[TACTICS.md](TACTICS.md), before changing `src/engine/strategies.ts`, and keep it current.

## How one is picked

- Every strategy is in one list, `STRATEGIES`, for every army of every era. No battle names one, and none is made for one map.
- Each says how well it fits (`fits`, from 0 to 1): the ground, the units he has, and where the enemy stands. The commander takes the one that fits best, or none, when he goes for a place (`take` in `src/engine/commander.ts`).
- Each has two parts. The army begins the first at once, and the second when the moment has come (`begins`), or after 3 turns of waiting at most (one more than the general's `patience`). Once begun, it goes on.
- The general in command changes it (`Manner`): one who wants more odds than most before he goes in (`care`) also waits for more before the second part.
- None is used by a side that has to have all its places, or that has hardly any time left.
- A new one needs an entry in the list, a test on an open field where it fits and one where it does not, and a part here.

## In the game

### Pin and flank

The foot attacks the enemy's line and holds it there. The riders wait behind the foot, out of reach, and then go around the line together to the place the army came for. Alexander won at Gaugamela this way.

- **Fits:** at least 3 units of riders and 4 on foot that are free to go (one fewer of each once it is under way), and an enemy within 3 tiles of the place. It fits better the more of his line stands away from the place.
- **The moment:** a third of his line, by strength, has a unit of ours on foot beside it or has gone past our foot.
- **The way around:** a tile within 2 of an enemy counts as a longer way, less so where he is pinned (`fieldRound` in `src/engine/ai.ts`). The riders keep within 2 tiles of each other, and leave alone whoever is not beside them or at the place.
- **While they wait,** the riders start no fight with anybody who is not beside them.
- **A commander who rides** goes with them, and moves last of them.

## What the books say

What a commander here can act on, boiled down:

- **Know what decides the battle.** Everything goes toward the one place, or the one unit, that wins it: the "center of gravity" of the war colleges. Here: the main place, or the unit an army cannot fight on without (`heart`).
- **Be strong in one spot, and thin everywhere else on purpose.** The attack that only holds the enemy gets few men and a wide front. The main attack gets the best troops, a narrow front, and the reserve behind it. (FM 100-5)
- **A holding attack is what makes the rest work.** It keeps the enemy where he is and makes him send his reserve to the wrong side. Without it, he turns to face whoever goes around. (FM 100-5)
- **Keep a reserve, and send it in whole.** It goes where the fight is being won, or to a wing in danger. A few units at a time are wasted. Until it is clear where the main fight is, it stays in the middle. (FM 100-5, Vegetius)
- **An attack runs out of strength.** After that point it should stop and hold what it has. Losses and distance are what use it up. (Clausewitz)
- **Choose the ground for the troops:** open ground with many horses; hills, woods and marsh with many on foot. Weak armies put a river, a hill or a town at one end of their line, and all their horses at the other. (Vegetius)
- **Fight only when better in most things:** numbers, kinds of troops, nerve, ground. If not, wait, raid, or let him come. (Vegetius)
- **All arms at the decisive point, together:** guns, foot and horse at the same spot in the same turn, which is what West Point taught before the Civil War. (Dennis Hart Mahan, after Jomini) The computer sends each unit when its turn comes; the guns do go first.
- **Whoever is in the middle can go to either side sooner** than the enemy can go around him. (Jomini, and Alfred Mahan at the Naval War College) Our defenders use it when they send help to a place; an attacker could beat one half of a divided enemy, and then the other.
- **The middle is a help, and not the point:** the point is still to be the stronger where it is decided. (Alfred Mahan)
- **An army that only stays alive ties the enemy down.** The weaker one avoids the decisive fight, and stays near enough that he cannot turn his back on it: a "fleet in being". (Corbett) It fits a side that wins when time runs out.
- **Leave a beaten enemy a way out**, and do not chase him with scattered units. Trapped men fight to the death. (Vegetius)

And from the makers of games:

- **Three layers:** measure the strength on each part of the map, choose what to do in each part, and only then give orders to units. A map of who is stronger on which tile shows the front line and the weak spots in it. Ours measures around places only, so far.
- **One set of strategies, and generals who differ by numbers** (how bold, how patient), not by code of their own. That is `Manner`.
- **The player has to be able to see it coming and answer it.** A plan that takes a turn or two to unfold, and is named in the commander's orders, is more fun than one that is merely strong.

## Not in the game yet

The most useful first. Each with when it fits, when it does not, and how it could work here.

1. **The reserve strikes.** Some of the best units stay out of it until a part of the enemy's line is worn, and go in there together. *Fits* nearly any army of 8 units or more. *Not* when time is short. *Here:* generals can keep a reserve already (`reserve` in a `Manner`), but it goes in where everybody else does; the second part would pick the weakest stretch, or a wing of ours in danger.
2. **Oblique order.** One wing, made stronger, goes in, and the other hangs back out of reach. Leuctra. *Fits* a smaller army with some very good units. *Not* against one with many riders, who get around the wing that hangs back. *Here:* the far half gathers while the near half goes in.
3. **Break through the middle.** The strongest units go together at the thinnest stretch of the line, and the riders go through the gap. *Fits* a long, thin line whose ends rest on water or hills, so that there is no way around. *Not* against a deep one. *Here:* the same two parts as pin and flank, with the way through a gap.
4. **Double envelopment.** The middle holds or gives ground, and both wings go around. Cannae. *Fits* an army with riders on both sides, against a narrower one that comes at it. *Not* without a good deal more strength on the wings. *Here:* pin and flank with two groups of riders.
5. **Anchor the line.** The weaker army stands with one end on a river, a hill or a town, and its horses at the other. *Fits* a defender with fewer men. *Here:* it is about where units stand, so it belongs to a side that keeps a place.
6. **Turning movement.** A part of the army marches far around to a place behind the enemy, and he has to leave his ground. Chancellorsville. *Fits* a wide map with a second place to take. *Not* when either part could be beaten alone.
7. **Feigned retreat.** Units fall back to draw the enemy off good ground, and others wait for him there. Hastings. *Fits* only an enemy who can be drawn, and a player seldom is.
8. **Beat them one at a time.** An army between two parts of the enemy holds one with a few units, and goes at the other with the rest. *Fits* when the enemy stands in two groups, 5 tiles or more apart. *Not* when either is as strong as the whole army.
9. **Stay in being.** The weaker army stays just out of reach, near the place, and strikes only at whoever is alone. *Fits* a side that wins when time runs out. *Not* where it has a place to hold. It may be dull to play against.
10. **Stop in time.** An attack that has lost too much takes what it has and holds it. *Here:* `losses` in a `Manner` does half of it: they gather again, but do not dig in.

## Where this comes from

- Vegetius, [De re militari, Book III](https://facultystaff.richmond.edu/~wstevens/history331texts/Vegetius.html): the seven orders of battle, reserves, ground. (Read in part, in an old translation.)
- US Army, [FM 100-5, Operations, chapter 9](https://ibiblio.org/hyperwar/USA/ref/FM/FM100-5/FM-100-5-9.html): holding and main attack, envelopment, turning movement, penetration, reserves.
- US Army School of Advanced Military Studies, [Developing a Theory for Dynamic Campaign Planning](https://apps.dtic.mil/sti/html/tr/ADA194882/index.html): center of gravity, decisive points, culminating point. (Its summary only.)
- US National Park Service, [Teaching Military Strategy at West Point Before the Civil War](https://www.nps.gov/articles/000/teaching-military-strategy-at-west-point-before-the-civil-war.htm), and [Dennis Hart Mahan](https://www.nps.gov/people/dennis-mahan.htm). Historians disagree on how much of Jomini the cadets took with them. (Search summaries only.)
- Alfred Thayer Mahan, [Naval Strategy](https://www.marines.mil/Portals/1/Publications/FMFRP%2012-32%20%20Naval%20Strategy.pdf), his lectures at the Naval War College, and Julian Corbett, [Some Principles of Maritime Strategy](https://www.gutenberg.org/files/15076/15076.txt). (Search summaries only.) The college's own [Milan Vego](https://usnwc.edu/Faculty-and-Departments/Directory/Milan-Vego) wrote its textbook on operational art, which is not online.
- University of Michigan, [lecture on strategy in games](https://web.eecs.umich.edu/~sugih/courses/eecs494/fall06/lectures/lecture19-strategy.pdf): influence maps. Game Developer, [Atriox's commander AI in Halo Wars 2](https://gamedeveloper.com/design/atriox-s-commander-ai-in-halo-wars-2): traits in tables. [Strategic Command](https://www.wikipedia.org/wiki/Strategic_Command_(video_game_series)): three layers. (Search summaries only.)
- The battles named as examples, and the point about what is fun, are from general knowledge, not from these.
