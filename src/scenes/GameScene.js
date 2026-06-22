import Phaser from 'phaser';
import { COLORS, ANIM, GRID_SIZE, EXIT_ROW, calculateCellSize } from '../config/gameConfig.js';
import GameState from '../engine/GameState.js';
import LevelManager from '../engine/LevelManager.js';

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
    }).setOrigin(0, 0.5).setInteractive();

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
    // Exit arrow on right side of exit row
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

    // Vehicle body
    const body = this.add.graphics();
    body.fillStyle(vehicle.color, 1);
    body.fillRoundedRect(-vWidth / 2, -vHeight / 2, vWidth, vHeight, 8);

    // Add a subtle gradient/highlight
    const highlight = this.add.graphics();
    highlight.fillStyle(0xffffff, 0.15);
    if (vehicle.orientation === 'horizontal') {
      highlight.fillRoundedRect(-vWidth / 2 + 4, -vHeight / 2 + 4, vWidth - 8, vHeight / 3, 4);
    } else {
      highlight.fillRoundedRect(-vWidth / 2 + 4, -vHeight / 2 + 4, vWidth / 2, vHeight - 8, 4);
    }

    // Player car indicator
    if (vehicle.isPlayer) {
      const icon = this.add.text(0, 0, '>', {
        fontSize: Math.floor(this.cellSize * 0.4) + 'px',
        fontFamily: 'Arial, sans-serif',
        fontStyle: 'bold',
        color: '#ffffff'
      }).setOrigin(0.5);
      container.add([body, highlight, icon]);
    } else {
      container.add([body, highlight]);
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
        // Calculate bounds based on range
        const minX = this.gridX + range.min * this.cellSize + (this.cellSize * vehicle.length - 6) / 2 + 3;
        const maxX = this.gridX + range.max * this.cellSize + (this.cellSize * vehicle.length - 6) / 2 + 3;
        container.x = Phaser.Math.Clamp(dragX, minX, maxX);
        container.y = startY; // Lock vertical
      } else {
        // Vertical
        const minY = this.gridY + range.min * this.cellSize + (this.cellSize * vehicle.length - 6) / 2 + 3;
        const maxY = this.gridY + range.max * this.cellSize + (this.cellSize * vehicle.length - 6) / 2 + 3;
        container.y = Phaser.Math.Clamp(dragY, minY, maxY);
        container.x = startX; // Lock horizontal
      }
    });

    container.on('dragend', () => {
      container.setDepth(1);
      this.isDragging = false;

      // Snap to nearest grid position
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

      // Attempt the move
      if (newRow !== vehicle.row || newCol !== vehicle.col) {
        const success = this.gameState.moveVehicle(vehicle.id, newRow, newCol);
        if (success) {
          this.updateMovesDisplay();
          if (this.gameState.isComplete) {
            this.onLevelComplete();
          }
        }
      }

      // Snap sprite to current vehicle position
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
        // Refresh all vehicle positions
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

    // Next level button (hidden until completion)
    this.nextBtn = this.createIconButton(width / 2 + btnSize + gap, footerY, 'Next', () => {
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
    btn.setInteractive();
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

  onLevelComplete() {
    const stars = this.gameState.getStarRating();
    this.levelManager.completeLevel(this.levelNumber, this.gameState.moveCount, stars);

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
    nextBtnContainer.setInteractive();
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
  }
}
