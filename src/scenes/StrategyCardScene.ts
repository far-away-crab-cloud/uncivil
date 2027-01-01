import * as Phaser from 'phaser';
import { STRATEGIES } from '../engine/strategies';
import { STRATEGY_FILMS } from '../ui/strategyFilms';
import { loadStage, playStrategy, STAGE } from '../ui/strategyStage';
import { STRATEGY_TIPS } from '../ui/strategyTips';
import { GAME_H, GAME_W, INK, lettering } from '../ui/theme';
import { dialogPanel, makeButton, plaque } from '../ui/widgets';

/** One strategy's page from the Strategies screen, over the battle. A scene of its own, because the battle's clock stands still under it and the page plays the strategy out. */
export class StrategyCardScene extends Phaser.Scene {
  constructor() {
    super('strategyCard');
  }

  create({ id, close }: { id: string; close: () => void }) {
    const [w, h] = [800, 620];
    const [x, y] = [(GAME_W - w) / 2, (GAME_H - h) / 2 + 8];
    this.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 0.55).setOrigin(0).setInteractive().on('pointerdown', close);
    dialogPanel(this, x, y, w, h);
    // over the box itself a click does nothing
    this.add.zone(x, y, w, h).setOrigin(0).setInteractive();
    const name = STRATEGIES.find((s) => s.id === id)!.name;
    plaque(this, GAME_W / 2, y, name.charAt(0).toUpperCase() + name.slice(1), 'brown', { size: 26, centered: true });
    this.add.text(x + 40, y + 40, STRATEGY_TIPS[id], { ...lettering(17), color: INK, lineSpacing: 3 }).setWordWrapWidth(w - 80);
    makeButton(this, GAME_W / 2 - 100, y + h - 58, 200, 44, 'Close', close, { fontSize: 18 });
    const [top, foot] = [y + 92, y + h - 70];
    const scale = Math.min((w - 80) / (STAGE.w + 4), (foot - top) / (STAGE.h + 4));
    void loadStage(this).then(() => {
      if (this.scene.isActive()) playStrategy(this, STRATEGY_FILMS[id]).setPosition(GAME_W / 2, Math.round((top + foot) / 2)).setScale(scale);
    });
  }
}
