// What a player can do with a key in this game, and the standard keys and controller buttons.
import { defineActions, type Action, type Place } from './controls';

const ALL: Place[] = ['menus', 'battle', 'replay'];

/** In the order of the window for the controls, by heading. */
export const ACTIONS: readonly (Action & { group: string })[] = [
  { group: 'Everywhere', id: 'click', name: 'Click', keys: [], button: 'Pad A', places: ALL },
  { group: 'Everywhere', id: 'next', name: 'Go on: skip dialog, next unit, end turn', keys: ['Space', 'Enter'], button: 'Pad Menu', places: ['menus', 'battle'] },
  { group: 'Everywhere', id: 'back', name: 'Back, cancel', keys: ['Escape'], button: 'Pad B', places: ALL },
  { group: 'Everywhere', id: 'music', name: 'Music on or off', keys: ['M'], places: ALL },
  { group: 'Everywhere', id: 'sounds', name: 'Sounds on or off', keys: ['S'], places: ALL },
  { group: 'Battle', id: 'endTurn', name: 'End the turn', keys: ['E'], button: 'Pad Y', places: ['battle'] },
  { group: 'Battle', id: 'undo', name: 'Undo', keys: ['U'], button: 'Pad X', places: ['battle'] },
  { group: 'Battle', id: 'previousUnit', name: 'Previous unit', keys: ['ArrowLeft'], button: 'Pad LB', places: ['battle'] },
  { group: 'Battle', id: 'nextUnit', name: 'Next unit', keys: ['ArrowRight', 'Tab'], button: 'Pad RB', places: ['battle'] },
  { group: 'Battle', id: 'threats', name: 'What the enemy can reach', keys: ['T'], button: 'Pad LS', places: ['battle'] },
  { group: 'Battle', id: 'reach', name: 'What one unit can reach', keys: ['Y'], places: ['battle'] },
  { group: 'Battle', id: 'orders', name: 'Read the orders again', keys: ['I'], places: ['battle'] },
  { group: 'Battle', id: 'voices', name: 'Change the voices', keys: ['V'], places: ['battle', 'replay'] },
  // The orders of a unit, by the names in its menu (orderMenu.ts). They work in the menu, and on a selected unit without it.
  { group: 'Orders', id: 'orderWait', name: 'Wait', keys: ['1', 'W'], places: ['battle'] },
  { group: 'Orders', id: 'orderGuard', name: 'Guard', keys: ['2', 'G'], places: ['battle'] },
  { group: 'Orders', id: 'orderAttack', name: 'Attack', keys: ['3', 'A'], places: ['battle'] },
  { group: 'Orders', id: 'orderCapture', name: 'Capture', keys: ['4', 'C'], places: ['battle'] },
  { group: 'Orders', id: 'orderFace', name: 'Face', keys: ['5', 'F'], places: ['battle'] },
  { group: 'Orders', id: 'orderMove', name: 'Move, for a group', keys: ['.'], places: ['battle'] },
  { group: 'Orders', id: 'orderMarch', name: 'March', keys: ['6'], places: ['battle'] },
  { group: 'Orders', id: 'orderAttackMove', name: 'Attack move', keys: ['-'], places: ['battle'] },
  { group: 'Orders', id: 'orderShoot', name: 'Ranged attack, for a group', keys: ['='], places: ['battle'] },
  { group: 'Orders', id: 'orderVia', name: 'Go via here', keys: ['7'], places: ['battle'] },
  { group: 'Orders', id: 'orderFerry', name: 'Take ferry', keys: ['8'], places: ['battle'] },
  { group: 'Orders', id: 'orderRide', name: 'Dismount, mount up', keys: ['9', 'H'], places: ['battle'] },
  { group: 'Orders', id: 'orderCrab', name: 'Strike crab', keys: ['0'], places: ['battle'] },
  { group: 'Orders', id: 'orderDig', name: 'Dig in', keys: ['D'], places: ['battle'] },
  { group: 'Orders', id: 'orderPit', name: 'Dig rifle pits', keys: ['P'], places: ['battle'] },
  { group: 'Orders', id: 'orderBridge', name: 'Lay bridge', keys: ['B'], places: ['battle'] },
  { group: 'Orders', id: 'orderBurn', name: 'Burn bridge', keys: ['N'], places: ['battle'] },
  { group: 'Orders', id: 'orderSpike', name: 'Spiked Logs', keys: ['L'], places: ['battle'] },
  { group: 'Orders', id: 'orderClear', name: 'Clear logs', keys: ['K'], places: ['battle'] },
  { group: 'Orders', id: 'orderDouse', name: 'Put out fire', keys: ['O'], places: ['battle'] },
  { group: 'Orders', id: 'orderTend', name: 'Tend wounded', keys: ['R'], places: ['battle'] },
  { group: 'Orders', id: 'orderMine', name: 'Fire mine', keys: ['X'], places: ['battle'] },
  { group: 'Orders', id: 'orderLand', name: 'Land troops', keys: ['Z'], places: ['battle'] },
  { group: 'Orders', id: 'orderRelieve', name: 'Relieve', keys: ['Q'], places: ['battle'] },
  { group: 'Orders', id: 'orderGive', name: 'Give ground', keys: ['J'], places: ['battle'] },
  // which way to face, once Face is chosen: nothing else has keys then, so they can be the arrows
  { group: 'Orders', id: 'faceNorth', name: 'Face north', keys: ['ArrowUp'], places: ['facing'] },
  { group: 'Orders', id: 'faceEast', name: 'Face east', keys: ['ArrowRight'], places: ['facing'] },
  { group: 'Orders', id: 'faceSouth', name: 'Face south', keys: ['ArrowDown'], places: ['facing'] },
  { group: 'Orders', id: 'faceWest', name: 'Face west', keys: ['ArrowLeft'], places: ['facing'] },
  { group: 'Replay', id: 'pause', name: 'Pause or play', keys: ['Space'], button: 'Pad Menu', places: ['replay'] },
  { group: 'Replay', id: 'skipLine', name: 'Skip a line of dialog', keys: ['Enter'], button: 'Pad X', places: ['replay'] },
  { group: 'Menus', id: 'left', name: 'Left', keys: ['ArrowLeft'], button: 'Pad LT', places: ['menus'] },
  { group: 'Menus', id: 'right', name: 'Right', keys: ['ArrowRight'], button: 'Pad RT', places: ['menus'] },
  { group: 'Menus', id: 'up', name: 'Up', keys: ['ArrowUp'], places: ['menus'] },
  { group: 'Menus', id: 'down', name: 'Down', keys: ['ArrowDown'], places: ['menus'] },
  { group: 'Menus', id: 'pageUp', name: 'A page up', keys: ['PageUp'], button: 'Pad LB', places: ['menus'] },
  { group: 'Menus', id: 'pageDown', name: 'A page down', keys: ['PageDown'], button: 'Pad RB', places: ['menus'] },
  { group: 'Menus', id: 'first', name: 'To the first', keys: ['Home'], places: ['menus'] },
  { group: 'Menus', id: 'last', name: 'To the last', keys: ['End'], places: ['menus'] },
];

defineActions(ACTIONS);
