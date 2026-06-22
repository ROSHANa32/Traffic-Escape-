import Phaser from 'phaser';
import { COLORS, DIFFICULTY, ANIM } from '../config/gameConfig.js';
import LevelManager from '../engine/LevelManager.js';

export default class LevelSelectScene extends Phaser.Scene {
  constructor() {
    super({ key: 'LevelSelectScene' });
  }

  create() {
    const { width, height } = this.cameras.main;
    this.cameras.main.setBackgroundColor(COLORS.background);

    this.levelManager = new LevelManager();
    const totalLevels = this.levelManager.getTotalLevels();

    // Header
    const backBtn = this.add.text(20, 40, '< Back', {
      fontSize: '18px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff'
    }).setInteractive({ useHandCursor: true });
    backBtn.on('pointerdown', () => this.scene.start('MenuScene'));

    this.add.text(width / 2, 40, 'Select Level', {
      fontSize: '24px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5);

    // Stars count
    const totalStars = this.levelManager.getTotalStars();
    const maxStars = this.levelManager.getMaxStars();
    this.add.text(width - 20, 40, `\u2605 ${totalStars}/${maxStars}`, {
      fontSize: '14px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffd700'
    }).setOrigin(1, 0.5);

    // Create scrollable level grid
    this.createLevelGrid(width, height, totalLevels);

    this.cameras.main.fadeIn(200);
  }

  createLevelGrid(width, height, totalLevels) {
    const startY = 80;
    const cols = 5;
    const cellSize = Math.min((width - 40) / cols, 60);
    const gap = 8;
    const sectionGap = 50;

    // Create a container for scrolling
    const container = this.add.container(0, 0);
    let currentY = startY;

    const difficulties = [DIFFICULTY.BASIC, DIFFICULTY.MEDIUM, DIFFICULTY.HARD, DIFFICULTY.EXPERT, DIFFICULTY.MASTER];

    for (const diff of difficulties) {
      const [startLevel, endLevel] = diff.range;
      const actualEnd = Math.min(endLevel, totalLevels);

      if (startLevel > totalLevels) break;

      // Section header with a difficulty color dot and level range
      const dot = this.add.graphics();
      dot.fillStyle(diff.color, 1);
      dot.fillCircle(28, currentY + 8, 5);
      container.add(dot);

      const sectionHeader = this.add.text(42, currentY, diff.label, {
        fontSize: '16px',
        fontFamily: 'Arial, sans-serif',
        fontStyle: 'bold',
        color: Phaser.Display.Color.IntegerToColor(diff.color).rgba
      });
      container.add(sectionHeader);

      const rangeLabel = this.add.text(width - 20, currentY + 8, `${startLevel}-${actualEnd}`, {
        fontSize: '12px',
        fontFamily: 'Arial, sans-serif',
        color: '#6b7299'
      }).setOrigin(1, 0.5);
      container.add(rangeLabel);
      currentY += 30;

      // Level buttons grid
      for (let level = startLevel; level <= actualEnd; level++) {
        const idx = level - startLevel;
        const row = Math.floor(idx / cols);
        const col = idx % cols;
        const x = 20 + col * (cellSize + gap) + cellSize / 2;
        const y = currentY + row * (cellSize + gap) + cellSize / 2;

        const progress = this.levelManager.getLevelProgress(level);
        const isUnlocked = this.levelManager.isLevelUnlocked(level);
        const isCompleted = progress && progress.completed;
        const stars = progress ? progress.stars || 0 : 0;

        this.createLevelButton(container, x, y, cellSize, level, isUnlocked, isCompleted, stars, diff.color);
      }

      const rows = Math.ceil((actualEnd - startLevel + 1) / cols);
      currentY += rows * (cellSize + gap) + sectionGap;
    }

    // Enable scroll if content is taller than screen
    const contentHeight = currentY;
    if (contentHeight > height) {
      this.input.on('pointermove', (pointer) => {
        if (pointer.isDown) {
          container.y += pointer.velocity.y * 0.02;
          container.y = Phaser.Math.Clamp(container.y, -(contentHeight - height + 50), 0);
        }
      });

      // Also handle wheel
      this.input.on('wheel', (pointer, gameObjects, deltaX, deltaY) => {
        container.y -= deltaY * 0.5;
        container.y = Phaser.Math.Clamp(container.y, -(contentHeight - height + 50), 0);
      });
    }
  }

  createLevelButton(container, x, y, size, level, isUnlocked, isCompleted, stars, diffColor) {
    const btn = this.add.container(x, y);

    // Background
    const bg = this.add.graphics();
    if (isCompleted) {
      bg.fillStyle(diffColor, 0.8);
    } else if (isUnlocked) {
      bg.fillStyle(0x2a2a4a, 1);
      bg.lineStyle(2, diffColor, 0.6);
    } else {
      bg.fillStyle(0x1a1a3a, 0.6);
    }
    bg.fillRoundedRect(-size / 2 + 2, -size / 2 + 2, size - 4, size - 4, 8);
    if (isUnlocked && !isCompleted) {
      bg.strokeRoundedRect(-size / 2 + 2, -size / 2 + 2, size - 4, size - 4, 8);
    }

    // Level number
    const textColor = isUnlocked ? '#ffffff' : '#555555';
    const levelText = this.add.text(0, isCompleted ? -4 : 0, `${level}`, {
      fontSize: `${Math.floor(size * 0.35)}px`,
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: textColor
    }).setOrigin(0.5);

    btn.add([bg, levelText]);

    // Stars for completed levels
    if (isCompleted && stars > 0) {
      const starText = this.add.text(0, size / 2 - 14, '\u2605'.repeat(stars), {
        fontSize: '10px',
        color: '#ffd700'
      }).setOrigin(0.5);
      btn.add(starText);
    }

    // Lock icon for locked levels
    if (!isUnlocked) {
      const lock = this.add.text(0, 4, '\u{1F512}', {
        fontSize: `${Math.floor(size * 0.25)}px`
      }).setOrigin(0.5);
      btn.add(lock);
    }

    container.add(btn);

    // Interaction
    if (isUnlocked) {
      btn.setSize(size, size);
      btn.setInteractive();
      btn.on('pointerdown', () => {
        this.tweens.add({
          targets: btn,
          scaleX: 0.9,
          scaleY: 0.9,
          duration: 100,
          yoyo: true,
          onComplete: () => {
            this.scene.start('GameScene', { level });
          }
        });
      });
    }
  }
}
