import Phaser from 'phaser';
import { COLORS, ANIM, GRID_SIZE, EXIT_ROW, calculateCellSize } from '../config/gameConfig.js';
import GameState from '../engine/GameState.js';
import LevelManager from '../engine/LevelManager.js';
import StorageManager from '../utils/StorageManager.js';
import { createConfetti, createSparkle } from '../ui/ParticleEffects.js';
import { createRankChip } from '../ui/RankMeter.js';

const TUTORIAL_HINTS = {
  1: 'Drag vehicles to clear the path for the red car',
  2: 'Vehicles only move along their orientation',
  3: 'Get the red car to the EXIT arrow on the right'
};

export default class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  init(data) {
    this.levelNumber = data.level || 1;
  }

  create() {
    const { width, height } = this.cameras.main;
    this.cameras.main.setBackgroundColor(COLORS.background);

    this.levelManager = new LevelManager();
    this.storage = new StorageManager();
    const levelData = this.levelManager.getLevelData(this.levelNumber);

    if (!levelData) {
      this.scene.start('MenuScene');
      return;
    }

    this.gameState = new GameState(levelData);
    this.cellSize = calculateCellSize(width, height);
    this.gridX = (width - this.cellSize * GRID_SIZE) / 2;
    this.gridY = (height - this.cellSize * GRID_SIZE) / 2 + 20;
    this.vehicleSprites = {};
    this.isDragging = false;
    this.dragVehicle = null;

    this.createHeader(width);
    this.createGrid(width, height);
    this.createVehicles();
    this.createExitIndicator();
    this.createFooter(width, height);
    this.showTutorialHint(width, height);

    // Fade in
    this.cameras.main.fadeIn(200);
  }

  createHeader(width) {
    const headerY = 40;

    // Back button
    const backBtn = this.add.text(20, headerY, '< Back', {
      fontSize: '18px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff'
    }).setOrigin(0, 0.5).setInteractive({ useHandCursor: true });

    backBtn.on('pointerdown', () => {
      this.scene.start('MenuScene');
    });

    // Level text
    this.add.text(width / 2, headerY, `Level ${this.levelNumber}`, {
      fontSize: '22px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5);

    // Moves counter
    this.movesText = this.add.text(width - 20, headerY, 'Moves: 0', {
      fontSize: '16px',
      fontFamily: 'Arial, sans-serif',
      color: '#aaaaaa'
    }).setOrigin(1, 0.5);

    // Rank chip — keeps the player's rank visible during gameplay too
    createRankChip(this, width / 2, headerY + 26, { levelManager: this.levelManager });
  }

  createGrid() {
    // Grid background
    const gridBg = this.add.graphics();
    gridBg.fillStyle(COLORS.gridBackground, 1);
    gridBg.fillRoundedRect(
      this.gridX - 8,
      this.gridY - 8,
      this.cellSize * GRID_SIZE + 16,
      this.cellSize * GRID_SIZE + 16,
      12
    );

    // Grid cells
    const gridLines = this.add.graphics();
    gridLines.lineStyle(1, COLORS.gridLines, 0.5);

    for (let row = 0; row <= GRID_SIZE; row++) {
      gridLines.moveTo(this.gridX, this.gridY + row * this.cellSize);
      gridLines.lineTo(this.gridX + GRID_SIZE * this.cellSize, this.gridY + row * this.cellSize);
    }
    for (let col = 0; col <= GRID_SIZE; col++) {
      gridLines.moveTo(this.gridX + col * this.cellSize, this.gridY);
      gridLines.lineTo(this.gridX + col * this.cellSize, this.gridY + GRID_SIZE * this.cellSize);
    }
    gridLines.strokePath();

    // Cell backgrounds
    for (let row = 0; row < GRID_SIZE; row++) {
      for (let col = 0; col < GRID_SIZE; col++) {
        const x = this.gridX + col * this.cellSize + this.cellSize / 2;
        const y = this.gridY + row * this.cellSize + this.cellSize / 2;
        this.add.rectangle(x, y, this.cellSize - 4, this.cellSize - 4, 0x1e2a4a, 0.3)
          .setStrokeStyle(1, 0x2a3a5a, 0.3);
      }
    }
  }

  createExitIndicator() {
    const exitX = this.gridX + GRID_SIZE * this.cellSize + 15;
    const exitY = this.gridY + EXIT_ROW * this.cellSize + this.cellSize / 2;

    const arrow = this.add.triangle(exitX, exitY, 0, 0, 0, 20, 15, 10, COLORS.exitArrow);

    // Pulsing animation
    this.tweens.add({
      targets: arrow,
      alpha: 0.4,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Exit text
    this.add.text(exitX + 5, exitY + 18, 'EXIT', {
      fontSize: '10px',
      fontFamily: 'Arial, sans-serif',
      color: '#e94560'
    }).setOrigin(0.5);
  }

  createVehicles() {
    for (const vehicle of this.gameState.grid.vehicles) {
      this.createVehicleSprite(vehicle);
    }
  }

  createVehicleSprite(vehicle) {
    const x = this.gridX + vehicle.col * this.cellSize;
    const y = this.gridY + vehicle.row * this.cellSize;

    const vWidth = vehicle.orientation === 'horizontal'
      ? this.cellSize * vehicle.length - 6
      : this.cellSize - 6;
    const vHeight = vehicle.orientation === 'vertical'
      ? this.cellSize * vehicle.length - 6
      : this.cellSize - 6;

    const container = this.add.container(
      x + (vehicle.orientation === 'horizontal' ? vWidth / 2 + 3 : this.cellSize / 2),
      y + (vehicle.orientation === 'vertical' ? vHeight / 2 + 3 : this.cellSize / 2)
    );

    // Shadow beneath vehicle
    const shadow = this.add.graphics();
    shadow.fillStyle(0x000000, 0.25);
    shadow.fillRoundedRect(-vWidth / 2 + 3, -vHeight / 2 + 4, vWidth, vHeight, 8);
    container.add(shadow);

    // Vehicle body
    const body = this.add.graphics();
    body.fillStyle(vehicle.color, 1);
    body.fillRoundedRect(-vWidth / 2, -vHeight / 2, vWidth, vHeight, 8);
    container.add(body);

    // Add highlight/gradient
    const highlight = this.add.graphics();
    highlight.fillStyle(0xffffff, 0.15);
    if (vehicle.orientation === 'horizontal') {
      highlight.fillRoundedRect(-vWidth / 2 + 4, -vHeight / 2 + 4, vWidth - 8, vHeight / 3, 4);
    } else {
      highlight.fillRoundedRect(-vWidth / 2 + 4, -vHeight / 2 + 4, vWidth / 2, vHeight - 8, 4);
    }
    container.add(highlight);

    // Window markings
    const windows = this.add.graphics();
    windows.fillStyle(0x000000, 0.25);
    if (vehicle.orientation === 'horizontal') {
      const winW = Math.min(vWidth * 0.2, 14);
      const winH = vHeight * 0.4;
      // Place windows along the vehicle
      for (let i = 0; i < vehicle.length; i++) {
        const wx = -vWidth / 2 + i * this.cellSize + this.cellSize / 2 - winW / 2 - 3;
        if (wx > -vWidth / 2 + 2 && wx + winW < vWidth / 2 - 2) {
          windows.fillRoundedRect(wx, -winH / 2 - 2, winW, winH, 2);
        }
      }
    } else {
      const winW = vWidth * 0.4;
      const winH = Math.min(vHeight * 0.2, 14);
      for (let i = 0; i < vehicle.length; i++) {
        const wy = -vHeight / 2 + i * this.cellSize + this.cellSize / 2 - winH / 2 - 3;
        if (wy > -vHeight / 2 + 2 && wy + winH < vHeight / 2 - 2) {
          windows.fillRoundedRect(-winW / 2, wy, winW, winH, 2);
        }
      }
    }
    container.add(windows);

    // Headlights (at front of vehicle)
    const headlights = this.add.graphics();
    headlights.fillStyle(0xffffff, 0.7);
    if (vehicle.orientation === 'horizontal') {
      // Front is right side
      headlights.fillCircle(vWidth / 2 - 6, -vHeight / 4, 3);
      headlights.fillCircle(vWidth / 2 - 6, vHeight / 4, 3);
    } else {
      // Front is top
      headlights.fillCircle(-vWidth / 4, -vHeight / 2 + 6, 3);
      headlights.fillCircle(vWidth / 4, -vHeight / 2 + 6, 3);
    }
    container.add(headlights);

    // Player car special design
    if (vehicle.isPlayer) {
      // Windshield on player car
      const windshield = this.add.graphics();
      windshield.fillStyle(0x87ceeb, 0.5);
      if (vehicle.orientation === 'horizontal') {
        windshield.fillRoundedRect(vWidth / 2 - 18, -vHeight / 2 + 5, 12, vHeight - 10, 3);
      }
      container.add(windshield);

      // Arrow indicator
      const icon = this.add.text(vWidth / 4, 0, '\u25B6', {
        fontSize: Math.floor(this.cellSize * 0.3) + 'px',
        fontFamily: 'Arial, sans-serif',
        color: '#ffffff'
      }).setOrigin(0.5);
      container.add(icon);
    }

    container.setSize(vWidth, vHeight);
    container.setInteractive({ draggable: true });
    container.setData('vehicleId', vehicle.id);

    // Drag handling
    this.input.setDraggable(container);
    this.setupDragHandlers(container, vehicle);

    this.vehicleSprites[vehicle.id] = container;

    // Entrance animation
    container.setScale(0);
    this.tweens.add({
      targets: container,
      scaleX: 1,
      scaleY: 1,
      duration: 300,
      delay: Object.keys(this.vehicleSprites).length * 50,
      ease: 'Back.easeOut'
    });
  }

  setupDragHandlers(container, vehicle) {
    let startX, startY;
    let range;

    container.on('dragstart', () => {
      startX = container.x;
      startY = container.y;
      this.isDragging = true;
      this.dragVehicle = vehicle.id;
      range = this.gameState.getMovementRange(vehicle.id);
      container.setDepth(10);
    });

    container.on('drag', (pointer, dragX, dragY) => {
      if (vehicle.orientation === 'horizontal') {
        const minX = this.gridX + range.min * this.cellSize + (this.cellSize * vehicle.length - 6) / 2 + 3;
        const maxX = this.gridX + range.max * this.cellSize + (this.cellSize * vehicle.length - 6) / 2 + 3;
        container.x = Phaser.Math.Clamp(dragX, minX, maxX);
        container.y = startY;
      } else {
        const minY = this.gridY + range.min * this.cellSize + (this.cellSize * vehicle.length - 6) / 2 + 3;
        const maxY = this.gridY + range.max * this.cellSize + (this.cellSize * vehicle.length - 6) / 2 + 3;
        container.y = Phaser.Math.Clamp(dragY, minY, maxY);
        container.x = startX;
      }
    });

    container.on('dragend', () => {
      container.setDepth(1);
      this.isDragging = false;

      let newRow = vehicle.row;
      let newCol = vehicle.col;

      if (vehicle.orientation === 'horizontal') {
        const relX = container.x - this.gridX - (this.cellSize * vehicle.length - 6) / 2 - 3;
        newCol = Math.round(relX / this.cellSize);
        newCol = Phaser.Math.Clamp(newCol, range.min, range.max);
      } else {
        const relY = container.y - this.gridY - (this.cellSize * vehicle.length - 6) / 2 - 3;
        newRow = Math.round(relY / this.cellSize);
        newRow = Phaser.Math.Clamp(newRow, range.min, range.max);
      }

      if (newRow !== vehicle.row || newCol !== vehicle.col) {
        const success = this.gameState.moveVehicle(vehicle.id, newRow, newCol);
        if (success) {
          this.updateMovesDisplay();
          this.triggerHaptic(10);
          if (this.gameState.isComplete) {
            this.onLevelComplete();
          }
        }
      }

      this.snapVehicleToGrid(vehicle.id);
    });
  }

  snapVehicleToGrid(vehicleId) {
    const vehicle = this.gameState.grid.getVehicleById(vehicleId);
    const sprite = this.vehicleSprites[vehicleId];
    if (!vehicle || !sprite) return;

    const vWidth = vehicle.orientation === 'horizontal'
      ? this.cellSize * vehicle.length - 6
      : this.cellSize - 6;
    const vHeight = vehicle.orientation === 'vertical'
      ? this.cellSize * vehicle.length - 6
      : this.cellSize - 6;

    const targetX = this.gridX + vehicle.col * this.cellSize +
      (vehicle.orientation === 'horizontal' ? vWidth / 2 + 3 : this.cellSize / 2);
    const targetY = this.gridY + vehicle.row * this.cellSize +
      (vehicle.orientation === 'vertical' ? vHeight / 2 + 3 : this.cellSize / 2);

    this.tweens.add({
      targets: sprite,
      x: targetX,
      y: targetY,
      duration: ANIM.vehicleSnap,
      ease: 'Power2'
    });
  }

  updateMovesDisplay() {
    this.movesText.setText(`Moves: ${this.gameState.moveCount}`);
  }

  createFooter(width, height) {
    const footerY = height - 50;
    const btnSize = 44;
    const gap = 20;

    // Undo button
    this.createIconButton(width / 2 - btnSize - gap, footerY, 'Undo', () => {
      if (this.gameState.undo()) {
        this.updateMovesDisplay();
        for (const vehicle of this.gameState.grid.vehicles) {
          this.snapVehicleToGrid(vehicle.id);
        }
      }
    });

    // Restart button
    this.createIconButton(width / 2, footerY, 'Reset', () => {
      this.gameState.reset();
      this.updateMovesDisplay();
      for (const vehicle of this.gameState.grid.vehicles) {
        this.snapVehicleToGrid(vehicle.id);
      }
    });

    // Hint button
    this.createIconButton(width / 2 + btnSize + gap, footerY, 'Hint', () => {
      this.showHint();
    });

    // Next level button (hidden until completion)
    this.nextBtn = this.createIconButton(width / 2 + (btnSize + gap) * 2, footerY, 'Next', () => {
      if (this.levelNumber < this.levelManager.getTotalLevels()) {
        this.scene.restart({ level: this.levelNumber + 1 });
      }
    });
    this.nextBtn.setAlpha(0.3);
  }

  createIconButton(x, y, label, callback) {
    const btn = this.add.container(x, y);
    const bg = this.add.graphics();
    bg.fillStyle(0x333333, 0.8);
    bg.fillCircle(0, 0, 22);
    const text = this.add.text(0, 0, label.charAt(0), {
      fontSize: '18px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5);

    const labelText = this.add.text(0, 28, label, {
      fontSize: '10px',
      fontFamily: 'Arial, sans-serif',
      color: '#888888'
    }).setOrigin(0.5);

    btn.add([bg, text, labelText]);
    btn.setSize(44, 44);
    btn.setInteractive({ useHandCursor: true });
    btn.on('pointerdown', () => {
      this.tweens.add({
        targets: btn,
        scaleX: 0.9,
        scaleY: 0.9,
        duration: 80,
        yoyo: true,
        onComplete: callback
      });
    });
    return btn;
  }

  showHint() {
    // Find the first vehicle blocking the player's path on the exit row
    const playerVehicle = this.gameState.grid.vehicles.find(v => v.isPlayer);
    if (!playerVehicle) return;

    const exitRow = EXIT_ROW;
    let firstBlockerCol = -1;

    for (let col = playerVehicle.col + playerVehicle.length; col < GRID_SIZE; col++) {
      const blocker = this.gameState.grid.vehicles.find(v => {
        if (v.isPlayer) return false;
        if (v.orientation === 'vertical') {
          return v.col === col && v.row <= exitRow && v.row + v.length > exitRow;
        }
        return v.row === exitRow && v.col <= col && v.col + v.length > col;
      });
      if (blocker) {
        const sprite = this.vehicleSprites[blocker.id];
        if (sprite) {
          // Flash the blocker
          this.tweens.add({
            targets: sprite,
            alpha: 0.4,
            duration: 200,
            yoyo: true,
            repeat: 3,
            ease: 'Sine.easeInOut'
          });

          // Show arrow pointing to it
          const arrow = this.add.text(sprite.x, sprite.y - 35, '\u2193', {
            fontSize: '24px',
            color: '#ffd700',
            fontStyle: 'bold'
          }).setOrigin(0.5).setDepth(20);

          this.tweens.add({
            targets: arrow,
            alpha: 0,
            y: arrow.y - 15,
            duration: 1500,
            onComplete: () => arrow.destroy()
          });
        }
        break;
      }
    }
  }

  showTutorialHint(width, height) {
    const hintText = TUTORIAL_HINTS[this.levelNumber];
    if (!hintText) return;

    const padding = 16;
    const hintY = this.gridY - 50;

    const hint = this.add.container(width / 2, hintY).setDepth(30);

    const bg = this.add.graphics();
    const textObj = this.add.text(0, 0, hintText, {
      fontSize: '14px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff',
      align: 'center',
      wordWrap: { width: width - 80 }
    }).setOrigin(0.5);

    const bounds = textObj.getBounds();
    bg.fillStyle(0x4ecdc4, 0.9);
    bg.fillRoundedRect(
      -bounds.width / 2 - padding,
      -bounds.height / 2 - padding / 2,
      bounds.width + padding * 2,
      bounds.height + padding,
      8
    );

    hint.add([bg, textObj]);
    hint.setInteractive(new Phaser.Geom.Rectangle(
      -bounds.width / 2 - padding, -bounds.height / 2 - padding / 2,
      bounds.width + padding * 2, bounds.height + padding
    ), Phaser.Geom.Rectangle.Contains);

    // Dismiss on tap or after 3 seconds
    const dismiss = () => {
      this.tweens.add({
        targets: hint,
        alpha: 0,
        y: hintY - 20,
        duration: 300,
        onComplete: () => hint.destroy()
      });
    };

    hint.on('pointerdown', dismiss);
    this.time.delayedCall(3000, () => {
      if (hint && hint.active) dismiss();
    });
  }

  triggerHaptic(duration) {
    const hapticEnabled = this.storage.getSetting('hapticEnabled', true);
    if (hapticEnabled && navigator && navigator.vibrate) {
      try {
        navigator.vibrate(duration);
      } catch (e) {
        // Haptic not supported, ignore
      }
    }
  }

  onLevelComplete() {
    const stars = this.gameState.getStarRating();
    this.levelManager.completeLevel(this.levelNumber, this.gameState.moveCount, stars);

    // Haptic feedback on completion
    this.triggerHaptic(30);

    // Enable next button
    if (this.nextBtn) {
      this.nextBtn.setAlpha(1);
    }

    // Show completion overlay
    this.showCompletionOverlay(stars);
  }

  showCompletionOverlay(stars) {
    const { width, height } = this.cameras.main;
    const cx = width / 2;
    const cy = height / 2;

    // Overlay background
    const overlay = this.add.rectangle(cx, cy, width, height, COLORS.overlay, 0.7)
      .setDepth(50);
    overlay.setAlpha(0);

    // Panel
    const panel = this.add.graphics().setDepth(51);
    const panelW = Math.min(width * 0.8, 300);
    const panelH = 280;
    panel.fillStyle(0x1e2a4a, 1);
    panel.fillRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 16);
    panel.lineStyle(2, 0x4ecdc4, 0.5);
    panel.strokeRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 16);
    panel.setAlpha(0);

    // Level complete text
    const completeText = this.add.text(cx, cy - 100, 'Level Complete!', {
      fontSize: '28px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#4ecdc4'
    }).setOrigin(0.5).setDepth(52).setAlpha(0);

    // Stars
    const starSpacing = 50;
    const starY = cy - 30;
    const starSprites = [];
    for (let i = 0; i < 3; i++) {
      const starX = cx + (i - 1) * starSpacing;
      const color = i < stars ? '#ffd700' : '#444444';
      const star = this.add.text(starX, starY, '\u2605', {
        fontSize: '40px',
        color: color
      }).setOrigin(0.5).setDepth(52).setAlpha(0).setScale(0);
      starSprites.push(star);
    }

    // Moves text
    const movesInfo = this.add.text(cx, cy + 20, `Completed in ${this.gameState.moveCount} moves`, {
      fontSize: '16px',
      fontFamily: 'Arial, sans-serif',
      color: '#aaaaaa'
    }).setOrigin(0.5).setDepth(52).setAlpha(0);

    // Next level button
    const nextBtnContainer = this.add.container(cx, cy + 80).setDepth(52).setAlpha(0);
    const nextBg = this.add.graphics();
    nextBg.fillStyle(COLORS.buttonPrimary, 1);
    nextBg.fillRoundedRect(-80, -22, 160, 44, 10);
    const nextText = this.add.text(0, 0, 'Next Level', {
      fontSize: '18px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5);
    nextBtnContainer.add([nextBg, nextText]);
    nextBtnContainer.setSize(160, 44);
    nextBtnContainer.setInteractive({ useHandCursor: true });
    nextBtnContainer.on('pointerdown', () => {
      if (this.levelNumber < this.levelManager.getTotalLevels()) {
        this.scene.restart({ level: this.levelNumber + 1 });
      } else {
        this.scene.start('MenuScene');
      }
    });

    // Animate in
    this.tweens.add({ targets: overlay, alpha: 1, duration: 300, delay: 200 });
    this.tweens.add({ targets: panel, alpha: 1, duration: 300, delay: 300 });
    this.tweens.add({ targets: completeText, alpha: 1, duration: 300, delay: 400 });
    this.tweens.add({ targets: movesInfo, alpha: 1, duration: 300, delay: 500 });
    this.tweens.add({ targets: nextBtnContainer, alpha: 1, duration: 300, delay: 700 });

    starSprites.forEach((star, i) => {
      this.tweens.add({
        targets: star,
        alpha: 1,
        scaleX: 1,
        scaleY: 1,
        duration: 400,
        delay: 500 + i * 200,
        ease: 'Back.easeOut'
      });
    });

    // Confetti effect after panel shows
    this.time.delayedCall(600, () => {
      createConfetti(this, cx, cy - 80, 35);
      if (stars === 3) {
        // Extra sparkle for 3 stars
        this.time.delayedCall(300, () => {
          createSparkle(this, cx, starY, 12);
        });
      }
    });
  }
}
