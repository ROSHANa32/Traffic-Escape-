import Phaser from 'phaser';
import { COLORS, ANIM } from '../config/gameConfig.js';
import LevelManager from '../engine/LevelManager.js';
import { createAmbientParticles } from '../ui/ParticleEffects.js';
import { createRankMeter } from '../ui/RankMeter.js';

export default class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
  }

  create() {
    const { width, height } = this.cameras.main;
    const cx = width / 2;
    this.cameras.main.setBackgroundColor(COLORS.background);

    const levelManager = new LevelManager();

    // Ambient floating particles
    createAmbientParticles(this, width, height, 25);

    // Animated car driving across bottom
    this.createDrivingCar(width, height);

    // Title
    const title = this.add.text(cx, height * 0.13, 'GRIDLOCK\nGETAWAY', {
      fontSize: Math.min(width * 0.12, 56) + 'px',
      fontFamily: 'Arial Black, Arial, sans-serif',
      fontStyle: 'bold',
      color: '#e94560',
      align: 'center',
      stroke: '#000000',
      strokeThickness: 4
    }).setOrigin(0.5);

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
      color: '#aaaaaa',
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
      color: '#6b7299'
    }).setOrigin(0.5);

    // Menu buttons
    const buttonStartY = height * 0.46;
    const buttonGap = height * 0.085;
    const buttonWidth = Math.min(width * 0.7, 280);
    const buttonHeight = 52;

    const buttons = [
      { text: 'PLAY', color: COLORS.buttonPrimary, scene: 'GameScene', data: { level: this.getNextLevel(levelManager) } },
      { text: 'LEVEL SELECT', color: COLORS.buttonSecondary, scene: 'LevelSelectScene' },
      { text: 'DAILY CHALLENGE', color: 0x0f5460, scene: null },
      { text: 'LEADERBOARD', color: 0x0f3460, scene: 'LeaderboardScene' },
      { text: 'SETTINGS', color: 0x2a2a4a, scene: 'SettingsScene' },
    ];

    buttons.forEach((btn, i) => {
      const y = buttonStartY + i * buttonGap;
      this.createButton(cx, y, buttonWidth, buttonHeight, btn.text, btn.color, () => {
        if (btn.scene) {
          this.cameras.main.fadeOut(ANIM.menuTransition);
          this.time.delayedCall(ANIM.menuTransition, () => {
            this.scene.start(btn.scene, btn.data || {});
          });
        } else {
          // Daily Challenge placeholder - show coming soon
          this.showComingSoon(cx, y);
        }
      }, btn.scene === null);
    });

    // Version text
    this.add.text(cx, height - 25, 'v1.0.0', {
      fontSize: '11px',
      fontFamily: 'Arial, sans-serif',
      color: '#444444'
    }).setOrigin(0.5);

    // Fade in
    this.cameras.main.fadeIn(ANIM.menuTransition);
  }

  createDrivingCar(width, height) {
    const carY = height - 60;
    const carContainer = this.add.container(-60, carY);

    // Car body
    const carBody = this.add.graphics();
    carBody.fillStyle(0xe94560, 1);
    carBody.fillRoundedRect(-25, -10, 50, 20, 6);
    // Roof
    carBody.fillStyle(0xcc3050, 1);
    carBody.fillRoundedRect(-15, -18, 30, 10, 4);
    // Wheels
    carBody.fillStyle(0x333333, 1);
    carBody.fillCircle(-15, 12, 6);
    carBody.fillCircle(15, 12, 6);
    // Headlight
    carBody.fillStyle(0xffd700, 1);
    carBody.fillCircle(25, -2, 3);

    carContainer.add(carBody);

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
      color: '#4ecdc4'
    }).setOrigin(0.5).setAlpha(1);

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

  createButton(x, y, width, height, text, color, callback, isDisabled = false) {
    const container = this.add.container(x, y);

    // Button shadow
    const shadow = this.add.graphics();
    shadow.fillStyle(0x000000, 0.35);
    shadow.fillRoundedRect(-width / 2, -height / 2 + 5, width, height, 14);

    // Glossy gradient button background
    const darker = Phaser.Display.Color.IntegerToColor(color).darken(22).color;
    const bg = this.add.graphics();
    bg.fillStyle(color, isDisabled ? 0.55 : 1);
    bg.fillRoundedRect(-width / 2, -height / 2, width, height, 14);
    bg.fillGradientStyle(color, color, darker, darker, isDisabled ? 0.55 : 1);
    bg.fillRoundedRect(-width / 2, -height / 2, width, height, 14);
    // top highlight gloss
    bg.fillStyle(0xffffff, isDisabled ? 0.05 : 0.16);
    bg.fillRoundedRect(-width / 2 + 4, -height / 2 + 4, width - 8, height * 0.42, 10);
    // crisp border
    bg.lineStyle(2, 0xffffff, isDisabled ? 0.06 : 0.18);
    bg.strokeRoundedRect(-width / 2, -height / 2, width, height, 14);

    // Button text
    const btnText = this.add.text(0, 0, text, {
      fontSize: '18px',
      fontFamily: 'Arial Black, Arial, sans-serif',
      fontStyle: 'bold',
      color: isDisabled ? '#9a9ab0' : '#ffffff'
    }).setOrigin(0.5);
    btnText.setShadow(0, 2, '#00000066', 2);

    container.add([shadow, bg, btnText]);
    container.setSize(width, height);
    container.setInteractive({ useHandCursor: true });

    container.on('pointerdown', () => {
      this.tweens.add({
        targets: container,
        scaleX: 0.95,
        scaleY: 0.95,
        duration: ANIM.buttonPress,
        yoyo: true,
        onComplete: callback
      });
    });

    container.on('pointerover', () => {
      if (!isDisabled) container.setScale(1.02);
    });

    container.on('pointerout', () => {
      container.setScale(1);
    });

    // Entrance animation
    container.setAlpha(0);
    container.y += 20;
    this.tweens.add({
      targets: container,
      alpha: 1,
      y: y,
      duration: 350,
      delay: 200 + Math.random() * 200,
      ease: 'Back.easeOut'
    });

    return container;
  }
}
