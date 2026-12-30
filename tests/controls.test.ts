// The keys that the player can set (src/ui/controls.ts), and this game's own list (src/ui/actions.ts).
import { beforeEach, describe, expect, it } from 'vitest';
import { WORK_LABEL } from '../src/engine/works';
import { ACTIONS } from '../src/ui/actions';
import { actionsOf, keyFor, keyOf, keysOf, PAD_SLOT, readKeys, resetKeys, setKey, setPadInUse, takenBy, withKeys } from '../src/ui/controls';
import { FACE_ACTIONS, ORDER_ACTIONS, orderAction } from '../src/ui/orderMenu';
import { leap, stickSpeed } from '../src/ui/gamepadMoves';

beforeEach(resetKeys);
const press = (key: string, more = {}) => keyOf({ key, code: '', ctrlKey: false, altKey: false, metaKey: false, ...more });

describe('the keys', () => {
  it('are the standard ones at first, and none has two meanings in one place', () => {
    expect(keysOf('next')).toEqual(['Space', 'Enter', 'Pad Menu']);
    expect(keysOf('endTurn')).toEqual(['E', '', 'Pad Y']);
    for (const a of ACTIONS) for (const k of [...a.keys, ...(a.button ? [a.button] : [])]) expect(takenBy(a.id, k), `${a.id} and ${k}`).toEqual([]);
  });

  it('can be changed, taken away and put back', () => {
    expect(setKey('endTurn', 0, 'F7')).toEqual([]);
    setKey('endTurn', 1, 'T');
    expect(keysOf('endTurn')).toEqual(['F7', 'T', 'Pad Y']);
    setKey('endTurn', 0, '');
    expect(keyFor('endTurn')).toBe('T');
    resetKeys();
    expect(keysOf('endTurn')).toEqual(['E', '', 'Pad Y']);
  });

  it('are taken from an action that works in the same place, but not from one that never meets it', () => {
    expect(setKey('endTurn', 0, 'U').map((a) => a.id)).toEqual(['undo']);
    expect(keysOf('undo')).toEqual(['', '', 'Pad X']);
    expect(keyFor('undo')).toBe('no key');
    // the arrows choose a unit in a battle, and move through lists elsewhere
    expect(setKey('undo', 0, 'ArrowUp')).toEqual([]);
    expect(keysOf('up')).toEqual(['ArrowUp', '', '']);
  });

  it('are never the same twice for one action', () => {
    setKey('next', 0, 'Enter');
    expect(keysOf('next')).toEqual(['Enter', '', 'Pad Menu']);
  });

  it('go by the letter, whatever the case or the alphabet, and leave shortcuts of the browser alone', () => {
    expect(press('e')).toBe('E');
    expect(press('E')).toBe('E');
    expect(press(' ')).toBe('Space');
    expect(press('у', { code: 'KeyE' })).toBe('E');
    expect(press('s', { ctrlKey: true })).toBe('');
    expect(press('Shift')).toBe('');
  });

  it('are named in texts as the player set them', () => {
    expect(withKeys('{back}: back, {endTurn}: end, {previousUnit}, {else}')).toBe('Esc: back, E: end, Left, {else}');
    setKey('endTurn', 0, 'F2');
    expect(withKeys('End turn anyway ({endTurn})')).toBe('End turn anyway (F2)');
  });

  it('leave out what does not belong in what was stored', () => {
    expect([...readKeys('{"endTurn":["X",""],"gone":["Y"],"undo":"Z","back":[1],"next":["A","B","C","D"]}', ACTIONS)]).toEqual([['endTurn', ['X', '']]]);
    for (const bad of [null, '', '{', '[]', 'null', '7']) expect(readKeys(bad, ACTIONS).size).toBe(0);
  });
});

describe('a controller', () => {
  it('has buttons that depend on the place, and can be changed like keys', () => {
    expect(actionsOf('Pad X', 'battle')).toEqual(['undo']);
    expect(actionsOf('Pad X', 'replay')).toEqual(['skipLine']);
    expect(setKey('endTurn', PAD_SLOT, 'Pad X').map((a) => a.id)).toEqual(['undo']);
    expect(actionsOf('Pad X', 'battle')).toEqual(['endTurn']);
    expect(actionsOf('Pad Y', 'battle')).toEqual([]);
  });

  it('is named in the texts while it is in use, by what its buttons say', () => {
    setPadInUse(true, 'Xbox Wireless Controller');
    expect(withKeys('{endTurn}: end turn, {voices}: voices')).toBe('Y: end turn, V: voices');
    setPadInUse(false);
    setPadInUse(true, 'DualSense Wireless Controller (Vendor: 054c)');
    expect(keyFor('endTurn')).toBe('Triangle');
    setPadInUse(false);
    expect(keyFor('endTurn')).toBe('E');
  });

  it('leaves the pointer alone when its stick is at rest, and moves it slowly for a small push', () => {
    expect(stickSpeed(0.1, -0.12)).toEqual([0, 0]);
    const [slow] = stickSpeed(0.4, 0);
    const [fast, aside] = stickSpeed(1, 0);
    expect(slow).toBeGreaterThan(0);
    expect(slow).toBeLessThan(fast / 5);
    expect(aside).toBe(0);
    expect(Math.hypot(...stickSpeed(1, 1))).toBeCloseTo(fast);
  });

  it('leaps to what lies ahead, not to what is nearer but aside', () => {
    const spots = [{ x: 0, y: 0 }, { x: 30, y: 60 }, { x: 100, y: 5 }, { x: 0, y: 200 }];
    expect(leap(spots[0], spots, 1, 0)).toBe(spots[2]);
    expect(leap(spots[0], spots, 0, 1)).toBe(spots[1]);
    expect(leap(spots[0], spots, -1, 0)).toBeNull();
    // the main menu: from a button to the next in the row, not to the link under it; and what is aside when nothing is ahead
    const [button, next, link] = [{ x: 484, y: 590 }, { x: 795, y: 590 }, { x: 522, y: 675 }];
    expect(leap(button, [link, next], 1, 0)).toBe(next);
    expect(leap(button, [link], 1, 0)).toBe(link);
  });
});

describe('the key for reading the orders of the battle again', () => {
  it('is I at first, works in a battle only, and is not among the orders of a unit', () => {
    resetKeys();
    const orders = ACTIONS.find((a) => a.id === 'orders');
    expect(orders).toMatchObject({ group: 'Battle', places: ['battle'] });
    expect(keysOf('orders')).toEqual(['I', '', '']);
    expect(ACTIONS.filter((a) => a.id !== 'orders' && a.places.includes('battle') && a.keys.includes('I'))).toEqual([]);
  });

  it('has a neighbor for the reach of every unit, on Y, beside T for the enemy\'s alone', () => {
    resetKeys();
    expect(ACTIONS.find((a) => a.id === 'reach')).toMatchObject({ group: 'Battle', places: ['battle'] });
    expect(keysOf('reach')).toEqual(['Y', '', '']);
    expect(keysOf('threats')[0]).toBe('T');
    expect(ACTIONS.filter((a) => a.id !== 'reach' && a.places.includes('battle') && a.keys.includes('Y'))).toEqual([]);
  });
});

describe('the keys of the orders', () => {
  const MENU = ['Attack', 'Strike crab', 'Crab (640)', 'Capture', 'March', 'Take ferry', 'Wait', 'Guard', 'Face', 'Go via here', 'Cancel', 'Face north', 'Face east', 'Face south', 'Face west', ...Object.values(WORK_LABEL)];

  it('has an action for everything a menu of orders can offer, and the player can set its keys', () => {
    resetKeys();
    for (const label of MENU) {
      const id = orderAction(label);
      expect(ACTIONS.find((a) => a.id === id), label).toBeDefined();
    }
    expect(orderAction('Cancel')).toBe('back');
    for (const id of [...ORDER_ACTIONS, ...FACE_ACTIONS]) expect(ACTIONS.find((a) => a.id === id)?.group, id).toBe('Orders');
    expect(ACTIONS.filter((a) => a.group === 'Orders').map((a) => a.id).sort()).toEqual([...new Set([...ORDER_ACTIONS, ...FACE_ACTIONS])].sort());
  });

  it('are 1 for Wait and 2 for Guard at first, each with a letter too, and the arrows say which way to face', () => {
    resetKeys();
    expect([keysOf('orderWait'), keysOf('orderGuard'), keysOf('orderAttack'), keysOf('orderCapture'), keysOf('orderFace')]).toEqual([
      ['1', 'W', ''],
      ['2', 'G', ''],
      ['3', 'A', ''],
      ['4', 'C', ''],
      ['5', 'F', ''],
    ]);
    expect(FACE_ACTIONS.map((id) => keysOf(id)[0])).toEqual(['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft']);
    // the arrows that say which way to face are the ones that go from unit to unit: the two never meet
    expect(takenBy('faceWest', 'ArrowLeft')).toEqual([]);
    expect(keyFor('orderWait')).toBe('1');
  });

  it('take a key from another order or from an action of the battle, which then has none', () => {
    resetKeys();
    expect(setKey('orderWait', 0, 'E').map((a) => a.id)).toEqual(['endTurn']);
    expect(setKey('orderGuard', 0, 'W').map((a) => a.id)).toEqual(['orderWait']);
    expect([keysOf('orderWait'), keysOf('orderGuard').slice(0, 2), keysOf('endTurn')[0]]).toEqual([['E', '', ''], ['W', 'G'], '']);
    resetKeys();
  });

  it('gives getting off the horses and back on them one key', () => {
    expect([orderAction(WORK_LABEL.dismount), orderAction(WORK_LABEL.mount)]).toEqual(['orderRide', 'orderRide']);
  });
});
