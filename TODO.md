# To do

Ideas and loose ends for later. Take an item off when it's done or dropped, and add new ones as
they come up.

## Always

- **A new kind of unit goes on the Unit types screen in the same commit**, the ones that cannot fight included: civilians, wagons, ambulances, whatever comes next. Its description is in `UNIT_STATS` (`src/engine/data.ts`), and its group and tips in `src/ui/unitNotes.ts`. The build fails without them. It goes in the tutorial too, and needs a figure for each side.
- **A new person goes on the People screen in the same commit**, even with only a drawn portrait. Whoever speaks or leads in a battle appears by themself; add their Wikipedia page and years to `LIVES` and a story to `stories.ts`. Anyone with a portrait but no battle goes in `WAITING` (`src/scenario/people.ts`). Drawn portraits carry a **Drawn** tag there, and each tab counts them: those are the ones still to generate.

## Turned off for now

- [ ] **Turn the screen smoke tests back on.** They are off on every push since December 2026, and the site no longer waits for them. The line to change is in `.github/workflows/deploy.yml`, and TESTING.md says they are off in two places. The nightly screen tests still run.

## Phones and tablets

Touch controls (`src/ui/touch.ts`) and the phone layouts for battles (`src/ui/phoneView.ts`) and menus (`src/ui/phoneMenu.ts`) are done. What is left:

- [ ] **Held upright**, if it is wanted.
- [ ] **A replay as a QR code or a link.** Share shows the game's address as a QR code (`src/ui/qr.ts`, up to 106 bytes). A replay could be shared the same way: scan it, and the game opens on that battle. The files are 3 to 10 KB now, 1 to 3 KB zipped, and the largest QR code holds 2,953 bytes, too dense to read well from a screen. It needs a packed form of a replay first, a few bytes an order instead of JSON (not measured yet, perhaps under 1 KB), larger sizes of code in `qr.ts`, and a way into the game by the address.

## To decide

Questions that came up during the work, with what was chosen meanwhile. Nothing waits for them.

- [ ] **The crab's newspaper** is not on the Newspapers screen, so as not to give the joke away. Should it be there for a player who has met the crab?
- [ ] **Which places get a page:** every name on the maps except signs ("to Nashville") and plain words ("The ford"). Roads have one if something happened on them. Is that too many?

## Content

- [ ] **Newspapers the player has seen** (much later on). Archives > Newspapers shows every front page for now. Later it is to show only those the player has actually read, and the others grayed out. Each profile then has to remember which were shown.
- [ ] **The range of Nerve, to look at again.** It runs from 1 to 9 and is never 0 or 10 (`NERVE_LEAST` and `NERVE_MOST` in `src/engine/morale.ts`), so the steadiest unit still runs 1 time in 10 and the worst still holds 1 time in 10. Whether 0 and 10 should be possible, and whether a point should be worth a tenth everywhere, is open.
- [ ] **Nerve of their own for more brigades.** Only sixteen names have one (`KNOWN` in `src/engine/morale.ts`); everybody else has that of their kind. Green regiments, militia and the hardest veterans of each battle could have theirs, and a general who is relieved under Generals' careers could cost his units a point.
- [ ] **The computer and facing.** It gains from attacking at the side and from behind, because its forecast counts them, but it does not turn a unit by choice, keep a line so that no rear can be reached, or send cavalry round on purpose.
- [ ] **Advance after a unit is driven back.** The attacker has acted and stays where it is; another unit can step into the tile. A choice to follow up could come later.
- [ ] **Portraits, the rest:** about 80 division commanders on the armies tab still have only a shadow (the full names in `WHO` in `src/scenario/leaders.ts`). That is fine for now; anyone who gets a portrait also goes on the People screen, and their name in `WHO` becomes an `@` id.
- [x] **New battles.** The final list is done, and Williamsport came after it: 61 battles (sieges don't suit the game). Should there ever be another, a new battle also needs a `CAMPAIGN_STORY` entry, an `edge` reward, a theater (`WEST` in `src/campaign.ts`), a medal column (`build_medals.py`, `COLUMNS` in `src/ui/medal.ts`), star goals (`GOALS` in `src/medals.ts`), a place on the campaign map (`BATTLE_PLACES` in `src/ui/warMap.ts`) and portraits for any new commanders (those who already have one are in `WAITING` in `src/scenario/people.ts`).
- [ ] **More battles with boats:** Galveston has the cottonclads, Mobile Bay the Tennessee, and Hampton Roads the Monitor and the Virginia, and Memphis the rams. New Orleans has the run past the forts, and Island No. 10 an army that waits for a boat. Fort Henry has a fort that must be silenced before its garrison gets away, and Plum Point Bend an ironclad that must be kept afloat until help comes. Vicksburg has mortar boats behind an assault on land. A scenario can use `naval`, `upstream`, `dark`, `mortars`, the `chain` terrain, `flagship`, `torpedoes`, `armor`, `aground`, `rams`, `unarmed` and `ferry`. Williamsport has a river that falls (`falls`) and an army that has to bridge it.
- [ ] **Battles outside the six open campaigns are put away** (December 2026): not under Select battle, and their medals not under Achievements. They come back by themselves when a campaign that has them is added to `OFFERED` in `src/scenario/openPlans.ts`. The browser tests begin Glorieta Pass and Shiloh by their ids (`fight`) meanwhile.
- [ ] **Random battles** are off the Select battle screen for now (December 2026). `OFFERS_RANDOM` in `src/scenario/random.ts` brings the button back. Measure the breakout first: its trapped army breaks below 30%, set when units that got away still counted against it.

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
- [ ] **Open the other campaigns again.** Only the Army of the Potomac's could be played since 0.6.2, and the Army of Northern Virginia's again since 0.17.0. The others are not listed. `OFFERED` in `src/scenario/openPlans.ts` says which; `only: null` opens them all, and the skipped browser tests of the whole war run again.
- [ ] **Campaigns by army** (December 2026). The Union armies have theirs, ten campaigns, and Lee's army and the Army of Tennessee three each, the defenders of the Mississippi two, and the Valley, the coast and the Far West one each, in `src/scenario/campaigns.ts`, each with its own save, map and ending, and a timeline. To add a battle that is still to build, make sure its id is the one in the list there: `resaca-1864`, `jonesborough-1864`, `petersburg-1864`, `third-winchester-1864`, `fort-fisher-1865`, `prairie-grove-1862`, `westport-1864`. Still to do:
  - Play them, and settle the lists. Army of the Potomac III, Grant and Lee, is the last and perhaps the hardest, but not marked so yet.
  - **The whole war** leads through one side's campaigns in turn (`WAR_ORDER`). Veterans and generals' careers begin afresh with each campaign; carrying them from one to the next of the same army is an idea, not decided.
  - The animated scenes that open each campaign are in `src/scenario/openings.ts`, and `src/ui/interlude.ts` plays them. A new campaign needs its own there, and so does one whose battles change. The front page after them is in `src/scenario/meanwhile.ts`.
- [ ] **The last five battles of the third campaigns** (December 2026): Petersburg, the Crater, Five Forks, Sailor's Creek and Appomattox. As the Union on Easy none can be lost, and as the Confederates the campaign ends in five defeats. Give each a clock or a catch: how much got away, and how fast. Done for the last two in 0.20.2: six units away win Sailor's Creek, and five by the Lynchburg Road win Appomattox. As the Union, Petersburg and the Crater can now be lost on time. With commanders counting for Nerve (0.24.0) the Confederates can hold Petersburg, the Crater and Five Forks to the last turn or two. Still open: stars for how many got away.
- [ ] **Waiting units** (December 2026). Guard takes one unit out of the count of those still to act. An army that holds a line still gives that order unit by unit. One order for all of them is a group order, which is not wanted yet.
- [ ] **First Bull Run: it's all right to lose** (December 2026). On hold until it has been played from both sides. Tell the player so before the battle: the Union army really lost it, and the campaign goes on. Then work out better outcomes than won or lost, based on what happens in the fight. The idea for every battle is **better than history**, next.
- [ ] *An idea, not decided:* **better than history.** For battles an army really lost, a defeat could count as a success if it is not too bad a one: more of the army kept than the real general kept, or a longer stand. Each battle would need its own target. Play Army of the Potomac I first, to see whether its early defeats feel bad enough to need it.
- [ ] **Losses carry over** often hits its 60% floor in computer-vs-computer campaigns (the battles are bloody). Tune `WEAR` and `MIN_READY` after some real play.
- [ ] Balance the battles with the campaign rules on: veterans and promotions make the winning side stronger over time.

## Testing

- [ ] **More tests of the screens** (`e2e/`, with Playwright): the options, one by one. The others open every screen, and play battles (with a mouse, a controller and on a phone), a campaign battle from the map and back, and the tutorial, and save a video.

## The site and search engines

How the site is made for them is in the README, under Found by search engines.

- [ ] **A link that opens a battle:** a battle's page can only send the reader to the main menu. An address such as `/?battle=gettysburg-1863` that opens Select battle on that battle would save them three clicks.
- [ ] **Tell Bing and the others at once (IndexNow):** a key file on the site, and one request to api.indexnow.org after each deploy with the addresses that changed. To decide: it sends the site's addresses to an outside service on every deploy.
- [ ] **When a campaign comes back,** take the maps of its battles (`npx tsx scripts/site-shots.ts`): `tests/site.test.ts` fails until each has one.
- [ ] **More pages to read:** the kinds of unit with their pictures and numbers, the formations (corps and divisions), the newspapers.
- [ ] **A page for each commander,** once the pages by side grow too long: all the campaigns together have several hundred people.

## Dropped for now

Decided in December 2026. Not to be proposed again.

- **Branching battles:** winning some battles opens others.
- **Taking the Civil War out of the engine**, so that the core can serve a game in another setting, such as Rome.
