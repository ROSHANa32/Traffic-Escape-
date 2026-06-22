import Phaser from 'phaser';
import { COLORS, ANIM } from '../config/gameConfig.js';
import LevelManager from '../engine/LevelManager.js';

export default class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
  }

  create() {
    const { width, height } = this.cameras.main;
    const cx = width / 2;
    this.cameras.main.setBackgroundColor(COLORS.background);

    const levelManager = new LevelManager();

    // Animated gradient background particles
    this.createParticles(width, height);

    // Title
    const title = this.add.text(cx, height * 0.15, 'TRAFFIC\nESCAPE', {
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
    this.add.text(cx, height * 0.28, 'Clear the path. Escape the grid.', {
      fontSize: Math.min(width * 0.04, 16) + 'px',
      fontFamily: 'Arial, sans-serif',
      color: '#aaaaaa',
      align: 'center'
    }).setOrigin(0.5);

    // Stats display
    const completed = levelManager.getCompletedCount();
    const totalStars = levelManager.getTotalStars();
    const maxStars = levelManager.getMaxStars();

    if (completed > 0) {
      this.add.text(cx, height * 0.33, `${completed} levels completed | ${totalStars}/${maxStars} stars`, {
        fontSize: '14px',
        fontFamily: 'Arial, sans-serif',
        color: '#ffd700'
      }).setOrigin(0.5);
    }

    // Menu buttons
    const buttonStartY = height * 0.42;
    const buttonGap = height * 0.1;
    const buttonWidth = Math.min(width * 0.7, 280);
    const buttonHeight = 56;

    const buttons = [
      { text: 'PLAY', color: COLORS.buttonPrimary, scene: 'GameScene', data: { level: this.getNextLevel(levelManager) } },
      { text: 'LEVEL SELECT', color: COLORS.buttonSecondary, scene: 'LevelSelectScene' },
      { text: 'LEADERBOARD', color: 0x0f3460, scene: 'LeaderboardScene' },
    ];

    buttons.forEach((btn, i) => {
      const y = buttonStartY + i * buttonGap;
      this.createButton(cx, y, buttonWidth, buttonHeight, btn.text, btn.color, () => {
        this.cameras.main.fadeOut(ANIM.menuTransition);
        this.time.delayedCall(ANIM.menuTransition, () => {
          this.scene.start(btn.scene, btn.data || {});
        });
      });
    });

    // Version text
    this.add.text(cx, height - 30, 'v1.0.0', {
      fontSize: '12px',
      fontFamily: 'Arial, sans-serif',
      color: '#555555'
    }).setOrigin(0.5);

    // Fade in
    this.cameras.main.fadeIn(ANIM.menuTransition);
  }

  getNextLevel(levelManager) {
    // Find the first uncompleted level
    for (let i = 1; i <= levelManager.getTotalLevels(); i++) {
      const progress = levelManager.getLevelProgress(i);
      if (!progress || !progress.completed) return i;
    }
    return 1; // All complete, start over
  }

  createButton(x, y, width, height, text, color, callback) {
    const container = this.add.container(x, y);

    // Button background
    const bg = this.add.graphics();
    bg.fillStyle(color, 1);
    bg.fillRoundedRect(-width / 2, -height / 2, width, height, 14);

    // Button shadow
    const shadow = this.add.graphics();
    shadow.fillStyle(0x000000, 0.3);
    shadow.fillRoundedRect(-width / 2 + 2, -height / 2 + 4, width, height, 14);

    // Button text
    const btnText = this.add.text(0, 0, text, {
      fontSize: '20px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5);

    container.add([shadow, bg, btnText]);
    container.setSize(width, height);
    container.setInteractive();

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
      container.setScale(1.02);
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
      duration: 400,
      delay: 200 + container.list.indexOf(bg) * 100,
      ease: 'Back.easeOut'
    });

    return container;
  }

  createParticles(width, height) {
    // Create floating particles for atmosphere
    for (let i = 0; i < 15; i++) {
      const x = Phaser.Math.Between(0, width);
      const y = Phaser.Math.Between(0, height);
      const size = Phaser.Math.Between(2, 6);
      const alpha = Phaser.Math.FloatBetween(0.1, 0.3);

      const particle = this.add.circle(x, y, size, COLORS.playerCar, alpha);

      this.tweens.add({
        targets: particle,
        y: particle.y - Phaser.Math.Between(50, 150),
        alpha: 0,
        duration: Phaser.Math.Between(3000, 6000),
        repeat: -1,
        onRepeat: () => {
          particle.x = Phaser.Math.Between(0, width);
          particle.y = height + 20;
          particle.alpha = alpha;
        }
      });
    }
  }
}
