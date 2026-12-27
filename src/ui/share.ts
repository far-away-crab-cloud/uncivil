// Share: a box with the game's address as a QR code, to point a phone at, and as words, to copy or send.
// Like the list of changes it is a web page box over the game.

import { boxLook } from './boxLook';
import { qrCode } from './qr';

const CSS = `
#share { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: center; justify-content: center;
  background: rgba(0,0,0,.55); font-family: VT323, Georgia, serif; color: #101c44; }
#share .box { width: min(460px, 94vw); max-height: 94vh; display: flex; flex-direction: column; align-items: center; padding: 14px 20px; box-sizing: border-box; }
#share h2 { margin: 0 0 4px; align-self: flex-start; font-size: 34px; line-height: 1; color: #1d4aa8; font-weight: normal; }
#share p { margin: 0 0 10px; align-self: flex-start; font-size: 20px; line-height: 1.1; }
#share canvas { width: min(296px, 70vw, 46vh); height: auto; aspect-ratio: 1; image-rendering: pixelated; border: 2px solid #8a97bd; flex: none; }
#share .address { margin: 10px 0 0; font-size: 22px; user-select: all; overflow-wrap: anywhere; text-align: center; }
#share .said { min-height: 20px; margin: 2px 0 0; font-size: 18px; color: #55607f; }
#share .row { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px 4px; margin-top: 6px; }
#share button { font: 22px VT323, Georgia, serif; padding: 4px 18px; cursor: pointer; }
@media (max-height: 420px) {
  #share .box { width: min(640px, 96vw); padding: 8px 14px; display: grid; grid-template-columns: auto 1fr; column-gap: 16px; align-items: center; justify-items: center; }
  #share h2 { font-size: 26px; grid-column: 2; align-self: end; justify-self: start; }
  #share p { grid-column: 2; font-size: 18px; justify-self: start; }
  #share canvas { grid-column: 1; grid-row: 1 / span 5; width: min(240px, 78vh); }
  #share .address, #share .said, #share .row { grid-column: 2; }
}
${boxLook('#share .box', '.close')}`;

/** Where the game lives: the address its page gives as its own, so that a copy on a test server still sends people to the real one. */
export const gameAddress = (page: { querySelector(selectors: string): { href?: string } | null }, here: string): string => page.querySelector('link[rel="canonical"]')?.href || here;

/** Draw a QR code on a canvas, one pixel a square, with the light edge it needs around it. */
function draw(canvas: HTMLCanvasElement, squares: boolean[][]) {
  const edge = 4;
  canvas.width = canvas.height = squares.length + edge * 2;
  const pen = canvas.getContext('2d')!;
  pen.fillStyle = '#ffffff';
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.fillStyle = '#101c44';
  squares.forEach((row, y) => row.forEach((dark, x) => dark && pen.fillRect(x + edge, y + edge, 1, 1)));
}

/** Open the box. `onClose` runs when it is shut, to give the game back its input. */
export function openShare(onClose: () => void): void {
  if (document.getElementById('share')) return;
  if (!document.getElementById('share-css')) {
    const style = document.createElement('style');
    style.id = 'share-css';
    style.textContent = CSS;
    document.head.append(style);
  }
  const address = gameAddress(document, `${location.origin}/`);
  const root = document.createElement('div');
  root.id = 'share';
  root.innerHTML = `
    <div class="box" role="dialog" aria-modal="true" aria-label="Share">
      <h2>Share</h2>
      <p>Point a phone's camera at the square, and the game opens there.</p>
      <canvas role="img"></canvas>
      <div class="address"></div>
      <div class="said" aria-live="polite"></div>
      <div class="row">
        <button type="button" class="copy">Copy the address</button>
        <button type="button" class="send">Send it</button>
        <button type="button" class="close">Close</button>
      </div>
    </div>`;
  const canvas = root.querySelector('canvas')!;
  canvas.setAttribute('aria-label', `QR code of ${address}`);
  draw(canvas, qrCode(address));
  const words = root.querySelector('.address')!;
  words.textContent = address.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const said = root.querySelector('.said')!;
  const copy = root.querySelector<HTMLButtonElement>('.copy')!;
  const send = root.querySelector<HTMLButtonElement>('.send')!;
  copy.addEventListener('click', () => {
    // where the browser will not copy, the address is marked, so that the player can
    const failed = () => {
      getSelection()?.selectAllChildren(words);
      said.textContent = 'Not copied: this browser will not allow it. The address is marked, to copy by hand.';
    };
    if (!navigator.clipboard) return failed();
    void navigator.clipboard.writeText(address).then(() => (said.textContent = 'Copied.'), failed);
  });
  // the phone's own list of ways to send something, where there is one
  if (typeof navigator.share !== 'function') send.remove();
  else send.addEventListener('click', () => void navigator.share({ title: document.title, url: address }).catch(() => {}));
  document.body.append(root);
  root.querySelector<HTMLButtonElement>('.close')!.focus();

  const close = () => {
    document.removeEventListener('keydown', onKey, true);
    root.remove();
    onClose();
  };
  // keys are for the box, not the game
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') close();
    e.stopPropagation();
  };
  document.addEventListener('keydown', onKey, true);
  root.addEventListener('keyup', (e) => e.stopPropagation());
  root.querySelector('.close')!.addEventListener('click', close);
  root.addEventListener('click', (e) => {
    if (e.target === root) close();
  });
}
