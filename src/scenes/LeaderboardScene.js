import Phaser from 'phaser';
import { COLORS } from '../config/gameConfig.js';
import LevelManager from '../engine/LevelManager.js';
import StorageManager from '../utils/StorageManager.js';
import { createConfetti, createSparkle } from '../ui/ParticleEffects.js';

const RANK_TIERS = [
  { name: 'Beginner', icon: '\u{1F331}', color: '#95e1d3', threshold: 0 },
  { name: 'Learner', icon: '\u{1F4A1}', color: '#74b9ff', threshold: 15 },
  { name: 'Skilled', icon: '\u26A1', color: '#4ecdc4', threshold: 30 },
  { name: 'Advanced', icon: '\u{1F525}', color: '#ffa502', threshold: 45 },
  { name: 'Expert', icon: '\u{1F31F}', color: '#ff6b6b', threshold: 60 },
  { name: 'Master', icon: '\u{1F48E}', color: '#e94560', threshold: 75 },
  { name: 'Champion', icon: '\u{1F3C6}', color: '#ffd700', threshold: 90 },
];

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
    }).setInteractive({ useHandCursor: true });
    backBtn.on('pointerdown', () => this.scene.start('MenuScene'));

    this.add.text(width / 2, 40, 'Leaderboard', {
      fontSize: '24px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5);

    // Player stats
    const completedCount = levelManager.getCompletedCount();
    const totalLevels = levelManager.getTotalLevels();
    const totalStars = levelManager.getTotalStars();
    const maxStars = levelManager.getMaxStars(); // 120 * 3 = 360

    // Calculate rank
    const completionPercent = totalLevels > 0 ? (completedCount / totalLevels) * 100 : 0;
    const starPercent = maxStars > 0 ? (totalStars / maxStars) * 100 : 0;
    const score = completionPercent * 0.6 + starPercent * 0.4;
    const rank = this.getRank(score);
    const nextRank = this.getNextRank(score);

    // Player stats card
    const cardY = 80;
    const cardH = 180;
    const cardW = width - 40;

    const card = this.add.graphics();
    card.fillGradientStyle(0x1e2a4a, 0x1e2a4a, 0x0f3460, 0x0f3460, 1);
    card.fillRoundedRect(20, cardY, cardW, cardH, 12);

    // Player name
    this.add.text(40, cardY + 18, profile.name, {
      fontSize: '18px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#ffffff'
    });

    // Rank badge
    this.add.text(width - 60, cardY + 28, rank.icon, {
      fontSize: '32px'
    }).setOrigin(0.5);

    this.add.text(width - 60, cardY + 56, rank.name, {
      fontSize: '11px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: rank.color
    }).setOrigin(0.5);

    // Progress stats
    const statsY = cardY + 50;
    this.add.text(40, statsY, `Levels: ${completedCount}/${totalLevels}`, {
      fontSize: '13px',
      fontFamily: 'Arial, sans-serif',
      color: '#aaaaaa'
    });

    this.add.text(40, statsY + 22, `Stars: ${totalStars}/${maxStars}`, {
      fontSize: '13px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffd700'
    });

    // Next rank progress indicator
    if (nextRank) {
      const progressY = statsY + 52;
      const starsNeeded = this.getStarsForNextRank(nextRank, totalLevels, maxStars, totalStars, completedCount);

      this.add.text(40, progressY, `Next: ${nextRank.icon} ${nextRank.name}`, {
        fontSize: '12px',
        fontFamily: 'Arial, sans-serif',
        color: nextRank.color
      });

      // Progress bar to next rank
      const barY = progressY + 22;
      const barWidth = cardW - 40;
      const barHeight = 12;

      this.add.graphics()
        .fillStyle(0x222244, 1)
        .fillRoundedRect(40, barY, barWidth, barHeight, barHeight / 2);

      const progressToNext = this.getProgressToNextRank(score, rank, nextRank);
      const fillW = barWidth * progressToNext;

      if (fillW > 0) {
        const fill = this.add.graphics()
          .fillStyle(Phaser.Display.Color.HexStringToColor(nextRank.color).color, 1);
        fill.fillRoundedRect(40, barY + 1, fillW, barHeight - 2, (barHeight - 2) / 2);

        fill.scaleX = 0;
        this.tweens.add({
          targets: fill,
          scaleX: 1,
          duration: 800,
          ease: 'Power2',
          delay: 300
        });
      }

      if (starsNeeded > 0) {
        this.add.text(40 + barWidth / 2, barY + barHeight / 2, `${starsNeeded} more stars needed`, {
          fontSize: '9px',
          fontFamily: 'Arial, sans-serif',
          color: '#ffffff'
        }).setOrigin(0.5);
      }
    } else {
      // Max rank achieved
      const progressY = statsY + 52;
      this.add.text(40, progressY, 'Maximum rank achieved!', {
        fontSize: '12px',
        fontFamily: 'Arial, sans-serif',
        fontStyle: 'bold',
        color: '#ffd700'
      });
    }

    // Check for rank-up celebration
    this.checkRankUp(storage, rank, width, height);

    // Create scrollable content below
    this.createScrollableContent(width, height, cardY + cardH + 15, rank, completedCount, totalStars);

    this.cameras.main.fadeIn(200);
  }

  createScrollableContent(width, height, startY, currentRank, playerCompleted, playerStars) {
    const container = this.add.container(0, 0);
    let currentY = startY;

    // Rank Tiers section
    const tierHeader = this.add.text(20, currentY, 'Rank Tiers', {
      fontSize: '16px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#ffffff'
    });
    container.add(tierHeader);
    currentY += 28;

    const barWidth = width - 40;
    const barHeight = 28;
    const gap = 5;

    RANK_TIERS.forEach((rank, i) => {
      const y = currentY + i * (barHeight + gap);
      const isCurrent = rank.name === currentRank.name;
      const isAchieved = rank.threshold <= this.getScoreForDisplay(currentRank);

      const bg = this.add.graphics();
      bg.fillStyle(isAchieved ? Phaser.Display.Color.HexStringToColor(rank.color).color : 0x222244, isAchieved ? 0.3 : 0.5);
      bg.fillRoundedRect(20, y, barWidth, barHeight, 6);
      container.add(bg);

      if (isCurrent) {
        const border = this.add.graphics();
        border.lineStyle(2, Phaser.Display.Color.HexStringToColor(rank.color).color, 1);
        border.strokeRoundedRect(20, y, barWidth, barHeight, 6);
        container.add(border);
      }

      const label = this.add.text(32, y + barHeight / 2, `${rank.icon} ${rank.name}`, {
        fontSize: '12px',
        fontFamily: 'Arial, sans-serif',
        fontStyle: isCurrent ? 'bold' : 'normal',
        color: isAchieved ? rank.color : '#555555'
      }).setOrigin(0, 0.5);
      container.add(label);

      if (isCurrent) {
        const youLabel = this.add.text(barWidth + 10, y + barHeight / 2, 'YOU', {
          fontSize: '10px',
          fontFamily: 'Arial, sans-serif',
          fontStyle: 'bold',
          color: rank.color
        }).setOrigin(1, 0.5);
        container.add(youLabel);
      }
    });

    currentY += RANK_TIERS.length * (barHeight + gap) + 20;

    // Global Rankings section
    const rankHeader = this.add.text(20, currentY, 'Global Rankings', {
      fontSize: '16px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#ffffff'
    });
    container.add(rankHeader);
    currentY += 28;

    // Simulated leaderboard entries
    const rankings = [
      { name: 'ProGamer99', stars: 340, levels: 118 },
      { name: 'PuzzleMaster', stars: 320, levels: 115 },
      { name: 'QuickSolver', stars: 295, levels: 108 },
      { name: 'BrainTeaser', stars: 260, levels: 95 },
      { name: 'GridRunner', stars: 230, levels: 85 },
      { name: 'LogicKing', stars: 200, levels: 75 },
      { name: 'CarMover', stars: 170, levels: 65 },
      { name: 'PuzzleFan', stars: 140, levels: 55 },
      { name: 'NewPlayer42', stars: 80, levels: 35 },
      { name: 'Starter101', stars: 30, levels: 12 },
    ];

    const playerEntry = { name: 'You', stars: playerStars, levels: playerCompleted, isPlayer: true };
    rankings.push(playerEntry);
    rankings.sort((a, b) => b.stars - a.stars);

    const itemHeight = 38;
    rankings.slice(0, 12).forEach((entry, i) => {
      const y = currentY + i * itemHeight;
      const isPlayer = entry.isPlayer;

      if (isPlayer) {
        const playerBg = this.add.graphics();
        playerBg.fillStyle(COLORS.playerCar, 0.15);
        playerBg.fillRoundedRect(20, y, width - 40, itemHeight - 4, 6);
        container.add(playerBg);
      }

      const medalColors = ['#ffd700', '#c0c0c0', '#cd7f32'];
      const rankNum = this.add.text(32, y + itemHeight / 2 - 2, `#${i + 1}`, {
        fontSize: '13px',
        fontFamily: 'Arial, sans-serif',
        fontStyle: 'bold',
        color: i < 3 ? medalColors[i] : '#888888'
      }).setOrigin(0, 0.5);
      container.add(rankNum);

      const nameText = this.add.text(65, y + itemHeight / 2 - 2, entry.name, {
        fontSize: '13px',
        fontFamily: 'Arial, sans-serif',
        fontStyle: isPlayer ? 'bold' : 'normal',
        color: isPlayer ? '#e94560' : '#ffffff'
      }).setOrigin(0, 0.5);
      container.add(nameText);

      const starsText = this.add.text(width - 30, y + itemHeight / 2 - 2, `\u2605 ${entry.stars}`, {
        fontSize: '12px',
        fontFamily: 'Arial, sans-serif',
        color: '#ffd700'
      }).setOrigin(1, 0.5);
      container.add(starsText);
    });

    currentY += rankings.length * itemHeight + 40;

    // Enable scrolling for all content
    const contentHeight = currentY;
    if (contentHeight > height) {
      this.input.on('pointermove', (pointer) => {
        if (pointer.isDown) {
          container.y += pointer.velocity.y * 0.02;
          container.y = Phaser.Math.Clamp(container.y, -(contentHeight - height + 80), 0);
        }
      });

      this.input.on('wheel', (pointer, gameObjects, deltaX, deltaY) => {
        container.y -= deltaY * 0.5;
        container.y = Phaser.Math.Clamp(container.y, -(contentHeight - height + 80), 0);
      });
    }
  }

  getRank(score) {
    for (let i = RANK_TIERS.length - 1; i >= 0; i--) {
      if (score >= RANK_TIERS[i].threshold) {
        return RANK_TIERS[i];
      }
    }
    return RANK_TIERS[0];
  }

  getNextRank(score) {
    for (let i = 0; i < RANK_TIERS.length; i++) {
      if (score < RANK_TIERS[i].threshold) {
        return RANK_TIERS[i];
      }
    }
    return null; // Max rank
  }

  getScoreForDisplay(rank) {
    return rank.threshold;
  }

  getProgressToNextRank(score, currentRank, nextRank) {
    if (!nextRank) return 1;
    const range = nextRank.threshold - currentRank.threshold;
    const progress = score - currentRank.threshold;
    return Math.min(Math.max(progress / range, 0), 1);
  }

  getStarsForNextRank(nextRank, totalLevels, maxStars, currentStars, currentCompleted) {
    // Approximate how many more stars are needed to reach the next rank
    // score = completionPercent * 0.6 + starPercent * 0.4
    // We need score >= nextRank.threshold
    // Approximate: assume player completes proportional levels
    const targetScore = nextRank.threshold;
    const currentCompPercent = totalLevels > 0 ? (currentCompleted / totalLevels) * 100 : 0;
    const neededStarPercent = Math.max(0, (targetScore - currentCompPercent * 0.6) / 0.4);
    const neededStars = Math.ceil((neededStarPercent / 100) * maxStars);
    return Math.max(0, neededStars - currentStars);
  }

  checkRankUp(storage, currentRank, width, height) {
    const lastRank = storage.getSetting('lastViewedRank', null);
    storage.saveSetting('lastViewedRank', currentRank.name);

    if (lastRank && lastRank !== currentRank.name) {
      // Check if the new rank is actually higher
      const lastIdx = RANK_TIERS.findIndex(r => r.name === lastRank);
      const currentIdx = RANK_TIERS.findIndex(r => r.name === currentRank.name);

      if (currentIdx > lastIdx) {
        // Rank up celebration
        this.time.delayedCall(500, () => {
          const cx = width / 2;
          const cy = height / 2;
          createConfetti(this, cx, cy - 50, 50);
          createSparkle(this, cx, cy - 50, 10);

          const rankUpText = this.add.text(cx, cy - 50, `Rank Up!\n${currentRank.icon} ${currentRank.name}`, {
            fontSize: '24px',
            fontFamily: 'Arial, sans-serif',
            fontStyle: 'bold',
            color: currentRank.color,
            align: 'center'
          }).setOrigin(0.5).setDepth(100).setAlpha(0);

          this.tweens.add({
            targets: rankUpText,
            alpha: 1,
            scaleX: 1.1,
            scaleY: 1.1,
            duration: 500,
            ease: 'Back.easeOut',
            onComplete: () => {
              this.tweens.add({
                targets: rankUpText,
                alpha: 0,
                y: cy - 80,
                delay: 2000,
                duration: 800,
                onComplete: () => rankUpText.destroy()
              });
            }
          });
        });
      }
    }
  }
}
