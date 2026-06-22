import Phaser from 'phaser';
import { COLORS, HEX } from '../config/gameConfig.js';
import { addBackground } from '../ui/Theme.js';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    const { width, height } = this.cameras.main;
    const cx = width / 2;
    const cy = height / 2;

    // Bright sky background
    addBackground(this, { cloudCount: 5 });

    // Loading title
    const loadingText = this.add.text(cx, cy - 70, 'GRIDLOCK GETAWAY', {
      fontSize: '30px',
      fontFamily: 'Arial Black, Arial, sans-serif',
      fontStyle: 'bold',
      color: HEX.player
    }).setOrigin(0.5);
    loadingText.setShadow(0, 3, '#ffffff', 4);

    const tagline = this.add.text(cx, cy - 38, 'Clear the path. Escape the grid.', {
      fontSize: '13px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: HEX.text
    }).setOrigin(0.5);

    // Rounded progress bar track (light, on the sky)
    const barWidth = 280;
    const barHeight = 16;
    const barX = cx - barWidth / 2;
    const barY = cy + 20;

    const track = this.add.graphics();
    track.fillStyle(0xffffff, 0.75);
    track.fillRoundedRect(barX, barY - barHeight / 2, barWidth, barHeight, barHeight / 2);
    track.lineStyle(2, COLORS.boardFrame, 0.2);
    track.strokeRoundedRect(barX, barY - barHeight / 2, barWidth, barHeight, barHeight / 2);

    // Progress bar fill (redrawn on progress)
    const barFill = this.add.graphics();

    // Progress text
    const progressText = this.add.text(cx, cy + 50, '0%', {
      fontSize: '15px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: HEX.text
    }).setOrigin(0.5);

    // Update progress
    this.load.on('progress', (value) => {
      barFill.clear();
      const w = Math.max(0, (barWidth - 6) * value);
      if (w > 0) {
        barFill.fillStyle(COLORS.success, 1);
        barFill.fillRoundedRect(barX + 3, barY - barHeight / 2 + 3, w, barHeight - 6, (barHeight - 6) / 2);
        barFill.fillStyle(0xffffff, 0.25);
        barFill.fillRoundedRect(barX + 3, barY - barHeight / 2 + 3, w, (barHeight - 6) / 2, (barHeight - 6) / 2);
      }
      progressText.setText(Math.round(value * 100) + '%');
    });

    this.load.on('complete', () => {
      loadingText.destroy();
      tagline.destroy();
      track.destroy();
      barFill.destroy();
      progressText.destroy();
    });

    // Generate textures programmatically
    this.createGameTextures();
  }

  createGameTextures() {
    // Create a simple white square texture for vehicles
    const gfx = this.add.graphics();

    // Vehicle texture (rounded rectangle)
    gfx.fillStyle(0xffffff, 1);
    gfx.fillRoundedRect(0, 0, 64, 64, 8);
    gfx.generateTexture('cell', 64, 64);
    gfx.clear();

    // Button texture
    gfx.fillStyle(0xffffff, 1);
    gfx.fillRoundedRect(0, 0, 200, 60, 12);
    gfx.generateTexture('button', 200, 60);
    gfx.clear();

    // Star texture
    gfx.fillStyle(0xffffff, 1);
    const starPoints = this.getStarPoints(32, 32, 5, 30, 12);
    gfx.fillPoints(starPoints, true);
    gfx.generateTexture('star', 64, 64);
    gfx.clear();

    // Arrow texture
    gfx.fillStyle(0xffffff, 1);
    gfx.fillTriangle(0, 16, 32, 0, 32, 32);
    gfx.generateTexture('arrow', 32, 32);
    gfx.clear();

    gfx.destroy();
  }

  getStarPoints(cx, cy, points, outerRadius, innerRadius) {
    const starPoints = [];
    const step = Math.PI / points;
    let angle = -Math.PI / 2;

    for (let i = 0; i < points * 2; i++) {
      const radius = i % 2 === 0 ? outerRadius : innerRadius;
      starPoints.push(new Phaser.Geom.Point(
        cx + Math.cos(angle) * radius,
        cy + Math.sin(angle) * radius
      ));
      angle += step;
    }
    return starPoints;
  }

  create() {
    // Small delay for visual smoothness
    this.time.delayedCall(500, () => {
      this.scene.start('MenuScene');
    });
  }
}
