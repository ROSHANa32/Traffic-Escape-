import Phaser from 'phaser';
import { COLORS, HEX, ANIM, GRID_SIZE, EXIT_ROW, calculateCellSize } from '../config/gameConfig.js';
import GameState from '../engine/GameState.js';
import LevelManager from '../engine/LevelManager.js';
import StorageManager from '../utils/StorageManager.js';
import { createConfetti, createSparkle } from '../ui/ParticleEffects.js';
import { createRankChip } from '../ui/RankMeter.js';
import { addBackground, glossyButton, drawVehicle, drawHouse, drawTree } from '../ui/Theme.js';

const TUTORIAL_HINTS = {
  1: 'Drag cars to clear the path for the yellow car',
  2: 'Cars only move along their roof arrow direction',
  3: 'Get the yellow car to the EXIT arrow on the right'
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

    // Bright sky background + clouds (fewer clouds so they don't crowd the board)
    addBackground(this, { cloudCount: 3 });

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

    // Back button (light pill, top-left)
    const back = this.add.container(58, headerY);
    const backG = this.add.graphics();
    backG.fillStyle(0xffffff, 0.95);
    backG.fillRoundedRect(-44, -18, 88, 36, 18);
    backG.lineStyle(2, COLORS.boardFrame, 0.18);
    backG.strokeRoundedRect(-44, -18, 88, 36, 18);
    const backTxt = this.add.text(0, 0, '\u2039 Back', {
      fontSize: '15px', fontFamily: 'Arial, sans-serif', fontStyle: 'bold', color: HEX.text,
    }).setOrigin(0.5);
    back.add([backG, backTxt]);
    back.setSize(88, 36).setInteractive({ useHandCursor: true });
    back.on('pointerdown', () => this.scene.start('MenuScene'));

    // Level badge (centre) — a rounded blue chip with the level number
    const badge = this.add.container(width / 2, headerY);
    const badgeW = 132, badgeH = 40;
    const bg = this.add.graphics();
    bg.fillStyle(0x123047, 0.22);
    bg.fillRoundedRect(-badgeW / 2, -badgeH / 2 + 3, badgeW, badgeH, badgeH / 2);
    const darker = Phaser.Display.Color.IntegerToColor(COLORS.buttonSecondary).darken(24).color;
    bg.fillGradientStyle(COLORS.buttonSecondary, COLORS.buttonSecondary, darker, darker, 1);
    bg.fillRoundedRect(-badgeW / 2, -badgeH / 2, badgeW, badgeH, badgeH / 2);
    bg.fillStyle(0xffffff, 0.18);
    bg.fillRoundedRect(-badgeW / 2 + 4, -badgeH / 2 + 4, badgeW - 8, badgeH * 0.4, badgeH / 2 - 4);
    const lvlTxt = this.add.text(0, 0, `LEVEL ${this.levelNumber}`, {
      fontSize: '17px', fontFamily: 'Arial Black, Arial, sans-serif', fontStyle: 'bold', color: '#ffffff',
    }).setOrigin(0.5);
    lvlTxt.setShadow(0, 2, '#0a2030', 3);
    badge.add([bg, lvlTxt]);

    // Moves counter (top-right) — a light pill with a car emoji
    const moves = this.add.container(width - 60, headerY);
    const mg = this.add.graphics();
    mg.fillStyle(0xffffff, 0.95);
    mg.fillRoundedRect(-52, -18, 104, 36, 18);
    mg.lineStyle(2, COLORS.boardFrame, 0.18);
    mg.strokeRoundedRect(-52, -18, 104, 36, 18);
    const mIcon = this.add.text(-40, 0, '\u{1F698}', { fontSize: '15px' }).setOrigin(0.5);
    this.movesText = this.add.text(-24, 0, 'Moves: 0', {
      fontSize: '13px', fontFamily: 'Arial, sans-serif', fontStyle: 'bold', color: HEX.text,
    }).setOrigin(0, 0.5);
    moves.add([mg, mIcon, this.movesText]);

    // Rank chip — keeps the player's rank visible during gameplay too
    createRankChip(this, width / 2, headerY + 30, { levelManager: this.levelManager });
  }

  createGrid() {
    const bx = this.gridX;
    const by = this.gridY;
    const cs = this.cellSize;
    const size = cs * GRID_SIZE;
    const framePad = 12;

    // --- Grass apron + a few framing houses/trees around the intersection ---
    const apron = this.add.graphics();
    apron.fillStyle(COLORS.grass, 1);
    apron.fillRoundedRect(bx - framePad - 10, by - framePad - 10, size + (framePad + 10) * 2, size + (framePad + 10) * 2, 24);
    apron.fillStyle(COLORS.grassDark, 0.4);
    apron.fillRoundedRect(bx - framePad - 10, by + size + framePad - 4, size + (framePad + 10) * 2, 14, 12);

    // Outer curb frame (dark) with a top bevel highlight
    const frame = this.add.graphics();
    frame.fillStyle(0x1b2430, 0.25);
    frame.fillRoundedRect(bx - framePad, by - framePad + 5, size + framePad * 2, size + framePad * 2, 18);
    frame.fillStyle(COLORS.boardFrame, 1);
    frame.fillRoundedRect(bx - framePad, by - framePad, size + framePad * 2, size + framePad * 2, 18);
    frame.fillStyle(COLORS.boardFrameLight, 1);
    frame.fillRoundedRect(bx - framePad + 4, by - framePad + 4, size + framePad * 2 - 8, 8, 8);

    // Grey asphalt road surface (the whole board)
    const surface = this.add.graphics();
    surface.fillStyle(COLORS.boardSurface, 1);
    surface.fillRoundedRect(bx - 4, by - 4, size + 8, size + 8, 10);
    // faint alternating asphalt patches for texture
    for (let row = 0; row < GRID_SIZE; row++) {
      for (let col = 0; col < GRID_SIZE; col++) {
        if ((row + col) % 2 === 0) {
          surface.fillStyle(COLORS.boardSurfaceAlt, 0.4);
          surface.fillRect(bx + col * cs, by + row * cs, cs, cs);
        }
      }
    }

    // --- Carve the road into a CROSS / PLUS: grass "city blocks" in the four
    // corners leave a vertical road arm (cols 2-3) crossing a horizontal road
    // arm (rows 2-3). The horizontal arm carries the exit row. ---
    const block = 2 * cs;            // each corner block is 2x2 cells
    const corners = [
      { x: bx, y: by },                                   // top-left
      { x: bx + size - block, y: by },                    // top-right
      { x: bx, y: by + size - block },                    // bottom-left
      { x: bx + size - block, y: by + size - block },     // bottom-right
    ];
    const blocks = this.add.graphics();
    for (const c of corners) {
      blocks.fillStyle(0x1b2430, 0.18);
      blocks.fillRoundedRect(c.x + 3, c.y + 5, block - 6, block - 6, 8);
      blocks.fillStyle(COLORS.cityBlock, 1);
      blocks.fillRoundedRect(c.x + 3, c.y + 3, block - 6, block - 6, 8);
      blocks.fillStyle(COLORS.grassDark, 0.35);
      blocks.fillRoundedRect(c.x + 3, c.y + block - 12, block - 6, 10, 6);
    }
    // tiny houses / trees on the corner blocks for the cityscape feel
    for (let i = 0; i < corners.length; i++) {
      const c = corners[i];
      const cxp = c.x + block / 2;
      const cyp = c.y + block / 2;
      if (i % 2 === 0) {
        const house = drawHouse(this, cs * 0.95, cs * 0.8, i % 4 === 0);
        house.setPosition(cxp, cyp - 2);
        const tree = drawTree(this, cs * 0.28);
        tree.setPosition(cxp + block * 0.28, cyp + block * 0.18);
      } else {
        const tree1 = drawTree(this, cs * 0.34);
        tree1.setPosition(cxp - block * 0.18, cyp - block * 0.05);
        const house = drawHouse(this, cs * 0.8, cs * 0.7, i % 4 === 1);
        house.setPosition(cxp + block * 0.22, cyp + block * 0.12);
      }
    }

    // --- White dashed lane markings down the centre of each road arm ---
    const lanes = this.add.graphics();
    const vCenterX = bx + 3 * cs; // between cols 2 and 3
    const hCenterY = by + 3 * cs; // between rows 2 and 3
    this.drawDashedLine(lanes, vCenterX, by, vCenterX, by + size, true);
    this.drawDashedLine(lanes, bx, hCenterY, bx + size, hCenterY, false);

    // crisp white edge lines where the asphalt meets the grass blocks
    const edges = this.add.graphics();
    edges.lineStyle(3, COLORS.laneMarking, 0.85);
    // vertical arm side edges
    edges.lineBetween(bx + 2 * cs, by, bx + 2 * cs, by + 2 * cs);
    edges.lineBetween(bx + 4 * cs, by, bx + 4 * cs, by + 2 * cs);
    edges.lineBetween(bx + 2 * cs, by + 4 * cs, bx + 2 * cs, by + size);
    edges.lineBetween(bx + 4 * cs, by + 4 * cs, bx + 4 * cs, by + size);
    // horizontal arm side edges
    edges.lineBetween(bx, by + 2 * cs, bx + 2 * cs, by + 2 * cs);
    edges.lineBetween(bx + 4 * cs, by + 2 * cs, bx + size, by + 2 * cs);
    edges.lineBetween(bx, by + 4 * cs, bx + 2 * cs, by + 4 * cs);
    edges.lineBetween(bx + 4 * cs, by + 4 * cs, bx + size, by + 4 * cs);
  }

  /** Draws a white dashed centre line between (x1,y1) and (x2,y2). */
  drawDashedLine(g, x1, y1, x2, y2, vertical) {
    g.fillStyle(COLORS.laneMarking, 0.9);
    const dashLen = Math.max(10, this.cellSize * 0.34);
    const gap = dashLen * 0.7;
    const thick = 4;
    if (vertical) {
      for (let y = y1 + gap; y < y2 - dashLen; y += dashLen + gap) {
        g.fillRoundedRect(x1 - thick / 2, y, thick, dashLen, thick / 2);
      }
    } else {
      for (let x = x1 + gap; x < x2 - dashLen; x += dashLen + gap) {
        g.fillRoundedRect(x, y1 - thick / 2, dashLen, thick, thick / 2);
      }
    }
  }

  createExitIndicator() {
    const size = this.cellSize * GRID_SIZE;
    const gateX = this.gridX + size + 12;
    const exitY = this.gridY + EXIT_ROW * this.cellSize + this.cellSize / 2;
    const half = this.cellSize / 2;

    // Gap in the dark curb on the player's row = the open exit gate (asphalt)
    const gate = this.add.graphics();
    gate.fillStyle(COLORS.boardSurface, 1);
    gate.fillRect(this.gridX + size - 2, exitY - half + 3, 22, this.cellSize - 6);

    // Green road leading out + chevrons
    const road = this.add.graphics();
    road.fillStyle(COLORS.exitArrow, 0.18);
    road.fillRoundedRect(gateX - 4, exitY - half + 4, 44, this.cellSize - 8, 8);

    const arrow = this.add.container(gateX + 18, exitY);
    const chevrons = [];
    for (let i = 0; i < 3; i++) {
      const t = this.add.triangle(i * 9 - 9, 0, 0, -9, 0, 9, 9, 0, COLORS.exitArrow);
      chevrons.push(t);
      arrow.add(t);
    }
    this.tweens.add({
      targets: arrow,
      x: arrow.x + 6,
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // EXIT label below the gate
    this.add.text(gateX + 18, exitY + half + 4, 'EXIT', {
      fontSize: '11px',
      fontFamily: 'Arial Black, Arial, sans-serif',
      fontStyle: 'bold',
      color: HEX.primary
    }).setOrigin(0.5);
  }

  createVehicles() {
    const vehicles = this.gameState.grid.vehicles;
    for (let i = 0; i < vehicles.length; i++) {
      this.createVehicleSprite(vehicles[i], i);
    }
  }

  createVehicleSprite(vehicle, index = 0) {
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

    // Glossy cartoon car (shared renderer keeps the art consistent). Non-player
    // cars render white/light-grey; the hero is the yellow/orange car.
    drawVehicle(this, container, {
      w: vWidth,
      h: vHeight,
      orientation: vehicle.orientation,
      color: vehicle.color,
      isPlayer: vehicle.isPlayer,
      tintIndex: index,
    });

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
    const footerY = height - 56;
    const btnSize = 56;
    const gap = 16;
    const totalW = btnSize * 4 + gap * 3;
    let startX = width / 2 - totalW / 2 + btnSize / 2;

    // Undo button
    this.createIconButton(startX, footerY, '\u21A9', 'Undo', 0x4a90e2, () => {
      if (this.gameState.undo()) {
        this.updateMovesDisplay();
        for (const vehicle of this.gameState.grid.vehicles) {
          this.snapVehicleToGrid(vehicle.id);
        }
      }
    });

    // Restart button
    this.createIconButton(startX + (btnSize + gap), footerY, '\u21BB', 'Reset', 0xff9f43, () => {
      this.gameState.reset();
      this.updateMovesDisplay();
      for (const vehicle of this.gameState.grid.vehicles) {
        this.snapVehicleToGrid(vehicle.id);
      }
    });

    // Hint button
    this.createIconButton(startX + (btnSize + gap) * 2, footerY, '\u{1F4A1}', 'Hint', 0x6c5ce7, () => {
      this.showHint();
    });

    // Next level button (dimmed until completion)
    this.nextBtn = this.createIconButton(startX + (btnSize + gap) * 3, footerY, '\u25B6', 'Next', COLORS.buttonPrimary, () => {
      if (this.levelNumber < this.levelManager.getTotalLevels()) {
        this.scene.restart({ level: this.levelNumber + 1 });
      }
    });
    this.nextBtn.setAlpha(0.4);
  }

  createIconButton(x, y, icon, label, color, callback) {
    const btn = this.add.container(x, y);
    const r = 26;

    const shadow = this.add.graphics();
    shadow.fillStyle(0x123047, 0.28);
    shadow.fillCircle(0, 5, r);

    const darker = Phaser.Display.Color.IntegerToColor(color).darken(26).color;
    const bg = this.add.graphics();
    bg.fillGradientStyle(color, color, darker, darker, 1);
    bg.fillCircle(0, 0, r);
    bg.fillStyle(0xffffff, 0.25);
    bg.fillEllipse(0, -r * 0.4, r * 1.2, r * 0.7);
    bg.lineStyle(2, 0xffffff, 0.35);
    bg.strokeCircle(0, 0, r);

    const iconText = this.add.text(0, 0, icon, {
      fontSize: '22px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff'
    }).setOrigin(0.5);
    iconText.setShadow(0, 1, '#0a2030', 2);

    const labelText = this.add.text(0, r + 12, label, {
      fontSize: '11px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: HEX.text
    }).setOrigin(0.5);

    btn.add([shadow, bg, iconText, labelText]);
    btn.setSize(r * 2, r * 2);
    btn.setInteractive({ useHandCursor: true });
    btn.on('pointerover', () => btn.setScale(1.06));
    btn.on('pointerout', () => btn.setScale(1));
    btn.on('pointerdown', () => {
      this.tweens.add({
        targets: btn,
        scaleX: 0.88,
        scaleY: 0.88,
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

    // Dim the scene behind the panel
    const overlay = this.add.rectangle(cx, cy, width, height, COLORS.overlay, 0.55)
      .setDepth(50);
    overlay.setAlpha(0);

    // Bright rounded panel
    const panel = this.add.graphics().setDepth(51);
    const panelW = Math.min(width * 0.82, 320);
    const panelH = 290;
    const px = cx - panelW / 2;
    const py = cy - panelH / 2;
    panel.fillStyle(0x123047, 0.3);
    panel.fillRoundedRect(px, py + 6, panelW, panelH, 22);
    panel.fillStyle(0xffffff, 1);
    panel.fillRoundedRect(px, py, panelW, panelH, 22);
    // green header band
    panel.fillStyle(COLORS.success, 1);
    panel.fillRoundedRect(px, py, panelW, 70, 22);
    panel.fillRect(px, py + 40, panelW, 30);
    panel.setAlpha(0);

    // Level complete text (on the green band)
    const completeText = this.add.text(cx, py + 36, 'LEVEL COMPLETE!', {
      fontSize: '24px',
      fontFamily: 'Arial Black, Arial, sans-serif',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5).setDepth(52).setAlpha(0);
    completeText.setShadow(0, 2, '#0a3a1e', 3);

    // Stars
    const starSpacing = 56;
    const starY = cy - 6;
    const starSprites = [];
    for (let i = 0; i < 3; i++) {
      const starX = cx + (i - 1) * starSpacing;
      const color = i < stars ? HEX.star : '#d6dee5';
      const star = this.add.text(starX, starY, '\u2605', {
        fontSize: '46px',
        color: color
      }).setOrigin(0.5).setDepth(52).setAlpha(0).setScale(0);
      starSprites.push(star);
    }

    // Moves text
    const movesInfo = this.add.text(cx, cy + 48, `Completed in ${this.gameState.moveCount} moves`, {
      fontSize: '15px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: HEX.textSecondary
    }).setOrigin(0.5).setDepth(52).setAlpha(0);

    // Next level button (glossy, shared helper)
    const isLast = this.levelNumber >= this.levelManager.getTotalLevels();
    const nextBtnContainer = glossyButton(this, cx, cy + 100, 200, 50,
      isLast ? 'MENU' : 'NEXT LEVEL', COLORS.buttonPrimary, () => {
        if (!isLast) {
          this.scene.restart({ level: this.levelNumber + 1 });
        } else {
          this.scene.start('MenuScene');
        }
      }, { fontSize: 18, icon: isLast ? '\u2302' : '\u25B6' });
    nextBtnContainer.setDepth(52).setAlpha(0);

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
