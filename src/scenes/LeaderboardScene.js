import Phaser from 'phaser';
import { COLORS } from '../config/gameConfig.js';
import LevelManager from '../engine/LevelManager.js';
import StorageManager from '../utils/StorageManager.js';

export default class LeaderboardScene extends Phaser.Scene {
  constructor() {
    super({ key: 'LeaderboardScene' });
  }

  create() {
    const { width, height } = this.cameras.main;
    this.cameras.main.setBackgroundColor(COLORS.background);

    const levelManager = new LevelManager();
    const storage = new StorageManager();
    const profile = storage.getPlayerProfile();

    // Header
    const backBtn = this.add.text(20, 40, '< Back', {
      fontSize: '18px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff'
    }).setInteractive();
    backBtn.on('pointerdown', () => this.scene.start('MenuScene'));

    this.add.text(width / 2, 40, 'Leaderboard', {
      fontSize: '24px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5);

    // Player stats card
    const cardY = 90;
    const cardH = 160;
    const cardW = width - 40;

    const card = this.add.graphics();
    card.fillGradientStyle(0x1e2a4a, 0x1e2a4a, 0x0f3460, 0x0f3460, 1);
    card.fillRoundedRect(20, cardY, cardW, cardH, 12);

    // Player name
    this.add.text(40, cardY + 20, profile.name, {
      fontSize: '20px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#ffffff'
    });

    // Stats
    const completedCount = levelManager.getCompletedCount();
    const totalLevels = levelManager.getTotalLevels();
    const totalStars = levelManager.getTotalStars();
    const maxStars = levelManager.getMaxStars();

    // Rank calculation
    const completionPercent = totalLevels > 0 ? (completedCount / totalLevels) * 100 : 0;
    const rank = this.calculateRank(completionPercent, totalStars, maxStars);

    // Rank badge
    this.add.text(width - 60, cardY + 30, rank.icon, {
      fontSize: '36px'
    }).setOrigin(0.5);

    this.add.text(width - 60, cardY + 60, rank.name, {
      fontSize: '12px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: rank.color
    }).setOrigin(0.5);

    // Progress stats
    const statsY = cardY + 70;
    this.add.text(40, statsY, `Levels: ${completedCount}/${totalLevels}`, {
      fontSize: '14px',
      fontFamily: 'Arial, sans-serif',
      color: '#aaaaaa'
    });

    this.add.text(40, statsY + 24, `Stars: ${totalStars}/${maxStars}`, {
      fontSize: '14px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffd700'
    });

    // Rank meter
    const meterY = statsY + 55;
    const meterWidth = cardW - 40;
    const meterHeight = 16;

    // Background
    this.add.rectangle(20 + meterWidth / 2 + 20, meterY + cardY - statsY - 60 + statsY, meterWidth, meterHeight, 0x333333)
      .setOrigin(0.5);

    // Fill
    const fillWidth = meterWidth * (completionPercent / 100);
    if (fillWidth > 0) {
      const fill = this.add.rectangle(
        20 + 20 + fillWidth / 2,
        meterY + cardY - statsY - 60 + statsY,
        fillWidth,
        meterHeight - 4,
        Phaser.Display.Color.HexStringToColor(rank.color).color
      ).setOrigin(0.5);

      // Animate fill
      fill.scaleX = 0;
      this.tweens.add({
        targets: fill,
        scaleX: 1,
        duration: 1000,
        ease: 'Power2',
        delay: 300
      });
    }

    // Percentage text
    this.add.text(20 + 20 + meterWidth / 2, meterY + cardY - statsY - 60 + statsY,
      `${Math.round(completionPercent)}%`, {
      fontSize: '10px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5);

    // Rank tiers display
    this.createRankTiers(width, height, rank);

    // Simulated global rankings
    this.createGlobalRankings(width, height, completedCount, totalStars);

    this.cameras.main.fadeIn(200);
  }

  calculateRank(completionPercent, totalStars, maxStars) {
    const starPercent = maxStars > 0 ? (totalStars / maxStars) * 100 : 0;
    const score = completionPercent * 0.6 + starPercent * 0.4;

    if (score >= 90) return { name: 'CHAMPION', icon: '\u{1F3C6}', color: '#ffd700', level: 7 };
    if (score >= 75) return { name: 'MASTER', icon: '\u{1F48E}', color: '#e94560', level: 6 };
    if (score >= 60) return { name: 'EXPERT', icon: '\u{1F31F}', color: '#ff6b6b', level: 5 };
    if (score >= 45) return { name: 'ADVANCED', icon: '\u{1F525}', color: '#ffa502', level: 4 };
    if (score >= 30) return { name: 'SKILLED', icon: '\u26A1', color: '#4ecdc4', level: 3 };
    if (score >= 15) return { name: 'LEARNER', icon: '\u{1F4A1}', color: '#74b9ff', level: 2 };
    return { name: 'BEGINNER', icon: '\u{1F331}', color: '#95e1d3', level: 1 };
  }

  createRankTiers(width, height, currentRank) {
    const startY = 280;
    const ranks = [
      { name: 'Beginner', icon: '\u{1F331}', color: '#95e1d3', level: 1 },
      { name: 'Learner', icon: '\u{1F4A1}', color: '#74b9ff', level: 2 },
      { name: 'Skilled', icon: '\u26A1', color: '#4ecdc4', level: 3 },
      { name: 'Advanced', icon: '\u{1F525}', color: '#ffa502', level: 4 },
      { name: 'Expert', icon: '\u{1F31F}', color: '#ff6b6b', level: 5 },
      { name: 'Master', icon: '\u{1F48E}', color: '#e94560', level: 6 },
      { name: 'Champion', icon: '\u{1F3C6}', color: '#ffd700', level: 7 },
    ];

    this.add.text(20, startY, 'Rank Tiers', {
      fontSize: '16px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#ffffff'
    });

    const barWidth = width - 40;
    const barHeight = 30;
    const gap = 6;

    ranks.forEach((rank, i) => {
      const y = startY + 30 + i * (barHeight + gap);
      const isCurrent = rank.level === currentRank.level;
      const isAchieved = rank.level <= currentRank.level;

      // Bar background
      const bg = this.add.graphics();
      bg.fillStyle(isAchieved ? Phaser.Display.Color.HexStringToColor(rank.color).color : 0x222244, isAchieved ? 0.3 : 0.5);
      bg.fillRoundedRect(20, y, barWidth, barHeight, 6);

      if (isCurrent) {
        bg.lineStyle(2, Phaser.Display.Color.HexStringToColor(rank.color).color, 1);
        bg.strokeRoundedRect(20, y, barWidth, barHeight, 6);
      }

      // Icon and name
      this.add.text(30, y + barHeight / 2, `${rank.icon} ${rank.name}`, {
        fontSize: '13px',
        fontFamily: 'Arial, sans-serif',
        fontStyle: isCurrent ? 'bold' : 'normal',
        color: isAchieved ? rank.color : '#555555'
      }).setOrigin(0, 0.5);

      if (isCurrent) {
        this.add.text(barWidth + 10, y + barHeight / 2, 'YOU', {
          fontSize: '11px',
          fontFamily: 'Arial, sans-serif',
          fontStyle: 'bold',
          color: rank.color
        }).setOrigin(1, 0.5);
      }
    });
  }

  createGlobalRankings(width, height, playerCompleted, playerStars) {
    const startY = 560;

    this.add.text(20, startY, 'Global Rankings', {
      fontSize: '16px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#ffffff'
    });

    // Simulated leaderboard entries
    const rankings = [
      { name: 'ProGamer99', stars: 285, levels: 98 },
      { name: 'PuzzleMaster', stars: 270, levels: 95 },
      { name: 'QuickSolver', stars: 250, levels: 90 },
      { name: 'BrainTeaser', stars: 220, levels: 82 },
      { name: 'GridRunner', stars: 195, levels: 75 },
    ];

    // Insert player
    const playerEntry = { name: 'You', stars: playerStars, levels: playerCompleted, isPlayer: true };
    rankings.push(playerEntry);
    rankings.sort((a, b) => b.stars - a.stars);

    const itemHeight = 40;
    rankings.slice(0, 10).forEach((entry, i) => {
      const y = startY + 35 + i * itemHeight;
      const isPlayer = entry.isPlayer;

      // Background
      if (isPlayer) {
        const bg = this.add.graphics();
        bg.fillStyle(COLORS.playerCar, 0.15);
        bg.fillRoundedRect(20, y, width - 40, itemHeight - 4, 6);
      }

      // Rank number
      const medalColors = ['#ffd700', '#c0c0c0', '#cd7f32'];
      this.add.text(30, y + itemHeight / 2 - 2, `#${i + 1}`, {
        fontSize: '14px',
        fontFamily: 'Arial, sans-serif',
        fontStyle: 'bold',
        color: i < 3 ? medalColors[i] : '#888888'
      }).setOrigin(0, 0.5);

      // Name
      this.add.text(65, y + itemHeight / 2 - 2, entry.name, {
        fontSize: '14px',
        fontFamily: 'Arial, sans-serif',
        fontStyle: isPlayer ? 'bold' : 'normal',
        color: isPlayer ? '#e94560' : '#ffffff'
      }).setOrigin(0, 0.5);

      // Stars
      this.add.text(width - 30, y + itemHeight / 2 - 2, `\u2605 ${entry.stars}`, {
        fontSize: '13px',
        fontFamily: 'Arial, sans-serif',
        color: '#ffd700'
      }).setOrigin(1, 0.5);
    });
  }
}
