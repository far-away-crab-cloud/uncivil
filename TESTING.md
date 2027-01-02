# Testing

## The rules

- **Every feature and every fix comes with its tests**, new or updated, in the same commit. A fix gets a test that fails without it.
- A test changes only when the behavior was meant to change, and the commit says so. If something could not be tested, say that too.
- **No brittle tests either.** A test must not count on what the computer does on its turn, on a unit that is still where it was, or on a number that comes from the balance: those change whenever the computer gets better. Ask the battle for a unit that fits and for where it stands at that moment (`farthest` and `ordersOf` in `e2e/game.ts`), or make a field for the test (`tests/field.ts`). And a test about a trait gives a made-up general the levels it needs (`manners` in the scenario, as `led` in `tests/commander.test.ts`), and does not look for a real one who has them: ratings change.
- **No flaky tests, and no retries.** One that fails now and then, with nothing wrong in the game, is switched off and noted in [TODO.md](TODO.md), to be mended at its cause when there is time. Nothing waits for it. But first it has to be shown to be one: read what failed, and run that test alone, five times in one go, once (about two minutes). If it fails every time, it is no flake. If it passes at least once and what failed does not point to the game, it is switched off. No second round, and the whole suite is never run again to find out. A test waits for something to be true in the game, never for a length of time.
- Files in `tests/old` are never made anew: they prove that old saves and replays still work.
- **Until further notice (December 27, 2026), no battle outside the campaigns on offer is tested or balanced**: not played through, not measured, not tuned, and no new tests are written for it. The campaigns on offer are in `OFFERED` in `uncivil/src/scenario/openPlans.ts`. The tests those battles already have keep running, because they guard the engine all battles share, and a browser test may still use one of them as its ground (Glorieta Pass, Shiloh).

## What runs where

| | On the developer's computer | On GitHub |
| --- | --- | --- |
| Types and lint (`npm run typecheck`, `npm run lint`) | Before every push | Every pull request |
| Unit tests (`npm test`) | Before every push | Every pull request, which is only merged if they pass, and every night |
| Screen smoke tests (`npm run test:smoke`) | Only one that failed on GitHub, by itself | Every night, among all the others, or by hand: Actions, Screen smoke tests, Run workflow |
| Nightly Screen Tests (`npm run test:screens`): all of them | Only one that is new, changed or failed, by itself | Every night, or by hand: Actions, Nightly Screen Tests, Run workflow |
| Nightly balance (`npm run balance`): 200 games of every battle in a campaign on offer (the Army of the Potomac's for now; `npm run balance -- 200 all` for every battle), 40 of every ancient one (`npm run balance:ancient`) of those of the Crusades (`npm run balance:crusades`), of Japan (`npm run balance:sengoku`) and of Austerlitz (`npm run balance:napoleon`), and which strategies each side picked | Only when a balance check is asked for; a push does not wait for it | Every night, or by hand: Actions, Nightly balance, Run workflow. It only reports: the run's table marks a battle where the first side wins fewer than 30% or more than 70% of the games |

The browser tests are slow, about 20 seconds each, so they are left to GitHub. The **smoke tests** are the few that tell whether the game can be played at all: every screen opens, the first visit, orders and undo, saving and resuming, a campaign battle, and a battle on a phone. They are marked `{ tag: '@smoke' }`. Keep them few: a new test belongs to the nightly set unless the game would be unplayable with it broken. What only the nightly set covers can be live for a day before it is noticed, so run a new or changed one here once. To run one:

```
npm run build
npx playwright test --workers=1 -g "part of its name"
```

The first time, `npx playwright install --only-shell chromium` as well. Pictures of what was on the screen are attached to the failed run on GitHub, and in `e2e-results` here. To hunt for one that fails now and then, put `SLOW=4` in front for a browser four times as slow, or add `--repeat-each=5`.

**Before a pull request, run here** the type checks, lint and only the test files for what was changed. GitHub runs the whole suite once, before the merge: when something fails there, fix it and push again.

**Keep the load light**: the computer is also used for playing the game. Run one kind of test at a time, never both at once, with few workers (`npx vitest run --maxWorkers=2`), and say so before anything heavier, such as repeated browser tests or `npm run sim` with many battles.

**Tests run on the pull request, once.** What is merged has passed them, so neither the deploy to `/next/` nor a release runs any again (README.md, Branches and releases). The browser tests run at night and hold nothing up: before a release the last nightly run is looked at, and whether something it found is fixed before or after is decided then. This is a game, and a small bug may be live for a day.

The workflows are in `.github/workflows`: `tournament.yml` (the strategies of the computer against each other, only when started by hand: ten machines each play a tenth of the pairs, and a last job puts the scores together), `checks.yml` (what a pull request has to pass: unit tests, build and lint), `deploy.yml` (publishing, without tests), `tests.yml` (the unit tests, also nightly, on four machines side by side: three for the battles the computer fights against itself and one for all the rest), `screens.yml` (the smoke tests, or all of the browser tests for `nightly-screens.yml`, which runs them in three parts side by side: more than 90 tests at 20 seconds and more each no longer fit into one job's 20 minutes, and a part that nears 15 wants a fourth), `nightly-balance.yml`, `security.yml`. Each run's summary page on GitHub has a table of every test, with how much slower (▲) or faster (▼) it was than in the last few runs (`scripts/test-report.ts`).

## Unit tests

In `tests/`, with [Vitest](https://vitest.dev), without a browser.

- `rules.test.ts`: moving, fighting, capturing, winning, engineers, ambulances and undo, on small maps made for each test (`field.ts`).
- `rulebook.test.ts`: the tables and numbers of RULES.md are those of the code (`rulebook.ts` makes them from it).
- `readme.test.ts`: the README lists the battles as the campaigns have them.
- `macedon/tests/`: the second war's own tests (`rulebook.test.ts` there compares the ancient part of `RULES.md` with the code), run like all the others under the game of all eras, but for those named in `vitest.config.ts`, which count what this war has altogether and run with it alone (`npx vitest run --project macedon`; `--project uncivil` has the same of the Civil War, and `--project game` the rest). `npm run typecheck` checks the engine against each war and against all of them. Its battles are fought to their end three ways, as the Civil War's are, and `gaugamela.test.ts` has each way the battle ends.
- `setting.test.ts`: the Civil War stays in its tree, `uncivil/` (README.md, One engine, more than one war). Code crosses between the trees by `@setting` and `@core` only, no file of `src/` spells a side out (it asks `src/engine/sides.ts`), no file of `src/engine` names a kind of unit (it asks `src/engine/kinds.ts` what a kind can do), every picture or sound that the code names by its path is there (the build says nothing when one is not), and no file outside `uncivil/` may name the two sides or the war more often than `tests/settingLeft.json` says, nor may a screen name a kind of unit more often than `tests/kindsLeft.json` says. When a file names them less often, write the lists again: `UPDATE_LEFT=1 npx vitest run tests/setting.test.ts`.
- `progress.test.ts`: campaigns, medals, profiles and save files.
- `battleLink.test.ts`: the address that opens the game on one battle (`/?battle=gettysburg`): every battle on offer is found by the name in its link and by its id, and one that is put away or unknown opens nothing.
- `game/tests/kotoBand.test.ts`: the band of Japan's tunes: every note can be played on the recordings there are, and the ancient tunes keep their own band.
- `game/tests/screenLink.test.ts`: the addresses of the other screens (`/?show=units&side=ayyubid`): every person, kind of unit, place, tune, strategy and campaign is found by its link and by its id, every side of every era has units, and what is unknown is left out.
- `crusades/tests/`: the same for the Crusades. `arsuf.test.ts` has what every battle must have, and the mounted bowmen who shoot and ride back, and what stops them. Each other battle has a file of its own for what is particular to it.
- `sengoku/tests/`: the same for Japan. `okehazama.test.ts` has what every battle must have, and that Yoshimoto's death ends that one.
- `napoleon/tests/`: the same for Napoleon's wars. Every battle there is checked for its map, people, pictures and texts. The computer fights them in `battles-a1` to `battles-b10`, with all the others, and not here again. They run under the game of all eras only.
- `site.test.ts`: the plain pages of the site that search engines read (`scripts/site.ts`): a page for every battle on offer and for no other, titles and descriptions of their own, no link that leads nowhere or to a spot that is not on the page, the commanders with portrait and story on the page of their side and nobody from a battle that is put away, the portraits cut from their sheets (`scripts/png.ts`), every place with its picture, every kind of unit, each unit beside the commander it is under, every version of the changes, the rule book chapter by chapter (`scripts/markdown.ts`), the sitemap and that a page gets a new day in it only when it changed. `macedon/tests/site.test.ts` has the same for the ancient pages, and `game/tests/site.test.ts` that the site has all eras and what the game's own page says about itself.
- `scenarios.test.ts`: every battle starts each unit on ground it can stand on, on a tile of its own, under every mix of rules.
- `battles-a1` to `battles-b10`: the computer fights every battle that can be picked in the game against itself (not those of a campaign that is put away, `openPlans.ts`), with the usual rules and with every rule. Each order is checked, and then the replay of the battle, and the battle taken up from a save made in the middle, must end the same way (`playOut.ts`).
- `colors.test.ts`: whether each color filter for colorblind players sets the game's colors further apart for those it is for.
- `flow.test.ts`: the text around a picture leaves it room and loses no word.
- `places.test.ts`: every place is on the maps it says, with a picture, and no name on a finished campaign's maps is left out.
- `newspapers.test.ts`: every front page is on the Newspapers screen, with the right picture for what really happened.
- `labels.test.ts`: the player's own colors for the labels on units.
- `controls.test.ts`: the keys that the player sets.
- `tunes.test.ts`: every bar of every tune is full, and which tune opens where.
- `crabDream.test.ts`: the crab on the main menu comes nearer all the time, and stays on the picture.
- `bubble.test.ts`: where a speaker's portrait stands on the map.
- `report.test.ts`: the table of test results on GitHub.
- `holdOut.test.ts`: who wins when the turns run out, and how many are left.
- `people.test.ts`: whom a commander's name in the side panel means, for the link to their page.
- `realBattle.test.ts`: the real battle's strength lost and sources in the battle summary.
- `old.test.ts`: a save and a replay from an older version still work. When a format changes, add a new file to `tests/old`, and leave the old ones as they are.

## Browser tests

In `e2e/`, with [Playwright](https://playwright.dev): the built game, played with the mouse in a browser that nobody sees. They open every screen at desktop and phone size, and play an order and its undo, a save taken up again, a battle to its end and its replay, the tutorial, a campaign battle, a battle on a phone and one with a gamepad. `e2e/game.ts` has the helpers: they find things by the words on the screen, and wait for them. A test that is not about choosing a battle goes straight into it with `fight('its-id')`, past menus that change with the campaigns on offer. What a test looks for is what it is about, and no more: a pattern for a number that a battle's balance may change (`/Union army: \d+% left/`), a count read from the game where the test needs one, never a copied sentence that is not the point of the test. They play with **Go to the next unit** off, so that nothing is selected after an order (`ready` waits for that); a test of that option asks for it with `test.use({ nextUnit: true })`.

What a test runs in the page with `evaluate` must not give a scene back: write `() => void window.__game!…start('battle', …)`. Without the `void` the browser copies the whole game for the test, and after most of a minute it loses the page ("Execution context was destroyed"). `tests/browserTests.test.ts` looks for it.

## Playing by hand

Before a release, every battle of the campaigns on offer is played by hand on the dev server, one order at a time, from both sides where there is time. It finds what no test and no simulation does: orders that leave out what the player needs to know, a line that is not true when it is shown, a computer that never attacks the one unit that matters. Before 1.0.0 that was 28 games, and seven versions came out of them (0.24.41 to 0.24.47).

- **Start the battle the way the menus do, with the standard rules** (`STANDARD_RULES` in `src/engine/rules.ts`). A battle begun from the console without them has no Nerve, no facing, no firing back, no dismounted cavalry and no contested ground. Seven games were played that way by mistake, and one of them called a battle a walkover that is lost with the rules on.
- **Do what the orders advise, at least once.** The simulator's stand-in does not read them. At Five Forks the Union's orders say to keep the horsemen alive; a player who fell back on turn 1 never met the attack that 12 simulated games had found to work.
- **Play the side that has to do something** before the side that waits: the attacker finds the orders that are missing, the defender finds what the computer leaves undone.
- **Look up what looks wrong before calling it a bug.** A unit that an ambulance has tended is done for the turn, guns cannot fire over the hill tile in front of them, and a pinned unit cannot move: all three are in [RULES.md](RULES.md), and all three looked like faults.
- `window.__game` is the running game on the dev server (README). An edit to a source file, to `CHANGES.md` or to `package.json` reloads the page and ends the game being played, so finish the game before fixing what it showed.
- Write down each game as it ends: side, result, what it showed. What is not fixed goes in [TODO.md](TODO.md).

## Lint

`npm run lint` looks for mistakes in the code without running it, most of all a forgotten `await` ([oxlint](https://oxc.rs), set up in `.oxlintrc.json`).
