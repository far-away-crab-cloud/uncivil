// New Changes: whoever has played before is told once of the big changes since. Like the list of changes it is a web page box over the game.

import { boxLook } from './boxLook';
import { allTold, gameNews } from '../campaign';

const CSS = `
#rule-news { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: center; justify-content: center;
  background: rgba(0,0,0,.55); font-family: VT323, Georgia, serif; color: #101c44; }
#rule-news .box { width: min(620px, 94vw); max-height: 94vh; display: flex; flex-direction: column; padding: 16px 22px; box-sizing: border-box; }
#rule-news h2 { margin: 0 0 8px; font-size: 34px; line-height: 1; color: #1d4aa8; font-weight: normal; }
#rule-news p { margin: 0 0 10px; font-size: 20px; line-height: 1.15; }
#rule-news .body { margin-bottom: 10px; padding-right: 8px;
  flex: 0 1 auto; min-height: 60px; overflow-y: auto; overscroll-behavior: contain; outline: none; scrollbar-color: #2f4f9e #c9d7f5; }
#rule-news b { color: #1d4aa8; font-weight: normal; font-size: 24px; display: block; }
#rule-news .buttons { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 10px; }
#rule-news button { font: 26px VT323, Georgia, serif; min-height: 46px; padding: 4px 26px; cursor: pointer; }
@media (max-height: 420px) { #rule-news .box { width: 96vw; max-width: 740px; padding: 6px 14px; } #rule-news h2 { font-size: 26px; margin-bottom: 4px; }
  #rule-news p { font-size: 17px; line-height: 1.05; margin-bottom: 5px; }
  #rule-news b { font-size: 19px; line-height: 1.05; } #rule-news button { font-size: 22px; min-height: 42px; } }
${boxLook('#rule-news .box', '.yes')}`;

/** Open the box if there is anything to tell. `onOpen` and `onClose` take the input from the game and give it back. */
export function tellRuleNews(onOpen: () => void, onClose: () => void) {
  if (document.getElementById('rule-news')) return;
  const news = gameNews();
  if (!news.length) return;
  if (!document.getElementById('rule-news-css')) {
    const style = document.createElement('style');
    style.id = 'rule-news-css';
    style.textContent = CSS;
    document.head.append(style);
  }
  const add = <K extends keyof HTMLElementTagNameMap>(to: HTMLElement, tag: K, text = '', cls = ''): HTMLElementTagNameMap[K] => {
    const e = document.createElement(tag);
    e.textContent = text;
    e.className = cls;
    to.append(e);
    return e;
  };
  const root = document.createElement('div');
  root.id = 'rule-news';
  const box = add(root, 'div', '', 'box');
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'New Changes');
  add(box, 'h2', 'New Changes');
  // all of it scrolls, so that the buttons are in reach on any screen
  const body = add(box, 'div', '', 'body');
  body.tabIndex = 0; // so that the arrow keys can scroll it
  for (const c of [...news].reverse()) {
    add(body, 'b', c.name);
    for (const part of c.text.split('\n')) add(body, 'p', part); // a long one comes in paragraphs
  }
  const buttons = add(box, 'div', '', 'buttons');

  const close = () => {
    allTold();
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
  const yes = add(buttons, 'button', 'OK', 'yes');
  yes.addEventListener('click', close);
  onOpen();
  document.body.append(root);
  yes.focus({ preventScroll: true });
}
