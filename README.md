# (Un)Civilization

[![Deploy](https://github.com/luck3y/uncivil/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/luck3y/uncivil/actions/workflows/deploy.yml)
[![Nightly tests](https://github.com/luck3y/uncivil/actions/workflows/tests.yml/badge.svg?event=schedule)](https://github.com/luck3y/uncivil/actions/workflows/tests.yml)
[![Nightly Screen Tests](https://github.com/luck3y/uncivil/actions/workflows/nightly-screens.yml/badge.svg)](https://github.com/luck3y/uncivil/actions/workflows/nightly-screens.yml)
[![Nightly balance](https://github.com/luck3y/uncivil/actions/workflows/nightly-balance.yml/badge.svg)](https://github.com/luck3y/uncivil/actions/workflows/nightly-balance.yml)
[![Security](https://github.com/luck3y/uncivil/actions/workflows/security.yml/badge.svg)](https://github.com/luck3y/uncivil/actions/workflows/security.yml)
[![GitHub Pages](https://img.shields.io/github/deployments/luck3y/uncivil/github-pages?label=GitHub%20Pages)](https://github.com/luck3y/uncivil/deployments)
[![Game online](https://img.shields.io/website?url=https%3A%2F%2Funcivil.zaptillion.net&label=game&up_message=online&down_message=offline)](https://uncivil.zaptillion.net)
[![Live version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Funcivil.zaptillion.net%2Fversion.json&query=%24.commit&label=live%20version)](https://uncivil.zaptillion.net)

[![Last commit](https://img.shields.io/github/last-commit/luck3y/uncivil/main)](https://github.com/luck3y/uncivil/commits/main)
[![Commits a month](https://img.shields.io/github/commit-activity/m/luck3y/uncivil)](https://github.com/luck3y/uncivil/commits/main)
[![Open issues](https://img.shields.io/github/issues/luck3y/uncivil)](https://github.com/luck3y/uncivil/issues)
[![Phaser](https://img.shields.io/github/package-json/dependency-version/luck3y/uncivil/phaser)](https://phaser.io)
[![TypeScript](https://img.shields.io/github/package-json/dependency-version/luck3y/uncivil/dev/typescript)](https://www.typescriptlang.org)
[![Vitest](https://img.shields.io/github/package-json/dependency-version/luck3y/uncivil/dev/vitest)](https://vitest.dev)
🦀

[![The main menu: commanders of many ages at one long table in a log cabin, with a giant crab at the window](docs/main-menu.png)](https://uncivil.zaptillion.net)

A turn-based tactics game of seven eras: Alexander the Great, Rome and Carthage, Julius Caesar, the Crusades, Japan's Warring States, Napoleon, and the American Civil War. It was called Most Uncivil while it had only the last.
Learn the basics in a **tutorial**, then fight real battles from Chaeronea to Appomattox, one at a time or as a campaign: the 15 ancient ones, the 6 of the Crusades, the 6 of Japan, the 7 of Napoleon, and of the 61 of the Civil War the 21 of the six campaigns on offer. Play either side against the computer, play two players on one
screen, or watch the computer play itself.

Leaders and units are historical. Dialog is dramatized, with a few lines taken from
period accounts. The music is played on sampled instruments. The sounds of battle are recorded clips made with [ElevenLabs](https://elevenlabs.io), and the other sounds are synthesized. Officers without a PixelLab portrait get one drawn in code, and so does everything else if its picture fails to load. The newspapers use period pictures from Wikimedia Commons. The **Gallery** shows everyone with a portrait, with a quote or a short story; most come from Wikipedia, and doubtful ones say so.

The map tiles, the soldiers, the portraits, the story scenes and the medals were generated with [PixelLab](https://www.pixellab.ai/). Details: [tiles](src/assets/tiles/CREDITS.md), [soldiers](uncivil/src/assets/units/CREDITS.md), [portraits](uncivil/src/assets/portraits/CREDITS.md), [places](uncivil/src/assets/places/CREDITS.md), [battle effects](src/assets/effects/CREDITS.md), [flags](uncivil/src/assets/flags/CREDITS.md), [story scenes](uncivil/src/assets/scenes/CREDITS.md), [medals](uncivil/src/assets/medals/CREDITS.md), [campaign map](uncivil/src/assets/campaign/CREDITS.md). The pixel lettering is the free font VT323; see [fonts](src/assets/fonts/CREDITS.md).

## The battles

The ancient battles are listed under [One engine, more than one war](#one-engine-more-than-one-war). These are all 61 battles of the Civil War, and every one but Fort Sumter can be fought from either side. For now only the 21 of the six campaigns on offer can be picked, in a campaign or under Select battle; the others are put away until their campaigns open again (`battleOffered` in `src/war/campaigns.ts`), and so are their medals. They are grouped by campaign, in the order of the story. The groups here are the Union's campaigns; what is different in the Confederate ones is below. Each links to how it is won, under [Victory conditions](#victory-conditions).

- **Army of the Potomac I**
  1. [Fort Sumter](#fort-sumter), April 1861
  2. [First Bull Run](#first-bull-run), July 1861
  3. [Seven Pines](#seven-pines), May 1862
  4. [Gaines's Mill](#gainess-mill), June 1862
  5. [Malvern Hill](#malvern-hill), July 1862
  6. [Second Bull Run](#second-bull-run), August 1862
  7. [Chantilly](#chantilly), September 1862
- **Army of the Tennessee I**
  1. [Fort Henry](#fort-henry), February 1862
  2. [Fort Donelson](#fort-donelson), February 1862
  3. [Island No. 10](#island-no-10), April 1862
  4. [Shiloh](#shiloh), April 1862
  5. [Plum Point Bend](#plum-point-bend), May 1862
  6. [Memphis](#memphis), June 1862
- **Army of the Potomac II**
  1. [Antietam](#antietam), September 1862
  2. [Fredericksburg](#fredericksburg), December 1862
  3. [Chancellorsville](#chancellorsville), May 1863
  4. [Brandy Station](#brandy-station), June 1863
  5. [Gettysburg](#gettysburg), July 1863
  6. [Williamsport](#williamsport), July 1863
- **Army of the Tennessee II**
  1. [Iuka](#iuka), September 1862
  2. [Corinth](#corinth), October 1862
  3. [Champion Hill](#champion-hill), May 1863
  4. [Vicksburg](#vicksburg), May 1863
  5. [Port Hudson](#port-hudson), May 1863
- **Army of the Cumberland**
  1. [Perryville](#perryville), October 1862
  2. [Stones River](#stones-river), December 1862
  3. [Chickamauga](#chickamauga), September 1863
  4. [Chattanooga](#chattanooga), November 1863
  5. [Fort Sanders](#fort-sanders), November 1863
- **Sherman and Thomas**
  1. [Resaca](#resaca), May 1864
  2. [Kennesaw Mountain](#kennesaw-mountain), June 1864
  3. [Atlanta](#atlanta), July 1864
  4. [Jonesborough](#jonesborough), September 1864
  5. [Franklin](#franklin), November 1864
  6. [Nashville](#nashville), December 1864
  7. [Bentonville](#bentonville), March 1865
- **Army of the Potomac III**
  1. [The Wilderness](#the-wilderness), May 1864
  2. [Spotsylvania](#spotsylvania), May 1864
  3. [Cold Harbor](#cold-harbor), June 1864
  4. [Petersburg](#petersburg), June 1864
  5. [The Crater](#the-crater), July 1864
  6. [Five Forks](#five-forks), April 1865
  7. [Sailor's Creek](#sailors-creek), April 1865
  8. [Appomattox Court House](#appomattox-court-house), April 1865
- **Shenandoah Valley**
  1. [First Winchester](#first-winchester), May 1862
  2. [New Market](#new-market), May 1864
  3. [Monocacy](#monocacy), July 1864
  4. [Third Winchester](#third-winchester), September 1864
  5. [Cedar Creek](#cedar-creek), October 1864
- **The Navy and the Coast**
  1. [Hampton Roads](#hampton-roads), March 1862
  2. [New Orleans](#new-orleans), April 1862
  3. [Galveston](#galveston), January 1863
  4. [Fort Wagner](#fort-wagner), July 1863
  5. [Olustee](#olustee), February 1864
  6. [Mobile Bay](#mobile-bay), August 1864
  7. [Second Fort Fisher](#second-fort-fisher), January 1865
- **The Far West**
  1. [Wilson's Creek](#wilsons-creek), August 1861
  2. [Pea Ridge](#pea-ridge), March 1862
  3. [Glorieta Pass](#glorieta-pass), March 1862
  4. [Prairie Grove](#prairie-grove), December 1862
  5. [Westport](#westport), October 1864

The Confederate campaigns fight the same battles, but divide some of them otherwise:

- **Army of Northern Virginia I**, **II** and **III** are the Army of the Potomac's three, but without Fort Sumter, which can only be led as the Union.
- **Defenders of the Mississippi I** has Fort Henry, Island No. 10, New Orleans, Plum Point Bend and Memphis. **Defenders of the Mississippi II** is the same as Army of the Tennessee II.
- **Army of Tennessee I** goes from Fort Donelson and Shiloh to Perryville and Stones River, **II** from Chickamauga to Atlanta, and **III** from Jonesborough to Bentonville. For the Union, these belong to the Tennessee, the Cumberland, and Sherman and Thomas.
- **Defenders of the Coast** leaves out New Orleans. Otherwise it is the same as The Navy and the Coast.
- **Army of the Valley** and **The Far West** have the same battles as the Union's.

**The Whole War** leads through all of one side's campaigns in turn, from 1861 to Appomattox, each with its own opening, map and medal. It is made of the same campaigns, so one that you have finished by itself counts.

## Running it

To play it on your own computer, or on a phone or tablet on the same Wi-Fi, double-click a script in [bin](bin/README.md): there are some for Windows, Mac and Linux.

To work on it, you need [Node.js](https://nodejs.org/) 24 or newer.

```bash
npm install
npm run dev        # opens a local dev server, usually http://localhost:5173
```

On the dev server the running game is `window.__game`, for checks from the browser console, such as
`__game.scene.getScene('battle').state`. Builds leave it out, so the live site has no such handle.

Other commands:

| Command | What it does |
| --- | --- |
| `npm run build` | Typecheck and build all eras to `dist/`, with the pages of the site |
| `npm run build:single` | Build one self-contained `dist-single/index.html` you can open or share |
| `npm run typecheck` | TypeScript check only |
| `npm test` | Run the tests (`npm run test:watch` runs them again as files change) |
| `npm run sim` | Play 200 computer-vs-computer battles and print win rates (`npm run sim -- 1000` for more, `npm run sim -- 1 -v` for one game with a log, `npm run sim -- 200 shiloh` for another battle, add `--advanced` for every advanced rule, `--advanced=zoc,flanking` for only those, or `--plain` for none, not even Contested ground) |

> **OneDrive note:** `node_modules/` holds thousands of small files. If this
> folder syncs to OneDrive, consider excluding `node_modules` from sync
> (or keeping the repo outside OneDrive and pushing to GitHub instead).

## Ways to play

The main menu is a picture of commanders of many ages at one table, with the buttons in one or two rows under their faces: **Continue campaign** (when a campaign is in progress), **Play game** (then called **Custom battle**), **Archives**, **Achievements** and **Options**.
The bar at the foot has **Profile**, **Full screen**, **Install**, **Share**, **Report a bug**, **Feedback** (it goes to the same Google Form, marked `[FEEDBACK]`), **Changes**, **Get Crabby** (once the crab has been called) and, in the installed game, **Quit**. **Resume battle** is on top when a battle was left unfinished.
**Play game** opens a second column with **Tutorial**, **Campaigns**, **Select battle** and, on a computer, **Arena**, and **Archives** one with **Units**, **Unit types**, **Strategies**, **People**, **Places**, **Music and Sound**, **Dispatches** and **Replays**;
**Back** or Esc returns. Point at a button to see what it does: it grows longer, and a note appears beside it.

**Full screen** does what the device allows (`src/ui/fullscreen.ts`). On computers, Android and iPads it hides the browser, and on
Android it also turns the game sideways. It is not shown on iPhones, which don't allow it, or in a game that already fills the screen that way. An installed game on a
computer goes full screen at the first click or key press, unless you left the full screen the last time; there, hold Esc or press **Leave full screen** to get a window.

**Install** puts the game on the device like an app, and it then also plays without a network. Where the browser lets a page ask (Chrome, Edge,
Brave), it asks. Elsewhere it shows the steps: on an iPhone or iPad, Safari's **Share** and then **Add to Home Screen**. The button is not shown in
Firefox on a computer, which can't install games, or in a game that is already installed. The first time it opens it fetches the rest of its files, about 40 MB, in the background.

Beat the computer in a battle and you earn a medal for it, in bronze, silver or gold for one to three stars. The stars depend on how much of your army is left. **Achievements** on the main menu keeps your best for every battle. Pick a campaign on the left to see its medals; **The Whole War** has them all. **All** counts what you have won from either side, and **Union** and **Confederate** only what you have won leading that one; a flag with a U or a C beside a medal says which side you have won it with. Each campaign fought to its end has a medal too: the average of the stars of its battles' medals, always rounded down, so three stars need three in every battle (`campaignMedal` in `src/medals.ts`).

- **Share:** the link in the bar at the foot of the main menu opens a box with the game's address as a QR code, to point a phone's camera at, and in words, with a button to copy it and, where the device has its own way of sending things, one to send it. The address is the one the page names as its own (`link rel="canonical"` in `index.html`), and `src/ui/qr.ts` works out the code's squares itself, for any short text.
- **Changes:** the link in the bar at the foot of the main menu opens the major gameplay changes since the first version, by version, the latest first. The list is [CHANGES.md](CHANGES.md): add new ones at the top, under the version that brings them.
- **Tutorial:** a guided lesson from the Union side: a mock battle at Bailey's Cross Roads, Virginia, where McClellan drilled the new Army of the Potomac in November 1861. In 28 steps over four turns it covers moving, terrain, every kind of unit (infantry, cavalry, on horseback and on foot, artillery, horse artillery, mortars, sharpshooters, engineers, the Signal Corps, ambulances, gunboats, ironclads, wagons and civilians), laying and burning bridges, digging in, attack forecasts, looking at an enemy's range, famous commanders, reinforcements, capturing an objective, and marching orders that last several turns. The side panel lists the lessons where a battle has its objectives, ticks them off as they are done, and scrolls. It ends with a word on the campaign, single battles, two players, watching, the advanced rules and historical mode. The regiments and officers are real but the mock battle is invented, and the game says so; the enemy's part is played by regiments shown in gray. A tutorial medal won at Fort Sumter, the old tutorial, carries over.
- **Campaigns:** for now there are two for each of the other eras, one a side (Alexander and the Great King, Rome and Hannibal, Richard the Lionheart and Saladin, Napoleon and the Allies), and of the Civil War's the three of the Army of the Potomac for the Union and the three of the Army of Northern Virginia for the Confederacy. The others and the whole war are not listed (`uncivil/src/scenario/openPlans.ts`). Each follows one army for a few battles, then the story goes to another army, and a later campaign takes the first one up again. They are one list for both sides, the oldest first by their first battle, each with its army's flag and the square or circle of its side, and you lead the side whose army it is. It opens on the campaign in progress. In a game with more than one war, each war's are under its name. The Campaigns screen lists them with how many of the battles in each have been fought, such as 0/8 or 1/7, and how each stands (**Locked** with the campaign to finish first, only its number if it is the same army's, **Not started**, **Active**, or how it finished), and shows the chosen one on a map of its own, zoomed in to where it was fought, with only the battles fought and the ones that can be fought next; one that is still locked shows its first battle in gray. Its **Battles** tab lists every battle in the campaign, with its date and how it ended. Its **Timeline** tab has a row for each army and a bar for each campaign, 1861 to 1865, so that it shows which of them overlap. Point at one of its marks to see which battle it is. In story order, for the Union: **Army of the Potomac I**, **Army of the Tennessee I**, **Potomac II**, **Tennessee II**, **Army of the Cumberland**, **Sherman and Thomas** and **Potomac III**, which ends at Appomattox. An army's next campaign opens once the one before it is finished, and Sherman and Thomas opens after the Cumberland. The **Shenandoah Valley**, **the navy and the coast** and **the Far West** are open from the start. For the Confederacy there is **Army of Northern Virginia I**, **II** and **III**, from Bull Run to Appomattox, and **Army of Tennessee I**, **II** and **III**, from Fort Donelson to Bentonville, and **Defenders of the Mississippi I** and **II**, from Fort Henry to Port Hudson. An army's next one opens once the one before is finished. The **Army of the Valley**, the **Defenders of the Coast**, which begins at Fort Sumter, and **the Far West** are open from the start. Each keeps its own progress and rules, so you can go from one to another at any time, but only one battle at a time can wait half fought. **The Whole War**, which is in the list once for each side, leads through that side's campaigns in turn. The lists are in `plans.ts` of each war (`uncivil/src/scenario/plans.ts`). Each campaign has a map of its own country, with a small map of the United States in the corner whose red box shows where that is; click it for the whole war. `uncivil/art/maps/build_maps.py` draws the maps from public domain coasts, rivers and heights. A campaign opens with three short animated scenes that say how things stand: the armies march, ride or steam past in pixel art places, in snow, rain or firelight. After them, when the story comes over from another army, a front page of The Camp Courier says what has been happening in the rest of the war: **Meanwhile, in the East**, and so on (`uncivil/src/scenario/meanwhile.ts`). **How it began** on the campaign's screen shows it all again. They are listed in `uncivil/src/scenario/openings.ts` and played by `src/ui/interlude.ts`. In the scenes that open a campaign, the underlined names open that person's page from the People screen.
- **In a campaign:** you lead one side through the battles, with a short story before each. The Results tab beside the map lists every battle fought so far: who won, how, on which turn, the stars you won it with, how much of each army was left, and the points. A campaign that begins at Fort Sumter opens with an extra edition of April 11, 1861, the evening before Fort Sumter: the relief ships are at sea and Beauregard has asked for the fort, told by a Northern or a Southern paper (both when you watch). Win or lose, you go on to the next battle, but a win brings an extra brigade to the battle after it: the one you fight next. In a campaign with battles in both theaters (**The Navy and the Coast** and **Defenders of the Coast**) you pick, after each battle, whether to fight the next one in the East or the next in the West (`theaterOf` and `openBattles` in `src/campaign.ts`); in the others they come in date order. Progress is saved in your browser. A map of the war marks each battle where it was fought with crossed sabers: gold for the battles you can fight next and blue or red for who won. Hover over one for its name and date, and the stars you won it with, which are also drawn over it. Every battle of the campaign is shown, with those still to come in gray. Scroll or use + and − to zoom, drag to move the map, or show the whole map, the East or the West. Where four or more battles crowd together, one marker counts them, with a ring in the winners' colors; click it to zoom in. A light ring marks the battle just fought, and a line in each theater follows the war from battle to battle. Click a finished battle to read its description again beside the map, with buttons for what the papers said and to fight it again; the latest result counts. Fighting the last battle again also replaces what it did to veteran brigades and generals' careers. An older battle fought again changes only its result. The overview notes any result that differs from the real battle's, and the one battle that nobody won. You can also watch the computer play both sides of the whole campaign; then each battle's winner gets the extra brigade for the next one.
  After the last battle, a report lists how every battle ended. A win is worth 3 points and a loss 1 (`WIN_POINTS` and `LOSS_POINTS` in `src/campaign.ts`), and the side with the higher total wins the campaign. The war medal is for winning every campaign of your side's armies, which is the whole war. If the points are level, it goes to the side that had more of its army left on average.
- **Profile:** the button shows who is playing. The game asks for a name the first time, so that there is always a profile to save to. Up to 5 people can play in one browser, each with their own campaign, medals, battle in progress and options. What was done before there was a profile goes to the first one made. A battle saves itself to the profile after every order and at the start of every turn, so it can be resumed from the main menu after the page was closed or somebody else has played, until its owner starts another one. The tutorial isn't saved. Here too are **Save to a file** and **Load from a file**, for the one who is playing, as a backup or to move to another computer, **Rename**, **Reset this profile**, which forgets its progress, and **Delete this profile**, which forgets its replays and options too. Sound, colors and keys stay, as everyone who plays in the browser shares them. A new profile's name is filled in with a random one, to keep or to type over, and **Use random name** thinks of another (`src/randomName.ts`, from the words in `playerNames.ts` of each war). The code is in `src/profiles.ts`, `src/saves.ts` and `src/ui/saveMenu.ts`.
- **Units:** every named army, corps, division, brigade, battalion, regiment, battery and ship of all battles. It opens on a wall of armies, with their flags and the faces of those who led them. An army opens as it stood on the day of a battle: its corps, their divisions and brigades, with commanders and, where they are known, numbers (`src/war/armyChart.ts`, `src/ui/armyView.ts`), and below it a line of all its battles and commanders to move along, with the arrow keys as well. The box at the top left has lists of the other levels instead, and the magnifying glass on the wall searches all of them; the tabs show both sides or one, and the magnifying glass finds a name, a commander or a battle. A click on one opens what was directly under it in a list beside it, and so on down to the single unit; where a battle has no divisions, or no corps, the next real level comes instead. There is room for three lists (two on a phone), so further down the first ones make way, and **Back** brings them again. A name too long for its line goes on in one smaller size under it (`src/ui/wrapName.ts`). The panel on the right has its flag, commanders, battles, number of men where known, and some history. Each has the flag that it carried, on the day of the battle that is open or else the one it had for most of the war: the headquarters flags and battle flags of the armies, the badge of a Union corps in the color of the division, a brigade's three-cornered flag from 1863 on, and a unit's guidon or regimental color. A line says what it is. Where the pattern is not known there is the national flag (`uncivil/src/scenario/flags.ts`). The armies are listed by the name that tells them apart. The same formation is one entry however many battles it fought in, under its own army even where a battle groups it otherwise (`BELONGS` in `uncivil/src/scenario/orderOfBattle.ts`), and two that shared a name are kept apart (`NAMESAKES` there). The history is in `uncivil/src/scenario/formationFacts.ts`: only what is well attested, so many have none. The details have the history, the honors (Medals of Honor, the Thanks of Congress), a link to the Wikipedia article where there is one (`uncivil/src/scenario/formationPages.ts`), and the flag: drawn by `src/ui/standards.ts`. **Units they led** on a person's card, and the battles on a place's page, lead here (`src/war/commands.ts`). Numbers of men come from `uncivil/src/scenario/menCounts.ts` (`src/war/men.ts`): "approx" is a count, "perhaps" an estimate, "1,200 to 1,300" where the sources differ, and unknown is said to be unknown. In a game that covers more than one era (`<war>/src/scenario/eras.ts`, `src/war/eras.ts`) the armies are in a list by era instead, with the chosen one beside it, and the other lists, Unit types, People and Places have one select box for the era (`src/ui/eraBox.ts`). The campaigns on the Achievements screen are under their eras too.
- **Unit types:** every kind of unit, those of one side on its own tab once an era is picked, with its stats, damage and tips, and on a second tab every kind of ground: its cover, and what it costs that unit to enter.
- **Strategies:** two tabs. **Strategies** has every strategy that a commander may choose, those to attack first and then those to defend: the same sentence or two as when you point at its name in Show commander orders (`src/ui/strategyTips.ts`), and a small battle that plays it out over and over. The movements are data (`src/ui/strategyFilms.ts`); the pictures are in `src/assets/strategies`. **Formations** has every formation of the arena (`FORMATIONS` in `src/war/arena.ts`), drawn up and with what is known of it. Both are shown with the soldiers of an army, against another of its era on round bases, or with NATO symbols. **Army** at the top right picks it from the list at the left, and the pick is kept. Until then it is Alexander's, or the symbols for who plays with NATO counters (`src/ui/galleryArmy.ts`, `src/ui/troops.ts`).
- **Dispatches** (Newspapers in the Civil War alone): every front page in the game, small, a row to each battle: how it is reported if either side wins, and what really happened. A click opens one, and the magnifying glass finds a battle (`archive` in `src/ui/frontPages.ts`, `src/scenes/NewspapersScene.ts`).
- **Replays:** the last 30 battles that whoever is playing has finished, the newest first, with the map as it stood at the end, the outcome, the campaign it was part of, any bonus unit, and the advanced rules in use beside the list (`foughtUnder` in `src/ui/replayWords.ts`). The bar along the foot of the map shows how far a replay has come, with a mark for each turn (`src/ui/playBar.ts`): point at it, then click or drag it to go anywhere in the battle, or use its two buttons or the left and right arrow keys for a turn back or on. Watch one with pause and speeds of 1, 2, 4 and 10 times, and with **Dialog on** what was said in it too, with lines that move on by themselves (it is off at first; the crab and those who talk about it pick their words anew each time). **Orders** shows on the map what the computer's commander ordered, as Show commander orders does in a battle: his orders are kept in the replay as he gave them (`orders` in `src/replay.ts`), so a later version of the game does not change them. A replay from before 1.30.1 has none, and no such button. Save it to a file, or load one. The box at the end of a battle has **Watch replay** too. A replay keeps the seed, the map, the armies at the start and every step, and is played through the game's own rules; it also keeps what each step did to every unit's strength, so an old replay still shows the fight that was fought after the rules, a battle or its map have changed. It takes about 5 to 11 KB when packed, and a bug report sent from the game carries the replay of the last battle as a code beginning with `MU1:`; a text file with that report in it can be loaded on the Replays screen. The tutorial and balance tests are not recorded. The code is in `src/replay.ts`, `src/replays.ts` and `src/scenes/ReplaysScene.ts`.
- **Replay from here:** while watching a replay, take the battle up at that point as either side, against the computer (`playFrom` in `src/replay.ts`). It goes on by the rules the replay was fought by, at the difficulty set now.
- **Save as video:** on the Replays screen, on a computer. A box asks what the video is to show: how fast, which turns, the dialog (its lines move on by themselves, at reading speed whatever the battle's), a title, the side panel, the eval bar, the computer commander's orders, the battle summary, the game's address, how loud the music, sounds and voices are, and the quality. It makes an MP4 in the browser, and nothing is sent anywhere. `src/ui/film.ts` steps the game from picture to picture, as fast as they can be drawn and compressed (WebCodecs), about four to six times faster than the video plays, even with another tab in front; meanwhile `src/audio/tape.ts` notes what is to be heard and when, and plays it into the file afterward. `src/ui/mp4.ts` writes the file, and the box is in `src/ui/filmBox.ts`. The voices mumble, as the browser's reading voices cannot be recorded. Tested in Chrome only.
- **Select battle:** pick an era at the top left, and any of its battles in the campaigns that are open (they are numbered in the order in which they were fought, with the state after the name), then a side, two players, or watching the computer. Fort Sumter can only be led as the Union. **Armies and commanders** lists both sides' units by kind and the chain of command, with who is on the field at the start, who comes later and who is offsite; it is worked out from the scenario and `src/war/command.ts`, in `src/war/forces.ts`. The state comes from the place in the battle's newspapers (`src/war/states.ts`).
- **Arena** (on a computer only): two commanders with the same few units on a field of no particular place, as often as you like. It is for finding out what a commander, a trait, a formation or a kind of unit is worth, so nothing there is history. The side panel has three more tabs for it, **Arena** and **Traits** (`src/ui/arenaPage.ts`) and **Tournament**, and everything that can be set is there. Point at a line to read what it does. **Start battle**, **Pause** and **Reset** are at the bottom of every tab (two quick clicks on Reset put the whole setup back to the usual one). **Army** puts in the units of any people in the game (`peoples`), and every line can still be changed to any kind of any era. **Mirror** gives the second army the units of the first. Without it, **Same stats** has each line of the second fight as the same line of the first, and only look like what it is (`Setup.same`). Every tab leaves the bars at the top in view: how strong each army still is, and what is left of its flag or its marked unit (`goalsLeft`). A box says so when the last game is over. **Watch replay** and **Save replay** there, and the line **Replay** on the Arena tab, are for the last game that was played on the map; **Load** there shows one from a file. Such a replay keeps the whole setup with it (`arena` in `src/replay.ts`), and is not among those on the Replays screen. A commander told that he can't switch strategy has the same one in every game and on every turn: when it has run its course he begins it again, and on a turn on which it cannot be done ("not now") his units go by the simple rules. With **All strategies** he goes through every one that can be done there, their own choice and none first: the set number of games with each, by name or, with **Randomize order**, mixed. A table says how each did. If both commanders do it every strategy meets every other, and the table is that of a round robin (`seriesOf`, `tableOf`). Commanders are listed by name, or by how much they have of a trait, and the magnifying glass, or just typing, finds one in any of the lists. His name opens his page. "No strategy" can be picked too, to measure the others by, and a strategy for the defense by an army that has a flag of its own: both lock him to it. While a battle is paused he can be told another strategy, and goes by it from his next move on. Before the start, units and flags can be dragged to other tiles of their own half. A number for **Seed** makes the same setup play the same games again. Changed traits count there only. The units are those of all eras that fight on land, so with Mirror off a phalanx can meet muskets: all under the same rules and on the same ground. A battle that you were in the middle of is put aside. The setup, the formations with their sources, and the score are in `src/war/arena.ts`, and with the speed "Score only" the games are played out of sight by workers, one for each thread of the processor but one (`src/war/arenaWorker.ts`, `arenaPlay.ts`, `crew.ts`). The cloth of each army is dyed in the color of its side (`src/ui/coats.ts`).
  - **Tables of strategies:** the title names both sides. **Copy table**, **Save** and **Restore** are at the top right. Save writes the table to a JSON file (`src/war/kept.ts`), and Restore reads one. +/- says how much better or worse each strategy did than in the run before, or in the file that was restored; it is in bold where it is more than luck is likely to do. Point at **Own choice** to read which strategies he picked, in how many of his games, and how many of those he won.
  - **Tournament** (`src/war/tourney.ts`, `tourneyRun.ts`, `src/ui/tourneyPage.ts`): strategies, commanders, kinds of unit, formations or the levels of a trait against each other, with everything else the same for both sides, as the first army has it on the Arena tab. A Swiss, a round robin, or one against all the others. With **Play self** everybody also meets himself once, which does not count in the ranking: the squares on the diagonal then say what the first army made. It should be near 50, and a row that is further off than luck explains gets a ! (`selfCheck`). A cross table over the map fills while the games are played, with a frame around the pairs that are on. It can be paused, is kept when the game is closed, and can be copied, saved and restored like the other.

## Advanced rules

Optional, and off by default. In the Options window, click **Choose** beside **Advanced rules** to
tick the ones you want before you start a battle or a campaign. A battle keeps the rules it
started with, so the list is locked during one. A campaign keeps the rules it was begun with
until you start over, so the list is locked on the Campaign screen while one is under way. Under **Testing**, at the bottom of the list, is what is there for trying the game out, and that can be changed at any time.
Anyone who has played before is told once about big changes, in a **New Changes** box on the main menu (`GAME_NEWS` in `src/engine/rules.ts`, `src/ui/ruleNews.ts`).

- **Zones of control:** a unit that steps next to an enemy that can fight must stop there. A unit that starts next to one may still move away. You can't slip through a gap in the enemy line.
- **Flanking:** each other friendly unit next to the target adds 10% to the damage, up to 30% for three. It works both ways: a unit that charges into a pocket takes more return fire. The attack forecast shows the bonus.
- **Scouts' report** (off by default, and only against the computer): as your turn begins the computer settles its whole next turn, and arrows show the plans of the enemy units that your scouts can see: crossed swords for an attack, a flag for an objective, a dashed arrow for a march. Cavalry sees 5 tiles, a Signal Corps unit on high ground 4 and any other unit 2, and moving closer during your turn uncovers more. A plan that has been seen is kept: the unit goes for the same target even if you moved it, or for the same place. If you make that impossible, its arrow disappears and it decides afresh on its turn, like the units nobody saw. A unit on the march still turns on an enemy that comes within its reach. Pointing at a unit says its plan in words. The code is in `src/engine/plans.ts`, `settlePlans` in `src/engine/ai.ts` and `src/ui/plans.ts`.
Under **Testing**:

- **Unlock all campaigns:** every campaign on offer can be begun at once, without finishing the army's earlier ones first. A campaign begun this way stays open when the option is turned off again.
- **Show commander orders** (on a computer only, not on a phone): the side panel gets two tabs on its edge, **Battle** and **Orders** (`src/ui/ordersPanel.ts`). Orders turns the panel to the page of the computer's commander (`src/engine/commander.ts`): who he is, what his army is about on its turn, the strategy and what that means (`src/ui/strategyTips.ts`), how many units do what, what he thinks the enemy is doing, right or wrong, and how sure he is (`src/engine/hunch.ts`), and, when a computer leads the enemy too, what that army is really doing. What an army led by a player seems to be doing stands there too, read from the map at the end of its turn (`look` in `src/engine/hunch.ts`); with two players the page has that alone, for both. His name lights up the unit he is with when it is pointed at, and a click on it opens his page from the People screen. A click on a strategy opens its page from the Strategies screen (`src/scenes/StrategyCardScene.ts`). Then the page has a tab for each army too: it follows the side to move until you pick one, and a second click on him goes back to that (`ordersOf` in `src/ui/orderWords.ts`). Whose turn it is stays at the top of both pages. Battle turns it back, and the battle comes back by itself while you choose what a unit does, since the forecast is there. Which page was open is remembered. With it off, nobody is told that an enemy unit is about to give ground on purpose: no mark, no line in the forecast or the log, and whoever attacks it reads Driven back (`tells` in `src/scenes/BattleScene.ts`, `src/ui/ruse.ts`). Its health and the damage in the forecast are the true ones. What is drawn on the map has a box each, on that page and in the rows that open under the option, none of them ticked until the player does it, and left as they are when the option is turned off and on (`ORDER_PARTS` in `src/ui/orderWords.ts`): objective lines, waiting lines, next moves, attack arrows, guessed enemy moves (dotted violet arrows from the enemy's units to where the commander thinks they will go, and one dot on each that he thinks stays: `expects` in `src/engine/hunch.ts`) and the order on each unit. That order is Take, Assemble, Hold, Reserve, Flank, Break through, Fall back or Bait ([STRATEGIES.md](STRATEGIES.md); against a player the name of a trap is kept back until it closes), and the lines go to the place it is about. Whoever is to Assemble comes up and waits for the others out of the enemy's reach, and a ring shows about where it moves next, as things stand (`nextSpots` in `src/engine/ai.ts`). Units that keep the post the battle gave them show Hold, those called away from it Help, with a line to where, and those sent against an enemy who stands alone Strike. A red arrow goes from each unit to the enemy it attacks this turn (`src/engine/groups.ts`; on Easy, only once it has attacked). They stay until its next turn (`src/ui/commanderOrders.ts`). Pointing at a part of the army on the page, such as "3 to flank", frames those units and shows their orders, lines and targets, whatever boxes are ticked (`orderParts` in `src/ui/orderWords.ts`). **Key**, at the foot of the page, stops the battle and says what each line and word means (`src/ui/ordersKey.ts`, with its words in `src/ui/orderWords.ts`).
- **Balance test:** battles run with no dialog or music, as fast as they can, and each starts again when it ends, with a count of the results.

### Rules without a switch

Every new battle is fought by these, and so is the next battle of a campaign under way (`FIXED_RULES`). They are still ids in the list of rules, because a replay from before one of them goes without it. `RETIRED_RULES` are the other way round: Ammunition, Losses carry over and Generals' careers are gone from the game, and only replays of battles fought by them still know them.

- **Contested ground:** an objective part way through being taken doesn't go straight back to being held when the attackers leave it. At the end of its owner's turn, a unit of theirs standing on it wins back its health in points, and with nobody on it it gets back 2. While an attacker stands on it, it gets back none. The computer sends its strongest unit in reach to take a place, and a worn-down unit makes way there for a much stronger one that can take over the same turn (`changePlaces` in `src/engine/ai.ts`).
- **Return fire takes nerve:** a unit always fires back at the first enemy that attacks it each turn. To fire back at another it makes a nerve check, with 2 less for each time after the first that it has fired back already: Nerve 6 fires back 6 times in 10 at the second attacker, 4 at the third, 2 at the fourth (`replyNerve` in `src/engine/morale.ts`). If it fails it is marked with a crossed-out circle until the turn ends, and attacks on it cost nothing. So it matters who goes first, and a unit alone is in trouble. Troops in a fort, earthworks or a sunken road count 3 more, and ships have a Nerve for firing back only (7 for gunboats, 8 for ironclads). The units of **Thomas**, **Chamberlain** and **Cleburne** count 2 more while the general is on the field: they **stand firm**, and a white shield marks them (`firm` in `src/engine/bonus.ts`). Guns and sharpshooters firing from where the target can't answer use nothing up. The forecast of an attack says how many times in 10 the target fires back. A replay from before this goes by the rule as it was: once a turn, and ships, troops behind works and units that stand firm every time (`oldReply`).
- **Dismounted cavalry:** all cavalry can **Dismount** after moving, and **Mount up** again later. Either one uses the unit's action for the turn. On foot it can take objectives like infantry. It becomes a kind that fights on foot (`afoot` in each war's `units.ts`), remembers what it rode (`rode` on the unit), and is drawn as that kind. In the Civil War it moves 4 tiles then, does less damage than infantry, since one man in four holds the horses, and has a horseshoe beside it. Chariots, elephants and heroes stay as they are. In every war the side panel says whether a unit is mounted or on foot. Union and Confederate units, and the computer, do it alike: the computer dismounts at an objective that no infantry is near enough to take, and mounts up when there is nothing left to do there.
- **Morale** and **Facing** are under How it plays, and in [RULES.md](RULES.md#morale).
- **Eval bar:** a thin bar down the map's left edge shows who is winning and by how much, like a chess engine's evaluation bar. Each side's color fills it from one end, your own side's from the bottom. The leading side's chance of winning shows beside its end, and hovering over the bar names the side. To work that out the game plays the battle on from where it stands, up to 32 times, behind the scenes, so the bar settles a few seconds after a move. It takes both sides to play as the computer does. **Eval bar**, under Show on the map on the Orders page, turns it off and on, in the arena too. While a giant crab is up it gives way to a much larger one across the top of the screen: the giant enemy crab, in old shell with barnacles and seaweed, against everyone else, both armies together (see Get crabby).
- **Green, regular and veteran units:** every unit has a quality for its kind, from −3 to +3, and most have 0. Each step is worth 1 Nerve. A veteran also hits 5% harder, fires back 10% harder from +2 and takes 5% less damage at +3, and rallies sooner; a green unit hits 5% less hard and rallies later. Its counter has a green chevron with a − or a gold one with a +, always pointing up, and the side panel the same with the number. The battle's file says who is what (`quality` on the scenario, by the unit's id, by what history says of the unit and never to balance a battle), or `knownBrigades.ts` for those who are the same in every battle, or `raw` for a whole army. The commander counts a unit by its kind and its quality together (`worthOf`). The code is in `src/engine/veterans.ts`, the sign in `src/ui/qualitySign.ts`.
- **Veteran brigades**, in campaigns: a brigade that fights in more than one battle gets better by one step each time it comes through a battle after taking 20 health off the enemy, by three at most and never above +3. A brigade that is destroyed loses what it earned. Brigades are known by name without their commander, so "Iron Brigade (Meredith)" and "Iron Brigade (Gibbon)" are the same one; numbered ones like "2nd Brigade" don't count. The Campaign screen says who got better in the last battle, who was lost, and which veterans fight in the next. The code is in `src/engine/veterans.ts` and `src/campaign.ts`.

To add a rule, give it an id, a name and a description in `ADVANCED_RULES` in
`src/engine/rules.ts`, then check `hasRule(state, id)` where it changes the game. It appears
in the list by itself, under Testing if it is in `LOOSE_RULES`.

The rules can tip a battle one way or the other. The armies start with the same strength whichever are on. A replay in historical mode goes without Zones of control, and every unit fires back at every attacker, so that every unit gets where it really went. The code of the rules is in `src/engine/rules.ts` (`enemyZone` and `flankFactor`).

The eval bar plays the battle on: a worker (`src/engine/lookaheadWorker.ts`) has the computer finish the battle from where it stands, with other dice, up to 32 times or for 7 seconds, and the share a side wins is its chance (`src/engine/lookahead.ts`, `src/ui/outlook.ts`). `npx tsx scripts/lookahead.ts` measures it on computer-vs-computer battles: at one early, one middle and one late moment of 120 of them it pointed to the winner 88% of the time (80% early, 87% in the middle, 98% late), where the board's score alone managed 57%.

Point at the bar, or tap it, and it says why it stands where it does: how the battles played on ended, what is left of each army and when it breaks, objectives under pressure, who is on the way, and who wins when time runs out (`src/engine/why.ts`).

The board's score, in `src/engine/eval.ts`, is what the bar shows until the first of those are played, or where there can be no worker. It weighs the strength on each side, an army close to its breaking point, enemies outnumbering the defenders of an objective, how much of the day is gone for whoever wins at nightfall, and progress toward a battle's special goal. `npx tsx scripts/evalfit.ts` plays computer-vs-computer battles, fits the weights to who went on to win, and prints how often the bar pointed the right way: about 60% early in a battle and over 70% in its last quarter. `npm run sim -- 1 -v` prints the bar after every turn.

## Historical mode

Turn on **Historical mode** under **Options**, **Historical**, then start any battle. Clicking one of
your units draws a gold line to where it really went next, with a short note on what
it was doing. You're free to ignore it. A battle with no such record shows no lines or notes (a `history` in its scenario is the record). In every battle the computer's units also keep to the orders that the battle gives them; with the mode off, a commander's strategy ([STRATEGIES.md](STRATEGIES.md)) may call them away. Each turn stands for a clock time. The notes follow the clock, not how your own battle is going.

Positions are approximate, because the map and turns are simplified. Some units are
thinly covered by the sources used, so their routes are partly guesswork and the note
says so. Bull Run relies mainly on the National Park Service's Manassas pages and
booklet, and Shiloh on James Epperson's
[Shiloh chronology](https://www.jfepperson.org/shiloh.htm) and Wikipedia. Later battles
rely mainly on Wikipedia. The data is in the `...History.ts` files in `uncivil/src/scenario`.

With **Watch the computer play**, both armies follow their real movements instead of
making their own plans. Before a unit moves, a note says what it was doing. Notes
always move on by themselves, at the **Dialog speed** set under **Options**, **Dialog**; click or
press **Space** to skip one. Who wins each exchange of fire is still up to the game.

## Army styles

In the options, **Army style** chooses how the units look. Its window shows every kind of unit of both sides in the style
chosen, and it can be changed in the middle of a battle too:

- **Big heads** (default): one large cartoon soldier, rider or gunner for each unit. They move while they wait for orders.
- **Original:** the figures the game began with, each unit in a pose of its own.
- Ten more sets, which (Un)Civilization doesn't offer for now (it has only **Big heads** and **NATO counters**), but the Civil War built alone does: **Realistic**, **Comic book**, **High contrast**, **Board game**, **Handheld**, **Storybook**, **Newspaper**, **Skeletons**, **Cats** and **Crabs**. Within a set everything is drawn to one scale, and both armies have the same figures in their own uniforms. Seven of the sets, Big heads among them, move while they wait for orders, and stand still once they have acted; **Units that move** turns that off.
- **NATO counters:** classic wargame counters with NATO-style branch symbols (infantry ✕, cavalry slash, artillery dot), blue for the Union and red for the Confederates.

## Terrain styles

Under it, **Terrain style** chooses how the ground looks. Its window shows a small map with a little of everything. The rules and the maps stay the same in every style, and dry ground, snow and night are drawn in all of them.

- **Realistic** (default): muted colors and dusty roads.
- **Original:** the ground the game began with.
- To go with a set of units: **Cartoon** for the Big heads, **Comic book**, **Board game**, **Handheld**, **Storybook**, **Newspaper**, and **Haunted** for the Skeletons, **Living room** for the Cats and **Sea floor** for the Crabs.
- For any of them: **Calm** (pale, so that the units stand out), **Staff map**, **Bricks** and **Candy land**.

The styles are listed in `src/ui/terrainStyles.ts` and cut by `uncivil/art/pixellab/build_terrain_styles.py`; `src/ui/mapart.ts` draws the map. Each is loaded when it is first chosen.

## Telling the sides apart

You never need to tell colors apart to know whose unit is whose, in any style:

| | Union | Confederate |
| --- | --- | --- |
| Badge on flagpoles and the campaign map | Square | Round |
| Figures | Face west | Face east |
| Objective flag | Plain | Swallow-tailed |
| Color | Blue | Red |

**Visual cue on unit**, in the options under **Colors and UI**, also puts a letter on every unit, flagpole and badge. It is off by default.

Enemy ranges are striped as well as red, and attack targets have a thick box with a pale ground. The tiles you can move to are plain blue.

The art is PixelLab's, in `uncivil/src/assets/units/`. `uncivil/src/ui/unitPictures.ts` lists it, `src/ui/figures.ts` puts it on the map, and `makeUnitCounter` in `src/ui/draw.ts` adds the tags, flags and marks, which a battle draws above all the figures (`liftMarks`). The sets are listed in `uncivil/src/ui/armySets.ts` and cut by `uncivil/art/pixellab/build_sets.py`; each is loaded when it is first chosen. If the art fails to load, units are drawn in code.

## Options

The **Options** button is on the main menu, and top right in battle. **Dialog**, **Historical** and
**Colors and UI** each open a submenu beside it (on a phone, the options are on pages instead).

At the top are separate
volume sliders for music, sounds and speech. Speech covers both mumbling and spoken dialog.
Music starts at 50%, sounds and speech at 100%, the loudest. The **Music** and **Sounds** tick boxes beside them mute: **Sounds**
covers effects and speech.

The game remembers your options. Each profile has its own; volumes, **Sounds** and **Music** on or off, the dialog voice, the
phone layout, colors, keys and **Unlock all campaigns** are the same for everybody in that browser.
Only what a player has changed is kept (`reloadOptions` in `src/ui/settings.ts`), so a new default reaches those who never
touched the option. **Balance test** is not remembered.

**Name the squares**, under **Colors and UI**, is on by default: faint letters along the foot of the map and numbers up its left side, as on a chess board (`src/ui/squares.ts`), and the name of the square that is pointed at, such as C10, at the head of what the side panel says about it.

**Show chain of command arrows**, under **Colors and UI**, is off by default. On, a click on a unit marks its commanders on the map with stars, and draws the lines between them.

Point at the portrait of a commander in the side panel, and the unit that he is with flashes on the map, if he is on the field (`standsWith` in `src/war/command.ts`).

**Always show action alert**, under **Colors and UI**, puts a gold ! on each of your units that can still act, all through your turn. It is off by default: then they get it only once you press End turn while some can still act, and keep it until the turn ends.

**Time format**, under **Colors and UI**, shows times of day as **24H** (17:30, the default) or **12H** (5:30 PM), everywhere but in what people say in words. The battles are written with AM and PM, and `inTime` in `src/ui/settings.ts` turns them into what the player chose.

**Turn banner duration**, under Computer turns (on a phone, on the Dialog page), is a slider for how long the banner that opens each turn stays up: 2 to 7 seconds, and **Click** at the far end, which waits for a click or the space bar. A click or the space bar sends it away at once whatever is chosen. **Unit text duration**, below it (on a phone, on the Colors page), is how long the words and damage numbers over units stay up, such as "Charge!" and "Driven back!": 1 to 5 seconds, 2 at first, whatever the speed of the turn (`src/ui/unitText.ts`). **Computer turns** sets how fast the computer's units move and fight: **Normal**, **Fast** (three times as fast) or **Instant**
(at once, without a sound: the battle log tells what they did). Dialog, crabs and the end of a battle keep their own
speed, and the tutorial and replays are not changed.

A battle that the computer plays against itself has **Pause** where End Turn is, and Space does the same. It stops after the move that is
being made, and Play goes on.

While the computer moves, in your own battle, a watched one or a replay, click a unit of either side, or a crab, to read about it. It stays
in the side panel, with a glowing box that goes along with it on the map, until you click another, an empty tile or the right button.

**Screen shake** (on by default) lets cannon fire, explosions and giant crabs shake the screen.

**Difficulty** sets how hard the computer plays: **Easy** (default while the game is still being balanced), **Normal** or **Hard**. On Normal and
Hard its units also attack together, and it thinks of what you could do next (`src/engine/targets.ts`). On Hard its units hit 3% harder. That sounds small, but it adds up over a battle: a side played as well as the
computer plays wins about 30% of the time against it. On Easy the computer's units hit 5% softer and
yours hit it 2% harder, and that same side wins about 80% of the time. It only matters in a battle against the computer, not with two players or when you
watch. The code is in `src/engine/difficulty.ts`. [LEVELS.md](LEVELS.md) lists what each level changes, and how to balance them.

**Auto dialog** (off by default) moves dialog along by itself. A bar under the dialog
box fills up, then the next line appears. **Dialog speed** sets how long each line
stays up, from 3 to 7 seconds. With spoken dialog, a longer line stays until the voice
has finished. You can still click or press **Space** to skip ahead,
and the timer waits while the options are open.

**Dialog style** is **Typewriter** (the default), which shows speech one letter at a time, or **Instant**, which shows each
line at once. With Typewriter, a click or Space shows the whole line, and the next one moves on.

**Skip dialog** (off by default) leaves out the conversations between commanders. You
still get your orders before a battle, turn banners, the battle log, and the victory or
defeat screen. The tutorial and the notes in historical mode are not skipped.

**Skip historical notes** (off by default) does the same for the explanations in
historical mode. Clicking a unit still draws the gold line to where it really went, and
a watched battle still follows the real movements, just without stopping to explain them.

**End battle**, last in the Options window during a battle, gives the battle up after asking once more, and goes
back to where it was chosen: the campaign or the battle list. It counts for nothing. (**Main menu**, at the top, leaves it waiting instead, or starts it over.)

**Balance test** (off, at the bottom of the **Advanced rules** list) is for
checking how even a battle is. Battles run with no briefings, dialog, music or screen shake. The
computer's turns go as fast as they can, without sounds, and a human player's turns go
at the usual speed. When a battle ends it starts again at once, without the newspaper or
medals. A count of the results shows at the top left: point at it to see how the battles
ended, and click it to start the count again. Each battle, play mode, computer
difficulty and set of rules keeps its own count. Campaigns and the tutorial are not
affected, and the switch lasts until the page is closed.

**Get crabby** (a button at the bottom of the Options window, under **Crabs**) is just for fun. Press it in a
battle and the ground rumbles, the Options window closes, and a giant enemy crab bursts out at a random
spot, covering 4x4 tiles. It cuts off whatever is being said, and on the computer's turn it comes up
between its moves.
It has 1,000 health, is hostile to everyone, and 8-bit boss music plays until it is dead. Each time the
two sides have both moved, it scuttles up to 3 tiles toward the nearest unit, makes a threat, and
pinches up to two units beside it for 32 to 49% each. Whatever strikes it from next door gets pinched
back. Every 1 to 3 moves it also smashes the ground, hurting every unit within a tile of it. Every 3 to
5 it fires a missile from its mouth up to 20 tiles, blasting the most crowded 3x3 patch for 100, which no
cover softens. Every 2 to 4 it breathes fire out of its front: a 60-degree cone 4 tiles deep. The fire
does 8 to everyone it catches at once and sets them alight, and anyone who walks into it catches fire too.
After that the flames, and everyone on fire, burn for 8 each time another unit moves or acts, 3 times.
Water doesn't burn, and the computer's units keep out of the flames. Every move or two its eyes fire
lasers, raking a straight line up to 5 tiles long for 80 to every unit on it. Click a crab to keep its
details in the side panel: its regiment, commander and corps (all made up), its health, its attacks
and how soon each is ready. Once Get crabby has been pressed, the crab joins the Others on the People screen until the game is closed or reloaded. While it lives, the armies cannot fire on each other and must fight it. Objectives cannot be
taken, nobody can win, and the turn limit waits: every turn the crab lives is added to it. When it
dies, the battle carries on where it stopped, and its losses don't count toward breaking either army.
Press the button again for another crab, up to three at once; when one dies, you can call another. The
crabs are one faction, never fight each other, and each speaks for itself when it rises, moves, dies
or wins. Their commanders have a word or two to say about the crabs, but only while there are crabs; any
other dialog a crab cuts off or holds back is told once the last crab is dead. The war waits until the
last of them is dead. It works in
the tutorial too, where the lesson waits until the crab is dead. A battle a crab came up in doesn't
count at all: a win earns no medal or campaign credit, and a defeat costs nothing, since a campaign goes
on as if the battle had not been fought. If the crab wipes out the army you lead (both armies, when you
are only watching), the crab wins, even if reinforcements are still on the way. The Camp Courier
prints an extra edition about it, with a crab headline at the expense of the beaten generals, and a
second page on what really happened, where the battle's generals swear in earnest that there was a
giant crab and the paper treats them like men who claim to have been carried off by lights in the sky. The crab's picture there is
Ernst Haeckel's, from 1904 (see `uncivil/src/assets/papers/CREDITS.md`).
**Despawn crab**, under it while there is a crab, sends one crab back into the ground each time it is pressed, the newest
first, or calls off one still on its way. A crab on the field goes on
the crabs' own turn, at the end of the side's turn, burrowing slowly instead of acting. A commander remarks on each
one that leaves, and when the last goes, a general on each side has a word about going back to war. While any crab is up, a general who speaks has a flapping chin, cut out of the portrait (`src/ui/chins.ts` says whose, and where). While any crab is up, the eval
bar shows, even if its rule is off: the crabs, in orange from the top, against everyone else, both armies
together, from the foot. Hovering over it gives the chances ("Everyone else 55% to win"). It weighs the
crabs' strength, counted double, against both armies' (`crabShare` in `src/ui/crabBar.ts`).
**Each era brings a crab of its own:** its pictures, name and every word it says or that is said of it are in `CRABS` in `ui/crab.ts` of the war's tree (`src/ui/crabFacts.ts` says what one is made of, and `crabOf` in `src/ui/crab.ts` picks it), and its boss music in `audio/crabTune.ts`. What it does is the engine's. Rome's is a Giant Enemy Crab Senator, in a toga, who speaks bad Latin. Alexander's is a Giant Bronze Enemy Crab, which walks in jerks, creaks, rings when it is hit or its claws snap, and tolls like a great bell when it rises, smashes the ground or falls (`CRAB_METAL`).

The crab is too rude to be skipped: its lines, and the commanders' remarks about it, play even with
Skip dialog on, and then the commanders often complain about its manners.
Pressed on the title screen, the crab rises in front of the picture, or as often on top of the buttons (it is not small, it is just far away), to its boss music and growls a
warning. Leave the main menu alone for two and a half minutes and it climbs up by itself and walks back and forth along the top of the buttons to Beautiful Dreamer, with a flicker of lightning now and then, until you touch something and it is gone with a zap and a scuttle (`src/ui/crabDream.ts`). From then on, until the game is closed or reloaded, the main menu has a **Get Crabby** button of its own. About one crab in twenty
(`BALLAD_ODDS` in `src/ui/crab.ts`), there or in a battle, recites the Ballad of the Crab instead, after a false start, one box at a time, gurgling every syllable of it. Balance tests never get one.

## Keys and controllers

The keys named here are the standard ones. **Controls** in the Options window has them all, two for each action if you like, and a way back to the standard ones. A key that is given to a second action in the same place is taken from the first, and the window says so. The instructions in the game name the keys you chose. (`src/ui/controls.ts`; the list of actions is in `src/ui/actions.ts`.)

**Every order has a key of its own** (`src/ui/actions.ts`, under Orders in that window): 1 or W for Wait, 2 or G for Guard, 3 or A for Attack, 4 or C for Capture, 5 or F for Face, then the arrow keys for the way to face. The other orders have one each, and the menu of orders shows the key on every button. With a unit selected and no menu open, the key gives the order where the unit stands; a key for an order the unit cannot be given there does nothing.

A **controller** plays the whole game (`src/ui/gamepad.ts`). The left stick moves a pointer, the D-pad moves it a tile at a time on the map and from button to button elsewhere, and the right stick scrolls. On an Xbox controller **A** clicks, **B** goes back, **Y** ends the turn, **X** undoes, **View** does it again, **LB** and **RB** go through your units, and **Menu** goes on; all of these can be changed in the same window. While you use a controller, the instructions name its buttons, by their PlayStation names on one of those. The browser only notices a controller once you press a button on it.

## Dialog voices

Choose how characters talk with **Dialog voices** in the Options window, or press **V** during a battle:

- **Mumbling** (default): a short burst of made-up language, synthesized live. Each character has their own pitch, size, speed and gravel.
- **Speech:** the browser's text-to-speech reads the real line. The voices depend on the player's browser and device. If there are none, characters mumble instead, as they do for a line that the browser took but never began to read, or was done with too soon to have read. Such a voice is not used again, and Apple's voices that sing and ring never are.
  An iPhone or iPad speaks only after a tap has started speech once, so the first taps do that. It also mutes speech, and only speech, while its ringer is off: the options say so there when Speech is chosen.
- **Off:** nobody is heard. The lines are still shown.

Where the browser has no English voice, as in many Linux browsers, there is no Speech to choose, and those who chose it hear mumbling. It appears if the browser's voices load later, and a saved choice of speech comes back with them.

The **Sounds** button turns the voices off too, with every other sound. A video has its own setting for the voices. The code is in `src/audio/sfx.ts` (`talk`) and `src/audio/speech.ts`.

## Who is speaking

While a commander talks, a gold outline slowly glows around their unit on the map. Division
commanders light up every unit they lead. Army commanders and staff officers have
no unit of their own, so nothing glows for them. Set this with `units` in a
scenario's `characters` list.

## Portraits

Nearly everyone has a pixel-art portrait made with PixelLab: thirty sheets of commanders in the Civil War alone, plus
sheets of politicians, ordinary people and some made-up officers,
in `uncivil/src/assets/portraits/` (the prompts are in `uncivil/art/pixellab`). `SHEETS` in `uncivil/src/ui/portraitSheets.ts`
says who is on each. Anyone without one gets a cartoon portrait drawn in code, loosely based on
how the real person looked in the 1860s: to style a new character, add their id to `LOOKS` (hair,
beard, mustache, hat and so on). Characters without either get a plain default.
The People screen shows everyone, and puts a **Drawn** tag on portraits that are still to be generated. The page of a commander the computer has traits for shows them, each from 1 to 5, with a tooltip (`src/ui/traitList.ts`): they are the numbers it plays him by ([TRAITS.md](TRAITS.md)). The narrator is a
newspaper.

## Publishing

The site has the last release at its top and `main` at `/next/` ([Branches and releases](#branches-and-releases)). A pull
request is tested (`.github/workflows/checks.yml`). Once it is merged, `.github/workflows/deploy.yml` puts it at `/next/`, and the main
address changes only with a release. Neither runs any tests. Nothing is published when only notes (`.md`, but for the rules and the list of
changes) or `uncivil/art/` or `docs/` changed. The build
writes its commit into
`version.json`: a game that finds a newer one there when it starts reloads itself, and one left open offers
**Get the new version** on the main menu (`src/ui/update.ts`). The page is then asked for with the version after a `?`, because
the site's servers hand out their copy of the plain address for ten minutes after a new one is out. The build also lists its files
in `files.json`. A service worker (`public/sw.js`, with `src/ui/offline.ts`) keeps them for playing without a network, but always asks
the network for the page first, so an installed game updates in the same way. The dev server doesn't use it; `npm run build` and
`npm run preview` do. One-time setup in the GitHub repo:
**Settings > Pages > Source: GitHub Actions**, and **Settings > Environments > github-pages > Deployment branches: `main`**.
The game is then at
`https://<your-user>.github.io/<repo-name>/`.

### Branches and releases

- **Upstream first.** Every change goes into `main`. From there it is carried back, if it is needed, to `v1.x` or to an older branch of a release. A change is made on a release's branch alone only as an exception, where `main` has no use for it (the code it mends is gone there, say), and the pull request says that it is one: anything else made there would be lost in the next version.
- **`main`** is the next version (its number is in `package.json`). Each time a pull request is merged, the site is published again with `main` in the folder `/next/`, for trying out. No tests run then: the pull request has passed them. The released game beside it does not change. `/next/` keeps its saves, options and offline files apart from the released game's (`src/store.ts`, `ROOM`), and asks search engines to leave it alone. It is all eras in one game (`game/`). Nothing is published at `/macedon/` any more, where Rather Ancient was.
- **The released game**, at the top of the site, is the GitHub release marked **Latest**. It is built once, when it is released, and what was built is attached to it (`site.tar.gz`).
- **Nothing is pushed to `main` or `v1.x` directly.** A change reaches either by a pull request against it, which is tested like any other: a branch on a fork, the tests green, the history in one line. GitHub refuses a push to either.
- **A release:**
  1. A pull request against `main` that raises the version in `package.json` to that of the release (2.0.0), with its part of `CHANGES.md`.
  2. When it is thought ready: **Actions > Deploy > Run workflow**, the branch `main`, with **release** ticked. No tests run. The game is built, the release `v2.0.0` is made with the game attached and the parts of `CHANGES.md` since the last release as its notes (`scripts/release-notes.ts`), and the site is published with it.
  3. A release made on GitHub's own page has no game attached, and changes nothing on the site.
- **A fix for the released game** is made on `main` first. If it cannot wait for the next release, it is picked (`git cherry-pick`) onto a branch for that line (`v2.x`, cut from the tag), with the next number (2.0.1) in `package.json` and its line in `CHANGES.md`, and released from there: **Deploy**, Run workflow, with that branch chosen. `main` gets the same line in `CHANGES.md`, under the same number.
- **To go back to an older release**, mark that one **Latest** on GitHub (its page, **Edit**), and run **Deploy** on `main` by hand (Actions, Run workflow), without ticking **release**.
- **`v1.x`** is the branch of 1.0.8 and older. It is kept, but it may no longer publish the site: 2.0.0 took its place.
- **The nightly tests** run on `main` only.

## Found by search engines

The game is drawn on a canvas, which a search engine cannot read. So the site also has plain pages, and the build writes them
(`scripts/site.ts`, the last step of `npm run build`), all from the game's own data. [SEO.md](SEO.md) has the rules they follow and why, what to do when the game changes, and what was decided against. The pages:

- **A link that opens the game on a battle:** `/?battle=gettysburg` (the name in the address of the battle's page, or the battle's id) goes past the main menu to Select battle with that battle open (`src/battleLink.ts`, followed by the title screen). The address then loses the question mark and what follows, so loading the page again opens the menu. A battle that is put away opens the menu too. Every battle's page sends its reader to the game this way.
- **A link to the arena as somebody set it up:** `/?arena=` and the setup, in base64 (`src/arenaLink.ts`). **Copy link** on the Arena tab copies it. The address is plain again once the arena is open. On a phone it opens the menu.
- **Links into the game's other screens:** `/?show=` with `people`, `units`, `places`, `strategies`, `music`, `sounds`, `armies`, `news` or `campaigns`, and after it, where wanted, `&era=` (`crusades`, or `all`), `&side=` (a tab of People or Unit types, by its name there: `ayyubid`) and `&open=` (one person, kind of unit, place, tune, strategy, formation or campaign, by name or id). `/?show=units&side=ayyubid` and `/?show=people&open=saladin` find the era themselves. Whoever comes in by any of these links is asked who is playing only when they go to the main menu or start a battle. While one of these screens is open the browser's address is its link, so sharing it is copying the address; it is plain again when the player leaves (`src/screenLink.ts`). What an address asks for and the game does not have is left out.
- **One page for each battle that can be played for now**, at `/battles/<name>/`: what it is, the commanders with their portraits, each side's orders and how it wins, every unit with its leader and the commander it is under, the places on its map, and what really happened, with the period picture from the game's newspaper and the map as the game draws it. `/battles/` lists them by campaign. A battle that is put away has no page, and gets one by itself when its campaign is offered again (`uncivil/src/scenario/openPlans.ts`).
- **The game's own page** (`index.html`) says what it is in its title, its description and in schema.org data: a `VideoGame` that is also a `WebApplication`, free, with no rating (nobody has rated it, and a made-up one breaks the rules of search engines). The text under the game is for readers and search engines alike; the build puts the list of battles, a picture and the version into it, at the marks `<!-- site:… -->`. Its words give no number of battles, so that they stay true.
- **The commanders**, at `/commanders/`, with a page for each side of each war (`/commanders/union/`, `/commanders/macedon/`): everyone real who leads or speaks in a battle on offer, with the portrait from the game, the years they lived, the quote and story of the People screen, and their part in each battle with the units they lead. The portraits are cut out of the game's sheets at every build (`scripts/png.ts`, `portraitOf` in `uncivil/src/ui/portraitSheets.ts`), so none is kept twice. Each battle's page links to its commanders there.
- **The places**, at `/places/`: every place that the maps of those battles name, with its picture from the Places screen. What happened at a place is on the page of its battle, under Places on the map, and the list links there.
- **The music**, at `/music/`: every tune the game plays on instruments, with who plays it and a player of the browser's own. A battle that opens with a tune of its own has it on its page too. The recordings are in `site/music/` of the war's tree, made by `npx tsx --tsconfig tsconfig.game.json scripts/site-music.ts`, which records the tunes that are new or have changed.
- **The units**, at `/units/`: each kind of unit that fights in a battle on offer, with its picture for both sides (cut from the set that the game shows unless another is chosen), the description and tips of the Unit types screen, and the battles it is in.
- **Changes**, at `/changes/`: [CHANGES.md](CHANGES.md) as a page, version by version, made at every build.
- **How to play**, at `/rules/`: the first steps in six lines, and then the rule book, made from [RULES.md](RULES.md) at every build (`scripts/markdown.ts` turns the notes into HTML). A rule changed there is changed on the page with the next push. The tables of single battles, and what is only for whoever changes the game, are left out.
- **Each era has its own part** of the pages: its battles, its two pages of commanders, and a heading of its own on the lists of battles, places, units and tunes. The addresses of the Civil War's pages are those they always had.
- **`sitemap.xml`** lists every page with the day it last changed, and `public/robots.txt` points to it. A search engine goes by those days only while they are true, so a page that did not change keeps its day: the build that is published reads `site-pages.json` from the site, which the build before it wrote there with a fingerprint and a day for each page, and gives today's date only to pages that differ (`datesOf` in `scripts/site.ts`). A build on a desk does not ask, and dates everything today. **`404.html`** is shown for an address that is not there, and is kept out of the index.
- **The maps on the pages** are screenshots, kept in `site/shots/` of the war's tree. `npx tsx --tsconfig tsconfig.game.json scripts/site-shots.ts` takes them again from the built game (all of them, or those named: `… site-shots.ts gettysburg`), in a browser that nobody sees. Take them again when a map or the battle screen has changed enough to matter, and for every battle that comes back: `tests/site.test.ts` asks for each.
- **Pictures are named for what they show**, because a search engine reads the name too: `gettysburg-map.jpg`, `robert-e-lee.png`, `union-infantry.png`, `little-round-top.png`.
- Every page has a title, a description and an address of its own, one main heading, pictures with words for those who cannot see them, and says where it is in the site. `tests/site.test.ts` checks all of that, and that no link leads nowhere.

## How to play

- Click one of your units to see where it can move (blue). Click a blue tile to move, then choose **Attack**, **Capture**, **Wait**, **Guard** or **Cancel** (a unit that captures goes on by itself at the end of each turn, until the place is taken or you give it another order. **Guard** keeps the unit there turn after turn, with a G on the map, and at the end of each turn it attacks an enemy in range, the one it hurts most; it is not counted among the units still to act until you give it another order. Engineers have **Lay bridge**, **Burn bridge** and **Dig in** too, then a brown box to click for where). While these are up, the enemies in range stay marked: click one to take aim at it. Hover over the (i) beside a button to see what it does.
- A gold **star** at a unit's head means that the objective is about it: it has to get away, or to be kept safe. Point at a line of the objective in the side panel to make its units, or the way out, glow on the map. The flag beside a place shows who holds it now, and the last line counts the turns: to **hold out** if you win when they are over, or the **time to win** if you don't.
- Each objective has a box around it in the color of the side that holds it, blue or red, and a **flagpole** beside it with that side's flag and a badge on top: square for Union, round for Confederate, with a star, or with the side's letter if you turn the letters on. The flag slides down as the place is taken, and back up if it is saved; when it falls, the new owner's flag goes up.
- A gold **!** stands on the upper left corner of each of your units that still waits for orders, and those that have acted turn gray until the turn is over. Pointing at any unit boxes it in yellow.
- **Several units at once:** drag a box over them with the mouse, or hold **Shift** and click them one by one. They get one menu of orders: **Attack** and **Ranged attack** (then click the enemy that all of them should attack, or **Any enemy** for each to choose its own), **Move**, **March** and **Attack move** (then click where they should go: blue boxes show each one's place, beside each other as they are now; after a Move they stay where they got to this turn, and do not go on by themselves), **Capture**, **Wait**, **Guard**, **Face**, and work a unit does where it stands, such as digging in or dismounting. A unit that cannot carry out the order ignores it, keeps its action, and stays chosen for another. The **(i)** beside an order says how many can do it now. Units that have acted are left out. **Undo** takes the whole order back. On a map brought closer with the wheel, where a drag moves it, hold Shift to draw the box. It needs a mouse: on a phone or tablet a drag moves the map (`src/engine/group.ts`).
- **Marching orders:** with a unit selected, point at a tile beyond its blue range. White boxes show how far it gets this turn, and dotted boxes show the rest of the way, each day numbered with the turn it should arrive. Click the tile and choose **March**: the unit goes as far as it can now, then marches on by itself each time you press End Turn, until it gets there. To choose the way yourself, click a place and then **Go via here**, as many times as you like, before clicking where the march ends; Esc takes back the last place. Infantry sent to an objective, or by way of one, stops to capture it and then marches on. Marching units don't hold up End Turn. Select one, or point at it, to see its route again: the routes of the others are not on the map; the side panel says how many turns it has left. Giving it any other order cancels the march. It takes no notice of enemies near its way. It halts, with a **Halt!** over it, if the way is blocked or the enemy holds the ground ahead, and is then yours to command again. **Attack move**, beside March, goes the same way, but the unit attacks or goes after any enemy within its longest range and 2 tiles more (`src/engine/attackMove.ts`).
- Click an enemy unit to see how far it can move (red), and what it could strike on its next turn (outlined, with a bar across each tile), over a wall too. It's a good way to see where you'll be exposed.
- **Right-click** or **Esc** goes back a step. **E** ends your turn. **Undo**, beside End Turn, or **U** takes back the last order you gave: the unit goes back to where it was, with everything that came of the order, and is selected again. Press it again for the order before that, and so on: an ended turn is taken back too, with all that the enemy did in it, back to the start of the battle or to where it was loaded. **Redo** or **,** goes forward again, until you give another order (`undos` and `redos` in `BattleScene.ts`). Neither asks first. The tutorial has neither, and a crab that died stays dead: you can't go back past that. The luck goes back with it, so the same attack made again ends the same way. On a phone both are at the bottom right. **Space** or a click advances dialog. With nothing being said, **Space** goes to the next unit that still waits for an order, and ends the turn when none does.
- **Tabs on the Orders and Battle summary boxes:** **Battle** has the orders or the summary, and **Units** both armies as a tree, the Union on the left and the Confederates on the right: every commander by rank, with face, stars and corps flag, over the units under him, with their health, quality, the turn they arrive, and anything special about them. In the summary each unit says how it came out of the battle: "40% left" of what it started with, "Eliminated", "Got away" or "Never arrived", and in a campaign whether it got better or lost what it had earned. After each name is about how many men it really had, "(approx 1,100 men)", or "(unknown)"; the summary scales that by what is left of it. The numbers are in `uncivil/src/scenario/menCounts.ts`, for the battles of the Potomac campaigns only, with a `~` on those that are rough. They change nothing in the rules.
- **Why a unit starts below full strength** is the first note on its card in the side panel and in the Units tab: "Starts at 60 health: only half a brigade". The reasons are in the battles' files (`under`), and for kinds that are always small in `uncivil/src/ui/unitNotes.ts` (`small`).
- **What a unit can do** is in a table in the side panel: its movement (a walking man), health (a cross), range (a crosshair), whether it can move and attack in one turn (a man at a bullseye; a green check mark or a red X), how green or veteran it is (a medal), its ammunition (a bullet, ∞ if it cannot run out) or medical supplies, and notes. Point at a heading to read what it means (`src/ui/unitTable.ts`).
- **Strike with a click:** with a unit chosen, the enemies it can reach have red corners. Point at one for the way there, the tile the unit would strike from (the best cover, then the greatest distance) and a card with the forecast; click it, and the unit goes there and takes aim, and a second click attacks (`src/engine/approach.ts`, `src/ui/strikeTip.ts`). The orders beside a unit after its move have pictures, and can be given with the number keys too.
- **Orders:** the letter with the red seal, beside the field glasses, or **I**, shows your orders for the battle again, and **Back to battle** returns to the map. A phone has the same button.
- **A unit's state is stamped on its card:** ROUTED, STUNNED, PINNED or NO AMMO, in red ink across the unit's picture in the side panel, the worst first.
- **What one unit can reach:** take out the telescope beside the field glasses, or press **Y**, and click a unit, yours or the enemy's: the ground it could strike on its next turn is red with a bar across each tile, also over a unit that stands in it. Ground in dark blue with a stripe is in its range, but cover is in the way, and a unit there is marked blocked. Pointing at a tile says which it is. The telescope or the field glasses, one at a time.
- **Why an enemy cannot be attacked:** with a unit chosen, an enemy that cover shields from it says **blocked**, and one that was routed in this turn says **got away** (only cavalry can attack it before the turn ends). A click on an enemy that is too far says how far the unit fires and how near it can get: "Out of reach: fires 7 tiles, 8 away at best".
- **What the enemy can reach:** the field glasses over End Turn, or **T**, show all the ground that the enemy's units could strike on their next turn, as they stand now: red with stripes, inside a red line. Pointing at a tile then says how many of them can. The red and the stripe go over a unit that stands there, so that it is plain which of yours can be struck. Ground that the enemy's guns have in range but cannot hit, because cover is in the way, is dark blue with its stripe the other way, and a unit of yours there is marked "blocked". A phone has the same button beside the arrows. End Turn has a gold frame once no unit is left to give orders to.
- **What the enemy's turn cost:** when your turn begins, a red tag over each unit that was hit says how much health it lost, and a cross and **Lost** mark where one was wiped out, until you send a unit somewhere (`src/engine/toll.ts`).
- **Find your units:** with nothing selected, the side panel lists them by kind, each kind behind its silhouette and the guns first, under a key to each side's corps. Point at a corps or a flag there to make all of its units glow, and click it to list them instead, for either side; a second click brings your own army back. While a corps is listed, each of its units on the map has the corps' flag in the upper right corner of its tile. On a phone or tablet the corps are buttons beside the objectives, after a tap on the words at the top. Point at one, or at the silhouette of a kind, to make it glow on the map. Click a unit to select it, or a silhouette to keep all of that kind in the army glowing until you click the map. Click a commander's portrait in the panel, or an underlined name, to open their page from the People screen over the battle. The **battle log** at the bottom opens upward to twenty lines while the mouse is on it, and scrolls back with its bar or the mouse wheel. A unit that has acted is faded and ticked off. The two arrows over End Turn, or the **left and right arrow keys** (**Tab** too), go through all your units one by one (`src/ui/roster.ts`). **Double-click** a unit, yours or the enemy's, to make all of that kind on its side glow. A phone has the arrows and the double tap, but not the list; its **Menu** has the battle log, on a page of its own.
- **The arrows go to units that wait for orders:** the left and right arrow keys, and the two arrows over End Turn, go back and forth through your units that can still be given an order this turn, in the order of the list (`nextInOrder` in `src/engine/rules.ts`). Units that have acted, and those on guard, on the march, at work on a line or taking an objective, are passed over. With nobody left the arrows are grayed out.
- **The next unit is selected for you:** when an order ends a unit's turn, the nearest of your units that still waits for an order is selected (`nextToOrder` in `src/engine/rules.ts`). Units on guard, on the march, at work on a line or taking an objective are passed over, and after the last one nothing is selected. **Go to the next unit**, in the options under **Colors and UI**, turns it off. It is on by default.
- **The mouse wheel** brings the map closer, up to twice its size, at the spot under the pointer (`src/ui/mapZoom.ts`). Drag the map to move it. **Whole map**, in its corner, or turning the wheel back, shows all of it again. The view follows the enemy's moves and your next unit, shows the whole map while someone talks, and is back where you left it when your turn begins. The panel and the boxes stay the same size.
- **The arrow on the edge of the side panel** (`>`) hides the panel, on a computer, and the map grows to fill the width: drag it to see what is over or under the screen then. `<` at the right edge brings the panel back. It also comes back by itself while the game asks something there and while someone talks, and the choice is remembered (`panelAway` in `src/scenes/BattleScene.ts`).
- **On a touch screen** a tap does what a click does, and also shows what pointing shows, until the next tap. Nothing happens until the finger lifts, so you can slide it over the map just to look. An attack takes two taps: the first shows the forecast, the second gives the order. **Back**, at the top, goes back a step. Lists and long texts scroll by sliding them, and two fingers zoom the campaign map; there, the first tap on a battle shows its name and the second chooses it. The instructions say *tap* instead of *click* (`src/ui/touch.ts`).
- **On a phone or tablet**, held sideways, the menus have wooden signs with pictures and large letters (`src/ui/phoneMenu.ts`), with the way back and the options in a bar on top, and battles have a layout of their own (`src/ui/phoneView.ts`). Both take the shape of the screen (`src/ui/screenSize.ts`), clear of a notch. The map fills the screen: one finger drags it and gives it a push, two zoom and move it. **Menu**, the turn and the objectives are in the bar on top; tap its words to see both armies' strength and the objectives in full. The buttons are at the bottom right, under the thumb: **End Turn**, the arrows to your next unit that can still act, with how many there are, and **Back** and **Undo** when there is something to take back. After a move the unit's orders stand there instead; hold one to read what it does. A tap that just misses a unit still counts. With a unit chosen, the enemies it can reach have red corners: tap one, and the unit goes to the best tile to strike it from and shows the forecast, and **Attack** or another tap on the enemy gives the order. The objectives stand under the turn at the top, each with the letter of the side that holds it. What you tap has a short card, in whichever corner it is least in the way; tap the card for the whole of it. Choosing a unit slides the map until all the tiles it can go to are in view and clear of the buttons. The map moves by itself so that a card never hides the unit with orders to get, its targets or what a lesson points at. It follows the enemy's moves, whose speed can be changed while they last, and comes back to where you were. **Phone layout** in the options, shown on touch screens, turns it on or off.
- If you end your turn while units can still move, attack or capture, the game highlights them and asks first. Press **E** again to end the turn anyway.

- **Click a unit** to see its corps and division in the side panel, with a small picture of what kind of unit it is. With **Show chain of command arrows** on, stars on the map mark its commanders: one for a brigade, two for a division, three for a corps and four for an army. Gold lines run up the chain of command, and white ones lead to the other division commanders of the corps. Generals are shown with one of their own units, which is a guess. One who has no unit on the field is marked at the edge of the map behind the army, with an arrow pointing off it and a broken line.
- **During dialog**, the speaker's units are outlined in gold and the listener's in white. Commanders with no units on the map get a small portrait with an arrow toward where they are, at the edge if they are beyond it. Places they mention glow in orange.
- **Point at an objective** in the side panel to make it glow on the map.
- **The last three turns say who wins when they run out:** the banner of each turn names the objective, its capture points and what to do about it ("Last turn: keep Turkey Hill (40/200) and you win"), and a battle won on time ends by naming the objective that was kept (`lastTurns` in `src/engine/why.ts`).
- **Arrows at the map's edge** show where reinforcements are due within five turns. The number is the turns left, and the shape and color show the side (square for Union, round for Confederate). Gold means next turn. Point at an arrow to see ghosts of the units that are coming, on the tiles where they are due. Click it to keep them there, then click a ghost to examine it like any other unit.

- **The Camp Courier** comes in after each battle, spinning, off the press, out of the dark or through an iris, to report how yours ended. If the real battle went the other way, or you destroyed a whole army, a second edition tells what really happened. Both link to the battle's Wikipedia page. The reports are in `uncivil/src/scenario/papers.ts`, and the wartime pictures are listed with their sources in `uncivil/src/assets/papers/CREDITS.md`.

### Rules in brief

- **Health** runs from 1 to 100. Damage depends on unit type, the attacker's health, and the defender's terrain (★ stars). Weakened units hit softer: attack power goes down in steps of 20% (`powerOf` in `src/engine/hits.ts`). Cover does not depend on health.
- **Return fire is simultaneous.** Defenders fire back with their health *before* the hit, so frontal attacks are costly.
- **Line of fire:** from 2 or more tiles away, a unit can't fire through woods, hills, farmhouses or villages. It can fire from them, and at a unit in them. Fort walls (earthworks, trenches and breastworks on some maps) stop rifles, but guns fire over them. Mortars fire over everything.
- **Counterattack:** when a side takes the objective it needs, the other side has its next turn to win it back, by standing on it with a unit that can fight when that turn ends. If it can't, the battle is over. A scenario can also ask a side to hold all of its objectives at once (`needsAll`).
- **Facing:** every unit that fights on land has a front, shown by a small arrow in the upper right corner of its tile that points that way (`src/engine/facing.ts`). It turns to face the first enemy beside it that attacks it in a turn, before the attack is worked out, and not again that turn. Fire from 2 or more tiles away turns nobody, and a pinned or stunned unit does not turn (`meetAttack`, `faced` on the unit): its side and rear are open only to those who attack after the first. An enemy beside it at its side does 15% more damage, and one behind it 30% more, and neither is fired back at; cavalry on horseback does twice as much more, 30% and 60% (`CAVALRY_ANGLE`); both take from its Nerve when it makes a nerve check, and so does fire from behind it at a distance. On its own side's turn a unit turns toward whom it attacks, the way the player says with **Face** in the menu of orders, or by itself toward the nearest enemy within 3 tiles when it has done what it was told. A unit on guard turns each time its side ends the turn. Troops in a fort, earthworks or a sunken road have no side or rear. Like Morale it is a fixed rule (`FIXED_RULES`), and a replay keeps the way each unit was told to face. All of it is in [RULES.md](RULES.md#facing).
- **Morale:** every unit that fights on land has a Nerve, from 1 to 9: how many times in 10 it holds when it is hit hard (`nerve` in `UNIT_STATS`: 6 for most, 7 for guns; and more or less for a veteran or a green unit). A unit that loses 20% or more of its health to one attack makes a nerve check after it has fired back, with whatever counts for or against it added, each point a tenth. There are no dice in the game, and nothing the player reads speaks of any. If it fails, fire from a distance pins it, so that it cannot move on its next turn; an enemy beside it drives it back a tile; and with 3 health or less it is routed: it runs, does nothing else until no enemy is within 3 tiles (2 for a veteran, 4 for a green unit), and any attack destroys it, though in the turn it was routed only cavalry can attack it (`fled` on the unit, `gotAway` in `src/engine/morale.ts`). Troops in a fort, earthworks or a sunken road never test, and nor do ships. The unit's card has Nerve as it stands now in a column of its own, with what counts for and against it in the notes, and the forecast of an attack says how likely the target is to fail. It is a fixed rule with no switch (`FIXED_RULES`): only the tutorial, historical mode, and replays and saved battles from before it go without. Rifle pits and walls (a farmhouse or village tile) count 1 more Nerve; a unit driven back passes through a friend to the free tile behind him; and when a unit is driven off an objective its side has to keep, nobody can capture it before the turn ends (`driven` on the objective), which the game announces by name. A commander adds 1 to 3 to the Nerve of the units they lead while on the field (`leadOf` in `src/engine/bonus.ts`; a battle can set its own number on a character with `nerve`), shown on the card as "6 (+3)", and the log says when one leaves the field (`leadNews`). Wagons, ambulances and the Signal Corps have a Nerve of 5, except where a battle's goal is to protect them or get them away. All of it is in [RULES.md](RULES.md#morale).
- **Stunning:** a hit by artillery, horse artillery or mortars, and in Rather Ancient by siege engines and siege ships (the trait `stuns`), that takes 20% or more of the health a unit has left can stun it, and it then can't fire back for the rest of the turn. The chance is the share that the hit took, and the attack forecast shows it. A stunned unit has three small stars over its head.
- **Fire:** a hit by the same guns has a 35% chance to set a farmhouse, a village or spiked logs on fire under the unit it hits, and the attack forecast says so. Ships have a 10% chance, muskets 5%, and cavalry on horseback 3% (`FIRE_CHANCE` in `src/engine/wildfire.ts`). Woods burn only at Shiloh, Chancellorsville and the Wilderness, where they were dry and really did (`dryWoods` in the scenario). A fire lasts 3 rounds, and each round it has a 25% chance to spread to each tile next to it that can burn, or 40% where the woods are dry; those are drawn brown, on dry grass, and the side panel calls them dry. Nothing catches fire in rain or snowfall, and rain has a 50% chance each round to put a fire out. In historical mode only what really burned does, by `fires` in the battle's history, and it hurts and stops nobody. Nobody can go in, a unit that ends its turn there loses 1 health, and then the cover is gone for good. Objectives never burn. The rules are in `src/engine/wildfire.ts`. On a burning tile with a unit, a wide fire also burns in front of the figure, behind its letter and its health (`FLAME_IN_FRONT` in `src/ui/flames.ts`).
- **Night:** 31 battles have turns that were fought after dark (`nights` in the scenario, by the clock of the real battle and the sunset of that day). The map darkens, the side panel says Night, and fire from more than one tile away does 40% less damage, as in the battles that begin before dawn (`dark`). The orders say which turns they are.
- **Time of day:** the top left corner of the battle screen has a half-round dial, and beside it the time and the date in words ("Around 13:45 in the afternoon - January 12th 1865"), by the clock of the real battle. The battle's name is on a plate in the middle, and the weather right of it. On the dial the hand goes from six in the morning over noon to six in the evening, and round again by night, and the sun or the moon is at its place in the sky. The moon is as it really was that night at that place, full, half or a crescent, and is not shown before it rose or after it set (`src/engine/moon.ts`). Point at it for the time and the part of the day in words (`src/engine/clock.ts`, `src/ui/timeDial.ts`). For turns that the real battle did not have, it is estimated.
- **Camps:** tents stand where the armies were camped, on eight maps so far (`tents` in `uncivil/src/scenario/scenery.ts`). They are only to look at.
- **Weather:** it can change every round (`src/engine/weather.ts`): clear, cloudy, fog, rain, thunderstorm, torrential rain or snowfall. How likely each is comes from the climate of the nearest of 20 cities in that month (`uncivil/src/scenario/climate.ts`: days of rain and snow, sunshine and temperatures, 1991 to 2020) and from the hour, and each kind only turns into those that make sense, so a sunny July morning in Atlanta never ends in snow. The share of a wet day that it rains, and the chances of thunder and fog, are estimates. Rain takes 20% off fire from beyond the next tile, torrential rain 40%, and neither spoils a bayonet; and in torrential rain fields cost 1 more to cross and everybody shoots 1 tile less far; [RULES.md](RULES.md) has it all. Historical mode has the real weather by turn (`uncivil/src/scenario/realWeather.ts`), where `guess` marks what nobody is sure of. The tile beside the sun dial (`src/ui/weatherTile.ts`) shows the weather, the temperature and a vane that points to where the wind comes from; point at it for the effects. Wind and temperature change nothing in the battle. A battle's description says what to expect (`src/war/conditions.ts`).
- **Artillery** fires at range 2–3 (2–4 from a hill or fort), can't move and fire in the same turn, takes return fire only from what reaches as far (muskets reach 2 tiles), and is helpless if enemy infantry or cavalry reach it.
- **Cavalry** is fast and deadly against guns, but weak against infantry in cover. From 2 tiles away or more it charges, for 25% more damage in the open.
- **Everybody who fights on foot** can **capture** objectives: infantry, whoever shoots or throws on foot, and dismounted cavalry. Each turn on the tile removes its health from the place's capture points: 200, or 300 for four places that take longer to secure (`whole` on an objective: Manassas Junction, Marye's Heights, Tiberias and the Gate in the Plain at Alesia). If it leaves, the count doesn't start again: the enemy has to win the points back (see **Contested ground** under Rules without a switch). An objective can also be a unit (`unit` on an objective: Darius at Issus and Gaugamela, Porus at the Hydaspes): it moves with him, and its points are his health (`followUnits` in `src/engine/rules.ts`). It has muskets for an enemy 2 tiles away and the bayonet for one beside it, which does more.
- Infantry that hasn't moved, with no enemy next to it, can **Dig rifle pits** where it stands instead: 1 star of cover more on that tile for the rest of the battle, up to 3, for whoever stands there.
- **Engineers** fight poorly, but if they haven't moved they can do a turn's work instead: **Lay bridge** over a creek or deep water beside them (wide water takes one tile at a time, two turns for each after the first), **Burn bridge** beside them if no one is on it, or **Dig in**, making earthworks (3 stars) in fields, woods or across a road, where they stand or next door. **Spiked Logs** puts sharpened stakes on a field or road tile beside them: men on foot push through slowly and are hit 20% harder there, and horses, guns and wagons can't cross. **Clear logs** takes them away again. To build a whole line over several turns, or a whole bridge, choose **Dig in**, **Spiked Logs** or **Lay bridge** and drag over the map or the water: each place shows the turn it should be done on, and the side panel says when the line will be. Dragging back shortens it. They begin at once, or next turn if they have moved, and go on by themselves each time you press End Turn, moving along as they need to. Any other order ends it. They stop, with a **Halt!**, if an enemy is next to them, or rather than move on with one within 3 tiles (`src/engine/line.ts`). The computer's engineers clear logs that are in the way of an attack, and set them before a line that is to hold, once it is dug in. The map is redrawn with the change, and a saved battle keeps it. The 50th New York Engineers are at Fredericksburg, and the 1st Confederate Engineers come up on turn 3 at Cold Harbor to close the gap in Lee's line. At the Crater, the 48th Pennsylvania has a fourth job: **Fire mine**. The Units screen has a page on every kind of unit.
- **Mortars** throw heavy shells high over whatever is in the way: they reach 3 to 5 tiles, high ground gives them no advantage, and 2 stars of the target's cover don't count. They move only 2 tiles, can't move and fire in the same turn, and can't defend themselves up close. They fight at Fort Sumter.
- **Signal corps** can't fight. On a hill or fort they watch 4 tiles around, and their side's guns hit anything there 15% harder. The computer posts them on the free height that overlooks the most enemies its guns can reach. Capt. James Hall's station comes to Little Round Top with the July 2 arrivals at Gettysburg, and Lee's signal officers stand on Lee's Hill at Fredericksburg.
- **Ambulances** can't fight. They can move and then **Tend wounded**: a unit beside them that hasn't attacked this turn gets back up to 20 health, never more than it started the battle with, and rests until the next turn. Each has supplies to give back 15% of the health its army has brought to the field so far, so they grow as reinforcements arrive, and is lost if an attack brings it down. The computer sends them to whoever needs it most and keeps them behind the line, with units of its own in front. Jonathan Letterman's ambulance corps goes into its first battle at Antietam, and both armies have them at Fredericksburg, Chancellorsville, Gettysburg, Chickamauga and the Wilderness.
- **Ironclads and gunboats** keep to deep water. Both move and fire at 1–3 tiles. Ironclads are slow and shrug off rifle fire; wooden gunboats are faster and far easier to hurt. Guns on land are their real danger. Foote's ironclads stand off the Cumberland at Fort Donelson, beaten back by the water batteries the day before (the river is now drawn as deep water), and the timberclads Tyler and Lexington come up the Tennessee at Shiloh at 4 PM on the first day.
- Engineers, signal corps, ambulances and boats don't count toward an army's strength.
- **Rout:** a side whose strength falls below its rout line (black mark on the strength bars) flees and loses. The side that wins when time runs out cannot break while every objective it has to keep is at 200/200: its mark is then open in the middle, and the panel names the objectives. Nor can a side whose unit has begun to take the last objective it needs and would be done within 2 turns. Nor can a side that is getting away, once enough of its units are off the map or in the zone with a dashed edge around the way out. Pointing at a side's bar (on a phone, tapping it under Objectives) says where that line is, and about how much more health, or how many average units, it can lose before then.

## Victory conditions

By campaign, in the order in which the battles are fought.

### Army of the Potomac I

#### Fort Sumter

A gentle first battle. It can only be led as the Union, against the computer (`onlySide` in the scenario). The computer can still play both sides.

- **Union** wins by holding out through turn 10, when Fox's boats can land after dark, or by breaking the batteries (below 30%).
- **Confederates** win by setting 5 of the fort's 6 barracks tiles on fire, or by breaking the garrison (below 35%).
- Fort Moultrie fires hot shot. The longer the bombardment lasts the more easily the barracks catch, and if three or more are still burning when the Union turn ends, the next building catches fire. Infantry and engineers beside a fire can **Put out fire**. Rain falls on turn 5.
- The fort has powder for 24 shots. When it is gone the guns are silent.
- USS Pawnee and Harriet Lane arrive on turn 5. In the real battle they stayed outside the bar; here they may come in.
- Nobody was killed in the real bombardment, so the health lost here counts guns out of action and tired crews, and the report lists no dead.
- The rules for fire and powder are in `src/engine/blaze.ts`.

#### First Bull Run

- **Union** wins by capturing Henry House Hill or Manassas Junction, or by breaking the Confederate army (below 20%).
- **Confederates** win by holding both objectives through turn 14, or by breaking the Union army (below 20%).
- Confederate reinforcements arrive on turns 2, 6 and 7; one Union brigade arrives on turn 4, and the Marine Battalion on turn 8.
- Tyler's engineers wait at the Stone Bridge, and can lay a bridge anywhere else on Bull Run. Alexander's Signal Corps unit helps the Confederate guns, and both armies have ambulances.

#### Seven Pines

- **Confederates** win by capturing and holding both the crossroads at Seven Pines and Fair Oaks Station, or by breaking the Union army (below 20%). The Union army cannot break while both places are at 200/200.
- **Union** wins by still holding either of them after turn 13, or by breaking the Confederate army (below 20%).
- Until 0.24.9 the goal was Savage's Station, 13 tiles behind the Union front and about three miles past anything the real attack reached. With the computer on both sides one Confederate brigade ran there alone in every game and was driven off, the Union army could not break, and the Confederates won 1 game in 24. Now they win 9 of 24, 8 of them by breaking the Union army on the last turn, and no game ends before turn 12. The station is still on the map, with its trains.
- Turns 1 to 8 are May 31, and 9 to 13 June 1. Both armies arrive in pieces: Kearny on turn 2, Whiting on turn 4, Sumner over the Grapevine Bridge from turn 5, and Huger on turn 7.
- Each army has 17 brigades of infantry here: every brigade that was on the field. Three of the Confederates' came in with 0.24.8: Texas Brigade (Hood) with Whiting on turn 4, and Pryor's Brigade and Colston's Brigade with Wilcox's on turn 7. Before that it was 14 to 17, and with the computer on both sides the Confederate army broke in 4 games of 12. After it, it broke in none.
- A Union working party can go on digging at Seven Pines. Both armies have ambulances, the Confederates' from the Richmond Ambulance Committee.

#### Gaines's Mill

- **Confederates** win by capturing Turkey Hill. The Union army cannot break here, whatever it loses (since 0.24.14): the Fifth Corps was driven off the hill at sunset and crossed the river in order, so the hill decides the day. Before, it broke below 20%, usually on turns 12 to 14 with the hill still its own.
- **Union** wins by holding Turkey Hill through turn 14, by capturing Gaines's Mill, or by breaking the Confederate army (below 20%).
- Measured on 0.24.14 over 30 games: a player who plays as well as the computer does on Normal, against the computer on Easy, wins 14 as the Union and 27 as the Confederates, and every game is decided on turns 11 to 14. With the computer on both sides the Union wins 5.
- Reinforcements arrive for the Union on turns 5 and 12, and for the Confederates on turns 5 and 8. The Confederate army cannot be broken before then.
- On turns 10 to 12 Hood's and Law's brigades charge with the bayonet (`charges` in the scenario): 1 tile farther, 25% more damage to the next tile, and no return fire from there.
- Union engineers wait by the bridge, who can dig on Turkey Hill. Each side has a battery of horse artillery, Tidball's and Pelham's, and ambulances.

#### Malvern Hill

- **Union** wins by holding the crest (column 12, row 9, where the Quaker Road crosses it) at the end of turn 12, if nobody holds it then, or by breaking the Confederate army (below 20%).
- **Confederates** win by holding the crest at the end of turn 12, or by breaking the Union army (below 20%).
- The gunboats on the James fire over the hill (`blindFire`), up to 7 tiles. Beyond their usual 3 they do a quarter less damage, and don't fire back.
- A Signal Corps unit on the hill helps the Union guns and the gunboats. Both armies have ambulances.

#### Second Bull Run

- **Union** wins by capturing the Deep Cut, by breaking the Confederate army (below 20%), or by still holding Henry Hill with an unbroken army when turn 15 is over: the army then gets away over the Stone Bridge, as the real one did (since 0.24.15).
- **Confederates** win by capturing Henry Hill, or by breaking the Union army (below 20%). Holding the Deep Cut to the end is no longer enough. The Union army can break here although it wins on time and holds Henry Hill at 200/200 (`breaksAnyway` in the scenario): it attacks for two days, far from that hill.
- Before 0.24.15 the Confederates won when time ran out. Neither objective was touched in any measured game, and a player who played as well as the computer does on Normal, against the computer on Easy, won 0 games in 12 as the Union. Measured after, 30 games each: 27 as the Union, 23 as the Confederates, 19 for the Union with the computer on both sides, every game decided on turns 14 and 15.
- Union reinforcements arrive on turns 4, 5, 8 and 9, Confederate reinforcements on turns 5, 6 and 8. Neither army can be broken before its last men are up.
- On turns 11 and 12 the four brigades of Jackson's own division, at the Deep Cut, are out of cartridges and throw rocks, at half strength (`rocks` in the scenario). That is the Union's best chance there, until Longstreet attacks.
- Berdan's Sharpshooters arrive with Porter on turn 8. The Confederates have a Signal Corps unit on Stony Ridge.
- Both armies have ambulances.

#### Chantilly

- **Union** wins by holding the Ox Road (column 15, row 11) at the end of turn 11, if nobody holds it then, or by breaking the Confederate army (below 20%).
- **Confederates** win by holding the Ox Road at the end of turn 11, or by breaking the Union army (below 20%).
- A thunderstorm breaks on turn 4 (`storm`): from then on, fire from more than one tile away, and all fire back at an attacker, does 40% less damage.
- Pelham's horse artillery comes with the Confederates on turn 3, and both armies have ambulances.
- A Union unit is a regiment here and a Confederate one a brigade, and about 6,000 Union soldiers fought 15,000 to 20,000 Confederates. Since 0.24.7 each of the 13 Union regiments starts at 7/10, and its card says why. Before, at 10/10, the Union had the more health on every turn and the computer never won as the Confederates. At 3 or 4 in 10, a regiment's true size, the Union is broken by turn 6: the game's Jackson attacks with everything, where the real one held his ground in the storm.

### Army of the Tennessee I

#### Fort Henry

- **Union** wins by destroying Fort Henry's Guns (Taylor), or by breaking the garrison (below 20%).
- **Confederates** win by getting 6 units off the east edge, by holding the fort through turn 12, or by breaking the Union force (below 20%, after turn 3).
- The two roads east each cross flood water at a ford. McClernand's infantry arrives on turns 2 and 3, and can cut them off.
- Taylor's guns take 70% less damage behind thick earth walls.
- Between two computer players it is a close race: nearly every game is decided on turn 8.
- In the real battle the garrison got away and the fort still fell. Here whichever happens first decides it.
- Grant's engineers, under James B. McPherson, can bridge the flood water that the two roads cross.

#### Fort Donelson

- **Confederates** win by capturing the Forge Road, or by breaking the Union army (below 20%).
- **Union** wins by capturing Fort Donelson, by holding the Forge Road through turn 14, or by breaking the Confederate army (below 20%).
- A Union brigade arrives on turn 9. The Union army cannot be broken before then.
- Birge's Western Sharpshooters are with C. F. Smith on the Union left. Confederate engineers can go on digging around the fort.

#### Island No. 10

- **Union** wins by capturing Tiptonville. The garrison has nowhere to run, and does not break.
- **Confederates** win by holding Tiptonville through turn 20, or by breaking the Union army (below 20%) once all of it is across.
- Pope's army is on the wrong side of the river (`ferry`): it lands in three waves, one, two and three turns after a Union boat reaches Watson's Landing, below the island. The gunboats have to run past the batteries first.
- It is dark through turn 5 (`dark`): until then, fire from more than one tile away does 40% less damage.
- The engineers who cut the canal for the transports land with the second wave, and can bridge the flooded ground.

#### Shiloh

- **Confederates** win by capturing Pittsburg Landing, or by breaking the Union army (below 20%).
- **Union** wins by holding the landing through turn 14, or by breaking the Confederate army (below 20%).
- Confederate reinforcements arrive on turns 2 and 3; one Union brigade arrives on turn 10 and six more on turn 11.
- Birge's sharpshooters are in the Union camps. The Confederates have an ambulance from the start, the Union one on turn 10, with Nelson.

#### Plum Point Bend

- **Union** wins if the Cincinnati is still afloat after 10 turns, or by breaking the River Defense Fleet (below 20%).
- **Confederates** win by sinking the Cincinnati, or by breaking the Union flotilla (below 20%, from turn 5 on).

#### Memphis

- **Union** wins by breaking the River Defense Fleet (below 20%) before turn 12 is over.
- **Confederates** win by keeping it together through turn 12, or by breaking the Union squadron (below 20%).
- A battle of ships. The rams (`rams` in the scenario) do double damage when they attack a ship right beside them. Ellet's rams have no guns (`unarmed`), so that is all they can do. Every boat has armor that takes off 45%.
- Two more Union rams arrive on turn 6. In the real battle they misunderstood their orders and never came.

### Army of the Potomac II

#### Antietam

- **Union** wins by capturing Sharpsburg, or by breaking the Confederate army (below 20%).
- **Confederates** win by holding Sharpsburg through turn 16, or by breaking the Union army (below 20%).
- The Confederate brigades are small, as they were after the march into Maryland: they start at 8.5 of 10, the four smallest at 6.5 (since 0.24.17; a Confederate brigade here averaged about 800 men, a Union one about 1,500). With all of them at 10 the armies were the same size on the map, and a player who played as well as the computer does on Normal, against the computer on Easy, won 0 games in 12 as the Union. Measured after, 30 games each: 27 as the Union, 27 as the Confederates, 15 for the Union with the computer on both sides, every game decided on turns 12 to 16.
- Union reinforcements arrive on turns 2, 3, 5 and 8; Confederate on turns 4, 6 and 10.
- The Cornfield is standing corn, 2 stars of cover on each of its six tiles until somebody is hit there, and none after that.
- The Union has a Signal Corps unit on Elk Ridge, the U.S. Engineer Battalion by the Middle Bridge, who can lay another bridge over the creek, and the 2nd U.S. Sharpshooters at the Cornfield.

#### Fredericksburg

- **Union** wins by capturing Marye's Heights or Prospect Hill, or by breaking the Confederate army (below 20%).
- **Confederates** win by holding both through turn 18, or by breaking the Union army (below 20%).
- It opens on December 11: two crews of Union engineers build bridges to the town (the dashed squares) while Mississippi riflemen shoot at them from the houses. The computer's riflemen leave on turn 4.
- Franklin's wing crosses south of the town on turn 4, and more Union men come up on turns 9 and 11. The Union army cannot be broken before turn 11.
- The computer's Union goes at the brigades that stand on Marye's Heights and Prospect Hill before anyone beside them (`assault` in the scenario).

#### Chancellorsville

- **Confederates** win by capturing Chancellorsville, or by breaking the Union army (below 20%), which can break while it still holds Chancellorsville at 200/200 (`breaksAnyway`).
- **Union** wins by holding Chancellorsville through turn 17, or by breaking the Confederate army (below 20%).
- Jackson's corps arrives in the west on turns 5, 6 and 7. More Confederates come on turns 9 and 10. No more Union men come: General Reynolds's First Corps, which General Hooker never used, is north of the map.
- Most of the Confederate army is in that march. If the Union destroys every Confederate unit on the map before it arrives, the battle goes on.
- Both armies start in rifle pits east and south of Chancellorsville (`pits` in the scenario).
- Four brigades of Howard's Eleventh Corps, nearest to where Jackson comes in, are not ready for him: they take no orders before turn 6, and cannot fire back when they are attacked on turns 5 and 6 (`unready` in the scenario).
- Warren's engineers can dig a new line behind the crossroads, and Martin's horse artillery is with the cavalry at Hazel Grove.

#### Brandy Station

- A cavalry battle: Pleasonton's Union cavalry corps, with two brigades of infantry, against Stuart's cavalry.
- **Union** wins by holding Fleetwood Hill at nightfall after turn 14.
- **Confederates** win by holding the hill at nightfall.
- Neither side can break, whatever it loses: both cavalries fought until dark, and only the hill decides.
- Gregg's wing arrives at Kelly's Ford on turn 6 and Duffié's division on turn 7; Munford's brigade comes for the Confederates on turn 5. Gregg really reached Brandy Station about 11 o'clock, after a roundabout march: the map's road is short, so his wing comes on late enough to be at Fleetwood Hill at that hour.
- Stuart's brigades were nearly twice the size of Pleasonton's: six of the seven Union cavalry brigades start at 8/10, and their cards say why. Two detachments that were sent to Fleetwood Hill apart from their brigades are units of their own: the 12th Virginia with White's Battalion, and Cobb's Legion with the 1st South Carolina.
- The Confederate computer holds the line by St. James Church until turn 5, then goes back to Fleetwood Hill, as Stuart's men did. The Union computer keeps Buford's wing by Beverly's Ford until Gregg is up on turn 6, then goes for the hill.
- Stuart's Signal Corps unit is on Fleetwood Hill, and helps his guns as long as it stands.
- Both sides have ambulances.

#### Gettysburg

- **Confederates** win by capturing Cemetery Hill, or by breaking the Union army (below 20%).
- **Union** wins by holding Cemetery Hill through turn 17, or by breaking the Confederate army (below 20%).
- Union reinforcements arrive on turns 2, 3 and 7; Confederate on turns 2, 3, 4, 7 and 11. The Union army cannot be broken before turn 7.
- The Union has 24 units of infantry here, of its 51 brigades, and the Confederates 25, of their 37. Four of the Union's came in with 0.24.6, on turn 7: 1st Brigade (Cross), 3rd Brigade (de Trobriand) and 2nd Brigade (Sweitzer), who fought in the Wheatfield, and 1st Brigade (Candy) on Culp's Hill. Before that the Union had 20 to the Confederates' 25, and with the computer on both sides it won 1 game in 12. With eight more brigades instead of four the Confederates won none in 12, so it is four.
- General Sickles moves his corps forward without orders, whoever leads the Union (`errand` in the scenario): 1st Brigade (Graham), 1st Brigade (Carr) and 2nd Brigade (Ward) come on at turn 7, take no other orders on turns 7 and 8, and each time the Union turn ends they march by themselves to the Peach Orchard, the road north of it and Devil's Den, where the History of the battle has them. One that has arrived is free again. Both briefings say so beforehand. Not in historical mode, and not in a replay from before 0.24.2.
- Vincent's brigade, with the 20th Maine, charges with the bayonet on turns 9 and 10. On turns 12 and 13 the Confederate cannon reach 1 tile farther and stun whoever they hit (`cannonade` in the scenario), and Pickett's three brigades charge on turns 13 and 14.

#### Williamsport

- **Confederates** win by getting 4 of the 12 units with a star over the flooded Potomac before turn 15 is over. The Union army cannot be broken here. The units without a star are the rear guard: they may leave too, but do not count (`exit.units` in the scenario).
- **Union** wins by keeping them from it, by destroying 9 of the 12, or by breaking the Confederate army (below 20%).
- The only way over at first is a ferry (`raft` in the scenario). Engineers build a landing of two tiles out to it, a unit that ends its move there goes over, and the ferry is back three turns later. It leaves the engineers behind. A second crew can build a bridge of five tiles at Falling Waters, in nine turns. On turn 12 the river has fallen (`falls` turns water into a ford), and men can wade it at Williamsport.
- Six brigades of Union cavalry are there from the start, the corps arrive on turns 2 to 5, and some militia on turn 8. The computer's Confederates hold the ridge, and send two at a time to the ferry.

### Army of the Tennessee II

#### Iuka

- **Confederates** win by getting four of Price's six wagons off the map by the Fulton Road (the last column, rows 11 to 13), or by breaking the Union army (below 20%).
- **Union** wins by catching three wagons, by keeping them from getting away through turn 11, or by breaking the Confederate army (below 20%).
- The wagons leave Iuka on turns 5, 6 and 7. A scenario's `exit` can cover part of an edge (`rows`), and have a name (`by`).

#### Corinth

- **Confederates** win by capturing the railroad crossing in Corinth, or by breaking the Union army (below 20%).
- **Union** wins by holding Corinth through turn 14, or by breaking the Confederate army (below 20%).
- Two days: turns 1 to 7 and 8 to 14. The computer's Confederates stop for the night (`halt`), and Lovell's division starts late on the second day.
- Prime's working parties, who dug the batteries, are engineers: they can dig more in front of the town.

#### Champion Hill

- **Union** wins by capturing the road at Baker's Creek bridge, or by breaking the Confederate army (below 20%).
- **Confederates** win by holding the bridge through turn 15, or by breaking the Union army (below 20%).
- Union reinforcements arrive on turns 5 and 6. The Union army cannot be broken before then.
- Lockett's engineers, who rebuilt the bridge on the Raymond Road that week, hold the crossing in the south.

#### Vicksburg

- **Union** wins by capturing Vicksburg or the depot with infantry, or by breaking the garrison (below 20%).
- **Confederates** win by holding both for 13 turns, or by breaking the Union army (below 20%).
- Lockett's engineers can mend the Confederate line with new trenches.

#### Port Hudson

- **Union** wins by capturing Commissary Hill or Port Hudson, or by breaking the garrison (below 20%).
- **Confederates** win by holding both through turn 14, or by breaking the Union army (below 20%).
- The computer attacks in three pieces, as Banks's generals did: the north at once, the Native Guards from turn 4, the east from turn 7.
- Miles's three units have spare loaded rifles (`rifles`): they fire back at full strength, whatever the attack did to them.
- Logan's cavalry arrives behind the Union army on turn 8. The Union mortar schooners are moored, and hit only the land.
- The 1st Louisiana Engineers, Black soldiers who bridged the creek the night before, come with the Native Guards.

### Army of the Cumberland

#### Perryville

- **Confederates** win by capturing Dixville Crossroads, or by breaking the Union army (below 20%).
- **Union** wins by holding Dixville Crossroads through turn 14, by capturing Perryville, or by breaking the Confederate army (below 20%).
- Union reinforcements arrive on turns 8 and 10. The Union army cannot be broken before then.
- A Union Signal Corps unit stands on the hill from which signal officers watched McCook's fight, while General Buell heard nothing.

#### Stones River

- **Confederates** win by capturing the Nashville Pike, or by breaking the Union army (below 20%).
- **Union** wins by holding the Nashville Pike through turn 14, by capturing Murfreesboro, or by breaking the Confederate army (below 20%).
- A bridge party of the Pioneer Brigade stands at the ford, and both armies have ambulances.

#### Chickamauga

- **Confederates** win by capturing Snodgrass Hill, or by breaking the Union army (below 20%).
- **Union** wins by holding Snodgrass Hill through turn 17, or by breaking the Confederate army (below 20%).
- Union reinforcements arrive on turns 2 to 6, and Granger's two brigades on turn 11. Confederates arrive every turn from 2 to 9.
- The order that opened the line is carried out whoever leads the Union (`errand` in the scenario, `src/engine/errand.ts`): on turns 10 and 11 General Wood's two brigades, 3rd Brigade (Harker) and 1st Brigade (Buell), take no other orders, and each time the Union turn ends they march by themselves toward the Kelly field, as far as they can go. One that has arrived is free again, and both are from turn 12. Their way is drawn on the map and their cards say why. Not in historical mode, and a replay from before it goes without.

#### Chattanooga

- **Union** wins by holding both Bragg's headquarters and the Cravens house on Lookout Mountain at once (`needsAll`), or by breaking the Confederate army (below 20%).
- **Confederates** win by keeping or winning back either of them through turn 14, or by breaking the Union army (below 20%).
- Union reinforcements arrive on turns 2 to 8; Confederate on turns 2, 3, 6, 7 and 8.
- The Confederate Signal Corps unit is on Lookout Mountain, and Hooker brings engineers for the burned bridge over Chattanooga Creek.

#### Fort Sanders

- **Confederates** win by capturing Fort Sanders with infantry by the end of turn 11, or by breaking the garrison (below 20%).
- **Union** wins by holding it until then, or by breaking the Confederates (below 20%) after turn 5.
- Telegraph wire (`wire` terrain) and the frozen ditch (`ditch`) each take 2 moves to cross, and guns can't cross them. Anyone down in the ditch takes 30% more damage from anyone who isn't, and anyone caught in the wire 10% more. Fire from beyond the next tile does 40% less through turn 3.

### Sherman and Thomas

#### Resaca

- **Union** wins by capturing Corput's battery, which sticks out in front of the Confederate line, or by breaking the Confederate army (below 20%).
- **Confederates** win by capturing the end of the Union line, by the railroad, by holding the battery until night (the end of turn 12), or by breaking the Union army (below 20%).
- Stewart's four brigades leave the trenches on turns 5 and 6 when the computer plays them. Hovey's recruits come on turn 4, and two Confederate brigades on turn 5.
- The 58th Indiana, Sherman's bridge builders, and Presstman's Confederate engineers are there.

#### Kennesaw Mountain

- **Union** wins by capturing Pigeon Hill or Cheatham Hill with infantry, or by breaking the Confederate army (below 20%).
- **Confederates** win by holding both hills for 13 turns, or by breaking the Union army (below 20%) after turn 4.
- Two brigades of Stanley's division come up for the Union on turn 4, and two of Geary's on turn 5.
- A Confederate Signal Corps unit on the summit, and the 66th Illinois with their own Henry rifles as sharpshooters at the foot of it.

#### Atlanta

- **Confederates** win by capturing Bald Hill, or by breaking the Union army (below 20%).
- **Union** wins by holding Bald Hill through turn 16, or by breaking the Confederate army (below 20%).
- Confederate reinforcements arrive on turns 2, 3 and 4; one Union brigade arrives on turn 10. The Confederate army cannot be broken before turn 4.
- Reese's engineers work on Bald Hill.

#### Jonesborough

- **Union** wins by capturing the angle in Hardee's line, or by breaking the Confederate army (below 20%).
- **Confederates** win by holding it until dark, the end of turn 10, or by breaking the Union army (below 20%).
- The angle is the one place in the line where the men are not in trenches. Baird's other brigades arrive on turn 3 and Stanley's corps on turns 5 and 6, east of the railroad.

#### Franklin

- **Union** wins by holding the Carter House through turn 14, by capturing Winstead Hill, or by breaking the Confederate army (below 20%, after turn 8).
- **Confederates** win by capturing the Carter House, or by breaking the Union army (below 20%).
- Twining's engineers, who mended the bridges over the Harpeth that day, can dig or lay a bridge.

#### Nashville

- **Union** wins by capturing Shy's Hill within 14 turns, or by breaking the Confederate army (below 20%).
- **Confederates** win by holding Shy's Hill through turn 14, by capturing Fort Negley, or by breaking the Union army (below 20%).
- Foster's engineers are at the unfinished redoubts on Hood's left.

#### Bentonville

- Whoever holds the Morris farm at the end of turn 12 wins.
- Either side also wins by breaking the other army (below 20%).
- Union reinforcements arrive on turns 3, 5 and 7, and Confederate ones on turns 3 and 4.
- Hampton's horse artillery holds the gap in the Confederate line.

### Army of the Potomac III

#### The Wilderness

Nobody won the real battle, so here either side can win by taking a place.

- **Union** wins by capturing Lee's headquarters at the Tapp farm, by holding the Brock Road crossroads through turn 16, or by breaking the Confederate army (below 20%).
- **Confederates** win by capturing the crossroads, or by breaking the Union army (below 20%). The Union army can break although it holds the crossroads at 200/200.
- Union reinforcements arrive on turns 2, 4, 5, 6, 8, 9 and 11; Confederate on turns 2, 8 and 9. Neither army can be broken before the last of its men arrive.
- Two brigades of Burnside's corps come on turn 11: they were to attack at dawn on the second day (turn 8), and got lost in the woods until the afternoon.
- Longstreet's flank attack: on turns 11 and 12 the brigades of Mahone, Wofford and G. T. Anderson charge with the bayonet, 1 tile farther and without fire back from the tile they hit.
- Union engineers near the Brock Road, and sharpshooters on both sides.

#### Spotsylvania

- **Union** wins by capturing Spotsylvania Court House, or by breaking the Confederate army (below 20%).
- **Confederates** win by holding Spotsylvania Court House through turn 14, by capturing Piney Branch Church, or by breaking the Union army (below 20%, after turn 4).
- Bayonet charges: Upton's brigade on turns 5 and 6, Miles's and Brooke's on 7 and 8, and Gordon's Georgians and Virginians on 8 and 9. The Confederate guns in the Mule Shoe cannot fire on turns 5 to 7 (`hitched` in the scenario), because Lee sent them away for a night.
- Coehorn mortars come up with Hancock, and Confederate engineers can dig a second line behind the Mule Shoe.

#### Cold Harbor

- **Union** wins by capturing New Cold Harbor, or by breaking the Confederate army (below 20%).
- **Confederates** win by holding New Cold Harbor through turn 15, by capturing Old Cold Harbor, or by breaking the Union army (below 20%, after turn 6).
- From turn 6 on, infantry of both sides can dig earthworks where it stands (`allDig` in the scenario).
- Coehorn mortars come up with Hancock.

#### Petersburg

- **Union** wins by capturing the courthouse in Petersburg, or by breaking the Confederate army (below 20%, once all of it has come).
- **Confederates** win by holding the courthouse until midnight (the end of turn 12), or by breaking the Union army (below 20%).
- A ditch lies in front of the Dimmock Line, everywhere but at the two roads and the two railroads: infantry crosses it slowly and is hit 30% harder in it, and cavalry and guns cannot cross it.
- The Union guns come on turn 4 and two of Hancock's brigades on turn 7. Hoke's three brigades come on turns 6, 7 and 8, the first of them on a train that is seen from turn 4 on.
- Graham's battery is horse artillery, and both sides have ambulances.

#### The Crater

- **Union** wins by capturing Blandford Church on Cemetery Hill, or by breaking the Confederate army (below 20%).
- **Confederates** win by holding the church through turn 12, or by breaking the IX Corps (below 20%).
- The 48th Pennsylvania can fire the mine (`mine` in the scenario) from its mouth, once: 90% damage to whoever is on top of it, 25% to anyone beside it, and enemies within 3 tiles are stunned: they cannot fire back or do anything on their next turn. It turns three tiles of trench into a crater, which only men on foot can enter, at a cost of 3 moves. It has no cover, and units in it take 30% more damage from anyone outside it.
- Ferrero's two brigades of U.S. Colored Troops arrive on turn 3 and Turner's men on turn 5. Mahone's brigades come for the Confederates on turns 4, 5 and 7.
- Ledlie's two brigades go down into the crater whoever leads the Union (`errand` with `after: 'mine'` in the scenario): from the moment the mine goes off, Ledlie's 2nd Brigade (Marshall) and Ledlie's 1st Brigade (Bartlett) take no other orders on that turn and the next two, and each time the Union turn ends they march by themselves toward the crater. One that is down in it is free again. The briefing of either side says so beforehand. Not in historical mode, and not in a replay from before 0.24.1.
- Confederate Coehorn mortars stand behind the place where the mine goes off.
- The computer's Union goes at whoever stands on Blandford Church before anyone beside him (`assault` in the scenario).
- Both sides have ambulances.

#### Five Forks

- **Union** wins by capturing Five Forks, or by breaking the Confederate force (below 20%).
- **Confederates** win by holding Five Forks through turn 14, or by breaking the Union force (below 20%).
- The computer's Confederates come out against the Union cavalry on the first day, as General Pickett did on March 31: three brigades of infantry and three of cavalry go after it until turn 4, as far as Dinwiddie Court House if it falls back there, and then go back to Five Forks, where the infantry is in its breastworks again on turn 6 or 7. A player who leads the Confederates is told to do it, and is not bound.
- The computer's Fifth Corps forms up where it arrives until turn 9, as the real one did around Gravelly Run Church, and reaches the breastworks on turns 10 and 11. A player's corps goes when it is sent.
- Union reinforcements arrive on turns 2, 5, 6 and 7. The Confederates get none. The Union force cannot be broken before the last of them arrive.
- On turns 10 to 12 Pickett and Fitzhugh Lee are at the shad bake: every Confederate unit goes 1 tile less, and the two give no bonus (`leaderless` in the scenario).
- Both sides have ambulances.

#### Sailor's Creek

- **Union** wins by keeping seven Confederate units from leaving by the west edge of the map until the end of turn 12, or by breaking the Confederate force (below 20%).
- **Confederates** win by moving seven units off the west edge by then, or by breaking the Union force (below 20%).
- Union reinforcements arrive on turns 2, 3, 5 and 6, and Confederate ones on turns 2 to 4.

#### Appomattox Court House

- **Confederates** win by capturing the crossroads on the Lynchburg Road, by moving six units off the west edge by that road, or by breaking the Union army (below 20%). Their four cavalry brigades ride round the Union's flank and are away by turn 3, so it comes down to two more.
- **Union** wins by holding the crossroads until the end of turn 9, when the white flags come out, with fewer than six Confederate units away, or by breaking the Confederates (below 20%).
- Fog lies over the field until the end of turn 2. Union infantry and cavalry arrive on turns 3 to 6, and nobody comes for the Confederates.

### Shenandoah Valley

#### First Winchester

- **Union** wins by getting four of Banks's six wagons off the west edge by the Martinsburg Pike before the end of turn 10, or by breaking the Confederates (below 20%). The wagons come out of the depot on turns 4, 5 and 7.
- **Confederates** win by catching three of them, by keeping them there until then, or by breaking the Union army (below 20%).
- Fog lies over the field until the end of turn 3: fire from more than one tile away does 40% less damage. Abrams Creek can be crossed at its bridges and its shallow places.

#### New Market

- **Confederates** win by capturing Bushong's Hill with infantry by the end of turn 12, or by breaking the Union army (below 20%) after turn 9.
- **Union** wins by holding the hill until then, or by breaking the Confederates (below 20%).
- A cliff (`rock` terrain, `R` on a map) can be crossed by nobody and stood on by nobody. Those above it and below it can fire at each other. A mountain (`mountain`, `^`) stops both men and shots. Boulders (`boulders`, `D`) are for units on foot, are good cover, and stop a shot. A ravine (`ravine`, `v`) and a swamp (`swamp`, `S`) are for units on foot too, and stop no shot: a ravine takes 2 moves and is cover, a swamp takes 3 and is none. Horses, guns and wagons need a road or a ford across them.
- A city wall (`wall` terrain, `M` on a map; a battle's `walls` gives its strength) is stood on only by the kinds made for it, until a kind that `batters` has brought a tile of it down to a breach (`breach`, `b`). A unit that `carries` another kind is a ship with those troops aboard, and lands them (`src/engine/works.ts`). RULES.md, 7, has the rules, and Tyre and Syracuse of the second war are built on them. A kind that batters leaves the walls of its own side (`walls.side`) alone.
- Deep mud (`mud` terrain) takes foot soldiers 2 moves and horses and guns 3, and gives no cover. A storm from turn 5 on cuts fire from beyond the next tile, and fire back at an attacker, by 20%.
- A Union Signal Corps unit stands on Bushong's Hill.

#### Monocacy

- **Confederates** win by capturing the Washington road with infantry by the end of turn 12, or by breaking the Union army (below 20%).
- **Union** wins by holding the road until then, or by breaking the Confederates (below 20%).
- The Union has engineers beside the covered bridge, who can burn it. Then the ways over the river are the railroad bridge, the stone bridge and the ford.

#### Third Winchester

- **Union** wins by capturing the redoubt in front of Winchester, or by breaking the Confederate army (below 20%, once all of it has come).
- **Confederates** win by holding the redoubt until night (the end of turn 11), or by breaking the Union army (below 20%, once all of it has come).
- Crook's men come on turn 4, and four brigades of Union cavalry from the north on turn 6. Breckinridge's two brigades come on turn 4, and Payne's cavalry on turn 5.
- Horse artillery comes down the Martinsburg Pike with Merritt's cavalry.

#### Cedar Creek

- **Confederates** win by capturing Sheridan's line on the Valley Pike, or by breaking the Union army (below 20%).
- **Union** wins by holding Sheridan's line through turn 16, or by breaking the Confederate army (below 20%).
- Union reinforcements arrive with Sheridan on turn 8.
- Hotchkiss, whose map this attack is, has a signal party with Early.

### The Navy and the Coast

#### Hampton Roads

- **Union** wins by keeping the USS Minnesota afloat through turn 12, or by breaking the Confederate squadron (below 20%).
- **Confederates** win by destroying the Minnesota, or by breaking the Union squadron (below 20%).
- A battle of ships, so boats count toward strength. The Minnesota is aground, and the shallows take 20% off every hit on her; the Virginia's armor takes off 60% and the Monitor's 50%. The Cumberland and the Congress are at anchor and cannot move.
- Three Confederate gunboats come down the James on turn 3. The Monitor arrives on turn 6.

#### New Orleans

- **Union** wins by getting 7 of its 11 ships off the western edge, past Fort Jackson and Fort St. Philip, within 12 turns.
- **Confederates** win by stopping that.
- It is dark through turn 6 (`dark`): until then, fire from more than one tile away does half the damage.
- The current (`upstream`) costs a ship one move more for each step west.
- A chain of hulks (`chain` terrain, `c` on the map) crosses the river, with a gap two tiles wide. A gunboat can shove through it for 4 moves.
- Porter's mortar schooners (`mortars`) are moored. They reach 3 to 7 tiles, but hit only the land.

#### Galveston

- **Confederates** win by capturing Kuhn's Wharf, or by destroying the 42nd Massachusetts on it.
- **Union** wins by holding the wharf through turn 10, or by breaking the Confederate army (below 20%).
- Boats on both sides don't count toward an army's strength. The Westfield is aground and cannot move, and the only way onto the wharf is through the shallows where its planks were torn up.

#### Fort Wagner

- **Union** wins by capturing Battery Wagner with infantry by the end of turn 12. The garrison does not break.
- **Confederates** win by holding it until then, or by breaking the Union army (below 20%) after turn 4.
- It is dusk: fire from beyond the next tile does half the damage all battle. The 31st North Carolina stays in the bombproof until turn 5, so the sea bastion starts empty.
- Siege mortars and the 1st New York Engineers join the Union side.

#### Olustee

- **Union** wins by holding the old field (column 11, row 7) at the end of turn 11, or by breaking the Confederate army (below 20%).
- **Confederates** win by holding the field at the end of turn 11, if nobody holds it then, or by breaking the Union army (below 20%).
- Both sides have ambulances.

#### Mobile Bay

- **Union** wins by sinking or taking the ironclad CSS Tennessee.
- **Confederates** win by keeping her afloat through turn 12, or by breaking the Union force (below 20%).
- This is a battle of ships, so boats count toward an army's strength. The Tennessee's armor takes 55% off the damage of every hit.
- A Union ship that stops among the torpedoes has 1 chance in 5 of striking one, which costs it 80% of its health. The open channel runs right under Fort Morgan.

#### Second Fort Fisher

- **Union** wins by capturing the magazine in the middle of the fort by the end of turn 12, or by breaking the garrison (below 20%, once all of it has come).
- **Confederates** win by holding the magazine until ten at night (the end of turn 12), or by breaking the Union army (below 20%, once all of it has come).
- Bell's brigade comes on turn 3 and Abbott's on turn 6. A South Carolina regiment gets into the fort on turn 2. The ships' guns can reach most of the fort, but only infantry can capture it.
- Curtis's axmen are engineers, and sixty of his men with Spencers are sharpshooters.

### The Far West

#### Wilson's Creek

- **Union** wins by capturing Price's headquarters, by holding Bloody Hill through turn 14, or by breaking the Confederate army (below 20%).
- **Confederates** win by capturing Bloody Hill, or by breaking the Union army (below 20%).
- There are no reinforcements, but Pearce's Arkansas troops wait until turns 7 to 9.

#### Pea Ridge

- Either side wins by holding Elkhorn Tavern after turn 12 (standing on it, or having more health within 2 tiles of it), or by breaking the enemy (below 20%).
- Turns 1 to 7 are March 7, and 8 to 12 March 8. The rest of Price's and McCulloch's columns arrives on turns 2 and 3.
- The computer's Texan and Cherokee cavalry stands still on turns 5 to 8: its generals have been killed, and nobody has told it who is in command.

#### Glorieta Pass

- **Union** wins by burning four of the six Confederate wagon parks (`protect`), by holding Kozlowski's Ranch for 13 turns, or by breaking the Confederate army (below 20%).
- **Confederates** win by capturing Kozlowski's Ranch with infantry, or by breaking the Union army (below 20%) after turn 5.
- Chivington's column comes over the mesa above the wagons, in the southwest corner, on turn 5.

#### Prairie Grove

- **Union** wins by capturing the Borden house on the ridge, or by breaking the Confederate army (below 20%).
- **Confederates** win by capturing the ford in the east, by holding the Borden house until night (the end of turn 12), or by breaking the Union army (below 20%, once all of it has come).
- Blunt's division comes from the west: cavalry on turn 5, infantry on turn 6, and more guns on turn 7.
- Both sides have ambulances.

#### Westport

- **Union** wins by capturing the crossroads that Price's wagons are using, or by breaking the Confederate army (below 20%).
- **Confederates** win by capturing Westport, by holding the crossroads until the wagons are gone (the end of turn 11), or by breaking the Union army (below 20%, once all of it has come).
- Pleasonton's cavalry comes to Byram's Ford, in the east, on turns 2 and 4, and to the southern ford on turn 5. Blair's brigade comes to Westport on turn 3.

## Music

The menu tunes are played on sampled instruments: a wooden flute opens it over a guitar, a fiddle
takes it over with a cello underneath, and flute and fiddle finish it together. The game plays it
note by note (`src/audio/parlor.ts`) from single notes made with [ElevenLabs](https://elevenlabs.io)
(`src/assets/notes`).

The marches (`src/audio/fieldMusic.ts`) are played the same way. The drums give two bars, a fife
plays the tune over them, and a fiddle and a cello join in the second time round. If the notes can't
be loaded, a synthesized band plays instead. The chords are worked out from the melody
(`src/audio/arrange.ts`). Turn it on or off with the **Music** tick box in the Options window, or the **M** key. The setting is
remembered in your browser. Browsers only start audio after a click or key press.

The string band (`src/audio/stringBand.ts`) is a guitar, a banjo and a fiddle, which has the tune first; the second time the banjo picks it.

**Another war can bring a band of its own.** `src/audio/instruments.ts` of its tree lists its instruments (single notes, with the pitch that was measured in each, and how they are played) and which of the engine's it borrows, and `ownBand.ts` arranges the tunes whose `style` is `own`. Rather Ancient has a lyre, reed pipes, pan pipes, low horns and a frame drum, with the engine's wooden flute and bugle. The notes are made with `SETTING=macedon npx tsx scripts/make-sounds.ts --notes --make` from `macedon/art/notes.ts`; those that were made and not used are in `macedon/art/notes-unused`. A plucked note that pulses as it rings is rebuilt from its own overtones with `macedon/art/steady_note.py`. All of its battles share the same tunes. Japan's band (`sengoku/src/audio/ownBand.ts`) is that lyre as a koto, with the engine's flute as one of bamboo and the ancient drums: no chords, everybody on the one tune, each in their own way. A tune asks for it with a `band` that begins with `koto` (`game/src/audio/ownBand.ts`).

| Where | Tune | Notes |
| --- | --- | --- |
| Menus | The Minstrel Boy | Irish air, c. 1813; a favorite of the Irish Brigade |
| Menus | Lorena | Joseph Philbrick Webster, 1857; sung in both armies |
| Menus | Home, Sweet Home | Henry Bishop, 1823; said to have been played by both armies' bands together before Stones River |
| Main menu, untouched for two and a half minutes | Beautiful Dreamer | Stephen Foster, published in 1864, a few weeks after he died |
| Campaign map | Tenting on the Old Camp Ground | Walter Kittredge, 1863 |
| Campaign map | Kingdom Coming | Henry Clay Work, 1862; a Union song, here by a string band with a banjo |
| The Shenandoah Valley campaigns | Shenandoah | River song, first printed in 1882; the river in it is the Missouri |
| Battle | Battle Cry of Freedom | George F. Root, 1862; a Union song |
| Battle | The Bonnie Blue Flag | Words by Harry McCarthy, 1861, to an Irish tune; a Confederate song |
| Battle | Dixie | Dan Emmett, 1859, from the blackface minstrel stage; a Southern anthem |
| Battle | Tramp! Tramp! Tramp! | George F. Root, 1864; a Union song |
| Battle | Marching Through Georgia | Henry Clay Work, 1865; a Union song |
| Battle | Yankee Doodle | From the Revolution; counted as a Union tune |
| Battle | When Johnny Comes Marching Home | Played from its melody "Johnny Fill Up the Bowl"; words by Gilmore, 1863 |
| Battle | The Girl I Left Behind Me | The standard tune for regiments marching off |
| Battle | John Brown's Body | 1861 camp song, later the Battle Hymn of the Republic (with a second fife part) |
| Battle | Garryowen | Irish quickstep |
| Battle | The Wearin' of the Green | Irish air common in 1860s fife books |
| Battle | Rakes of Mallow | 18th-century quickstep |
| Battle, and Fredericksburg first | St. Patrick's Day in the Morning | Irish jig, in print since 1782; for the Irish Brigade |
| Battle | Old 1812 | Quickstep from the drum major of the 154th Ohio |
| Battle | Goober Peas | Printed in New Orleans, 1866; a Confederate song |
| After a defeat | Hard Times Come Again No More | Stephen Foster, 1854 |
| After a costly battle | Taps | Daniel Butterfield's arrangement, 1862; when both armies are below 20% of their strength |

**People** opens on **All**, with a tab for each group after it. **Places** has the places named on the battle maps, each with a picture, where it is and what happened there (`uncivil/src/scenario/places.ts`). Where a battle is chosen, the picture of its place is there too, and opens that page. A person or a place named in orders, dialog, a description or a newspaper is a link to that page (`src/ui/links.ts`). The magnifying glass on these screens opens a box to search: people by name or, if nobody is called that, by what is said about them, such as a battle they were in; places by name or what is told of them; tunes by title or note (`src/ui/search.ts`).
The same glass is on **Select battle**, **Achievements** and **Replays** (`src/ui/finder.ts`). It finds battles by name or, if none is called that, by state, date, commander or kind of unit; replays also by outcome, side and the day they were played.

**Music and Sound** has two tabs. **Music** lists every tune with a button to play it. It opens at the tune now playing, in that tune's era, and the era box says **(current)** beside every era that has it. **Sound effects** lists what makes a sound, each kind of unit and then what happens in a battle (a turn beginning, an objective taken, thunder), and beside it that thing's sounds with a **Play** button each; where a sound is a recording with several takes, numbered buttons play each take by itself. The list is the war's own: `src/audio/soundList.ts`. Joshua Chamberlain sings The Brevet Major General on his own page under People, with his chin cut out of the portrait to flap along (`src/ui/cutoutMouth.ts`). The crab's joins them once Get crabby has been pressed.

Battle tunes play in shuffled order, but the songs of the side you lead come first and the enemy's last. When a side is
well ahead (a 60% chance of winning or more, as the eval bar would show it), the next tune is usually one of that side's.
All melodies are public domain. The later songs come from the 1860s sheet music in Project Gutenberg's
[The Good Old Songs We Used to Sing, '61 to '65](https://www.gutenberg.org/ebooks/21566) and the sources named in
`uncivil/src/audio/tunes.ts`. The other ABC transcriptions come from the music21 corpus: Jack Campin's tidied "Colonial and Civil War
American Fife Music" (2000, from period bandsmen's tunebooks), O'Neill's *Music of
Ireland* (1903, transcribed by Henrik Norbeck), and Ryan's Mammoth Collection (1883).
To add a tune, paste its ABC into `uncivil/src/audio/tunes.ts`. `places` there names the campaigns and battles that open with it.

## Sound effects

The sounds of moving and fighting, the bugles and drums, thunder and the newspaper are clips made with [ElevenLabs](https://elevenlabs.io). The beeps, the crab's laser and the mumbling are synthesized live, and so is any sound whose clip is missing. Turn them on or off with the **Sounds** tick box
in the Options window, or the **S** key, separately from the music. The setting is remembered in your browser.

| Action | Sound |
| --- | --- |
| Moving | On foot, artillery and wagons: a soft tap for each tile. Cavalry: a gallop. Boats: a steam engine. Fords add a splash |
| Attacking | Infantry: a musket volley, and against an enemy beside it a few shots and the clash of bayonets. Sharpshooters: one aimed shot. Cavalry: hooves, pistols and sabers. Artillery: cannon, shell whistle and explosion |
| Return fire | The defender's own weapons. Stronger units fire bigger volleys |
| Unit destroyed | A falling drum ruffle |
| Capturing | Drum roll, then a bugle call when the objective falls |
| Dialog | Mumbling, speech or no voices (see above) |
| Selecting units, pressing buttons, ending the turn | A soft beep |
| Turns, reinforcements, victory, defeat | Bugle calls and drums. A replay leaves out those for turns and reinforcements |

On the menus two armies in the distance fire now and then: a cannon or two, which the other side may answer, or a volley of muskets (`src/audio/farGuns.ts`). In (Un)Civilization it goes by the era of the campaign that is shown: an elephant's trumpet, a clash of swords or riders where there were no guns, and elephants for the ancient eras only. On the main menu, which belongs to no era, it is a quarter of the time (`farFights` in each tree's `audio/tuneSets.ts`). The main menu's music is the menu tunes of every era, in a new order each time (`THEMES` in `src/audio/allTunes.ts`). Each comes from its own side. The sounds are in `src/audio/sfx.ts`, and the clips in `uncivil/src/assets/sounds` are played by `src/audio/clips.ts`. `npx tsx scripts/make-sounds.ts` lists them, and `--make` makes any that are missing. Making them needs an `ELEVENLABS_API_KEY` in `.env` and uses ElevenLabs credits. Playing the game needs neither.

## Tests

`npm test` runs the unit tests, `npm run test:smoke` plays the built game in a browser for the most important things, and `npm run test:screens` for all of them. [TESTING.md](TESTING.md) says what each covers, what runs where and when, and the rules for writing them.

## Other documents

Read these before working on the game:

- [TESTING.md](TESTING.md): the tests, what runs where, and the rules for writing them.
- [TODO.md](TODO.md): what is planned, and what was decided against.
- [RULES.md](RULES.md): the rules of play, as for a tabletop game, and the place to change them. A test compares its tables and numbers with the code.
- [CHANGES.md](CHANGES.md): the major changes to how the game plays. The main menu shows it.
- [TACTICS.md](TACTICS.md): how the computer chooses its moves and its targets.
- [TRAITS.md](TRAITS.md): what a commander's nine traits do, where each is used, and how much each one matters.
- [LEVELS.md](LEVELS.md): what Easy, Normal and Hard change, and how to balance them.
- [UI.md](UI.md): how the interface looks and behaves, for new screens, boxes and lists to match.
- [STYLE.md](STYLE.md): how orders, narration and dialog are written, so that somebody who has never heard of the battle can follow them.
- [HUMOR.md](HUMOR.md): the game's jokes, and how they are made.
- [SEO.md](SEO.md): how the site is made to be found by search engines, and what it needs when the game changes.
- [CLAUDE.md](CLAUDE.md): what a Claude Code session is told at its start: to read these.

## One engine, more than one war

The rules, the computer's play and the screens are meant to serve other wars too. So the repository has a tree for the engine and one for each war:

- **`src/`** is the engine and its screens. It should know of no war in particular.
- **`uncivil/`** is the American Civil War: its battles, people, places and texts (`uncivil/src/scenario`), its pictures and sounds (`uncivil/src/assets`), the sources of its art (`uncivil/art`) and the pictures of its site (`uncivil/site`). It has the same folders as the project has, so a thing is found where it would be in `src/`. Another war gets a tree of its own beside it.
- **`macedon/`** is the second game, Rather Ancient, with four wars in three eras. Alexander against Persia has seven battles, Chaeronea, the Granicus, Issus, Tyre, Gaugamela, the Persian Gates and the Hydaspes, and a campaign of them for each side. Rome against Hannibal has seven, the Trebia, Lake Trasimene, Cannae, Syracuse, the Metaurus, Ilipa and Zama, told by the historians Polybius and Livy, and a campaign for each side (`macedon/TODO.md` has the plan for the rest). Caesar in Gaul has six battles, Bibracte, the one below the Vosges against Ariovistus, the Sabis, Cicero's winter camp, Gergovia and Alesia, told by Asinius Pollio and Cicero, with legionaries of its own (`cohort`), and a campaign for each side, Purely Defensive and In Three Parts. Caesar against Pompey belongs to the same era (`of: 'gaul'` in `plans.ts`) and has four, Dyrrhachium, Pharsalus, Thapsus and Munda, in The Die Is Cast and The Best Men. Both armies are Roman there: Pompey's is Caesar's recolored in blue by `build_art.py` (the people `pompey`), and the sides are called Caesarian and Pompeian (`ROMAN_SIDES` in `dyrrhachium.ts`). `npm run dev --setting=macedon` runs it alone, and `SETTING=macedon npx vite build` builds it alone into `dist-macedon`. [macedon/TODO.md](macedon/TODO.md) has where it stands. It is not published by itself any more: it is three of the eras of (Un)Civilization.
- **`crusades/`** is the wars of Saladin against the Kingdom of Jerusalem and the Third Crusade, with six battles, Montgisard, Hattin, Jerusalem, Acre, Arsuf and Jaffa, and a campaign of them for each side: The Lionheart, and Horns of a Dilemma for Saladin. The notes at the top of each battle in `crusades/src/scenario/` name its sources, and say where they disagree and what was made up for play. It has units of its own (spearmen, crossbowmen, foot bowmen, knights who can dismount, brother knights of the Temple and the Hospital, mounted bowmen who shoot and ride back, mamluks, raiders, an army's great standard, and for sieges wall guards, miners and mangonels), and an army can be without water (`src/engine/thirst.ts`). Its pictures are cut from what PixelLab made by `crusades/art/build_art.py`. Like Napoleon's, it is only played as a part of (Un)Civilization.
- **`sengoku/`** is Japan's Warring States, from Oda Nobunaga to Tokugawa Ieyasu. It has six battles, from Okehazama to Sekigahara, and a campaign for each side, If the Cuckoo Does Not Sing for the three unifiers, and In the Way for the lords against them. At Sekigahara nine units wait to see who wins, and join in or change sides (`wavering` in the scenario, `src/engine/wavering.ts`): any battle can have such contingents. The notes at the top of each battle in `sengoku/src/scenario/` name its sources, and say where they disagree and what was made up for play. It has units of its own (ashigaru with spears, bows and matchlocks, samurai who can mount and dismount, the household guard, and the great standard), and each battle names its own two sides. Its pictures are cut from what PixelLab made by `sengoku/art/build_art.py`, and its map is drawn from data of its own (`japan.json.gz` and `japan.npz` in `game/art/maps/`). Like the Crusades, it is only played as a part of (Un)Civilization.
- **`napoleon/`** is the wars of Napoleon, with seven battles, Rivoli, the Pyramids, Marengo, Austerlitz, Friedland, Borodino and Waterloo, and a campaign of them for each side. Their orders of battle, ground and times come from named sources, and the notes at the top of each file in `napoleon/src/scenario/` say where they disagree and what was made up for play. It has units of its own (line and light infantry, guards, cuirassiers, dragoons who can dismount, light cavalry, Cossacks, foot and horse artillery), and it is only played as a part of (Un)Civilization: it cannot be built alone. `game/` reaches it by its path.

Code in one tree imports code of the other by two names only, `@setting/...` for the `src/...` of the war being built and `@core/...` for `src/...` (`tsconfig.json`, `vite.config.ts`, `vitest.config.ts`). A picture or a sound is reached by its path, because the build follows only paths there.

**All eras in one game.** `game/` joins the trees into (Un)Civilization. It is what `npm run dev`, `npm run build` and the site mean by the game (its types are checked by `tsconfig.game.json`). It has no battles or rules of its own. A module that every war has is joined there (`treeOf` and `ofEra` in `game/src/era.ts` pick the one of an era), and one that it does not have comes from `macedon/`, or else from `uncivil/` (`trees.ts`).

- No side and no kind of unit of one war has the name of one of the other. So a table that is asked by a side, a kind, a battle, a person or a campaign is simply all the tables together, and a save keeps its words.
- What cannot be asked that way (what the ground is called, the two sides now playing, the tunes, how the news arrives) goes with the era. `enterEra` in `src/engine/sides.ts` changes it when a battle, a save or a replay is opened, and `onEra` tells whoever has something to change. `SIDES`, `FIRST`, `SECOND` and `TERRAIN` are therefore not to be copied into a constant when a file is loaded: ask for them when they are needed. `forBoth` makes something for the two sides now playing, `forSidesOf` for those of a battle, and `forEvery` for all.
- The sheets of flags, medals, standards, narrator's pictures and silhouettes are all the trees' sheets joined: run `python game/art/join.py` after changing one of them. The figures stay on a sheet for each era (`SET_SHEETS`). Army style has two choices there, Big heads and NATO counters (`UNIT_STYLES` in `game/src/ui/armySets.ts`), and its window shows the units of the war being played (`kindsOfWar` in `src/war/kindsIn.ts`).
- The campaign maps of every era but the Civil War, which has its own script, are drawn from real coasts, rivers and heights by `python game/art/maps/build_maps.py`. The edges of a map are there and in its era's `src/ui/regions.ts`.
- **The era that is shown** is chosen at the top left of the screens under Archives and Achievements, not on the main menu, where it changes nothing to be seen (`src/ui/eraBox.ts`), and kept with the options. It may be all of them. The box and the tabs have counts. Everything comes from the era's own data: who lived in it and the tabs of People (`crowdsOf` in `src/war/eras.ts`), the levels of Units (`src/war/commands.ts`), its kinds of unit, its tunes (`TUNE_SETS` in each tree's `audio/tuneSets.ts`) and its papers, which are called Dispatches (`archive` in `src/ui/frontPages.ts`). Picking a campaign or a battle plays the tunes of its era, and the main menu opens with the title tunes of any.
- Each era has a giant crab of its own, and the main menu, left alone, shows any of them (`CRABS` in `ui/crab.ts`).
- **Every figure is animated,** in every era and for every new kind of unit: 8 frames that begin and end the same (`setSheet` in `ui/armySets.ts`), and the crab's poses. A figure that stands still is not finished.
- `npm test` runs the tests of every war under it. Those that count what one war has altogether run with that war alone (`vitest.config.ts`).

**What is asked of a war** is in `src/war/`: what a campaign and a command are (`campaignShape.ts`, `commandShape.ts`), and everything that is worked out the same way for any war from its own lists: which campaigns and battles are offered (`campaigns.ts`), who leads whom (`command.ts`, `forces.ts`, `armyTree.ts`, `armyChart.ts`, `commands.ts`), how many men a unit had (`men.ts`), the weather forecast, the nights, the places named in a text, a battle to the last unit. The lists themselves stay with the war: `uncivil/src/scenario/plans.ts`, `chains.ts`, `menCounts.ts`. A war alone is built with `SETTING=<its folder>` (`vite.config.ts`), and `tsconfig.macedon.json` checks the engine against Macedon's tree.

**More than two peoples.** The engine knows two sides, and a game may have wars between others. A battle says in `sides` what its two are called and, with `people`, whose soldiers, flag and victory picture they have; `dressed` (`src/war/peoples.ts`) puts it on every unit. The sheets of figures, flags and standards have a row for each of `PEOPLES` (`ui/armySets.ts` of the war). A campaign has `sides` too, and `of`, the war it belongs to: each war has a timeline of its own.

**The two sides** are the war's own. `uncivil/src/sides.ts` says which two they are (`union` and `confederate`, the words the battles, the save files and the replays have), what each is called in a sentence, its colors, its letter and its shape. Nothing in `src/` spells a side out: it asks `src/engine/sides.ts`, which has `SIDES`, `FIRST` and `SECOND`, `otherSide`, `forBoth` and the words (`SIDE[side].name`, `They(side)`, `oneOrMany(side, 'has', 'have')`). The first side is the one the score of a battle is counted for and the one that stands in where none is given. In a war built alone `@setting` points at its tree; in the game of all eras it finds the module in `game/`, or else in `macedon/` or `uncivil/`.

**A battle may name its own sides.** A war has two, but not every battle of it was fought by the same two peoples: Alexander's enemy on the Hydaspes was not Persian. A battle says in `sides` what its own are called (`name`, `they`, `theirs` and the rest of `SideWords`), and everything else about the side, its color, its mark and its place in the lists, stays the war's. Whatever speaks of a side where a battle is at hand asks `sideIn(scenario, side)`, with `TheyIn`, `bareSideIn` and `oneOrManyIn`, and `SIDE` only where there is none: the rules, the battle screen, its summary and newspapers, the list of battles (`tests/sideNames.test.ts`). The campaign screens and the list of replays still speak of the war's two: `macedon/TODO.md`.

**The kinds of unit** are the war's own too. `uncivil/src/units.ts` lists them (`UnitType`), with what each is called, how far it moves and fires, what it does to each of the others, how it gets about (`GAITS`: on foot, on horseback, with guns), and what it can do that not every kind can: `can: ['builds', 'burns']` for engineers, `['sails', 'overWalls', 'armored']` for an ironclad, and the kind cavalry becomes on foot (`afoot`). The rules name no kind. They ask `src/engine/kinds.ts`: `can(unit.type, 'sails')`, `kindsThat('battery')`, and `FOOT` for the kind that stands for men on foot. What the ground does, its cover and what it costs each way of getting about, is the same in every war and stands in `src/engine/ground.ts`; a war only names it (`LOOKS`). `Trait` there lists everything that can be asked, with what each means. A new war gives its own kinds the ones that fit, and a rule that needs something new adds it to that list.

What a kind looks and sounds like is the war's as well: its pictures and the figures drawn by hand when one does not load (`uncivil/src/ui/unitPictures.ts`), the sets of Army style (`armySets.ts`), its notes on the Unit types screen and on a unit's card (`unitNotes.ts`), and how it sounds and what it stirs up (`unitLooks.ts`: a gallop or a steamer when it moves, a charge or one aimed shot when it strikes, dust, the size of its flash). The screens and `src/audio/sfx.ts` ask there and name no kind; `src/ui/unitLook.ts` says what can be asked.

The move is not finished. The battles, the pictures, the sounds, the sides and the kinds of unit are in `uncivil/`, but `src/` still has screens and sentences that are this war's, and the rules ask for kinds of ground by name. `tests/setting.test.ts` counts those places file by file (`tests/settingLeft.json` for the war's words, `tests/kindsLeft.json` for a kind of unit named by the screens), lets the counts only fall, and fails when code crosses between the trees by a path. [TODO.md](TODO.md) has what is left, in order.

## Project layout

```
src/
  engine/        Pure TypeScript rules (no Phaser). Runs in the browser and in Node.
    types.ts       Core data types
    sides.ts       The two sides, asked of the war that is played: never spelled out in src/
    kinds.ts       What a kind of unit can do, asked of the war that is played: the rules name no kind
    data.ts        What a kind of unit and a kind of ground are made of, and the numbers every war shares
    rules.ts       Movement, combat, capture, turns, victory, scripted events, advanced rules
    actions.ts     One entry point to apply a unit action (UI, AI and sim share it)
    commander.ts   The head of the computer's army: which place it goes for, who goes, and when
    groups.ts      Attacks by two to four units on one enemy, played through before anyone moves
    army.ts        Which tile and which enemy each unit gets, given out for the whole army at once
    posts.ts       What he decides for the whole army at once before every move: who saves a place, who gets down, who is relieved
    breakOut.ts    What its commander does with units that are surrounded
    closeGap.ts    What its commander does about an enemy who has broken into his line
    ai.ts, targets.ts  What each of its units does, and whom it attacks
    ammo.ts        Rocks for cartridges, and the old Ammunition rule for replays from when there was one
    plans.ts       Scouts' report: which of the computer's plans the player sees
    march.ts       Marching orders over several turns
    attackMove.ts  A march that goes for the enemy on the way
    group.ts       One order for several units: who can carry it out, and where each goes
    line.ts        Lines of trenches or logs that engineers build over several turns
    eval.ts        The battle's score from the board alone
    lookahead.ts, lookaheadWorker.ts  The eval bar's chance: the battle played on, over and over
    bonus.ts, veterans.ts, difficulty.ts  Famous commanders, green and veteran units, how hard the computer plays
    history.ts     Looks up a unit's historical move
    keep.ts        The battle as it stands, for Undo and for save files
  campaign.ts      Saved progress of each campaign, theaters, campaign rules, points and the overall winner
  medals.ts        Medals and their star goals
  tabs.ts          Keeping several open tabs of the game in step
  saves.ts         Save files for the campaign and medals, and changing from one profile to another
  randomName.ts    A name for a player who can't think of one
  profiles.ts      Who is playing, and where in the browser their progress is kept
  audio/           Synthesized music (ABC reader, tune list, arranger, band, player) and sound effects
  war/             What is worked out the same way for any war: campaigns, commands, forces, numbers of men, eras
  scenes/          Phaser scenes: title, battle selection, campaign selection, campaign, battle, units, people, places, music and achievements
  ui/              Drawing (map tiles, counters, figures, portraits, the campaign maps and timeline), theme, buttons, settings
  assets/          What belongs to no war: the ground's tiles, fire and smoke, the fonts
uncivil/           The American Civil War (see above)
  src/sides.ts     Its two sides: their words, names, colors, letters and shapes
  src/units.ts     Its kinds of unit: stats, what each can do, damage, armor and toughness (`HITS`), how each gets about, what the ground is called, men
  src/oldDamage.ts The table that damage came from before 1.26.0, for replays
  src/ui/unitPictures.ts, unitLooks.ts, unitNotes.ts, armySets.ts  Each kind's pictures, sounds and notes, and the sets of Army style
  src/scenario/
    index.ts       List of battles, and the campaign's story
    plans.ts       The campaigns: their battles, order and endings
    openings.ts    The animated scenes that open each campaign (each era has its own; what they are made of is in src/ui/storyShots.ts)
    mentions.ts    The names in those scenes that open a page of the People screen
    named.ts       The same for any text about a battle: whom a name in it stands for
    bullrun.ts, shiloh.ts, antietam.ts ...  Map, order of battle, reinforcements, objectives, dialog
    ...History.ts  Where each unit really went, for historical mode
    camp.ts        The tutorial: a small scenario plus its lesson steps
    papers.ts      The Camp Courier's reports
    meanwhile.ts   its front pages between campaigns, about the other armies
    people.ts, stories.ts  Everyone on the People screen, with their quotes and stories
    places.ts     The places, with what happened there
    realLosses.ts  What each real battle cost, to set beside the game's
    knownBrigades.ts  The units that are green or veterans in every battle
    before.ts      The battles as they were at older levels of the rules, for old replays and saved battles
    medalGoals.ts  What the medals' second and third star ask for, battle by battle
    paperFiles.ts  The newspapers' pictures
  src/audio/tunes.ts  Its tunes, as ABC notation
  src/ui/crab.ts, src/audio/crabTune.ts  Its giant crab: pictures, words and boss music
  src/ui/regions.ts   The maps of its campaigns, and what part of the country each shows
  src/ui/capitals.ts, trains.ts  The capitals on that map, and the pictures of the two sides' trains
  src/assets/      Its pictures and sounds: portraits, soldiers, places, newspapers, story scenes, campaign maps, the menu, medals, flags, recorded sounds
  art/             Where those pictures came from: prompts and sheets as PixelLab made them
  site/shots/      The map of each battle on offer as the game draws it, for its page on the site
scripts/
  site.ts        Writes the plain pages of the site, for search engines: the battles, the commanders, the places, the rules, 404.html and sitemap.xml
  markdown.ts    Turns the project's notes into HTML, for the site's page of the rules
  png.ts         Cuts a portrait out of its sheet and makes it larger, for the site's pages
  site-music.ts  Records the tunes in uncivil/site/music for the page of the music
  site-shots.ts  Takes the pictures in uncivil/site/shots from the built game
  simulate.ts    Headless AI-vs-AI balance testing
  balance.ts     The same for many battles at a time, with a report on the way
```

### Adding a scenario

Copy `uncivil/src/scenario/bullrun.ts` and add it to `BATTLES` and `CAMPAIGN_STORY` in
`uncivil/src/scenario/index.ts`. It then appears on the battle selection screen and in the
campaign. Put it in its campaigns in `uncivil/src/scenario/plans.ts`, and in the same place in this file, under The battles and Victory conditions (`tests/readme.test.ts` checks that). `edge` is the unit a side gets for winning the battle before it. Maps are arrays of strings using this legend:
`.` fields, `=` road, `#` railroad, `f` woods, `h` hill, `~` river, `F` ford,
`B` bridge, `o` farmhouse, `t` village, `*` objective, `w` deep water,
`s` sunken road, `W` fort wall, `d` ditch, `x` stumps and wire, `u` deep mud, `r` standing corn. Units get AI standing orders
(`attack`, `hold`, `defend`, optionally expiring on a turn). Dialog events fire
on game start, at the start of a turn, or after an action, when their condition
is true. Each event fires once.

What playing the six open campaigns through has taught about a battle (December 2026):

- **What a battle is known for has to happen in it.** Left alone, an army breaks before its story is told: Gettysburg ended on turn 10, before
  Pickett's division was on the map, and Chancellorsville on turn 4, before Jackson's. Say when it must happen: `noRoutWhileWaiting` (not before
  the last reinforcements are up) and `noRoutBefore` (not before a turn). Then play it and look at which events fired. With Nerve, a routed
  unit is destroyed by any attack, so a small first line can be gone to the last unit before the rest comes: an army is not wiped out while
  more of its health is still to come than has reached the map.
- **Bring a column on when it really reached the fight, not when it crossed the map's edge.** A map's road is shorter and straighter than the
  march was. Gregg's wing at Brandy Station crossed Kelly's Ford at half past six and reached Fleetwood Hill about eleven; coming on at the ford
  on turn 3 it was on the hill by turn 4, both Union wings struck together, and the battle was over on turn 7 of 14 whoever played.
- **Count both armies' units against the record.** A unit is 100 health whatever its size, so an army's weight in a battle is how many units it
  has, not how many men they stand for. Gettysburg had 28 units a side, which was 20 Union infantry brigades of 51 against 25 Confederate ones of
  37: the larger army was the smaller one on the map, and lost on its own hill. The missing brigades were found in the order of battle, with the
  ground they fought on. An attacker needs more than a defender, so the true proportion (eight more) was too much, and half of it was right.
- **A surprise the player has been told of is no surprise.** Told that Jackson was coming, the player marched Howard's corps away on turn 1. A
  unit that is caught has to be held to it (`unready`), and the player gets something else to do about it: other units to send. The same goes for a
  blunder: the brigades that an order takes out of the line at Chickamauga go whoever leads them (`errand`), and the player has the hole to mend.
  At the Crater the two brigades that nobody had told to go around it go down into it, and the player has four others to send around.
  At Gettysburg General Sickles's three brigades go forward to the Peach Orchard on the turn they arrive, and the player has the rest of the army to put behind them.
- **Model a thing with a rule the player can see, not with fewer men.** Howard's corps began at 7/10 "surprised at supper", four turns before
  anyone surprised it. It begins at full health now, and the surprise is a rule on its card.
- **The side that only has to hold needs work for its hands.** A third to a half of a holding army has nothing to do in a turn. Rifle pits give
  it one turn's work; Guard takes a unit out of the count of those still to act.
- **In a battle where one side holds a place, that place is where it ends.** An army with its objectives at 200/200 cannot break, so the attacker
  has to go there, and the defender has to keep a unit on it: an empty objective is taken by the first unit that walks onto it. Such a battle
  runs to its last turns, and the army that held may have very little left.
- **Works that were really dug are on the map from the start** (`pits`, or the map letters for earthworks), so that a line which held in the real
  battle is not gone in three turns.

## Balance notes

The main knobs are in `uncivil/src/units.ts` (`HITS`) and `src/engine/ground.ts` (stars of cover and move costs). Each scenario also sets its
`routThreshold`, `turnLimit`, reinforcement timing, and unit strengths.

The balance is being done over from version 0.9.0, First Bull Run first, so there are no numbers to give yet ([BALANCE.md](BALANCE.md)).
Also look at *when* the attacker wins:
if most wins come on the last turn or two, the battle needs more turns. `noRoutWhileWaiting` keeps a side
from being routed before its last reinforcements are up.

Treat these numbers as a smoke test for big imbalances only. The AI is simple, and they react
strongly to small changes in how the AI behaves.

## License

- **Code:** the source, scripts, tests and documentation are under the [Apache License 2.0](LICENSE).
- **Art:** the pictures, and the project's own sounds, are under [Creative Commons Attribution 4.0](LICENSE-ART) (CC BY 4.0): use and change them, and give credit to "Most Uncivil" by luck3y, https://uncivil.zaptillion.net.
- **Not ours to license:** anything from Wikipedia or Wikimedia Commons keeps its own license, and so do the font, the packages, and the sound clips recorded with ElevenLabs, whose terms don't let them be licensed or passed on by themselves.

[NOTICE](NOTICE) says exactly what is under which.
