import Phaser from 'phaser';
import { COLORS } from '../config/gameConfig.js';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    const { width, height } = this.cameras.main;
    const cx = width / 2;
    const cy = height / 2;

    // Background
    this.cameras.main.setBackgroundColor(COLORS.background);

    // Loading text
    const loadingText = this.add.text(cx, cy - 50, 'TRAFFIC ESCAPE', {
      fontSize: '32px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#e94560'
    }).setOrigin(0.5);

    // Progress bar background
    const barWidth = 300;
    const barHeight = 20;
    const barBg = this.add.rectangle(cx, cy + 20, barWidth, barHeight, 0x333333).setOrigin(0.5);

    // Progress bar fill
    const barFill = this.add.rectangle(cx - barWidth / 2, cy + 20, 0, barHeight - 4, COLORS.playerCar).setOrigin(0, 0.5);

    // Progress text
    const progressText = this.add.text(cx, cy + 50, '0%', {
      fontSize: '16px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff'
    }).setOrigin(0.5);

    // Update progress
    this.load.on('progress', (value) => {
      barFill.width = (barWidth - 4) * value;
      progressText.setText(Math.round(value * 100) + '%');
    });

    this.load.on('complete', () => {
      loadingText.destroy();
      barBg.destroy();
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
