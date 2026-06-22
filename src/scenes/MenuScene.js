import Phaser from 'phaser';
import { COLORS, HEX, ANIM } from '../config/gameConfig.js';
import LevelManager from '../engine/LevelManager.js';
import { createAmbientParticles } from '../ui/ParticleEffects.js';
import { createRankMeter } from '../ui/RankMeter.js';
import { addBackground, glossyButton, drawVehicle } from '../ui/Theme.js';

export default class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
  }

  create() {
    const { width, height } = this.cameras.main;
    const cx = width / 2;

    // Bright sky background + drifting clouds
    addBackground(this, { cloudCount: 5 });

    const levelManager = new LevelManager();

    // Ambient floating motes
    createAmbientParticles(this, width, height, 18);

    // Animated car driving across bottom
    this.createDrivingCar(width, height);

    // Title
    const title = this.add.text(cx, height * 0.13, 'GRIDLOCK\nGETAWAY', {
      fontSize: Math.min(width * 0.12, 56) + 'px',
      fontFamily: 'Arial Black, Arial, sans-serif',
      fontStyle: 'bold',
      color: HEX.player,
      align: 'center',
      stroke: '#ffffff',
      strokeThickness: 6
    }).setOrigin(0.5);
    title.setShadow(0, 4, '#1c4a6e55', 6);

    // Subtle title animation
    this.tweens.add({
      targets: title,
      y: title.y - 5,
      duration: 2000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Subtitle
    this.add.text(cx, height * 0.25, 'Clear the path. Escape the grid.', {
      fontSize: Math.min(width * 0.04, 16) + 'px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: HEX.text,
      align: 'center'
    }).setOrigin(0.5);

    // Player rank meter — ALWAYS visible to every user (new players see Rookie).
    const meterY = height * 0.33;
    createRankMeter(this, cx, meterY, {
      width: Math.min(width * 0.84, 330),
      levelManager,
      animate: true,
    });

    // Tap-to-view hint for the leaderboard / full rank breakdown
    this.add.text(cx, meterY + 50, 'Tap LEADERBOARD for full rankings', {
      fontSize: '10px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: HEX.textSecondary
    }).setOrigin(0.5);

    // Menu buttons
    const buttonStartY = height * 0.46;
    const buttonGap = height * 0.085;
    const buttonWidth = Math.min(width * 0.7, 280);
    const buttonHeight = 52;

    const buttons = [
      { text: 'PLAY', icon: '\u25B6', color: COLORS.buttonPrimary, scene: 'GameScene', data: { level: this.getNextLevel(levelManager) } },
      { text: 'LEVEL SELECT', icon: '\u25A6', color: COLORS.buttonSecondary, scene: 'LevelSelectScene' },
      { text: 'DAILY CHALLENGE', icon: '\u2691', color: 0xff9f43, scene: null },
      { text: 'LEADERBOARD', icon: '\u2605', color: 0x6c5ce7, scene: 'LeaderboardScene' },
      { text: 'SETTINGS', icon: '\u2699', color: 0x607d9b, scene: 'SettingsScene' },
    ];

    buttons.forEach((btn, i) => {
      const y = buttonStartY + i * buttonGap;
      const container = glossyButton(this, cx, y, buttonWidth, buttonHeight, btn.text, btn.color, () => {
        if (btn.scene) {
          this.cameras.main.fadeOut(ANIM.menuTransition);
          this.time.delayedCall(ANIM.menuTransition, () => {
            this.scene.start(btn.scene, btn.data || {});
          });
        } else {
          // Daily Challenge placeholder - show coming soon
          this.showComingSoon(cx, y);
        }
      }, { icon: btn.icon, fontSize: 18 });

      // Entrance animation
      container.setAlpha(0);
      container.y += 20;
      this.tweens.add({
        targets: container,
        alpha: 1,
        y: y,
        duration: 350,
        delay: 200 + i * 70,
        ease: 'Back.easeOut'
      });
    });

    // Version text
    this.add.text(cx, height - 25, 'v1.0.0', {
      fontSize: '11px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: HEX.textSecondary
    }).setOrigin(0.5);

    // Fade in
    this.cameras.main.fadeIn(ANIM.menuTransition);
  }

  createDrivingCar(width, height) {
    const carY = height - 56;
    const carContainer = this.add.container(-60, carY);

    // Glossy cartoon hero car, consistent with the in-game pieces
    drawVehicle(this, carContainer, {
      w: 64, h: 30, orientation: 'horizontal', color: COLORS.playerCar, isPlayer: false,
    });
    // little wheels under the body
    const wheels = this.add.graphics();
    wheels.fillStyle(0x2b2b2b, 1);
    wheels.fillRoundedRect(-22, 12, 14, 7, 3);
    wheels.fillRoundedRect(8, 12, 14, 7, 3);
    carContainer.add(wheels);

    // Animate car driving across
    this.tweens.add({
      targets: carContainer,
      x: width + 60,
      duration: 8000,
      repeat: -1,
      ease: 'Linear',
      onRepeat: () => {
        carContainer.x = -60;
      }
    });
  }

  showComingSoon(cx, y) {
    const text = this.add.text(cx, y - 40, 'Coming Soon!', {
      fontSize: '14px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: HEX.secondary
    }).setOrigin(0.5).setAlpha(1);
    text.setShadow(0, 1, '#ffffff', 2);

    this.tweens.add({
      targets: text,
      alpha: 0,
      y: y - 60,
      duration: 1200,
      ease: 'Power2',
      onComplete: () => text.destroy()
    });
  }

  getNextLevel(levelManager) {
    for (let i = 1; i <= levelManager.getTotalLevels(); i++) {
      const progress = levelManager.getLevelProgress(i);
      if (!progress || !progress.completed) return i;
    }
    return 1;
  }
}
