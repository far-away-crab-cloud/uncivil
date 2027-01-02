import * as Phaser from 'phaser';
import { crabIdOf, crabTarget, performAction, type UnitAction } from '../engine/actions';
import { ablazeAt, BURN_HURT, chanceOfFire, inHistory, type Scorched } from '../engine/wildfire';
import { blazing, fireChance, powderLeft, usesPowder } from '../engine/blaze';
import { backTo, momentOf, packState, unpackState, type Moment, type SavedState } from '../engine/keep';
import { batterOf, WORK_HELP, WORK_LABEL, wallFull, wallLeft, workOptions, workTiles, type WorkKind, mountOf } from '../engine/works';
import { mapTexture } from '../ui/mapart';
import { pitBank } from '../ui/pitBank';
import { MAX_CRABS, canHitCrab, crabAlive, crabAt, crabById, crabDistance, crabMiddle, crabsInReach, crabTiles, crabTurn, inSmash, liveCrabs, spawnCrab, CRAB_HIT, CRAB_HIT_LUCK, CRAB_HP, CRAB_MISSILE, CRAB_MOVE, CRAB_SIZE, CRAB_SMASH, CRAB_SMASH_LUCK, FIRE_DAMAGE, LASER_DAMAGE, type Burn, type Crab, type CrabHit, type CrabTurn } from '../engine/crab';
import { crabAnims, crabOf, CRAB_METAL, CRAB_NAME, COMMANDER_BACK_TO_WAR, COMMANDER_CRAB_GONE, COMMANDER_RUDE_CRAB, crabClaimHeadline, crabClaimStory, crabWitnesses, CRAB_CLAIM_DECKS, crabHeadline, crabStory, CRAB_DECKS, crabLook, pick, COMMANDER_CRAB_LINES, CRAB_ZAP, ZAP, CRAB_CHARGING, CRAB_FIRING, CRAB_FX, CRAB_LASER_POSE, LASER_POSE_SCALE, CRAB_DYING, CRAB_TRIUMPH, CRAB_VOICE, crabVoice, CRAB_FACE, CRAB_FRAME, CRAB_KEY, CRAB_LINES, CRAB_POSE, CRAB_SPEAKER, risingSpeech, verseMs } from '../ui/crab';
import { besideOrdnance, isOut, throwsRocks, volleysLeft, VOLLEYS } from '../engine/ammo';
import { nextAIAction, settleDesign, settlePlans } from '../engine/ai';
import { guardTarget } from '../engine/targets';
import { planHolds, planOf } from '../engine/plans';
import { hasHistory, historicalEnding, historicalMove, historicalTime, inPersonWith, nextHistoricalAction, type HistoricalMove } from '../engine/history';
import { wholeOf, MINE_CHANCE, MINE_DAMAGE, TERRAIN, trapped, UNIT_STATS } from '../engine/data';
import { hitOf } from '../engine/hits';
import { groundAt, closing, hasPrize, namesOf,
  holdsAll,
  attackRange,
  blockedShots,
  canFireAt,
  darkness,
  isNight,
  isStorm,
  isBoat,
  isMortar,
  canFireFrom,
  CAMPAIGN_RULES,
  canCapture,
  waitsToCapture,
  fights,
  coverAt,
  pitsCount,
  canRout,
  exitZone,
  nearlyAway,
  winning,
  prizes,
  shielded,
  shielding,
  neverBreaks,
  comingArrivals,
  createGame,
  armorOf,
  isRam,
  RAM_BONUS,
  endTurn,
  endingOf,
  fireEvents,
  advancedRules,
  objectiveAt,
  untouched,
  ruleList,
  type AdvancedRule,
  FLANK_BONUS,
  FLANK_MAX,
  flankers,
  spent,
  inCannonade,
  isHitched,
  stunChance,
  forecast,
  getUnit,
  key,
  manhattan,
  pathFromReach,
  ridesBack,
  pendingReinforcements,
  previewArrival,
  inCare,
  isKeyUnit,
  blindFire,
  awayCount,
  raftIn,
  landingLeft,
  keepsTaking,
  leavesMap,
  toBridge,
  mayLeave,
  reachableTiles,
  scattered,
  contestHolder,
  hasRule,
  awaitsOrders,
  nextInOrder,
  nextToOrder,
  holdOut,
  shareLeft,
  wholePercent,
  targetsFrom,
  terrainAt,
  unitAt,
  type Arrival,
  type ReachNode,
} from '../engine/rules';
import { otherSide, type Character, type DialogLine, type GameState, type Point, type ScenarioEvent, type Side, type Terrain, type TutorialStep, type Unit, type UnitType, type Work } from '../engine/types';
import { music } from '../audio/music';
import { momentInWords, timeOf } from '../engine/clock';
import { TimeDial } from '../ui/timeDial';
import { PlayBar } from '../ui/playBar';
import { turnsInWords, withNights } from '../war/nights';
import { remark } from '@setting/scenario/remarks';
import { drawSkulls } from '../ui/skulls';
import { breakingPoint, enoughOut, lastTurns, lossLine, starGoals, unlessFallen, untilTaken } from '../engine/why';
import { CRAB_BAR, makeCrabBar } from '../ui/crabBar';
import { makeEvalBar } from '../ui/evalBar';
import { drawSquares, squareOf } from '../ui/squares';
import { drawOn, lineDays, lineLeft, type LineKind, lineOrder, linePlaces, lineStep, waterNear, worksThere } from '../engine/line';
import { EAGER, engage, engageReach } from '../engine/attackMove';
import { attackOrder, formation, groupAttack, groupMarch, groupMove, groupTargets, joins, marchOrder, unitsInBox } from '../engine/group';
import { marchLegs, marchStop, marchStops, routePath, stopsLeft, takesAt } from '../engine/march';
import { sfx, type Voice } from '../audio/sfx';
import { isSaying, onVoicesChanged } from '../audio/speech';
import { planOf as campaignPlan, WAR } from '../war/campaigns';
import { campaignEdge, chooseCampaign, getCampaign, nextBattle, recordBattle, veteransIn, type BattleRecord } from '../campaign';
import { putBattleAside } from '../profiles';
import { battleAsSaved, ordersAt, playFrom, Player, Recorder, firstMoves, turnAt, turnsOf, type Replay, type StepKind } from '../replay';
import { keepReplay, readReplay, replayFile, replayOk } from '../replays';
import { watchReplay } from './resume';
import { qualityOf } from '../engine/veterans';
import { fallSaid, type Fall } from '../engine/fall';
import { loadChosenSets } from '../ui/figures';
import { GIVE_CUT, givesTo, gotAway, moraleForecast, nerveReplies, runs } from '../engine/morale';
import { errandTurns } from '../engine/errand';
import { contingentOf } from '../engine/wavering';
import { angleAsItStands, angleBonus, angleOf, FRONT_CUT, meetsPikes, faces, FACING_EDGE, FACING_WORD, FACINGS, FAR_REAR_NERVE, hasFacing, REAR_DAMAGE, REAR_NERVE, SIDE_DAMAGE, SIDE_NERVE, turnsToFace } from '../engine/facing';
import { awardMedal, goalsFor, MAX_STARS, type Award } from '../medals';
import { annihilationVersion } from '../war/annihilation';
import { BATTLES, battleById, type PlayMode } from '@setting/scenario/index';
import { COMMIT, noteBattle, noteFact, noteReplay } from '../ui/bugReport';
import { menLost } from '../engine/casualties';
import { showSummary } from '../ui/summary';
import { evaluate } from '../engine/eval';
import type { Film } from '../ui/film';
import { makeOutlook, type Outlook } from '../ui/outlook';
import { Trains } from '../ui/train';
import { floatBalloon, type Balloon } from '../ui/balloon';
import { flameSprite, hasEffects, playEffect } from '../ui/effects';
import { FLAME_IN_FRONT, flameSize, flamesOn } from '../ui/flames';
import { makeFlags, makeSideFlag, type ShownFlag } from '../ui/flags';
import { makeMedal, makeStar } from '../ui/medal';
import { makeMoment, SCENE_H, SCENE_W, victoryOf } from '../ui/storyScene';
import { peopleOf } from '../war/peoples';
import { addAudioControls, addToggle } from '../ui/musicToggle';
import { BAR_H, drawBar, drawInfoPlate, PLATE_H, PLATE_Y, PLATES } from '../ui/topBar';
import { getTally, recordTest, resetTally, tallyDetail, tallyLine } from '../ui/balanceTest';
import { centerX, centerY, clearFront, drawTerrain, drawUnitBoxes, liftMarks, makeArrivalArrow, makeGhostUnit, makeUnitCounter, makeUnitIcon, putInFront, tileX, tileY } from '../ui/draw';
import { headOf } from '../ui/figures';
import { wearsCrown } from '@setting/ui/armySets';
import { frontPages, REALLY, type FrontPage } from '../ui/frontPages';
import { loadPicture, loadPictures, showPapers } from '../ui/newspaper';
import { CRAB_PRINT, PAPERS, realPicture } from '@setting/scenario/papers';
import { hasChin, talkingAt } from '../ui/chins';
import { cutOutMouth } from '../ui/cutoutMouth';
import { CROP, makeNewspaper, makePortrait } from '../ui/portraits';
import { shake } from '../ui/shake';
import { getActionAlert, getSquares, getCup, getTable, setTable, getCupPlan, setCup, setCupPlan, getArena, setArena, getArenaOrders, setArenaOrders, getChainShown, getEvalShown, getPanelHidden, setPanelHidden, getOrdersOpen, setOrdersOpen, getBalanceTest, getCommanderOrders, watchCrabby, watchDespawn, getDifficulty, getAutoDialog, getDialogSeconds, getDialogVoice, nextVoice, voiceChoices, getTurnSpeed, setTurnSpeed, getUnitTextSeconds, bannerMs, inTime, TURN_SPEEDS, getHistorical, getNextUnit, getSideLetters, getSkipDialog, getSkipNotes, getTypeDialog, unitLook, setDialogVoice } from '../ui/settings';
import { commandLine, standsWith } from '../war/command';
import { bonusFor, BONUS_EFFECT, commanderOf, PROMOTION_BONUS, standsFirm, chargeOf, isLeaderless } from '../engine/bonus';
import { corpsLabel, corpsOf, makeCorpsFlag, type CorpsEntry } from '../ui/corps';
import { labelVersion, setOwnSide } from '../ui/labelColors';
import { labelKinds } from '../ui/labelKinds';
import { drawBlocked } from '../ui/blocked';
import { drawChain } from '../ui/chain';
import { drawPlans } from '../ui/plans';
import { drawOrderPlate, drawOrders } from '../ui/commanderOrders';
import { chiefOf, lookOf, type Orders, ordersOf, unitOfHead } from '../ui/orderWords';
import { edgeTab, OrdersPage, UNDER_BARS } from '../ui/ordersPanel';
import { crossBox, oneBox, TourneyPage } from '../ui/tourneyPage';
import { type Entrant, entrantsOf, isDone, newTourney, type Plan, playedIn, readPlan, readTourney, type Tourney } from '../war/tourney';
import { TourneyRun } from '../war/tourneyRun';
import { ArenaButtons, type Host, ArenaPage, chiefBox, kindBox, peopleBox, strategyBox, overBox, triedBox } from '../ui/arenaPage';
import { download, pickFile } from '../saves';
import { crewSize } from '../war/crew';
import { keep as keepTable, type Kept, type Past, pastOf, pastOfTourney, readCup, readKept } from '../war/kept';
import { NO_STRATEGY } from '../engine/strategies';
import { ARENA, goalsLeft, type Army, asPeople, arenaBattle, arenaGame, gamesOf, roundOf, seriesOf, luckOf, openingsOf, defencesFor, choiceIn, tellAnew, useOf, strategiesFor, nextGame, newRun, place, readSetup, type Result, resultOf, type Run, type Setup, THE_FLAG, tidy, usualSetup } from '../war/arena';
import { endingOf as endOf, noteUsed, type Used } from '../war/arenaPlay';
import type { Play, Played } from '../war/arenaWorker';
import { ordersKey } from '../ui/ordersKey';
import { breathe } from '../ui/breathe';
import { heldPlaces } from '../ui/heldPlaces';
import { drawMarkers, drawPlaces, drawUnitOutlines, listenerOf, placesIn, type Marker, type Place } from '../ui/whereabouts';
import { hazeNow, isHarsh, mire, weatherNow, weatherWords, wetPowder } from '../engine/weather';
import { withClimate } from '@setting/scenario/climate';
import { WeatherTile } from '../ui/weatherTile';
import { whereabouts } from '../ui/bubble';
import { crabPerson, personCard } from '../ui/personCard';
import { placeCard } from '../ui/placeCard';
import { brevetSong } from '../ui/brevetSong';
import { withChoices } from '@setting/scenario/formationNames';
import { isFormation, isPerson, type Page } from '../war/placeNames';
import { figureBox, placeNames } from '../ui/mapNames';
import { formationCard } from '../ui/formationCard';
import { linkNames, linkWords } from '../ui/links';
import { FACE_ACTIONS, menuOrder, ORDER_ACTIONS, orderAction } from '../ui/orderMenu';
import { armyTiles } from '../ui/turnView';
import { makeSilhouette } from '../ui/silhouettes';
import { stampFor, unitRow } from '../ui/unitRow';
import { drawUnitTable, NOTE_LINES, unitTableHeight } from '../ui/unitTable';
import { withoutRuse } from '../ui/ruse';
import { drawUnits } from '../ui/unitsPage';
import { makeTabs } from '../ui/tabs';
import { everyone, personNamed, type Person } from '@setting/scenario/people';
import { inOrder, makeRoster } from '../ui/roster';
import { lettering, GAME_H, GAME_W, INK, MAP_X, MAP_Y, PANEL_W, PANEL_X, SIDE_COLORS, TILE } from '../ui/theme';
import { makeHelp } from '../ui/help';
import { dialogPanel, drawCrown, EDGE, makeButton, markButton, makeScrollbar, panel, picture, pointIn, type Button, type Picture, type Scrollbar, plaque, stretched } from '../ui/widgets';
import { inWords, isTap, onPoint, touching } from '../ui/touch';
import { muster, toll, type Muster } from '../engine/toll';
import { sheltered, strikes, threats } from '../engine/approach';
import { ROOM } from '../ui/phoneMenu';
import { besideTile, bestCorner } from '../ui/cardPlace';
import { MapZoom } from '../ui/mapZoom';
import { atStart, fromTo, heldBy, holdWords, objectiveNote, objectiveStatus, preciousUnit, sideDoes, survivalGoal } from '../ui/goalLine';
import { makeFog, type Fog } from '../ui/fog';
import { emptierSide, inSight, sideBySide } from '../ui/mapView';
import { placeText, shownAt, type Shown } from '../ui/unitText';
import { whyNot } from '../ui/whyNot';
import { wanted as onPhone } from '../ui/phoneSize';
import { shownLines, unbroken } from '../ui/logLines';
import { phoneWords } from '../ui/tapWords';
import { PhoneView, type Deed } from '../ui/phoneView';
import { strikeTip } from '../ui/strikeTip';
import { keyFor, onAction, type Place as PadPlace } from '../ui/controls';
import { makeStamp } from '../ui/stamp';
import type { Grid } from '../ui/gamepad';
import { eraOf } from '../war/eras';
import { enterEra, SIDE, SIDES, sideIn, TheyIn, oneOrManyIn, bareSideIn } from '../engine/sides';
import { FIRST, SECOND, isSide, forBoth, sidesWithIn } from '../engine/sides';
import { can } from '../engine/kinds';
import { COST_KINDS, COST_SHIP, UNIT_LOOKS } from '@setting/ui/unitLooks';
import { SQUARE_GUNS, SQUARE_HORSE, squareFactor } from '../engine/squares';
import { CAPTURE_HELP, captureHelpers, CHARGE_RUN, CHARGE_SPENT, chargeBonus, chargeSpent, DOWNHILL, isDownhill, RIDE_RUN } from '../engine/rules';
import { TITLE } from '@setting/title';
import { WET } from '@setting/units';

const canStillAct = (count: number) => `${count} unit${count === 1 ? '' : 's'} can still act`;

type InputMode = 'idle' | 'selected' | 'group' | 'menu' | 'targeting' | 'endWarning' | 'busy' | 'over';
type Controller = 'human' | 'ai';

export interface BattleOptions {
  /** Scenario id. */
  battle?: string;
  mode?: PlayMode;
  /** Part of the saved campaign: earlier wins help, and the result is recorded. */
  campaign?: boolean;
  /** Which campaign. Saves from before there were several have none: it is the whole war. */
  plan?: string;
  /** Win only by destroying every enemy unit. */
  annihilation?: boolean;
  /** The advanced rules in use. */
  advanced?: AdvancedRule[];
  /** Carry on a battle from a save file. */
  restore?: SavedBattle;
  /** Show this replay instead of fighting a battle, and go to `from` when done. */
  replay?: Replay;
  /** Start the replay at this step, and paused or not. */
  skip?: number;
  paused?: boolean;
  from?: { scene: string; data?: object; label: string };
  /** The replay is being saved as a video. */
  film?: Film;
  /** The arena (war/arena.ts), and how far its games have come. */
  arena?: Run;
  /** Play on from this step of a replay, as `side`. */
  playOn?: { replay: Replay; at: number; side: Side };
}

/** A battle in progress, as kept in a save file. */
export interface SavedBattle {
  battle: string;
  mode: PlayMode;
  campaign: boolean;
  plan?: string;
  annihilation: boolean;
  /** A list of rules, or true for "zones of control and flanking" in older saves. */
  advanced?: AdvancedRule[] | boolean;
  state: SavedState;
  notesSeen: string[];
  /** The replay so far. */
  replay?: Replay;
  /** It was taken up in the middle of a replay: it wins no medal. */
  practice?: boolean;
}

const MOVE_MS = 90; // per tile
const RUN_MS = 65; // the same, for one that runs away
const STEP_MS = 160; // one tile back, before the enemy
/** How much faster the units of a group move and fight, one after another. */
const GROUP_SPEED = 2;
/** Where the unit and terrain details end and the log begins, below the top of the map. */
const INFO_END = 482;
/** The pictures of the orders in the menu beside a unit. */
const DEED_PICTURE: Record<string, Picture> = {
  Attack: 'sabers', 'Any enemy': 'sabers', 'Ranged attack': 'sabers', Capture: 'capture', March: 'boots', 'Attack move': 'sabers', Wait: 'watch', Guard: 'shield', Face: 'signpost', 'Go via here': 'signpost', Cancel: 'back', 'Strike crab': 'sabers', 'Take ferry': 'bridge',
  [WORK_LABEL.bridge]: 'bridge', [WORK_LABEL.burn]: 'torch', [WORK_LABEL.dig]: 'spade', [WORK_LABEL.pit]: 'spade', [WORK_LABEL.mine]: 'torch', [WORK_LABEL.tend]: 'bandage', [WORK_LABEL.douse]: 'bandage',
  [WORK_LABEL.dismount]: 'boots', [WORK_LABEL.mount]: 'horse', [WORK_LABEL.spike]: 'stakes', [WORK_LABEL.clear]: 'spade', [WORK_LABEL.relieve]: 'shield', [WORK_LABEL.give]: 'boots',
};
const deedPicture = (label: string): Picture | undefined => DEED_PICTURE[label] ?? (label.startsWith('Crab') ? 'sabers' : undefined);
/** Somebody on the People screen whose name is in the side panel: in which of its entries, and where in that. */
interface NameLink {
  person: Person;
  entry: number;
  at: number;
  length: number;
}
/** From one line of the objectives in the side panel to the next. */
const OBJ_LINE = 16.5;
/** How small the line about the turns left may be drawn. */
const HOLD_LEAST = 0.78;
/** Between the star of an objective and its name, where the flag of its holder goes. */
const FLAG_GAP = '     ';
/** In the side panel: where the first army's bar is under the map's top, and how far down the second is from it. */
const BAR_Y = 70;
const BAR_GAP = 24;
/** The same in the arena, where a second, thinner bar under each says how much is left of its flag or its marked unit, if it has one to lose. */
const BAR_GAP_TWO = 36;
/** The height of the row of arrows over End Turn. */
const STEPPER = 38;
/** Lines of the battle log while the mouse is on it. */
const TALL_LOG = 20;
/** Lessons listed at a time in a tutorial's side panel, and the height of each. */
const LESSONS_SHOWN = 6;
const LESSON_H = 19;
/** How far the name on a speech box sticks out above it. */
const PLATE = 18;
const LETTERS_PER_SECOND = 90;
/** The color inside the panels. */
const PAPER_FILL = 0xfffdf0;
const AI_PAUSE = 260;
/** How many times faster than life a replay can go. */
const SPEEDS = [1, 2, 4, 10];

const isTile = (a: Point, b: Point) => a.x === b.x && a.y === b.y;

/** How long a stone from an engine is in the air. */
const STONE_MS = 550;

/** A box drawn in short dashes, for a march's later days. */
function dottedBox(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, color: number, alpha: number) {
  const dash = 5;
  const gap = 4;
  // each dash twice: a dark edge under it, so it shows on grass and road alike
  for (const [width, c, a] of [[4, 0x101c44, alpha * 0.55], [2, color, alpha]] as const) {
    g.lineStyle(width, c, a);
    for (let i = 0; i < w; i += dash + gap) {
      const e = Math.min(i + dash, w);
      g.lineBetween(x + i, y, x + e, y).lineBetween(x + i, y + h, x + e, y + h);
    }
    for (let i = 0; i < h; i += dash + gap) {
      const e = Math.min(i + dash, h);
      g.lineBetween(x, y + i, x, y + e).lineBetween(x + w, y + i, x + w, y + e);
    }
  }
}
const SHELL_MS = 380; // artillery shell flight

/** What is seen and heard of its attack: a kind may throw from a distance and use the sword close by. */
const strikeOf = (type: UnitType, from: Point, to: Point) => (manhattan(from, to) > 1 && UNIT_LOOKS[type].far) || UNIT_LOOKS[type].strikes;

interface Shooter {
  type: UnitType;
  power: number; // 0-1
  /** It has only rocks to throw (throwsRocks). */
  rocks?: boolean;
}

/** With both armies below this share of their strength, it was a costly battle: about one in five, played by the computer. */
const COSTLY = 0.2;

/** Where the hour and the date are at the top, right of the time dial, and the room for them. */
const DATE_X = PLATES.time.x + TimeDial.WIDTH + 14;
const MOMENT_W = PLATES.time.x + PLATES.time.w - 16 - DATE_X;
/** A moment to go back to: before an order to one unit (`id`) or to several (`all`), or before the end of a turn. */
type Before = { state: Moment; crabs: number; id?: string; all?: string[]; unwrite?: () => () => void };
/** The buttons at the top, over the side panel. */
const TOP_BUTTON = { w: (PANEL_W - 10) / 2, h: PLATE_H, font: 17 };

/** The numbers that rise from a unit: what it lost or won back. */
const NUMBER = { ...lettering(16, 'bold'), backgroundColor: '#101c44', padding: { x: 5, y: 2 } };

export class BattleScene extends Phaser.Scene {
  private playMode: PlayMode = FIRST;
  private battleId = BATTLES[0].id;
  private campaign = false;
  private plan: string = WAR;
  /** A balance test: no dialog or music, the computer at full speed, and the battle starts again when it ends. */
  private testing = false;
  /** Writes this battle down for a replay. */
  private recorder: Recorder | null = null;
  /** The replay being shown, if this is not a battle but a replay of one. */
  private player: Player | null = null;
  private from: NonNullable<BattleOptions['from']> = { scene: 'title', label: 'Main menu' };
  /** The battle as it was before each order the player gave and each turn they ended, the latest last, for Undo: back to the start of the battle, or to where it was loaded. */
  private undos: Before[] = [];
  /** What Undo took back, the latest last, for Redo: until the player gives another order. */
  private redos: { before: Before; state: Moment; rewrite?: () => void }[] = [];
  private undoBtn: Button | null = null;
  private redoBtn: Button | null = null;
  private undoOn: boolean | null = null;
  private redoOn: boolean | null = null;
  private paused = false;
  /** What to call when the replay is to go on. */
  private goOn: (() => void) | null = null;
  private speed = 1;
  /** Whether a replay has the dialog too. Off until the player turns it on, and then for the next one as well. */
  private replayTalk = false;
  /** What the computer's commander ordered, on the map of a replay: as in a battle (Show commander orders) until its own button is pressed. */
  private replayOrders: boolean | null = null;
  /** The video being made of the replay. */
  private film: Film | null = null;
  private annihilation = false;
  private advanced: AdvancedRule[] = [];
  private state!: GameState;
  private controllers!: Record<Side, Controller>;

  private overlay!: Phaser.GameObjects.Graphics;
  /** The corners around what can be struck and what is pointed at: over all figures, or the tall ones on the next tiles would hide them. */
  private aimLayer!: Phaser.GameObjects.Graphics;
  /** The corners round the chosen unit, over the pins of those beside it. */
  private ownLayer!: Phaser.GameObjects.Graphics;
  private showFlags!: (flags: ShownFlag[]) => void;
  private unitLayer!: Phaser.GameObjects.Container;
  /** The letters, strengths and flags of the units, above all of their figures. */
  private markLayer!: Phaser.GameObjects.Container;
  private followMarks: (() => void)[] = [];
  private views = new Map<string, Phaser.GameObjects.Container>();

  private mode: InputMode = 'busy';
  private selected: Unit | null = null;
  /** The clicked unit whose chain of command is shown. */
  private chainUnit: Unit | null = null;
  private chainLayer: Phaser.GameObjects.Container | null = null;
  private reach: Map<string, ReachNode> | null = null;
  private dest: Point | null = null;
  /** A far tile the selected unit was just told to march to, until its first move is done or taken back. */
  private pendingMarch: Point | null = null;
  /** Places the selected unit was told to go by way of, before it is told where to. */
  private via: Point[] = [];
  /** Turn numbers at the end of each day's march on the map. */
  private marchLabels!: Phaser.GameObjects.Container;
  private targets: Unit[] = [];
  /** The city walls that a click would attack, beside the enemies in `targets`. */
  private walls: Point[] = [];
  /** Engineers choosing where to work: what they will do, and the tiles they can do it on. */
  private working: { kind: WorkKind; tiles: Point[]; later?: boolean } | null = null;
  /** The line of works being drawn with the mouse or a finger. */
  private drawing: Point[] | null = null;
  /** The painted map, painted again when engineers change the ground. */
  private mapLayer!: Phaser.GameObjects.Container;
  private menu: Phaser.GameObjects.Container | null = null;
  private enemyPreview: Map<string, ReachNode> | null = null;
  private hover: Point | null = null;
  /** Arrows for coming reinforcements, and the edge tile each one is drawn on. */
  private arrivalLayer!: Phaser.GameObjects.Container;
  private arrivals: (Arrival & { tile: Point; arrow: Phaser.GameObjects.Container })[] = [];
  /** Ghosts of the units behind the arrow being pointed at. */
  private ghosts: Phaser.GameObjects.Container | null = null;
  private ghostsOf: Arrival | null = null;
  private ghostUnits: Unit[] = [];
  /** The arrow that was clicked, whose ghosts stay until the player clicks elsewhere. */
  private pinned: Arrival | null = null;
  /** Whether the player has tried to end this turn with units left: from then on they have their !, also where it is not always shown. */
  private alerted = false;
  /** The "units can still act" panel and the highlights on those units. */
  private endWarning: Phaser.GameObjects.GameObject[] = [];

  /** Historical mode: the note and map route for the unit last clicked. */
  private historyLayer: Phaser.GameObjects.Container | null = null;
  /** The explanation beside a clicked unit's route, which Skip historical notes hides. */
  private historyNote: Phaser.GameObjects.Container | null = null;
  private historyBox = { x: 0, y: 0, w: 0, h: 0 };
  /** The list of units and the key to the corps, in the side panel. */
  private rosterLayer: Phaser.GameObjects.Container | null = null;
  private rosterKey = '';
  /** The side whose labels have the player's own colors, not the enemy's: with two players, or none, the Union. */
  private ownSide: Side = FIRST;
  private pointed: Unit[] = [];
  /** What they are together, such as a kind or a corps; nothing for a unit pointed at by itself. */
  private pointedWhat = '';
  private unitFlash: Phaser.GameObjects.Container | null = null;
  /** The same box while it is there for the commander whose portrait is pointed at. */
  private hisFlash: Phaser.GameObjects.Container | null = null;
  private stepped: string | null = null;
  /** While the computer plays: the unit in `stepped`, or the crab in `crabFocus`, stays in the side panel wherever the pointer and the units go. */
  private held = false;
  private stepBtns: Button[] = [];
  /** Round End Turn, once nobody is left to give orders to. */
  private endMark!: Phaser.GameObjects.Graphics;
  /** Round the button for the enemy's reach, while that is shown. */
  private threatMark: Phaser.GameObjects.Graphics | null = null;
  private reachMark: Phaser.GameObjects.Graphics | null = null;
  private stepText: Phaser.GameObjects.Text | null = null;
  /** The room between the two arrows for it. */
  private stepRoom = 0;
  private stepOn: boolean | null = null;
  /** Watching in historical mode: the note now in the dialog box, and the notes already shown. */
  private note: { unit: Unit; move: HistoricalMove } | null = null;
  private notesSeen = new Set<string>();
  /** The saved battle this one carries on from, if any. */
  private restore: SavedBattle | null = null;

  /** Tutorial: the step the player is on, its instructions and its outlines on the map. */
  private step = 0;
  private night?: Phaser.GameObjects.Rectangle;
  /** How dark it is, or is getting; null before the first look. */
  private nightDepth: number | null = null;
  /** The weather over the map, each seen only while it lasts. */
  private rain?: Phaser.GameObjects.TileSprite;
  private torrent?: Phaser.GameObjects.TileSprite;
  private snowfall?: Phaser.GameObjects.TileSprite[];
  private fog?: Fog;
  private weatherTile: WeatherTile | null = null;
  /** What is said of the weather at the start of this turn, if it changed. */
  private skyNews = '';
  private hintText: Phaser.GameObjects.Text | null = null;
  private lessonG: Phaser.GameObjects.Graphics | null = null;
  /** The list of lessons in the side panel, in the objectives' place, and its scrollbar. */
  private lessonRows: Phaser.GameObjects.Text[] = [];
  private lessonBar: Scrollbar | null = null;
  /** The first lesson in view, and the step the list last followed. */
  private lessonTop = 0;
  private lessonSeen = -1;
  /** Steps that could not be done, e.g. because the unit was lost. */
  private lessonSkipped = new Set<number>();

  // panel widgets
  /** Under whose turn it is, or who won, in their color, and with their shape. */
  private headPlate!: Phaser.GameObjects.Graphics;
  private headedBy: Side | null = null;
  private headerText!: Phaser.GameObjects.Text;
  private turnText!: Phaser.GameObjects.Text;
  private barsG!: Phaser.GameObjects.Graphics;
  /** Moves the eval bar to how the battle stands now, when the eval bar rule is on. */
  private updateEvalBar: (() => void) | null = null;
  /** The chance of winning, for the eval bar. */
  private outlook: Outlook | null = null;
  private crabBarWidth = 0;
  private crabBarUp = false;
  /** On a phone the bar is far above the map, where only the camera that shows it under the phone's own bar sees it: the map's would show its foot too. */
  private crabBarY = () => (this.phone?.active ? -400 : CRAB_BAR.y);
  private squares: Phaser.GameObjects.Container | null = null;
  private barText!: Phaser.GameObjects.Text;
  private goalText: Phaser.GameObjects.Text | null = null;
  /** A game of the arena, or a replay of one. */
  private get ofArena() {
    return !!this.arena || !!this.player?.replay.arena;
  }
  /** From one army's bar to the other's. */
  private get barGap() {
    return this.ofArena ? BAR_GAP_TWO : BAR_GAP;
  }
  private objText!: Phaser.GameObjects.Text;
  private lossText!: Phaser.GameObjects.Text;
  private routText!: Phaser.GameObjects.Text;
  /** One line per objective in the side panel; pointing at one flashes the place on the map. */
  private objRows: Phaser.GameObjects.Text[] = [];
  /** Draws what the objective under the pointer is about again: its units may have moved. */
  private repointObjective: (() => void) | null = null;
  /** Whose flag is beside each objective. */
  private objFlags: { side: Side; flag: Phaser.GameObjects.Container }[] = [];
  /** The turns left, under the places to take or hold. Where there are none, objText has it. */
  private holdText: Phaser.GameObjects.Text | null = null;
  /** How far everything under the objectives stands lower than usual: a battle with four of them needs a line more. */
  private low = 0;
  private objFlash: Phaser.GameObjects.Container | null = null;
  private infoText!: Phaser.GameObjects.Text;
  /** The commander's portrait and name plate, or the corps key, above or below the info text. */
  private infoPlate!: Phaser.GameObjects.Container;
  /** Between the ground under the pointer and the lists below it. */
  private groundLine!: Phaser.GameObjects.Rectangle;
  private lossLine!: Phaser.GameObjects.Rectangle;
  private plateKey = '';
  /** The picture, name and kind of the unit in the side panel. */
  private unitHead!: Phaser.GameObjects.Container;
  private headKey = '';
  /** The crab whose details were clicked, kept in the side panel. */
  private crabFocus: number | null = null;
  private logText!: Phaser.GameObjects.Text;
  private logBar!: Scrollbar;
  /** The messages in the log, each as the lines it takes in the panel. */
  private logWrapped: { entry: string; lines: string[] }[] = [];
  private logTop = 0;
  /** How many of its rows are left empty, from the first, because the details of a unit reach down over them. */
  private logCovered = 0;
  private logLineH = 1;
  /** Where the room for the log ends, which may be a little below its last whole row. */
  private logFoot = 0;
  /** How many lines of the log fit above the buttons. */
  private logRoom = 0;
  /** The log opened upward, over the panel, while the mouse is on it. */
  private tallLog: { layer: Phaser.GameObjects.Container; refresh: () => void } | null = null;
  /** The turn and side that the log was last brought to its end for. */
  private logTurn = '';
  private endTurnBtn!: Button;

  // dialog
  private dialogLayer!: Phaser.GameObjects.Container;
  private dialogResolve: (() => void) | null = null;
  private dialogQueue: DialogLine[] = [];
  private dialogLine: DialogLine | null = null;
  /** The dialog now showing is story, which the Skip dialog option leaves out. */
  private telling = false;
  /** The line being typed out: its text object, and how much of it shows so far. */
  private typing: { text: Phaser.GameObjects.Text; full: string; shown: number; done: () => void } | null = null;
  private voiceLabel: Phaser.GameObjects.Text | null = null;
  /** Flashing highlights on the map for the current line. */
  private linePulses: Phaser.Tweens.Tween[] = [];
  /** The last tile of every unit that has been on the map. */
  private lastSeen = new Map<string, Point>();
  /** Auto dialog: time the current line has been up, and the bar under the box that shows it. */
  private lineMs = 0;
  private lineTimer: { g: Phaser.GameObjects.Graphics; x: number; y: number; w: number } | null = null;
  private optionsOpen: () => boolean = () => false;
  private showOptions: (right: number, top: number) => void = () => {};
  /** The "go back to the main menu?" question. The battle stands still while it is up. */
  private leaving: Phaser.GameObjects.Container | null = null;
  private styleShown = '';
  private labelsShown = 0;

  constructor() {
    super('battle');
  }

  init(data: BattleOptions) {
    this.battleId = data.replay?.battle ?? data.battle ?? BATTLES[0].id;
    enterEra(battleById(this.battleId).firstSide); // first of all: the menu may have been in another era, and FIRST is somebody else there
    this.playMode = data.mode ?? FIRST;
    this.arena = this.battleId === ARENA && !data.replay ? (data.arena ?? newRun(readSetup(getArena()))) : null;
    this.used = {};
    this.usedAt = '';
    this.arenaPages = null;
    this.arenaButtons = null;
    this.arenaBox = null;
    this.tried = null;
    this.openings = null;
    this.carried = null;
    if (this.arena) this.playMode = 'watch';
    this.campaign = data.campaign ?? false;
    this.plan = data.plan ?? WAR;
    if (this.campaign) chooseCampaign(this.plan);
    this.annihilation = data.annihilation ?? false;
    this.advanced = ruleList(data.advanced);
    this.restore = data.restore ?? null;
    this.playOn = data.playOn ?? null;
    this.practice = !!data.playOn || !!data.restore?.practice;
    this.recorder = null;
    this.undos = [];
    this.redos = [];
    this.undoBtn = null;
    this.redoBtn = null;
    this.rosterLayer = null;
    this.rosterKey = '';
    // or the list of units would leave room for whoever was looked at in the battle before
    this.plateKey = '';
    this.headKey = '';
    this.tableKey = '';
    this.tableH = 0;
    this.said = null;
    this.kept = null;
    this.nameLinks = null;
    this.linksKey = '';
    this.listed = null;
    this.pointed = [];
    this.unitFlash = null;
    this.hisFlash = null;
    this.stepped = null;
    this.held = false;
    this.stepBtns = [];
    this.threatMark = null;
    this.reachMark = null;
    this.reachOn = false;
    this.threatsOn = false;
    this.mustered = null;
    this.tollMarks = null;
    this.threatened = null;
    this.blowTip = null;
    this.stepText = null;
    this.stepOn = null;
    this.undoOn = null;
    this.redoOn = null;
    this.film = data.film ?? null;
    if (this.film && data.replay) {
      const rules = data.replay.advanced.filter((r) => r !== 'evalbar');
      data = { ...data, replay: { ...data.replay, advanced: this.film.options.evalBar ? [...rules, 'evalbar'] : rules } };
    }
    this.player = data.replay ? new Player(data.replay) : null;
    this.from = data.from ?? { scene: 'title', label: 'Main menu' };
    this.paused = data.paused ?? (!!this.arena && !this.arena.going);
    this.bannerUp = false;
    this.skip = data.skip ?? 0;
    this.playBar = null;
    this.goOn = null;
    this.replayButtons = [];
    if (data.replay) {
      this.battleId = data.replay.battle;
      this.playMode = 'watch';
      this.annihilation = data.replay.annihilation;
      this.advanced = data.replay.advanced;
    }
    const led = data.replay?.mode ?? this.playMode;
    this.ownSide = isSide(led) ? led : FIRST;
    // a video is for everyone to watch: it has the standard colors
    setOwnSide(this.film ? null : this.ownSide);
    this.step = 0;
    this.heldStory = [];
    this.crabQuips = new Set();
    this.hintText = null;
    this.night = undefined;
    this.rain = undefined;
    this.torrent = undefined;
    this.snowfall = undefined;
    this.fog = undefined;
    this.weatherTile = null;
    this.skyNews = '';
    this.lessonG = null;
    this.lessonRows = [];
    this.lessonBar = null;
    this.lessonTop = 0;
    this.lessonSeen = -1;
    this.lessonSkipped = new Set();
    this.views = new Map();
    this.mode = 'busy';
    this.selected = null;
    this.reach = null;
    this.dest = null;
    this.targets = [];
    this.walls = [];
    this.working = null;
    this.drawing = null;
    this.menu = null;
    this.enemyPreview = null;
    this.hover = null;
    this.endWarning = [];
    this.ghosts = null;
    this.ghostsOf = null;
    this.ghostUnits = [];
    this.pinned = null;
    this.chainUnit = null;
    this.chainLayer = null;
    this.blockedLayer = null;
    this.historyLayer = null;
    this.historyNote = null;
    this.note = null;
    this.notesSeen = new Set();
    this.dialogQueue = [];
    this.dialogResolve = null;
    this.dialogLine = null;
    this.telling = false;
    this.voiceLabel = null;
    this.linePulses = [];
    this.lastSeen = new Map();
    this.lineTimer = null;
    this.leaving = null;
    this.time.paused = false; // Phaser leaves it as the last battle did
    this.song = null;
    this.testing = false;
    this.remarked = false;
    this.dialogBox = null;
    this.lessonSpot = '';
    this.lessonPoint = null;
    this.warned = [];
    this.alerted = false;
    this.dialogMarks = new Set();
    this.dialogHidden = new Set();
  }

  /** Where in a replay this battle is taken up: it is not saved by itself, so a battle put aside stays there. */
  private playOn: BattleOptions['playOn'] | null = null;
  /** Whether it was taken up in a replay, also if it comes from a save file since: then it wins no medal. */
  private practice = false;

  /** The battle to fight, by the rules it is fought by. */
  private makeBattle(): GameState {
    if (this.arena) {
      const { setup, seed, going } = this.arena;
      this.state = arenaGame(setup, seed, nextGame(this.arena));
      crabOf(eraOf(this.battleId));
      noteBattle(this.state, ARENA);
      this.testing = going && setup.speed === 'fast';
      if (going) this.recorder = new Recorder(this.state, { battle: ARENA, mode: 'watch', arena: { setup, game: nextGame(this.arena) }, annihilation: false, advanced: [], build: COMMIT });
      return this.state;
    }
    const on = this.playOn && playFrom(this.playOn.replay, this.playOn.at, this.playOn.side);
    if (on) {
      this.state = on.state;
      crabOf(eraOf(this.battleId));
      noteBattle(this.state, `${this.playMode} from step ${on.replay.steps.length} of a replay`);
      const recorder = (this.recorder = new Recorder(this.state, on.replay, on.replay));
      noteReplay(() => ({ ...recorder.replay, when: recorder.replay.when || Date.now() }));
      return this.state;
    }
    let scenario = battleById(this.battleId);
    // a battle that was saved goes on as it was when it began: a unit or an objective that came later is not in it
    if (this.restore) scenario = battleAsSaved(scenario, this.restore);
    if (this.annihilation && !scenario.tutorial) scenario = annihilationVersion(scenario);
    else if (this.playMode === 'watch' && getHistorical() && scenario.history) {
      // a replay stops where the history does; the extra turns are for players
      scenario = { ...scenario, turnLimit: Math.min(scenario.turnLimit, scenario.history.times.length) };
    }
    // a battle saved before the weather changed goes on without
    if (!this.restore || this.restore.state.sky) scenario = withClimate(scenario);
    const campaign = this.campaign ? getCampaign() : null;
    // the campaign rules only count in a campaign
    const replay = this.playMode === 'watch' && getHistorical() && !!scenario.history;
    // and a replay goes without those that would keep units from going where they really went, or change what it cost them
    const rules = this.advanced.filter((r) => (campaign || !CAMPAIGN_RULES.includes(r)) && !(replay && (r === 'zoc' || r === 'reprisal')));
    if (rules.length && !scenario.tutorial) scenario = { ...scenario, advanced: rules };
    const veterans = campaign && !scenario.tutorial ? veteransIn(campaign, scenario) : {};
    if (Object.keys(veterans).length) scenario = { ...scenario, veterans };
    // a battle that was saved goes on by the rules it began with
    const asItWas = this.restore?.replay ? !!this.restore.replay.historical : replay;
    if (asItWas) scenario = { ...scenario, asItWas };
    const edge = campaign && campaignEdge(campaign, scenario);
    // a program that drives the browser may fix the luck, so that a test is the same battle every time, weather and all
    this.state = createGame(scenario, (navigator.webdriver && window.__seed) || Date.now(), edge ? [edge.unit] : []);
    // the difficulty setting is for a battle against the computer, not for watching, two players or the tutorial
    const m = this.playMode;
    this.state.computer = scenario.tutorial ? undefined : isSide(m) ? otherSide(m) : undefined;
    crabOf(eraOf(scenario.id));
    const startedAs = [this.playMode, this.campaign ? 'campaign' : '', this.annihilation ? 'annihilation' : '', this.advanced.length ? `advanced:${this.advanced.join(',')}` : '', getHistorical() ? 'historical' : ''].filter(Boolean).join(' ');
    noteBattle(this.state, startedAs);
    if (this.restore) {
      this.takeUp(this.restore);
      noteFact('loaded from a save');
    }
    this.testing = getBalanceTest() && !this.campaign && !scenario.tutorial;
    // a battle from an old save, without its first turns, cannot be replayed
    const soFar = this.restore?.replay;
    if (!scenario.tutorial && !this.testing && (!this.restore || replayOk(soFar))) {
      const how = { battle: scenario.id, mode: this.playMode, campaign: this.campaign ? campaignPlan(this.plan).name : undefined, annihilation: this.annihilation, advanced: rules, historical: asItWas || undefined, extra: edge ? [edge.unit] : undefined, build: COMMIT };
      this.recorder = new Recorder(this.state, how, soFar && structuredClone(soFar));
    }
    const { recorder } = this;
    noteReplay(recorder && (() => ({ ...recorder.replay, when: recorder.replay.when || Date.now() })));
    return this.state;
  }

  preload() {
    // or the first moments of a battle would show other figures
    loadChosenSets(this);
  }

  create() {
    if (this.film) this.startFilm(this.film);
    if (this.player) {
      const begun = this.player.begin();
      if (!begun && this.film) this.film.over = true;
      if (!begun) return void this.scene.start(this.from.scene, this.from.data);
      this.state = begun;
      this.player.skipTo(begun, this.skip);
      noteFact(`watched a replay of ${begun.scenario.title}`);
    } else this.makeBattle();
    const { scenario } = this.state;
    const m = this.playMode;
    this.controllers = forBoth((s) => (m === s || m === 'hotseat' ? 'human' : 'ai'));
    const pictures = loadPictures(this, scenario.id); // ready by the time the battle is over
    this.film?.wait(pictures);

    this.cameras.main.setBackgroundColor(0x101c44);
    this.input.mouse?.disableContextMenu();

    // the board does not scroll, so a larger map would have its last rows and columns off the screen
    if (import.meta.env.DEV && (MAP_X + scenario.width * TILE > PANEL_X || MAP_Y + scenario.height * TILE > GAME_H)) throw new Error(`${scenario.title}: the map is ${scenario.width} by ${scenario.height} tiles and does not fit on the board (22 by 15)`);
    this.mapLayer = drawTerrain(this, this.state);
    if (scenario.storm || scenario.climate || scenario.dark?.fog) this.makeWeather();
    this.nightDepth = null;
    if (scenario.dark || scenario.storm || scenario.nights || scenario.climate) this.night = this.add.rectangle(MAP_X, MAP_Y, scenario.width * TILE, scenario.height * TILE, scenario.dark?.fog ? 0xb8c0c8 : 0x0a1030).setOrigin(0);
    this.drawWayOff();
    this.raft = null; // of an earlier battle in this scene
    this.drawRaft();
    this.drawLabels();
    this.showFlags = makeFlags(this, (s) => peopleOf(this.state.scenario, s));
    this.flagsShown.clear();
    this.flagTween = null;
    this.trains = new Trains(this, this.add.container(0, 0));
    this.overlay = this.add.graphics();
    this.marchLabels = this.add.container(0, 0);
    this.unitLayer = this.add.container(0, 0);
    this.aimLayer = this.add.graphics();
    this.markLayer = this.add.container(0, 0);
    this.ownLayer = this.add.graphics();
    this.followMarks = [];
    const moveMarks = () => {
      this.followMarks.forEach((follow) => follow());
      this.drawPanelTab();
    };
    this.events.on(Phaser.Scenes.Events.PRE_RENDER, moveMarks);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off(Phaser.Scenes.Events.PRE_RENDER, moveMarks));
    this.arrivalLayer = this.add.container(0, 0).setDepth(6);
    this.planArrows = this.add.graphics().setDepth(6);
    this.orderMarks = this.add.container(0, 0).setDepth(8);
    this.orderPlate = this.add.container(0, 0).setDepth(8);
    this.squares = drawSquares(this, scenario.width, scenario.height).setVisible(getSquares());
    const onMap = new Set(this.children.list);
    this.zoom = this.makeZoom();
    this.buildTopBar();
    this.buildMusic();
    this.buildPanel();
    {
      // the player's side at the foot of the bar, as in chess; the Union's when both or neither are played
      const bottom: Side = isSide(this.playMode) ? this.playMode : FIRST;
      this.outlook = hasRule(this.state, 'evalbar') || this.ofArena ? makeOutlook(() => this.state, () => this.updateEvalBar?.(), !!this.film) : null;
      if (this.film) this.film.hold = () => this.outlook?.settled() ?? null;
      this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.outlook?.stop());
      const usual = this.outlook ? makeEvalBar(this, () => this.state, this.outlook, MAP_X - 6, MAP_Y + 4, this.state.scenario.height * TILE - 8, bottom, 45, this.reader, () => !!this.film || getEvalShown()) : null;
      // a giant crab has one of its own, rule or no rule: all of the top bar as far as the buttons
      this.crabBarUp = false;
      this.crabBarWidth = PANEL_X - 8 - CRAB_BAR.x - (touching() ? 118 : 0);
      const crabs = makeCrabBar(this, () => this.state, this.crabBarWidth, 46);
      this.updateEvalBar = () => {
        this.crabBarUp = crabs(this.crabBarY());
        usual?.();
      };
    }
    this.aroundMap = new Set(this.children.list.filter((o) => !onMap.has(o)));
    this.zoom.over.add(this.orderPlate);
    this.buildOrdersPage();
    this.buildArena();
    this.buildPanelTab();
    this.buildDialog();
    this.rebuildUnits();
    this.refreshPanel();
    this.phone = this.makePhoneView();
    this.showOrders();
    if (this.player && !this.film) this.playBar = this.add.existing(new PlayBar(this, 0, GAME_H, PANEL_X - 6, this.played())).setDepth(205).setVisible(!this.phone.active);

    this.input.on('pointerdown', (p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => this.onPress(p, over));
    this.input.on('pointerup', (p: Phaser.Input.Pointer) => this.onLift(p));
    this.input.on('pointerupoutside', (p: Phaser.Input.Pointer) => this.onLift(p));
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => this.onPointerMove(p));
    onAction(this, 'back', () => this.cancel());
    onAction(this, 'endTurn', () => {
      if (!this.canEndTurn()) return;
      sfx.play((s, t) => s.beep(t)); // the on-screen button beeps by itself
      this.tryEndTurn();
    });
    onAction(this, 'undo', () => this.undo());
    onAction(this, 'redo', () => this.redo());
    onAction(this, 'previousUnit', () => this.optionsOpen() || (this.playBar ? this.playBar.turn(-1) : this.stepUnits(-1)));
    onAction(this, 'nextUnit', (e) => {
      e.preventDefault(); // Tab would leave the game
      if (this.optionsOpen()) return;
      if (this.playBar) this.playBar.turn(1);
      else this.stepUnits(1);
    });
    onAction(this, 'threats', () => this.toggleThreats());
    onAction(this, 'reach', () => this.toggleReach());
    onAction(this, 'orders', () => void this.readOrders());
    // the keys of the orders: in the menu beside a unit, and on a selected unit without opening it
    for (const id of [...ORDER_ACTIONS, ...FACE_ACTIONS]) onAction(this, id, () => this.orderByKey(id));
    onAction(this, 'voices', () => this.toggleDialogVoice());
    onAction(this, 'next', (e) => {
      if (this.player) return;
      if (this.dialogResolve) return this.hurryDialog();
      if (this.canPause) {
        e.preventDefault();
        if (!this.optionsOpen() && !this.bannerUp) this.togglePause(); // it sends a banner away first
        return;
      }
      // nothing is being said: the key goes on to the next unit that waits for an order, and ends the turn when none does
      if (this.optionsOpen() || !this.canStep()) return;
      e.preventDefault();
      if (this.someWait()) this.stepUnits(1);
      else this.tryEndTurn();
    });
    onAction(this, 'pause', () => this.player && this.togglePause());
    onAction(this, 'skipLine', () => this.player && this.hurryDialog());

    const { SLEEP, WAKE, SHUTDOWN } = Phaser.Scenes.Events;
    this.events.on(SLEEP, () => {
      sfx.hush();
      this.quieten(false); // the menu sounds as usual
      setOwnSide(null);
    });
    this.events.on(WAKE, () => this.comeBack());
    this.quieten(this.testing);
    // the browser's voices may load after the battle starts
    const stopVoices = onVoicesChanged(() => this.voiceLabel?.setText(inWords(this.voiceLabelText())));
    // Get crabby pressed during the player's turn brings a crab at once; otherwise at the start of the next turn. Each press, another crab
    this.crabViews = new Map();
    this.crabsCalled = 0;
    this.crabsDismissed = 0;
    this.speakingCrab = null;
    // Despawn crab: one fewer each press, the one still on its way first, and never fewer than none
    const stopDespawn = watchDespawn(() => {
      if (this.player || this.scene.isSleeping()) return; // pressed on the main menu, while this battle waits
      if (this.crabsCalled > 0) {
        this.crabsCalled--;
        this.popText(GAME_W / 2 - 120, MAP_Y + 40, 'Crab called off.', '#ffd84a');
        return;
      }
      if (liveCrabs(this.state).length - this.crabsDismissed <= 0) {
        this.popText(GAME_W / 2 - 120, MAP_Y + 40, 'There are no crabs to despawn.', '#ffd84a');
        return;
      }
      // a risen crab goes on the crabs' own turn, at the end of this side's, instead of acting
      this.crabsDismissed++;
      const n = this.crabsDismissed;
      this.popText(GAME_W / 2 - 160, MAP_Y + 40, n > 1 ? `${n} crabs will go home on their turn.` : 'A crab will go home on its turn.', '#ffd84a');
    }, () => !this.player && !this.scene.isSleeping() && !this.state.result && this.crabsCalled + liveCrabs(this.state).length - this.crabsDismissed > 0);
    const stopCrabby = watchCrabby(() => {
      if (this.player) return this.popText(GAME_W / 2 - 160, MAP_Y + 40, 'No crabs in a replay but those that came.', '#ffd84a');
      if (this.scene.isSleeping()) return; // pressed on the main menu, while this battle waits: it is left alone
      // no more than three at once; when one dies, another can come
      if (liveCrabs(this.state).length + this.crabsCalled >= MAX_CRABS) {
        this.popText(GAME_W / 2 - 160, MAP_Y + 40, `${MAX_CRABS} crabs at once is the most! Kill one first.`, '#ffd84a');
        return;
      }
      this.crabsCalled++;
      if (this.mode === 'over' || this.state.result) return;
      // it interrupts whatever is being said; a story takes up again where it stopped once the crabs are dead
      if (this.dialogResolve) {
        if (this.telling) this.holdStory([...(this.dialogLine ? [this.dialogLine] : []), ...this.dialogQueue]);
        this.dialogQueue = [];
        this.showNextLine();
      }
      if (['idle', 'selected', 'menu', 'targeting', 'endWarning'].includes(this.mode)) void this.summonCrab();
      // on the computer's turn it comes up between moves (runAI), and otherwise at the start of the next turn
    });
    this.events.once(SHUTDOWN, () => {
      stopVoices();
      stopCrabby();
      stopDespawn();
      sfx.hush();
      this.quieten(false);
      this.pace(false);
      this.events.off(SLEEP).off(WAKE);
      setOwnSide(null);
    });

    void this.opening();
  }

  // ---------------------------------------------------------------------------
  // Leaving for the main menu and coming back
  // ---------------------------------------------------------------------------

  /** What the main menu and the campaign screen say about a battle that is waiting. */
  get progress() {
    return { id: this.battleId, title: this.state.scenario.title, turn: this.turnLabel().toLowerCase(), campaign: this.campaign, plan: this.plan };
  }

  private askToLeave() {
    if (this.player) return this.leaveReplay();
    if (this.state.result || this.arena) return void this.scene.start('title'); // nothing left to come back to
    this.ask('Go back to the main menu?', this.state.scenario.tutorial ? 'The tutorial will wait for you until you start a battle or close the game.' : this.playOn ? 'It waits for you until you start another battle or close the game. A battle taken up in a replay is not saved.' : 'The battle is saved as you play. You can resume it from the main menu, today or another day, until you start another one.', 'Main menu', () => this.scene.switch('title'), 'Keep fighting', ['Start this battle over', () => this.askToRestart()]);
  }

  /** This battle from its beginning, or from where it was taken up in a replay. */
  private sameAgain = (): BattleOptions => ({ battle: this.battleId, mode: this.playMode, campaign: this.campaign, plan: this.plan, annihilation: this.annihilation, advanced: this.advanced, playOn: this.playOn ?? undefined });

  private askToRestart() {
    const again = this.sameAgain();
    this.ask('Start this battle over?', `It begins again ${this.playOn ? 'where you took it up in the replay' : 'at turn 1'}, and what has happened in it so far is lost.`, 'Start over', () => this.scene.restart(again));
  }

  /** End battle, in the options: give it up without a result, and go back to the screen it was chosen on. */
  private askToEnd() {
    if (this.player) return this.leaveReplay();
    const [scene, data, what] = this.state.scenario.tutorial
      ? ['title', undefined, 'You can start the tutorial again from the main menu.']
      : this.campaign
        ? ['campaign', { pick: this.battleId }, 'It will not count, and your campaign stays as it was. You can fight this battle again from the start.']
        : ['select', { battle: this.battleId }, 'It will not count, and you cannot come back to it.'];
    const end = () => {
      if (!this.playOn) putBattleAside(null);
      this.scene.start(scene, data);
    };
    if (this.state.result) return end();
    this.ask('End this battle?', what, 'End battle', end);
  }

  /** Stop everything and ask before leaving. */
  private ask(question: string, about: string, yes: string, leave: () => void, no = 'Keep fighting', also?: [label: string, act: () => void]) {
    if (this.leaving) return;
    this.tweens.pauseAll();
    this.time.paused = true;
    const layer = (this.leaving = this.add.container(0, 0).setDepth(250));
    const shade = this.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 0.55).setOrigin(0).setInteractive();
    shade.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => ev.stopPropagation());
    const w = 560;
    const h = also ? 280 : 220;
    const x = (GAME_W - w) / 2;
    const y = (GAME_H - h) / 2;
    const title = plaque(this, GAME_W / 2, y, question, 'brown', { size: 26, centered: true });
    const text = this.add
      .text(GAME_W / 2, y + 86, about, { ...lettering(17), color: INK, align: 'center', lineSpacing: 3 })
      .setOrigin(0.5)
      .setWordWrapWidth(w - 70);
    const stay = makeButton(this, x + 30, y + h - 70, 240, 48, no, () => this.stay(), { fontSize: 18 });
    const go = makeButton(this, x + w - 270, y + h - 70, 240, 48, yes, () => {
      this.stay();
      leave();
    }, { fontSize: 18 });
    layer.add([shade, dialogPanel(this, x, y, w, h), text, title, stay, go]);
    if (also) {
      const [label, act] = also;
      layer.add(makeButton(this, x + 30, y + h - 130, w - 60, 48, label, () => {
        this.stay();
        act();
      }, { fontSize: 18 }));
    }
  }

  /** Chamberlain singing, over his page. */
  private song: Phaser.GameObjects.Container | null = null;

  private hushSong() {
    this.song?.destroy();
    this.song = null;
    sfx.hush();
    this.playMusic();
  }

  /** Somebody's page from the People screen, over the battle, which waits until it is closed. */
  private showPage(who: Page) {
    if (isPerson(who)) return this.showPerson(who);
    if (this.leaving) return;
    sfx.play((s, t) => s.beep(t));
    this.tweens.pauseAll();
    this.time.paused = true;
    const on = { close: () => this.stay(), open: this.turnTo };
    this.leaving = (isFormation(who) ? formationCard(this, who, on, this.state.scenario) : placeCard(this, who, on)).setDepth(245);
  }

  /** The key to Show commander orders, over the battle, which waits until it is closed. */
  private showKey() {
    if (this.leaving) return;
    sfx.play((s, t) => s.beep(t));
    this.tweens.pauseAll();
    this.time.paused = true;
    this.leaving = ordersKey(this, () => this.stay()).setDepth(250);
  }

  /** A strategy's page, over the battle, which waits until it is closed. */
  private showStrategy(id: string) {
    if (this.leaving) return;
    sfx.play((s, t) => s.beep(t));
    this.tweens.pauseAll();
    this.time.paused = true;
    this.leaving = this.add.container(0, 0).once('destroy', () => this.scene.stop('strategyCard'));
    this.scene.launch('strategyCard', { id, close: () => this.stay() });
  }

  /** From a name on one page to its own, in place of it. */
  private turnTo = (who: Page) => {
    this.stay();
    this.showPage(who);
  };

  /** A commander's page on the People screen, or what this battle says of somebody who has none. */
  private pageOf(ch: Character): Person {
    return everyone().find((p) => p.character.id === ch.id) ?? { character: ch, tab: ch.side === 'neutral' ? 'people' : ch.side, years: '', wikipedia: null, about: [`${this.state.scenario.title}: ${ch.title}`], story: null };
  }

  private showPerson(p: Person) {
    if (this.leaving) return;
    sfx.play((s, t) => s.beep(t));
    this.tweens.pauseAll();
    this.time.paused = true;
    this.leaving = personCard(this, p, {
      close: () => this.stay(),
      open: this.turnTo,
      sing: () => (this.song = brevetSong(this, p.character, () => this.hushSong(), () => this.playMusic()).setDepth(246)),
    }).setDepth(245);
  }

  /** Flash the units of a commander who is pointed at in the side panel, or stop it. */
  private flashHis(units: Unit[]) {
    if (units.length) {
      this.flashUnits(units);
      this.hisFlash = this.unitFlash;
    } else if (this.hisFlash) {
      // whatever flashed before goes on, unless something else has taken its place
      if (this.hisFlash === this.unitFlash) this.flashUnits(this.steppedUnit() ? [this.steppedUnit()!] : this.keptUnits());
      this.hisFlash = null;
    }
  }

  /** A portrait in the side panel, its middle at (x, y), raised like a button: it opens the page of whoever it is. While it is pointed at, the unit that he is with flashes on the map. */
  private portraitButton(picture: Phaser.GameObjects.GameObject[], x: number, y: number, who: () => Person, unit?: () => Unit | undefined) {
    const [w, h] = [52, 64];
    const board = (piece: 'gold' | 'brown') => stretched(this, piece, x - w / 2, y - h / 2, w, h) ?? this.add.rectangle(x - w / 2, y - h / 2, w, h, piece === 'gold' ? 0xffd84a : 0x2f4f9e).setOrigin(0).setStrokeStyle(2, 0x101c44);
    const lit = board('gold').setVisible(false);
    const zone = this.add.zone(x, y, w, h).setInteractive({ useHandCursor: true }).setName('portrait button');
    const found = (on: boolean) => {
      lit.setVisible(on);
      const his = on ? unit?.() : undefined;
      this.flashHis(his ? [his] : []);
    };
    zone.on('pointerover', () => found(true)).on('pointerout', () => found(false));
    // the plate is cleared for another unit while the pointer is still on it
    zone.once('destroy', () => {
      if (this.hisFlash && this.hisFlash === this.unitFlash) this.flashUnits([]);
      this.hisFlash = null;
    });
    zone.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation(); // the unit stays selected
      this.showPerson(who());
    });
    this.infoPlate.add([this.add.rectangle(x - w / 2 + 3, y - h / 2 + 4, w, h, 0x000000, 0.35).setOrigin(0), board('brown'), lit, ...picture, zone]);
  }

  /** Whether the player may step back or forward in the battle now: to one with as many crabs alive, as a crab that died of it has said its last words, and stays dead. */
  private canGoTo(crabs: number | undefined): boolean {
    return crabs === liveCrabs(this.state).length && this.controllers[this.state.active] === 'human' && !this.leaving && !this.dialogResolve && ['idle', 'selected', 'group'].includes(this.mode);
  }

  private canUndo = () => this.canGoTo(this.undos.at(-1)?.crabs);
  private canRedo = () => {
    const to = this.redos.at(-1)?.state;
    return this.canGoTo(to && liveCrabs(to as GameState).length);
  };

  /** Keep the battle as it is, before an order or the end of a turn. There is nothing to redo any more. */
  private remember(of: Omit<Before, 'state' | 'crabs' | 'unwrite'> = {}) {
    this.undos.push({ ...of, state: momentOf(this.state), crabs: liveCrabs(this.state).length, unwrite: this.recorder?.mark() });
    this.redos = [];
  }

  /** Put the battle back to before the last order, or the last end of a turn. The dice go back with it, so it is no way to better luck. */
  private undo() {
    if (!this.canUndo()) return;
    const before = this.undos.pop()!;
    this.clearSelection();
    const state = momentOf(this.state);
    backTo(this.state, before.state);
    this.redos.push({ before, state, rewrite: before.unwrite?.() });
    this.showAnew();
    if (before.all) return this.chooseGroup(before.all);
    // it is the unit to give other orders to: chosen again, as the next unit is after an order
    const again = before.id && getNextUnit() && this.mode === 'idle' ? getUnit(this.state, before.id) : undefined;
    if (again && !again.acted && again.side === this.state.active) this.select(again);
  }

  /** Put back what the last Undo took away. */
  private redo() {
    if (!this.canRedo()) return;
    const { before, state, rewrite } = this.redos.pop()!;
    this.clearSelection();
    this.undos.push({ ...before, state: momentOf(this.state) });
    backTo(this.state, state);
    rewrite?.();
    this.showAnew();
  }

  /** Draw the battle as it is now, at another moment than it was. */
  private showAnew() {
    this.clearToll();
    this.skyNews = '';
    this.endWarning = [];
    this.planArrows.clear();
    this.repaintMap();
    this.rebuildUnits();
    this.refreshPanel();
    this.drawOverlay();
    this.keep();
  }

  /** Close the question and let the battle go on. */
  private stay() {
    if (this.song) return this.hushSong(); // back to the page it was sung from
    this.leaving?.destroy();
    this.leaving = null;
    this.tweens.resumeAll();
    this.time.paused = false;
  }

  /** Resumed from the main menu, where the player may have changed some settings. */
  private comeBack() {
    setOwnSide(this.ownSide);
    noteFact('resumed from the main menu');
    // the menu's screens may have gone to another era meanwhile
    enterEra(this.state.scenario.firstSide);
    crabOf(eraOf(this.battleId));
    this.playMusic();
    this.quieten(this.testing);
    this.voiceLabel?.setText(inWords(this.voiceLabelText()));
    this.lineMs = 0;
    this.repeatLine();
    this.freshLook();
  }

  // ---------------------------------------------------------------------------
  // Flow
  // ---------------------------------------------------------------------------

  /** This battle as it stands, to be saved; null once it is over, and for the tutorial. */
  get snapshot(): SavedBattle | null {
    const s = this.state;
    if (s.result || s.scenario.tutorial) return null;
    return JSON.parse(
      JSON.stringify({
        battle: this.battleId,
        mode: this.playMode,
        campaign: this.campaign,
        plan: this.plan,
        annihilation: this.annihilation,
        advanced: this.advanced,
        state: packState(s),
        notesSeen: [...this.notesSeen],
        replay: this.recorder?.replay,
        practice: this.practice || undefined,
      }),
    );
  }

  /** Save the battle in the browser, for whoever is playing, so that it can be resumed even after the page is closed. */
  private keep() {
    if (this.player || this.testing || this.playOn || this.arena) return;
    const now = this.snapshot;
    if (now) putBattleAside(now);
  }

  /** Put the saved battle's armies, turn and story so far in place of a fresh start. */
  private takeUp(saved: SavedBattle) {
    unpackState(this.state, saved.state);
    this.notesSeen = new Set(saved.notesSeen);
  }

  private async opening() {
    if (this.player && this.skip) {
      this.pace(false);
      return this.runReplay(this.player);
    }
    // a loaded battle goes on with the side whose turn it was
    if (this.restore || this.playOn) return this.beginTurn([]);
    if (this.arena) {
      await this.whilePaused(); // until Start battle
      return this.beginTurn([]);
    }
    const sides: Side[] = isSide(this.playMode) ? [this.playMode] : [...SIDES];
    if (!this.testing && !this.player) for (const s of sides) await this.showBriefing(s);
    if (this.film?.options.title) await this.filmTitle(this.film);
    if (this.film) this.film.rolling = this.film.options.from <= 1;
    await this.playEvents(fireEvents(this.state, 'start'));
    await this.beginTurn(fireEvents(this.state, 'turnStart'));
  }

  /** Whether somebody has said what is said once a battle at most (remarks.ts). */
  private remarked = false;

  private async beginTurn(events: ScenarioEvent[], arrived: Unit[] = []) {
    this.mode = 'busy';
    this.keep();
    if (this.film) {
      const { from, to } = this.film.options;
      if (this.state.turn > to) return void (this.film.over = true);
      this.film.rolling = this.state.turn >= from;
      this.updateEvalBar?.();
    }
    this.refreshPanel();
    const human = this.controllers[this.state.active] === 'human';
    if (human && this.held) {
      // it stays in the panel until the player points at something
      this.held = false;
      this.hover = null;
    }
    // in a balance test the computer's turns go as fast as they can, without a sound
    this.pace(this.testing && !human);
    this.hasten(!human);
    // a replay runs through the turns too fast for a drum or a bugle at each
    if (!this.player) sfx.play((s, t) => s.turn(t, human));
    if (weatherNow(this.state) === 'storm' && this.state.active === this.state.scenario.firstSide && !this.testing) this.lightning();
    if (human || !(this.testing || this.instant())) await this.banner();
    if (arrived.length && !this.player) sfx.play((s, t) => s.reinforcements(t));
    for (const u of arrived) {
      const v = this.views.get(u.id);
      if (v) this.tweens.add({ targets: v, scale: { from: 1.6, to: 1 }, duration: 500, ease: 'Back.Out' });
    }
    if (arrived.length) {
      const who = arrived.length > 2 ? `${arrived.length} ${sideIn(this.state.scenario, arrived[0].side).name} units` : arrived.map((u) => u.name).join(' and ');
      this.state.log.push(`${who} arrive${arrived.length === 1 ? 's' : ''} on the field.`);
      this.refreshPanel();
    }
    await this.playEvents(events);
    if (this.state.result) return this.gameOver();
    const remarked = this.remarked || this.arena ? null : remark(this.state);
    if (remarked) {
      this.remarked = true;
      await this.playStory([remarked]);
    }
    await this.summonCrab();
    if (!this.arena) await this.commanderQuip(this.state.active, 0.5); // with crabs about, a commander often has a word to say
    if (this.controllers[this.state.active] === 'ai') {
      await this.runAI();
    } else {
      this.zoom.comeBack();
      this.hearScouts();
      await this.showLesson();
      this.mode = 'idle';
      this.refreshPanel();
      this.drawOverlay();
      this.showToll();
      this.keep();
    }
  }

  /** The player's army as it was when the computer's turn began, and the marks of what that cost it, until a unit is sent somewhere. */
  private mustered: Muster | null = null;
  private tollMarks: Phaser.GameObjects.Container | null = null;

  private showToll() {
    this.clearToll();
    const marks = this.mustered ? toll(this.mustered, this.state) : [];
    this.mustered = null;
    if (!marks.length) return;
    // over the units and the scouts' arrows, and under the ! of those still to act
    this.tollMarks = this.add.container(0, 0).setDepth(6.1);
    this.markLayer.setDepth(6.2);
    for (const { x, y, lost } of marks) {
      // a number has room between the ! of its unit and that of the next one, and the word before that of the next
      const [cx, cy] = [centerX(x) - (lost === null ? 6 : 3), tileY(y) - 1];
      const words = this.add.text(cx, cy, lost === null ? 'Lost' : `−${lost}`, { ...lettering(15, 'bold'), color: '#fff8e0' }).setOrigin(0.5);
      const w = words.width + 12;
      const g = this.add.graphics();
      if (lost === null) {
        const [mx, my, r] = [centerX(x), centerY(y), 13];
        for (const [t, color] of [[8, 0x101c44], [4, 0xe0432e]]) g.lineStyle(t, color, 1).lineBetween(mx - r, my - r, mx + r, my + r).lineBetween(mx + r, my - r, mx - r, my + r);
      }
      g.fillStyle(0x101c44, 1).fillRoundedRect(cx - w / 2 - 2, cy - 11, w + 4, 22, 5);
      g.fillStyle(0xb01c10, 1).fillRoundedRect(cx - w / 2, cy - 9, w, 18, 4);
      const mark = this.add.container(0, 0, [g, words]).setName(key(x, y));
      this.tollMarks.add(mark);
      // an enemy may stand where a unit was lost: seen at once, and then slowly gone
      if (lost === null) this.tweens.add({ targets: mark, alpha: 0, delay: 1000, duration: 7000 });
    }
  }

  private clearToll() {
    if (this.tollMarks) this.tweens.killTweensOf(this.tollMarks.list);
    this.tollMarks?.destroy();
    this.tollMarks = null;
    this.markLayer.setDepth(0);
  }

  // --- tutorial ---

  private get lesson(): TutorialStep | null {
    if (crabAlive(this.state)) return null; // the lesson waits for the crab
    return this.state.scenario.tutorial?.steps[this.step] ?? null;
  }

  /** The unit task the player is on, if this is a tutorial step about a unit. */
  private get unitTask() {
    const task = this.lesson?.task;
    return task && 'unit' in task ? task : null;
  }

  /** The enemy unit to click on, if this is a tutorial step about looking at one. */
  private get lookTask(): string | null {
    const task = this.lesson?.task;
    return task && 'look' in task ? task.look : null;
  }

  /** Whether the current step can no longer be done: its unit, or the enemy it is about, is gone. */
  private lessonMoot(): boolean {
    const t = this.unitTask;
    if (t) return !getUnit(this.state, t.unit) || (!!t.target && !getUnit(this.state, t.target));
    const look = this.lookTask;
    return !!look && !getUnit(this.state, look);
  }

  /** Explain the current step, then leave its instructions in the side panel. */
  private async showLesson() {
    const steps = this.state.scenario.tutorial?.steps;
    this.skipMoot(); // e.g. its unit was lost in the enemy's turn
    if (!steps || !this.lesson) return;
    this.refreshLessons();
    const hint = this.hintPanel();
    hint.setText('');
    this.lessonG!.clear();
    await this.showRouts(this.lesson.routs ?? []);
    await this.playDialog(this.lesson.lines);
    hint.setText(inWords(`Step ${this.step + 1} of ${steps.length}\n${this.lesson.hint}`));
  }

  /** A step may begin with the enemy running, as units do that are routed in a battle. */
  private async showRouts(ids: string[]) {
    const left = ids.map((id) => getUnit(this.state, id)).filter((u): u is Unit => !!u);
    if (!left.length) return;
    for (const u of left) runs(this.state, u);
    this.rebuildUnits();
    for (const u of left) this.popText(centerX(u.x), centerY(u.y) - 30, 'Routed!', '#ffd9a0');
    await this.wait(900);
  }

  /** The tutorial's instructions box in the side panel, made the first time it is needed. */
  private hintPanel(): Phaser.GameObjects.Text {
    if (!this.hintText) {
      const x = PANEL_X + 6;
      const y = MAP_Y + 436;
      const h = GAME_H - 76 - y;
      panel(this, x, y, PANEL_W - 12, h, 1, true).setDepth(30);
      this.hintText = this.add.text(x + 14, y + 12, '', { ...lettering(16), color: INK, lineSpacing: 3 }).setWordWrapWidth(PANEL_W - 40).setDepth(31);
      this.lessonG = this.add.graphics().setDepth(20);
      breathe(this, this.lessonG);
    }
    return this.hintText;
  }

  /** Go on to the next step, or finish the lesson after the last one. */
  private async nextLesson() {
    this.step++;
    this.skipMoot(); // e.g. its target is already beaten
    this.refreshLessons();
    if (this.lesson) return this.showLesson();
    await this.lessonOver();
  }

  private lessonOver() {
    this.hintText?.setText('');
    this.state.result = { winner: this.state.active, reason: 'lesson', detail: 'You know what it takes to lead an army into its first battle.' };
    return this.gameOver();
  }

  /** Pass over steps that can no longer be done. */
  private skipMoot() {
    while (this.lesson && this.lessonMoot()) this.lessonSkipped.add(this.step++);
  }

  /** The list of lessons, where a battle has its objectives: ticked off when done, with a scrollbar when they don't all fit. */
  private buildLessonRows(x: number, y: number, w: number) {
    const steps = this.state.scenario.tutorial?.steps;
    if (!steps) return;
    const n = Math.min(LESSONS_SHOWN, steps.length);
    const h = n * LESSON_H;
    const barred = steps.length > n;
    this.lessonRows = Array.from({ length: n }, (_, i) => this.add.text(x, y + i * LESSON_H, '', { ...lettering(13), color: INK }).setFixedSize(w - (barred ? 28 : 0), LESSON_H));
    if (!barred) return;
    this.lessonBar = makeScrollbar(this, x + w - 22, y - 2, h, {
      total: steps.length,
      visible: n,
      slim: true,
      drag: w - 22,
      onScroll: (row) => {
        this.lessonTop = row;
        this.drawLessonRows();
      },
      paused: () => !!this.dialogResolve,
    });
  }

  /** Update the list, and bring the current lesson into view when it has changed. */
  private refreshLessons() {
    if (!this.lessonRows.length) return;
    if (this.step !== this.lessonSeen) {
      this.lessonSeen = this.step;
      this.lessonBar?.scrollTo(Math.max(0, this.step - 2)); // with the last two done above it
    }
    this.drawLessonRows();
  }

  private drawLessonRows() {
    const steps = this.state.scenario.tutorial!.steps;
    this.lessonRows.forEach((row, k) => {
      const i = this.lessonTop + k;
      const now = i === this.step;
      const mark = this.lessonSkipped.has(i) ? '–' : i < this.step ? '✓' : now ? '►' : '○';
      row.setText(`${mark} ${i + 1}. ${steps[i].title}`).setColor(now ? '#b4500a' : i < this.step ? '#3f6b2a' : INK).setFontStyle(now ? 'bold' : '');
    });
  }

  /** Remind a player who clicked something else where to look. */
  private nudge(p: Point) {
    this.show([p], 2);
    this.popText(centerX(p.x), centerY(p.y), this.unitTask || this.lookTask ? 'Follow the gold outline' : 'Press End Turn', '#ffd84a');
  }

  private lessonSpot = '';
  /** The tile outlined in gold now. */
  private lessonPoint: Point | null = null;
  /** The units the warning at the end of the turn is about. */
  private warned: Unit[] = [];

  /** Gold outlines around what to click next. */
  private drawLesson() {
    const g = this.lessonG;
    if (!g) return;
    g.clear();
    this.lessonPoint = null;
    if (!this.lesson || this.dialogResolve || !['idle', 'selected', 'targeting'].includes(this.mode)) return;
    const outline = (x: number, y: number, w: number, h: number) => {
      g.lineStyle(7, 0x101c44, 0.9).strokeRoundedRect(x - 1, y - 1, w + 2, h + 2, 7);
      g.lineStyle(4, 0xffd84a, 1).strokeRoundedRect(x - 1, y - 1, w + 2, h + 2, 7);
    };
    const look = this.lookTask && getUnit(this.state, this.lookTask);
    /** Outline a tile, and the first time, bring it into view on a phone. */
    const point = (p: Point) => {
      outline(tileX(p.x), tileY(p.y), TILE, TILE);
      this.lessonPoint = { x: p.x, y: p.y };
      const spot = `${this.step} ${this.mode} ${p.x},${p.y}`;
      if (spot !== this.lessonSpot) this.phone?.revealTiles([p], 2, true);
      this.lessonSpot = spot;
    };
    if (look) return point(look);
    const task = this.unitTask;
    if (!task) return outline(PANEL_X + 14, GAME_H - 70, PANEL_W - 146, 46);
    const at = this.mode === 'targeting' ? (task.at ?? getUnit(this.state, task.target ?? '')) : this.mode === 'selected' ? task.march ?? task.to : getUnit(this.state, task.unit);
    if (at) point(at);
  }

  /** The enemy's next scripted action in a tutorial, skipping any that can't be done. */
  private nextScriptedAction(done: Set<string>): UnitAction | null {
    for (const a of this.state.scenario.tutorial!.enemy[this.state.turn] ?? []) {
      const unit = getUnit(this.state, a.unitId);
      if (done.has(a.unitId) || !unit) continue;
      done.add(a.unitId);
      if (!reachableTiles(this.state, unit).has(key(a.to.x, a.to.y))) continue;
      const moved = { ...unit, x: a.to.x, y: a.to.y, moved: a.to.x !== unit.x || a.to.y !== unit.y };
      const hit = targetsFrom(this.state, moved, a.to).find((t) => t.id === a.targetId);
      return { unitId: unit.id, to: a.to, then: hit ? 'attack' : 'wait', targetId: hit?.id };
    }
    return null;
  }

  private canEndTurn(): boolean {
    if (this.arena) return false;
    if (this.player || this.canPause) return this.mode !== 'over'; // the button pauses a replay, and a watched battle
    return !this.leaving && this.controllers[this.state.active] === 'human' && ['idle', 'selected', 'group', 'endWarning'].includes(this.mode);
  }

  /** End the turn, but warn first if units can still act. Asking again goes ahead. */
  private tryEndTurn() {
    if (this.player || this.canPause) return this.togglePause();
    if (!this.canEndTurn()) return;
    if (this.unitTask) return this.nudge(this.unitTask.to);
    const look = this.lookTask && getUnit(this.state, this.lookTask);
    if (look) return this.nudge(look);
    const confirmed = this.mode === 'endWarning';
    this.closeEndWarning();
    this.clearSelection();
    // a lesson that asks for it has explained the warning on the first turn
    const ready = confirmed || (this.lesson && this.state.turn > 1) ? [] : this.unitsAbleToAct();
    if (ready.length) return this.openEndWarning(ready);
    this.zoom.remember();
    void this.advanceTurn();
  }

  /** The active side's units that could still move, attack or capture. */
  private unitsAbleToAct(): Unit[] {
    return this.state.units.filter(
      (u) =>
        awaitsOrders(this.state, u) &&
        (reachableTiles(this.state, u).size > 1 || targetsFrom(this.state, u, u).length > 0 || canCapture(this.state, u) || canHitCrab(this.state, u, u, attackRange(this.state, u, u), canFireFrom(u, u))),
    );
  }

  private openEndWarning(ready: Unit[]) {
    this.mode = 'endWarning';
    this.warned = ready;
    if (!this.alerted) {
      this.alerted = true;
      this.rebuildUnits();
    }
    this.refreshPanel();

    // under the soldiers, so that they and their pins stay in full view
    const g = this.add.graphics();
    this.unitLayer.addAt(g, 0);
    for (const u of ready) {
      const x = tileX(u.x);
      const y = tileY(u.y);
      g.fillStyle(0xffd21f, 0.75).fillRoundedRect(x, y, TILE, TILE, 6);
      g.lineStyle(8, 0x101c44, 1).strokeRoundedRect(x, y, TILE, TILE, 6);
      g.lineStyle(4, 0xffd21f, 1).strokeRoundedRect(x, y, TILE, TILE, 6);
    }

    // Over the lower side panel, so it never hides a highlighted unit.
    const x = PANEL_X;
    const y = GAME_H - 218;
    const w = PANEL_W;
    const h = 210;
    const layer = this.add.container(0, 0).setDepth(70);
    // a phone shows this part of the screen as a card: nothing of the panel behind it at its corners
    if (this.phone.active) layer.add(this.add.rectangle(x, y - 16, w, h + 24, EDGE).setOrigin(0));
    // keeps clicks from reaching the buttons underneath
    layer.add(this.add.rectangle(x, y, w, h, 0x000000, 0).setOrigin(0).setInteractive());
    layer.add(dialogPanel(this, x, y, w, h));
    layer.add(plaque(this, x + w / 2, y, canStillAct(ready.length), 'gold', { size: 18, centered: true }));
    layer.add(
      this.add
        .text(x + w / 2, y + 56, inWords('Highlighted on the map. Click one to\ngive it orders, or end the turn anyway.'), { ...lettering(14), color: INK, align: 'center' })
        .setOrigin(0.5),
    );
    layer.add(makeButton(this, x + 24, y + 94, w - 48, 44, inWords('End turn anyway ({endTurn})'), () => this.tryEndTurn()));
    // sits where End Turn was, so a double click doesn't end the turn
    layer.add(makeButton(this, x + 24, y + 148, w - 48, 40, inWords('Keep playing ({back})'), () => this.cancel()));
    this.endWarning = [g, layer];
  }

  private closeEndWarning() {
    if (this.mode !== 'endWarning') return;
    for (const o of this.endWarning) {
      this.tweens.killTweensOf(o);
      o.destroy();
    }
    this.endWarning = [];
    this.mode = 'idle';
    this.refreshPanel();
  }

  private async advanceTurn() {
    this.alerted = false;
    this.clearToll();
    if (!this.held) this.forgetStep();
    this.mode = 'busy';
    if (this.controllers[this.state.active] === 'human' && !this.state.scenario.tutorial && !this.player && !this.testing) this.remember();
    this.planArrows.clear();
    if (this.lesson && this.controllers[this.state.active] === 'human') {
      this.step++;
      this.lessonG?.clear();
      if (!this.lesson) {
        // the last step was to end the turn: nobody moves any more, and the day does not run out
        this.refreshLessons();
        return this.lessonOver();
      }
      this.hintText?.setText('Watch what the enemy does.');
    }
    await this.runMarches();
    this.hasten(false);
    if (this.ended()) return;
    if (this.state.result) return this.gameOver();
    if (this.player) this.crabsDismissed = this.player.ahead('d');
    await this.dismissCrabs(); // the crabs' turn: those sent home go first, and the rest act
    if (crabAlive(this.state)) await this.crabActs();
    this.player?.passCrabs(this.state);
    if (this.crabTriumphs()) return this.crabVictory();
    const { active } = this.state;
    if (!this.lesson && !this.player && this.controllers[active] === 'human' && this.controllers[otherSide(active)] === 'ai') this.mustered = muster(this.state, active);
    const info = this.doStep('e', () => endTurn(this.state));
    if (info.scorched?.length) await this.showBurns(info.scorched);
    this.skyNews = info.weather ?? '';
    this.repaintMap(); // what has burnt down
    for (const m of info.marched ?? []) await this.animatePath(m.id, m.path); // those the battle sent away go, before everyone is drawn where they now stand
    this.rebuildUnits();
    for (const p of info.spread ?? []) this.popText(centerX(p.x), centerY(p.y) - 10, 'Fire!', '#ff8c42');
    for (const p of info.gaveUp ?? []) this.popText(centerX(p.x), centerY(p.y) - 30, 'Surrenders!', '#ffd9a0');
    for (const f of info.fled ?? []) this.popText(centerX(f.from.x), centerY(f.from.y) - 30, 'Runs!', '#ffd9a0');
    await this.seenToGo(info.fled ?? []);
    for (const m of info.minds ?? [])
      for (const u of m.units.map((id) => getUnit(this.state, id))) if (u) this.popText(centerX(u.x), centerY(u.y) - 30, m.over ? 'Changes sides!' : 'Joins in!', '#ffe9a0');
    for (const id of info.rallied ?? []) {
      const u = getUnit(this.state, id);
      if (u) this.popText(centerX(u.x), centerY(u.y) - 30, 'Rallied!', '#c8f0a8');
    }
    this.refreshPanel();
    if (this.state.result) return this.gameOver();
    await this.beginTurn(info.events, info.arrived);
  }

  /** Do something that changes the battle: written down for a replay or, in one, made to end as it did then. */
  private doStep<T>(kind: StepKind, act: () => T, action?: UnitAction): T {
    if (this.player) return this.player.run(this.state, kind, act);
    const before = action && structuredClone(action);
    const out = act();
    if (!before || (out as { ok?: boolean }).ok) this.recorder?.note(this.state, kind, before);
    return out;
  }

  /** The battle is over: keep its replay. */
  private keepRecord() {
    const replay = this.recorder?.finish(this.state.result, Date.now());
    if (replay) keepReplay(replay);
  }

  /** The replay is being made into a video: nothing but the video's own settings counts, and nobody can touch it. */
  private startFilm(film: Film) {
    const before = { speed: this.speed, talk: this.replayTalk, orders: this.replayOrders };
    this.speed = film.options.speed;
    this.replayTalk = film.options.dialog;
    this.replayOrders = film.options.orders;
    // the engine measures tweens by the real clock, but a video has its own
    const tweens = this.tweens as unknown as { getDelta?: () => number };
    tweens.getDelta = () => film.step;
    this.input.enabled = false;
    if (this.input.keyboard) this.input.keyboard.enabled = false;
    film.progress = () => (this.player ? this.player.at / Math.max(1, this.player.replay.steps.length) : 0);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.speed = before.speed;
      this.replayTalk = before.talk;
      this.replayOrders = before.orders;
      delete tweens.getDelta;
      this.input.enabled = true;
      if (this.input.keyboard) this.input.keyboard.enabled = true;
      this.film = null;
    });
  }

  /** The card a video opens with. */
  private async filmTitle(film: Film) {
    const { scenario } = this.state;
    const { replay } = this.player!;
    const x = film.middle;
    const layer = this.add.container(0, 0).setDepth(200);
    layer.add(this.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 0.6).setOrigin(0));
    const w = 700;
    const h = 200;
    const y = (GAME_H - h) / 2;
    layer.add(dialogPanel(this, x - w / 2, y, w, h));
    layer.add(plaque(this, x, y, scenario.title, 'brown', { size: 40, centered: true, max: w - 40 }));
    const led = isSide(replay.mode) ? `Fought as the ${sideIn(this.state.scenario, replay.mode).name}` : replay.mode === 'hotseat' ? 'Fought by two players' : 'Fought by the computer';
    const turns = film.options.from > 1 ? `\nFrom turn ${film.options.from}` : '';
    layer.add(this.add.text(x, y + h / 2 + 12, `${scenario.date}\n${led}${turns}`, { ...lettering(26), color: INK, align: 'center', lineSpacing: 6 }).setOrigin(0.5));
    await this.wait(3500);
    layer.destroy(true);
  }

  /** The moves of a replay, up to the end of the turn. */
  private async runReplay(player: Player) {
    this.mode = 'busy';
    this.refreshPanel();
    for (;;) {
      if (this.ended() || this.film?.over) return;
      await this.whilePaused();
      this.showOrders(); // as he gave them for the move that comes now
      const { next, action, at } = player;
      if (!next) return this.replayOver();
      if (next === 'c') {
        this.crabsCalled = 1;
        await this.summonCrab();
      } else if (action) await this.execute(action, true);
      else return this.advanceTurn();
      if (this.ended()) return;
      if (player.at === at) player.run(this.state, next, () => undefined); // it could not be done by today's rules
      await this.wait(AI_PAUSE);
    }
  }

  /** Along the foot of the map in a replay. */
  private playBar: PlayBar | null = null;
  /** The step this replay was started at. */
  private skip = 0;

  /** What the bar of a replay shows, and does: the battle is set up anew at the step it goes to, whatever is going on now. */
  private played() {
    const { replay } = this.player!;
    return {
      at: () => this.player!.at,
      steps: replay.steps.length,
      turns: turnsOf(replay),
      tell: (step: number) => {
        const first = this.state.scenario.firstSide;
        return `Turn ${turnAt(turnsOf(replay), step)}\n${bareSideIn(this.state.scenario, firstMoves(replay, step) ? first : otherSide(first))} to move`;
      },
      seek: (skip: number) => void this.scene.restart({ replay, from: this.from, skip, paused: this.paused } satisfies BattleOptions),
    };
  }

  /** Whether this is a battle between two computers, which can be paused as a replay can. */
  private get canPause(): boolean {
    return this.playMode === 'watch' && !this.player && !this.film && !this.arena && !this.testing && !this.leaving && this.mode !== 'over';
  }

  /** Between two moves: goes on at once, or once Play is pressed. */
  private async whilePaused() {
    if (this.paused) await new Promise<void>((go) => (this.goOn = go));
  }

  private togglePause() {
    if ((!this.player && !this.canPause) || this.mode === 'over') return;
    this.paused = !this.paused;
    if (this.player) this.showReplayButtons();
    else this.showPauseButton();
    if (this.paused) return;
    this.goOn?.();
    this.goOn = null;
  }

  private faster() {
    this.speed = SPEEDS[(SPEEDS.indexOf(this.speed) + 1) % SPEEDS.length];
    this.pace(false);
    this.showReplayButtons();
  }

  /** The Dialog button of a replay: with it off, a conversation going on is dropped (update). */
  private toggleTalk() {
    this.replayTalk = !this.replayTalk;
  }

  private ordersOn = () => this.replayOrders ?? (this.arena ? getArenaOrders() : getCommanderOrders());

  /** Whether it may be seen that this unit is about to give ground on purpose: whoever leads it knows, and everybody with the commander orders shown. */
  private tells = (u: Unit): boolean => this.ordersOn() || u.side === (this.reader ?? (this.playMode === 'watch' ? null : this.state.active));

  /** The battle log, without what the player is not to know (ruse.ts). */
  private shownLog(): string[] {
    const { log } = this.state;
    return this.ordersOn() ? log : withoutRuse(log, (name) => this.state.units.some((u) => u.name === name && this.tells(u)));
  }

  /** The Orders button of a replay, if there are any in it. */
  private toggleOrders() {
    this.replayOrders = !this.ordersOn();
    if (this.replayOrders) setOrdersOpen(true);
    this.rebuildUnits(); // (who is ready to give ground is marked with them on only)
    this.showOrders();
    this.showReplayButtons();
  }

  /** Replay from here: the battle is taken up as it stands now, and played on. */
  private askToPlayOn() {
    if (!this.player || this.mode === 'over') return;
    const { replay, at } = this.player;
    const as = (side: Side) => () => this.scene.restart({ battle: replay.battle, mode: side, annihilation: replay.annihilation, advanced: replay.advanced, playOn: { replay, at, side } } satisfies BattleOptions);
    const [own, other] = [this.ownSide, otherSide(this.ownSide)];
    const label = (s: Side) => `Play the ${sideIn(this.state.scenario, s).heads}`;
    this.ask('Replay from here?', `You take over in turn ${this.state.turn}, against the computer. The replay stays as it is, and there is no medal for a win.`, label(other), as(other), 'Keep watching', [label(own), as(own)]); // the wide button is the side the player had
  }

  private leaveReplay() {
    this.scene.start(this.from.scene, this.from.data);
  }

  /** Under the side panel in a replay, where End Turn is in a battle. */
  private replayButtons: Button[] = [];
  private showReplayButtons() {
    for (const b of this.replayButtons) b.destroy();
    const orders = !!this.player?.replay.orders;
    // the speed needs the least room
    const all = PANEL_W - 28;
    const wide = orders ? [66, 40, 66, 66] : [1, 1, 1].map(() => (all - 16) / 3);
    const k = (all - 8 * (wide.length - 1)) / wide.reduce((a, b) => a + b);
    const button = (i: number, label: string, go: () => void, look?: 'gold') => makeButton(this, PANEL_X + 14 + wide.slice(0, i).reduce((a, b) => a + b * k + 8, 0), GAME_H - 70, wide[i] * k, 46, label, go, { fontSize: 16, look });
    if (this.film) return;
    // (nobody takes over an army in the arena)
    const here = this.ofArena ? [] : [makeButton(this, PANEL_X + 14, GAME_H - 70 - STEPPER, all, 32, 'Replay from here', () => this.askToPlayOn(), { fontSize: 16 })];
    this.replayButtons = [...here, button(0, this.paused ? 'Play' : 'Pause', () => this.togglePause()), button(1, `${this.speed}x`, () => this.faster()), ...(orders ? [button(2, 'Orders', () => this.toggleOrders(), this.ordersOn() ? 'gold' : undefined)] : []), button(orders ? 3 : 2, 'Leave', () => this.leaveReplay())];
  }

  /** In a battle between two computers, in the place of End Turn and Undo, which nobody there needs. */
  private pauseBtn: Button | null = null;
  private showPauseButton() {
    this.pauseBtn?.destroy();
    this.endTurnBtn.setVisible(false);
    if (this.arena) return this.arenaButtons?.draw(); // it has a row of its own
    this.pauseBtn = makeButton(this, PANEL_X + 14, GAME_H - 70, PANEL_W - 28, 46, this.paused ? 'Play' : 'Pause', () => this.togglePause(), { fontSize: 20, look: this.paused ? 'gold' : undefined });
  }

  /** The end of a replay: how it came out, and what next. */
  private async replayOver() {
    if (this.mode === 'over' || !this.player) return;
    this.mode = 'over';
    this.pace(false);
    this.refreshPanel();
    const { replay } = this.player;
    const res = replay.result;
    if (res) await this.playStory(endingOf(this.state, res.winner));
    const layer = this.add.container(0, 0).setDepth(200);
    layer.add(this.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 0.55).setOrigin(0).setInteractive());
    const w = this.film ? 640 : 780;
    const h = this.film ? 170 : 356;
    if (!this.film) layer.setData(ROOM, { w: w + 24, h: h + 60 });
    const middle = this.film?.middle ?? GAME_W / 2;
    const x = middle - w / 2;
    const y = (GAME_H - h) / 2;
    layer.add(dialogPanel(this, x, y, w, h));
    const headline = res ? `${sideIn(this.state.scenario, res.winner).name.toUpperCase()} ${replay.arena ? 'WINS' : 'VICTORY'}` : replay.crab ? 'CRAB VICTORY' : 'END OF THE REPLAY';
    layer.add(plaque(this, middle, y, headline, res ? (SIDE[res.winner].look) : 'brown', { size: 32, centered: true }));
    const says = res ? `${sideIn(this.state.scenario, res.winner).name} ${replay.arena ? 'wins' : 'victory'} on turn ${replay.turn}. ${inTime(res.detail)}` : replay.crab ? `The giant crab beat everybody on turn ${replay.turn}.` : `The battle was not over yet on turn ${replay.turn}.`;
    layer.add(this.add.text(middle, y + 48, says, { ...lettering(20), color: INK, align: 'center', lineSpacing: 3 }).setOrigin(0.5, 0).setWordWrapWidth(w - 70));
    if (this.film) {
      const { film } = this;
      await this.wait(5000);
      if (film.options.summary) {
        layer.destroy(true);
        film.wide = true;
        void showSummary(this, this.state, false);
        await this.wait(9000);
      }
      film.over = true;
      return;
    }
    this.showCost(layer, x + 130, y + h - 122, w - 260);
    // in one row, high enough for a finger, and the last one wider for its longer name
    const bw = 212;
    const button = (i: number, text: string, press: () => void, look?: 'gold') => layer.add(makeButton(this, x + 30 + i * (bw + 14), y + h - 98, i < 2 ? bw : w - 60 - 2 * (bw + 14), 68, text, press, { fontSize: 22, look }));
    button(0, 'Watch again', () => this.scene.restart({ replay, from: this.from } satisfies BattleOptions));
    button(1, 'Battle summary', () => void showSummary(this, this.state));
    button(2, this.from.label, () => this.leaveReplay(), 'gold');
  }

  private async runAI() {
    if (this.player) return this.runReplay(this.player);
    this.mode = 'busy';
    this.refreshPanel();
    this.state.asOrdered = getHistorical() || undefined;
    const scripted = new Set<string>();
    if (!this.state.scenario.tutorial && !this.replaying()) settleDesign(this.state);
    for (;;) {
      this.showOrders(); // again after every move: the units are elsewhere, and an objective may have fallen
      await this.whilePaused();
      if (this.ended()) return; // the crabs have won
      if (this.state.result) return this.gameOver();
      if (this.crabsCalled) {
        await this.summonCrab(); // Get crabby was pressed while the computer moved
        continue; // the crab changes what the computer will do
      }
      const action = this.state.scenario.tutorial && !crabAlive(this.state)
        ? this.nextScriptedAction(scripted)
        : this.replaying()
          ? nextHistoricalAction(this.state)
          : nextAIAction(this.state);
      if (this.arena && this.usedAt !== (this.usedAt = `${this.state.turn} ${this.state.active}`)) noteUsed(this.used, this.state);
      if (!action) break;
      this.hasten(true); // each time, for a crab came up at the usual speed, and the player may choose another
      await this.playNote(action.unitId);
      await this.execute(action, true);
      if (this.ended()) return;
      await this.wait(AI_PAUSE);
    }
    const surrender = this.replaying() && historicalEnding(this.state);
    if (surrender) {
      this.state.result = surrender;
      return this.gameOver();
    }
    await this.wait(300);
    await this.advanceTurn();
  }

  /** Watching in historical mode: both armies follow their real movements, and fight on by themselves if the battle outlasts the real one. */
  private replaying(): boolean {
    return !this.player && this.playMode === 'watch' && getHistorical() && this.state.turn <= (this.state.scenario.history?.times.length ?? 0);
  }

  /** Before a unit moves, say what it was really doing. Each note is shown once. */
  private async playNote(unitId: string) {
    if (getSkipNotes() || this.testing || this.crabsCalled || crabAlive(this.state)) return; // the crab has the floor
    const unit = getUnit(this.state, unitId);
    const move = this.replaying() && unit ? historicalMove(this.state, unit) : null;
    if (!unit || !move) return;
    const id = `${unit.id}@${move.step.turn}`;
    if (this.notesSeen.has(id)) return;
    this.notesSeen.add(id);
    this.historyLayer = this.add.container(0, 0).setDepth(30);
    this.drawRoute(this.historyLayer, unit, move);
    this.note = { unit, move };
    await this.playDialog([{ speaker: 'history', text: move.step.note }]);
    this.note = null;
    this.clearHistory();
  }

  /** Slanting rain, over the units but not in the way of the mouse. */
  private makeWeather() {
    const { width, height } = this.state.scenario;
    if (!this.textures.exists('rain')) {
      const g = this.make.graphics({}, false);
      g.fillStyle(0xcfe0f0, 0.55);
      // short steps of pixels, down and to the left, like the rest of the drawing
      for (const [x, y, n] of [[20, 6, 4], [70, 30, 5], [112, 12, 4], [44, 62, 5], [96, 78, 4], [14, 100, 4], [66, 108, 4]]) {
        for (let i = 0; i < n; i++) g.fillRect(x - i * 2, y + i * 4, 2, 4);
      }
      g.generateTexture('rain', 128, 128);
      g.destroy();
    }
    // flakes far off, small and slow, and near ones, larger and faster
    for (const [key, n, least, seed] of [['snow far', 60, 2, 7], ['snow near', 22, 4, 31]] as const) {
      if (this.textures.exists(key)) continue;
      const g = this.make.graphics({}, false);
      for (let i = 0; i < n; i++) {
        // strewn evenly, but in no rows (the R2 sequence)
        const x = Math.floor((((i + seed) * 0.7549) % 1) * 250);
        const y = Math.floor((((i + seed) * 0.5698) % 1) * 250);
        const size = least + (i % 3 ? 0 : 1);
        g.fillStyle(0xffffff, 0.95).fillRect(x, y, size, size);
      }
      g.generateTexture(key, 256, 256);
      g.destroy();
    }
    const over = (key: string, fall: { x: number; y: number }, duration: number) => {
      const t = this.add.tileSprite(MAP_X, MAP_Y, width * TILE, height * TILE, key).setOrigin(0).setDepth(5).setVisible(false);
      this.tweens.add({ targets: t, tilePositionX: { from: 0, to: fall.x }, tilePositionY: { from: 0, to: fall.y }, duration, repeat: -1 });
      return t;
    };
    this.rain = over('rain', { x: 128, y: -256 }, 620);
    this.torrent = over('rain', { x: 256, y: -384 }, 560); // over the other, when it pours
    this.snowfall = [over('snow far', { x: 256, y: -512 }, 16000), over('snow near', { x: 256, y: -768 }, 13000)];
    // where the battle begins in a fog of its own, the veil over it is already drawn (darken)
    this.fog = makeFog(this, MAP_X, MAP_Y, width * TILE, height * TILE, this.state.scenario.dark?.fog ? 0 : 0.3);
  }

  /** The sky grows a little lighter and dark again, slowly, since real lightning would hurt some people's eyes. The thunder comes after it. */
  private lightning() {
    const { width, height } = this.state.scenario;
    const flash = this.add.rectangle(MAP_X, MAP_Y, width * TILE, height * TILE, 0xe8f0ff).setOrigin(0).setDepth(5).setAlpha(0);
    this.tweens.add({ targets: flash, alpha: { from: 0, to: 0.16 }, duration: 700, yoyo: true, ease: 'Sine.InOut', onComplete: () => flash.destroy() });
    sfx.play((s, t) => s.thunder(t + 0.5));
  }

  /** The edge a side must leave the map by, marked with a light band and arrows. */
  private drawWayOff() {
    const e = this.state.scenario.exit;
    if (!e) return;
    const g = this.add.graphics();
    const x0 = MAP_X + e.x * TILE;
    const [from, to] = e.rows ?? [0, this.state.scenario.height - 1];
    // strong enough to be seen on snow and sand as well as on grass: a deep yellow, with dark edges
    const [gold, dark] = [0xffc21a, 0x1a1a1a];
    g.fillStyle(gold, 0.4).fillRect(x0, MAP_Y + from * TILE, TILE, (to - from + 1) * TILE);
    // the zone in which those who leave keep their army from breaking, with dashes along its edge
    const zone = exitZone(this.state.scenario);
    const inside = new Set(zone.map((p) => key(p.x, p.y)));
    for (const [width, color, alpha] of [[8, dark, 0.85], [4, gold, 1]] as const) {
      g.lineStyle(width, color, alpha);
      for (const p of zone) {
        const [x, y] = [MAP_X + p.x * TILE, MAP_Y + p.y * TILE];
        for (let d = 3; d < TILE; d += 14) {
          const end = Math.min(TILE, d + 8);
          if (p.x > 0 && !inside.has(key(p.x - 1, p.y))) g.lineBetween(x, y + d, x, y + end);
          if (p.x < this.state.scenario.width - 1 && !inside.has(key(p.x + 1, p.y))) g.lineBetween(x + TILE, y + d, x + TILE, y + end);
          if (p.y > 0 && !inside.has(key(p.x, p.y - 1))) g.lineBetween(x + d, y, x + end, y);
          if (p.y < this.state.scenario.height - 1 && !inside.has(key(p.x, p.y + 1))) g.lineBetween(x + d, y + TILE, x + end, y + TILE);
        }
      }
    }
    const dir = e.x === 0 ? -1 : 1;
    g.fillStyle(gold, 1).lineStyle(3, dark, 1);
    for (let y = from + 1; y <= to; y += 3) {
      const cx = x0 + TILE / 2;
      const cy = MAP_Y + y * TILE + TILE / 2;
      const arrow = [cx + dir * 14, cy, cx - dir * 8, cy - 12, cx - dir * 8, cy + 12] as const;
      g.fillTriangle(...arrow).strokeTriangle(...arrow);
    }
  }

  /** The ferry, lying off the end of its landing, or gone while it is on the river. */
  private raft: Phaser.GameObjects.Graphics | null = null;
  private drawRaft() {
    const { raft, bridgeSite } = this.state.scenario;
    if (!raft && !bridgeSite) return;
    const g = (this.raft ??= this.add.graphics()).clear();
    // where a landing or a bridge has still to be built, in dashes
    g.lineStyle(3, 0xf2d98c, 1);
    for (const p of toBridge(this.state)) {
      const [x0, y0, size] = [MAP_X + p.x * TILE + 4, MAP_Y + p.y * TILE + 4, TILE - 8];
      for (let d = 0; d < size; d += 10) {
        const e = Math.min(size, d + 6);
        g.lineBetween(x0 + d, y0, x0 + e, y0).lineBetween(x0 + d, y0 + size, x0 + e, y0 + size);
        g.lineBetween(x0, y0 + d, x0, y0 + e).lineBetween(x0 + size, y0 + d, x0 + size, y0 + e);
      }
    }
    if (!raft || !raftIn(this.state)) return;
    const x = MAP_X + (raft.at.x - 1) * TILE;
    const y = MAP_Y + raft.at.y * TILE;
    const u = TILE / 16;
    const box = (color: number, a: number, b: number, w: number, h: number) => g.fillStyle(color).fillRect(x + a * u, y + b * u, w * u, h * u);
    box(0x2a1d14, 3, 4, 12, 8);
    for (let i = 0; i < 5; i++) box(i % 2 ? 0x9a7046 : 0xb4824a, 4 + i * 2, 5, 2, 6);
    box(0x7a5534, 4, 4.5, 10, 1);
    box(0x7a5534, 4, 10.5, 10, 1);
    box(0x2a1d14, 1, 7.5, 3, 1);
  }

  /** Animate and apply one unit action. */
  private async execute(action: UnitAction, animateMove: boolean) {
    const unit = getUnit(this.state, action.unitId);
    if (!unit) return;
    this.textRound++;
    const aimed = action.targetId ? getUnit(this.state, action.targetId) : undefined;
    this.show([unit, action.to, ...(aimed ? [aimed] : [])]);
    const path = pathFromReach(this.state, unit, reachableTiles(this.state, unit), action.to.x, action.to.y);
    const from = { x: unit.x, y: unit.y };
    if (animateMove) await this.animatePath(unit.id, path);
    const attacker = { x: action.to.x, y: action.to.y };
    // an attack on a wall is one on whoever stands on it too
    const target = action.targetId ? getUnit(this.state, action.targetId) : action.work === 'batter' && action.at ? unitAt(this.state, action.at.x, action.at.y) : undefined;
    const aimedAt = target ? { x: target.x, y: target.y } : null;
    const stood = this.state.units.map((u) => ({ ...u }));
    // strengths before the exchange: both sides fire at full voice
    const shooter: Shooter = { type: unit.type, power: unit.hp / 100, rocks: throwsRocks(this.state, unit) };
    const struck = crabIdOf(action.targetId);
    const crabBefore = struck !== null ? crabById(this.state, struck) ?? null : null;
    const outcome = this.doStep('a', () => performAction(this.state, action), action);
    // a shot that strayed comes down on somebody else, or on nobody
    const targetPos = outcome.stray ?? aimedAt;
    const hit = (outcome.attack && stood.find((u) => u.id === outcome.attack!.defenderId)) ?? target;
    const defender = hit ? { type: hit.type, power: hit.hp / 100, rocks: throwsRocks(this.state, hit) } : shooter;
    if (outcome.mine) {
      const [mx, my] = [centerX(attacker.x), centerY(attacker.y)];
      playEffect(this, 'explosion', mx, my, { scale: 1 });
      playEffect(this, 'splash', mx, my + 8, { scale: 1.2 });
      sfx.play((s, t) => s.destroyed(t));
      this.popText(mx, my - 10, outcome.mine.sunk ? 'Torpedo! Sunk!' : `Torpedo! -${outcome.mine.damage}`, '#ff8a70');
      if (outcome.mine.sunk) playEffect(this, 'wreck', mx, my);
      await this.wait(700);
    }
    if (outcome.crab && crabBefore) await this.animateCrabHit(attacker, crabBefore, outcome.crab, shooter.type);
    if (outcome.attack && targetPos) {
      await this.animateAttack(attacker, targetPos, outcome.attack.damage, outcome.attack.counter, shooter, defender);
      if (outcome.attack.cut) this.repaintMap();
      if (outcome.attack.lit) {
        this.drawFires();
        this.popText(centerX(outcome.attack.lit.x), centerY(outcome.attack.lit.y) - 10, 'Fire!', '#ff8c42');
        await this.wait(250);
      }
      // what became of the target, one line above the other so that none covers another
      const nerve = outcome.attack.morale;
      const failed = nerve && nerve.result !== 'held' ? nerve : null;
      const said: [string, string][] = [];
      if (outcome.stray) said.push(['Off target!', '#ffd9a0']);
      if (outcome.attack.stunned) said.push(['Stunned!', '#fff2a8']);
      if (outcome.attack.charge) said.push(['Charge!', '#ffe08a']);
      if (outcome.attack.quiet && !outcome.attack.defenderDestroyed) said.push(['No fire back!', '#ffd9a0']);
      if (failed) said.push([({ pinned: 'Pinned!', back: 'Driven back!', cornered: 'Nowhere to go!', routed: 'Routed!', surrendered: 'Surrenders!' } as Record<string, string>)[failed.result], '#ffd9a0']);
      const { gave } = outcome.attack;
      if (gave && !(failed?.result === 'back' && !this.ordersOn())) said.push([this.ordersOn() ? 'Gives ground!' : 'Driven back!', '#ffd9a0']);
      if (outcome.attack.quiet || failed?.to || gave) this.rebuildUnits(); // the crossed-out circle, or it has gone from where it stood
      // those who go are drawn where they stood, and are then seen to go. Whoever runs because of a fallen commander waits for the news of it (showFall)
      for (const r of (outcome.falls ?? []).flatMap((f) => f.ran)) this.views.get(r.id)?.setPosition(centerX(r.from.x), centerY(r.from.y));
      // whoever rides back is seen where the shot was taken until it has done its work
      const { rode } = outcome.attack;
      if (rode) this.views.get(unit.id)?.setPosition(centerX(rode.from.x), centerY(rode.from.y));
      const went = hit && gave ? this.seenToGo([{ id: hit.id, from: gave.from, path: [gave.to] }, ...(gave.followed ? [{ id: unit.id, from: action.to, path: [gave.from] }] : [])], STEP_MS)
        : hit && failed?.from && failed.to ? this.seenToGo([{ id: hit.id, from: failed.from, path: failed.path ?? [failed.to] }], failed.result === 'routed' ? RUN_MS : STEP_MS) : null;
      const at = targetPos;
      said.forEach(([text, color], i) => this.popText(centerX(at.x), centerY(at.y) - 30 - (said.length - 1 - i) * 20, text, color));
      // a place its side has to keep: said where nobody can miss it, for it is theirs to win back
      if (failed?.off && hit) this.popText(GAME_W / 2 - 160, MAP_Y + 40, `${hit.name} ${failed.result === 'surrendered' ? 'gives up' : failed.result === 'routed' ? 'is routed from' : 'is driven off'} ${failed.off}!`, '#ffd84a');
      // those who surrender walk away: nothing is heard or seen to be destroyed
      const wrecked = outcome.attack.defenderDestroyed && failed?.result !== 'surrendered';
      if (wrecked || outcome.attack.attackerDestroyed) sfx.play((s, t) => s.destroyed(t));
      if (wrecked) playEffect(this, 'wreck', centerX(targetPos.x), centerY(targetPos.y));
      if (outcome.attack.attackerDestroyed) playEffect(this, 'wreck', centerX(attacker.x), centerY(attacker.y));
      await went;
      if (rode && getUnit(this.state, unit.id)) await this.seenToGo([{ id: unit.id, from: rode.from, path: [...path.slice(0, -1).reverse().filter((p) => p.x !== from.x || p.y !== from.y), rode.to] }], RUN_MS);
    }
    for (const f of outcome.falls ?? []) await this.showFall(f);
    if (outcome.stray && !outcome.attack) {
      this.showFire(shooter, attacker, outcome.stray);
      sfx.play((s, t) => s.strike(t, strikeOf(shooter.type, attacker, outcome.stray!), shooter.power, UNIT_LOOKS[shooter.type].over));
      await this.wait(STONE_MS);
      this.popText(centerX(outcome.stray.x), centerY(outcome.stray.y) - 12, 'Missed!', '#ffd9a0');
      await this.wait(300);
    }
    if (outcome.wall) await this.showWork(outcome.wall.x, outcome.wall.y, 'batter');
    if (action.then === 'capture') {
      sfx.play((s, t) => (outcome.captured ? s.captured(t) : s.capturing(t)));
      this.popText(centerX(attacker.x), centerY(attacker.y) - 10, outcome.captured ? 'Captured!' : 'Capturing…', '#f2d98c');
    }
    if (outcome.work) await (action.work === 'mine' ? this.showMine(outcome.work.blast ?? []) : this.showWork(outcome.work.x, outcome.work.y, action.work!, outcome.work.healed, action.to));
    if (outcome.escaped) this.popText(centerX(attacker.x), centerY(attacker.y) - 10, this.state.scenario.exit?.did ? 'Past!' : 'Got away!', '#f2d98c');
    if (outcome.burns?.length) await this.showBurns(outcome.burns);
    this.rebuildUnits();
    if (this.watching && this.hover) this.drawOverlay(); // whoever was boxed under the pointer may have marched off
    this.refreshPanel();
    await this.playEvents(outcome.events);
    if (this.state.result) await this.gameOver();
    // the last unit fell to a crab's counter or to the flames: the crabs win now, not at the end of the turn
    else if (this.crabTriumphs()) await this.crabVictory();
  }

  /** A commander has fallen or fled: who, and which of their units ran or were pinned by the news. */
  private async showFall(f: Fall) {
    await this.wait(600); // what the attack itself did is read first
    this.rebuildUnits();
    this.popText(GAME_W / 2 - 160, MAP_Y + 40, `${fallSaid(f)} ${f.whole ? 'The army wavers!' : 'Their units waver!'}`, '#ffd84a');
    for (const [ids, text] of [[f.routed, 'Routed!'], [f.pinned, 'Pinned!']] as const) {
      for (const id of ids) {
        const u = getUnit(this.state, id);
        const at = f.ran.find((r) => r.id === id)?.from ?? u;
        if (at) this.popText(centerX(at.x), centerY(at.y) - 30, text, '#ffd9a0');
      }
    }
    await Promise.all([this.seenToGo(f.ran), this.wait(900)]);
  }

  /** The mine goes up: earth, men and guns, and then the pit. */
  private async showMine(blast: NonNullable<Work['blast']>) {
    const pit = this.state.scenario.mine!.crater;
    sfx.play((s, t) => s.destroyed(t));
    this.shake(900, 0.012);
    for (let i = 0; i < 4; i++) {
      for (const p of pit) {
        const x = centerX(p.x) + Phaser.Math.Between(-16, 16);
        const y = centerY(p.y) - i * 14 + Phaser.Math.Between(-10, 10);
        playEffect(this, i % 2 ? 'dirt' : 'explosion', x, y, { scale: 2.2 - i * 0.3 });
      }
      if (i === 1) this.repaintMap();
      if (i) sfx.play((s, t) => s.destroyed(t));
      await this.wait(220);
    }
    for (const b of blast) {
      if (b.destroyed) playEffect(this, 'wreck', centerX(b.x), centerY(b.y));
      this.popText(centerX(b.x), centerY(b.y) - 10, b.destroyed ? 'Gone!' : `-${b.damage}`, '#ff8a70');
    }
    await this.wait(900);
  }

  /** Paint the changed ground into the map, with a little show of the work. */
  private async showWork(x: number, y: number, kind: WorkKind, healed = 0, from?: Point) {
    const cx = centerX(x);
    const cy = centerY(y);
    if (kind === 'tend') {
      sfx.play((s, t) => s.capturing(t));
      this.popText(cx, cy - 10, `+${healed}%`, '#9fe08a');
      return this.wait(500);
    }
    if (kind === 'douse') {
      sfx.play((s, t) => s.capturing(t));
      playEffect(this, 'splash', cx, cy + 6, { scale: 0.8 });
      this.drawFires();
      this.popText(cx, cy - 10, 'Put out!', '#9fd0ff');
      return this.wait(500);
    }
    if (kind === 'dismount' || kind === 'mount') {
      sfx.play((s, t) => (kind === 'mount' ? s.move(t, 'gallop', 400, 2, [], true) : s.capturing(t)));
      this.rebuildUnits();
      this.popText(cx, cy - 10, kind === 'mount' ? 'Mounted!' : 'On foot!', '#f2d98c');
      return this.wait(500);
    }
    if (kind === 'relieve') {
      sfx.play((s, t) => s.capturing(t));
      this.rebuildUnits();
      this.popText(cx, cy - 10, 'Relieved!', '#f2d98c');
      return this.wait(500);
    }
    if (kind === 'give') {
      this.rebuildUnits();
      const u = unitAt(this.state, x, y);
      if (u && !this.tells(u)) return;
      this.popText(cx, cy - 10, 'Ready to give ground', '#f2d98c');
      return this.wait(300);
    }
    if (kind === 'land') {
      sfx.play((s, t) => s.capturing(t));
      this.rebuildUnits();
      this.popText(cx, cy - 10, 'Ashore!', '#f2d98c');
      return this.wait(500);
    }
    if (kind === 'batter') {
      // from a distance it is a stone, and the wall waits for it; a ram at a corner of its tile throws nothing
      const by = from && unitAt(this.state, from.x, from.y);
      if (from && by && UNIT_STATS[by.type].maxRange > 1 && manhattan(from, { x, y }) > 1) {
        sfx.play((s, t) => s.strike(t, 'stone', 1));
        this.throwStone(centerX(from.x), centerY(from.y), cx, cy, false);
        await this.wait(STONE_MS);
      }
      const left = wallLeft(this.state, { x, y });
      playEffect(this, left ? 'dirt' : 'explosion', cx, cy, { scale: left ? 1 : 0.8 });
      sfx.play((s, t) => s.capturing(t));
      this.repaintMap();
      this.drawWalls();
      this.popText(cx, cy - 10, left ? `Wall ${left}/${wallFull(this.state, { x, y })}` : 'Breach!', '#f2d98c');
      return this.wait(500);
    }
    if (kind === 'burn') playEffect(this, 'explosion', cx, cy, { scale: 0.8 });
    else playEffect(this, kind === 'bridge' ? 'splash' : 'dirt', cx, cy + 6, { scale: 1 });
    sfx.play((s, t) => s.capturing(t));
    this.repaintMap();
    this.popText(cx, cy - 10, kind === 'bridge' ? 'Bridged!' : kind === 'burn' ? 'Burned!' : kind === 'spike' ? 'Logs set!' : kind === 'clear' ? 'Cleared!' : kind === 'pit' ? 'Rifle pits!' : 'Dug in!', '#f2d98c');
    await this.wait(500);
  }

  private repaintMap() {
    const img = this.mapLayer.list[0] as Phaser.GameObjects.Image;
    const old = img.texture.key;
    const next = mapTexture(this, this.state);
    if (next === old) return;
    img.setTexture(next);
    // a battle's own changed maps go once replaced; the first, shared with the battle list, stays
    if (/-w\d+$/.test(old)) this.textures.remove(old);
  }

  private async gameOver() {
    if (this.player) return this.replayOver();
    if (this.mode === 'over') return;
    this.mode = 'over';
    if (this.arena) return this.arenaOver(this.arena);
    this.hasten(false);
    this.clearSelection();
    this.keepRecord();
    const res = this.state.result!;
    this.refreshPanel();
    const left = (s: Side) => shareLeft(this.state, s);
    const record: BattleRecord = { ...res, turn: this.state.turn, left: forBoth(left) };
    if (this.testing) return this.nextTest(record);
    const before = this.campaign && getCampaign();
    const unfinished = before && !!nextBattle(before);
    // a battle the giant crab came up in counts for nothing: no medal for a win, and nothing lost by a defeat
    const crabbed = !!this.state.crabbed;
    const veterans = this.campaign && !crabbed ? recordBattle(this.battleId, record, this.state) : [];
    const human = (Object.keys(this.controllers) as Side[]).filter((s) => this.controllers[s] === 'human');
    const lost = human.length === 1 && human[0] !== res.winner;
    // a medal is for beating the computer, not for two players or for watching
    // and for the real battles only, not random ones. It is saved at once, in case the player leaves before the papers are out
    const award = human.length === 1 && !lost && !crabbed && !this.practice ? awardMedal(this.battleId, res.winner, record) : null;
    if (!this.playOn) putBattleAside(null); // nothing left to resume
    await this.wait(900); // let the capture call or last volley finish
    sfx.play((s, t) => (lost ? s.defeat(t) : s.victory(t)));
    // the marches stop for a defeat, and for a battle that left both armies badly cut up
    const costly = SIDES.every((s) => left(s) < COSTLY);
    if ((lost || costly) && !crabbed && res.reason !== 'lesson') {
      music.stop();
      this.time.delayedCall(4500, () => music.play(costly ? 'costly' : 'defeat')); // once the bugles are done
    }
    await this.playStory(endingOf(this.state, res.winner));
    // the paper is the winner's: a player who lost reads first why, over its headline
    const why = lost && !crabbed && res.reason !== 'lesson' ? inTime(lossLine(res, this.state.turn, this.state.scenario.routThreshold[human[0]])) : undefined;
    await showPapers(this, frontPages(this.state.scenario, record, 'Continue'), undefined, () => showSummary(this, this.state, true, veterans), why);

    let headline = `${sideIn(this.state.scenario, res.winner).name.toUpperCase()} VICTORY`;
    if (human.length === 1) headline = lost ? 'DEFEAT' : 'VICTORY';
    if (res.reason === 'lesson') headline = 'LESSON COMPLETE';
    noteFact(`shown ${headline}, ${award ? `medal with ${award.win.stars} stars` : 'no medal'}`);

    const layer = this.add.container(0, 0).setDepth(200);
    const shade = this.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 0.55).setOrigin(0).setInteractive();
    layer.add(shade);
    const w = 1140;
    const tall = this.phone.active ? 70 : 50; // the buttons, in a row under the picture
    const h = 36 + SCENE_H * 2 + 16 + tall + 24;
    const x = (GAME_W - w) / 2;
    const y = (GAME_H - h) / 2;
    layer.setData(ROOM, { w: w + 24, h: h + 60 });
    layer.add(dialogPanel(this, x, y, w, h));
    // the picture on the left, the result beside it
    layer.add(makeMoment(this, lost ? 'defeat' : victoryOf(this.state.scenario, res.winner), x + 28, y + 36, 2));
    const rx = x + 28 + SCENE_W * 2 + 24;
    const rw = x + w - 28 - rx;
    if (award) this.showAward(layer, award, res.winner, rx, y + 124, rw);
    if (res.reason !== 'lesson' && !crabbed) this.showCost(layer, rx, y + 36 + SCENE_H * 2, rw);
    layer.add(plaque(this, GAME_W / 2, y, headline, SIDE[res.winner].look, { size: 36, centered: true }));
    let sub = res.reason === 'lesson' ? res.detail : `${sideIn(this.state.scenario, res.winner).name} victory on turn ${this.state.turn}. ${inTime(res.detail)}`;
    if (crabbed) sub += `\n\nThe giant crab came up in this battle, so it does not count: ${lost ? 'no harm done.' : human.length === 1 ? 'you won, but there is no medal for it.' : 'nothing is won or lost by it.'}${this.campaign ? ' The campaign goes on as if it had not been fought, so you can fight it again.' : ''}`;
    const said = this.add.text(rx, y + 40, sub, { ...lettering(award ? 18 : 22), color: INK, lineSpacing: 3 }).setWordWrapWidth(rw);
    // above a medal there is room for three lines: a longer account is written smaller, and never runs into the medal
    for (let size = parseInt(String(said.style.fontSize)); award && said.height > 78 && size > 14; ) said.setFontSize(--size);
    layer.add(said);
    const again = this.sameAgain();
    const saved = this.campaign && getCampaign();
    // the last battle of a campaign leads to the end of the war
    const finale = !!unfinished && !!saved && !nextBattle(saved);
    const [label, next] = this.campaign ? [saved && !nextBattle(saved) ? 'Campaign results' : 'Continue campaign', 'campaign'] : ['Main menu', 'title'];
    const replay = this.recorder?.replay;
    const leave = () => this.scene.start(next, { ending: finale });
    const buttons: [string, () => void][] = [
      [this.campaign ? 'Fight it again' : 'Play again', () => this.scene.restart(again)],
      ['Battle summary', () => void showSummary(this, this.state, true, veterans)],
    ];
    // the tutorial has no replay
    if (replay) buttons.push(['Watch replay', () => watchReplay(this, replay, { scene: next, data: { ending: finale }, label })]);
    buttons.push([label, leave]);
    const each = (w - 56 - 12 * (buttons.length - 1)) / buttons.length;
    buttons.forEach(([words, go], i) => layer.add(makeButton(this, x + 28 + i * (each + 12), y + h - 24 - tall, each, tall, words, go, { look: go === leave ? 'gold' : undefined, fontSize: this.phone.active ? 24 : 20 })));
  }

  /** Which tally a balance test adds to: the same battle, played the same way, against the same computer. */
  private get tallyKey(): string {
    return [this.battleId, this.playMode, getDifficulty(), this.annihilation ? 'annihilation' : '', this.advanced.join(',')].join('|');
  }

  /** A balance test: count the result and start the battle again, with no newspaper, medal or menu. */
  private async nextTest(record: BattleRecord) {
    recordTest(this.tallyKey, record, this.state.turn);
    this.pace(false);
    this.tallyText?.setText(this.tallyLabel());
    const res = record;
    this.popText(GAME_W / 2 - 160, MAP_Y + 40, `${sideIn(this.state.scenario, res.winner).name} victory on turn ${this.state.turn}`, '#ffd84a');
    await this.wait(900); // long enough to see how it ended
    if (this.scene.isActive()) this.scene.restart({ battle: this.battleId, mode: this.playMode, campaign: false, annihilation: this.annihilation, advanced: this.advanced } satisfies BattleOptions);
  }

  // ---------------------------------------------------------------------------
  // The arena
  // ---------------------------------------------------------------------------

  /** What is set up in the arena and how its games went, if this is it. */
  private arena: Run | null = null;
  /** Its two pages of the side panel, with the tab of each as it is open and as it is not. */
  private arenaPages: Record<'arena' | 'traits' | 'tourney', { page: ArenaPage; tabs: Phaser.GameObjects.Container[] }> | null = null;
  /** Which page of the panel is open there. */
  private arenaAt: 'arena' | 'traits' | 'tourney' | null = 'arena';
  /** A unit or a flag that is being dragged to another tile before the first game. */
  private carried: { army: 0 | 1; what: string; mark: Phaser.GameObjects.Graphics } | null = null;
  private crew: Worker[] = [];
  /** What both begin with, once somebody has asked. */
  private openings: ReturnType<typeof openingsOf> | null = null;
  /** The strategies that its page shows now. */
  private goesBy: string | null = null;

  /** The arena again, with this run. */
  private arenaWith(run: Run) {
    this.dismiss();
    this.scene.restart({ battle: ARENA, arena: run } satisfies BattleOptions);
  }

  private arenaSet(setup: Setup) {
    setArena(setup);
    this.arenaWith(newRun(setup));
  }

  /** How fast the games go. Between the two speeds on the map it can change in the middle of a battle. */
  private arenaHurry(speed: Setup['speed']) {
    const run = this.arena!;
    const setup = { ...run.setup, speed };
    if (!run.going) return this.arenaSet(setup);
    if ([speed, run.setup.speed].includes('hidden')) return;
    setArena(setup);
    run.setup = setup;
    this.testing = speed === 'fast';
    this.quieten(this.testing);
    this.pace(this.testing);
    this.drawArena();
  }

  private arenaStart() {
    if (!this.arena || this.arena.going) return;
    // one at a time: the computer has only so much to give. The tournament waits, and can go on afterwards
    if (this.cupRun?.going) this.cupPause();
    this.cupClose();
    window.clearTimeout(this.resetting);
    this.resetting = 0;
    this.arenaBox?.destroy();
    this.arenaBox = null;
    this.arenaAt = 'arena'; // the page with the score, whichever was open
    this.arenaShown = null;
    this.arenaKeep(this.arena);
    const last = getTable('arenaLast');
    if (last) setTable('arenaPast', last);
    setTable('arenaLast', null);
    const run = newRun(this.arena.setup, true);
    if (run.setup.speed !== 'hidden') return this.arenaWith(run);
    this.arena = run;
    this.paused = false;
    this.playHidden();
    this.drawArena();
  }

  private arenaPause() {
    const run = this.arena;
    if (!run?.going) return;
    this.paused = !this.paused;
    if (run.setup.speed === 'hidden') {
      if (this.paused) this.dismiss();
      else this.playHidden();
    } else if (!this.paused) {
      this.goOn?.();
      this.goOn = null;
    }
    this.drawArena();
  }

  /** Show the orders in the arena, or not: what the options say counts everywhere else. */
  private arenaOrders(on: boolean) {
    setArenaOrders(on);
    this.rebuildUnits(); // (who is ready to give ground is marked with them on only)
    this.showOrders();
    this.drawPage();
  }

  /** Reset waits this long for a second click, which puts everything back as it is for a new player. It has to wait: to begin anew builds the scene again, and a click meanwhile is lost. */
  private resetting = 0;

  private arenaReset() {
    if (this.resetting) {
      window.clearTimeout(this.resetting);
      this.resetting = 0;
      return this.arenaSet(usualSetup());
    }
    this.resetting = window.setTimeout(() => {
      this.resetting = 0;
      if (this.scene.isActive()) this.arenaAgain();
    }, 350);
  }

  /** Back to before the first game; and if nothing was played yet, everybody back in formation. */
  private arenaAgain() {
    if (!this.arena) return;
    const { setup, going, results } = this.arena;
    this.arenaKeep(this.arena);
    if (going || results.length) this.arenaWith(newRun(setup));
    else this.arenaSet(tidy(setup));
  }

  /** What each side has gone by in the game of the arena that is on, and the turn that was noted last. */
  private used: Used = {};
  private usedAt = '';

  /** A game is over: count it, and go on to the next. */
  private async arenaOver(run: Run) {
    const result = resultOf(run.setup, nextGame(run), endOf(this.state, this.used));
    run.results.push(result);
    run.last = this.recorder?.finish(this.state.result, Date.now());
    const more = run.results.length < gamesOf(run.setup);
    if (!more) run.going = false;
    this.hasten(false);
    this.pace(false);
    this.refreshPanel();
    this.drawArena();
    this.popText(GAME_W / 2 - 260, MAP_Y + 40, result.winner === null ? `A draw: nobody had won after ${run.setup.turns} turns` : `${sideIn(this.state.scenario, SIDES[result.winner]).name} wins on turn ${result.turns}`, '#ffd84a');
    if (!more) {
      this.quieten(false);
      return this.arenaDone(run);
    }
    await this.wait(run.setup.speed === 'fast' ? 500 : 2500);
    await this.whilePaused();
    if (this.scene.isActive() && this.arena === run) this.arenaWith(run);
  }

  /** The last game is over: say so, and how they all went, until the box is closed. */
  private arenaBox: Phaser.GameObjects.Container | null = null;

  private arenaDone(run: Run) {
    this.arenaKeep(run);
    if (seriesOf(run.setup).some(Boolean)) return this.arenaTable();
    this.arenaBox?.destroy();
    const box = this.arenaBox = overBox(this, run, SIDES.map((s) => sideIn(this.state.scenario, s).name), () => this.arenaStart(), run.last && { watch: () => this.arenaWatch(run.last!), save: () => this.arenaSaveReplay() }).setDepth(59);
    this.zoom.over.add(box);
  }

  /** How every strategy did, for a commander who goes through all of them: while the games are played too. */
  private tried: (() => void) | null = null;
  private triedAt = 0;

  /** A table that was restored with nothing played since. */
  private arenaShown: Kept | null = null;

  private arenaTable() {
    const run = this.arena!;
    this.arenaBox?.destroy();
    const close = () => {
      this.tried = null;
      this.arenaShown = null;
      this.arenaBox?.destroy();
      this.arenaBox = null;
    };
    const shown = this.arenaShown;
    const names = shown?.names ?? SIDES.map((s) => sideIn(this.state.scenario, s).name);
    const past = shown ? null : readKept(getTable('arenaPast'));
    const does = {
      again: () => {
        close();
        this.arenaStart();
      },
      close,
      save: () => this.saveTable('strategies', shown ?? keepTable(run, names)),
      restore: () => this.arenaRestore(),
    };
    const { box, fill } = triedBox(this, run, names, does, this.arenaHelp!, past && pastOf(past), shown);
    this.arenaBox = box.setDepth(59);
    this.zoom.over.add(box);
    this.tried = fill;
  }

  /** The game that was played last, as a file. */
  private arenaSaveReplay() {
    const last = this.arena?.last;
    if (!last) return;
    const { name, text } = replayFile(last);
    download(name, text);
  }

  private arenaWatch(replay: Replay) {
    const run = this.arena!;
    watchReplay(this, replay, { scene: 'battle', data: { battle: ARENA, arena: { ...run, going: false } } satisfies BattleOptions, label: 'Back to the arena' });
  }

  /** Ask for the file of a game that was saved here, and show it. */
  private async arenaLoadReplay() {
    const text = await pickFile();
    if (text === null || !this.scene.isActive() || !this.arena) return;
    const r = await readReplay(text);
    if (!this.scene.isActive() || !this.arena) return;
    const wrong = typeof r === 'string' ? r : r.arena ? '' : 'That is a replay of a battle. Load it under Replays on the main menu.';
    if (wrong) this.popText(GAME_W / 2 - 260, MAP_Y + 40, wrong, '#ffd84a');
    else this.arenaWatch(r as Replay);
  }

  /** What the next run is held against: the one before it, unless a file was restored since. */
  private arenaKeep(run: Run) {
    if (run.results.length && seriesOf(run.setup).some(Boolean)) setTable('arenaLast', keepTable(run, SIDES.map((s) => sideIn(this.state.scenario, s).name)));
  }

  private saveTable(what: string, table: object) {
    download(`arena-${what}-${new Date().toISOString().slice(0, 16).replace(/[T:]/g, '-')}.json`, JSON.stringify(table));
  }

  /** Ask for a file, and hand over what is in it if it can be read. */
  private async pickTable<T>(read: (what: unknown) => T | null, done: (table: T) => void) {
    const text = await pickFile();
    if (text === null || !this.scene.isActive()) return;
    let table: T | null = null;
    try {
      table = read(JSON.parse(text));
    } catch {
      // not one of ours: said below
    }
    if (table) done(table);
    else this.popText(GAME_W / 2 - 260, MAP_Y + 40, 'This file is not a table that was saved here.', '#ffd84a');
  }

  /** A table from a file: what was played since is held against it, and with nothing played it is shown itself. */
  private arenaRestore() {
    void this.pickTable(readKept, (table) => {
      setTable('arenaPast', table);
      setTable('arenaLast', null);
      const run = this.arena!;
      this.arenaShown = run.results.length && seriesOf(run.setup).some(Boolean) ? null : table;
      this.arenaTable();
    });
  }

  /** The games that are played out of sight: a few workers, each with one game at a time. Their results are kept in the order of the games. */
  private playHidden() {
    const run = this.arena!;
    const all = gamesOf(run.setup);
    const from = run.results.length;
    const done = new Map<number, Result>();
    let next = from;
    const at = new Map<Worker, number>();
    const give = (w: Worker) => {
      if (next >= all) return;
      at.set(w, next);
      w.postMessage({ battle: arenaBattle(run.setup, next), luck: luckOf(run.seed, roundOf(run.setup, next)), game: next } satisfies Play);
      next++;
    };
    const many = Math.min(all - from, crewSize());
    this.crew = Array.from({ length: many }, () => new Worker(new URL('../war/arenaWorker.ts', import.meta.url), { type: 'module' }));
    for (const w of this.crew) {
      w.onmessage = ({ data: { game, ending } }: MessageEvent<Played>) => {
        done.set(game, resultOf(run.setup, game, ending));
        for (let r = done.get(run.results.length); r; r = done.get(run.results.length)) run.results.push(r);
        if (run.results.length >= all) {
          run.going = false;
          this.paused = true;
          this.dismiss();
          this.arenaDone(run);
        } else give(w);
        this.drawArena();
      };
      w.onerror = (e) => {
        this.dismiss();
        run.going = false;
        this.paused = true;
        this.drawArena();
        this.popText(GAME_W / 2 - 260, MAP_Y + 40, e.message ? `Game ${(at.get(w) ?? 0) + 1} stopped with an error. Please report it with the link.` : 'These games cannot be played out of sight here. Pick another speed.', '#ffd84a');
      };
      give(w);
    }
  }

  private dismiss() {
    for (const w of this.crew) w.terminate();
    this.crew = [];
  }

  private buildArena() {
    if (!this.arena) return;
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.dismiss();
      this.cupStop();
    });
    const tips = this.add.container(0, 0).setDepth(60);
    const help = makeHelp(this, tips);
    help.raise();
    this.arenaHelp = help;
    this.zoom.over.add(tips);
    const host = {
      run: () => this.arena!,
      paused: () => this.paused,
      scenario: () => this.state.scenario,
      change: (setup: Setup) => this.arenaSet(setup),
      hurry: (speed: Setup['speed']) => this.arenaHurry(speed),
      start: () => this.arenaStart(),
      pause: () => this.arenaPause(),
      reset: () => this.arenaReset(),
      pick: (army: 0 | 1) => this.pickChief(army),
      pickStrategy: (army: 0 | 1) => this.pickOpening(army),
      canTell: () => this.canTell(),
      tell: (army: 0 | 1, part: Partial<Army>) => this.arenaTell(army, part),
      table: () => this.arenaTable(),
      restore: () => this.arenaRestore(),
      pickPeople: (army: 0 | 1) => this.pickPeople(army),
      pickKind: (army: 0 | 1, line: number) => this.pickKind(army, line),
      strategy: (army: 0 | 1) => this.strategyThere(army),
      idle: (army: 0 | 1) => this.idleThere(army),
      replay: { watch: () => this.arena?.last && this.arenaWatch(this.arena.last), save: () => this.arenaSaveReplay(), load: () => void this.arenaLoadReplay() },
      page: (chief: string) => {
        const who = everyone().find((p) => p.character.id === chief);
        return who && (() => this.showPerson(who));
      },
      help,
    };
    const made = (id: 'arena' | 'traits' | 'tourney', label: string, at: number, high = 74) => {
      const page = id === 'tourney' ? new TourneyPage(this, { ...host, ...this.cupHost() }) : new ArenaPage(this, host, id);
      page.draw();
      this.zoom.over.add(page.box);
      const tabs = [true, false].map((open) => {
        const c = edgeTab(this, PANEL_X, MAP_Y + at, high, label, open, () => {
          sfx.play((s, at) => s.beep(at));
          this.arenaAt = id;
          this.drawPage();
        }).setDepth(49).setVisible(false);
        this.zoom.over.add(c);
        return c;
      });
      return { page, tabs };
    };
    this.arenaPages = { arena: made('arena', 'Arena', 40), traits: made('traits', 'Traits', 118), tourney: made('tourney', 'Tournament', 196, 98) };
    this.arenaButtons = new ArenaButtons(this, host);
    this.zoom.over.add(this.arenaButtons.box);
  }

  private arenaButtons: ArenaButtons | null = null;
  private arenaHelp: Host['help'] | null = null;

  /** The tournament that was begun, also one that waits, and who plays its games. It is kept, and so goes on another day. */
  private cup: Tourney | null = null;
  private cupRun: TourneyRun | null = null;
  private cupBox: Phaser.GameObjects.Container | null = null;
  private cupFill: (() => void) | null = null;
  private cupDrawn = 0;
  private cupKept = 0;

  private cupHost() {
    const held = getCup();
    this.cup = held ? readTourney(held) : null;
    return {
      plan: () => readPlan(getCupPlan()),
      setPlan: (plan: Plan) => {
        setCupPlan(plan);
        this.drawArena();
      },
      tourney: () => this.cup,
      playing: () => !!this.cupRun?.going,
      pickOne: (list: Entrant[]) => {
        if (this.leaving) return;
        const plan = readPlan(getCupPlan());
        this.leaving = oneBox(this, list, plan.one ?? list[0].id, (id) => {
          this.stay();
          if (id) setCupPlan({ ...plan, one: id });
          this.drawArena();
        }).setDepth(250);
      },
      cross: () => this.cupTable(),
      restoreCup: () => this.cupRestore(),
    };
  }

  private cupStart() {
    if (!this.arena || this.cup) return;
    // one at a time: the computer has only so much to give
    if (this.arena.going) return this.popText(GAME_W / 2 - 260, MAP_Y + 40, 'The games of the arena are still on. Reset them first.', '#ffd84a');
    const plan = readPlan(getCupPlan());
    const list = entrantsOf(plan, this.arena.setup);
    this.cup = newTourney({ ...plan, one: list.some((e) => e.id === plan.one) ? plan.one : undefined }, this.arena.setup, list);
    this.cupGo();
  }

  private cupGo() {
    const cup = this.cup!;
    this.cupRun = new TourneyRun(cup, () => this.cupDraw(isDone(cup)), (why) => {
      this.cupDraw(true);
      this.popText(GAME_W / 2 - 260, MAP_Y + 40, why ? `A game stopped with an error: ${why}` : 'These games cannot be played out of sight here.', '#ffd84a');
    });
    this.cupRun.start();
    this.cupTable();
    this.cupDraw(true);
  }

  private cupPause() {
    if (!this.cup || isDone(this.cup)) return;
    if (this.cupRun?.going) {
      this.cupStop();
      this.cupDraw(true);
    } else this.cupGo();
  }

  private cupStop() {
    if (!this.cupRun?.going) return;
    this.cupRun.stop();
    setCup(this.cup);
  }

  private cupReset() {
    this.cupRun?.stop();
    this.cupRun = null;
    // the next of the same kind is held against this one
    if (this.cup?.meetings.some(playedIn)) setTable('cupPast', { when: new Date().toISOString(), tourney: { ...this.cup, uses: {} } });
    this.cup = null;
    setCup(null);
    this.cupClose();
    this.drawArena();
  }

  /** The page and the table, a few times a second while the games are played, and what is kept every few seconds. */
  private cupDraw(now: boolean) {
    if (!now && this.time.now - this.cupDrawn < 300) return;
    this.cupDrawn = this.time.now;
    if (now || this.time.now - this.cupKept > 5000) {
      this.cupKept = this.time.now;
      setCup(this.cup);
    }
    this.cupFill?.();
    this.drawArena();
  }

  private cupTable() {
    if (!this.cup) return;
    this.cupClose();
    const { box, fill } = crossBox(this, this.cup, () => this.cupRun?.playing ?? new Set(), {
      close: () => this.cupClose(),
      save: () => this.saveTable('tournament', { when: new Date().toISOString(), tourney: this.cup! }),
      restore: () => this.cupRestore(),
    }, this.arenaHelp!, this.cupPast());
    this.cupBox = box.setDepth(59);
    this.zoom.over.add(box);
    this.cupFill = fill;
  }

  private cupPast(): Past | null {
    const past = readCup(getTable('cupPast'));
    return past?.tourney.plan.what === this.cup?.plan.what && past ? pastOfTourney(past.tourney, past.when) : null;
  }

  /** A tournament from a file: the one that is on is held against it, and with none begun it is there again, and can go on. */
  private cupRestore() {
    void this.pickTable(readCup, ({ when, tourney }) => {
      if (this.cup) setTable('cupPast', { when, tourney });
      else setCup(this.cup = tourney);
      this.drawArena();
      this.cupTable();
    });
  }

  private cupClose() {
    this.cupBox?.destroy();
    this.cupBox = null;
    this.cupFill = null;
  }

  private drawArena() {
    if (this.tried && (!this.arena?.going || this.time.now - this.triedAt > 1000)) {
      this.triedAt = this.time.now;
      this.tried();
    }
    this.arenaButtons?.draw();
    for (const { page } of Object.values(this.arenaPages ?? {})) page.draw();
  }

  private pickChief(army: 0 | 1) {
    if (this.leaving || !this.arena) return;
    const { setup } = this.arena;
    sfx.play((s, t) => s.beep(t));
    this.leaving = chiefBox(this, setup.armies[army].chief, (id) => {
      this.stay();
      if (id) this.arenaSet({ ...setup, armies: setup.armies.map((a, i) => (i === army ? { ...a, chief: id, levels: undefined } : a)) as [Army, Army] });
    }).setDepth(250);
  }

  /** What this army's commander goes by: now, while a game is on, and before that what he would begin with. */
  private strategyThere(army: 0 | 1): string | undefined {
    const run = this.arena!;
    const now = run.going && run.setup.speed !== 'hidden' ? this.state.designs?.[SIDES[army]] : undefined;
    // (told something else a moment ago: until he moves, that is it)
    if (run.going && !now && run.retold?.includes(nextGame(run)) && run.setup.armies[army].opening) return run.setup.armies[army].opening;
    return now ? now.strategy?.id : (this.openings ??= openingsOf(run.setup))[army].id;
  }

  private idleThere = (army: 0 | 1): boolean => !!this.arena?.going && this.arena.setup.speed !== 'hidden' && !!this.state.designs?.[SIDES[army]]?.strategy?.idle;

  private pickPeople(army: 0 | 1) {
    if (this.leaving || !this.arena) return;
    const { setup } = this.arena;
    sfx.play((s, t) => s.beep(t));
    this.leaving = peopleBox(this, setup.armies[army].people ?? '', (id) => {
      this.stay();
      if (id) this.arenaSet({ ...setup, armies: setup.armies.map((a, i) => (i === army ? asPeople(a, id) : a)) as [Army, Army] });
    }).setDepth(250);
  }

  private pickKind(army: 0 | 1, line: number) {
    if (this.leaving || !this.arena) return;
    const { setup } = this.arena;
    sfx.play((s, t) => s.beep(t));
    const { groups } = setup.armies[army];
    this.leaving = kindBox(this, groups[line].kind, (id) => {
      this.stay();
      if (id) this.arenaSet({ ...setup, armies: setup.armies.map((a, i) => (i === army ? { ...a, groups: groups.map((g, n) => (n === line ? { kind: id as UnitType, n: g.n || 1 } : g)), places: {} } : a)) as [Army, Army] });
    }).setDepth(250);
  }

  private pickOpening(army: 0 | 1) {
    if (this.leaving || !this.arena || !this.canTell()) return;
    const { setup } = this.arena;
    if (this.arena.going && setup.armies[army].all) return;
    sfx.play((s, t) => s.beep(t));
    const { plan, might } = choiceIn(this.state, army);
    // to do nothing of the kind, or to defend where he would attack, is something he has to be kept to
    const list = strategiesFor(plan);
    const defend = defencesFor(setup, army).filter((s) => !list.some((o) => o.id === s.id));
    this.leaving = strategyBox(this, [...list, ...defend].map((s) => ({ ...s, tag: useOf(s.id) })), might, setup.armies[army].opening, (id) => {
      this.stay();
      if (id !== undefined) this.arenaTell(army, { all: undefined, opening: id || undefined, ...(id === NO_STRATEGY || defend.some((s) => s.id === id) ? { only: true } : {}) });
    }).setDepth(250);
  }

  /** Whether a commander can be told what to go by: before the games, and while a battle on the map waits. */
  private canTell = (): boolean => !!this.arena && (!this.arena.going || (this.paused && this.arena.setup.speed !== 'hidden'));

  /** Tell a commander what to go by. In the middle of a battle that counts from his next move, and in the games after it. */
  private arenaTell(army: 0 | 1, part: Partial<Army>) {
    const run = this.arena!;
    const setup = { ...run.setup, armies: run.setup.armies.map((a, i) => (i === army ? { ...a, ...part } : a)) as [Army, Army] };
    if (!run.going) return this.arenaSet(setup);
    setArena(setup);
    run.setup = setup;
    run.retold = [...new Set([...(run.retold ?? []), nextGame(run)])];
    this.openings = null;
    tellAnew(this.state, setup, army);
    this.showOrders();
    this.drawPage();
    this.drawArena();
  }

  /** Whether the armies can still be drawn up: nothing has been played. */
  private get arranging(): boolean {
    return !!this.arena && !this.arena.going && !this.arena.results.length && !this.leaving && !this.phone?.active;
  }

  /** Take hold of what stands on this tile: a unit, or else a flag. */
  private carry(t: Point): boolean {
    if (!this.arranging) return false;
    const unit = unitAt(this.state, t.x, t.y);
    // a flag flies over the tile to the right of its own as well
    const flag = [t.x, t.x - 1].map((x) => this.state.objectives.find((o) => !o.unit && o.x === x && o.y === t.y)).find((o) => o);
    if (!unit && !flag) return false;
    const side = unit ? unit.side : flag!.owner;
    this.carried = { army: SIDES.indexOf(side) as 0 | 1, what: unit ? unit.id.slice(2) : THE_FLAG, mark: this.add.graphics().setDepth(20) };
    this.carryTo(t);
    return true;
  }

  private carryTo(t: Point | null) {
    const c = this.carried;
    if (!c || !this.arena) return;
    c.mark.clear();
    if (!t) return;
    const fits = !!place(this.arena.setup, c.army, c.what, t);
    const [x, y] = [centerX(t.x), centerY(t.y)];
    c.mark.lineStyle(4, 0x101c44, 1).strokeRect(x - TILE / 2, y - TILE / 2, TILE, TILE).lineStyle(2, fits ? 0xffd84a : 0xe0432e, 1).strokeRect(x - TILE / 2, y - TILE / 2, TILE, TILE);
    // not by color alone
    if (!fits) c.mark.lineBetween(x - 14, y - 14, x + 14, y + 14).lineBetween(x + 14, y - 14, x - 14, y + 14);
  }

  private putDown(t: Point | null) {
    const c = this.carried;
    this.carried = null;
    c?.mark.destroy();
    const setup = c && t && this.arena && place(this.arena.setup, c.army, c.what, t);
    if (setup) this.arenaSet(setup);
  }

  /** Music and sounds off, or back to the player's settings. Their settings themselves are not changed. */
  private quieten(on: boolean) {
    music.setQuiet(on);
    if (!on) sfx.quiet = false;
  }

  /** The computer's units are moving and fighting: that goes at the speed the player has chosen. */
  private brisk = false;

  /** Whether the computer's turn goes by at once. */
  private instant(): boolean {
    return this.brisk && getTurnSpeed() === 'instant';
  }

  /** What the computer does from here on goes at the player's Computer turns speed, or at the usual one again. */
  private hasten(on: boolean) {
    this.brisk = on && !this.player && !this.state.scenario.tutorial;
    if (!this.testing) this.pace(false);
  }

  /** Run animations and pauses many times faster, with no sound, or at normal speed. What is said is never hurried. */
  private pace(fast: boolean) {
    const turn = this.brisk && !this.dialogResolve ? TURN_SPEEDS[getTurnSpeed()] : this.together && !this.dialogResolve ? GROUP_SPEED : 1;
    const k = fast || (this.film && !this.film.rolling) ? TURN_SPEEDS.instant : this.player && this.mode !== 'over' ? this.speed : turn;
    this.tweens.timeScale = k;
    this.time.timeScale = k;
    this.anims.globalTimeScale = k;
    sfx.quiet = fast || turn === TURN_SPEEDS.instant;
  }

  /** Shake the screen, unless things go by too fast for it. */
  private shake(ms: number, amount: number) {
    if (this.time.timeScale < TURN_SPEEDS.instant) shake(this, ms, amount);
  }

  private tallyText: Phaser.GameObjects.Text | null = null;

  private tallyLabel(): string {
    return tallyLine(getTally(this.tallyKey), this.state.scenario);
  }

  /** The balance test's count, at the top left of the screen. Click it to start again; point at it for how they ended. */
  private buildTally(x: number, y: number) {
    const text = this.add
      .text(x, y, this.tallyLabel(), { ...lettering(18, 'bold'), color: '#ffd84a' })
      .setDepth(60)
      .setInteractive({ useHandCursor: true });
    this.tallyText = text;
    let tip: Phaser.GameObjects.Container | null = null;
    const hideTip = () => {
      tip?.destroy();
      tip = null;
    };
    onPoint(text, () => {
      hideTip();
      const t = this.add.text(text.x + 8, 56, tallyDetail(getTally(this.tallyKey), this.state.scenario), { ...lettering(14), color: INK, lineSpacing: 2 });
      const bg = this.add.rectangle(text.x, 48, t.width + 16, t.height + 16, PAPER_FILL).setOrigin(0).setStrokeStyle(1.5, 0x101c44);
      tip = this.add.container(0, 0, [bg, t]).setDepth(210);
    }, hideTip);
    text.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      resetTally(this.tallyKey);
      text.setText(this.tallyLabel());
      hideTip();
    });
    text.once('destroy', hideTip);
  }

  /** What the battle cost each side, in a small table that ends at `foot`. The battle summary has the rest. */
  private showCost(layer: Phaser.GameObjects.Container, x: number, foot: number, w: number) {
    const { losses } = this.state;
    const rows: [string, (s: Side) => number][] = [
      ['Units lost', (s) => losses[s].units],
      ['Men lost, about', (s) => menLost(this.state, s)],
    ];
    const [size, line] = this.phone.active ? [21, 31] : [18, 27];
    const top = foot - line - rows.length * line;
    layer.add(this.add.rectangle(x, top - 10, w, 2, 0x8a97bd).setOrigin(0));
    SIDES.forEach((s, i) => {
      const right = x + w - (1 - i) * 125;
      layer.add(this.add.text(right, top, sideIn(this.state.scenario, s).name, { ...lettering(size - 1, 'bold'), color: SIDE[s].ink }).setOrigin(1, 0));
      rows.forEach(([, of], r) => layer.add(this.add.text(right, top + line * (r + 1), of(s).toLocaleString('en-US'), { ...lettering(size), color: INK }).setOrigin(1, 0)));
    });
    rows.forEach(([label], r) => layer.add(this.add.text(x, top + line * (r + 1), label, { ...lettering(size), color: INK })));
  }

  /** The medal for a win, its stars one after another, and what the next star takes. */
  private showAward(layer: Phaser.GameObjects.Container, award: Award, side: Side, x: number, y: number, w: number) {
    const { win, first, before } = award;
    const medal = makeMedal(this, this.battleId, win.stars, x + 62, y + 94, 3);
    layer.add([this.add.rectangle(x, y - 6, w, 2, 0x8a97bd).setOrigin(0), medal]);
    medal.setScale(0);
    this.tweens.add({ targets: medal, scale: 3, duration: 350, ease: 'Back.Out' });
    const tx = x + 138;
    for (let i = 0; i < MAX_STARS; i++) {
      const at = tx + 28 + i * 56;
      layer.add(makeStar(this, false, at, y + 32, 4));
      if (i >= win.stars) continue;
      const star = makeStar(this, true, at, y + 32, 4).setScale(0);
      layer.add(star);
      this.tweens.add({ targets: star, scale: 1, delay: 450 + i * 350, duration: 250, ease: 'Back.Out', onStart: () => sfx.play((s, t) => s.beep(t)) });
    }
    const goals = goalsFor(this.battleId, side);
    const next = goals?.[win.stars - 1];
    const news = first ? 'New medal!' : before > win.stars ? `Your best: ${before} stars` : before === win.stars ? `${win.stars === 1 ? 'One star' : `${win.stars} stars`} again.` : 'A new best score!';
    const lines = [goals && `${win.left ?? 0}% of your army is still standing.`, next && `Keep ${next}% for ${win.stars + 1} stars.`].filter(Boolean).join('\n');
    layer.add([
      this.add.text(tx, y + 72, news, { ...lettering(20, 'bold'), color: INK }),
      this.add.text(tx, y + 102, lines, { ...lettering(17), color: '#55607f', lineSpacing: 3 }).setWordWrapWidth(w - 138),
    ]);
  }

  // ---------------------------------------------------------------------------
  // Input
  // ---------------------------------------------------------------------------

  /** The place on the map under the pointer, or null beside a map that is zoomed in. */
  private underPointer(p: Phaser.Input.Pointer): Point | null {
    return this.zoom.on ? this.zoom.under(p) : { x: p.worldX, y: p.worldY };
  }

  private tileFromPointer(p: Phaser.Input.Pointer): Point | null {
    const at = this.underPointer(p);
    if (!at) return null;
    const x = Math.floor((at.x - MAP_X) / TILE);
    const y = Math.floor((at.y - MAP_Y) / TILE);
    if (x < 0 || y < 0 || x >= this.state.scenario.width || y >= this.state.scenario.height) return null;
    return { x, y };
  }

  private onPointerMove(p: Phaser.Input.Pointer) {
    if (this.phone.active) return this.phone.move(p);
    if (this.carried) return this.carryTo(this.tileFromPointer(p));
    if (this.box && this.dragBox(p)) return;
    if (this.zoom.drag(p)) return;
    const t = this.tileFromPointer(p);
    if (this.drawing && !p.isDown) this.dropLine(); // let go of where the game could not see it
    if (t && p.isDown) {
      if (this.drawing) this.drawLine(t);
      else if (this.finger?.id === p.id && this.finger.tile && this.canDraw && !isTile(this.finger.tile, t)) this.drawLine(t, this.finger.tile);
    }
    this.pointAt(this.playBar?.covers(p) ? null : t);
  }

  /** The work the player can draw a line of now, by dragging over the map. */
  private get canDraw(): LineKind | null {
    const kind = this.mode === 'targeting' && !this.lesson && !this.dialogResolve ? this.working?.kind : undefined;
    return this.selected && can(this.selected.type, 'builds') && (kind === 'dig' || kind === 'spike' || kind === 'bridge') ? kind : null;
  }

  private drawLine(t: Point, from?: Point) {
    const line = drawOn(this.drawing ?? (from ? [from] : []), t);
    if (this.drawing && line.length === this.drawing.length) return;
    this.drawing = line;
    this.aim = null;
    this.drawOverlay();
    this.refreshInfo();
  }

  private dropLine() {
    if (!this.drawing) return;
    this.drawing = null;
    this.drawOverlay();
    this.refreshInfo();
  }

  /** The line is drawn: a single tile is a click like any other. */
  private endLine(touch: boolean) {
    const drawn = this.drawing;
    const kind = this.canDraw;
    this.drawing = null;
    if (!drawn || !kind) return;
    if (drawn.length === 1) return this.onTile(drawn[0], touch);
    this.orderLine(kind, drawn);
  }

  /** Tell the selected engineers to work along these tiles, starting now. */
  private orderLine(kind: LineKind, drawn: Point[]) {
    const u = this.selected;
    const d = this.dest;
    if (!u || !d) return;
    const line = lineOrder(this.state, kind, drawn, u);
    const step = lineStep(this.state, { ...u, line }, true);
    const moved = d.x !== u.x || d.y !== u.y;
    if (!line || (!moved && step.do === 'halt')) {
      const at = drawn.at(-1)!;
      // all of it is another unit's work already: a second unit there would stand idle
      const theirs = !line && drawn.map((p) => worksThere(this.state, kind, p, u)).find((v) => !!v);
      const none = { dig: 'Nowhere to dig here', spike: 'No room for logs here', bridge: 'No water to bridge here' }[kind];
      this.popText(centerX(at.x), centerY(at.y) - 10, line ? 'No way there' : theirs ? `${theirs.name} has that order already` : none, '#ffd84a');
      if (theirs) this.state.log.push(`${u.name} gets no order: ${theirs.name} has orders for that work already, and one unit does a tile in one turn.`);
      this.drawOverlay();
      return this.refreshInfo();
    }
    // engineers who have moved this turn start on the next
    if (moved || step.do === 'wait') return this.finishHumanAction({ unitId: u.id, to: d, then: 'wait' }, line);
    if (step.do === 'work') return this.finishHumanAction({ unitId: u.id, to: d, then: 'work', work: kind, at: step.at }, line);
    if (step.do === 'move') this.finishHumanAction({ unitId: u.id, to: step.to, then: 'wait' }, line, true);
  }

  /** Takes a line off the engineers' orders once there is nothing left of it to do. */
  private closeLine(u: Unit | undefined) {
    // (and off those of any other unit whose work somebody else has done: it waits for orders again at once)
    for (const v of this.state.units) if (v !== u && v.side === u?.side && v.line && !lineLeft(this.state, v.line).length) v.line = undefined;
    if (!u?.line || lineLeft(this.state, u.line).length) return;
    if (u.line.tiles.length > 1) {
      this.state.log.push(`${u.name} finishes its ${{ dig: 'line of trenches', spike: 'line of spiked logs', bridge: 'bridge' }[u.line.kind]}.`);
      this.popText(centerX(u.x), centerY(u.y) - 26, u.line.kind === 'bridge' ? 'Bridge done!' : 'Line done!', '#ffd84a');
    }
    u.line = undefined;
  }

  private pointAt(t: Point | null) {
    if ((t?.x ?? -1) === this.hover?.x && (t?.y ?? -1) === this.hover?.y) return;
    this.hover = t && { x: t.x, y: t.y }; // the tile, not the unit on it, which may march off
    this.noteObjective(t);
    this.drawOverlay();
    this.refreshInfo();
  }

  /** The finger on the map, and the tile it came down on. */
  private finger: { id: number; tile: Point | null } | null = null;

  /** The tile an attack or a job is aimed at on a touch screen, where a second tap on it gives the order. */
  private aim: Point | null = null;

  /** Whether the player can give orders now. */
  private get listening(): boolean {
    return !this.dialogResolve && this.mode !== 'busy' && this.mode !== 'over' && this.controllers[this.state.active] === 'human';
  }

  /** Whether the computer is playing, in a battle, a watched one or a replay: the player can look, but not give orders. */
  private get watching(): boolean {
    return !this.dialogResolve && this.mode === 'busy' && this.controllers[this.state.active] !== 'human';
  }

  /** A click while the computer plays: a unit or a crab stays in the side panel until another is clicked, or an empty tile. */
  private examine(t: Point | null) {
    if (!t) return;
    this.forgetStep();
    this.pinned = null;
    this.chainUnit = null;
    const crab = crabAt(this.state, t.x, t.y);
    const u = crab ? undefined : unitAt(this.state, t.x, t.y);
    this.crabFocus = crab ? crab.id : null;
    if (u) return this.stepTo(u);
    this.held = !!crab;
    if (crab) sfx.play((s, at) => s.beep(at));
    this.refreshInfo();
  }

  /** The battle as a phone shows it (ui/phoneView.ts), which does nothing on anything larger. */
  private phone!: PhoneView;
  private dialogBox: { x: number; y: number; w: number; h: number } | null = null;
  /** Things in the dialog's layer that point out places on the map, and those a phone has no use for. */
  private dialogMarks = new Set<Phaser.GameObjects.GameObject>();
  private dialogHidden = new Set<Phaser.GameObjects.GameObject>();
  /** Professor Lowe's, while it is over the map. */
  private balloon: Balloon | null = null;
  /** Those that bring reinforcements. */
  private trains!: Trains;

  /** The map brought closer with the mouse wheel (ui/mapZoom.ts). */
  private zoom!: MapZoom;
  private aroundMap = new Set<Phaser.GameObjects.GameObject>();

  private makeZoom(): MapZoom {
    this.aroundMap = new Set();
    return new MapZoom(this, {
      size: this.state.scenario,
      frame: () => this.aroundMap,
      layers: () => [this.mapLayer, this.unitLayer, this.markLayer, this.aimLayer, this.ownLayer, this.overlay, this.marchLabels, this.tollMarks, this.fireLayer].flatMap((o) => o ?? []),
      whole: () => this.dialogResolve !== null || this.mode === 'over',
      still: () => this.mode === 'menu' || (this.mode === 'group' && !this.groupAim) || !!this.box || this.mode === 'endWarning' || this.optionsOpen() || (this.children.list as Phaser.GameObjects.Container[]).some((o) => o.depth >= 150 && o.visible && o !== (this.playBar as Phaser.GameObjects.Container | null)),
      room: () => (this.panelAway() ? { w: GAME_W - MAP_X - 8, h: GAME_H - 8 - MAP_Y } : null),
      off: () => this.phone.active || !!this.film || !!this.state.scenario.tutorial,
    });
  }

  /** The arrow on the edge of the side panel that hides it, and brings it back from the edge of the screen. */
  private panelTab: { hide: Button; back: Button } | null = null;

  private buildPanelTab() {
    this.panelTab = null;
    // a finger can't drag the larger map here (a phone has its own view), and a lesson needs the panel
    if (this.film || touching() || this.state.scenario.tutorial) return;
    const tab = (x: number, label: string, to: boolean) => {
      const b = makeButton(this, x, MAP_Y + 300, 24, 52, label, () => {
        setPanelHidden(to);
        this.drawPanelTab();
      }, { fontSize: 20 }).setDepth(49);
      this.zoom.over.add(b);
      return b;
    };
    this.panelTab = { hide: tab(PANEL_X - 18, '>', true), back: tab(GAME_W - 26, '<', false) };
    this.drawPanelTab();
  }

  private drawPanelTab() {
    this.panelTab?.hide.setVisible(!this.panelAway() && !this.phone?.active);
    this.panelTab?.back.setVisible(this.panelAway());
    this.drawPage();
  }

  /** Whether the side panel is hidden now. It comes back while something is asked there, and while the whole map has to be seen, as when someone talks. */
  private panelAway = () => !!this.panelTab && getPanelHidden() && !this.phone?.active && !this.dialogResolve && this.mode !== 'over' && this.mode !== 'endWarning';

  /** Bring tiles into view, on a phone or on a map that is zoomed in. */
  private show(tiles: Point[], margin = 1) {
    this.phone.revealTiles(tiles, margin);
    this.zoom.reveal(tiles);
  }

  private makePhoneView(): PhoneView {
    const waiting = () => !!this.lesson && !this.dialogResolve && this.mode === 'idle' && !this.unitTask && !this.lookTask;
    const mine = () => this.controllers[this.state.active] === 'human';
    return new PhoneView(this, {
      size: this.state.scenario,
      banner: () => (this.crabBarUp ? { x: CRAB_BAR.x - 3, y: this.crabBarY() - 2, w: this.crabBarWidth + 6, h: CRAB_BAR.h + 4 } : null),
      dialogLayer: this.dialogLayer,
      dialog: () => (this.dialogResolve && this.dialogBox ? { box: this.dialogBox, onMap: this.dialogMarks, hidden: this.dialogHidden } : null),
      detailsHeight: () => {
        if (this.mode === 'menu' || this.mode === 'endWarning' || this.mode === 'over' || !(this.hover || this.selected || this.stepped || this.crabFocus !== null)) return 0;
        return this.infoText.y + this.infoText.height + 8 - (MAP_Y + 215 + this.low);
      },
      brief: () => (this.lesson ? null : this.brief),
      needed: () => {
        const at = (list: Iterable<Point>, worth: number) => [...list].map(({ x, y }) => ({ x, y, worth }));
        const about = [this.aim, this.dest, this.selected, this.steppedUnit(), this.hover].filter((p) => !!p);
        const enemies = this.mode === 'targeting' ? this.working?.tiles ?? [...this.targets, ...this.walls] : this.mode === 'selected' ? [...this.strikeSpots().keys()].map((id) => getUnit(this.state, id)!) : [];
        const waiting = ['idle', 'selected'].includes(this.mode) ? this.state.units.filter((u) => awaitsOrders(this.state, u)) : [];
        // with a unit chosen, where it can go matters more than the others that wait
        const chosen = this.mode === 'selected';
        return [...at(about, 100), ...at(enemies, 25), ...at(waiting, chosen ? 2 : 8), ...at(chosen ? this.reach?.values() ?? [] : [], 8), ...at(this.enemyPreview?.values() ?? [], 1)];
      },
      focus: () => this.dest ?? this.selected ?? this.steppedUnit() ?? this.hover,
      watch: () => {
        if (this.mode === 'endWarning') return { keep: this.warned, point: [], one: true };
        if (this.lesson) return { keep: this.lessonPoint ? [this.lessonPoint] : [], point: [] };
        const u = this.selected;
        const about = [this.aim ?? this.dest, u ?? this.steppedUnit()].filter((p) => !!p);
        const targets = this.mode === 'targeting' ? this.working?.tiles ?? [...this.targets, ...this.walls] : [];
        const waiting = ['idle', 'selected'].includes(this.mode) ? this.state.units.filter((v) => awaitsOrders(this.state, v)) : [];
        return { keep: this.mode === 'menu' ? [this.dest ?? u, this.pendingMarch].filter((p) => !!p) : [...about, ...targets], point: [...waiting, ...(this.mode === 'selected' && u ? targetsFrom(this.state, u, u) : [])] };
      },
      note: () => {
        if (this.mode === 'endWarning' && this.phone.hasStrip) return null;
        if (this.mode === 'endWarning') return { x: PANEL_X, y: GAME_H - 232, w: PANEL_W, h: 224, asks: true, left: emptierSide(this.warned.map((u) => u.x), this.state.scenario.width) === 'left' };
        if (this.historyNote?.visible) return this.historyBox;
        return this.hintText?.text ? { x: PANEL_X + 6, y: MAP_Y + 436, w: PANEL_W - 12, h: GAME_H - 76 - (MAP_Y + 436) } : null;
      },
      headline: () => {
        const over = this.state.result;
        const s = over?.winner ?? this.state.active;
        const wagons = (this.state.scenario.protect || this.state.scenario.exit) && this.objText.text.split('\n')[1];
        const goal = over ? over.detail : this.objRows.length && !liveCrabs(this.state).length ? [...(wagons ? [wagons] : []), ...this.objRows.map((r, i) => heldBy(r.text.replace(FLAG_GAP, ' '), this.state.objectives[i].owner, getSideLetters(), this.state.scenario)), ...(this.holdText?.text ? [this.holdText.text] : [])].join('   ') : this.objText.text.split('\n★').slice(this.objText.text.includes('\n★') ? 1 : 0).map((t, i, all) => (all.length > 1 || i ? `★${t}` : t)).join('   ');
        return { title: `${this.turnLabel()}  ·  ${over ? `${sideIn(this.state.scenario, s).name} victory` : mine() ? `${bareSideIn(this.state.scenario, s)} to move` : `${TheyIn(this.state.scenario, s)} ${oneOrManyIn(this.state.scenario, s, 'is', 'are')} moving`}`, color: SIDE[s].inkOnBar, goal, time: timeOf(this.state), state: this.state };
      },
      canEndTurn: () => this.canEndTurn(),
      endLabel: () => (this.canPause ? (this.paused ? 'Play' : 'Pause') : 'End Turn'),
      canGoBack: () => this.canGoBack,
      canUndo: () => this.canUndo(),
      canRedo: () => this.canRedo(),
      canStep: () => this.canStep(),
      actions: () => (this.mode === 'menu' ? this.deeds.map((d) => ({ ...d, picture: deedPicture(d.label) })) : null),
      confirm: () => {
        const at = this.mode === 'targeting' && !this.dialogResolve ? this.aim : null;
        return at && { label: this.working ? WORK_LABEL[this.working.kind] : 'Attack', go: () => this.onTile(at, true) };
      },
      asks: () => (this.mode === 'endWarning' ? { title: canStillAct(this.warned.length), text: 'Highlighted on the map. Click one to give it orders.', yes: { label: 'End turn anyway', go: () => this.tryEndTurn() }, no: { label: 'Keep playing', go: () => this.cancel() } } : null),
      waiting: () => this.state.units.filter((u) => awaitsOrders(this.state, u)).length,
      pace: () => (this.watching && !this.player ? { label: `Moves: ${getTurnSpeed()}`, go: () => setTurnSpeed(getTurnSpeed() === 'normal' ? 'fast' : getTurnSpeed() === 'fast' ? 'instant' : 'normal') } : null),
      corps: () => (this.lesson ? [] : this.corpsHere().flatMap(({ side, rows }) => rows.map((e) => {
        const on = this.listed?.corps === e;
        return { side, name: corpsLabel(this.state, e), mark: e.mark, color: e.color, on, go: () => {
          this.list(on ? null : { side, corps: e });
          const units = on ? [] : this.listOf({ side, corps: e });
          if (units.length) this.phone.revealTiles(this.phone.hasRoomFor(units) ? units : units.slice(0, 1), 1);
        } };
      }))),
      likely: () => {
        if (this.mode === 'targeting') return { tiles: this.working?.tiles ?? [...this.targets, ...this.walls], reach: 0.6 };
        if (this.mode === 'selected') return { tiles: [...(this.reach?.values() ?? []), ...this.state.units], reach: 0.2 };
        return { tiles: this.state.units.filter((u) => u.side === this.state.active && !u.acted).concat(this.state.units), reach: 0.35 };
      },
      step: (by) => this.stepUnits(by),
      undo: () => this.undo(),
      redo: () => this.redo(),
      pressEnd: waiting,
      myTurn: () => mine() && this.mode !== 'busy' && this.mode !== 'over',
      army: () => armyTiles(this.state),
      objectives: () => (this.lesson ? [] : this.state.objectives.map(({ x, y }) => ({ x, y }))),
      topBar: this.topBar,
      endTurn: () => this.tryEndTurn(),
      back: () => this.cancel(),
      threats: () => (this.lesson || this.player ? null : { on: this.threatsOn, go: () => this.toggleThreats() }),
      reach: () => (this.lesson || this.player ? null : { on: this.reachOn, go: () => this.toggleReach() }),
      orders: () => (this.lesson || this.player ? null : () => void this.readOrders()),
      hurry: () => this.hurryDialog(),
      tap: (t) => {
        this.pointAt(t);
        this.onTile(t, true);
      },
      draws: () => !!this.canDraw,
      draw: (t, from) => t && this.drawLine(t, this.drawing ? undefined : from ?? undefined),
      drawn: (done) => (done ? this.endLine(true) : this.dropLine()),
      dismiss: () => {
        this.forgetStep();
        this.pointAt(null);
      },
      options: (right, top) => this.showOptions(right, top),
      played: () => (this.player && !this.film ? this.played() : null),
      replay: () => (this.player ? { button: this.paused ? 'Play' : 'Pause', speed: `Speed: ${this.speed}x`, faster: () => this.faster(), dialog: `Dialog: ${this.replayTalk ? 'on' : 'off'}`, talk: () => this.toggleTalk(), playOn: () => this.askToPlayOn() } : null),
      leave: () => this.askToLeave(),
      log: () => this.shownLog(),
    });
  }

  /** The mouse acts at once. A finger first shows what is under it, and acts when it lifts from the same place. */
  private onPress(p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[] = []) {
    if (this.phone.active) return this.phone.press(p, over);
    if (!p.wasTouch) {
      if (this.dialogResolve) return; // dialog has its own click zone
      if (p.rightButtonDown()) return this.held && this.watching ? this.letGo() : this.cancel();
      const t = this.tileFromPointer(p);
      if (t && this.carry(t)) return;
      if (t && this.canDraw) return this.drawLine(t); // the order is given when the button is let go
      if (t && this.canBox(p)) {
        this.box = { from: this.overMap(p), at: { x: p.x, y: p.y }, tile: t, more: p.event.shiftKey, drawn: false };
        return; // a click counts when it is let go: this may be the first corner of a box
      }
      if (this.zoom.press(p)) return; // it may be a drag of the map
      return this.onTile(t);
    }
    if (this.drawing) this.dropLine();
    const second = this.input.manager.pointers.some((f) => f !== p && f.wasTouch && f.isDown);
    this.finger = null;
    if (second) return; // two fingers give no orders
    if (this.listening || this.watching) this.finger = { id: p.id, tile: this.tileFromPointer(p) };
    this.onPointerMove(p);
  }

  private onLift(p: Phaser.Input.Pointer) {
    if (this.phone.active) return this.phone.lift(p);
    if (this.carried) return this.putDown(this.tileFromPointer(p));
    if (this.box) return this.endBox();
    if (this.zoom.lift() && !p.wasTouch && !this.dialogResolve) return this.onTile(this.tileFromPointer(p));
    const f = this.finger;
    if (this.drawing && (!p.wasTouch || f?.id === p.id)) {
      this.finger = null;
      return p.wasCanceled ? this.dropLine() : this.endLine(p.wasTouch);
    }
    if (!f || f.id !== p.id) return;
    this.finger = null;
    if (!isTap(p)) return;
    this.pointAt(f.tile); // it may have wandered over the edge of the tile
    this.onTile(f.tile, true);
  }

  /** On a touch screen, aims at a tile first. Whether it was aimed at already, so that this tap gives the order. */
  private confirmed(t: Point, touch: boolean): boolean {
    if (!touch || (this.aim && this.aim.x === t.x && this.aim.y === t.y)) return true;
    this.takeAim(t);
    return false;
  }

  private takeAim(t: Point) {
    this.aim = { x: t.x, y: t.y };
    this.pointAt(t);
    this.refreshInfo();
    if (!this.phone.active) this.popText(centerX(t.x), centerY(t.y) - 10, `${touching() ? 'Tap' : 'Click'} to ${this.working ? 'do it' : 'attack'}`, '#ffd84a');
  }

  /** A click or a tap on a tile of the map, or beside it. */
  private onTile(t: Point | null, touch = false) {
    if (this.watching) return this.examine(t);
    if (!this.listening) return;
    this.forgetStep();
    if (this.twice(t)) return;
    if (this.mode === 'endWarning') {
      if (!t) return;
      this.closeEndWarning(); // then treat it as a normal click on the map
    }

    switch (this.mode) {
      case 'idle': {
        if (this.examineArrival(t)) return;
        if (!t) return;
        // a crab: its details stay in the side panel until something else is clicked
        const crab = crabAt(this.state, t.x, t.y);
        this.crabFocus = crab ? crab.id : null;
        if (crab) {
          sfx.play((s, at) => s.beep(at));
          this.refreshInfo();
          return;
        }
        const u = unitAt(this.state, t.x, t.y);
        this.clearHistory();
        if (u && u.side === this.state.active && this.lesson && u.id !== this.unitTask?.unit) return this.nudge(t);
        if (this.lookTask && u?.id !== this.lookTask) return this.nudge(t);
        if (u && u.side === this.state.active && !u.acted) return this.select(u);
        this.chainUnit = u ?? null;
        if (u && u.side === this.state.active) this.showHistory(u); // done for the turn, but still worth reading about
        if (u && u.side !== this.state.active) {
          // show the enemy's movement range as a planning aid
          this.enemyPreview = this.enemyPreview && this.selectedPreviewId === u.id ? null : reachableTiles(this.state, { ...u, moved: false });
          this.selectedPreviewId = this.enemyPreview ? u.id : null;
          if (!this.enemyPreview) this.chainUnit = null;
          this.drawOverlay();
          if (this.lookTask === u.id && this.enemyPreview) {
            this.mode = 'busy';
            void this.nextLesson().then(() => {
              if (this.state.result) return;
              this.mode = 'idle';
              this.drawOverlay();
            });
          }
          return;
        }
        this.enemyPreview = null;
        this.drawOverlay();
        return;
      }
      case 'selected': {
        if (!t || !this.selected || !this.reach) return this.clearSelection();
        const goal = this.unitTask && (this.unitTask.march ?? this.unitTask.to);
        if (goal && (goal.x !== t.x || goal.y !== t.y)) return this.nudge(t);
        if (!this.via.length && this.reach.has(key(t.x, t.y))) return void this.chooseDestination(t);
        // clicking an enemy you can hit from where you stand
        const other = unitAt(this.state, t.x, t.y);
        if (other && other.side === this.state.active && !other.acted) return this.select(other);
        // a click on an enemy within reach is enough: it goes to the best place for that, and the next click attacks
        const spot = other && !this.lesson && !goal && !this.via.length && this.strikeSpots().get(other.id);
        // a click on a wall it can batter does the same: it goes where it can reach that wall, and the next click attacks it
        const foe = !other || other.side !== this.state.active;
        const ram = foe && !this.lesson && !goal && !this.via.length && this.batterSpots().get(key(t.x, t.y));
        // an enemy on that wall is struck by the same attack
        if (ram) return void this.chooseDestination(ram, undefined, t);
        if (spot) return void this.chooseDestination(spot, other);
        const wall = other && this.blocked().find((b) => b.target === other)?.by[0];
        if (wall) {
          // say why, and keep the unit chosen
          this.hover = t;
          this.drawOverlay();
          const ground = terrainAt(this.state, wall.x, wall.y);
          return this.sayOver(wall, `${this.state.scenario.terrainNames?.[ground] ?? TERRAIN[ground].label} in the way`);
        }
        if (other && other.side !== this.state.active && !this.lesson) return this.sayWhyNot(this.selected, other);
        const plan = (!other || other === this.selected) && this.marchPlan(t);
        if (plan) {
          this.pendingMarch = t;
          return void this.chooseDestination(plan.stop);
        }
        this.clearSelection();
        if (other && other.side === this.state.active) {
          this.showHistory(other);
          this.chainUnit = other;
          this.drawOverlay();
        }
        this.examineArrival(t);
        return;
      }
      case 'group':
        return this.onGroupTile(t);
      case 'menu': {
        // a click on an enemy in range takes aim at it, as Attack does; anywhere else goes back a step
        const inRange = this.menuTargets();
        const walls = this.menuWalls();
        const foe = t && [...walls, ...inRange].find((u) => u.x === t.x && u.y === t.y);
        if (!foe) {
          const other = t && unitAt(this.state, t.x, t.y);
          if (other && other.side !== this.state.active && this.selected && !this.lesson && !this.blocked().some((b) => b.target === other)) this.sayWhyNot(this.selected, other, this.dest ?? undefined);
          return this.cancel();
        }
        this.startTargeting(inRange, walls);
        if (!this.aim) this.takeAim(foe);
        return;
      }
      case 'targeting': {
        if (!t) return this.cancel();
        if (this.working && this.selected && this.dest) {
          const at = this.working.tiles.find((p) => p.x === t.x && p.y === t.y);
          if (!at) return this.cancel();
          const task = this.unitTask;
          if (task?.at && (task.at.x !== at.x || task.at.y !== at.y)) return this.nudge(task.at);
          if (!this.confirmed(at, touch)) return;
          if (this.working.later) return this.orderLine(this.working.kind as LineKind, [at]);
          return this.finishHumanAction({ unitId: this.selected.id, to: this.dest, then: 'work', work: this.working.kind, at });
        }
        if (this.selected && this.dest && this.walls.some((p) => p.x === t.x && p.y === t.y)) {
          if (!this.confirmed(t, touch)) return;
          return this.finishHumanAction({ unitId: this.selected.id, to: this.dest, then: 'work', work: 'batter', at: { x: t.x, y: t.y } });
        }
        const target = this.targets.find((u) => u.x === t.x && u.y === t.y);
        if (!target || !this.selected || !this.dest) return this.cancel();
        if (this.unitTask && target.id !== this.unitTask.target) return this.nudge(t);
        if (!this.confirmed(t, touch)) return;
        const action: UnitAction = { unitId: this.selected.id, to: this.dest, then: 'attack', targetId: target.id };
        this.finishHumanAction(action);
        return;
      }
    }
  }

  private selectedPreviewId: string | null = null;

  /**
   * Clicking an arrow keeps its ghosts on the map, and clicking one of them shows
   * its details and how far it could go. They take no orders. A click anywhere
   * else puts them away, and returns false so that it does its usual job too.
   */
  private examineArrival(t: Point | null): boolean {
    const ghost = this.pinned && t && this.ghostAt(t);
    const arrow = !ghost && t && !unitAt(this.state, t.x, t.y) ? this.arrivals.find((a) => a.arrow.visible && a.tile.x === t.x && a.tile.y === t.y) ?? this.hoveredArrival() : null;
    const had = this.pinned;
    if (!ghost) this.pinned = arrow || null;
    if (!ghost && !arrow) {
      if (had) {
        this.chainUnit = null;
        this.enemyPreview = null;
        this.drawOverlay();
        this.refreshInfo();
      }
      return false;
    }
    sfx.play((s, time) => s.beep(time));
    this.clearHistory();
    this.chainUnit = ghost || null;
    this.enemyPreview = null;
    this.selectedPreviewId = null;
    this.drawOverlay();
    this.refreshInfo();
    return true;
  }

  private ghostAt(t: Point): Unit | undefined {
    return this.ghostUnits.find((u) => u.x === t.x && u.y === t.y);
  }

  private select(u: Unit) {
    sfx.play((s, t) => s.beep(t));
    this.via = [];
    this.selected = u;
    this.chainUnit = u;
    this.reach = reachableTiles(this.state, u);
    this.enemyPreview = null;
    this.mode = 'selected';
    this.tollMarks?.getByName(key(u.x, u.y))?.destroy(); // its mark has been seen, and lies over its face
    this.showHistory(u);
    this.drawOverlay();
    this.refreshInfo();
    if (!this.lesson) this.phone.revealChoice([u, ...this.reach.values(), ...[...this.strikeSpots().keys()].map((id) => getUnit(this.state, id)!)]);
  }

  /** Which enemies the selected unit can strike this turn, and from where. */
  private strikeSpots(): Map<string, Point> {
    const u = this.selected;
    if (!u || !this.reach || crabAlive(this.state)) return new Map();
    if (this.spots?.reach !== this.reach) this.spots = { reach: this.reach, at: strikes(this.state, u) };
    return this.spots.at;
  }
  private spots: { reach: object; at: Map<string, Point> } | null = null;

  /** Over an enemy that can't be attacked now: why. The unit stays chosen. */
  private sayWhyNot(u: Unit, foe: Unit, from?: Point) {
    this.sayOver(foe, whyNot(this.state, u, foe, from));
  }

  /** The walls the chosen unit could batter this turn, each with the nearest place to do it from: where it stands, if it can. */
  private batterSpots(): Map<string, Point> {
    const spots = new Map<string, Point>();
    const u = this.selected;
    if (!u || !this.reach || !can(u.type, 'batters') || !this.state.scenario.walls) return spots;
    const from = [{ x: u.x, y: u.y, cost: -1 }, ...this.reach.values()].sort((a, b) => a.cost - b.cost);
    for (const p of from) for (const w of workTiles(this.state, u, p, 'batter')) if (!spots.has(key(w.x, w.y))) spots.set(key(w.x, w.y), { x: p.x, y: p.y });
    return spots;
  }

  /** Whom the chosen unit could attack from `p`. */
  private strikesFrom(p: Point): Unit[] {
    const u = this.selected!;
    return targetsFrom(this.state, { ...u, x: p.x, y: p.y, moved: u.moved || p.x !== u.x || p.y !== u.y }, p);
  }

  private boxWall(g: Phaser.GameObjects.Graphics, [x, y]: number[]) {
    g.fillStyle(0xc89a4a, 0.3).fillRect(tileX(x) + 1, tileY(y) + 1, TILE - 2, TILE - 2).lineStyle(3, 0x6b4a1c, 1).strokeRect(tileX(x) + 2.5, tileY(y) + 2.5, TILE - 5, TILE - 5);
  }

  /** The walls that the chosen unit could attack from `p`. */
  private wallsFrom(p: Point): Point[] {
    return workTiles(this.state, this.selected!, p, 'batter');
  }

  /** The same from where it is to go, while its orders are up. */
  private menuWalls(): Point[] {
    return this.mode === 'menu' && this.selected && this.dest && !this.lesson ? this.wallsFrom(this.dest) : [];
  }

  /** `strike`: the enemy it goes there to attack. `wall`: the wall it goes there to attack, with whoever stands on it. */
  private async chooseDestination(t: Point, strike?: Unit, wall?: Point) {
    if (!this.selected) return;
    this.mode = 'busy';
    this.clearToll();
    this.showChain(); // hidden on the march
    const path = pathFromReach(this.state, this.selected, this.reach!, t.x, t.y);
    await this.animatePath(this.selected.id, path);
    this.dest = t;
    this.turning = false;
    this.mode = 'menu';
    this.drawOverlay();
    this.openMenu();
    // clear of its orders, with two tiles on every side: who stands near decides whether it is a good place
    const { width, height } = this.state.scenario;
    const near = (v: number, max: number) => [Math.max(0, v - 2), Math.min(max - 1, v + 2)];
    const [xs, ys] = [near(t.x, width), near(t.y, height)];
    this.phone.revealChoice([{ x: xs[0], y: ys[0] }, { x: xs[1], y: ys[1] }]);
    if (!strike && !wall) return;
    this.startTargeting(this.strikesFrom(t), this.wallsFrom(t));
    if (!this.aim) this.takeAim(strike ?? wall!);
  }

  /** Whether the ground that the enemy can strike is shown. */
  private threatsOn = false;
  private threatened: { key: string; at: Map<string, number>; safe: Set<string> } | null = null;
  /** Whether the telescope is out: the ground that the one unit clicked can strike, whoever's it is. It or the field glasses, never both. */
  private reachOn = false;
  private scoped: { key: string; unit: Unit; at: Map<string, number>; safe: Set<string> } | null = null;
  /** The word blocked on each unit that stands where the enemy has it in range and cannot hit it, while its reach is shown. */
  private shelterLayer: Phaser.GameObjects.Container | null = null;

  /** The side whose reach the field glasses show: the enemy of whoever is at the screen. */
  private foe(): Side {
    const { active } = this.state;
    return otherSide(this.controllers[active] === 'human' ? active : this.ownSide);
  }

  /** How many units of the enemy could strike each tile next turn; empty when it is not shown. */
  private dangers(): Map<string, number> {
    if (!this.threatsOn || this.lesson || this.state.result) return new Map();
    const side = this.foe();
    const now = `${side}${this.state.turn}|${this.state.units.map((u) => `${u.id}${u.x},${u.y}${u.type}${u.stunned ? '!' : ''}${u.routed ? '~' : ''}`).join()}`;
    if (this.threatened?.key !== now) this.threatened = { key: now, at: threats(this.state, side), safe: sheltered(this.state, side) };
    return this.threatened.at;
  }

  /** The unit that the telescope is on: the one that was clicked last, the player's own or the enemy's. An enemy that was clicked is looked at without it too: engines behind a wall hardly move, and strike far beyond it. */
  private scopedUnit(): Unit | undefined {
    if (this.lesson || this.state.result) return undefined;
    if (!this.reachOn) return this.enemyPreview ? this.state.units.find((v) => v.id === this.selectedPreviewId && v.side !== this.state.active) : undefined;
    const u = this.selected ?? this.steppedUnit() ?? this.chainUnit ?? undefined;
    return u && this.state.units.includes(u) ? u : undefined;
  }

  /** What that unit could strike on its next turn, and what it has in range behind cover; nothing without the telescope or a unit. */
  private scope() {
    const unit = this.scopedUnit();
    if (!unit) return (this.scoped = null);
    const now = `${unit.id}${this.state.turn}|${this.state.units.map((u) => `${u.id}${u.x},${u.y}${u.type}${u.stunned ? '!' : ''}${u.routed ? '~' : ''}`).join()}`;
    if (this.scoped?.key !== now) this.scoped = { key: now, unit, at: threats(this.state, unit.side, unit), safe: sheltered(this.state, unit.side, unit) };
    return this.scoped;
  }

  private toggleThreats() {
    if (this.lesson || this.player || this.state.result) return;
    sfx.play((s, t) => s.beep(t));
    this.threatsOn = !this.threatsOn;
    if (this.threatsOn) this.reachOn = false;
    this.showLooking();
  }

  /** The telescope: what the one unit clicked can reach, a bar across each tile, and the ground that cover keeps it from striking. */
  private toggleReach() {
    if (this.lesson || this.player || this.state.result) return;
    sfx.play((s, t) => s.beep(t));
    this.reachOn = !this.reachOn;
    if (this.reachOn) this.threatsOn = false;
    this.showLooking();
  }

  private showLooking() {
    this.threatMark?.setVisible(this.threatsOn);
    this.reachMark?.setVisible(this.reachOn);
    this.drawOverlay();
    this.refreshInfo();
  }

  private blowTip: Phaser.GameObjects.Container | null = null;

  private hideBlow() {
    this.blowTip?.destroy();
    this.blowTip = null;
  }

  /** What the attack that the pointer is on would do, beside the enemy, with the way there and the tile it goes to. A phone has a card for it. */
  private showBlow(g: Phaser.GameObjects.Graphics) {
    this.hideBlow();
    const u = this.selected;
    const h = this.hover;
    if (!u || !h || this.phone.active || this.lesson || this.via.length) return;
    const way = (to: Point) => {
      const path = pathFromReach(this.state, u, this.reach!, to.x, to.y);
      for (const [w, color] of [[7, 0x101c44], [3.5, 0xfff8e0]]) {
        g.lineStyle(w, color, 0.9);
        for (let i = 1; i < path.length; i++) g.lineBetween(centerX(path[i - 1].x), centerY(path[i - 1].y), centerX(path[i].x), centerY(path[i].y));
      }
      for (const [r, color] of [[8, 0x101c44], [5.5, 0xffd84a]]) g.fillStyle(color, 1).fillCircle(centerX(to.x), centerY(to.y), r);
    };
    const enemy = unitAt(this.state, h.x, h.y);
    let from: Point | null = null;
    if (this.mode === 'selected' && this.reach) {
      if (!enemy && this.reach.has(key(h.x, h.y))) return way(h);
      from = (enemy && (this.batterSpots().get(key(h.x, h.y)) ?? this.strikeSpots().get(enemy.id))) ?? null;
      if (from && (from.x !== u.x || from.y !== u.y)) way(from);
    } else if (this.mode === 'targeting' && !this.working && enemy && (this.targets.includes(enemy) || this.walls.some((p) => p.x === h.x && p.y === h.y))) from = this.dest;
    else if (enemy && (this.menuTargets().includes(enemy) || this.menuWalls().some((p) => p.x === h.x && p.y === h.y))) from = this.dest;
    if (!enemy || !from) return;
    const f = forecast(this.state, u, enemy, from);
    const here = this.mode !== 'selected' || (from.x === u.x && from.y === u.y);
    this.blowTip = strikeTip(this, centerX(h.x), centerY(h.y), TILE, {
      health: enemy.hp, least: Math.min(enemy.hp, f.minDamage), most: Math.min(enemy.hp, f.maxDamage), back: f.canCounter ? f.counterMax : null, chance: f.onTarget,
      click: this.mode === 'targeting' ? 'Click to attack' : here ? 'Click to take aim' : 'Click to go there and aim',
    }, this.zoom.inView(), { x: centerX(from.x), y: centerY(from.y) }).setDepth(49);
  }

  /** The enemies that the chosen unit can attack from where it is to go, while its orders are up. */
  private menuTargets(): Unit[] {
    const [u, d] = [this.selected, this.dest];
    if (this.mode !== 'menu' || !u || !d || this.lesson) return [];
    return targetsFrom(this.state, { ...u, ...d, moved: u.moved || d.x !== u.x || d.y !== u.y }, d);
  }

  private openMenu() {
    const u = this.selected!;
    const d = this.dest!;
    const moved = d.x !== u.x || d.y !== u.y;
    const probe: Unit = { ...u, x: d.x, y: d.y, moved: u.moved || moved };
    const targets = targetsFrom(this.state, probe, d);
    let items: Deed[] = [];
    const task = this.unitTask; // a lesson offers only what it is teaching
    const walls = workTiles(this.state, probe, d, 'batter');
    if ((targets.length || walls.length) && (!task || task.target)) {
      items.push({
        label: 'Attack',
        fn: () => this.startTargeting(targets, walls),
        help: walls.length ? `Choose an enemy in range, or a city wall. ${WORK_HELP.batter}` : 'Choose an enemy in range to fire on. It fires back at the same moment, unless you fire with artillery.',
      });
    }
    const crabs = crabsInReach(this.state, probe, d, attackRange(this.state, probe, d), canFireFrom(probe, d));
    for (const c of crabs) {
      items.push({
        label: crabs.length > 1 ? `Crab (${c.hp})` : 'Strike crab',
        fn: () => this.finishHumanAction({ unitId: u.id, to: d, then: 'attack', targetId: crabTarget(c.id) }),
        help: `Strike ${crabs.length > 1 ? 'this giant crab, which has' : 'the giant crab:'} ${c.hp} of 1000 health left. If you stand next to it, it snaps back.`,
      });
    }
    if (canCapture(this.state, probe)) {
      items.push({
        label: 'Capture',
        fn: () => this.finishHumanAction({ unitId: u.id, to: d, then: 'capture' }),
        help: `Start taking this objective. Each turn here takes the unit's health from its ${wholeOf(objectiveAt(this.state, d.x, d.y) ?? {})} capture points${captureHelpers(this.state, probe, d).length ? `, and ${CAPTURE_HELP} more for each of the ${captureHelpers(this.state, probe, d).length} friendly units beside it that could take it` : ''}, and it goes on by itself until you give it another order. ${hasRule(this.state, 'contested') ? 'If the unit leaves, the enemy has to win them back.' : 'Moving off resets the count.'}`,
      });
    } else {
      // no Capture in the menu, on the very place it came for: say why
      const held = waitsToCapture(this.state, probe);
      if (held) this.sayOver(d, `Capture ${held.name} next turn: its defenders were only just driven off`);
    }
    if (!task || task.work) {
      for (const o of workOptions(this.state, probe, d)) {
        if (o.kind === 'batter' || (task && o.kind !== task.work)) continue; // that is an attack like any other
        items.push({
          label: WORK_LABEL[o.kind],
          // one place it can be done is done at once; more, and the player picks
          fn: () => (o.tiles.length === 1 && (this.lesson || !can(u.type, 'builds') || (o.kind !== 'dig' && o.kind !== 'spike' && o.kind !== 'bridge')) ? this.finishHumanAction({ unitId: u.id, to: d, then: 'work', work: o.kind, at: o.tiles[0] }) : this.startWorking(o.kind, o.tiles)),
          help: o.kind === 'dig' && !can(u.type, 'builds') ? 'Dig earthworks where the unit stands: 3 stars of cover. It takes the whole turn.' : WORK_HELP[o.kind],
        });
      }
    }
    // engineers who have moved, or have nothing to work on beside them, can still be given a line to start on
    if (!this.lesson && can(u.type, 'builds') && !crabAlive(this.state)) {
      for (const kind of ['bridge', 'dig', 'spike'] as const) {
        if (items.some((it) => it.label === WORK_LABEL[kind]) || (kind === 'bridge' && !waterNear(this.state, d))) continue;
        items.push({ label: WORK_LABEL[kind], fn: () => this.startWorking(kind, moved ? linePlaces(this.state, u, d, kind) : [], true), help: `${WORK_HELP[kind]} From here it starts next turn.` });
      }
    }
    if (!task?.target && !task?.capture && !task?.work) {
      items.push(
        this.pendingMarch
          ? {
              label: 'March',
              fn: () => this.finishHumanAction({ unitId: u.id, to: d, then: 'wait' }),
              help: 'Go this far now, then march on by itself each time you end the turn, along the dotted boxes, until it gets there. If that is an objective, infantry starts to capture it. It takes no notice of the enemy. Giving it other orders stops the march.',
            }
          : leavesMap(this.state, probe) && raftIn(this.state) && d.x === this.state.scenario.raft?.at.x
          ? {
              label: 'Take ferry',
              fn: () => this.finishHumanAction({ unitId: u.id, to: d, then: 'wait' }),
              help: `Go over the river and off the map. The ferry is back ${this.state.scenario.raft.every} turns later.`,
            }
          : {
              label: 'Wait',
              fn: () => this.finishHumanAction({ unitId: u.id, to: d, then: 'wait' }),
              help: 'Stay here without firing. The unit is done for this turn.',
            },
      );
      const looks = this.pendingMarch && !this.lesson ? engageReach(this.state, u) : 0;
      if (looks) {
        items.push({
          label: 'Attack move',
          fn: () => this.attackMove(),
          help: `Like March, but the unit goes for any enemy that can fight within ${looks} tiles of it or its way: its longest range and ${EAGER} more. It attacks him each turn if it can, and goes after him if it cannot. With nobody near, it marches on.`,
        });
      }
      if (!this.lesson && !this.pendingMarch && !leavesMap(this.state, probe)) {
        items.push({
          label: 'Guard',
          fn: () => this.finishHumanAction({ unitId: u.id, to: d, then: 'wait', guard: true }),
          help: 'Stay here, on this turn and those after it, until you give the unit another order. Each time you end the turn, it attacks an enemy in range, if there is one. It is not counted among the units still to act, and has a G on the map.',
        });
      }
    }
    // not in a lesson, nor where it stands, nor over again for the same place
    const by = this.pendingMarch ?? d;
    const last = this.via.at(-1) ?? u;
    if (!this.lesson && (by.x !== last.x || by.y !== last.y)) {
      items.push({
        label: 'Go via here',
        fn: () => this.goVia(by),
        help: 'Choose the way yourself: the unit will pass through this place. Then click where it should go next. You can add as many places as you like. It stops at one only to capture an objective there.',
      });
    }
    // which way it faces when it has got there: left to itself, toward the nearest enemy
    if (!task && !this.pendingMarch && hasFacing(this.state) && faces(u) && !u.square && !leavesMap(this.state, probe)) {
      items.push({
        label: 'Face',
        fn: () => {
          this.turning = true;
          this.closeMenu();
          this.openMenu();
        },
        help: `Stay here without firing, and choose which way the unit faces. An enemy beside it at its side does ${SIDE_DAMAGE * 100}% more damage, and one behind it ${REAR_DAMAGE * 100}% more, without being fired back at; cavalry on horseback does twice that. With Wait, it turns by itself toward the nearest enemy within 3 tiles.`,
      });
    }
    if (this.turning) {
      items = FACINGS.map((f) => ({
        label: `Face ${FACING_WORD[f]}`,
        fn: () => this.finishHumanAction({ unitId: u.id, to: d, then: 'wait', face: f }),
        help: `Stay here without firing, with the unit's front to the ${FACING_EDGE[f]} of the map. The unit is done for this turn.`,
      }));
    }
    items.push({ label: 'Cancel', fn: () => this.cancel(), help: this.turning ? 'Back to the other orders.' : 'Take the move back. The unit returns to where it started and can move again.' });

    items = menuOrder(items);
    // a phone has them in a place of their own, and an order given by its key needs no menu
    this.deeds = items;
    if (this.phone.active || this.unseen) return;
    const { mx, my, w, h } = this.layMenu(items, d, [...targets, ...workOptions(this.state, probe, d).flatMap((o) => (o.kind === 'dig' || o.kind === 'spike' ? [] : o.tiles))]);
    this.phone.reveal({ x: Math.min(tileX(d.x), mx - 34), y: my - 6, w: Math.max(tileX(d.x) + TILE, mx + w + 34) - Math.min(tileX(d.x), mx - 34), h: items.length * (h + 4) + 34 });
    if (UNIT_STATS[u.type].indirect && UNIT_STATS[u.type].maxRange && moved) {
      const note = this.add.text(mx + w / 2, my + items.length * (h + 4) + 7, `${UNIT_STATS[u.type].label} cannot move\nand fire in one turn`, { ...lettering(12), color: INK, align: 'center' }).setOrigin(0.5, 0);
      const plate = this.add.graphics().fillStyle(0xfffdf0, 1).lineStyle(2, 0x101c44, 1);
      plate.fillRoundedRect(note.x - note.width / 2 - 9, note.y - 5, note.width + 18, note.height + 10, 6).strokeRoundedRect(note.x - note.width / 2 - 9, note.y - 5, note.width + 18, note.height + 10, 6);
      this.menu!.add([plate, note]);
    }
    this.refreshInfo(); // the panel is about the unit that gets the order
  }

  /** The buttons of a menu of orders beside the tile `d`, where they hide as few of `tiles` as they can. */
  private layMenu(items: Deed[], d: Point, tiles: Point[]) {
    // wide enough for the longest of them at the size of the others
    const words = this.add.text(0, 0, items.map((it) => it.label).join('\n'), lettering(16, 'bold')).setVisible(false);
    const w = Math.max(150, Math.ceil(words.width) + (touching() ? 86 : 104));
    words.destroy();
    const h = touching() ? 48 : 38;
    // on the unit's right, unless that hides whom it can strike or where it can work
    this.zoom.reveal([d]);
    const seen = (t: Point) => this.zoom.onScreen(t.x, t.y);
    const spots = besideTile(seen(d), w, items.length * (h + 4), this.zoom.pane(), 32);
    const place = (list: { x: number; y: number }[], worth: number) => list.map((t) => ({ x: seen(t).x + seen(t).w / 2, y: seen(t).y + seen(t).h / 2, worth }));
    const needed = place(tiles, 25);
    const { x: mx, y: my, flipped } = spots[bestCorner(spots, needed, seen(d).w * 0.3)];
    this.menu = this.add.container(0, 0).setDepth(50);
    items.forEach((it, i) => {
      this.menu!.add(makeButton(this, mx, my + i * (h + 4), w, h, it.label, it.fn, { picture: deedPicture(it.label), look: i === 0 && ['Attack', 'March'].includes(it.label) ? 'gold' : undefined }));
      // the key that gives it
      const act = orderAction(it.label);
      const keyed = act && keyFor(act) !== 'no key' ? keyFor(act) : '';
      if (!touching() && keyed) this.menu!.add(this.add.text(mx + w - (keyed.length > 1 ? 10 : 18), my + i * (h + 4) + h / 2, keyed, { ...lettering(keyed.length > 1 ? 12 : 14, 'bold'), color: i === 0 && ['Attack', 'March'].includes(it.label) ? INK : '#55607f' }).setOrigin(1, 0.5));
    });
    // an (i) beside each button, on the side away from the unit, explains what it does
    const help = makeHelp(this, this.menu);
    const side = touching() ? 18 : 14;
    items.forEach((it, i) => {
      const cy = my + i * (h + 4) + h / 2;
      if (flipped) help.info(mx - side, cy, it.help, 'left');
      else help.info(mx + w + side, cy, it.help, 'right');
    });
    help.raise();
    return { mx, my, w, h };
  }

  /** Adds a place to the selected unit's route, and has the player choose the next. */
  private goVia(p: Point) {
    this.cancel(); // back to choosing a tile, with the unit where it was
    this.via.push({ x: p.x, y: p.y });
    this.drawOverlay();
    this.refreshInfo();
  }

  // ---------------------------------------------------------------------------
  // Several units at once (engine/group.ts): a box dragged over them with the mouse, and one menu of orders for them all
  // ---------------------------------------------------------------------------

  /** The units chosen together, by id. */
  private group: string[] = [];
  /** The order that waits for a click on the map: whom to attack, or where to go. */
  private groupAim: 'Attack' | 'Ranged attack' | 'Move' | 'March' | 'Attack move' | null = null;
  /** It is being shown where to go, and not whom to attack. */
  private get groupGoes(): boolean {
    return this.groupAim === 'Move' || this.groupAim === 'March' || this.groupAim === 'Attack move';
  }
  /** The mouse button went down here, on the map: the first corner of a box, or a click. */
  private box: { from: Point; at: Point; tile: Point; more: boolean; drawn: boolean; to?: Point } | null = null;
  private boxLines: Phaser.GameObjects.Graphics | null = null;
  /** The units of a group are carrying out its order. */
  private together = false;

  private groupUnits(): Unit[] {
    return this.mode === 'group' ? this.state.units.filter((u) => this.group.includes(u.id) && joins(this.state, u)) : [];
  }

  /** Whether the mouse can begin a box here. On a map that is zoomed in a drag moves the map, and one with Shift held draws a box. */
  private canBox(p: Phaser.Input.Pointer): boolean {
    return !p.wasTouch && this.listening && !this.lesson && !this.player && !this.leaving && !this.via.length && ['idle', 'selected', 'group'].includes(this.mode) && (!this.zoom.on || p.event.shiftKey);
  }

  /** The place under the pointer, kept on the map. */
  private overMap(p: Phaser.Input.Pointer): Point {
    const { width, height } = this.state.scenario;
    const at = this.underPointer(p) ?? this.box?.to ?? this.box?.from ?? { x: MAP_X, y: MAP_Y };
    return { x: Phaser.Math.Clamp(at.x, MAP_X, MAP_X + width * TILE), y: Phaser.Math.Clamp(at.y, MAP_Y, MAP_Y + height * TILE) };
  }

  private boxed(): Unit[] {
    const { from, to } = this.box!;
    const tile = (p: Point) => ({ x: (p.x - MAP_X) / TILE, y: (p.y - MAP_Y) / TILE });
    return to ? unitsInBox(this.state, tile(from), tile(to)) : [];
  }

  /** The pointer moves with the button down. Whether a box is being drawn. */
  private dragBox(p: Phaser.Input.Pointer): boolean {
    const b = this.box!;
    if (!p.isDown) {
      this.dropBox(); // let go of where the game could not see it
      return false;
    }
    if (!b.drawn && Math.hypot(p.x - b.at.x, p.y - b.at.y) < 10) return true;
    if (!b.drawn) this.pointAt(null);
    b.drawn = true;
    b.to = this.overMap(p);
    const g = (this.boxLines ??= this.add.graphics().setDepth(19)).clear();
    const [x, y, w, h] = [Math.min(b.from.x, b.to.x), Math.min(b.from.y, b.to.y), Math.abs(b.to.x - b.from.x), Math.abs(b.to.y - b.from.y)];
    g.fillStyle(0xffd21f, 0.12).fillRect(x, y, w, h);
    for (const [line, color] of [[5, 0x101c44], [2.5, 0xffd21f]]) {
      g.lineStyle(line, color, 1).strokeRect(x, y, w, h);
      for (const u of this.boxed()) g.strokeRect(tileX(u.x) + 2, tileY(u.y) + 2, TILE - 4, TILE - 4);
    }
    return true;
  }

  private dropBox() {
    this.box = null;
    this.boxLines?.destroy();
    this.boxLines = null;
  }

  /** The button is let go: those in the box are chosen, or it was a click. With Shift, they join those chosen already, and a click adds or takes out one. */
  private endBox() {
    const b = this.box!;
    const inside = this.boxed();
    this.dropBox();
    if (!this.listening || this.lesson || this.leaving) return;
    if (!b.drawn && !b.more) return this.onTile(b.tile);
    const had = !b.more ? [] : this.selected ? [this.selected.id] : this.group;
    if (b.drawn) return this.chooseGroup([...new Set([...had, ...inside.map((u) => u.id)])]);
    const u = unitAt(this.state, b.tile.x, b.tile.y);
    if (!u || !joins(this.state, u)) return;
    this.chooseGroup(had.includes(u.id) ? had.filter((id) => id !== u.id) : [...had, u.id]);
  }

  private chooseGroup(ids: string[]) {
    this.clearSelection();
    const units = ids.map((id) => getUnit(this.state, id)).filter((u): u is Unit => !!u && joins(this.state, u));
    if (!units.length) return;
    if (units.length === 1) return this.select(units[0]);
    sfx.play((s, t) => s.beep(t));
    this.enemyPreview = null;
    this.mode = 'group';
    this.group = units.map((u) => u.id);
    this.openGroupMenu();
  }

  /** The orders for a group: whatever at least one of them could do now. The (i) beside each says how many. */
  private openGroupMenu() {
    this.closeMenu();
    const units = this.groupUnits();
    const n = units.length;
    const items: Deed[] = [];
    const offer = (label: string, able: number, help: string, fn: () => void) => {
      if (able) items.push({ label, fn, help: `${help} ${able === n ? `All ${n} units can do it now.` : `${able} of the ${n} units can do it now. The others ignore the order, and can be given another.`}` });
    };
    const able = (f: (u: Unit) => unknown) => units.filter((u) => f(u)).length;
    const here = (u: Unit) => ({ x: u.x, y: u.y });
    if (this.turning) {
      for (const f of FACINGS) offer(`Face ${FACING_WORD[f]}`, able(faces), `Stay without firing, with the front to the ${FACING_EDGE[f]} of the map.`, () => void this.runGroup((u) => (faces(u) ? { unitId: u.id, to: here(u), then: 'wait', face: f } : null)));
    } else if (this.groupAim === 'Attack' || this.groupAim === 'Ranged attack') {
      const far = this.groupAim === 'Ranged attack';
      offer('Any enemy', able((u) => groupAttack(this.state, u, far)), 'Each unit attacks the enemy that is most worth it, of those it can get at. Or click an enemy on the map, for all of them to attack.', () => this.attackAll());
    } else if (!this.groupAim) {
      offer('Attack', able((u) => groupAttack(this.state, u, false)), 'Then click the enemy that all of them should attack, or choose Any enemy. Each goes where it can attack from, and fights as it would alone: from a distance or hand to hand.', () => this.aimGroup('Attack'));
      offer('Ranged attack', able((u) => groupAttack(this.state, u, true)), 'Then click the enemy that all of them should attack, or choose Any enemy. They attack from 2 tiles away or more, and never hand to hand.', () => this.aimGroup('Ranged attack'));
      offer('Capture', able((u) => canCapture(this.state, u)), 'Go on to take the objective that a unit stands on.', () => void this.runGroup((u) => (canCapture(this.state, u) ? { unitId: u.id, to: here(u), then: 'capture' } : null)));
      offer('Move', n, 'Then click where they should go. They keep their places beside each other. Each goes as far as it can this turn and stays there: on the next turn they wait for new orders.', () => this.aimGroup('Move'));
      offer('March', n, 'Then click where they should go. They keep their places beside each other. Those who cannot get there this turn march on by themselves each time you end the turn.', () => this.aimGroup('March'));
      offer('Attack move', able((u) => engageReach(this.state, u)), 'Like March, but each unit goes for any enemy that comes near it on the way.', () => this.aimGroup('Attack move'));
      offer('Wait', n, 'Stay without firing. They are done for this turn.', () => void this.runGroup((u) => ({ unitId: u.id, to: here(u), then: 'wait' })));
      offer('Guard', n, 'Stay, on this turn and those after it, until they get another order. Each time you end the turn, each attacks an enemy in range.', () => void this.runGroup((u) => ({ unitId: u.id, to: here(u), then: 'wait', guard: true })));
      // work that a unit does where it stands: what is done beside it needs a place to be chosen
      const work = (u: Unit, kind: WorkKind) => workTiles(this.state, u, u, kind).some((p) => isTile(p, u));
      for (const kind of ['dig', 'pit', 'dismount', 'mount', 'give'] as const) {
        offer(WORK_LABEL[kind], able((u) => work(u, kind)), WORK_HELP[kind], () => void this.runGroup((u) => (work(u, kind) ? { unitId: u.id, to: here(u), then: 'work', work: kind, at: here(u) } : null)));
      }
      if (hasFacing(this.state)) offer('Face', able(faces), 'Stay without firing, and choose which way they face.', () => {
        this.turning = true;
        this.openGroupMenu();
      });
    }
    items.push({ label: 'Cancel', fn: () => this.cancel(), help: this.groupAim || this.turning ? 'Back to the other orders.' : 'Give them no order.' });
    this.deeds = menuOrder(items);
    // beside the unit farthest right, near the middle of the others from top to bottom
    const right = Math.max(...units.map((u) => u.x));
    const mid = units.reduce((s, u) => s + u.y, 0) / n;
    const [side] = units.filter((u) => u.x >= right - 1).sort((a, b) => Math.abs(a.y - mid) - Math.abs(b.y - mid));
    if (!this.groupGoes) this.layMenu(this.deeds, side, [...units, ...this.groupFoes().keys()]);
    this.drawOverlay();
    this.refreshInfo();
  }

  /** Whom the group can attack, while that is being chosen or could be, and how many of it can. */
  private groupFoes(): Map<Unit, number> {
    if (this.mode !== 'group' || this.turning || this.groupGoes) return new Map();
    const known = this.groupHits;
    const now = `${this.group.join()}|${this.groupAim}|${this.state.units.map((u) => `${u.id}${u.x},${u.y}${u.acted ? '.' : ''}`).join()}`;
    if (known?.key === now) return known.at;
    const at = new Map([...groupTargets(this.state, this.groupUnits(), this.groupAim === 'Ranged attack')].map(([id, n]) => [getUnit(this.state, id)!, n]));
    this.groupHits = { key: now, at };
    return at;
  }
  private groupHits: { key: string; at: Map<Unit, number> } | null = null;

  private aimGroup(aim: NonNullable<BattleScene['groupAim']>) {
    this.groupAim = aim;
    this.openGroupMenu();
  }

  /** Where each of the group would go with the pointer where it is. */
  private groupGoals(t: Point | null): Map<string, Point> {
    if (!t || this.mode !== 'group' || !this.groupGoes) return new Map();
    const now = `${t.x},${t.y}|${this.group.join()}|${this.state.turn}`;
    if (this.goals?.key !== now) this.goals = { key: now, at: formation(this.state, this.groupUnits(), t) };
    return this.goals.at;
  }
  private goals: { key: string; at: Map<string, Point> } | null = null;

  /** A click on the map while a group is chosen. */
  private onGroupTile(t: Point | null) {
    if (!t) return this.cancel();
    if (this.groupAim === 'Move') return void this.moveGroup(t);
    if (this.groupGoes) return void this.marchGroup(t, this.groupAim === 'Attack move');
    const foe = [...this.groupFoes().keys()].find((u) => isTile(u, t));
    // with the orders open, a click on an enemy takes aim, as it does for one unit
    if (foe && !this.groupAim) return this.aimGroup('Attack');
    if (foe) return this.attackAll(foe.id);
    const u = unitAt(this.state, t.x, t.y);
    if (!this.groupAim && !this.turning && u && joins(this.state, u)) return this.chooseGroup([u.id]);
    this.cancel();
  }

  private attackAll(target?: string) {
    const far = this.groupAim === 'Ranged attack';
    void this.runGroup((u) => groupAttack(this.state, u, far, target), attackOrder(this.state, this.groupUnits()));
  }

  private async moveGroup(t: Point) {
    const goals = new Map(this.groupGoals(t));
    await this.runGroup((u) => groupMove(this.state, u, goals.get(u.id)!), marchOrder(this.groupUnits(), goals));
  }

  private async marchGroup(t: Point, hunts: boolean) {
    const goals = new Map(this.groupGoals(t));
    const units = marchOrder(this.groupUnits(), goals);
    const waits = new Map<string, Point>();
    await this.runGroup(
      (u) => {
        const goal = goals.get(u.id)!;
        const step = groupMarch(this.state, u, goal, hunts);
        waits.delete(u.id);
        if (!step) return null;
        if (!step.action) waits.set(u.id, goal);
        else this.setMarch(u, step.march, hunts);
        return step.action;
      },
      units,
      // friends were in their way to the last: they set out when the turn ends
      () => {
        for (const [id, goal] of waits) {
          const u = getUnit(this.state, id);
          if (!u || u.acted) continue;
          delete u.guard;
          delete u.taking;
          this.setMarch(u, [goal], hunts);
        }
        return waits.size > 0;
      },
    );
  }

  /**
   * One order for the whole group: `act` says what each unit does, when its turn comes, or null if it cannot. Those who could not are asked
   * again after the others, who may have been in the way. Whoever still cannot keeps its action, and stays chosen.
   */
  private async runGroup(act: (u: Unit) => UnitAction | null, units = this.groupUnits(), last?: () => boolean) {
    const before = { undos: [...this.undos], redos: this.redos };
    if (units[0]) this.remember({ id: units[0].id, all: this.group });
    this.closeMenu();
    this.clearHistory();
    this.turning = false;
    this.groupAim = null;
    this.mode = 'busy';
    this.enemyPreview = null;
    this.drawOverlay();
    this.together = true;
    this.pace(false);
    let did = 0;
    let latest: Unit | undefined;
    try {
      for (let left = units; left.length; ) {
        const still: Unit[] = [];
        for (const { id } of left) {
          const u = getUnit(this.state, id);
          if (!u || !joins(this.state, u)) continue; // it fell, or fled
          const [marched, via, hunted] = [u.march, u.via, u.hunts];
          const action = act(u);
          if (!action) {
            still.push(u);
            continue;
          }
          // a new order ends a march, unless it is one
          if (u.march === marched && u.via === via && u.hunts === hunted) this.setMarch(u, []);
          u.line = undefined;
          await this.execute(action, true);
          if (this.state.result || this.ended()) return;
          this.closeLine(getUnit(this.state, id));
          latest = u;
          did++;
        }
        if (still.length === left.length) break;
        left = still;
      }
    } finally {
      this.together = false;
      if (!this.testing) this.pace(false);
    }
    if (last?.()) did++;
    if (!did) ({ undos: this.undos, redos: this.redos } = before);
    this.mode = 'idle';
    const rest = this.state.units.filter((u) => this.group.includes(u.id) && joins(this.state, u) && (!did || awaitsOrders(this.state, u)));
    if (!rest.length) {
      this.group = [];
      return this.afterOrder(latest, latest ?? units[0]);
    }
    this.refreshPanel();
    this.chooseGroup(rest.map((u) => u.id));
    if (!did) this.sayOver(rest[0], 'None of them can do that');
    this.keep();
  }

  /** Whom a group can attack, or where each of it would go. */
  private drawGroup(g: Phaser.GameObjects.Graphics) {
    if (this.mode !== 'group') return;
    for (const u of this.groupFoes().keys()) this.boxEnemy(u);
    for (const p of this.groupGoals(this.hover).values()) {
      g.fillStyle(0x2f6bff, 0.45).fillRect(tileX(p.x) + 3, tileY(p.y) + 3, TILE - 6, TILE - 6);
      this.aimLayer.lineStyle(4, 0x101c44, 0.9).strokeRect(tileX(p.x) + 3, tileY(p.y) + 3, TILE - 6, TILE - 6).lineStyle(2, 0xffffff, 1).strokeRect(tileX(p.x) + 3, tileY(p.y) + 3, TILE - 6, TILE - 6);
    }
  }

  /** The same in the side panel. */
  private groupInWords(h: Point | null): string[] {
    const n = this.groupUnits().length;
    const out = [`${n} units chosen`];
    const goals = this.groupGoals(h);
    const foe = h && [...this.groupFoes()].find(([u]) => isTile(u, h));
    if (goals.size) out.push(goals.size === n ? 'Click to send them to the blue boxes.' : `Click to send ${goals.size} of them to the blue boxes. The others have no way there.`);
    else if (this.groupGoes) out.push('Click where they should go.');
    else if (foe) out.push(`${foe[1]} of them can attack ${foe[0].name}.`);
    else if (this.groupAim) out.push('Click the enemy that all of them should attack, or choose Any enemy.');
    return out;
  }

  /** What the menu offers. */
  private deeds: Deed[] = [];
  /** The menu is being asked for an order by its key, and is not drawn. */
  private unseen = false;

  /** Give the order that the menu has for this action. False if it has none. */
  private giveOrder(id: string): boolean {
    const deed = this.deeds.find((d) => orderAction(d.label) === id);
    if (!deed) return false;
    sfx.play((s, t) => s.beep(t));
    deed.fn();
    return true;
  }

  /**
   * The key of an order was pressed. With the menu open, that order is given. With a unit selected and no menu, it is given where the
   * unit stands, as if the menu had been opened there: an order the unit cannot be given there does nothing.
   */
  private orderByKey(id: string) {
    if (this.optionsOpen() || this.dialogResolve) return;
    if (this.mode === 'menu') {
      if (this.menu || this.phone.active) this.giveOrder(id);
      return;
    }
    if (this.mode === 'group') {
      // the key of an attack again: each unit on an enemy of its own
      if (this.groupAim && !this.groupGoes && id === orderAction(this.groupAim)) this.attackAll();
      else if (!this.groupAim) this.giveOrder(id);
      return;
    }
    const u = this.selected;
    if (!u || this.mode !== 'selected' || !this.canStep() || this.drawing || this.via.length || FACE_ACTIONS.includes(id)) return;
    this.unseen = true;
    void this.chooseDestination({ x: u.x, y: u.y })
      .finally(() => (this.unseen = false))
      .then(() => {
        if (this.mode === 'menu' && !this.menu && !this.giveOrder(id)) this.cancel();
      });
  }
  /** The menu is asking which way the unit should face. */
  private turning = false;

  private closeMenu() {
    this.menu?.destroy();
    this.menu = null;
  }

  /** `later`: the unit has moved, so whatever it is told to do it starts on its next turn. */
  private startWorking(kind: WorkKind, tiles: Point[], later = false) {
    this.closeMenu();
    this.working = { kind, tiles, later };
    this.drawing = null;
    this.aim = null;
    this.mode = 'targeting';
    this.drawOverlay();
    this.refreshInfo();
  }

  /** `walls`: the city walls it can attack too, whether somebody stands on them or not. */
  private startTargeting(targets: Unit[], walls: Point[] = []) {
    this.closeMenu();
    this.targets = targets;
    this.walls = walls;
    this.aim = null;
    this.mode = 'targeting';
    this.zoom.reveal([...(this.dest ? [this.dest] : []), ...targets, ...walls]);
    this.drawOverlay();
    this.refreshInfo();
    // with only one enemy in range, the forecast comes up at once
    if (touching() && targets.length + walls.length === 1) this.takeAim(targets[0] ?? walls[0]);
  }

  /** The selected unit marches, and goes for any enemy near its way: for one that is there already, at once. */
  private attackMove() {
    const [u, d] = [this.selected!, this.dest!];
    const stops = [...this.via, this.pendingMarch!];
    const act = engage(this.state, u, stops);
    if (!act) return this.finishHumanAction({ unitId: u.id, to: d, then: 'wait' }, undefined, false, stops);
    // it was shown where March would take it: it sets out again from where it stands
    const there = act.to.x === d.x && act.to.y === d.y;
    if (!there) this.rebuildUnits();
    this.finishHumanAction(act, undefined, !there, stops, true);
  }

  /** `line`: works to go on with by itself. `hunts`: where an attack move goes, and `engaged` if it has an enemy to see to first. `walk`: the unit is still to be shown walking there. */
  private finishHumanAction(action: UnitAction, line?: Unit['line'], walk = false, hunts?: Point[], engaged = false) {
    this.clearToll();
    this.turning = false;
    // new orders replace a march; marching on is only for a unit told to march that just waits
    const unit = getUnit(this.state, action.unitId);
    if (unit && !this.state.scenario.tutorial) {
      this.remember({ id: unit.id });
    }
    const far = this.pendingMarch;
    const stops = far && [...this.via, far];
    const path = unit && stops && action.then === 'wait' ? routePath(this.state, unit, stops) : null;
    if (unit) this.setMarch(unit, engaged ? hunts! : path && stops ? stopsLeft(path, marchStop(this.state, unit, path, undefined, false, stops), stops) : [], !!hunts);
    if (unit) unit.line = line;
    // with an objective to take where it stops, it takes it and then marches on
    if (unit && path && !engaged && stops!.some((p) => p.x === action.to.x && p.y === action.to.y) && takesAt(this.state, unit, action.to)) {
      this.setMarch(unit, [action.to, ...marchStops(unit)], !!hunts);
      action = { ...action, then: 'capture' };
    }
    this.pendingMarch = null;
    this.via = [];
    this.closeMenu();
    this.clearHistory();
    if (this.phone.active) this.pointAt(null); // its details have had their say
    this.mode = 'busy';
    this.targets = [];
    this.walls = [];
    this.working = null;
    this.selected = null;
    this.chainUnit = null;
    this.showChain();
    this.reach = null;
    this.dest = null;
    this.overlay.clear();
    this.hideBlow();
    this.aimLayer.clear();
    this.ownLayer.clear();
    this.planArrows.clear();
    this.refreshBack();
    const lesson = !!this.lesson; // not a strike that killed the crab, which brings the lesson back where it was
    void this.execute(action, walk).then(async () => {
      if (this.state.result || this.ended()) return;
      this.closeLine(getUnit(this.state, action.unitId));
      if (lesson && this.lesson) await this.nextLesson();
      if (this.state.result || this.ended()) return;
      this.afterOrder(getUnit(this.state, action.unitId), action.to);
    });
  }

  /** An order has been carried out, by `done`, or it is gone: on to the next. */
  private afterOrder(done: Unit | undefined, at: Point) {
    this.mode = 'idle';
    this.drawOverlay();
    this.refreshPanel();
    // Auto end turn hint
    if (!this.lesson && !this.state.units.some((u) => u.side === this.state.active && !u.acted && !u.guard)) {
      this.state.log.push('All units have acted. Press End Turn ({endTurn}).');
      this.refreshPanel();
    }
    // it needs no more orders this turn (or the unit is gone): on to the nearest that still waits for one
    const over = !done || !awaitsOrders(this.state, done);
    const next = over && getNextUnit() && !this.lesson && this.canStep() ? nextToOrder(this.state, done ?? at) : undefined;
    if (next) this.stepTo(next);
    this.keep();
  }

  private cancel() {
    if (this.leaving) return this.stay();
    if (this.dialogResolve) return;
    if (this.mode === 'endWarning') return this.closeEndWarning();
    if (this.drawing) return this.dropLine();
    if (this.mode === 'targeting') {
      this.targets = [];
      this.walls = [];
      this.working = null;
      this.mode = 'menu';
      this.drawOverlay();
      this.openMenu();
      return;
    }
    if (this.mode === 'group') {
      if (!this.groupAim && !this.turning) return this.clearSelection();
      this.groupAim = null;
      this.turning = false;
      return this.openGroupMenu();
    }
    if (this.mode === 'menu' && this.turning) {
      this.turning = false;
      this.closeMenu();
      this.openMenu();
      return;
    }
    if (this.mode === 'menu') {
      this.closeMenu();
      // snap the counter back
      const u = this.selected;
      if (u) this.views.get(u.id)?.setPosition(centerX(u.x), centerY(u.y));
      this.dest = null;
      this.pendingMarch = null;
      this.mode = 'selected';
      this.drawOverlay();
      return;
    }
    if (this.mode === 'selected' && this.via.length) {
      this.via.pop();
      this.drawOverlay();
      return this.refreshInfo();
    }
    if (this.mode === 'selected') return this.clearSelection();
    if (this.mode === 'idle') {
      this.forgetStep();
      this.pinned = null;
      this.enemyPreview = null;
      this.chainUnit = null;
      this.drawOverlay();
    }
  }

  private clearSelection() {
    this.forgetStep();
    this.closeMenu();
    this.clearHistory();
    this.group = [];
    this.groupAim = null;
    this.turning = false;
    if (this.selected) this.views.get(this.selected.id)?.setPosition(centerX(this.selected.x), centerY(this.selected.y));
    this.selected = null;
    this.chainUnit = null;
    this.pinned = null;
    this.reach = null;
    this.dest = null;
    this.pendingMarch = null;
    this.via = [];
    this.targets = [];
    this.walls = [];
    this.working = null;
    this.drawing = null;
    this.enemyPreview = null;
    if (this.mode !== 'busy' && this.mode !== 'over') this.mode = 'idle';
    this.drawOverlay();
    this.refreshInfo();
  }

  // ---------------------------------------------------------------------------
  // Drawing
  // ---------------------------------------------------------------------------

  /**
   * Marching orders for the selected unit to a tile it can't reach this turn: the way there, where it stops now,
   * and each later day's march. Null when it can't get there, or orders can't be given here (the tutorial).
   */
  private marchPlan(t: Point) {
    const u = this.selected;
    if (!u || !this.reach || (this.lesson && !this.unitTask?.march) || (!this.via.length && this.reach.has(key(t.x, t.y)))) return null;
    const stops = [...this.via, t];
    const path = routePath(this.state, u, stops);
    if (!path?.length) return null;
    const at = marchStop(this.state, u, path, this.reach, false, stops);
    return { stop: path[at] ?? { x: u.x, y: u.y }, legs: marchLegs(this.state, u, path, at) };
  }

  /** Gives a unit marching orders to each of `stops` in turn, or with none, takes them back. `hunts`: it is an attack move. */
  private setMarch(u: Unit, stops: Point[], hunts = !!u.hunts) {
    u.march = stops.at(-1);
    u.via = stops.length > 1 ? stops.slice(0, -1) : undefined;
    u.hunts = (hunts && stops.length > 0) || undefined;
  }

  /**
   * The dotted boxes of marches: under the pointer while a unit is selected, and the standing orders of the units that are
   * chosen or pointed at: those of the whole army at once would cover the map. This turn's move is the usual blue; each later day is dotted, with its turn number where it ends.
   */
  private drawMarches(g: Phaser.GameObjects.Graphics) {
    this.marchLabels.removeAll(true);
    if (this.controllers[this.state.active] !== 'human') return;
    // legs[0] is what the unit does now; legs[i] ends on turn `first + i - 1`
    const days = (legs: Point[][], strong: boolean, first = this.state.turn + 1) => {
      legs.forEach((leg, i) => {
        if (i === 0) return; // this turn's tiles are in the move range already
        for (const p of leg) dottedBox(g, tileX(p.x) + 4, tileY(p.y) + 4, TILE - 8, TILE - 8, strong ? 0xffffff : 0xfff2c0, strong ? 1 : 0.75);
        const end = leg.at(-1);
        if (!end) return;
        const n = this.add
          .text(centerX(end.x), centerY(end.y), `${first + i - 1}`, { ...lettering(strong ? 16 : 14, 'bold'), color: '#fff8e0' })
          .setOrigin(0.5)
          .setStroke('#101c44', 4);
        this.marchLabels.add(n);
      });
    };
    // a ring for each place on the way that the player chose
    const flags = (stops: Point[]) => {
      for (const p of stops) g.fillStyle(0xffc21a, 1).fillCircle(centerX(p.x), tileY(p.y) + 8, 5).lineStyle(2, 0x101c44, 1).strokeCircle(centerX(p.x), tileY(p.y) + 8, 5);
    };
    // a line of works: each place with the turn it should be done on, crossed stakes for logs, a bank of earth for trenches and planks for a bridge
    const works = (u: Unit, strong: boolean, first: number) => {
      if (!u.line) return;
      const turns = lineDays(this.state, u);
      for (const p of lineLeft(this.state, u.line)) {
        const [x, y] = [tileX(p.x), tileY(p.y)];
        g.fillStyle(0xc89a4a, strong ? 0.45 : 0.25).fillRect(x + 4, y + 4, TILE - 8, TILE - 8);
        dottedBox(g, x + 4, y + 4, TILE - 8, TILE - 8, strong ? 0xffffff : 0xfff2c0, strong ? 1 : 0.75);
        g.lineStyle(3, 0x5b3d24, strong ? 1 : 0.8);
        if (u.line.kind === 'spike') for (const o of [10, 22, 34]) g.lineBetween(x + o - 5, y + 40, x + o + 5, y + 30).lineBetween(x + o + 5, y + 40, x + o - 5, y + 30);
        else if (u.line.kind === 'bridge') for (const o of [9, 16, 23, 30, 37]) g.lineBetween(x + o, y + 32, x + o, y + 40);
        else g.lineBetween(x + 7, y + 38, x + 14, y + 33).lineBetween(x + 14, y + 33, x + 30, y + 33).lineBetween(x + 30, y + 33, x + 37, y + 38);
        const day = turns.get(key(p.x, p.y));
        if (day === undefined) continue;
        this.marchLabels.add(this.add.text(centerX(p.x), centerY(p.y) - 5, `${first + day}`, { ...lettering(strong ? 16 : 14, 'bold'), color: '#fff8e0' }).setOrigin(0.5).setStroke('#101c44', 4));
      }
    };
    // one that has moved can't be selected any more, so pointing at it does as well
    const shown = (u: Unit) => u.side === this.state.active && (u === this.selected || (this.mode === 'group' && this.group.includes(u.id)) || (!!this.hover && isTile(u, this.hover)));
    // the lines of the others stay in sight while one is drawn, so that no tile is given out twice
    for (const u of this.state.units) if (u.line && (this.drawing ? u !== this.selected && u.side === this.state.active : shown(u))) works(u, u === this.selected, this.state.turn + (u.acted ? 1 : 0));
    const drawn = this.drawnLine();
    if (drawn) works(drawn.unit, true, drawn.first);
    // standing orders, from where each marching unit stands now: its next day's march comes at the end of this
    // turn, or of the next if it has already moved this turn
    const standing = (u: Unit) => {
      // one that the battle has sent somewhere goes at the end of this turn, though it counts as having acted
      const path = u.errand ? routePath(this.state, u, [u.errand]) : u.march && routePath(this.state, u, marchStops(u));
      flags(u.via ?? []);
      if (path) days(marchLegs(this.state, u, path, -1), false, this.state.turn + (u.acted && !u.errand ? 1 : 0));
    };
    for (const u of this.state.units) if (shown(u) && (u.errand || (u.march && u !== this.selected))) standing(u);
    // once March is offered, the way stays in view until the answer: a finger can't point at the place first
    const asked = this.mode === 'menu' ? this.pendingMarch : null;
    if ((this.mode !== 'selected' && !asked) || !this.selected) return;
    flags(this.via);
    const t = asked ?? this.hover;
    const on = t && unitAt(this.state, t.x, t.y);
    const plan = t && (!on || on === this.selected) ? this.marchPlan(t) : null;
    if (plan) {
      // the first day's way in a brighter blue, to where it stops
      for (const p of plan.legs[0]) g.lineStyle(3, 0xffffff, 1).strokeRect(tileX(p.x) + 3, tileY(p.y) + 3, TILE - 6, TILE - 6);
      days(plan.legs, true);
      return;
    }
    // a unit already marching shows where it is going
    if (!this.via.length) standing(this.selected);
  }

  /** The engineers with the line that is being drawn as their orders, where they would start on it, and on which turn. */
  private drawnLine(): { unit: Unit; first: number } | null {
    const kind = this.canDraw;
    const u = this.selected;
    const d = this.dest;
    if (!this.drawing || !kind || !u || !d) return null;
    const moved = d.x !== u.x || d.y !== u.y;
    return { unit: { ...u, x: d.x, y: d.y, line: lineOrder(this.state, kind, this.drawing, u) }, first: this.state.turn + (moved ? 1 : 0) };
  }

  /** At the end of the side's turn, engineers go on with the lines they were told to build. */
  private async runLines() {
    for (const u of this.state.units.filter((v) => v.side === this.state.active && v.line && !v.acted)) {
      if (this.state.result) return;
      const step = lineStep(this.state, u);
      const here = { x: u.x, y: u.y };
      if (step.do === 'wait') continue; // friends are in the way for now
      if (step.do === 'work') await this.execute({ unitId: u.id, to: here, then: 'work', work: u.line!.kind, at: step.at }, true);
      else if (step.do === 'move') await this.execute({ unitId: u.id, to: step.to, then: 'wait' }, true);
      else if (step.do === 'halt') {
        u.line = undefined;
        this.state.log.push(`${u.name} stops work: ${step.why}.`);
        this.popText(centerX(u.x), centerY(u.y) - 10, 'Halt!', '#ffd84a');
        this.refreshPanel();
        continue;
      }
      if (this.ended()) return;
      this.closeLine(getUnit(this.state, u.id));
      await this.wait(AI_PAUSE);
    }
  }

  /** At the end of the side's turn, units that had begun to take a place, and weren't given other orders, go on with it. */
  private async runCaptures() {
    for (const u of this.state.units.filter((v) => v.side === this.state.active && !v.acted && keepsTaking(this.state, v))) {
      if (this.state.result) return;
      await this.execute({ unitId: u.id, to: { x: u.x, y: u.y }, then: 'capture' }, true);
      if (this.ended()) return;
      await this.wait(AI_PAUSE);
    }
  }

  /** At the end of the side's turn, units on guard attack whoever is in range, and stay on guard. */
  private async runGuards() {
    for (const u of this.state.units.filter((v) => v.side === this.state.active && v.guard)) {
      if (this.state.result) return;
      // somebody may have fallen, or the guard itself, since the first one fired
      const target = getUnit(this.state, u.id) && guardTarget(this.state, u);
      if (!target) continue;
      await this.execute({ unitId: u.id, to: { x: u.x, y: u.y }, then: 'attack', targetId: target.id, guard: true }, true);
      if (this.ended()) return;
      await this.wait(AI_PAUSE);
    }
  }

  /** At the end of the side's turn, units under marching orders that weren't given others march on. */
  private async runMarches() {
    if (this.controllers[this.state.active] !== 'human') return;
    await this.runGuards();
    if (this.ended()) return;
    for (const u of this.state.units.filter((v) => v.side === this.state.active && v.march && !v.acted)) {
      if (this.state.result) return;
      const goal = u.march!;
      const halt = (why: string) => {
        this.setMarch(u, []);
        this.state.log.push(`${u.name} halts: ${why}.`);
        this.popText(centerX(u.x), centerY(u.y) - 10, 'Halt!', '#ffd84a');
      };
      let stops = marchStops(u);
      // still taking the objective it stopped for
      const here = stops[0].x === u.x && stops[0].y === u.y;
      if (here && takesAt(this.state, u, u)) {
        await this.execute({ unitId: u.id, to: { x: u.x, y: u.y }, then: 'capture' }, true);
        if (this.ended()) return;
        if (!takesAt(this.state, u, u)) this.setMarch(u, stops.slice(1)); // taken: on to the next place from the next turn
        await this.wait(AI_PAUSE);
        continue;
      }
      if (here) stops = stops.slice(1);
      if (!stops.length) {
        this.setMarch(u, []);
        continue;
      }
      const act = u.hunts ? engage(this.state, u, stops) : null;
      if (act) {
        await this.execute(act, true);
        if (this.ended()) return;
        await this.wait(AI_PAUSE);
        continue;
      }
      if (u.pinned) continue; // it goes on when it can move again
      const path = routePath(this.state, u, stops);
      const at = path ? marchStop(this.state, u, path, undefined, false, stops) : -1;
      const stop = path?.[at];
      if (!stop) {
        const held = unitAt(this.state, goal.x, goal.y)?.side === otherSide(u.side);
        halt(held ? 'the enemy holds the ground ahead' : 'the way is blocked');
        this.refreshPanel();
        continue;
      }
      const take = stops.some((p) => p.x === stop.x && p.y === stop.y) && takesAt(this.state, u, stop);
      const left = stopsLeft(path, at, stops);
      this.setMarch(u, take ? [stop, ...left] : left);
      await this.execute({ unitId: u.id, to: stop, then: take ? 'capture' : 'wait' }, true);
      if (this.ended()) return;
      if (take && !takesAt(this.state, u, stop)) this.setMarch(u, left);
      await this.wait(AI_PAUSE);
    }
    await this.runCaptures();
    if (this.ended()) return;
    await this.runLines();
    if (this.ended()) return;
    this.drawOverlay();
  }

  /** The names of the places on the map. */
  private placeLabels: Phaser.GameObjects.Text[] = [];

  private drawLabels() {
    this.placeLabels = this.state.scenario.labels.map((l) =>
      this.add
        .text(MAP_X + (l.x + 0.5) * TILE, MAP_Y + (l.y + 0.5) * TILE - 18, l.text, {
          ...lettering(11),
          color: '#fff8e0',
        })
        .setOrigin(0.5)
        .setStroke('#101c44', 3)
        .setAlpha(0.9)
        .setDepth(5),
    );
  }

  /** Move the names out of the way of the soldiers. */
  private clearLabels() {
    const { labels, width, height } = this.state.scenario;
    // larger where the map is drawn small: on a tablet, and more so on a phone
    const size = !onPhone() ? 11 : window.innerHeight < 500 ? 16 : 13;
    for (const t of this.placeLabels) if (t.style.fontSize !== lettering(size).fontSize) t.setFontSize(lettering(size).fontSize);
    const names = labels.map((l, i) => ({ x: centerX(l.x), y: centerY(l.y), w: this.placeLabels[i].width, h: size + 1 }));
    // an arrow for those still to come fills its tile
    const arrows = this.arrivals.map(({ tile }) => ({ x: centerX(tile.x) - 20, y: centerY(tile.y) - 22, w: 40, h: 44 }));
    const figures = [...this.state.units.map((u) => figureBox(centerX(u.x), centerY(u.y))), ...arrows];
    placeNames(names, figures, { x: MAP_X, y: MAP_Y, w: width * TILE, h: height * TILE }).forEach((at, i) => {
      const label = this.placeLabels[i].setVisible(!!at);
      if (at) label.setPosition(at.x, at.y);
    });
  }

  private pitBanks: Phaser.GameObjects.Graphics[] = [];

  /** Draws the units again after another look was chosen: while the battle waits for an order or somebody talks, and not in the middle of a move, which draws them again at its end. */
  private freshLook() {
    if (this.styleShown !== unitLook() && (this.mode === 'idle' || this.dialogResolve)) this.rebuildUnits();
  }

  private rebuildUnits() {
    this.styleShown = unitLook();
    this.labelsShown = labelVersion();
    for (const v of this.views.values()) v.destroy();
    this.views.clear();
    this.followMarks = [];
    const commands = !this.player && this.controllers[this.state.active] === 'human';
    for (const u of this.state.units) {
      const mine = u.side === this.state.active;
      const v = makeUnitCounter(this, this.tells(u) ? u : { ...u, yields: undefined }, mine, corpsOf(this.state).byUnit.get(u.id), commands && (getActionAlert() || this.alerted) && awaitsOrders(this.state, u), qualityOf(u), isKeyUnit(this.state, u), spent(this.state, u), hasRule(this.state, 'reprisal') && standsFirm(this.state, u), volleysLeft(this.state, u), this.ofArena ? { middle: this.state.scenario.width / 2 } : undefined);
      // its army's commander is with it in person: a crown on top of its head, clear of the face, unless the figure wears one already
      if (inPersonWith(this.state.scenario, u) && !wearsCrown(u.dress ?? u.type, u.people ?? u.side)) {
        const figure = v.list[0];
        const head = figure instanceof Phaser.GameObjects.Container ? headOf(figure) : { x: 0, y: -TILE * 0.5 };
        v.add(drawCrown(this, head.x - 9, head.y - 10, 18, 13));
      }
      // it waits to see who wins: three dots over its head, as of somebody who thinks it over
      if (u.waits) {
        const figure = v.list[0];
        const head = figure instanceof Phaser.GameObjects.Container ? headOf(figure) : { x: 0, y: -TILE * 0.5 };
        const bubble = this.add.graphics({ x: head.x, y: head.y - 9 }).fillStyle(0xfdf9e8, 1).fillRoundedRect(-13, -6, 26, 12, 5).lineStyle(1.5, 0x1c2340, 1).strokeRoundedRect(-13, -6, 26, 12, 5).fillStyle(0x1c2340, 1);
        for (const x of [-7, 0, 7]) bubble.fillCircle(x, 0, 2);
        v.add(bubble);
      }
      // troops aboard: their kind on a small plate at the ship's stern, so a full ship is told from any other at a glance
      const aboard = u.carries && makeSilhouette(this, u.carries, 13, 0x1c2340);
      if (aboard) {
        const w = Math.ceil(aboard.shownWidth) + 4;
        const plate = this.add.graphics().fillStyle(0xfdf9e8, 1).fillRect(-TILE * 0.5 + 1, 1, w, 16).lineStyle(1, 0x1c2340, 1).strokeRect(-TILE * 0.5 + 1.5, 1.5, w - 1, 15);
        v.add([plate, aboard.setPosition(-TILE * 0.5 + 3, 2.5)]);
      }
      this.unitLayer.add(v);
      this.followMarks.push(liftMarks(v, this.markLayer, () => ({ pin: u !== this.selected, corps: !!this.listed?.corps && corpsOf(this.state).byUnit.get(u.id) === this.listed.corps })));
      this.views.set(u.id, v);
      this.lastSeen.set(u.id, { x: u.x, y: u.y });
    }
    // whoever stands in rifle pits has their bank of earth over its feet: the pits in the map are hidden by the figure
    for (const bank of this.pitBanks) bank.destroy();
    this.pitBanks = this.state.units.filter((u) => pitsCount(this.state, u)).map((u) => pitBank(this, centerX(u.x), centerY(u.y)));
    this.unitLayer.add(this.pitBanks);
    this.unitLayer.sort('y'); // the larger figures reach into the tile above: whoever is nearer stands in front
    this.markLayer.sort('y').reverse(); // but its pin goes behind the strength and the stars of whoever stands there
    this.drawArrivals();
    this.clearLabels();
    const still = this.testing || this.instant();
    if (this.trains.update(this.state, still) && !this.player) sfx.play((s, t) => s.train(t));
    this.drawCrabs();
    this.drawFires();
    this.drawWalls();
    this.raiseFlags();
  }

  /** How high each objective's flag is drawn now, and whose it is. */
  private flagsShown = new Map<string, { owner: Side | null; height: number }>();
  private flagTween: Phaser.Tweens.Tween | null = null;

  /** Slide each objective's flag to where it belongs: down as it is taken, up as it is won back, and a new owner's up from the foot. */
  private raiseFlags() {
    this.flagTween?.stop();
    this.flagTween = null;
    const moves = heldPlaces(this.state).map((o) => {
      const to = o.height;
      const was = this.flagsShown.get(o.id);
      const from = !was ? to : was.owner === o.owner ? was.height : 0;
      this.flagsShown.set(o.id, { owner: o.owner, height: from });
      return { id: o.id, from, to };
    });
    this.drawFlags();
    if (moves.every((m) => m.from === m.to)) return;
    this.flagTween = this.tweens.addCounter({
      from: 0,
      to: 1,
      duration: 800,
      ease: 'Sine.InOut',
      onUpdate: (tween) => {
        const k = tween.getValue() ?? 1;
        for (const m of moves) this.flagsShown.get(m.id)!.height = m.from + (m.to - m.from) * k;
        this.drawFlags();
      },
    });
  }

  private drawFlags() {
    this.showFlags(heldPlaces(this.state).map((o) => {
      const { owner, height } = this.flagsShown.get(o.id)!;
      // on the right, unless that is off the map or a unit there would hide it and none would on the left
      const open = (x: number) => x >= 0 && x < this.state.scenario.width && !unitAt(this.state, x, o.y);
      const right = o.x === 0 || (o.x < this.state.scenario.width - 1 && (open(o.x + 1) || !open(o.x - 1)));
      return { x: o.x, y: o.y, owner, height, right };
    }));
  }

  /** The side of a player who fights the computer, and is not told what the other side keeps secret. Two players share a screen, and whoever watches may know it all. */
  private get reader(): Side | null {
    return isSide(this.playMode) ? this.playMode : null;
  }

  /** Arrows where reinforcements are due, each on the nearest free tile along the edge. */
  private drawArrivals() {
    this.arrivalLayer.removeAll(true);
    this.arrivals = [];
    this.pinned = null;
    const { width, height } = this.state.scenario;
    for (const a of comingArrivals(this.state, this.reader)) {
      const flat = a.edge === 'north' || a.edge === 'south';
      const tileAt = (i: number): Point => (flat ? { x: i, y: a.edge === 'north' ? 0 : height - 1 } : { x: a.edge === 'west' ? 0 : width - 1, y: i });
      const free = (p: Point) => !unitAt(this.state, p.x, p.y) && !this.arrivals.some((b) => b.tile.x === p.x && b.tile.y === p.y);
      const spots = Array.from({ length: flat ? width : height }, (_, i) => i).sort((i, j) => Math.abs(i - a.along) - Math.abs(j - a.along));
      const tile = spots.map(tileAt).find(free) ?? tileAt(a.along);
      const arrow = makeArrivalArrow(this, tile.x, tile.y, a);
      this.arrivals.push({ ...a, tile, arrow });
      this.arrivalLayer.add(arrow);
    }
    this.drawGhosts();
  }

  /** While an arrow is pointed at, or after a click on it, show the units it stands for where they are due. */
  private drawGhosts() {
    const coming = this.pinned ?? this.hoveredArrival() ?? null;
    if (coming === this.ghostsOf) return;
    if (this.ghosts) {
      this.tweens.killTweensOf(this.ghosts);
      this.ghosts.destroy(true);
      this.ghosts = null;
    }
    for (const a of this.arrivals) a.arrow.setVisible(true);
    this.ghostsOf = coming;
    this.ghostUnits = coming ? previewArrival(this.state, coming.units) : [];
    if (!coming) return;
    const units = this.ghostUnits;
    this.ghosts = this.add.container(0, 0, units.map((u) => makeGhostUnit(this, u))).setDepth(5.5);
    // an arrow would hide a ghost on its own tile; the side panel has its number
    for (const a of this.arrivals) if (units.some((u) => u.x === a.tile.x && u.y === a.tile.y)) a.arrow.setVisible(false);
    this.tweens.add({ targets: this.ghosts, alpha: { from: 1, to: 0.75 }, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }

  private hoveredArrival() {
    const h = this.hover;
    return h && this.arrivals.find((a) => a.tile.x === h.x && a.tile.y === h.y);
  }

  /** Stars over the commanders of the clicked unit, while nothing else is going on: with its orders open, the map is for whom it could strike. */
  private showChain() {
    this.chainLayer?.destroy();
    this.chainLayer = null;
    const u = this.chainUnit;
    if (!u || !getChainShown() || !['idle', 'selected'].includes(this.mode)) return;
    this.chainLayer = drawChain(this, this.state, u, (u === this.selected && this.dest) || u).setDepth(7);
  }

  private blockedLayer: Phaser.GameObjects.Container | null = null;

  /**
   * The enemies that the chosen unit cannot attack: those in range, from where it is or where it is about to go, with cover in the
   * way, and those that were routed in this turn and got away from it, wherever they are.
   */
  private blocked(): Parameters<typeof drawBlocked>[1] {
    const u = this.selected;
    if (!u || this.lesson || this.working || !['selected', 'menu', 'targeting'].includes(this.mode)) return [];
    const from = this.dest ?? u;
    const there = { ...u, x: from.x, y: from.y, moved: u.moved || from.x !== u.x || from.y !== u.y };
    const spots = this.mode === 'selected' ? this.strikeSpots() : null; // it can go where it has a clear shot
    return [...blockedShots(this.state, there, from).filter((b) => !spots?.has(b.target.id)), ...this.state.units.filter((t) => t.side !== u.side && gotAway(u, t)).map((target) => ({ target, by: [], word: 'got away' }))];
  }

  private showBlocked() {
    this.blockedLayer?.destroy();
    this.blockedLayer = null;
    const shots = this.blocked();
    if (shots.length) this.blockedLayer = drawBlocked(this, shots, this.dest ?? this.selected!, this.hover).setDepth(7.5); // over the commanders' stars
  }

  /** Scouts' report: the arrows of what the enemy means to do, while the player thinks. */
  private planArrows!: Phaser.GameObjects.Graphics;

  /** Under Scouts' report the computer settles its next turn as the player's begins. A loaded battle has the plans already. */
  private hearScouts() {
    const { plans, active, turn } = this.state;
    if (this.controllers[active] !== 'human' || this.controllers[otherSide(active)] !== 'ai') return;
    this.state.asOrdered = getHistorical() || undefined;
    if (plans?.turn !== turn || plans.side === active) settlePlans(this.state);
  }

  /** Show commander orders: those of the computer that is moving, or that moved last. */
  private orderMarks!: Phaser.GameObjects.Container;
  /** What the whole army is about, in a video: in the bar under the map if there is one, and otherwise at the top of it. */
  private orderPlate!: Phaser.GameObjects.Container;
  /** How far down the map that comes: not at all where it is under the map, or beside it. */
  private ordersTo = 0;
  /** The page of the side panel with his orders, the tabs that turn to it and back, and the part of the army that is pointed at there. */
  private ordersPage: OrdersPage | null = null;
  private pageTabs: { battle: Phaser.GameObjects.Container[]; orders: Phaser.GameObjects.Container[] } | null = null;
  private orderLit?: string;
  /** What is on that page now, and whose it is. Missing while there is nothing to show. */
  private told: { side: Side; orders: Orders | null; led: Side[] } | null = null;
  /** The commander whose orders the player picked there, where a computer leads both sides. Missing: that of the side to move. */
  private orderSide?: Side;

  private buildOrdersPage() {
    this.ordersPage = null;
    this.pageTabs = null;
    this.told = null;
    this.orderSide = undefined;
    this.orderLit = undefined;
    if (this.film || this.state.scenario.tutorial) return;
    const tips = this.add.container(0, 0).setDepth(60);
    const help = makeHelp(this, tips);
    help.raise();
    this.zoom.over.add(tips);
    this.ordersPage = new OrdersPage(this, {
      redraw: () => {
        this.updateEvalBar?.();
        this.showOrders();
        this.showChain();
      },
      light: (says) => {
        if (says === this.orderLit) return;
        this.orderLit = says;
        this.showOrders();
      },
      key: () => this.showKey(),
      find: (side) => {
        const his = side && unitOfHead(this.state, side);
        this.flashHis(his ? [his] : []);
      },
      open: (side) => {
        const who = chiefOf(this.state, side);
        if (who) this.showPerson(this.pageOf(who));
      },
      strategy: (id) => this.showStrategy(id),
      pick: (side) => {
        this.orderSide = side;
        this.showOrders();
      },
      help,
    }, this.ofArena ? UNDER_BARS : MAP_Y + 213 + this.low);
    this.zoom.over.add(this.ordersPage.box);
    // each tab as it is open and as it is not
    const tab = (row: number, label: string, to: boolean) => [true, false].map((open) => {
      const c = edgeTab(this, PANEL_X, MAP_Y + 362 + row * 78, 74, label, open, () => {
        sfx.play((s, at) => s.beep(at));
        setOrdersOpen(to);
        this.arenaAt = null;
        this.turnedIn = this.mode;
        this.drawPage();
      }).setDepth(49).setVisible(false);
      this.zoom.over.add(c);
      return c;
    });
    this.pageTabs = { battle: tab(0, 'Battle', false), orders: tab(1, 'Orders', true) };
  }

  /** Whether the page of his orders is open now. The battle comes back by itself while its panel is needed: to choose what a unit does and see the forecast, and at the end. */
  private ordersUp(): boolean {
    if (this.mode !== this.turnedIn) this.turnedIn = null;
    const battle = ['menu', 'targeting', 'endWarning'].includes(this.mode) && !this.turnedIn;
    return (!!this.told || !!this.arena) && !this.arenaUp() && getOrdersOpen() && !this.panelAway() && !this.phone?.active && !battle && this.mode !== 'over';
  }
  /** What the player was doing when they turned the page themself: then it stays there until that is done. */
  private turnedIn: InputMode | null = null;

  /** Which of the arena's pages is open now. */
  private arenaUp = () => (this.arenaPages && !this.panelAway() && !this.phone?.active ? this.arenaAt : null);

  private drawPage() {
    const up = this.ordersUp();
    const tabs = (!!this.told || !!this.arena) && !this.panelAway() && !this.phone?.active && this.mode !== 'over';
    const arena = this.arenaUp();
    const beside = !!this.arenaPages && !this.panelAway() && !this.phone?.active;
    this.arenaButtons?.box.setVisible(beside);
    const cup = arena === 'tourney';
    if (this.arenaButtons && cup !== !!this.arenaButtons.cup) {
      this.arenaButtons.cup = cup ? { going: () => !!this.cup, waits: () => !this.cupRun?.going, start: () => this.cupStart(), pause: () => this.cupPause(), reset: () => this.cupReset() } : null;
      this.arenaButtons.draw();
    }
    for (const [id, { page, tabs: two }] of Object.entries(this.arenaPages ?? {})) {
      page.show(arena === id);
      two.forEach((t, i) => t.setVisible(beside && (arena === id) === !i));
    }
    this.pageTabs?.battle.forEach((t, i) => t.setVisible((tabs || beside) && (up || !!arena) === !!i));
    this.pageTabs?.orders.forEach((t, i) => t.setVisible(tabs && up !== !!i));
    const whole = this.arena ? { on: this.ordersOn(), set: (on: boolean) => this.arenaOrders(on) } : undefined;
    this.ordersPage?.show(up, this.state, this.told?.side ?? (whole && this.state.active), this.told?.orders ?? null, this.told?.led.length === 2 ? { picked: this.orderSide } : undefined, whole);
  }

  /** Whether a player fights against the computer, and nobody only watches. */
  private againstComputer = () => !this.player && Object.values(this.controllers).includes('ai') && Object.values(this.controllers).includes('human');

  private showOrders() {
    const { active } = this.state;
    // in a replay, those written down as they were given
    const designs = this.player ? ordersAt(this.player.replay, this.player.at) : this.state.designs;
    const led = SIDES.filter((s) => (this.player ? this.player.replay.orders?.some(([, whose]) => whose === s) : this.controllers[s] === 'ai'));
    // and what an army led by a player looks like it is doing; two players get that alone
    const looks = this.state.scenario.tutorial ? [] : SIDES.filter((s) => !led.includes(s)).map((s) => lookOf(this.state, s));
    const side = ordersOf(active, led, (s) => !this.player || !!designs?.[s], this.orderSide) ?? (looks.length ? active : undefined);
    // for a computer's screen only: a phone has no room for them
    const on = (this.film || !this.phone?.active) && (this.player || this.arena ? this.ordersOn() : getCommanderOrders()) && side && !crabAlive(this.state) && !this.state.result;
    this.ordersTo = 0;
    if (on) {
      const state = { ...this.state, designs };
      const orders = drawOrders(this, this.orderMarks, state, side, this.againstComputer(), this.orderLit);
      this.told = { side, orders: looks.length ? { line: '', groups: [], marks: [], guesses: [], ...orders, looks } : orders, led };
      if (this.film && orders) this.ordersTo = drawOrderPlate(this, this.orderPlate, state, orders);
    } else {
      this.told = null;
      for (const o of [this.orderMarks, this.orderPlate]) if (o.length) o.removeAll(true);
    }
    this.drawPage();
  }

  private showPlans() {
    if (this.controllers[this.state.active] === 'human' && this.state.plans?.side !== this.state.active && !crabAlive(this.state) && !this.state.result) drawPlans(this.planArrows, this.state);
    else this.planArrows.clear();
  }

  private drawOverlay() {
    this.showPlans();
    this.showOrders();
    this.drawLesson();
    this.refreshBack();
    this.drawGhosts();
    this.showChain();
    this.showBlocked();
    // or they would hide the names of its commanders, and whom it could attack
    this.tollMarks?.setVisible(this.mode !== 'selected');
    const g = this.overlay;
    g.clear();
    this.aimLayer.clear();
    this.ownLayer.clear();
    this.unitLayer.sort('y');
    this.clearLabels();
    const fillTile = (x: number, y: number, color: number, alpha: number) => g.fillStyle(color, alpha).fillRect(tileX(x) + 1, tileY(y) + 1, TILE - 2, TILE - 2);

    // danger is striped as well as red, so it can't be mistaken for a move
    const danger = (x: number, y: number) => {
      fillTile(x, y, 0xd02a1a, 0.34);
      const px = tileX(x) + 1;
      const py = tileY(y) + 1;
      const s = TILE - 2;
      g.lineStyle(2, 0x6e0f08, 0.6);
      for (const o of [14, 28]) g.lineBetween(px + o, py, px, py + o).lineBetween(px + s, py + o, px + o, py + s);
      g.lineBetween(px + s, py, px, py + s);
    };

    // what can be struck, inside a line. With the field glasses, all the enemy's: red with one stripe to a tile, redder where more of them
    // can. With the telescope, one unit's: red with a bar across, never blue, which is where a unit can go. In range but behind cover is navy, with its stripe the other way, or it looks as if it were merely too far away
    this.shelterLayer?.destroy();
    const behind: Unit[] = [];
    const wash = (at: Map<string, number>, safe: Set<string>, side: Side, bar: boolean) => {
      const [fill, dark, light] = [0xd02a1a, 0x2b0a06, 0xff5a3c];
      for (const k of safe) {
        const [x, y] = k.split(',').map(Number);
        const [px, py, s] = [tileX(x), tileY(y), TILE];
        const on = unitAt(this.state, x, y);
        if (on && on.side !== side) behind.push(on); // said on the unit too
        for (const to of on && on.side !== side ? [g, this.aimLayer] : [g]) {
          to.fillStyle(0x101c44, 0.2).fillRect(px, py, s, s);
          for (const [w, color] of [[3.5, 0x101c44], [1.5, 0xe3eafa]]) to.lineStyle(w, color, 0.7).lineBetween(px + 6, py + 6, px + s - 6, py + s - 6);
        }
      }
      for (const [k, n] of at) {
        const [x, y] = k.split(',').map(Number);
        const [px, py, s] = [tileX(x), tileY(y), TILE];
        // a unit covers the ground it stands on: where one that can be struck stands, the color and the mark go over it too
        const on = unitAt(this.state, x, y);
        for (const to of on && on.side !== side ? [g, this.aimLayer] : [g]) {
          to.fillStyle(fill, Math.min(0.3, 0.1 + 0.05 * n + (bar ? 0.06 : 0))).fillRect(px, py, s, s);
          if (bar) to.lineStyle(2.5, dark, 0.6).lineBetween(px + 12, py + s / 2, px + s - 12, py + s / 2);
          else to.lineStyle(1.5, 0x6e0f08, 0.45).lineBetween(px + s, py, px, py + s);
          for (const [w, color] of [[5, dark], [2.5, light]]) {
            to.lineStyle(w, color, 0.95);
            if (!at.has(key(x, y - 1))) to.lineBetween(px, py, px + s, py);
            if (!at.has(key(x, y + 1))) to.lineBetween(px, py + s, px + s, py + s);
            if (!at.has(key(x - 1, y))) to.lineBetween(px, py, px, py + s);
            if (!at.has(key(x + 1, y))) to.lineBetween(px + s, py, px + s, py + s);
          }
        }
      }
    };
    const at = this.dangers();
    if (at.size) wash(at, this.threatened!.safe, this.foe(), false);
    const one = this.scope();
    if (one) wash(one.at, one.safe, one.unit.side, true); // one unit's: a bar, whoever's it is
    this.shelterLayer = behind.length ? drawBlocked(this, behind.map((target) => ({ target, by: [] })), behind[0], null).setDepth(7.5) : null;

    if (this.enemyPreview) for (const n of this.enemyPreview.values()) danger(n.x, n.y);
    const move = (n: Point) => {
      fillTile(n.x, n.y, 0x2f6bff, 0.6);
      g.lineStyle(1.5, 0xffffff, 0.8).strokeRect(tileX(n.x) + 2, tileY(n.y) + 2, TILE - 4, TILE - 4);
    };
    const ghost = this.chainUnit;
    if (ghost && this.ghostUnits.includes(ghost)) {
      const mine = ghost.side === this.state.active;
      for (const n of reachableTiles(this.state, ghost).values()) (mine ? move : (p: Point) => danger(p.x, p.y))(n);
    }

    if (this.mode === 'selected' && this.reach && this.selected) {
      for (const n of this.reach.values()) move(n);
      // where it could be struck after going there
      g.lineStyle(3, 0xff5a3c, 0.9);
      if (at.size) for (const n of this.reach.values()) if (at.has(key(n.x, n.y))) g.lineBetween(tileX(n.x) + TILE - 6, tileY(n.y) + 6, tileX(n.x) + 6, tileY(n.y) + TILE - 6);
      // the enemies that a click would strike
      if (!this.lesson) for (const id of this.strikeSpots().keys()) this.boxEnemy(getUnit(this.state, id)!);
      // and the walls that a click would attack, in brown
      for (const k of this.batterSpots().keys()) this.boxWall(g, k.split(',').map(Number));
      // guns that haven't moved show their firing range
      const u = this.selected;
      if (UNIT_STATS[u.type].indirect && !u.moved) {
        const r = attackRange(this.state, u, u);
        for (let y = 0; y < this.state.scenario.height; y++)
          for (let x = 0; x < this.state.scenario.width; x++) {
            const d = manhattan({ x, y }, u);
            if (d >= r.min && d <= r.max && canFireAt(this.state, u, u, { x, y })) g.lineStyle(2.5, 0xb01c10, 0.9).strokeRect(tileX(x) + 3, tileY(y) + 3, TILE - 6, TILE - 6);
          }
      }
    }
    // the chosen unit stands on gold, with gold corners over it: a large figure hides its tile
    const own = this.selected && ['selected', 'menu', 'targeting'].includes(this.mode) ? [{ ...(this.dest ?? this.selected), id: this.selected.id }] : this.groupUnits();
    for (const { x, y, id } of own) {
      fillTile(x, y, 0xffd21f, 0.8);
      const [l, t, r, b] = [tileX(x) + 1, tileY(y) + 1, tileX(x) + TILE - 1, tileY(y) + TILE - 1];
      for (const [w, color, long] of [[7, 0x101c44, 13], [3.5, 0xffd21f, 11.5]])
        for (const [cx, cy, dx, dy] of [[l, t, long, long], [r, t, -long, long], [l, b, long, -long], [r, b, -long, -long]])
          this.ownLayer.lineStyle(w, color, 1).beginPath().moveTo(cx + dx, cy).lineTo(cx, cy).lineTo(cx, cy + dy).strokePath();
      const view = this.views.get(id);
      if (view) this.unitLayer.bringToTop(view);
    }
    this.drawGroup(g);
    for (const t of this.menuTargets()) this.boxEnemy(t);
    for (const p of this.menuWalls()) this.boxWall(g, [p.x, p.y]);
    if (this.mode === 'targeting') {
      for (const t of this.targets) this.boxEnemy(t);
      for (const p of this.walls) this.boxWall(g, [p.x, p.y]);
      // where the engineers can work, boxed in the brown of fresh earth
      for (const p of (!this.drawing && this.working?.tiles) || []) {
        g.fillStyle(0xc89a4a, 0.3).fillRect(tileX(p.x) + 1, tileY(p.y) + 1, TILE - 2, TILE - 2);
        g.lineStyle(3, 0x8a5a1e, 1).strokeRect(tileX(p.x) + 2, tileY(p.y) + 2, TILE - 4, TILE - 4);
      }
    }
    this.drawMarches(g);
    this.showBlow(g);
    if (this.hover) {
      const { x, y } = this.hover;
      // a unit under the pointer is boxed in yellow; an empty tile gets a thin white edge
      if (unitAt(this.state, x, y)) {
        g.fillStyle(0xffd23c, 0.22).fillRect(tileX(x) + 1, tileY(y) + 1, TILE - 2, TILE - 2);
        this.aimLayer.lineStyle(5, 0x101c44, 1).strokeRect(tileX(x) + 1.5, tileY(y) + 1.5, TILE - 3, TILE - 3);
        this.aimLayer.lineStyle(3, 0xffd23c, 1).strokeRect(tileX(x) + 1.5, tileY(y) + 1.5, TILE - 3, TILE - 3);
      } else g.lineStyle(2, 0xffffff, 0.9).strokeRect(tileX(x) + 1, tileY(y) + 1, TILE - 2, TILE - 2);
    }
  }

  /** A box with thick corners round an enemy within reach, who stands on pale ground there, so that a dark figure shows up. */
  private boxEnemy(u: Unit) {
    const g = this.aimLayer;
    const [x, y] = [tileX(u.x) + 1, tileY(u.y) + 1];
    const [s, n] = [TILE - 2, 13];
    this.overlay.fillStyle(0xffd9cc, 0.8).fillRect(x, y, s, s);
    for (const [w, color] of [[6, 0x2b0a06], [3, 0xff5a3c]]) {
      g.lineStyle(w, color, 1).strokeRect(x, y, s, s).lineStyle(w + 2, color, 1);
      for (const [cx, dx] of [[x, n], [x + s, -n]]) for (const [cy, dy] of [[y, n], [y + s, -n]]) g.lineBetween(cx, cy, cx + dx, cy).lineBetween(cx, cy, cx, cy + dy);
    }
    // the whole of it can be seen, not only what the units on the next tiles leave of it
    const view = this.views.get(u.id);
    if (view) this.unitLayer.bringToTop(view);
  }

  /** Historical mode: mark where this unit really went and say what it was doing. */
  private showHistory(u: Unit) {
    this.clearHistory();
    if (!getHistorical()) return;
    const move = historicalMove(this.state, u);
    if (!move) return;
    const layer = this.add.container(0, 0).setDepth(30);
    this.historyLayer = layer;
    const end = move.step;
    const short = !u.acted && move.reach >= 0 && move.reach < move.path.length - 1;
    this.drawRoute(layer, u, move, short);

    // the note, over the battle log
    const x = PANEL_X + 6;
    const w = PANEL_W - 12;
    const said = this.add.text(x + 16, 0, inTime(end.note), { ...lettering(14), color: INK, lineSpacing: 2 }).setWordWrapWidth(w - 32);
    const h = Math.max(said.height + (move.uncertain ? 66 : 52) + 8, 110);
    const y = GAME_H - 72 - (this.stepText ? STEPPER : 4) - h;
    this.historyBox = { x, y, w, h };
    const note = this.add.container(0, 0).setVisible(!getSkipNotes());
    this.historyNote = note;
    layer.add(note);
    note.add(panel(this, x, y, w, h));
    note.add(this.add.text(x + 16, y + 11, `What really happened · ${inTime(move.time)}`, { ...lettering(13, 'bold'), color: '#8a5a00' }));
    note.add(said.setY(y + 32));
    const hint = !move.path.length ? 'It was here at this point.' : short ? 'The dot is as far as it can get this turn.' : 'The gold line leads to where it went.';
    note.add(
      this.add
        .text(x + 16, y + h - 12, hint + (move.uncertain ? '\nPartly a guess: our sources say little.' : ''), { ...lettering(12), color: '#55607f' })
        .setOrigin(0, 1),
    );
  }

  /** A gold line from a unit to where it really went, with a dot (`short`) at the furthest it can get this turn. */
  private drawRoute(layer: Phaser.GameObjects.Container, u: Unit, move: HistoricalMove, short = false) {
    const g = this.add.graphics();
    layer.add(g);
    const GOLD = 0xffd84a;
    const DARK = 0x101c44;
    const end = move.step;
    const points = [{ x: u.x, y: u.y }, ...move.path].map((p) => ({ x: centerX(p.x), y: centerY(p.y) }));
    for (const [width, color] of [[8, DARK], [4, GOLD]]) {
      g.lineStyle(width, color, 0.9);
      for (let i = 1; i < points.length; i++) g.lineBetween(points[i - 1].x, points[i - 1].y, points[i].x, points[i].y);
    }
    if (short) {
      const p = points[move.reach + 1];
      g.fillStyle(DARK, 1).fillCircle(p.x, p.y, 9).fillStyle(GOLD, 1).fillCircle(p.x, p.y, 6.5);
    }
    g.lineStyle(6, DARK, 0.9).strokeRoundedRect(tileX(end.x), tileY(end.y), TILE, TILE, 6);
    g.lineStyle(3, GOLD, 1).strokeRoundedRect(tileX(end.x), tileY(end.y), TILE, TILE, 6);
  }

  private clearHistory() {
    this.historyLayer?.destroy();
    this.historyLayer = null;
    this.historyNote = null;
  }

  /** Units that have gone from where they stood, all at once: put back there, and seen to go tile by tile. The battle has moved them already. */
  private async seenToGo(gone: { id: string; from: Point; path: Point[] }[], ms = RUN_MS) {
    for (const { id, from } of gone) this.views.get(id)?.setPosition(centerX(from.x), centerY(from.y));
    await Promise.all(gone.map(({ id, path }, i) => this.animatePath(id, path, ms, i > 0)));
  }

  private async animatePath(unitId: string, path: Point[], ms = MOVE_MS, silent = false) {
    const v = this.views.get(unitId);
    if (!v || !path.length) return;
    const unit = getUnit(this.state, unitId);
    if (unit && !silent) {
      const tile = ms / this.tweens.timeScale / 1000; // a replay may run faster
      const splashes = path.flatMap((p, i) => (terrainAt(this.state, p.x, p.y) === 'ford' ? [i * tile] : []));
      const brief = this.controllers[this.state.active] !== 'human';
      sfx.play((s, t) => s.move(t, UNIT_LOOKS[unit.type].moves, path.length * tile, path.length, splashes, brief));
    }
    v.setDepth(10);
    clearFront(v); // the fire stays where it is
    for (const p of path) {
      if (unit) this.kickUp(unit.type, p, v.x, v.y);
      await this.tween({ targets: v, x: centerX(p.x), y: centerY(p.y), duration: ms, ease: 'Linear' });
    }
    v.setDepth(0);
  }

  /** Water at a ford, or dust behind horses. `x` and `y` are where the unit is coming from. */
  private kickUp(type: UnitType, to: Point, x: number, y: number) {
    if (terrainAt(this.state, to.x, to.y) === 'ford' || can(type, 'sails')) playEffect(this, 'splash', centerX(to.x), centerY(to.y) + 8, { scale: 0.8, depth: 11 });
    else if (UNIT_LOOKS[type].dust && !this.state.scenario.snow) playEffect(this, 'dust', x, y + 12, { scale: UNIT_LOOKS[type].dust, flip: centerX(to.x) < x, depth: 9, grow: 1.3 });
  }

  /** The flash and smoke of one side's fire, and where it strikes. */
  private showFire({ type, rocks }: Shooter, from: Point, to: Point) {
    const [ax, ay, bx, by] = [centerX(from.x), centerY(from.y), centerX(to.x), centerY(to.y)];
    const angle = Math.atan2(by - ay, bx - ax);
    const ahead = (d: number): [number, number] => [ax + Math.cos(angle) * d, ay + Math.sin(angle) * d];
    if (rocks) return this.throwRocks(ax, ay, bx, by);
    const how = strikeOf(type, from, to);
    if (how === 'charge' || how === 'bayonet' || how === 'clash' || how === 'ride') return playEffect(this, 'sabers', (ax + bx) / 2, (ay + by) / 2, { grow: 1.25 });
    if (how === 'arrows') return this.throwRocks(ax, ay, bx, by, true);
    if (how === 'stone') return this.throwStone(ax, ay, bx, by, ['ford', 'river', 'water', 'mines', 'chain'].includes(terrainAt(this.state, to.x, to.y)));
    const guns = UNIT_STATS[type].guns;
    playEffect(this, guns ? 'cannon' : 'volley', ...ahead(guns ? 38 : 30), { angle, scale: UNIT_LOOKS[type].flash ?? 0.85 });
    if (guns && UNIT_STATS[type].indirect) return; // its shell makes its own mark
    const wet = ['ford', 'river', 'water', 'mines', 'chain'].includes(terrainAt(this.state, to.x, to.y));
    this.time.delayedCall(90, () => playEffect(this, wet ? 'splash' : 'dirt', bx, by + 8, { scale: 0.9 }));
  }

  /** Rocks from one unit at the next, each with a throw of its own. */
  private throwRocks(ax: number, ay: number, bx: number, by: number, arrows = false) {
    for (let i = 0; i < 7; i++) {
      const [sx, sy, ex, ey] = [ax + Phaser.Math.Between(-12, 12), ay + Phaser.Math.Between(-10, 10), bx + Phaser.Math.Between(-14, 14), by + Phaser.Math.Between(-6, 14)];
      const high = Phaser.Math.Between(16, 34);
      const rock = arrows ? this.add.rectangle(sx, sy, 11, 2, 0x4a3524).setDepth(41) : this.add.rectangle(sx, sy, 6, 5, i % 2 ? 0x8d8578 : 0x6d655a).setStrokeStyle(1, 0x101c44).setDepth(41);
      this.tweens.add({
        targets: rock,
        angle: arrows ? 0 : 360,
        delay: i * 45,
        duration: 280,
        onUpdate: (tw: Phaser.Tweens.Tween) => {
          rock.setPosition(sx + (ex - sx) * tw.progress, sy + (ey - sy) * tw.progress - Math.sin(tw.progress * Math.PI) * high);
          // an arrow points the way it flies, up and then down
          if (arrows) rock.setRotation(Math.atan2(ey - sy - Math.cos(tw.progress * Math.PI) * Math.PI * high, ex - sx));
        },
        onComplete: () => rock.destroy(),
      });
    }
  }

  /** One stone from an engine: high over whatever is between, and a mark where it comes down. */
  private throwStone(ax: number, ay: number, bx: number, by: number, wet: boolean) {
    const high = 46 + Math.hypot(bx - ax, by - ay) * 0.25;
    const shadow = this.add.ellipse(ax, ay + 8, 12, 5, 0x000000, 0.35).setDepth(40);
    const stone = this.add.circle(ax, ay - 8, 7, 0xa39a8b).setStrokeStyle(2, 0x101c44).setDepth(41);
    this.tweens.add({
      targets: stone,
      angle: 360, // (a tween that changes nothing is over before it is seen)
      duration: STONE_MS,
      onUpdate: (tw: Phaser.Tweens.Tween) => {
        const t = tw.progress;
        stone.setPosition(ax + (bx - ax) * t, ay - 8 + (by - ay + 8) * t - Math.sin(t * Math.PI) * high);
        shadow.setPosition(ax + (bx - ax) * t, ay + 8 + (by - ay) * t);
      },
      onComplete: () => {
        stone.destroy();
        shadow.destroy();
        playEffect(this, wet ? 'splash' : 'dirt', bx, by + 8, { scale: 1.1 });
      },
    });
  }

  private async animateAttack(from: Point, to: Point, damage: number, counter: number, attacker: Shooter, defender: Shooter) {
    // a shell from field guns; sharpshooters' bullets fly straight like a volley
    const indirect = UNIT_STATS[attacker.type].indirect && UNIT_STATS[attacker.type].guns;
    const g = this.add.graphics().setDepth(40);
    const art = hasEffects(this);
    this.showFire(attacker, from, to);
    if (indirect) {
      // shell arc: a mortar's goes up much higher, and takes longer over it
      const lobbed = can(attacker.type, 'lobs');
      const flight = SHELL_MS * (lobbed ? 1.6 : 1);
      sfx.play((s, t) => s.cannon(t, flight / 1000));
      const sx = centerX(from.x);
      const sy = centerY(from.y);
      const ex = centerX(to.x);
      const ey = centerY(to.y);
      const ball = this.add.circle(sx, sy, 4, 0x222222).setDepth(41);
      await this.tween({
        targets: ball,
        duration: flight,
        onUpdate: (tw: Phaser.Tweens.Tween) => {
          const k = tw.progress;
          ball.setPosition(sx + (ex - sx) * k, sy + (ey - sy) * k - Math.sin(k * Math.PI) * (lobbed ? 130 : 50));
        },
        x: ex,
      });
      ball.destroy();
      sfx.play((s, t) => s.explosion(t));
      playEffect(this, 'explosion', ex, ey);
    } else {
      sfx.play((s, t) => (attacker.rocks ? s.rocks(t) : s.strike(t, strikeOf(attacker.type, from, to), attacker.power, UNIT_LOOKS[attacker.type].over)));
      if (!art) g.lineStyle(3, 0xfff1b0, 0.9).lineBetween(centerX(from.x), centerY(from.y), centerX(to.x), centerY(to.y));
      await this.wait(!attacker.rocks && strikeOf(attacker.type, from, to) === 'stone' ? STONE_MS : 120); // nobody is hit before the stone comes down
    }
    if (!art) {
      // a plain smoke puff on the target
      const puff = this.add.circle(centerX(to.x), centerY(to.y), 10, 0xdddddd, 0.85).setDepth(42);
      void this.tween({ targets: puff, radius: 26, alpha: 0, duration: 500 }).then(() => puff.destroy());
    }
    const [lost, dealt] = [`-${damage}`, `-${counter}`];
    // the two losses beside each other, when both have one
    const beside = counter > 0 && to.y === from.y && Math.abs(to.x - from.x) === 1;
    const [tx, fx] = beside ? sideBySide(centerX(to.x), centerX(from.x), Math.max(this.plateWidth(lost), this.plateWidth(dealt)), this.seen()) : [centerX(to.x), centerX(from.x)];
    this.popText(tx, centerY(to.y) - 12, lost, '#ff6b5a');
    this.shake(120, 0.003);
    await this.wait(300);
    if (counter > 0) {
      sfx.play((s, t) => (defender.rocks ? s.rocks(t) : s.strike(t, strikeOf(defender.type, to, from), defender.power, UNIT_LOOKS[defender.type].over)));
      g.clear();
      this.showFire(defender, to, from);
      if (!art) g.lineStyle(3, 0xfff1b0, 0.9).lineBetween(centerX(to.x), centerY(to.y), centerX(from.x), centerY(from.y));
      this.popText(fx, centerY(from.y) - 12, dealt, '#ff6b5a');
      await this.wait(300);
    }
    g.destroy();
  }

  /** How wide the plate under a number is. */
  private plateWidth(text: string): number {
    const t = this.make.text({ text, style: NUMBER }, false);
    const { width } = t;
    t.destroy();
    return width;
  }

  /** The words and numbers that are up over the map now. */
  private texts: (Shown & { on: Phaser.GameObjects.Text; stay: number; loose: boolean })[] = [];
  /** Counts the orders carried out: what one of them says is not mixed up with the next. */
  private textRound = 0;

  /**
   * A word or a number over the map. It stands still for as long as the player chose (Options, Unit text duration), or for `least`
   * milliseconds if that is longer, and then rises and fades. Numbers have a plate under them.
   */
  private popText(x: number, y: number, text: string, color: string, least = 0) {
    // a message about no place in particular goes where a phone can see it
    if (this.phone?.active && y === MAP_Y + 40) ({ x, y } = this.phone.middle());
    const loose = y === MAP_Y + 40;
    if (loose && this.ordersTo) y = Math.max(y, MAP_Y + this.ordersTo + 14);
    const number = /^[-+]\d/.test(text);
    const on = this.add.text(x, number ? y - 8 : y, text, number ? { ...NUMBER, color } : { ...lettering(18, 'bold'), color }).setOrigin(0.5).setDepth(60);
    if (!number) on.setStroke('#000000', 4);
    if (!loose) on.x = inSight(x, on.width, this.seen(), number ? 1 : undefined);
    const spot = { x: on.x, y: on.y, width: on.width, height: number ? on.height : on.height - 6 };
    this.texts = this.texts.filter((t) => t.on.active);
    const { y: free, gone } = placeText(spot, this.textRound, this.texts.filter((t) => t.loose === loose), this.seen().top, loose);
    for (const t of gone) t.on.destroy();
    on.y = free;
    if (loose) this.zoom.over.add(on.once('destroy', () => this.zoom.over.delete(on)));
    this.texts = [...this.texts.filter((t) => t.on.active), { ...spot, y: free, on, loose, age: 0, round: this.textRound, stay: Math.max(getUnitTextSeconds() * 1000, least) }];
  }

  /** Time goes by for the words over the map: by the clock, however fast the units move, or they could not be read. Not where a turn is over in an instant. */
  private ageTexts(delta: number) {
    const quick = this.tweens.timeScale >= TURN_SPEEDS.instant ? this.tweens.timeScale : 1;
    this.texts = this.texts.filter((t) => {
      if (!t.on.active) return false;
      t.age += delta * quick;
      const left = shownAt(t.age, t.stay);
      t.on.setAlpha(left).setY(t.y - (1 - left) * 14);
      if (!left) t.on.destroy();
      return !!left;
    });
  }

  /** The part of the map that is on the screen now. */
  private seen() {
    const view = this.cameras.main.worldView;
    return {
      left: Math.max(MAP_X, view.left),
      right: Math.min(MAP_X + this.state.scenario.width * TILE, view.right),
      top: Math.max(MAP_Y, view.top) + this.ordersTo / this.cameras.main.zoom,
    };
  }

  private said: Phaser.GameObjects.Text | null = null;

  /** Say why something can't be done, on a plate over that tile, or under it at the top of the map. */
  private sayOver(tile: Point, text: string) {
    const seen = this.seen();
    this.said?.destroy(); // one at a time
    const t = (this.said = this.add.text(0, 0, text, { ...lettering(16, 'bold'), color: '#ffffff', backgroundColor: '#101c44', padding: { x: 9, y: 5 } }).setOrigin(0.5).setDepth(60));
    const over = centerY(tile.y) - 30 - t.height / 2;
    t.setPosition(inSight(centerX(tile.x), t.width, seen), over - t.height / 2 < seen.top ? centerY(tile.y) + 26 + t.height / 2 : over);
    this.tweens.add({ targets: t, alpha: 0, duration: 500, delay: 1500, onComplete: () => t.destroy() });
  }

  private turnLabel(): string {
    const limit = this.state.scenario.turnLimit + (this.state.crabTurns ?? 0); // the turns the crab held things up do not count
    return `Turn ${this.state.turn}` + (isFinite(limit) ? ` of ${limit}` : '');
  }

  private async banner() {
    const s = this.state.active;
    const who = this.controllers[s] === 'human' ? (this.playMode === 'hotseat' ? `${sideIn(this.state.scenario, s).name} player` : 'Your move') : this.playMode === 'watch' ? 'Computer' : 'Enemy move';
    // in the last turns, who wins when they run out: nobody should find that out from the end of the battle
    // how long it stays is the player's choice (Options, Turn banner duration): a click or the space bar ends it sooner, or at all
    const watching = this.controllers[s] !== 'human' || !!this.player || !!this.film;
    const waits = !isFinite(bannerMs(watching));
    const more = [this.skyNews, this.lesson ? null : lastTurns(this.state, this.onlyHuman()), waits ? (touching() ? 'Tap to go on' : 'Click or press Space to go on') : null].filter(Boolean);
    const label = `${this.turnLabel()}${isNight(this.state) ? ', night' : ''}  ·  ${sideIn(this.state.scenario, s).name}${this.film ? '' : `  ·  ${this.player ? 'Replay' : who}`}${more.map((m) => `\n${m}`).join('')}`;
    const { x: left, y: top, w: mapW, h: mapH } = this.zoom.pane();
    const cy = top + mapH / 2;
    const high = 70 + 32 * more.length;
    const parts = this.phone.active
      ? this.phone.news(label, SIDE_COLORS[s].dark, high)
      : [
          this.add.rectangle(left + mapW / 2, cy, mapW, high, SIDE_COLORS[s].dark, 0.85).setDepth(80),
          this.add.text(left + mapW / 2, cy, label, { ...lettering(28, 'bold'), color: '#ffffff', align: 'center' }).setOrigin(0.5).setDepth(81),
        ];
    // a long line is drawn smaller, never cut
    const words = parts[1] as Phaser.GameObjects.Text;
    if (!this.phone.active && words.width > mapW - 40) words.setScale((mapW - 40) / words.width);
    await this.tween({ targets: parts, alpha: { from: 0, to: 1 }, duration: 220 });
    await this.waitOrGoOn(bannerMs(watching, 1 + more.length));
    await this.tween({ targets: parts, alpha: 0, duration: 220 });
    for (const o of parts) o.destroy();
  }

  // ---------------------------------------------------------------------------
  // Panel
  // ---------------------------------------------------------------------------

  /** On a touch screen, in place of Esc: there when there is something to go back from. */
  private backBtn: Button | null = null;
  // for a controller (ui/gamepad.ts)
  padPlace(): PadPlace {
    return this.player ? 'replay' : 'battle';
  }

  /** The map, for the D-pad to go tile by tile; not while something lies over it. */
  padGrid(): Grid | null {
    const covered = this.phone.active || this.optionsOpen() || this.children.list.some((o) => o instanceof Phaser.GameObjects.Container && o.depth >= 150 && o.visible && o.list.length > 0);
    return covered ? null : { x: MAP_X, y: MAP_Y, size: TILE, width: this.state.scenario.width, height: this.state.scenario.height };
  }

  private get canGoBack(): boolean {
    return ['selected', 'group', 'menu', 'targeting'].includes(this.mode) || (this.mode === 'idle' && !!(this.enemyPreview || this.pinned));
  }

  private refreshBack() {
    this.backBtn?.setVisible(touching() && this.canGoBack);
    // it lies over the weather
    this.weatherTile?.setAlpha(this.backBtn?.visible ? 0 : 1);
  }

  private momentText: Phaser.GameObjects.Text | null = null;
  private dateText: Phaser.GameObjects.Text | null = null;
  private timeDial: TimeDial | null = null;

  /** The dial, and beside it the time over the date. When nobody can say the time there is only the date. */
  private tellTime() {
    const now = timeOf(this.state);
    this.timeDial?.show(now);
    const [t, d] = [this.momentText, this.dateText];
    if (!t || !d) return;
    const [time, date] = momentInWords(this.state);
    const x = now ? DATE_X : PLATES.time.x + 20;
    t.setText(inTime(time)).setX(x);
    d.setText(date).setPosition(x, PLATE_Y + (time ? 26 : PLATE_H / 2));
    for (const words of [t, d]) words.setScale(Math.min(1, MOMENT_W / Math.max(1, words.width)));
  }

  private topBar = new Set<Phaser.GameObjects.GameObject>();

  private buildTopBar() {
    const before = new Set(this.children.list);
    this.fillTopBar();
    this.topBar = new Set(this.children.list.filter((o) => !before.has(o)));
  }

  private fillTopBar() {
    // the heads of the soldiers in the map's top row reach over it
    const back = this.add.graphics();
    drawBar(back, GAME_W, BAR_H);
    this.children.moveBelow(back, this.unitLayer);
    this.tallyText = null;
    // from the left: the dial with the time and the date, both kept current by refreshPanel, the battle's name over the middle of the map, and the weather
    const { time, name, weather } = PLATES;
    const bare = this.testing && !this.arena;
    if (!bare) {
      const plates = this.add.graphics();
      for (const p of [time, name, ...(this.state.sky ? [] : [weather])]) drawInfoPlate(plates, p.x, PLATE_Y, p.w, PLATE_H);
    }
    this.timeDial = bare ? null : this.add.existing(new TimeDial(this, time.x + 8 + TimeDial.WIDTH / 2, -1));
    if (this.timeDial) this.tipUnder(time.x, time.w, () => this.timeWords());
    this.momentText = bare ? null : this.add.text(DATE_X, PLATE_Y + 12, '', { ...lettering(14, 'bold'), color: '#fffdf0' }).setOrigin(0, 0.5);
    this.dateText = bare ? null : this.add.text(DATE_X, PLATE_Y + 26, '', { ...lettering(13), color: '#b4c3ea' }).setOrigin(0, 0.5);
    // a video has the game's address: over the side panel, or under the name where that is left out
    const address = this.film?.options.address ? TITLE.address : '';
    const beside = !!address && this.film!.options.panel;
    if (beside) {
      drawInfoPlate(this.add.graphics(), PANEL_X, PLATE_Y, PANEL_W, PLATE_H);
      this.add.text(PANEL_X + PANEL_W / 2, PLATE_Y + PLATE_H / 2, address, { ...lettering(18), color: '#fffdf0' }).setOrigin(0.5);
    }
    const under = this.testing || this.arena ? '' : this.film ? (beside ? '' : address) : this.player ? 'Replay' : advancedRules(this.state) ? 'Advanced rules' : '';
    const title = this.state.scenario.title;
    if (bare) {
      // in a balance test the count follows the battle's name
      const words = this.add.text(14, 11, `${title}  ·  `, { ...lettering(20, 'bold'), color: '#fffdf0' });
      this.buildTally(words.x + words.width, words.y + 1);
    } else {
      const middle = name.x + name.w / 2;
      const words = this.add.text(middle, PLATE_Y + (under ? 13 : PLATE_H / 2), title, { ...lettering(under ? 18 : 22, 'bold'), color: '#ffe27a' }).setOrigin(0.5);
      words.setScale(Math.min(1, (name.w - 36) / words.width));
      if (under) this.add.text(middle, PLATE_Y + 28, under, { ...lettering(12), color: '#b4c3ea' }).setOrigin(0.5);
    }
    this.tellTime();
    this.weatherTile = this.testing || !this.state.sky ? null : this.buildWeather(weather.x, PLATE_Y);
    this.backBtn = makeButton(this, weather.x + weather.w - 120, PLATE_Y, 120, PLATE_H, 'Back', () => this.cancel(), { fontSize: 18 });
    this.refreshBack();
    if (this.film) return;
    if (this.player) addToggle(this, PANEL_X, PLATE_Y, null, () => `Dialog ${this.replayTalk ? 'on' : 'off'}`, () => this.toggleTalk(), TOP_BUTTON);
    else addToggle(this, PANEL_X, PLATE_Y, null, () => 'Main menu', () => this.askToLeave(), TOP_BUTTON);
  }

  /** What the dial says when it is pointed at. */
  private timeWords(): string[] {
    const now = timeOf(this.state);
    return now ? [`${now.part[0].toUpperCase()}${now.part.slice(1)}  ·  ${now.clock ? `about ${inTime(now.clock)}` : 'nobody wrote down the hour'}`] : [];
  }

  /** Words on paper under a part of the top bar, from `x` on and `w` wide, while it is pointed at. */
  private tipUnder(x: number, w: number, words: () => string[]) {
    const zone = this.add.zone(x, 0, w, 44).setOrigin(0).setInteractive();
    let tip: Phaser.GameObjects.Container | null = null;
    const hide = () => {
      tip?.destroy();
      tip = null;
    };
    onPoint(zone, () => {
      hide();
      const lines = words();
      if (!lines.length) return;
      const t = this.add.text(x + 8, 56, lines.join('\n'), { ...lettering(14), color: INK, lineSpacing: 2 });
      const bg = this.add.rectangle(x, 48, t.width + 16, t.height + 16, PAPER_FILL).setOrigin(0).setStrokeStyle(1.5, 0x101c44);
      tip = this.add.container(0, 0, [bg, t]).setDepth(210);
    }, hide);
    zone.once('destroy', hide);
  }

  /** The weather, in the top bar. Point at it for what it does to the battle. */
  private buildWeather(x: number, y: number): WeatherTile {
    const tile = this.add.existing(new WeatherTile(this, x, y));
    tile.show(this.state);
    this.tipUnder(x, tile.width, () => weatherWords(this.state));
    return tile;
  }

  /** The marches, the player's own side's first, or the crab's music while it is up. */
  private playMusic() {
    const human = (Object.keys(this.controllers) as Side[]).filter((s) => this.controllers[s] === 'human');
    music.play(crabAlive(this.state) ? 'crab' : 'battle', human.length === 1 ? human[0] : null, () => {
      const e = this.outlook?.value() ?? evaluate(this.state); // -1 to 1, so 0.2 is a 60% chance of winning
      return this.state.result || Math.abs(e) < 0.2 ? null : e > 0 ? FIRST : SECOND;
    }, this.battleId);
  }

  private buildMusic() {
    this.playMusic();
    // the tune's name goes below the eval bar's figure, clear of it
    const bar = hasRule(this.state, 'evalbar') || this.ofArena;
    const controls = addAudioControls(this, PANEL_X + TOP_BUTTON.w + 10, PLATE_Y, MAP_X + (bar ? 26 : 10), MAP_Y + (bar ? 28 : 8), () => {
      if (!this.repeatLine()) sfx.speak('Steady, men. Hold your fire!', this.voiceOf(this.state.scenario.characters.find((c) => c.side === SECOND)!.id));
    }, {
      rules: () => this.state.scenario.advanced ?? [],
      why: 'Locked: a battle keeps the rules\nit started with.',
      // the options can change the voices in the middle of a battle (update redraws the units for a new style)
      refresh: () => {
        this.voiceLabel?.setText(inWords(this.voiceLabelText()));
        this.tellTime();
        this.squares?.setVisible(getSquares());
        this.showOrders();
        this.showChain();
      },
      end: () => this.askToEnd(),
      labels: () => labelKinds(this.ownSide, this.state),
      history: hasHistory(this.state.scenario, []),
    }, { button: !this.film, size: TOP_BUTTON });
    this.optionsOpen = controls;
    this.showOptions = (right, top) => controls.toggle(right, top);
  }

  private buildPanel() {
    const x = PANEL_X;
    const w = PANEL_W;
    panel(this, x, MAP_Y, w, GAME_H - MAP_Y - 8);
    this.headPlate = this.add.graphics();
    this.headedBy = null;
    this.headerText = this.add.text(x + 30, MAP_Y + 27, '', { ...lettering(21, 'bold'), color: '#fffdf0' }).setOrigin(0, 0.5);
    this.turnText = this.add.text(x + 28, MAP_Y + 48, '', { ...lettering(14), color: '#fffdf0' }).setOrigin(0, 0.5);
    // the headings of what is under them stand on bands
    const band = (y: number) => this.add.rectangle(x + 10, MAP_Y + y, w - 20, 19, 0xdbe5fb).setOrigin(0);
    band(this.state.scenario.tutorial ? 68 : 143);
    this.barsG = this.add.graphics();
    this.buildBreakTips();
    this.barText = this.add.text(x + 16, MAP_Y + BAR_Y - 1, '', { ...lettering(13), color: INK, lineSpacing: this.barGap - 15 });
    this.goalText = this.ofArena ? this.add.text(x + 16, MAP_Y + BAR_Y + 15, '', { ...lettering(12), color: '#55607f', lineSpacing: BAR_GAP_TWO - 14 }).setName('goals left') : null;
    this.routText = this.add.text(x + 16, MAP_Y + 121, '', { ...lettering(12), color: '#55607f' }).setWordWrapWidth(w - 32).setName('breaking');
    this.objText = this.add.text(x + 16, MAP_Y + 145, '', { ...lettering(13), color: INK, lineSpacing: 2.5 }).setWordWrapWidth(w - 32);
    if (this.state.scenario.tutorial) {
      // no army can break in a lesson, so the list of lessons takes the room of the strength bars as well
      this.barsG.setVisible(false);
      this.barText.setVisible(false);
      this.objText.setY(MAP_Y + 70);
      this.objRows = [];
      this.holdText = null;
      this.low = 0;
      this.buildLessonRows(x + 16, MAP_Y + 91, w - 32);
    } else this.buildObjectiveRows(x + 16, MAP_Y + 145 + OBJ_LINE, w - 32);
    this.add.rectangle(x + 12, MAP_Y + 212 + this.low, w - 24, 1, 0x8a97bd).setOrigin(0);
    this.infoText = this.add.text(x + 16, MAP_Y + 222 + this.low, '', { ...lettering(14), color: INK, lineSpacing: 3 }).setWordWrapWidth(w - 32);
    this.unitTable = this.add.container(0, 0).setDepth(1).setName('unit table'); // over the names, for what a heading means
    this.tableKey = '';
    this.groundLine = this.add.rectangle(x + 12, 0, w - 24, 1, 0x8a97bd).setOrigin(0).setVisible(false);
    this.infoPlate = this.add.container(0, 0);
    this.plateKey = '';
    this.unitHead = this.add.container(0, 0);
    this.headKey = '';
    this.lossLine = band(INFO_END);
    this.lossText = this.add.text(x + 16, MAP_Y + INFO_END + 1, '', { ...lettering(14), color: INK });
    this.buildLog(x + 16, MAP_Y + INFO_END + 20, w - 32);
    this.endTurnBtn = makeButton(this, x + 14, GAME_H - 70, w - 146, 46, 'End Turn', () => this.tryEndTurn(), { fontSize: 20 });
    this.pauseBtn = null;
    this.endMark = this.add.graphics().setVisible(false);
    markButton(this.endMark, x + 14, GAME_H - 70, w - 146, 46);
    if (this.player) {
      this.endTurnBtn.setVisible(false);
      this.showReplayButtons();
    } else {
      if (!this.state.scenario.tutorial && !this.arena) this.buildStepper();
      if (this.arena) this.endTurnBtn.setVisible(false);
      if (this.canPause) this.showPauseButton();
      else if (!this.arena) {
        this.undoBtn = makeButton(this, x + w - 126, GAME_H - 70, 54, 46, 'Undo', () => this.undo(), { fontSize: 18 });
        this.redoBtn = makeButton(this, x + w - 68, GAME_H - 70, 54, 46, 'Redo', () => this.redo(), { fontSize: 18 });
      }
    }
  }

  /**
   * What would keep that side from winning is said where there is room for it: on a second line if there are not many objectives, or in
   * letters a little smaller, with "the chariot" for "Darius's chariot" if need be. Otherwise it is left out.
   */
  private fitHold(t: Phaser.GameObjects.Text, line: string) {
    const room = PANEL_W - 32;
    const first = this.state.scenario.protect || this.state.scenario.exit ? 1 : 0;
    t.setScale(1).setWordWrapWidth(this.objRows.length + first < 2 ? room : null).setText(line);
    if (t.width > room) t.setText(line.replace(/ unless \S+'s? (?=\S+ falls)/, ' unless the '));
    if (t.width * HOLD_LEAST > room) t.setText(this.holdLine(false) ?? '');
    t.setScale(Math.min(1, room / t.width));
  }

  /** The last of the objectives: who wins, as it stands, when the turns run out, and how many are left. */
  private holdLine(whole = true): string | null {
    if (this.state.scenario.tutorial) return null; // a lesson is not won or lost by it, and its list has no room for it
    const taker = holdsAll(this.state);
    if (taker) return this.state.active === taker ? '★ They have 1 turn to win it back' : '★ Win it back this turn, or lose';
    const h = holdOut(this.state);
    if (!h) return null;
    const alone = isSide(this.playMode) || (this.player && this.player.replay.mode !== 'watch' && this.player.replay.mode !== 'hotseat');
    const who = alone && h.winner === this.ownSide ? (whole && unlessFallen(this.state) ? 'You win' : 'Hold out: you win') : `${bareSideIn(this.state.scenario, h.winner)} ${oneOrManyIn(this.state.scenario, h.winner, 'wins', 'win')}`;
    return holdWords(who, h.left, whole ? unlessFallen(this.state) : null);
  }

  /** What a line of the objective is about, by its place under the heading (0 is the first ★): its units, or a place. */
  private objectiveLine(line: number): Phaser.GameObjects.Container | null {
    const sc = this.state.scenario;
    if (line < 0 || sc.annihilation || liveCrabs(this.state).length) return null;
    const all = this.objText.text.split('\n★').length - 1;
    if (!this.objRows.length && line === all - 1 && this.holdLine()) return null; // the turns left are no place
    const units = (f: (u: Unit) => boolean) => {
      const found = this.state.units.filter(f);
      return found.length ? drawUnitBoxes(this, found) : null;
    };
    const flagship = (u: Unit) => u.id === sc.flagship?.unit;
    if (sc.protect) return units((u) => u.side === sc.protect!.side && inCare(u));
    if (sc.exit) {
      if (line === 0) return units((u) => mayLeave(this.state, u));
      if (sc.flagship) return units(flagship);
      const { x, by, rows } = sc.exit;
      const [from, to] = rows ?? [0, sc.height - 1];
      const tiles = Array.from({ length: to - from + 1 }, (_, i) => ({ x, y: from + i }));
      return drawPlaces(this, [{ x, y: from, name: (by ?? `the ${x === 0 ? 'west' : 'east'} edge`).replace(/^the /, 'The '), tiles }]);
    }
    const precious = preciousUnit(sc);
    if (precious) return units((u) => u.id === precious.unit);
    if (sc.contest) return drawPlaces(this, [sc.contest]);
    return null;
  }

  /** Point at a line of an objective that is not a place to capture, and what it is about flashes on the map. */
  private watchObjectiveText() {
    const t = this.objText;
    let shown = -1;
    let over: Phaser.Input.Pointer | null = null;
    const hide = () => {
      if (this.objFlash) this.tweens.killTweensOf(this.objFlash);
      this.objFlash?.destroy();
      this.objFlash = null;
      shown = -1;
    };
    const point = (pointer: Phaser.Input.Pointer) => {
      over = pointer;
      const lines = t.getWrappedText(t.text);
      const row = Math.min(lines.length - 1, Math.max(0, Math.floor(((pointer.worldY - t.y) / t.height) * lines.length)));
      // a long line can take two rows: count the stars down to here
      const line = lines.slice(0, row + 1).filter((l) => l.startsWith('★')).length - 1;
      if (line === shown) return;
      hide();
      shown = line;
      this.objFlash = this.objectiveLine(line)?.setDepth(60) ?? null;
      if (this.objFlash) breathe(this, this.objFlash);
    };
    t.setInteractive().on('pointermove', point);
    onPoint(t, point, () => {
      over = null;
      hide();
    });
    this.repointObjective = () => {
      if (over) {
        hide();
        point(over);
      }
    };
  }

  /** The note on an objective, beside its line in the list or its tile on the map. */
  private objHelp: ReturnType<typeof makeHelp> | null = null;
  private objWait: Phaser.Time.TimerEvent | null = null;

  /** A pointer that rests on an objective's tile gets the note, unless orders are being given there. */
  private noteObjective(t: Point | null) {
    this.objWait?.remove();
    this.objHelp?.hide();
    const o = t && this.state.objectives.find((q) => isTile(q, t));
    if (!o || this.phone?.active) return;
    this.objWait = this.time.delayedCall(350, () => {
      const on = unitAt(this.state, o.x, o.y);
      if (!this.hover || !isTile(this.hover, o) || ['menu', 'targeting', 'group'].includes(this.mode) || (this.mode === 'selected' && on) || this.dialogResolve || crabAlive(this.state)) return;
      const { x, y } = this.input.activePointer;
      const right = x < PANEL_X / 2;
      this.objHelp?.show(x + (right ? 36 : -36), y, right ? 'right' : 'left', objectiveNote(this.state, o));
    });
  }

  private buildObjectiveRows(x: number, y: number, w: number) {
    this.objFlash = null;
    this.objFlags = [];
    this.repointObjective = null;
    const notes = this.add.container(0, 0).setDepth(60).setName('objective note');
    this.zoom.over.add(notes);
    this.objHelp = makeHelp(this, notes, 270);
    this.objHelp.raise();
    const sc = this.state.scenario;
    if (sc.exit || sc.flagship || sc.protect || sc.contest || preciousUnit(sc)) this.watchObjectiveText();
    const first = sc.protect || sc.exit ? 1 : 0; // after the line about the wagons, or about those who got away
    this.objRows = this.state.objectives.map((o, i) => {
      const row = this.add.text(x, y + (i + first) * OBJ_LINE, '', { ...lettering(13), color: INK }).setFixedSize(w, OBJ_LINE).setInteractive({ useHandCursor: true });
      const hide = () => {
        if (this.objFlash) this.tweens.killTweensOf(this.objFlash);
        this.objFlash?.destroy();
        this.objFlash = null;
        row.setColor(INK);
        this.objHelp?.hide();
      };
      onPoint(row, () => {
        hide();
        row.setColor('#b4500a');
        if (!this.phone?.active) this.objHelp?.show(PANEL_X - 24, row.y + OBJ_LINE / 2, 'left', objectiveNote(this.state, this.state.objectives[i]));
        this.objFlash = drawPlaces(this, [{ x: o.x, y: o.y, name: o.name }]).setDepth(60);
        this.show([o], 2);
        breathe(this, this.objFlash);
      }, hide);
      return row;
    });
    this.holdText = this.objRows.length ? this.add.text(x, y + (this.objRows.length + first) * OBJ_LINE, '', { ...lettering(13), color: INK }) : null;
    this.low = this.objRows.length ? Math.max(0, Math.ceil(y + (this.objRows.length + first + 1) * OBJ_LINE - (MAP_Y + 212))) : 0;
  }

  /** Percent of its army the player has to keep for 2 and for 3 stars: only where a medal can be won, against the computer in a real battle. */
  /** The side a person plays, when the computer has the other and this is no replay. */
  private onlyHuman(): Side | null {
    const human = (Object.keys(this.controllers) as Side[]).filter((s) => this.controllers[s] === 'human');
    return human.length === 1 && !this.player ? human[0] : null;
  }

  private starGoals(side: Side): [number, number] | null {
    return this.onlyHuman() === side ? goalsFor(this.battleId, side) : null;
  }

  /** Pointing at an army's bar says when it breaks, and how much more it can lose before that: and the player's own, what to keep for more stars. */
  private tellBreak: (() => void) | null = null;
  private buildBreakTips() {
    this.tellBreak = null;
    if (this.film || this.state.scenario.tutorial || this.state.scenario.annihilation) return;
    const layer = this.add.container(0, 0).setDepth(60).setName('break tip');
    this.zoom.over.add(layer);
    const help = makeHelp(this, layer, 300);
    help.raise();
    let over: Side | null = null;
    this.tellBreak = () => {
      const goals = over && this.starGoals(over);
      if (over) help.show(PANEL_X - 6, MAP_Y + BAR_Y + 7 + SIDES.indexOf(over) * this.barGap, 'left', `${breakingPoint(this.state, over)}${goals ? `\n${starGoals(goals)}` : ''}`, this.phone.active ? this.cameras.main.worldView : undefined);
      else help.hide();
    };
    SIDES.forEach((side, i) => {
      const zone = this.add.zone(PANEL_X + 14, MAP_Y + BAR_Y - 5 + i * this.barGap, PANEL_W - 28, this.barGap - 2).setOrigin(0).setInteractive({ cursor: 'help' }).setName(`breaks ${side}`);
      const point = (on: boolean) => () => {
        over = on ? side : null;
        this.tellBreak?.();
      };
      onPoint(zone, point(true), point(false));
    });
  }

  /** Let the night over the map get this deep, slowly unless the map has only just come up. */
  private darken(alpha: number) {
    const night = this.night;
    if (!night || this.nightDepth === alpha) return;
    const first = this.nightDepth === null;
    this.nightDepth = alpha;
    this.tweens.killTweensOf(night);
    if (first) night.setAlpha(alpha);
    else this.tweens.add({ targets: night, alpha, duration: 900 });
  }

  private drawHeadPlate(side: Side) {
    if (this.headedBy === side) return;
    this.headedBy = side;
    const g = this.headPlate.clear();
    drawInfoPlate(g, PANEL_X + 10, MAP_Y + 11, PANEL_W - 20, 52, SIDE_COLORS[side].main);
    g.fillStyle(0xfffdf0, 1);
    if (SIDE[side].square) g.fillRect(PANEL_X + PANEL_W - 44, MAP_Y + 29, 16, 16);
    else g.fillCircle(PANEL_X + PANEL_W - 36, MAP_Y + 37, 9);
  }

  private refreshPanel() {
    this.drawPage();
    // the page of the arena says what both commanders go by
    const goes = this.arena?.going && this.arenaUp() === 'arena' ? SIDES.map((_, i) => `${this.strategyThere(i as 0 | 1)}${this.idleThere(i as 0 | 1)}`).join() : null;
    if (goes !== null && goes !== this.goesBy) {
      this.goesBy = goes;
      this.drawArena();
    }
    this.drawRaft();
    // the night over the map, under the units, thins out toward dawn, or thickens at dusk
    const { dark } = this.state.scenario;
    const { turn } = this.state;
    const storm = isStorm(this.state);
    if (dark && turn <= dark.until) this.darken(0.28 + 0.27 * (dark.dusk ? (turn - 1) / dark.until : 1 - (turn - 1) / dark.until));
    else if (isNight(this.state)) this.darken(0.5);
    else if (storm) this.darken(weatherNow(this.state) === 'rain' ? 0.24 : 0.32);
    else this.darken(isNight(this.state, turn + 1) ? 0.16 : weatherNow(this.state) === 'snow' ? 0.14 : weatherNow(this.state) === 'cloudy' ? 0.1 : 0); // evening, or clouds
    const now = weatherNow(this.state);
    this.rain?.setVisible(storm);
    this.torrent?.setVisible(now === 'downpour');
    this.snowfall?.forEach((s) => s.setVisible(now === 'snow'));
    this.fog?.show(now === 'fog' || (!!dark?.fog && turn <= dark.until));
    this.weatherTile?.show(this.state);
    this.tellTime();
    this.updateEvalBar?.();
    const s = this.state.active;
    // by the name the battle gives the side: the second army is not the same people in every battle of a war
    const named = (side: Side) => sideIn(this.state.scenario, side).name;
    this.headerText.setText(this.state.result ? `${named(this.state.result.winner)} victory` : `${bareSideIn(this.state.scenario, s)} to move`).setScale(1);
    this.headerText.setScale(Math.min(1, (PANEL_W - 96) / this.headerText.width));
    this.drawHeadPlate(this.state.result?.winner ?? s);
    const ctrl = this.controllers[s] === 'human' ? 'Human' : 'Computer';
    const time = getHistorical() && historicalTime(this.state);
    const clock = time ? `  ·  ${time}` : '';
    this.turnText.setText(`${this.turnLabel()}  ·  ${isNight(this.state) && !clock ? 'Night  ·  ' : ''}${ctrl}${clock}`);

    // strength bars with rout line
    const g = this.barsG;
    g.clear();
    const bx = PANEL_X + 128;
    const bw = PANEL_W - 148;
    const lines: string[] = [];
    let marks = false;
    let safe: Side | null = null;
    SIDES.forEach((side, i) => {
      const y = MAP_Y + BAR_Y + i * this.barGap;
      const frac = shareLeft(this.state, side);
      g.fillStyle(0x101c44, 1).fillRect(bx - 2, y - 2, bw + 4, 18).fillStyle(0xc3cbe2, 1).fillRect(bx, y, bw, 14);
      g.fillStyle(SIDE_COLORS[side].main, 1).fillRect(bx, y, bw * frac, 14).fillStyle(0xffffff, 0.28).fillRect(bx, y, bw * frac, 4);
      const rout = this.state.scenario.routThreshold[side];
      const rx = bx + bw * rout;
      if (rout && canRout(this.state, side)) {
        marks = true;
        for (const [width, color] of [[6, 0xffffff], [3, 0x1a1a1a]]) g.lineStyle(width, color, 1).lineBetween(rx, y - 4, rx, y + 18);
      } else if (rout && (shielded(this.state, side) || hasPrize(this.state, side) || nearlyAway(this.state, side))) {
        // the mark is open in the middle: this army cannot break below it for now
        safe = side;
        for (const [width, color] of [[6, 0xffffff], [3, 0x1a1a1a]]) g.lineStyle(width, color, 1).lineBetween(rx, y - 4, rx, y + 1).lineBetween(rx, y + 13, rx, y + 18);
      }
      // what the player has to keep for 2 and for 3 stars: gold notches on top of the bar, the second one taller
      this.starGoals(side)?.forEach((goal, n) => {
        const gx = Math.round(bx + (bw * goal) / 100);
        const tall = 5 + n * 3;
        g.fillStyle(0x1a1a1a, 1).fillTriangle(gx - 5, y - 4, gx + 5, y - 4, gx, y + tall + 2);
        g.fillStyle(0xf2c230, 1).fillTriangle(gx - 3, y - 3, gx + 3, y - 3, gx, y + tall - 1);
      });
      lines.push(`${sideIn(this.state.scenario, side).name} ${wholePercent(frac)}%`);
    });
    this.barText.setText(lines.join('\n')).setScale(1);
    this.barText.setScale(Math.min(1, (bx - 6 - this.barText.x) / this.barText.width), 1);
    if (this.goalText) {
      const goals = goalsLeft(this.state);
      goals.forEach((goal, i) => {
        if (!goal) return;
        const y = MAP_Y + BAR_Y + 19 + i * this.barGap;
        g.fillStyle(0x101c44, 1).fillRect(bx - 2, y - 1, bw + 4, 10).fillStyle(0xc3cbe2, 1).fillRect(bx, y, bw, 8);
        g.fillStyle(SIDE_COLORS[SIDES[i]].main, 1).fillRect(bx, y, bw * Math.min(1, Math.max(0, goal.left / goal.whole)), 8);
      });
      this.goalText.setText(goals.map((goal) => (goal ? `${goal.what} ${goal.left}/${goal.whole}` : '')).join('\n')).setScale(1);
      this.goalText.setScale(Math.min(1, (bx - 6 - this.goalText.x) / this.goalText.width), 1);
    }
    this.tellBreak?.();
    // which army cannot break, and the objectives that keep it from breaking, by their names: to the player who has to take them, as what to do
    const held = safe && this.onlyHuman() === otherSide(safe) && !hasPrize(this.state, safe) && shielded(this.state, safe) ? untilTaken(sideIn(this.state.scenario, safe).heads, shielding(this.state, safe)) : safe ? `${sideIn(this.state.scenario, safe).heads} cannot break while ${winning(this.state, safe) ? `they have ${prizes(this.state, safe)}` : closing(this.state, safe) ? `they are about to take ${namesOf([closing(this.state, safe)!])}` : shielded(this.state, safe) ? untouched(shielding(this.state, safe)) : enoughOut(this.state.scenario)}.` : '';
    // and the army that cannot break at all, which has no mark on its bar
    const never = SIDES.filter((s) => neverBreaks(this.state, s));
    const unbroken = never.length > 1 ? 'Neither army can break in this battle.' : never.length ? `${sideIn(this.state.scenario, never[0]).heads} cannot break in this battle.` : '';
    this.routText.setFontSize(12).setText(held || unbroken || (marks ? 'Below its black mark, an army loses.' : ''));
    // it has two lines over the objectives: a little smaller first, if it is longer
    for (let size = 11; size >= 10 && this.routText.getWrappedText().length > 2; size--) this.routText.setFontSize(size);
    this.routText.setVisible(!this.ofArena); // (the bars have its place there)
    this.routText.setY(MAP_Y + (this.routText.getWrappedText().length > 1 ? BAR_Y + BAR_GAP + 18 : 121));

    const lessons = this.state.scenario.tutorial?.steps.length;
    const all = this.state.scenario.needsAll?.[0];
    const heading = lessons ? `Lessons: ${Math.min(this.step, lessons)} of ${lessons} done` : this.film ? 'Objectives' : all ? `${sideIn(this.state.scenario, all).name} must hold all ${inWords('(point to find)')}` : inWords('Objectives (point at one to find it)');
    const count = (sd: Side) => `★ ${sideIn(this.state.scenario, sd).name} units left: ${this.state.units.filter((u) => u.side === sd).length}${pendingReinforcements(this.state, sd) ? ', more coming' : ''}`;
    const sc = this.state.scenario;
    const until = sc.clock ? `until turn ${sc.turnLimit} is over` : `until night after turn ${sc.turnLimit}`;
    if (sc.annihilation) this.objText.setText(`Annihilation: destroy every enemy unit\n${SIDES.map((s) => count(s)).join('\n')}`);
    else if (sc.protect && sc.objectives.length) {
      // the places to hold are listed under this
      const { side, lose } = sc.protect;
      const gone = scattered(this.state, side);
      this.objText.setText(`Objectives, ${until}\n★ ${sc.protect.wagons ? 'Wagons burned' : 'Civilians scattered'}: ${gone} of ${lose} (${sideIn(this.state.scenario, otherSide(side)).name} wins)`);
    } else if (sc.protect) {
      // no place to hold: the civilians are the objective
      const { side, lose } = sc.protect;
      const left = this.state.units.filter((u) => u.side === side && inCare(u)).length;
      const gone = scattered(this.state, side);
      this.objText.setText(
        `Objective, ${until}\n★ ${sideIn(this.state.scenario, side).name} ${sc.protect.wagons ? 'wagons' : 'civilians'}: ${left} of ${left + gone} safe\n★ ${sideDoes(side, 'lose', this.state.scenario)} if ${lose} are ${sc.protect.wagons ? 'taken' : 'scattered'}`,
      );
    } else if (sc.exit && sc.objectives.length) {
      // a place to capture as well: it is listed under this
      this.objText.setText(`Objectives, before turn ${sc.turnLimit} is over\n★ Away by ${sc.exit.by ?? `the ${sc.exit.x === 0 ? 'west' : 'east'} edge`}: ${awayCount(this.state)} of ${sc.exit.need}`);
    } else if (sc.exit) {
      const { need, what } = sc.exit;
      const edge = sc.exit.x === 0 ? 'west' : 'east';
      const flag = sc.flagship && getUnit(this.state, sc.flagship.unit);
      if (sc.flagship) this.objText.setText(`Objective, before night after turn ${sc.turnLimit}\n★ Stars out by ${sc.exit.by ?? `the ${edge} edge`}: ${awayCount(this.state)} of ${need}\n★ ${sc.flagship.name}: ${flag ? `${flag.hp} health left` : 'lost'}`);
      else this.objText.setText(`Objective, ${sc.dark || sc.nights || sc.clock ? `before turn ${sc.turnLimit} is over` : `before night after turn ${sc.turnLimit}`}\n★ ${what}: ${awayCount(this.state)} of ${need} ${sc.exit.did ? 'past' : 'away'}\n★ ${landingLeft(this.state).length ? (this.playMode === otherSide(sc.exit.side) ? 'They must bridge the way to the ferry' : 'First bridge the way to the ferry') : `Any with a star, by ${sc.raft ? 'the ferry or ' : ''}${sc.exit.by ?? `the ${edge} edge`}`}`);
    } else if (preciousUnit(sc)) {
      const it = preciousUnit(sc)!;
      const unit = getUnit(this.state, it.unit);
      this.objText.setText(`Objective, until turn ${sc.turnLimit} is over\n★ ${unit ? survivalGoal(it, isSide(this.playMode) ? this.playMode : null, isBoat(unit), unit.hp) : `${it.name}: lost`}`);
    } else if (sc.barracks) {
      const { side, lose } = sc.barracks;
      const powder = powderLeft(this.state);
      this.objText.setText(`Objective, until turn ${sc.turnLimit} is over\n★ Barracks on fire: ${blazing(this.state).length} (${sideDoes(side, 'lose', this.state.scenario)} at ${lose})${powder === null ? '' : `\n★ Powder in the fort: ${powder} shots`}`);
    } else if (sc.contest) {
      const h = contestHolder(this.state);
      this.objText.setText(`Objective, ${sc.clock ? `when turn ${sc.turnLimit} is over` : `at night after turn ${sc.turnLimit}`}\n★ ${atStart(sc.contest.name)}: ${h ? `${sideDoes(h, 'hold', this.state.scenario)} it` : 'nobody holds it'}\n★ Whoever holds it ${sc.clock ? 'then' : 'at night'} wins`);
    } else if (!sc.objectives.length && !sc.tutorial) this.objText.setText(`Objective, ${until}\n★ Break the enemy army`);
    else this.objText.setText(inWords(heading));
    const hold = this.state.result ? null : this.holdLine();
    if (hold && !this.objRows.length) this.objText.setText(`${this.objText.text}\n${hold}`);
    if (this.holdText) this.fitHold(this.holdText, hold ?? '');
    this.refreshLessons();
    const crabs = liveCrabs(this.state);
    // one line, of at most 38 letters, so it keeps clear of the objectives listed under it, which wait until the crabs are dead
    if (crabs.length === 1) this.objText.setText(`Giant crab ${crabs[0].hp}/1000! Objectives wait.`);
    else if (crabs.length) this.objText.setText(`${crabs.length} crabs (${crabs.map((c) => c.hp).join(', ')})! War waits.`);
    this.objRows.forEach((row, i) => {
      const o = this.state.objectives[i];
      const on = unitAt(this.state, o.x, o.y);
      const mine = !this.lesson && this.onlyHuman() === o.owner;
      const status = objectiveStatus(o, mine && on?.side !== o.owner, mine && !!on && on.side !== o.owner && fights(on));
      row.setText(`★${FLAG_GAP}${atStart(o.name)} (${status})`);
      // a long name with a long state is drawn smaller, never cut: its box is as wide as the list, whatever is written in it
      const wide = row.displayWidth;
      row.setScale(1).setFixedSize(0, 0);
      const fit = Math.min(1, wide / row.width);
      row.setFixedSize(wide / fit, OBJ_LINE / fit).setScale(fit);
      // the flag of whoever holds it now
      if (this.objFlags[i]?.side !== o.owner) {
        this.objFlags[i]?.flag.destroy();
        this.objFlags[i] = { side: o.owner, flag: this.add.container(row.x + 17, row.y + 1, [makeSideFlag(this, o.owner, 0, 0, peopleOf(this.state.scenario, o.owner))]).setScale(0.6).setName(`held by ${o.owner}`) };
      }
      this.objFlags[i].flag.setX(row.x + 17 * fit).setScale(0.6 * fit); // it keeps its place in the gap left for it
    });

    // casualties so far, in men: killed, wounded and missing together
    const lost = (sd: Side) => menLost(this.state, sd).toLocaleString('en-US');
    this.lossText.setText(`Casualties: ${sidesWithIn(this.state.scenario, (x) => lost(x), ' · ')}`);
    this.lossText.setScale(Math.min(1, (PANEL_W - 32) / this.lossText.width));
    this.refreshLog();
    const humanTurn = this.controllers[s] === 'human' && ['idle', 'selected', 'group'].includes(this.mode);
    this.endTurnBtn.setEnabled(humanTurn);
    this.endMark.setVisible(humanTurn && !this.state.result && !this.player && !this.lesson && !this.state.units.some((u) => awaitsOrders(this.state, u)));
    const mine = this.state.units.filter((u) => u.side === this.rosterSide());
    this.stepText?.setText(this.controllers[s] === 'human' ? `${mine.filter((u) => !u.acted && !u.guard).length} of ${mine.length}\nstill to act` : `${mine.length} units`);
    this.stepText?.setScale(Math.min(1, this.stepRoom / this.stepText.width));
    this.repointObjective?.();
    this.refreshInfo();
  }

  /** While a unit's orders are being chosen, where it stands, for the panel to be about it: unless the player points at another unit. */
  private ordered(): Point | null {
    if (!this.dest || !this.selected || (this.mode !== 'menu' && this.mode !== 'targeting')) return null;
    const h = this.hover;
    if (this.mode === 'targeting') return h && isTile(h, this.dest) ? this.dest : null;
    const hidden = h && this.menu?.getBounds().contains(centerX(h.x), centerY(h.y));
    return h && !hidden && (unitAt(this.state, h.x, h.y) ?? crabAt(this.state, h.x, h.y)) ? null : this.dest;
  }

  private refreshInfo() {
    const out: string[] = [];
    const links: NameLink[] = [];
    let skulls: { after: string; count: number } | null = null;
    let firing = false; // the forecast needs the room, and the plate above says whose unit it is
    const kept = this.held ? this.steppedUnit() : undefined;
    const h = kept ? { x: kept.x, y: kept.y } : this.held && this.crabFocus !== null ? null : this.ordered() ?? this.hover;
    if (this.mode === 'targeting' && this.working) {
      out.push(WORK_LABEL[this.working.kind].toUpperCase());
      const drawn = this.drawnLine();
      const drag = this.canDraw ? `${this.working.tiles.length ? ' Or drag' : 'Drag'} over the ${this.working.kind === 'bridge' ? 'water to draw a bridge' : 'map to draw a line'}: they build it turn by turn.` : '';
      if (drawn) out.push(...this.lineInWords(drawn.unit, drawn.first));
      else out.push(this.working.kind === 'tend' ? 'Click a unit in a brown square to tend its wounded. It rests for the turn.' : `${this.working.tiles.length ? 'Click a brown square to work there.' : ''}${drag}`);
      if (this.aim && !this.phone.active) out.push(touching() ? 'Tap it again to do it.' : 'Click it again to do it.');
      out.push('');
    } else if (this.mode === 'group') {
      out.push(...this.groupInWords(h), '');
    } else if (this.mode === 'targeting' && h && this.selected && this.dest) {
      const wall = this.walls.find((p) => p.x === h.x && p.y === h.y);
      const target = (wall && unitAt(this.state, h.x, h.y)) ?? this.targets.find((t) => t.x === h.x && t.y === h.y);
      if (wall && !target) out.push(`${this.selected.name} attacks`);
      const wallLine = wall && `Wall: -${Math.min(batterOf(this.state, this.selected), wallLeft(this.state, wall))}, of the ${wallLeft(this.state, wall)} it has left${target ? '' : '. Nobody stands on it'}`;
      if (wallLine && !target) out.push(wallLine);
      if (target) {
        const f = forecast(this.state, this.selected, target, this.dest);
        firing = true;
        // elsewhere the card beside the enemy says it is a forecast
        if (this.lesson) out.push('ATTACK FORECAST', this.selected.name, `  vs ${target.name}`);
        else out.push(`${this.selected.name} attacks`);
        out.push(`Damage: ${f.minDamage}–${f.maxDamage} (target has ${target.hp})`);
        if (wallLine) out.push(wallLine);
        if (f.onTarget < 1) out.push(`Chance to hit: ${Math.round(f.onTarget * 100)}%. If not, it lands on a tile around it, and hits whoever is there, your own men too`);
        if (chargeSpent(this.state, this.selected)) out.push(`Its charge is made: ${Math.round(CHARGE_SPENT * 100)}% of the damage`);
        if (isOut(this.state, { ...this.selected, ...this.dest })) out.push(`${throwsRocks(this.state, this.selected) ? 'Rocks' : 'Bayonets'} only: half damage`);
        const flank = Math.min(FLANK_MAX, flankers(this.state, this.selected, target).length);
        if (flank && FLANK_BONUS) out.push(`Flanked by ${flank} unit${flank > 1 ? 's' : ''}: +${Math.round(flank * FLANK_BONUS * 100)}%`);
        out.push(f.canCounter ? `Counterattack: up to ${f.counterMax}${f.counterChance < 1 ? `, ${Math.round(f.counterChance * 10)} times in 10` : ''}${hasRule(this.state, 'reprisal') && !nerveReplies(this.state) && standsFirm(this.state, target) ? ' (stands firm)' : ''}` : chargeOf(this.state, this.selected) && manhattan(this.dest, target) === 1 ? 'No counterattack: bayonet charge' : target.stunned || target.shaken ? 'No counterattack: it is stunned' : spent(this.state, target) ? 'No counterattack: it has fired back already' : angleOf(this.state, this.dest, target) === 'rear' ? 'No counterattack: you are behind it' : angleOf(this.state, this.dest, target) === 'side' ? "No counterattack: it can't turn to you" : 'No counterattack');
        if (ridesBack(this.state, this.selected, this.dest, target)) out.push('Then it rides back to where it started');
        const angle = angleOf(this.state, this.dest, target);
        if (angle === 'rear') out.push(`From behind: +${Math.round(angleBonus(this.state, this.selected, 'rear', target) * 100)}% damage, and its Nerve is ${REAR_NERVE} less`);
        else if (angle === 'side') out.push(`At its side: +${Math.round(angleBonus(this.state, this.selected, 'side', target) * 100)}% damage, and its Nerve is ${SIDE_NERVE} less`);
        else if (angle === 'far rear') out.push(`From behind: its Nerve is ${FAR_REAR_NERVE} less`);
        else if (meetsPikes(this.state, this.dest, target)) out.push(`Into its pikes: -${Math.round(FRONT_CUT * 100)}% damage`);
        else if (turnsToFace(this.state, target, this.dest) && angleAsItStands(this.state, this.dest, target)) out.push('It turns to face this attack, once a turn');
        const squared = squareFactor(this.selected, target);
        if (squared !== 1) out.push(squared < 1 ? `Into a square: -${Math.round(SQUARE_HORSE * 100)}% damage, and no charge` : `Guns on a square: +${Math.round(SQUARE_GUNS * 100)}% damage`);
        const probe = { ...this.selected, ...this.dest };
        const gives = givesTo(this.state, this.dest, target);
        if (gives && this.tells(target)) out.push(`It gives ground: -${Math.round(GIVE_CUT * 100)}% damage, it steps back, and your unit follows it`);
        if (isDownhill(this.state, probe, target)) out.push(`Downhill: +${Math.round(DOWNHILL * 100)}% damage`);
        const charge = chargeBonus(this.state, probe, target);
        if (charge) out.push(`A charge of ${hitOf(probe.type)?.charge ? CHARGE_RUN : RIDE_RUN} tiles or more: +${Math.round(charge * 100)}% damage`);
        const [least, most] = [f.minDamage, f.maxDamage].map((d) => Math.round(stunChance(this.state, probe, target, d, inCannonade(this.state, probe)) * 100));
        if (most && !target.shaken && !target.stunned) out.push(`Chance to stun: ${fromTo(least, most)}`);
        const nerve = target.routed || gives ? null : moraleForecast(this.state, this.dest, target, f.minDamage, f.maxDamage);
        if (target.routed) out.push('Routed: any attack destroys it');
        const odds = nerve ? fromTo(Math.round(nerve.least * 100), Math.round(nerve.most * 100)) : '';
        if (nerve?.off) out.push(`May ${nerve.as === 'surrendered' ? 'surrender' : nerve.as === 'routed' ? 'be routed from' : 'be driven off'} ${nerve.off}: ${odds}`);
        else if (nerve) out.push(`Its nerve may fail: ${odds} to ${{ pinned: 'be pinned', back: 'be driven back', routed: 'be routed', surrendered: 'surrender' }[nerve.as]}`);
        const fire = chanceOfFire(this.state, probe, target);
        if (fire) out.push(`Chance to start a fire: ${Math.round(fire * 100)}%`);
        if (this.lesson) out.push('');
      }
    }
    // with the pointer off the map, the unit that was clicked, whoever's it is, so that its commander can be clicked too
    const clicked = this.chainUnit;
    const ghost = this.pinned && h ? this.ghostAt(h) : (this.pinned && this.ghostUnits.find((u) => u === clicked)) || undefined;
    const focus = ghost ?? (h ? (unitAt(this.state, h.x, h.y) ?? (h === this.dest ? this.selected : undefined)) : (this.selected ?? this.steppedUnit() ?? this.state.units.find((u) => u === clicked)));
    // a crab under the pointer, or the one clicked when the pointer is on no unit
    const crab = focus ? undefined : ((h && crabAt(this.state, h.x, h.y)) || (this.crabFocus !== null ? crabById(this.state, this.crabFocus) : undefined));
    // a phone needs the room for the forecast more than for the commander
    const plate = firing && this.phone.active ? 0 : focus ? this.showPlate(focus) : crab ? this.showCrabPlate(crab) : 0;
    if (!plate && this.plateKey) {
      this.plateKey = '';
      this.infoPlate.removeAll(true);
    }
    const under = MAP_Y + 222 + this.low + plate + this.showUnitHead(focus, MAP_Y + 222 + this.low + plate);
    const row = focus && !firing ? unitRow(this.state, focus, this.tells(focus)) : null;
    const tall = (lines: number) => (row ? unitTableHeight(this, row, PANEL_W - 32, lines) + 8 : 0);
    let lines = NOTE_LINES;
    let top = under + tall(lines);
    if (crab) out.push(...this.crabDetails(crab));
    if (focus) {
      if (!firing) {
        const command = commandLine(this.state, focus.id);
        const link = (name: string, at: number) => {
          const person = personNamed(this.state.scenario, focus.side, name);
          if (person) links.push({ person, entry: out.length, at, length: name.length });
        };
        if (command.text) {
          for (const { name, at } of command.names) link(name, at);
          out.push(command.text);
        }
        link(focus.leader, 0);
        out.push(focus.leader);
        // the army's commander, where he is with this unit himself
        const king = inPersonWith(this.state.scenario, focus);
        // unless the line above is his already
        if (king && !focus.leader.includes(king.name)) {
          link(king.name, 'In person: '.length);
          out.push(`In person: ${king.name}${king.title ? `, ${king.title}` : ''}`);
        }
      }
      if (!firing && hasRule(this.state, 'dismount') && (UNIT_STATS[focus.type].afoot || mountOf(focus))) out.push(UNIT_STATS[focus.type].afoot ? 'Mounted  ·  can dismount, to take objectives' : 'On foot  ·  takes objectives  ·  can mount up again');
      const armor = armorOf(this.state, focus);
      if (armor) out.push(`${!isBoat(focus) ? this.state.scenario.armorName ?? 'Good cover' : can(focus.type, 'armored') ? 'Heavy armor' : isRam(this.state, focus) ? 'Thick timber sides' : 'Shallow water around her'}: -${Math.round(armor * 100)}% damage taken`);
      const blind = blindFire(this.state, focus);
      if (blind) out.push(`Fires over the hill: -${Math.round(blind.cut * 100)}% damage beyond ${attackRange(this.state, focus, focus, false).max} tiles, and no firing back that far`);
      const hot = Math.round(fireChance(this.state, focus) * 100);
      if (hot) out.push(`Hot shot: ${hot}% to start a fire`);
      if (usesPowder(this.state, focus) && !powderLeft(this.state)) out.push('No powder left: cannot fire');
      if (isRam(this.state, focus)) out.push(`Ram: x${RAM_BONUS} damage to a ship beside her`);
      if (this.state.scenario.rifles?.includes(focus.id)) out.push('Three rifles each: fires back at full strength');
      if (isMortar(this.state, focus) && !this.state.scenario.annihilation) out.push('Mortar: hits the land only, never ships');
      const { dark } = this.state.scenario;
      if (isNight(this.state) || (dark && this.state.turn <= dark.until)) {
        let until = this.state.turn;
        while (isNight(this.state, until + 1) || (dark && until < dark.until)) until++;
        out.push(`Too ${dark?.fog ? 'foggy' : 'dark'} to aim: -${Math.round(darkness(this.state) * 100)}% past 1 tile, to turn ${until}`);
      }
      const volleys = volleysLeft(this.state, focus);
      const silent = volleys === 0 && UNIT_STATS[focus.type].guns; // guns without ammunition: how well they would shoot does not matter
      const wet = !silent && isStorm(this.state) ? Math.round(wetPowder(this.state) * 100) : 0;
      // torrential rain is a storm too: both in one note of two lines, since four lines of weather ran over the log on a full card
      if (wet && isHarsh(this.state)) out.push(`Torrential rain: -${wet}% damage past 1 tile${WET.close ? ' and when firing back' : ''}, range 1 less, fields cost 1 more`);
      else {
        if (wet) out.push(`${WET.name}: -${wet}% damage beyond the next tile${WET.close ? ', and when firing back' : ''}`);
        else if (!silent && hazeNow(this.state)) out.push(`Hard to see: -${Math.round(hazeNow(this.state) * 100)}% damage beyond the next tile`);
        if (isHarsh(this.state)) out.push('Torrential rain: shoots 1 tile less far, and fields cost 1 more');
      }
      const charge = chargeOf(this.state, focus);
      if (charge) out.push(`Bayonet charge to turn ${charge.until}: 1 tile farther, +${Math.round(charge.more * 100)}% damage to the next tile, and no counterattack from there`);
      if (isLeaderless(this.state, focus.side)) out.push(`Nobody is in command, to turn ${this.state.scenario.leaderless!.until}: 1 tile less`);
      if (isHitched(this.state, focus)) out.push(`On the road, hitched to the horses: cannot fire before turn ${this.state.scenario.hitched!.until + 1}`);
      const { unready, errand } = this.state.scenario;
      const waits = focus.waits && contingentOf(this.state.scenario, focus.id);
      if (waits) out.push(`${waits.why}: takes no orders, and makes up its mind on turn ${Math.max(waits.decides, this.state.turn + 1)}, or when attacked`);
      if (focus.errand && errand) out.push(`${errand.why}: no other orders before turn ${(errandTurns(this.state)?.until ?? errand.until) + 1}`);
      if (unready?.units.includes(focus.id) && this.state.turn <= unready.until) out.push(`${unready.why}: ${this.state.turn <= unready.from ? `takes no orders before turn ${unready.from + 1}, and ` : ''}cannot fire back when attacked on ${turnsInWords(Array.from({ length: unready.until - unready.from + 1 }, (_, i) => unready.from + i))}`);
      if (inCannonade(this.state, focus)) out.push(`The great cannonade, to turn ${this.state.scenario.cannonade!.until}: +1 range, and every hit stuns`);
      if (throwsRocks(this.state, focus)) out.push(`Out of cartridges, throws rocks to turn ${this.state.scenario.rocks!.until}: half damage, and only up close`);
      else if (volleys === 0) out.push(`Out of ammunition: ${UNIT_STATS[focus.type].guns ? 'cannot fight' : 'half damage, and only up close'}`);
      if (volleys !== null && volleys < VOLLEYS[focus.type]! && besideOrdnance(this.state, focus.side, focus)) out.push('More ammunition next turn');
      // (the note on its card has the fire back it has left, and whether it is routed or pinned)
      if (!firing && spent(this.state, focus) && !nerveReplies(this.state)) out.push('Has fired back, and cannot again this turn');
      if (focus.fled && focus.side !== this.state.active) out.push('Routed this turn, and got away: only cavalry can attack it before the turn ends');
      if (focus.stunned) out.push('Stunned by the mine: cannot fire back or act');
      else if (focus.shaken) out.push('Stunned: cannot fire back this turn');
      const gun = this.mode === 'selected' && !ghost && focus.side !== this.selected?.side ? this.selected : null;
      const far = gun ? attackRange(this.state, gun, gun) : null;
      if (gun && far && manhattan(gun, focus) >= far.min && manhattan(gun, focus) <= far.max && !canFireAt(this.state, gun, gun, focus)) out.push(`Cover in between: ${gun.name} cannot hit it from here`);
      const pit = terrainAt(this.state, focus.x, focus.y);
      if (trapped(pit)) out.push(`Caught in the ${TERRAIN[pit].label.toLowerCase()}: +${Math.round(trapped(pit) * 100)}% damage taken`);
      const scouted = !ghost && !firing && !crabAlive(this.state) && focus.side !== this.state.active ? planOf(this.state, focus) : undefined;
      if (scouted) {
        const what = scouted.kind === 'attack' ? `attack ${getUnit(this.state, scouted.targetId!)?.name ?? 'a unit that is gone'}` : scouted.kind === 'capture' ? `take ${objectiveAt(this.state, scouted.to.x, scouted.to.y)?.name ?? 'an objective'}` : 'march where the arrow points';
        out.push(planHolds(this.state, scouted) ? `Your scouts report: it means to ${what}` : `Your scouts report: it meant to ${what}, and now cannot. It will think again`);
      }
      const marching = this.marchLeft(focus);
      if (marching) out.push(marching);
      if (!marching && focus.line && focus.side === this.state.active && !this.drawing) out.push(...this.lineInWords(focus, this.state.turn + (focus.acted ? 1 : 0)));
      if (ghost) out.push(`Not here yet: due ${this.dueIn(this.pinned!)}.`);
      else if (!commanderOf(this.state, focus) && !corpsOf(this.state).byUnit.has(focus.id)) out.push(UNIT_STATS[focus.type].description);
      if (firing && this.lesson) out.push('');
    }
    const coming = this.hoveredArrival();
    if (coming && !ghost) {
      const n = coming.units.length;
      out.push(`${sideIn(this.state.scenario, coming.side).name} reinforcements: ${n} unit${n > 1 ? 's' : ''} due ${this.dueIn(coming)}, near the ghost units. ${this.pinned ? 'Click one for its details.' : 'Click to keep them on the map.'}`, '');
    }
    // a far tile under the pointer: how long the selected unit would take to march there
    const plan = h && !focus && !crab && this.mode === 'selected' ? this.marchPlan(h) : null;
    if (this.via.length && this.mode === 'selected') out.push(`${this.selected!.name} goes by way of ${this.via.length === 1 ? 'the place' : `the ${this.via.length} places`} marked. Click where it should go next.`, '');
    if (plan && plan.legs.length === 1) out.push(`${this.selected!.name}: gets there this turn.`, '');
    else if (plan) out.push(`${this.selected!.name}: ${plan.legs.length - 1 === 1 ? 'one more turn' : `${plan.legs.length - 1} more turns`} to march here, arriving on turn ${this.state.turn + plan.legs.length - 1}.`, '');
    if (h && !crab) {
      const t = terrainAt(this.state, h.x, h.y);
      const info = groundAt(this.state, h.x, h.y);
      const obj = this.state.objectives.find((o) => o.x === h.x && o.y === h.y);
      const { contest, annihilation } = this.state.scenario;
      const fought = contest && !annihilation && contest.x === h.x && contest.y === h.y ? contest.name.replace(/^the /, 'The ') : undefined;
      const square = getSquares() ? `${squareOf(h, this.state.scenario.height)} · ` : '';
      const name = square + (obj?.name ?? fought ?? `${this.state.scenario.terrainNames?.[t] ?? info.label}${t === 'woods' && this.state.scenario.dryWoods ? ' (dry)' : ''}`);
      const cost = (n: number) => (isFinite(n) ? String(n) : '–');
      if (info.trap) {
        // the skulls are drawn over the room left for them
        skulls = { after: `${name}  -`, count: info.trap };
        out.push(`${skulls.after}${'\u00a0'.repeat(info.trap * 2 + 1)}`);
      } else {
        // rifle pits are named after the ground they are dug in, with the star they add
        const stars = coverAt(this.state, h.x, h.y);
        out.push(`${name}${stars > info.defense ? ', rifle pits' : ''}  ${'★'.repeat(stars)}${'☆'.repeat(Math.max(0, 3 - stars))}${info.shots ? (stars > info.defense ? (focus ? '' : ', 1 of them for shots only') : focus ? ' (shots)' : ' against shots only') : ''}`);
      }
      if (obj && !focus && obj.owner !== obj.capturedBy) out.push(`Capture points  ${obj.capturePoints} of ${wholeOf(obj)}`);
      if (t === 'wall' && wallFull(this.state, h)) out.push(`Wall strength  ${wallLeft(this.state, h)} of ${wallFull(this.state, h)}`);
      // torrential rain makes mud of the fields
      const costs = COST_KINDS.map(([word, type]) => `${word} ${cost(info.cost[type] + mire(this.state, type, t))}`).join(' · ');
      const wet = t === 'water' || t === 'mines' || t === 'chain';
      const ship = COST_SHIP;
      if (wet && !ship) out.push('No unit can cross');
      else if (wet && ship && focus && !this.state.scenario.upstream) out[out.length - 1] += `  ships ${cost(info.cost[ship])}`;
      else if (wet && ship) out.push(`Move cost  ships ${cost(info.cost[ship])}${this.state.scenario.upstream ? ', 1 more against the current' : ''} · others –`);
      else if (focus && !firing) out[out.length - 1] += `  ${costs}`; // the unit needs the room
      else if (!firing) out.push(`Move cost  ${costs}`);
      const near = this.dangers().get(key(h.x, h.y)) ?? 0;
      const one = this.scope();
      if (one && !firing) out.push(!one.at.size ? `${one.unit.name} can strike nothing now` : one.at.has(key(h.x, h.y)) ? `${one.unit.name} could strike here next turn` : one.safe.has(key(h.x, h.y)) ? `In range of ${one.unit.name}, but cover is in the way` : `Out of reach of ${one.unit.name}`);
      else if (this.reachOn && !firing) out.push('Telescope: click a unit to see what it can reach');
      if (this.threatsOn && !firing) out.push(near ? `${near} enemy unit${near > 1 ? 's' : ''} could strike here next turn` : this.threatened?.safe.has(key(h.x, h.y)) ? 'In range of the enemy, but cover is in the way' : 'Out of the enemy\'s reach');
      const fire = ablazeAt(this.state, h);
      if (fire && inHistory(this.state)) out.push('On fire, as it really was. In historical mode fires hurt and stop nobody.');
      else if (fire) out.push(`On fire, for ${fire.turns} more ${fire.turns === 1 ? 'round' : 'rounds'}. Nobody can go in, and a unit that ends its turn here loses ${BURN_HURT} health.`);
      else if (info.note && !focus) out.push(info.note);
      const laid = this.state.scenario.torpedoes;
      if (t === 'mines') out.push(`${laid ? sideIn(this.state.scenario, otherSide(laid)).name : 'Enemy'} ships that stop here have 1 chance in ${Math.round(1 / MINE_CHANCE)} of striking one (-${MINE_DAMAGE} health).`);
    } else if (!focus && !crab) {
      const waiting = this.state.ferried === undefined && this.state.scenario.reinforcements.find((r) => r.ferry);
      if (waiting) out.push(`The ${sideIn(this.state.scenario, waiting.side).name} army can't cross the river until one of its gunboats is at ${waiting.ferry!.place}.`, '');
      const [u] = this.pointed;
      if (u && this.pointedWhat) {
        const ready = this.pointed.filter((v) => !this.hasActed(v)).length;
        out.push(this.pointedWhat, `${this.pointed.length} unit${this.pointed.length > 1 ? 's' : ''}${u.side === this.state.active ? `  ·  ${ready} can act` : ''}`);
      } else if (this.pointed.length === 1) out.push(inPersonWith(this.state.scenario, u) ? `${u.name}, with ${inPersonWith(this.state.scenario, u)!.name}` : u.name, `Health ${u.hp}/100  ·  ${u.guard ? 'on guard' : this.hasActed(u) ? 'done for this turn' : u.march ? 'marching' : keepsTaking(this.state, u) && u.side === this.state.active ? 'capturing' : u.side === this.state.active ? 'can act' : 'waiting'}`);
    }
    // a place that would be empty says what it is for
    const idle = !out.length && !focus && !crab && !this.phone?.active && !this.film; // (the panel is first drawn before there is a phone view)
    if (idle) out.push('Point at a unit or a tile to read about it here.');
    // smaller if need be, to stay clear of the log
    this.infoText.setColor(idle ? '#55607f' : INK).setText(inWords(out.join('\n')));
    // (the lines closer together before the letters get smaller)
    const fits = (size: number, apart: number) => this.infoText.setLineSpacing(apart).setFontSize(size).height <= MAP_Y + INFO_END - 8 - top;
    const fit = () => {
      this.infoText.setY(top);
      for (const size of [17, 16, 15, 14, 13, 12]) if ((size > 12 && fits(size, 3)) || fits(size, 0)) return true;
      // (it may take the line of the casualties, which is hidden then, but not the log's)
      return this.infoText.y + this.infoText.height <= MAP_Y + INFO_END + 18;
    };
    // a unit with very much to say under its card gets by with fewer lines of notes on it, so that nothing is written over the log
    while (!fit() && lines > 1 && row) top = under + tall(--lines);
    // and one that would still go on under the log, into the arrows below it, with its lines a pixel closer together
    if (this.infoText.y + this.infoText.height > this.logFoot) this.infoText.setLineSpacing(-1);
    // (drawn once, when its size is known: a table drawn anew closes the heading that is pointed at)
    this.showUnitTable(firing ? null : focus, under, lines);
    this.brief = focus && !firing ? { y: MAP_Y + 217 + this.low + plate, h: top - (MAP_Y + 217 + this.low + plate) } : null;
    // a unit with very much to say gets the line of the casualties too
    const clear = this.infoText.y + this.infoText.height <= MAP_Y + INFO_END;
    this.lossLine.setVisible(clear);
    this.lossText.setVisible(clear);
    // and with more still, the upper rows of the log, whose newest lines are the lowest
    const covered = Math.max(0, Math.min(this.logRoom, Math.ceil((this.infoText.y + this.infoText.height - this.logText.y) / this.logLineH)));
    if (covered !== this.logCovered) {
      this.logCovered = covered;
      this.drawLog();
      this.logBar.setVisible(!covered);
    }
    this.linkCommanders(out, links);
    this.showSkulls(skulls);
    // always as low as under two lines, so that it stays put while the pointer wanders over the map, or over the list itself: a list that moves is drawn anew, and forgets what is pointed at
    const list = !focus && !crab ? Math.max(top + 62, this.infoText.y + this.infoText.height + 12) : null;
    this.showRoster(list);
    this.groundLine.setVisible(list !== null && !!h).setY((list ?? 0) - 8);
  }

  /** Where in the panel the unit itself is, between its commander and the small print. */
  private brief: { y: number; h: number } | null = null;

  private skulls: Phaser.GameObjects.Graphics | null = null;

  /** The skulls of a trap, after the words that name it in the details. */
  private showSkulls(s: { after: string; count: number } | null) {
    this.skulls?.destroy();
    this.skulls = null;
    const t = this.infoText;
    const lines = s ? t.getWrappedText(t.text) : [];
    const line = s ? lines.findIndex((l) => l.startsWith(s.after)) : -1;
    if (!s || line < 0) return;
    const ruler = this.add.text(0, 0, s.after, { ...lettering(14), fontSize: t.style.fontSize });
    const step = (t.height + t.lineSpacing) / lines.length;
    this.skulls = drawSkulls(this, t.x + ruler.width + 3, t.y + (line + 0.5) * step - t.lineSpacing / 2, s.count);
    ruler.destroy();
  }

  private nameLinks: Phaser.GameObjects.Container | null = null;
  private linksKey = '';

  /** Underline the commanders named in the panel who are on the People screen: a click on one opens their page. */
  private linkCommanders(out: string[], links: NameLink[]) {
    const t = this.infoText;
    const key = links.length ? `${links.map((l) => `${l.person.character.id}:${l.entry}:${l.at}`).join()}|${t.y}|${t.style.fontSize}|${t.text}` : '';
    if (key === this.linksKey) return;
    this.linksKey = key;
    this.nameLinks?.destroy();
    this.nameLinks = null;
    if (!links.length) return;
    const layer = (this.nameLinks = this.add.container(0, 0));
    for (const { person, entry, at, length } of links) {
      const before = out.slice(0, entry).reduce((n, line) => n + line.length + 1, 0);
      linkWords(this, layer, t, before + at, length, `link to ${person.character.id}`, () => this.showPerson(person));
    }
  }

  private unitTable!: Phaser.GameObjects.Container;
  private tableKey = '';
  private tableH = 0;

  /** The table of what the unit can do, and the height it takes up. It is drawn anew only when something in it changes, so that a heading being pointed at stays open. */
  private showUnitTable(u: Unit | undefined | null, y: number, lines = NOTE_LINES): number {
    const row = u ? unitRow(this.state, u, this.tells(u)) : null;
    const key = row ? `${u!.id}:${y}:${lines}:${JSON.stringify(row)}` : '';
    if (key !== this.tableKey) {
      this.tableKey = key;
      this.unitTable.removeAll(true);
      this.tableH = row ? drawUnitTable(this, this.unitTable, row, PANEL_X + 16, y + 2, PANEL_W - 32, lines) + 8 : 0;
      this.reopenHeading(!!row);
    }
    return this.tableH;
  }

  /** The heading that was pointed at when the table was drawn anew is still pointed at, and says what it means until the pointer leaves it. */
  private reopenHeading(drawn: boolean) {
    const open = this.unitTable.getData('open') as string | undefined;
    if (!open) return;
    const zone = this.unitTable.list.find((o) => o.name === open) as Phaser.GameObjects.Zone | undefined;
    if (!drawn || !zone) return void this.unitTable.setData('open', undefined);
    zone.emit('pointerover');
    // (the pointer has not come over the new one, so nothing would tell when it leaves)
    const watch = () => {
      const at = pointIn(this.unitTable, this.input.activePointer);
      if (zone.active && at.x >= zone.x && at.x < zone.x + zone.width && at.y >= zone.y && at.y < zone.y + zone.height) return;
      this.input.off('pointermove', watch);
      if (zone.active) zone.emit('pointerout');
    };
    this.input.on('pointermove', watch);
  }

  /** What the unit under the pointer is: a small picture, its name, its kind and strength. Returns the height used. */
  private showUnitHead(u: Unit | undefined | null, y: number): number {
    const stamp = u ? stampFor(this.state, u) : null;
    const crowned = !!u && !!inPersonWith(this.state.scenario, u);
    const key = u ? `${u.id}:${y}:${u.hp}:${stamp}:${crowned}` : '';
    if (key !== this.headKey) {
      this.headKey = key;
      this.unitHead.removeAll(true);
      if (u) {
        const x = PANEL_X + 16;
        const tw = PANEL_W - 32 - 50 - (crowned ? 40 : 0);
        const name = this.add.text(x + 50, y + 2, u.name, { ...lettering(16, 'bold'), color: INK });
        const kind = this.add.text(x + 50, y + 23, u.carries ? `${UNIT_STATS[u.carries].label} aboard` : `${sideIn(this.state.scenario, u.side).name} ${this.state.scenario.kindNames?.[u.side]?.[u.type] ?? UNIT_STATS[u.type].label}`, { ...lettering(14), color: INK });
        for (const t of [name, kind]) t.setScale(Math.min(1, tw / t.width));
        this.unitHead.add([makeUnitIcon(this, u, x + 21, y + 21, 42, this.ofArena), name, kind]);
        // routed, pinned, stunned or out of ammunition: stamped across its picture, where nobody can miss it
        if (stamp) this.unitHead.add(makeStamp(this, stamp, x + 21, y + 21, 58));
        // its army's commander is with it in person: a crown at the end of the row
        if (crowned) this.unitHead.add(drawCrown(this, PANEL_X + PANEL_W - 16 - 34, y + 6, 34, 28));
      }
    }
    return u ? 47 : 0;
  }

  /** What is left of a unit's line of works, and when it should be done. */
  private lineInWords(u: Unit, first: number): string[] {
    const kind = u.line?.kind ?? this.canDraw ?? 'dig';
    if (!u.line) return [`No place for ${{ dig: 'trenches', spike: 'spiked logs', bridge: 'a bridge' }[kind]} here.`];
    const places = lineLeft(this.state, u.line).length;
    const days = [...lineDays(this.state, u).values()];
    const last = first + Math.max(...days);
    const { turnLimit } = this.state.scenario;
    const end = days.length === places ? `all done on turn ${last}` : days.length ? `${days.length} done by turn ${last}, then the way is not clear` : 'the way is not clear';
    return [`${{ dig: 'Line of trenches', spike: 'Line of spiked logs', bridge: 'Bridge' }[kind]}: ${places} ${places === 1 ? 'place' : 'places'} left, ${end}.${days.length && last > turnLimit ? ` The battle ends on turn ${turnLimit}.` : ''}`];
  }

  /** How long a unit under marching orders still has to go, for the side that gave them. */
  private marchLeft(u: Unit): string | null {
    const path = u.march && u.side === this.state.active && routePath(this.state, u, marchStops(u));
    if (!path) return null;
    const what = u.hunts ? 'Attack move' : 'Marching';
    if (!path.length) return `${what}: stopped to take this place`;
    // as on the map: the next day's march comes at the end of this turn, or of the next if it has moved already
    const days = marchLegs(this.state, u, path, -1).length - 1;
    const left = days - 1 + (u.acted ? 1 : 0);
    return `${what}: ${left <= 0 ? 'there at the end of this turn' : `${left} turn${left > 1 ? 's' : ''} left, there on turn ${this.state.turn + left}`}`;
  }

  /** A crab's commander, rank, corps and joke bonus, like a unit's commander plate. Returns the height used. */
  private showCrabPlate(c: Crab): number {
    const look = crabLook(c);
    const key = `crab:${c.id}:${look.commander}`;
    if (key === this.plateKey) return 68;
    this.plateKey = key;
    this.infoPlate.removeAll(true);
    const x = PANEL_X + 16;
    const y = MAP_Y + 222 + this.low;
    const w = PANEL_W - 32;
    if (this.textures.exists(CRAB_FACE)) {
      this.portraitButton([this.add.rectangle(x + 23, y + 30, 44, 56, 0x101c44).setStrokeStyle(2, 0x8b3a2a), this.add.image(x + 23, y + 30, CRAB_FACE).setScale(52 / 256)], x + 23, y + 30, crabPerson);
    }
    const tx = x + 54;
    const tw = w - 54;
    const plate = stretched(this, 'brown', tx, y, tw, 26);
    if (plate) this.infoPlate.add(plate);
    else this.infoPlate.add(this.add.rectangle(tx, y, tw, 26, 0x1c2f66).setOrigin(0).setStrokeStyle(1.5, 0xb4c3ea));
    const name = this.add.text(tx + tw / 2, y + 13, look.commander, { ...lettering(15, 'bold'), color: '#fffdf0' }).setOrigin(0.5);
    name.setScale(Math.min(1, (tw - 14) / name.width));
    const rank = this.add.text(tx + 2, y + 30, `${look.rank}  ·  ${look.corps}`, { ...lettering(12), color: '#55607f' });
    rank.setScale(Math.min(1, tw / rank.width));
    const joke = this.add.text(tx + 2, y + 47, `★ ${look.joke[0]}: ${look.joke[1]}`, { ...lettering(12, 'bold'), color: '#8a5a00' });
    joke.setScale(Math.min(1, tw / joke.width));
    this.infoPlate.add([name, rank, joke]);
    return 68;
  }

  /** A crab's lines in the side panel: its regiment, strength and every attack with how soon it is ready, each short enough for one line. */
  private crabDetails(c: Crab): string[] {
    const soon = (n: number | undefined) => (!n || n <= 1 ? 'ready' : `in ${n}`);
    return [
      crabLook(c).unit,
      `Health ${c.hp}/${CRAB_HP}  ·  Move ${CRAB_MOVE}`,
      `★ Pinch ${CRAB_HIT}–${CRAB_HIT + CRAB_HIT_LUCK - 1}, two at once`,
      `★ Smash ${CRAB_SMASH}–${CRAB_SMASH + CRAB_SMASH_LUCK - 1}  ·  ${soon(c.smashIn)}`,
      `★ Missile ${CRAB_MISSILE}  ·  ${soon(c.missileIn)}`,
      `★ Fire breath ${FIRE_DAMAGE}  ·  ${soon(c.breathIn)}`,
      `★ Laser eyes ${LASER_DAMAGE}  ·  ${soon(c.laserIn)}`,
      `★ Shell: 3–6 a strike`,
    ];
  }


  /** The named commander over a unit: portrait, name plate, rank and any bonus. Returns the height used. */
  private showPlate(u: Unit): number {
    const ch = commanderOf(this.state, u);
    const corps = corpsOf(this.state).byUnit.get(u.id);
    const b = bonusFor(this.state, u);
    const key = `u:${u.id}:${ch?.id}:${corps ? corpsLabel(this.state, corps) : ''}:${b?.active}`;
    const height = ch ? 68 : 32;
    if (key === this.plateKey) return height;
    this.plateKey = key;
    this.infoPlate.removeAll(true);
    const x = PANEL_X + 16;
    const y = MAP_Y + 222 + this.low;
    const w = PANEL_W - 32;
    // the flag of the unit's side, always in the upper left corner
    this.infoPlate.add(makeSideFlag(this, u.side, x, y, peopleOf(this.state.scenario, u.side)));
    if (!ch) {
      if (corps) {
        const flag = makeCorpsFlag(this, x + 38, y + 12, corps);
        this.infoPlate.add([flag, this.add.text(x + 38 + flag.width + 6, y + 4, corpsLabel(this.state, corps), { ...lettering(13, 'bold'), color: INK })]);
      }
      return height;
    }
    // the commander's portrait on the right, the name between it and the flag, and the lines under both
    this.portraitButton([makePortrait(this, ch, x + w - 23, y + 30, 54)], x + w - 23, y + 30, () => this.pageOf(ch), () => standsWith(this.state, ch, u));
    if (corps) this.infoPlate.add(makeCorpsFlag(this, x + w + 3, y + 4, corps, 'right'));
    const tx = x - 2;
    const tw = w - 52;
    const px = x + 36;
    const pw = w - 36 - 54;
    const plate = stretched(this, ch.side === 'neutral' ? 'brown' : SIDE[ch.side].look, px, y, pw, 26);
    if (plate) this.infoPlate.add(plate);
    else this.infoPlate.add(this.add.rectangle(px, y, pw, 26, 0x1c2f66).setOrigin(0).setStrokeStyle(1.5, 0xb4c3ea));
    const name = this.add.text(px + pw / 2, y + 13, ch.name, { ...lettering(15, 'bold'), color: '#fffdf0' }).setOrigin(0.5);
    name.setScale(Math.min(1, (pw - 14) / name.width));
    // a promotion or relief: on a line of its own, or after the rank when the bonus line is taken
    const career = this.state.scenario.careers?.[ch.id];
    const standing = career === 'promoted' ? `★ Promoted: +${Math.round((PROMOTION_BONUS - 1) * 100)}% damage` : career === 'relieved' ? 'Relieved of command: no bonus' : '';
    const rank = this.add.text(tx + 2, y + 30, b && standing ? `${ch.title}  ·  ${standing}` : ch.title, { ...lettering(12), color: '#55607f' });
    if (standing && !b) {
      const line = this.add.text(tx + 2, y + 47, standing, { ...lettering(12, 'bold'), color: career === 'promoted' ? '#8a5a00' : '#8b3a2a' });
      line.setScale(Math.min(1, tw / line.width));
      this.infoPlate.add(line);
    }
    rank.setScale(Math.min(1, tw / rank.width));
    this.infoPlate.add([name, rank]);
    if (b) {
      const { bonus, active } = b;
      const words = `${active ? '★' : '☆'} ${bonus.name}: ${BONUS_EFFECT[bonus.kind]}${active ? '' : ' (not on the field)'}`;
      const line = this.add.text(tx + 2, y + 47, words, { ...lettering(12, active ? 'bold' : ''), color: active ? '#8a5a00' : '#8a97bd' });
      line.setScale(Math.min(1, tw / line.width));
      this.infoPlate.add(line);
    }
    return height;
  }

  /**
   * Under each side's flag, which color is which of its corps, for the corps on the field now, `step` from one to the next.
   * Point at one, or at a flag, and all of its units flash on the map; click it, and they are the ones in the list below,
   * with the corps' flag on each of them on the map until another click.
   */
  private drawCorpsKey(into: Phaser.GameObjects.Container, y: number, step: number) {
    const x = PANEL_X + 16;
    const w = PANEL_W / 2 - 16;
    const listed = this.listedNow();
    for (const { side, rows } of this.corpsHere()) {
      if (!rows.length && (this.lesson || !this.state.units.some((u) => u.side === side))) continue;
      const cx = x + SIDES.indexOf(side) * w;
      const line = (corps: CorpsEntry | null, cy: number, h: number, text: Phaser.GameObjects.Text, color: string) => {
        if (this.lesson) return; // the list of units waits until the lessons are over
        const chosen = listed.side === side && listed.corps === corps;
        const row = this.add.zone(cx - 3, cy, w - 4, h).setOrigin(0).setInteractive({ useHandCursor: true });
        onPoint(row, () => (text.setColor('#b4500a'), this.pointedAt(this.listOf({ side, corps }), corps ? corpsLabel(this.state, corps) : `The ${sideIn(this.state.scenario, side).name} army`)), () => (text.setColor(color), this.pointedAt([])));
        row.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
          ev.stopPropagation();
          sfx.play((so, t) => so.beep(t));
          // a second click goes back to the player's own army
          this.list(chosen ? null : { side, corps });
        });
        // a frame, and not a color, says which is listed
        if (chosen) into.add(this.add.rectangle(cx - 3, cy, Math.min(w - 4, text.x + text.displayWidth - cx + 7), h).setOrigin(0).setStrokeStyle(1.5, 0x101c44));
        into.add(row);
      };
      const { css } = SIDE_COLORS[side];
      const title = this.add.text(cx + 28, y + 2, sideIn(this.state.scenario, side).name, { ...lettering(13, 'bold'), color: css });
      title.setScale(Math.min(1, (w - 38) / title.width)); // (an army in the arena has its commander's whole name)
      into.add([this.add.container(cx, y, [makeSideFlag(this, side, 0, 0, peopleOf(this.state.scenario, side))]).setScale(0.8), title]);
      line(null, y - 2, 22, title, css);
      rows.forEach((e, i) => {
        const cy = y + 24 + i * step;
        const large = step >= 15; // few corps, and so room for larger lettering
        const flag = makeCorpsFlag(this, cx, cy + 7, e).setScale(Math.min(1, step / 14.5));
        const t = this.add.text(cx + flag.width + 4, cy + 7, corpsLabel(this.state, e), { ...lettering(large ? 14 : 12), color: INK }).setOrigin(0, 0.5);
        t.setScale(Math.min(1, large ? 1 : step / 15, (w - flag.width - 8) / t.width));
        into.add([flag, t]);
        line(e, cy + 7 - step / 2, step, t, INK);
      });
    }
  }

  /** Whose units the side panel lists, if the player has clicked on a flag or a corps in the key: a whole army, or a corps. */
  private listed: { side: Side; corps: CorpsEntry | null } | null = null;

  private list(what: typeof this.listed) {
    this.listed = what;
    this.refreshInfo();
  }

  private listOf = ({ side, corps }: { side: Side; corps: CorpsEntry | null }): Unit[] => this.state.units.filter((u) => u.side === side && (!corps || corpsOf(this.state).byUnit.get(u.id) === corps));

  /** What is listed: as chosen, for as long as there is anybody left of it, and else the player's own army. */
  private listedNow() {
    if (this.listed && !this.listOf(this.listed).length) this.listed = null;
    return this.listed ?? { side: this.rosterSide(), corps: null };
  }

  private corpsHere() {
    const { list, byUnit } = corpsOf(this.state);
    // (by the side they are on now: some may have gone over to the other)
    return SIDES.map((side) => {
      const here = new Set(this.state.units.filter((u) => u.side === side).map((u) => byUnit.get(u.id)));
      return { side, rows: list.filter((e) => here.has(e)) };
    });
  }

  /** Whose units the side panel lists: the player's, also while the computer moves, or in a replay the side that is moving. */
  private rosterSide(): Side {
    const { active } = this.state;
    const other = otherSide(active);
    return this.controllers[active] !== 'human' && this.controllers[other] === 'human' ? other : active;
  }

  private hasActed = (u: Unit) => (u.acted || !!u.guard) && u.side === this.state.active;

  /** With nothing else to tell: the key to the corps, and under it the units of an army or a corps by kind. Hidden again with y null. */
  private showRoster(y: number | null) {
    this.rosterLayer?.setVisible(y !== null);
    if (y === null) return;
    const listed = this.listedNow();
    const units = this.lesson ? [] : this.listOf(listed);
    const sides = this.corpsHere();
    const key = `${Math.round(y)}:${listed.side}:${listed.corps?.mark ?? ''}:${units.map((u) => `${u.id}${this.hasActed(u) ? '*' : ''}`).join()}:${sides.map((s) => s.rows.map((e) => corpsLabel(this.state, e)).join('|')).join('/')}`;
    if (key === this.rosterKey) return;
    this.rosterKey = key;
    this.rosterLayer?.destroy();
    if (this.pointed.length) {
      this.pointed = [];
      this.flashUnits(this.keptUnits());
    }
    const layer = (this.rosterLayer = this.add.container(0, 0));
    const end = MAP_Y + INFO_END - 5;
    const most = Math.max(...sides.map((s) => s.rows.length));
    // the key's lines draw closer together where there are many, to leave the units some room
    const need = (step: number) => 24 + most * step + 16;
    const list = units.length ? makeRoster(this, PANEL_X + 16, 0, PANEL_W - 32, end - y - need(most > 5 ? 13 : 16), units, this.hasActed, (us, what) => this.pointedAt(us, what), (u) => this.stepTo(u), (type) => this.keepKind(listed.side, type), (u) => !!inPersonWith(this.state.scenario, u), this.ofArena) : null;
    const step = most ? Math.min(17, (end - y - (list?.height ?? 0) - 40) / most) : 0;
    const hasKey = step >= 11 || (!most && !this.lesson);
    if (hasKey) this.drawCorpsKey(layer, y, step);
    if (hasKey && list) layer.add(this.add.rectangle(PANEL_X + 12, y + need(step) - 9, PANEL_W - 24, 1, 0x8a97bd).setOrigin(0).setName('line under the corps'));
    if (list) layer.add(list.layer.setY(y + (hasKey ? need(step) : 0)));
  }

  /** Units pointed at in the list flash on the map, and one of them alone is named over the list, or what a kind or a corps is. */
  private pointedAt(units: Unit[], what = '') {
    this.pointed = units;
    this.pointedWhat = what;
    this.flashUnits(units.length ? units : this.steppedUnit() ? [this.steppedUnit()!] : this.keptUnits());
    if (this.rosterLayer?.visible) this.refreshInfo();
  }

  /** The kind whose silhouette was clicked: all of them on that side go on flashing until a second click on it, or one on the map. */
  private kept: { side: Side; type: UnitType } | null = null;
  private keptUnits = (): Unit[] => (this.kept ? this.state.units.filter((u) => u.side === this.kept!.side && u.type === this.kept!.type) : []);

  private keepKind(side: Side, type: UnitType) {
    sfx.play((s, t) => s.beep(t));
    this.stepped = null;
    this.kept = this.kept?.side === side && this.kept.type === type ? null : { side, type };
    this.flashUnits(this.keptUnits());
  }

  private flashUnits(units: Unit[]) {
    if (this.unitFlash) this.tweens.killTweensOf(this.unitFlash);
    this.unitFlash?.destroy();
    this.unitFlash = null;
    if (!units.length) return;
    this.unitFlash = drawUnitBoxes(this, units).setDepth(6.5); // over the figures, under the names of commanders
    this.flashFrom = { x: centerX(units[0].x), y: centerY(units[0].y) };
    breathe(this, this.unitFlash);
  }

  /** The unit the arrows or the list last went to, until the player does something else. */
  private steppedUnit = () => (this.stepped ? getUnit(this.state, this.stepped) : undefined);

  /** Where the box of the unit held in the panel was drawn: it goes along with the unit. */
  private flashFrom = { x: 0, y: 0 };
  private followHeld() {
    if (!this.held || !this.stepped) return;
    if (!this.steppedUnit()) return this.letGo(); // it is gone
    const v = this.views.get(this.stepped);
    if (v && !this.pointed.length && !this.hisFlash) this.unitFlash?.setPosition(v.x - this.flashFrom.x, v.y - this.flashFrom.y);
  }

  private letGo() {
    this.forgetStep();
    this.held = false;
    this.crabFocus = null;
    this.refreshInfo();
  }

  private forgetStep() {
    this.held = false;
    if (!this.stepped && !this.unitFlash) return;
    const told = this.stepped;
    this.stepped = null;
    this.kept = null;
    this.pointed = [];
    this.flashUnits([]);
    if (told) this.refreshInfo();
  }

  /** The unit clicked last, and when. */
  private clicked = { unit: '', at: 0 };

  /** A second quick click on a unit, on either side: all of that kind on its side flash on the map. One's own stays selected, and an enemy's range stays shown. */
  private twice(t: Point | null): boolean {
    const u = t && unitAt(this.state, t.x, t.y);
    const last = this.clicked;
    this.clicked = { unit: u?.id ?? '', at: performance.now() };
    if (!u || this.lesson || last.unit !== u.id || performance.now() - last.at > 350 || !['idle', 'selected'].includes(this.mode)) return false;
    this.clicked.unit = ''; // a third click is a new one
    sfx.play((s, at) => s.beep(at));
    this.flashUnits(this.state.units.filter((v) => v.side === u.side && v.type === u.type));
    return true;
  }

  private canStep(): boolean {
    return this.listening && !this.leaving && !this.lesson && (['idle', 'selected'].includes(this.mode) || (this.mode === 'group' && !this.turning));
  }

  /**
   * The arrows over End Turn: on to the next of the player's units that still waits for an order, or back to the one before, in the
   * order of the list. They pass over those that have acted, and those on guard, on the march, at work on a line or taking a place.
   */
  private stepUnits(by: 1 | -1) {
    if (!this.canStep()) return;
    const mine = inOrder(this.state.units.filter((u) => u.side === this.state.active));
    const next = nextInOrder(this.state, mine, this.selected?.id ?? this.stepped, by);
    if (next) this.stepTo(next);
  }

  /** Whether the arrows have a unit to go to. */
  private someWait(): boolean {
    return this.state.units.some((u) => awaitsOrders(this.state, u));
  }

  /** Go to a unit: it flashes on the map, and is selected if it still has orders to get. */
  private stepTo(u: Unit) {
    if ((this.lesson && !this.watching) || ['menu', 'targeting', 'over'].includes(this.mode)) return;
    const free = this.canStep();
    if (free) this.clearSelection();
    this.hover = null;
    this.pointed = [];
    this.kept = null;
    this.stepped = u.id;
    this.held = this.watching;
    this.zoom.reveal([u]);
    if (free && u.side === this.state.active && !u.acted) this.select(u);
    else {
      sfx.play((s, t) => s.beep(t));
      if (free) this.chainUnit = u;
      this.drawOverlay();
      this.refreshInfo();
    }
    this.flashUnits([u]);
  }

  /** The battle log: a few lines of it, with a scrollbar for the rest. */
  private buildLog(x: number, y: number, w: number) {
    this.logWrapped = [];
    this.logTop = 0;
    this.logCovered = 0;
    this.logTurn = '';
    this.tallLog = null;
    const text = this.add.text(x, y, 'Ag\nAg', { ...lettering(12), color: '#3a466e', lineSpacing: 1 });
    this.logText = text;
    const two = text.height;
    const line = two - text.setText('Ag').height;
    this.logLineH = line;
    const stepper = !this.film && !this.state.scenario.tutorial; // built after this, or Replay from here
    this.logFoot = GAME_H - (stepper ? 72 + STEPPER : 74);
    this.logRoom = Math.floor((this.logFoot - y) / line);
    const h = this.logRoom * line;
    text.setText('').setWordWrapWidth(w - 20);
    this.logBar = makeScrollbar(this, x + w - 14, y + 5, h - 12, {
      total: 0,
      visible: this.logRoom,
      bare: true,
      drag: w,
      onScroll: (row) => {
        this.logTop = row;
        this.drawLog();
      },
      // the wheel is for the log only with the mouse on it
      paused: () => {
        const at = pointIn(this.logBar, this.input.activePointer);
        return !!this.tallLog || at.x < x || at.x > x + w + 8 || at.y < y || at.y > y + h;
      },
    });
    const zone = this.add.zone(x, y, w - 16, h).setOrigin(0).setInteractive();
    zone.on('pointerover', (p: Phaser.Input.Pointer) => {
      if (!p.wasTouch && !p.isDown && !this.phone.active) this.openLog(x, y + h, w, line);
    });
    // on a phone a tap opens all of it, and a drag scrolls these few lines
    zone.on('pointerup', (p: Phaser.Input.Pointer) => {
      if (this.phone.active && p.getDistance() < 18) this.phone.openLog();
    });
  }

  /** The log with many more lines, from `foot` upward, until the mouse leaves it. A stripe behind every other message tells them apart. */
  private openLog(x: number, foot: number, w: number, line: number) {
    const lines = this.logLines().length;
    if (this.tallLog || lines <= this.logRoom) return;
    const room = Math.min(lines, TALL_LOG);
    const h = room * line;
    const top = foot - h;
    const layer = this.add.container(0, 0).setDepth(80).setName('tall log');
    const back = this.add.rectangle(x - 8, top - 8, w + 16, h + 12, 0xfffdf0).setOrigin(0).setStrokeStyle(2, 0x101c44).setInteractive();
    const stripes = this.add.graphics();
    const text = this.add.text(x, top, '', { ...lettering(12), color: INK, lineSpacing: 1 });
    layer.add([back, stripes, text]);
    const show = (from: number) => {
      const rows = this.logWrapped.flatMap((m, i) => m.lines.map((s) => ({ s, odd: i % 2 === 1 }))).slice(from, from + room);
      text.setText(rows.map((r) => r.s).join('\n'));
      stripes.clear().fillStyle(0xe3eafa, 1);
      rows.forEach((r, i) => r.odd && stripes.fillRect(x - 6, top + i * line - 1, w - 12, line));
    };
    const over = () => {
      const at = pointIn(layer, this.input.activePointer);
      return at.x > x - 10 && at.x < x + w + 10 && at.y > top - 10 && at.y < foot + 6;
    };
    const bar = makeScrollbar(this, x + w - 14, top, h, { total: lines, visible: room, bare: true, drag: w, onScroll: show, paused: () => !over() });
    layer.add(bar);
    const refresh = () => {
      const n = this.logLines().length;
      if (n < room) return close(); // an undo took some of it away
      bar.reset(n, n);
    };
    const move = (p: Phaser.Input.Pointer) => {
      if (!p.isDown && !over()) close();
    };
    const close = () => {
      this.input.off('pointermove', move);
      this.input.off('gameout', close);
      this.tallLog = null;
      layer.destroy();
    };
    this.input.on('pointermove', move);
    this.input.on('gameout', close);
    this.tallLog = { layer, refresh };
    refresh();
  }

  private logLines = () => this.logWrapped.flatMap((m) => m.lines);

  private drawLog() {
    this.logText.setText(shownLines(this.logWrapped.map((m) => m.lines), this.logTop, this.logRoom).map((l, i) => (i < this.logCovered ? '' : l)).join('\n'));
  }

  /** Take in what is new in the log. It shows the end, unless the player has scrolled back: then it stays there until the other side moves. */
  private refreshLog() {
    const { turn, active } = this.state;
    const log = this.shownLog();
    const old = this.logWrapped;
    const before = this.logLines().length;
    // an undo or a replay can also take messages away
    // a commander who has just left the field is said over the map too: their units have lost what they added
    if (old.length) for (const entry of log.slice(old.length)) if (entry.includes(' has left the field. ')) this.popText(GAME_W / 2 - 160, MAP_Y + 40, entry.replace(/, and have .*$/, '.'), '#ffd84a'); // who leads them now is in the log
    this.logWrapped = log.map((entry, i) => (old[i]?.entry === entry ? old[i] : { entry, lines: this.logText.getWrappedText(unbroken(inWords(entry))) }));
    const now = `${turn} ${active}`;
    if (old.length === log.length && old.every((m, i) => m === this.logWrapped[i]) && now === this.logTurn) return;
    const atEnd = this.logTop + this.logRoom >= before || now !== this.logTurn;
    this.logTurn = now;
    const total = this.logLines().length;
    this.logBar.reset(total, atEnd ? total : this.logTop);
    this.tallLog?.refresh();
  }

  /** The arrows that step through the player's units, and between them how many still have orders to get. */
  private buildStepper() {
    const y = GAME_H - 70 - STEPPER;
    const w = 34;
    const arrow = (x: number, by: 1 | -1) => {
      const b = makeButton(this, x, y, w, 32, '', () => this.stepUnits(by));
      const g = this.add.graphics();
      g.fillStyle(0x101c44, 1).fillTriangle(w / 2 + by * 9, 15, w / 2 - by * 6, 6, w / 2 - by * 6, 24);
      b.add(g);
      return b;
    };
    const eye = 36;
    const gap = 4;
    const right = PANEL_X + PANEL_W - 14 - 3 * (eye + gap) - w;
    this.stepBtns = [arrow(PANEL_X + 14, -1), arrow(right, 1)];
    const left = PANEL_X + PANEL_W - 14 - eye;
    const glasses = makeButton(this, left, y, eye, 32, '', () => this.toggleThreats(), { icon: picture(this, 'glasses', 0, 0, 1) ?? undefined });
    this.threatMark = this.add.graphics().setVisible(false);
    markButton(this.threatMark, left, y, eye, 32);
    const tips = this.add.container(0, 0).setDepth(60);
    this.zoom.over.add(tips);
    const help = makeHelp(this, tips);
    help.raise();
    const zone = glasses.list.find((o) => o instanceof Phaser.GameObjects.Zone);
    if (zone) onPoint(zone, () => help.show(left - 8, y + 16, 'left', 'What the enemy can reach ({threats}): the ground that its units could strike on their next turn, as they stand now, in red with stripes. Point at a tile to see how many. Ground in dark blue, with its stripe the other way, is in range of its guns, but cover is in the way: a unit there is marked blocked.'), help.hide);
    // beside them, the orders of the battle, for whoever wants to read them again
    // the telescope: the reach of the one unit that is clicked, whoever's
    const far = left - eye - gap;
    const scope = makeButton(this, far, y, eye, 32, '', () => this.toggleReach(), { icon: picture(this, 'telescope', 0, 0, 1) ?? undefined });
    this.reachMark = this.add.graphics().setVisible(false);
    markButton(this.reachMark, far, y, eye, 32);
    const lens = scope.list.find((o) => o instanceof Phaser.GameObjects.Zone);
    if (lens) onPoint(lens, () => help.show(far - 8, y + 16, 'left', 'What one unit can reach ({reach}): then click a unit, yours or the enemy\'s, to see the ground it could strike on its next turn. Each such tile is red with a bar across it. Dark blue with a stripe is in its range, but cover is in the way: it cannot strike there.'), help.hide);
    const letter = makeButton(this, far - eye - gap, y, eye, 32, '', () => void this.readOrders(), { icon: picture(this, 'orders', 0, 0, 1) ?? undefined });
    const over = letter.list.find((o) => o instanceof Phaser.GameObjects.Zone);
    if (over) onPoint(over, () => help.show(far - eye - gap - 8, y + 16, 'left', 'Orders ({orders}): your orders for this battle again.'), help.hide);
    this.stepText = this.add.text((PANEL_X + 14 + w + right) / 2, y + 16, '', { ...lettering(13), color: INK, align: 'center' }).setOrigin(0.5);
    this.stepRoom = right - (PANEL_X + 14 + w) - 4;
  }

  private dueIn(a: Arrival): string {
    return a.turns === 0 ? 'later this turn' : a.turns === 1 ? 'next turn' : `in ${a.turns} turns`;
  }

  // ---------------------------------------------------------------------------
  // Dialog & briefing
  // ---------------------------------------------------------------------------

  private buildDialog() {
    this.dialogLayer = this.add.container(0, 0).setDepth(100).setVisible(false);
    this.balloon = null;
  }

  private async playEvents(events: ScenarioEvent[]) {
    for (const ev of events) {
      const lines = typeof ev.lines === 'function' ? ev.lines(this.state) : ev.lines;
      await this.playStory(lines);
    }
  }

  /** Dialog the player can choose to skip. */
  /**
   * `always`: played even with Skip dialog on. The crab is too rude to be skipped, so its lines, and the commanders'
   * remarks about it, always play too.
   */
  private async playStory(lines: DialogLine[], always = false) {
    const crabby = lines.length > 0 && lines.every((l) => l.speaker === CRAB_SPEAKER || l.crab);
    if ((this.skippingStory() && !always && !crabby) || this.testing || (this.player && !this.replayTalk) || (this.film && !this.film.rolling)) return;
    // a crab on its way or on the field: only the crabs talk, and the rest waits until they are dead
    if (this.crabsCalled || crabAlive(this.state)) {
      this.holdStory(lines);
      lines = lines.filter((l) => l.speaker === CRAB_SPEAKER || l.crab);
    }
    this.telling = true;
    await this.playDialog(lines);
    this.telling = false;
  }

  /** Story lines a crab cut off or held back, told once the last crab is dead. */
  private heldStory: DialogLine[] = [];
  private holdStory(lines: DialogLine[]) {
    this.heldStory.push(...lines.filter((l) => l.speaker !== CRAB_SPEAKER && !l.crab));
  }

  /** Whoever is speaking while a crab is about, if their chin flaps (cutoutMouth.ts), and for how long they have been. */
  private flapping: { open: (k: number) => void; text: string; ms: number } | null = null;

  /** Lines about the crabs already said this battle. */
  private crabQuips = new Set<string>();

  /** Now and then, while there are crabs, a commander of `side` on the field says something about them. */
  private async commanderQuip(side: Side, chance = 1, lines = COMMANDER_CRAB_LINES, withCrabs = true, always = false) {
    if ((withCrabs && !crabAlive(this.state)) || Math.random() >= chance) return;
    const who = [...new Map(this.state.units.filter((u) => u.side === side).map((u) => commanderOf(this.state, u)).filter((c): c is Character => !!c).map((c) => [c.id, c])).values()];
    if (!who.length) return;
    // with Skip dialog on, which the crab ignores, a commander as often as not complains about its manners
    if (lines === COMMANDER_CRAB_LINES && this.skippingStory() && Math.random() < 0.6) lines = COMMANDER_RUDE_CRAB;
    const fresh = lines.filter((l) => !this.crabQuips.has(l));
    if (!fresh.length) for (const l of lines) this.crabQuips.delete(l);
    const text = pick(fresh.length ? fresh : lines);
    this.crabQuips.add(text);
    // those whose chins can flap have the most to say about crabs
    const flappers = who.filter((c) => hasChin(c.face ?? c.id));
    const speakers = withCrabs && flappers.length ? flappers : who;
    await this.playStory([{ speaker: speakers[Math.floor(Math.random() * speakers.length)].id, text, to: '', crab: true }], always);
  }

  /** A tutorial needs its dialog, so it ignores the option. */
  private skippingStory(): boolean {
    return getSkipDialog() && !this.state.scenario.tutorial && !this.player; // a replay has a button of its own for it
  }

  private playDialog(lines: DialogLine[]): Promise<void> {
    if (!lines.length) return Promise.resolve();
    this.dialogQueue = [...lines];
    return new Promise((resolve) => {
      this.dialogResolve = resolve;
      if (this.brisk) this.pace(false);
      this.showNextLine();
    });
  }

  /** A phone has cards where the desktop has a side panel. */
  private forPhone(text: string): string {
    return this.phone.active ? phoneWords(text) : text;
  }

  private showNextLine() {
    const before = this.dialogLine;
    const next = this.dialogQueue.shift();
    // the tutorial's instructions, not what anyone in the battle says
    const line = next && this.state.scenario.tutorial && next.speaker === 'narrator' ? { ...next, text: this.forPhone(inWords(next.text)) } : next && { ...next, text: inTime(next.text) };
    for (const t of this.linePulses) t.stop();
    this.linePulses = [];
    this.dialogLayer.removeAll(true);
    this.dialogMarks.clear();
    this.dialogHidden.clear();
    this.dialogLine = line ?? null;
    this.flapping = null;
    this.voiceLabel = null;
    this.lineMs = 0;
    this.lineTimer = null;
    this.typing = null;
    if (!line?.balloon) {
      this.balloon?.leave();
      this.balloon = null;
    }
    if (!line) {
      sfx.hush();
      this.dialogLayer.setVisible(false);
      const r = this.dialogResolve;
      this.dialogResolve = null;
      if (this.brisk) this.pace(false);
      r?.();
      return;
    }
    const ch = this.note ? this.noteHeading(this.note) : this.characterOf(line.speaker);
    sfx.speak(line.text, crabVoice(line.text, this.voiceOf(line.speaker)));
    const mapW = this.state.scenario.width * TILE;
    const w = mapW - 24;
    const h = 166; // room for a 128-pixel portrait inside the 18-pixel walnut frame
    const x = MAP_X + 12;
    const own = this.state.units.filter((u) => ch.units?.includes(u.id));
    const about = { speaker: own, listener: [] as Unit[], markers: [] as Marker[], places: [] as Place[] };
    if (!this.note) {
      const hearer = listenerOf(line, before, this.dialogQueue[0], (id) => this.characterOf(id));
      const me = whereabouts(this.state, ch, this.lastSeen, line.from);
      about.speaker = me.units;
      if (line.balloon && !this.balloon) {
        const { characters, height } = this.state.scenario;
        const at = characters.find((c) => c.id === 'lowe')?.at;
        this.balloon = floatBalloon(this, typeof at === 'object' ? at.x : 11, height, this.phone.active);
      }
      if (line.balloon) this.balloon?.pose(line.balloon);
      // he is in the basket, for all to see
      const aloft = (c: Character) => !!this.balloon && c.id === 'lowe';
      if (ch.side !== 'neutral' && me.spot && !aloft(ch)) about.markers.push({ ch, spot: me.spot, speaking: true });
      if (hearer) {
        // someone they were just talking to is still where they were
        const you = whereabouts(this.state, hearer, this.lastSeen, before?.speaker === hearer.id ? before.from : this.dialogQueue[0]?.speaker === hearer.id ? this.dialogQueue[0].from : undefined);
        about.listener = you.units.filter((u) => !me.units.includes(u));
        if (you.spot && !aloft(hearer)) about.markers.push({ ch: hearer, spot: you.spot, speaking: false });
      }
      about.places = placesIn(this.state, line);
    }
    // keep the end of a note's route in view too
    const spots: Point[] = this.note ? [...own, this.note.move.step] : [...about.speaker, ...about.listener, ...about.places, ...about.places, ...about.markers.map((m) => m.spot)];
    // whoever speaks is on the field with these units: the box must not cover them, whatever else the line is about
    if (!this.note) for (let i = 0; i < 8; i++) spots.push(...about.speaker);
    // the crab's lines must not cover the crab
    const speaker = this.speakingCrab ?? liveCrabs(this.state)[0];
    if (!this.note && line.speaker === CRAB_SPEAKER && speaker) spots.push(...crabTiles(speaker), ...crabTiles(speaker));
    // nor the balloon: a place hidden under the box can be seen again after it
    if (this.balloon) spots.push(...this.balloon.tiles, ...this.balloon.tiles);
    // nor the edge of the map where the portrait of someone beyond it goes
    for (const { spot, speaking } of about.markers) {
      const { width, height } = this.state.scenario;
      const edge = { x: Phaser.Math.Clamp(spot.x, 0, width - 1), y: Phaser.Math.Clamp(spot.y, 0, height - 1) };
      spots.push(edge, edge, edge);
      if (speaking) spots.push(edge); // if only one of the two can be seen, it is whoever speaks
    }
    // a line about the reinforcement arrows must not cover them
    if (!this.note && /\barrows?\b/i.test(line.text)) for (const a of this.arrivals) spots.push(a.tile, a.tile, a.tile);
    // nor the enemy unit a tutorial step asks the player to click, and the ground it could reach
    const look = this.note ? undefined : this.state.units.find((u) => u.id === this.lookTask);
    if (look) spots.push(look, look, look);
    // nor an enemy's range the player has put on the map: the tutorial goes on to talk about it
    if (!this.note && this.enemyPreview) spots.push(...this.enemyPreview.values());
    // at the bottom of the map, unless that hides more of what is being talked about than the top would
    const top = MAP_Y + 12 + PLATE;
    const bar = 14; // room for the auto dialog timer underneath
    const bottom = MAP_Y + this.state.scenario.height * TILE - h - bar - 4;
    const hidden = (at: number) => spots.filter((p) => tileY(p.y) < at + h + bar && tileY(p.y) + TILE > at - PLATE).length;
    const y = hidden(top) < hidden(bottom) ? top : bottom;

    // Notes come thick and fast, and a replay has its buttons there: leave the side panel free, so they always work.
    const blocker = this.add.rectangle(0, 0, this.note || this.player ? PANEL_X - 8 : GAME_W, GAME_H, 0x000000, 0.15).setOrigin(0).setInteractive({ useHandCursor: true });
    blocker.on('pointerdown', () => {
      if (!this.optionsOpen()) this.hurryDialog(); // otherwise the click just closes the options
    });
    this.dialogLayer.add(blocker);
    // a phone has the box at the foot of the screen, off the map, and takes taps anywhere
    this.dialogBox = { x, y, w, h };
    this.dialogHidden.add(blocker);
    const marksFrom = this.dialogLayer.length;
    this.pointOut(about, this.phone.active ? { y: -1000, h: 0 } : { y: y - PLATE, h: h + bar + PLATE });
    for (const o of this.dialogLayer.list.slice(marksFrom)) this.dialogMarks.add(o);
    const onMap = (p: Point) => p.x >= 0 && p.y >= 0 && p.x < this.state.scenario.width && p.y < this.state.scenario.height;
    // the whole of a place that is outlined, if there is room for it over the box
    const all = [...spots, ...about.places.flatMap((p) => p.tiles ?? [])].filter(onMap);
    this.phone.revealTiles(this.balloon ? this.balloon.tiles.filter(onMap) : this.phone.hasRoomFor(all) ? all : spots.filter(onMap), 0);
    this.dialogLayer.add(dialogPanel(this, x, y, w, h));
    const plate = plaque(this, x + 148, y, ch.name, ch.side === 'neutral' ? 'brown' : SIDE[ch.side].look);
    this.dialogLayer.add(plate);
    const newspaper = ch.id === 'narrator' ? makeNewspaper(this, this.state.scenario.id, this.state.turn, x + 86, y + h / 2) : null;
    // the narrator's picture is wider than a portrait
    const left = x + (newspaper ? 168 : 156);
    const portrait = newspaper ?? makePortrait(this, ch, x + 87, y + h / 2, 132);
    this.dialogLayer.add(portrait);
    // with a crab about, nobody keeps their dignity
    const open = !newspaper && !this.note && crabAlive(this.state) ? cutOutMouth(this, portrait, ch.face ?? ch.id, CROP) : null;
    if (open) this.flapping = { open, text: line.text, ms: 0 };
    const small = this.phone.active ? 17 : 15;
    if (ch.title) this.dialogLayer.add(this.add.text(left, y + 26, ch.title, { ...lettering(small), color: '#55607f' }));
    const voice = { side: ch.side === 'neutral' ? undefined : ch.side };
    const said = this.film ? line.text : withChoices(line.text, this.state.scenario, voice);
    const body = this.add
      .text(left, y + (ch.title ? 50 : 34), said, { ...lettering(20), color: INK, lineSpacing: 1 })
      .setWordWrapWidth(x + w - 25 - left);
    // long speeches in smaller letters
    for (const size of [23, 21, 20]) if (body.setFontSize(size).y + body.height + (line.aside ? 16 : 0) <= y + h - 38) break;
    this.dialogLayer.add(body);
    const aside = line.aside ? this.add.text(body.x, body.y + body.height + 1, line.aside, { ...lettering(14), color: '#55607f' }) : null;
    if (aside) this.dialogLayer.add(aside);
    if (!this.film) this.dialogLayer.add(this.add.text(x + w - 44, y + h - 20, this.player ? inWords('click to go on') : inWords('click or {next}'), { ...lettering(small), color: '#55607f' }).setOrigin(1, 1));
    const arrow = this.add.graphics().fillStyle(0x101c44, 1);
    for (let i = 0; i < 4; i++) arrow.fillRect(x + w - 38 + i * 2, y + h - 34 + i * 3, 16 - i * 4, 3);
    this.dialogLayer.add(arrow);
    this.linePulses.push(breathe(this, arrow));
    // whoever is named and has a page on the People screen
    const link = () => this.film || linkNames(this, this.dialogLayer, body, this.state.scenario, (p) => this.showPage(p), undefined, voice);
    if (getTypeDialog()) {
      // break the lines first, so that no word jumps to the next one half typed
      const full = body.getWrappedText(said).join('\n');
      body.setWordWrapWidth(null).setText('');
      aside?.setVisible(false);
      arrow.setVisible(false);
      this.typing = {
        text: body,
        full,
        shown: 0,
        done: () => {
          aside?.setVisible(true);
          arrow.setVisible(true);
          link();
        },
      };
    } else link();
    this.voiceLabel = this.add
      .text(left, y + h - 20, inWords(this.voiceLabelText()), { ...lettering(small), color: '#55607f' })
      .setOrigin(0, 1)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.toggleDialogVoice())
      .setVisible(!this.film);
    this.dialogLayer.add(this.voiceLabel);
    const timer = this.add.graphics();
    this.dialogLayer.add(timer);
    this.lineTimer = { g: timer, x, y: y + h + 6, w };
    this.drawLineTimer();
    this.dialogLayer.setVisible(true);
  }

  private characterOf(speaker: string): Character {
    if (speaker === CRAB_SPEAKER) return { id: CRAB_SPEAKER, name: `The ${CRAB_NAME}`, title: 'Hostile to all  ·  Risen from the deep', side: 'neutral', face: CRAB_FACE };
    return this.state.scenario.characters.find((c) => c.id === speaker) ?? { id: speaker, name: speaker, title: '', side: 'neutral' };
  }

  /** A note's dialog box shows the unit, with its commander's portrait if there is one. */
  private noteHeading({ unit, move }: { unit: Unit; move: HistoricalMove }): Character {
    const own = this.state.scenario.characters.find((c) => c.units?.length === 1 && c.units[0] === unit.id);
    const title = `${unit.leader}  ·  What really happened, ${inTime(move.time)}${move.uncertain ? '  ·  Partly a guess: our sources say little' : ''}`;
    return { id: own?.id ?? unit.id, name: unit.name, title, side: unit.side, units: [unit.id] };
  }

  /** Point out on the map who is speaking (gold), who is listening (white) and the places they mean (orange). */
  private pointOut(scene: { speaker: Unit[]; listener: Unit[]; markers: Marker[]; places: Place[] }, box: { y: number; h: number }) {
    const { speaker, listener, markers, places } = scene;
    if (places.length) {
      const rings = drawPlaces(this, places);
      this.dialogLayer.add(rings);
      // their names stand over the rings: put away the ones on the map until then
      const twice = this.placeLabels.filter((t) => t.visible && places.some((p) => p.name === t.text));
      for (const t of twice) t.setVisible(false);
      rings.once('destroy', () => {
        for (const t of twice) if (t.active) t.setVisible(true);
      });
      // twice, then it stays lit
      this.linePulses.push(breathe(this, rings, 2));
    }
    if (speaker.length || listener.length) {
      const g = this.add.graphics();
      drawUnitOutlines(g, listener, false);
      drawUnitOutlines(g, speaker, true);
      this.dialogLayer.add(g);
      this.linePulses.push(breathe(this, g));
    }
    this.dialogLayer.add(drawMarkers(this, this.state, markers, box));
  }

  /** Each character keeps one voice; irrational steps keep neighbors in the cast apart. */
  private voiceOf(speaker: string): Voice {
    if (speaker === CRAB_SPEAKER) return CRAB_VOICE;
    const cast = this.state.scenario.characters;
    const i = cast.findIndex((c) => c.id === speaker);
    if (i < 0 || cast[i].side === 'neutral') return { pitch: 84, size: 0.88, speed: 0.85, rough: 0.15, seed: 0 }; // deep, unhurried narrator
    const a = (i * 0.618) % 1;
    const b = (i * 0.414 + 0.3) % 1;
    const c = (i * 0.732 + 0.6) % 1;
    return { pitch: 88 * 2 ** (1.2 * a), size: 0.88 + 0.18 * a + 0.12 * b, speed: 0.95 + 0.3 * c, rough: 0.6 * b, seed: i };
  }

  /** Go on to the next choice of voices, or to none, repeating the current line in the new voice. */
  private toggleDialogVoice() {
    setDialogVoice(nextVoice());
    this.voiceLabel?.setText(inWords(this.voiceLabelText()));
    this.repeatLine();
  }

  /** Say the line on screen again. False if nobody is talking. */
  private repeatLine(): boolean {
    if (!this.dialogResolve || !this.dialogLine) return false;
    this.lineMs = 0; // full time to hear it again
    if (this.flapping) this.flapping.ms = 0;
    sfx.speak(this.dialogLine.text, crabVoice(this.dialogLine.text, this.voiceOf(this.dialogLine.speaker)));
    return true;
  }

  private voiceLabelText() {
    return `Voices: ${voiceChoices().find(([v]) => v === getDialogVoice())![1].toLowerCase()} ({voices} to change)`;
  }

  /** Auto dialog: run the current line's timer, pausing while the options are open and letting a spoken line finish. */
  update(_time: number, delta: number) {
    this.followHeld();
    this.ageTexts(delta);
    this.fog?.drift(delta, this.state.sky);
    if (this.playBar?.setVisible(!this.phone.active).visible) this.playBar.refresh();
    const undo = this.canUndo();
    if (undo !== this.undoOn) this.undoBtn?.setEnabled((this.undoOn = undo));
    const redo = this.canRedo();
    if (redo !== this.redoOn) this.redoBtn?.setEnabled((this.redoOn = redo));
    const step = this.canStep() && this.someWait();
    if (step !== this.stepOn) for (const b of this.stepBtns) b.setEnabled((this.stepOn = step));
    if (this.leaving) return;
    this.historyNote?.setVisible(!getSkipNotes());
    // the unit style changed in the options
    this.freshLook();
    if (this.labelsShown !== labelVersion() && this.mode === 'idle' && !this.dialogResolve) {
      this.plateKey = '';
      this.rosterKey = '';
      this.rebuildUnits();
      this.refreshInfo();
    }
    if (!this.dialogResolve || !this.lineTimer) return;
    const skipping = (this.telling && this.skippingStory()) || (this.note !== null && getSkipNotes()) || (!!this.player && !this.replayTalk);
    if (skipping && !this.optionsOpen()) {
      // switched on mid-conversation, or while a note is up: drop the rest of it
      this.dialogQueue = [];
      return this.advanceDialog();
    }
    const pace = this.player && !this.film ? this.speed : 1;
    if (this.flapping) {
      this.flapping.ms += delta;
      this.flapping.open(talkingAt(this.flapping.text, this.flapping.ms, isSaying()));
    }
    if (this.typing) {
      this.typing.shown += (delta * pace * LETTERS_PER_SECOND) / 1000;
      if (this.typing.shown >= this.typing.full.length) this.finishTyping();
      else this.typing.text.setText(this.typing.full.slice(0, Math.floor(this.typing.shown)));
    }
    const going = this.autoAdvancing() && !this.optionsOpen() && !this.paused;
    if (going) this.lineMs += delta * pace;
    if (going && this.lineMs >= this.lineLasts() && !this.typing && !isSaying()) return this.advanceDialog();
    this.drawLineTimer();
  }

  /** Notes always move on by themselves, so a watched battle keeps going, and so does what is said in a replay. */
  private autoAdvancing(): boolean {
    return getAutoDialog() || this.note !== null || !!this.player;
  }

  private drawLineTimer() {
    if (!this.lineTimer) return;
    const { g, x, y, w } = this.lineTimer;
    g.clear();
    if (!this.autoAdvancing() || this.film) return;
    const blocks = 40;
    const done = Math.round(blocks * Math.min(1, this.lineMs / this.lineLasts()));
    const size = (w - 2) / blocks;
    g.fillStyle(0x101c44, 1).fillRect(x, y, w, 8);
    for (let i = 0; i < blocks; i++) g.fillStyle(i < done ? 0xffd84a : 0x2f4f9e, 1).fillRect(Math.round(x + 2 + i * size), y + 2, Math.floor(size) - 2, 4);
  }

  private finishTyping() {
    const t = this.typing;
    this.typing = null;
    t?.text.setText(t.full);
    t?.done();
  }

  /** The player wants to go on: show the whole line first, then the next one. */
  private hurryDialog() {
    if (!this.dialogResolve || this.leaving) return;
    if (this.typing) this.finishTyping();
    else this.advanceDialog();
  }

  private advanceDialog() {
    if (!this.dialogResolve || this.leaving) return;
    this.showNextLine();
  }

  /** `again`: in the middle of the battle, for whoever asked to read them once more. */
  private showBriefing(side: Side, again = false): Promise<void> {
    return new Promise((resolve) => {
      const layer = this.add.container(0, 0).setDepth(150);
      layer.add(this.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 0.55).setOrigin(0).setInteractive());
      const tutorial = !!this.state.scenario.tutorial;
      // a phone has it in larger letters, and so with less on it at once
      const phone = this.phone.active ? this.phone.room(1.22) : null;
      const w = Math.min(tutorial ? 760 : 1000, phone ? phone.w - 24 : Infinity);
      const h = Math.min(tutorial ? 500 : phone ? 760 : 580, phone ? phone.h - (tutorial ? 40 : 66) : Infinity);
      const x = (GAME_W - w) / 2;
      const y = (GAME_H - h) / 2 + (tutorial ? 0 : 20); // the tabs stand on top of it
      if (phone) layer.setData(ROOM, phone);
      // the button is on the lower edge of the box, as the title is on the upper one: more room for what there is to read
      const less = 54;
      layer.add(dialogPanel(this, x, y, w, h));
      const heading = tutorial ? `Tutorial: ${this.state.scenario.title}` : `Orders: ${sideIn(this.state.scenario, side).name} Army`;
      layer.add(plaque(this, GAME_W / 2, y, heading, SIDE[side].look, { size: 28, centered: true }));
      const orderPage = (page: Phaser.GameObjects.Container) => {
        const text = withChoices(withNights(this.state.scenario, side).map((l) => `•  ${this.forPhone(l)}`).join('\n\n'), this.state.scenario, { side });
        const other = otherSide(side);
        const vs = this.controllers[other] === 'ai' && !tutorial ? 'The computer commands the ' + sideIn(this.state.scenario, other).name + ' army.' : '';
        const top = y + 50;
        const room = h - 158 + less; // down to the button
        const orders = this.add.text(x + 34, top, text, { ...lettering(20), color: INK, lineSpacing: 2 }).setWordWrapWidth(w - 68);
        for (const size of (phone ? [24, 23, 22, 21] : [24, 23, 22, 21, 20, 19, 18])) if (orders.setFontSize(size).height <= room) break;
        const names = this.add.container(0, 0);
        const link = (rows?: [number, number]) => {
          names.removeAll(true);
          linkNames(this, names, orders, this.state.scenario, (p) => this.showPage(p), rows, { side });
        };
        page.add([orders, names]);
        if (orders.height <= room) link();
        else {
          // still too long: it scrolls, a line at a time
          orders.setFontSize(phone ? 21 : 20).setWordWrapWidth(w - 112);
          const lines = orders.getWrappedText().length;
          const step = orders.height / lines;
          const visible = Math.floor(room / step);
          const scrollTo = (row: number) => {
            orders.setY(top - row * step).setCrop(0, row * step, orders.width, visible * step);
            link([row, row + visible]);
          };
          scrollTo(0);
          page.add(makeScrollbar(this, x + w - 62, top, room, { total: lines, visible, onScroll: scrollTo, drag: w - 80 }));
        }
        // beside the button
        page.add(this.add.text(x + 34, y + h - 25, vs, { ...lettering(14), color: '#55607f' }).setOrigin(0, 0.5).setWordWrapWidth(w / 2 - 146));
      };
      if (tutorial) orderPage(layer);
      else {
        makeTabs(this, layer, x + 24, y, [
          { label: 'Battle', picture: 'sabers', page: orderPage },
          { label: 'Units', picture: 'soldier', page: (page) => drawUnits(this, page, this.state, x + 34, y + 44, w - 68, h - 150 + less, (p) => this.showPage(p), () => !!this.leaving, null, this.reader) },
        ]);
      }
      layer.add(
        // clear of the frame below it
        makeButton(this, GAME_W / 2 - 100, y + h - 96 + less, 200, 48, this.playMode === 'watch' ? 'Continue' : tutorial ? 'Begin' : again ? 'Back to battle' : 'To battle', () => {
          layer.destroy();
          resolve();
        }, { fontSize: 20, look: 'gold' }),
      );
    });
  }

  /**
   * The orders of the battle once more: that one box, and back to the map. What was said when the battle began is not said again.
   * Only while the player can give orders, and not in a lesson or a replay, which have none to read again.
   */
  private async readOrders() {
    if (!this.canStep() || this.player || this.state.result || this.optionsOpen() || this.dialogResolve || this.drawing) return;
    sfx.play((s, t) => s.beep(t));
    this.clearSelection();
    this.mode = 'busy';
    await this.showBriefing(this.onlyHuman() ?? this.state.active, true);
    if (this.mode === 'busy') this.mode = 'idle';
    this.refreshInfo();
  }

  // ---------------------------------------------------------------------------
  // Promise helpers
  // ---------------------------------------------------------------------------

  // ---------------------------------------------------------------------------
  // The giant crab ("Get crabby", engine/crab.ts)
  // ---------------------------------------------------------------------------

  /** Each live crab's picture and strength bar, by its id. */
  private crabViews = new Map<number, { view: Phaser.GameObjects.Container; image: Phaser.GameObjects.Image; bar: Phaser.GameObjects.Graphics }>();

  /** The crabs where they stand, each facing its nearest unit, with its strength above it. */
  private drawCrabs() {
    const live = liveCrabs(this.state);
    for (const [id, v] of this.crabViews) {
      if (!live.some((c) => c.id === id)) {
        v.view.destroy();
        this.crabViews.delete(id);
      }
    }
    const w = CRAB_SIZE * TILE;
    for (const c of live) {
      let v = this.crabViews.get(c.id);
      if (!v) {
        const image = this.add.image(0, 0, CRAB_KEY, CRAB_POSE.stand).setOrigin(0.5, 1).setScale(w / CRAB_FRAME);
        const bar = this.add.graphics();
        v = { view: this.add.container(0, 0, [image, bar]).setDepth(5), image, bar };
        this.crabViews.set(c.id, v);
      }
      v.view.setPosition(tileX(c.x) + w / 2, tileY(c.y) + w);
      const mid = crabMiddle(c);
      const near = this.state.units.reduce<Unit | null>((a, u) => (!a || crabDistance(c, u) < crabDistance(c, a) ? u : a), null);
      v.image.setFlipX(!!near && near.x < mid.x).setFrame(this.crabRest(c));
      const bw = w - 40;
      const g = v.bar.clear();
      g.fillStyle(0x1a1a1a, 0.85).fillRect(-bw / 2 - 2, -w - 2, bw + 4, 10);
      g.fillStyle(0xd0462a, 1).fillRect(-bw / 2, -w, bw * (c.hp / 1000), 6);
    }
  }

  /** How a crab stands when it is not moving or striking: crouched once it is badly hurt. */
  private crabRest(c: Crab): number {
    return c.hp < 250 ? CRAB_POSE.hurt : CRAB_POSE.stand;
  }

  private crabPose(c: Crab, pose: number, ms: number) {
    const img = this.crabViews.get(c.id)?.image;
    if (!img) return;
    img.setFrame(pose);
    this.time.delayedCall(ms, () => {
      if (img.active) img.setFrame(this.crabRest(c));
    });
  }

  /** Presses of Get crabby not yet answered: each brings a crab. */
  private crabsCalled = 0;
  /** Crabs to send back with Despawn crab, at the next moment nothing else is going on. */
  private crabsDismissed = 0;

  /** For each press of Get crabby, a crab bursts out of the ground. */
  private async summonCrab() {
    if (!this.crabsCalled) return;
    if (this.state.result || this.testing || this.mode === 'over') {
      this.crabsCalled = 0; // no crab now, nor later
      return;
    }
    const was = this.mode;
    this.hasten(false);
    this.clearSelection();
    this.mode = 'busy';
    [this.undos, this.redos] = [[], []];
    this.state.crabbed = true; // on its way: the battle no longer counts
    noteFact('crab called');
    while (this.crabsCalled > 0) {
      this.crabsCalled--;
      // first the ground rumbles for a while, then it bursts
      sfx.play((so, t) => so.explosion(t));
      this.shake(1500, 0.01);
      await this.wait(1500);
      const crab = this.doStep('c', () => spawnCrab(this.state));
      if (!crab) {
        this.crabsCalled = 0;
        this.popText(GAME_W / 2 - 160, MAP_Y + 40, 'No room for another crab!', '#ffd84a');
        break;
      }
      music.play('crab');
      this.updateEvalBar?.();
      this.rebuildUnits();
      const v = this.crabViews.get(crab.id)!.view;
      const y = v.y;
      v.setY(y + 70).setAlpha(0);
      sfx.play((so, t) => so.explosion(t));
      this.shake(700, 0.02);
      for (const t of crabTiles(crab)) playEffect(this, 'dirt', centerX(t.x), centerY(t.y));
      await this.tween({ targets: v, y, alpha: 1, duration: 1000, ease: 'Back.Out' });
      sfx.play((so, t) => so.explosion(t));
      this.toll();
      const mid = crabMiddle(crab);
      const count = liveCrabs(this.state).length;
      this.popText(centerX(mid.x) - 90, centerY(mid.y) - 100, count > 1 ? `ANOTHER CRAB! (${count})` : 'A GIANT CRAB!', '#ff6b5a');
      if (this.state.scenario.tutorial) this.hintPanel().setText('Giant crabs! The lesson waits until they are dead: strike them with every unit.');
      this.refreshPanel();
      this.speakingCrab = crab;
      for (const text of risingSpeech()) {
        if (this.ended()) break;
        await this.crabSays(text);
      }
      this.speakingCrab = null;
      // somebody has something to say about it
      await this.commanderQuip(this.controllers[this.state.active] === 'human' || this.playMode === 'watch' ? this.state.active : otherSide(this.state.active));
    }
    this.speakingCrab = null;
    // only if nothing else has taken over meanwhile, such as the end of the battle
    if (!this.ended()) this.mode = was === 'busy' ? 'busy' : 'idle';
    this.drawOverlay();
  }

  /** Whether the battle is over, asked after an await: its end may have come meanwhile. */
  private ended(): boolean {
    return this.mode === 'over';
  }

  /** The crab whose line is being shown, so that the speech box keeps clear of it. */
  private speakingCrab: Crab | null = null;

  /** A unit's strike at a crab, and the crab snapping back. */
  private async animateCrabHit(from: Point, c: Crab, hit: CrabHit, type: UnitType) {
    const spot = crabTiles(c).reduce((a, b) => (manhattan(b, from) < manhattan(a, from) ? b : a));
    this.showFire({ type, power: 1 }, from, spot);
    sfx.play((so, t) => (UNIT_STATS[type].guns ? so.cannon(t, 0.2) : so.strike(t, strikeOf(type, from, spot), 1, UNIT_LOOKS[type].over)));
    await this.wait(150);
    this.ring();
    this.crabPose(c, CRAB_POSE.hurt, 350);
    this.popText(centerX(spot.x), centerY(spot.y) - 12, `-${hit.damage}`, '#ff6b5a');
    this.shake(120, 0.004);
    await this.wait(300);
    if (hit.counter) {
      this.crabPose(c, CRAB_POSE.strike, 400);
      sfx.play((so, t) => so.strike(t, 'charge', 1));
      this.popText(centerX(from.x), centerY(from.y) - 12, `-${hit.counter}`, '#ff6b5a');
      await this.wait(300);
    }
    if (hit.attackerDestroyed) playEffect(this, 'wreck', centerX(from.x), centerY(from.y));
    if (hit.killed) await this.crabDies(c);
  }

  /** On the crabs' turn, those pressed away with Despawn crab sink back into the ground, the newest first. */
  private async dismissCrabs() {
    if (!this.crabsDismissed) return;
    if (this.state.result || this.mode === 'over') {
      this.crabsDismissed = 0;
      return;
    }
    const was = this.mode;
    this.clearSelection();
    this.mode = 'busy';
    while (this.crabsDismissed > 0) {
      this.crabsDismissed--;
      const c = liveCrabs(this.state).pop();
      if (!c) break;
      this.doStep('d', () => (c.hp = 0));
      this.state.log.push('A giant crab sinks back into the ground.');
      await this.crabDies(c, true);
    }
    this.crabsDismissed = 0;
    if (this.mode === 'busy') this.mode = was;
    this.refreshPanel();
  }

  /** A crab is gone: killed, with a bang and its last words, or `despawned`, sinking quietly back into the ground. */
  private async crabDies(c: Crab, despawned = false) {
    const v = this.crabViews.get(c.id);
    const last = !crabAlive(this.state);
    if (last) this.playMusic();
    if (despawned) {
      // it says it is going, then burrows down slowly, throwing up dirt
      const mid = crabMiddle(c);
      this.popText(centerX(mid.x) - 130, centerY(mid.y) - 100, 'The crab is going home!', '#ffd84a');
      await this.wait(700);
      sfx.play((so, t) => so.explosion(t));
      this.shake(2200, 0.006);
      const dirt = this.time.addEvent({ delay: 350, repeat: 5, callback: () => { for (const t of crabTiles(c)) playEffect(this, 'dirt', centerX(t.x), centerY(t.y)); } });
      if (v) await this.tween({ targets: v.view, alpha: 0, y: v.view.y + 70, duration: 2200, ease: 'Quad.easeIn' });
      dirt.remove();
    } else {
      sfx.play((so, t) => so.explosion(t));
      sfx.play((so, t) => so.destroyed(t));
      // it goes down like a bell tower, and bits of it come after
      this.toll(6);
      [0.7, 1, 1.2, 1.35].forEach((later, i) => this.ring(0.8 - i * 0.12, later));
      this.shake(900, 0.015);
      for (const t of crabTiles(c)) playEffect(this, 'explosion', centerX(t.x), centerY(t.y));
      if (v) {
        v.image.setFrame(CRAB_POSE.hurt);
        await this.tween({ targets: v.view, alpha: 0, y: v.view.y + 30, duration: 900 });
      }
      this.speakingCrab = c; // the speech box keeps clear of where it fell
      await this.crabSays(pick(CRAB_DYING));
      this.speakingCrab = null;
    }
    this.drawCrabs();
    const mid = crabMiddle(c);
    const left = liveCrabs(this.state).length;
    const what = despawned ? ['The crab goes home. The war goes on.', `A crab goes home. ${left} to go.`] : ['The crab is dead! The war goes on.', `A crab is dead! ${left} to go.`];
    this.popText(centerX(mid.x) - 150, centerY(mid.y) - 60, last ? what[0] : what[1], '#ffd84a');
    if (despawned) {
      // the commanders have their say: about the one that left, or, with the last gone, about going back to war
      const first: Side = this.controllers[this.state.active] === 'human' || this.playMode === 'watch' ? this.state.active : otherSide(this.state.active);
      // these always play, even with Skip dialog on
      if (!last) await this.commanderQuip(first, 1, COMMANDER_CRAB_GONE, true, true);
      else for (const side of [first, otherSide(first)]) await this.commanderQuip(side, 1, COMMANDER_BACK_TO_WAR, false, true);
    }
    this.refreshPanel();
    this.drawOverlay();
    if (!last) return;
    // what the crabs held back
    if (!this.crabsCalled && !this.state.result && this.heldStory.length) {
      const held = this.heldStory;
      this.heldStory = [];
      await this.playStory(held);
    }
    if (this.state.scenario.tutorial && this.controllers[this.state.active] === 'human') {
      // the lesson takes up again, with the player's units fresh so that its step can still be done
      for (const u of this.state.units) if (u.side === this.state.active) Object.assign(u, { acted: false, moved: false });
      this.rebuildUnits();
      await this.showLesson();
    } else if (this.state.scenario.tutorial) this.hintText?.setText('Watch what the enemy does.');
  }

  /**
   * Whether the crab has won: the armies the players lead (both, when the computer plays both) have nothing left on
   * the field. Reinforcements still on the way arrive too late.
   */
  private crabTriumphs(): boolean {
    if (!crabAlive(this.state)) return false;
    const human = SIDES.filter((s) => this.controllers[s] === 'human');
    const sides = human.length ? human : SIDES;
    // everyone on the field gone is enough: whoever is still on the way arrives too late
    return sides.every((s) => !this.state.units.some((u) => u.side === s));
  }

  /** The crab has wiped out the army: its own victory screen. Like any battle it came up in, it counts for nothing. */
  private async crabVictory() {
    if (this.mode === 'over') return;
    if (this.player) return this.replayOver();
    this.mode = 'over';
    this.hasten(false);
    this.clearSelection();
    this.keepRecord();
    if (!this.testing && !this.playOn) putBattleAside(null);
    this.state.log.push('The giant crab is victorious. Nobody is left to stop it.');
    this.refreshPanel();
    sfx.play((s, t) => s.defeat(t));
    this.shake(900, 0.012);
    await this.wait(600);
    // every crab left on the field has its say, none the same
    const said = new Set<string>();
    for (const c of liveCrabs(this.state)) {
      const line = pick(CRAB_TRIUMPH.filter((l) => !said.has(l)).concat(said.size >= CRAB_TRIUMPH.length ? CRAB_TRIUMPH : []));
      said.add(line);
      this.speakingCrab = c;
      await this.crabSays(line);
    }
    this.speakingCrab = null;
    await this.crabPaper();

    const layer = this.add.container(0, 0).setDepth(200);
    layer.add(this.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 0.55).setOrigin(0).setInteractive());
    const w = 760;
    const h = 330;
    const x = (GAME_W - w) / 2;
    const y = (GAME_H - h) / 2;
    layer.add(dialogPanel(this, x, y, w, h));
    layer.add(plaque(this, GAME_W / 2, y, 'CRAB VICTORY', 'red', { size: 36, centered: true }));
    if (this.textures.exists(CRAB_FACE)) layer.add(this.add.image(x + 150, y + 150, CRAB_FACE).setScale(220 / 256));
    const rx = x + 290;
    const rw = x + w - 32 - rx;
    const sub =
      `The giant crab wiped out ${this.state.scenario.tutorial ? 'the camp of instruction' : 'everybody on the field'} on turn ${this.state.turn}, and scuttled back into the deep.` +
      `\n\nA battle the crab came up in does not count: no medal, and no harm done.${this.campaign ? ' The campaign goes on as if it had not been fought.' : ''}`;
    layer.add(this.add.text(rx, y + 44, sub, { ...lettering(18), color: INK, lineSpacing: 3 }).setWordWrapWidth(rw));
    const again = this.sameAgain();
    const half = (rw - 12) / 2;
    layer.add(makeButton(this, rx, y + h - 82, half, 46, this.campaign ? 'Fight it again' : 'Play again', () => this.scene.restart(again)));
    const [label, next] = this.campaign ? ['Back to campaign', 'campaign'] : ['Main menu', 'title'];
    layer.add(makeButton(this, rx + half + 12, y + h - 82, half, 46, label, () => this.scene.start(next), { look: 'gold' }));
  }

  /**
   * The papers when the crab wins, like after any battle: a front page on the day, with a crab headline at the expense
   * of the beaten armies' generals, then what really happened, which did not involve a crab.
   */
  private async crabPaper() {
    const sc = this.state.scenario;
    const human = SIDES.filter((s) => this.controllers[s] === 'human');
    const beaten = human.length ? human : SIDES;
    // a general by surname, or by nickname if he had one
    const surname = (name: string) => name.match(/"([^"]+)"/)?.[1] ?? name.split(' ').filter((w) => !/^(Jr\.?|Sr\.?)$/.test(w)).pop() ?? name;
    const generals = (side: Side) =>
      sc.characters
        .filter((c) => c.side === side && !c.face)
        .sort((a, b) => (b.units?.length ?? 0) - (a.units?.length ?? 0))
        .map((c) => surname(c.name));
    const who = beaten.map((side) => generals(side)[0] ?? `the ${sideIn(this.state.scenario, side).name} army`);
    const armies = beaten.map((s) => `the ${sideIn(this.state.scenario, s).name} army`).join(' or ');
    const percent = (s: Side) => `${wholePercent(shareLeft(this.state, s))}%`;
    const papers = PAPERS[sc.id];
    await Promise.all([loadPicture(this, CRAB_PRINT), loadPictures(this, sc.id)]);
    const dateline = `${papers?.place ?? sc.title}, ${sc.date}`;
    const wikipedia = papers?.wikipedia ?? 'https://en.wikipedia.org/wiki/Crab';
    const real = papers && !sc.tutorial;
    const pages: FrontPage[] = [
      {
        banner: 'EXTRA',
        dateline,
        headline: crabHeadline(who),
        deck: pick(CRAB_DECKS),
        text: crabStory(this.state.turn, armies, !!sc.tutorial),
        box: `STILL STANDING\n${sidesWithIn(this.state.scenario, (x) => percent(x), '  ·  ')}  ·  Crab 100%`,
        picture: CRAB_PRINT,
        wikipedia: 'https://en.wikipedia.org/wiki/Crab',
        next: real ? REALLY : 'Continue',
      },
    ];
    if (real) {
      const [u, c] = [generals(FIRST), generals(SECOND)];
      const quoted = [u[0], c[0], u[1] ?? c[1]].filter((n): n is string => !!n);
      const place = papers.place.split(',')[0];
      pages.push({
        banner: 'WHAT REALLY HAPPENED',
        dateline,
        headline: crabClaimHeadline(place),
        deck: pick(CRAB_CLAIM_DECKS),
        text: [crabClaimStory(place), crabWitnesses(quoted)].join('\n\n'),
        box: 'GIANT CRABS CONFIRMED\nBy officers: one or more  ·  By science: none',
        picture: realPicture(papers),
        wikipedia,
        next: 'Continue',
      });
    }
    await showPapers(this, pages);
  }

  /** How long auto dialog leaves the line up: as set in the options, or longer for a verse of the crab's ballad. */
  private lineLasts(): number {
    // in a video nobody can stop to read the end of a long one
    if (this.film) return Math.max(this.film.options.seconds * 1000, ((this.dialogLine?.text.length ?? 0) / LETTERS_PER_SECOND) * 1000 + 1500, verseMs(this.dialogLine?.text ?? ''));
    return Math.max(getDialogSeconds() * 1000, verseMs(this.dialogLine?.text ?? ''));
  }

  /** A line from the crab, in a speech box with its portrait; skipped like other story dialog. */
  private async crabSays(text: string) {
    await this.playStory([{ speaker: CRAB_SPEAKER, text, to: '' }]);
  }

  /** The crabs' own moves, between the two armies' turns: each scuttles at the nearest unit and strikes those beside it. */
  private async crabActs() {
    const said = new Set<string>(); // each crab has its own line, none twice in a round
    for (const c of liveCrabs(this.state)) {
      if (!this.state.units.length || (this.player && this.player.next !== 't')) break;
      const line = pick(said.size < CRAB_LINES.length ? CRAB_LINES.filter((l) => !said.has(l)) : CRAB_LINES);
      said.add(line);
      this.speakingCrab = c;
      await this.crabSays(line);
      this.speakingCrab = null;
      const was = new Map(this.state.units.map((u) => [u.id, { x: u.x, y: u.y }]));
      const turn = this.doStep('t', () => crabTurn(this.state, c));
      const v = this.crabViews.get(c.id);
      const w = CRAB_SIZE * TILE;
      if (v && turn.path.length) {
        v.image.setFrame(CRAB_POSE.scuttle);
        for (const p of turn.path) {
          const to = { x: tileX(p.x) + w / 2, y: tileY(p.y) + w };
          if (CRAB_METAL) await this.inJerks(v, to);
          else await this.tween({ targets: v.view, ...to, duration: 180 });
        }
        v.image.setFrame(this.crabRest(c));
      }
      for (const st of turn.strikes) {
        const at = was.get(st.unitId)!;
        this.crabPose(c, CRAB_POSE.strike, 450);
        sfx.play((so, t) => so.strike(t, 'charge', 1));
        this.ring(0.7, 0.1); // its claws snap shut
        this.shake(200, 0.008);
        this.popText(centerX(at.x), centerY(at.y) - 12, `-${st.damage}`, '#ff6b5a');
        if (st.destroyed) playEffect(this, 'wreck', centerX(at.x), centerY(at.y));
        await this.wait(450);
      }
      if (turn.smash) await this.animateSmash(c, turn.smash, was);
      if (turn.missile) await this.animateMissile(c, turn.missile, was);
      if (turn.breath) await this.animateBreath(c, turn.breath, was);
      if (turn.laser) await this.animateLaser(c, turn.laser, was);
      this.rebuildUnits();
      this.refreshPanel();
    }
  }

  /** A crab of metal rings: like a bell of this `size`, in so many seconds. */
  private ring(size = 1, later = 0) {
    if (CRAB_METAL) sfx.play((so, t) => so.clang(t + later, size));
  }

  /** The same for the great moments: a stroke of a cathedral's bell, and the clang of what struck it. */
  private toll(long?: number) {
    if (!CRAB_METAL) return;
    sfx.play((so, t) => so.toll(t, long));
    this.ring(1.7);
  }

  /** A crab of metal goes a tile as creatures did in stop-motion: a few still pictures, one after another, with a creak. */
  private async inJerks(v: { view: Phaser.GameObjects.Container; image: Phaser.GameObjects.Image }, to: Point) {
    sfx.play((so, t) => so.creak(t));
    let was = -1;
    await this.tween({
      targets: v.view, ...to, duration: 480, ease: 'Stepped', easeParams: [4],
      onUpdate: (t: Phaser.Tweens.Tween) => {
        const n = Math.floor(t.progress * 4);
        if (n !== was && v.image.active) v.image.setFrame(n % 2 ? CRAB_POSE.stand : CRAB_POSE.scuttle);
        was = n;
      },
    });
  }

  /** Plays an effect from the crab's sheet once, then takes it away; nothing if the sheet is missing. */
  private crabFx(anim: string, x: number, y: number, scale: number, depth = 59) {
    if (!crabAnims(this)) return;
    const s = this.add.sprite(x, y, CRAB_FX).setScale(scale).setDepth(depth).play(anim);
    s.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => this.tweens.add({ targets: s, alpha: 0, duration: 250, onComplete: () => s.destroy() }));
  }

  /** A crab rears up and smashes the ground: the earth shakes and everyone within a tile of it is hurt. */
  private async animateSmash(c: Crab, hits: NonNullable<CrabTurn['smash']>, was: Map<string, Point>) {
    const v = this.crabViews.get(c.id);
    if (v) {
      v.image.setFrame(CRAB_POSE.strike);
      await this.tween({ targets: v.view, y: v.view.y - 26, duration: 220, ease: 'Quad.Out' });
      await this.tween({ targets: v.view, y: v.view.y + 26, duration: 110, ease: 'Quad.In' });
    }
    sfx.play((so, t) => so.explosion(t));
    sfx.play((so, t) => so.cannon(t, 0.1));
    this.toll(2.5);
    this.shake(600, 0.018);
    // a ring of dirt thrown up all around it
    for (let x = c.x - 1; x <= c.x + CRAB_SIZE; x++) {
      for (let y = c.y - 1; y <= c.y + CRAB_SIZE; y++) {
        if (inSmash(c, { x, y }) && x >= 0 && y >= 0 && x < this.state.scenario.width && y < this.state.scenario.height) playEffect(this, 'dirt', centerX(x), centerY(y));
      }
    }
    const mid = crabMiddle(c);
    // the ring of broken ground, all around it
    this.crabFx('crab-shock', centerX(mid.x), centerY(mid.y), ((CRAB_SIZE + 2) * TILE) / 60, 56);
    this.popText(centerX(mid.x) - 40, centerY(mid.y) - 110, 'SMASH!', '#ff6b5a');
    for (const h of hits) {
      const at = was.get(h.unitId);
      if (!at) continue;
      this.popText(centerX(at.x), centerY(at.y) - 12, `-${h.damage}`, '#ff6b5a');
      if (h.destroyed) playEffect(this, 'wreck', centerX(at.x), centerY(at.y));
    }
    if (v) v.image.setFrame(this.crabRest(c));
    await this.wait(700);
  }

  /** A crab opens its mouth and fires a missile in a high arc; it blasts the 3x3 patch where it lands. */
  private async animateMissile(c: Crab, m: NonNullable<CrabTurn['missile']>, was: Map<string, Point>) {
    const v = this.crabViews.get(c.id);
    if (v) v.image.setFrame(CRAB_POSE.strike);
    const mid = crabMiddle(c);
    const sx = centerX(mid.x);
    const sy = centerY(mid.y) - 30; // its mouth
    const ex = centerX(m.at.x);
    const ey = centerY(m.at.y);
    const far = Math.hypot(ex - sx, ey - sy);
    const ms = 500 + far * 1.4;
    const height = 80 + far * 0.35;
    this.popText(sx - 60, sy - 140, 'MOUTH MISSILE!', '#ffb347');
    sfx.play((so, t) => so.cannon(t, ms / 1000));
    // the missile: a fat red body with a yellow nose and a flame behind, nosing along its arc
    const missile = this.add.container(sx, sy).setDepth(60);
    const flame = this.add.triangle(-14, 0, 0, -4, 0, 4, -14, 0, 0xffb347).setOrigin(0, 0.5);
    if (crabAnims(this)) missile.add([flame.setVisible(false), this.add.sprite(0, 0, CRAB_FX).setScale(TILE / 48).play('crab-missile')]);
    else missile.add([flame, this.add.rectangle(0, 0, 20, 8, 0xc0392b), this.add.triangle(10, 0, 0, -4, 0, 4, 7, 0, 0xffe066).setOrigin(0, 0.5)]);
    const trail = this.add.graphics().setDepth(59);
    const pos = (k: number) => ({ x: sx + (ex - sx) * k, y: sy + (ey - sy) * k - Math.sin(k * Math.PI) * height });
    const puffs: Point[] = [];
    await this.tween({
      targets: missile,
      duration: ms,
      onUpdate: (tw: Phaser.Tweens.Tween) => {
        const k = tw.progress;
        const p = pos(k);
        const ahead = pos(Math.min(1, k + 0.01));
        missile.setPosition(p.x, p.y).setRotation(Math.atan2(ahead.y - p.y, ahead.x - p.x));
        flame.setScale(0.8 + Math.random() * 0.5, 1);
        puffs.push(p);
        trail.clear();
        puffs.slice(-24).forEach((q, i, all) => trail.fillStyle(0xdddddd, (0.5 * i) / all.length).fillCircle(q.x, q.y, 2 + i / 6));
      },
      alpha: 1,
    });
    missile.destroy();
    trail.destroy();
    if (v) v.image.setFrame(this.crabRest(c));
    // the blast: all nine tiles
    sfx.play((so, t) => so.explosion(t));
    sfx.play((so, t) => so.explosion(t + 0.08));
    this.shake(500, 0.014);
    const flash = this.add.rectangle(ex, ey, TILE * 3, TILE * 3, 0xffe9a0, 0.35).setDepth(58);
    void this.tween({ targets: flash, alpha: 0, duration: 450 }).then(() => flash.destroy());
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const x = m.at.x + dx;
        const y = m.at.y + dy;
        if (x >= 0 && y >= 0 && x < this.state.scenario.width && y < this.state.scenario.height) playEffect(this, 'explosion', centerX(x), centerY(y), { scale: dx || dy ? 1 : 1.4 });
      }
    }
    for (const h of m.hits) {
      const at = was.get(h.unitId);
      if (!at) continue;
      this.popText(centerX(at.x), centerY(at.y) - 12, `-${h.damage}`, '#ff6b5a');
      if (h.destroyed) playEffect(this, 'wreck', centerX(at.x), centerY(at.y));
    }
    await this.wait(800);
  }

  /** Flames on every burning tile, and a small one on every unit that is on fire, flickering. */
  private wallBars?: Phaser.GameObjects.Container;

  /**
   * How much of a battered city wall is left: a bar along the top of every tile of it that has been hit. A wall nobody has touched
   * has none. The cracks in the wall's own picture say the same (ui/mapart.ts), so it is not told by the bar's length alone.
   */
  private drawWalls() {
    this.wallBars?.destroy();
    this.wallBars = undefined;
    const hit = new Map<string, Point>();
    for (const w of this.state.works ?? []) if (w.wall !== undefined && terrainAt(this.state, w.x, w.y) === 'wall') hit.set(key(w.x, w.y), { x: w.x, y: w.y });
    if (!hit.size) return;
    const bars = (this.wallBars = this.add.container(0, 0).setDepth(46));
    const [w, h] = [TILE - 10, 5];
    // in the color of whoever holds the wall, like the bar of a unit; the cracks tell it without color
    const owner = this.state.scenario.walls?.side;
    const [full, empty] = owner ? [SIDE_COLORS[owner].main, SIDE_COLORS[owner].light] : [0xe8dcb8, 0x4a4032];
    for (const p of hit.values()) {
      const share = wallLeft(this.state, p) / wallFull(this.state, p);
      const [x, y] = [centerX(p.x) - w / 2, centerY(p.y) - TILE / 2 + 2];
      bars.add(this.add.rectangle(x - 1, y - 1, w + 2, h + 2, 0x101c44, 1).setOrigin(0));
      bars.add(this.add.rectangle(x, y, w, h, empty, 1).setOrigin(0));
      bars.add(this.add.rectangle(x, y, Math.max(1, Math.round(w * share)), h, full, 1).setOrigin(0));
    }
  }

  private fireLayer?: Phaser.GameObjects.Container;
  private fireTop?: Phaser.GameObjects.Container;
  private drawFires() {
    this.fireLayer?.destroy();
    this.fireTop?.destroy();
    this.fireLayer = this.fireTop = undefined;
    for (const v of this.views.values()) clearFront(v);
    const breath = this.state.fires ?? []; // the crab's
    const real = [...blazing(this.state).map((b) => ({ x: b.x, y: b.y, turns: 3, on: 'house' as Terrain })), ...(this.state.ablaze ?? []).map((b) => ({ x: b.x, y: b.y, turns: b.turns, on: terrainAt(this.state, b.x, b.y) }))];
    // from the far side to the near one, so that the flames of one tile stand in front of those behind
    const fires = [...breath.map((b) => ({ x: b.x, y: b.y, turns: b.turns, on: null })), ...real].sort((a, b) => a.y - b.y);
    const burning = this.state.units.filter((u) => u.burning);
    if (!fires.length && !burning.length) return;
    // on the map, under the counters: their layer shares its depth, so it goes in just before it
    const ground = (this.fireLayer = this.add.container(0, 0));
    this.children.moveBelow(ground, this.unitLayer);
    const top = (this.fireTop = this.add.container(0, 0).setDepth(45)); // over them
    const flame = (into: Phaser.GameObjects.Container, x: number, y: number, size: number) => {
      const f = this.add.container(x, y);
      f.add(this.add.triangle(0, 0, -size * 0.55, 0, size * 0.55, 0, 0, -size * 1.5, 0xd9480f, 0.9));
      f.add(this.add.triangle(0, 0, -size * 0.35, 0, size * 0.35, 0, 0, -size, 0xffb347, 0.95));
      f.add(this.add.triangle(0, 0, -size * 0.15, 0, size * 0.15, 0, 0, -size * 0.5, 0xfff3b0, 1));
      this.tweens.add({ targets: f, scaleY: { from: 0.8, to: 1.15 }, scaleX: { from: 1.05, to: 0.9 }, duration: 160 + Math.random() * 160, yoyo: true, repeat: -1, delay: Math.random() * 200 });
      into.add(f);
    };
    const art = crabAnims(this);
    for (const t of fires) {
      // a unit hides what burns behind it, so there is a fire in front of it too
      const on = unitAt(this.state, t.x, t.y);
      const view = on && this.views.get(on.id);
      const near = view && flameSprite(this, FLAME_IN_FRONT, 0, 0);
      if (near) putInFront(view, near);
      ground.add(this.add.rectangle(centerX(t.x), centerY(t.y), TILE, TILE, 0xd9480f, 0.12 + 0.05 * t.turns));
      if (t.on && hasEffects(this)) {
        for (const f of flamesOn(t.on)) {
          const s = flameSprite(this, f, centerX(t.x), centerY(t.y), flameSize(t.turns));
          if (s) ground.add(s);
        }
        continue;
      }
      if (art) {
        // the flames shrink as they burn down
        const s = this.add.sprite(centerX(t.x), centerY(t.y), CRAB_FX).setScale((TILE / 64) * (0.75 + 0.1 * t.turns)).play({ key: 'crab-fire', startFrame: Math.floor(Math.random() * 4) });
        ground.add(s);
        continue;
      }
      flame(ground, centerX(t.x) - TILE * 0.2, centerY(t.y) + TILE * 0.3, TILE * 0.22 + t.turns * 2);
      flame(ground, centerX(t.x) + TILE * 0.22, centerY(t.y) + TILE * 0.38, TILE * 0.16 + t.turns * 2);
    }
    // a little flame at the top-right corner of every counter that is on fire
    for (const u of burning) {
      if (art) top.add(this.add.sprite(centerX(u.x) + TILE * 0.3, centerY(u.y) - TILE * 0.15, CRAB_FX).setScale(TILE / 96).play({ key: 'crab-flame', startFrame: Math.floor(Math.random() * 2) }));
      else flame(top, centerX(u.x) + TILE * 0.3, centerY(u.y) - TILE * 0.05, TILE * 0.15);
    }
  }

  /** Fire after a unit moved or acted (engine/crab.ts fireTick): everyone it burned. */
  private async showBurns(burns: (Burn | Scorched)[]) {
    for (const b of burns) {
      this.popText(centerX(b.at.x), centerY(b.at.y) - 12, `-${b.damage} fire`, '#ff8c42');
      if (b.destroyed) playEffect(this, 'wreck', centerX(b.at.x), centerY(b.at.y));
    }
    if (burns.some((b) => b.destroyed)) sfx.play((s, t) => s.destroyed(t));
    if (!this.testing) await this.wait(350);
  }

  /** A crab rears back and breathes fire out of its front, filling a cone with flames. */
  private async animateBreath(c: Crab, br: NonNullable<CrabTurn['breath']>, was: Map<string, Point>) {
    const v = this.crabViews.get(c.id);
    if (v) {
      v.image.setFrame(CRAB_POSE.strike);
      if (br.dir.x) v.image.setFlipX(br.dir.x < 0); // facing the way it breathes
    }
    const mid = crabMiddle(c);
    const sx = centerX(mid.x) + br.dir.x * TILE * 1.6;
    const sy = centerY(mid.y) + br.dir.y * TILE * 1.6;
    this.popText(centerX(mid.x) - 50, centerY(mid.y) - 140, 'FIRE BREATH!', '#ff8c42');
    sfx.play((so, t) => so.cannon(t, 0.05));
    // a gush of fireballs, out to each tile in the cone, the near ones first
    const order = [...br.tiles].sort((a, b) => Math.hypot(centerX(a.x) - sx, centerY(a.y) - sy) - Math.hypot(centerX(b.x) - sx, centerY(b.y) - sy));
    await Promise.all(
      order.map((t, i) => {
        const ball = crabAnims(this)
          ? this.add.sprite(sx, sy, CRAB_FX).setDepth(58).setScale(TILE / 128).play({ key: 'crab-ball', startFrame: i % 2 })
          : this.add.circle(sx, sy, 7, i % 3 ? 0xff8c42 : 0xffe066, 0.95).setDepth(58);
        const grow = ball instanceof Phaser.GameObjects.Sprite ? (TILE / 64) * 1.3 : 2.2;
        return this.tween({ targets: ball, x: centerX(t.x), y: centerY(t.y), scale: grow, alpha: 0.35, duration: 380, delay: i * 14, ease: 'Quad.Out' }).then(() => ball.destroy());
      }),
    );
    for (const h of br.hits) {
      const at = was.get(h.unitId);
      if (!at) continue;
      this.popText(centerX(at.x), centerY(at.y) - 12, `-${h.damage} fire`, '#ff8c42');
      if (h.destroyed) playEffect(this, 'wreck', centerX(at.x), centerY(at.y));
    }
    if (v) v.image.setFrame(this.crabRest(c));
    this.drawFires();
    await this.wait(600);
  }

  /** A crab charges its eyes, crackling with lightning, then rakes two beams out along a line, hitting everything on it. */
  private async animateLaser(c: Crab, l: NonNullable<CrabTurn['laser']>, was: Map<string, Point>) {
    const v = this.crabViews.get(c.id);
    const mid = crabMiddle(c);
    const ex = centerX(mid.x);
    const w = CRAB_SIZE * TILE;
    const posed = this.textures.exists(CRAB_LASER_POSE);
    const zap = this.textures.exists(CRAB_ZAP); // blue energy; red lines drawn in code without it
    if (zap) this.textures.get(CRAB_ZAP).setFilter(Phaser.Textures.FilterMode.NEAREST);
    // its eyes: in the middle of its face in the laser pose, up on their stalks without it
    const ey = posed ? tileY(c.y) + w * 0.47 : centerY(mid.y) - TILE * 0.9;
    const eyes = posed ? [-w * 0.045, w * 0.045] : [-9, 9];
    const end = { x: centerX(l.end.x), y: centerY(l.end.y) };
    const angle = Math.atan2(end.y - ey, end.x - ex);
    const length = Math.hypot(end.x - ex, end.y - ey);
    if (v && end.x !== ex) v.image.setFlipX(end.x < ex);
    const lit: Phaser.GameObjects.GameObject[] = [];
    const zapAt = (frame: number, x: number, y: number, scale: number, depth = 61) => {
      const s = this.add.image(x, y, CRAB_ZAP, frame).setScale(scale).setDepth(depth).setBlendMode(Phaser.BlendModes.ADD);
      lit.push(s);
      return s;
    };

    // it rears up crackling with lightning, and says so
    if (v && posed) v.image.setTexture(CRAB_LASER_POSE).setScale((w / CRAB_FRAME) * LASER_POSE_SCALE);
    const charging = pick(CRAB_CHARGING);
    const reading = Math.max(0, charging.length - 24) * 35; // a long one takes longer to read
    const over = Math.max(tileY(c.y) - 26, MAP_Y + 42); // over its head, but never up on its bar
    this.popText(ex, over, charging, '#7fd8ff', 1000 + reading);
    sfx.speak(charging, CRAB_VOICE);
    this.shake(800, 0.004);
    let glow: Phaser.GameObjects.GameObject[];
    if (zap) {
      // bolts flicker over its shell, and its eyes swell with light
      const flicker = this.time.addEvent({
        delay: 90,
        repeat: 8 + Math.floor(reading / 90),
        callback: () => {
          const frame = [ZAP.bolt, ZAP.lightning, ZAP.crackle, ZAP.spark][Math.floor(Math.random() * 4)];
          const s = zapAt(frame, tileX(c.x) + Math.random() * w, tileY(c.y) + w * (0.2 + Math.random() * 0.7), (TILE / 64) * (0.8 + Math.random() * 0.8), 6).setRotation(Math.random() * Math.PI * 2);
          this.tweens.add({ targets: s, alpha: 0, duration: 260, onComplete: () => s.destroy() });
        },
      });
      glow = eyes.map((dx) => zapAt(ZAP.star, ex + dx, ey, 0.05));
      await this.tween({ targets: glow, scale: TILE / 80, rotation: Math.PI, duration: 800 + reading, ease: 'Quad.In' });
      flicker.remove();
    } else {
      glow = eyes.map((dx) => this.add.circle(ex + dx, ey, 4, 0xff2a2a).setDepth(61));
      await this.tween({ targets: glow, scale: 2.4, duration: 350, yoyo: true, repeat: 1 });
    }

    // and fires
    const firing = pick(CRAB_FIRING);
    this.popText(ex, over + 30, firing, zap ? '#bfefff' : '#ff4d4d');
    sfx.speak(firing, CRAB_VOICE);
    sfx.play((so, t) => so.laser(t, 0.6));
    if (zap) for (const dx of eyes) zapAt(ZAP.burst, ex + dx, ey, TILE / 64);
    const beams = zap ? eyes.map((dx) => zapAt(ZAP.beam, ex + dx, ey, 1, 60).setOrigin(0, 0.5).setRotation(angle).setScale(0.01, TILE / 40)) : [];
    const tip = zap ? zapAt(ZAP.star, ex, ey, TILE / 64, 62) : null;
    const beam = this.add.graphics().setDepth(60);
    const hitAt = l.tiles.map((t) => ({ t, k: Math.hypot(centerX(t.x) - ex, centerY(t.y) - ey) / Math.max(1, length) }));
    const shown = new Set<string>();
    await this.tween({
      targets: beam,
      duration: 600,
      onUpdate: (tw: Phaser.Tweens.Tween) => {
        const k = tw.progress;
        const px = ex + (end.x - ex) * k;
        const py = ey + (end.y - ey) * k;
        beam.clear();
        if (zap) {
          // the beams stretch out to the tip, shimmering
          beams.forEach((b) => b.setScale(Math.max(0.01, (length * k) / 64), (TILE / 40) * (0.85 + Math.random() * 0.3)));
          tip?.setPosition(px, py).setRotation(k * 8);
        } else {
          for (const dx of eyes) {
            beam.lineStyle(7, 0xff2a2a, 0.45).lineBetween(ex + dx, ey, px, py);
            beam.lineStyle(2.5, 0xfff0f0, 1).lineBetween(ex + dx, ey, px, py);
          }
          beam.fillStyle(0xffe0e0, 0.9).fillCircle(px, py, 6 + Math.random() * 4);
        }
        // each unit pops as the beam reaches it
        for (const h of l.hits) {
          const at = was.get(h.unitId);
          if (!at || shown.has(h.unitId)) continue;
          const mine = hitAt.find((p) => p.t.x === at.x && p.t.y === at.y);
          if (mine && mine.k <= k) {
            shown.add(h.unitId);
            this.popText(centerX(at.x), centerY(at.y) - 12, `-${h.damage}`, zap ? '#7fd8ff' : '#ff4d4d');
            if (zap) {
              const s = this.add.image(centerX(at.x), centerY(at.y), CRAB_ZAP, ZAP.blast).setScale(TILE / 80).setDepth(62).setBlendMode(Phaser.BlendModes.ADD);
              this.tweens.add({ targets: s, scale: TILE / 48, alpha: 0, duration: 450, onComplete: () => s.destroy() });
            } else this.crabFx('crab-impact', centerX(at.x), centerY(at.y), TILE / 48);
            if (h.destroyed) playEffect(this, 'wreck', centerX(at.x), centerY(at.y));
          }
        }
      },
      alpha: 1,
    });
    // a ring of light where it ends
    if (zap) {
      const ring = this.add.image(end.x, end.y, CRAB_ZAP, ZAP.ring).setScale(TILE / 96).setDepth(62).setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({ targets: ring, scale: TILE / 32, alpha: 0, duration: 500, onComplete: () => ring.destroy() });
    } else this.crabFx('crab-impact', end.x, end.y, TILE / 48);
    await this.wait(150);
    beam.destroy();
    glow.forEach((g) => g.destroy());
    for (const o of lit) if (o.active) this.tweens.add({ targets: o, alpha: 0, duration: 200, onComplete: () => o.destroy() });
    if (v) v.image.setTexture(CRAB_KEY, this.crabRest(c)).setScale(w / CRAB_FRAME);
    await this.wait(400);
  }

  private wait(ms: number): Promise<void> {
    return new Promise((r) => this.time.delayedCall(ms, () => r()));
  }

  /** Wait this long, or until a click, a tap or the space bar: for what the player may have read already. Without an end, it waits for one of those. */
  private bannerUp = false;
  private waitOrGoOn(ms: number): Promise<void> {
    this.bannerUp = true;
    return new Promise((r) => {
      const keys = this.input.keyboard;
      const timer = isFinite(ms) ? this.time.delayedCall(ms, () => end()) : null;
      const end = () => {
        timer?.remove();
        this.input.off('pointerdown', end);
        keys?.off('keydown-SPACE', end);
        this.time.delayedCall(0, () => (this.bannerUp = false)); // not yet: the same key press may still get to whatever else it does
        r();
      };
      this.input.on('pointerdown', end);
      keys?.on('keydown-SPACE', end);
    });
  }

  private tween(cfg: Phaser.Types.Tweens.TweenBuilderConfig): Promise<void> {
    return new Promise((r) => {
      this.tweens.add({ ...cfg, onComplete: () => r() });
    });
  }
}
