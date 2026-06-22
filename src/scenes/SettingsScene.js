import Phaser from 'phaser';
import { COLORS, ANIM } from '../config/gameConfig.js';
import StorageManager from '../utils/StorageManager.js';

export default class SettingsScene extends Phaser.Scene {
  constructor() {
    super({ key: 'SettingsScene' });
  }

  create() {
    const { width, height } = this.cameras.main;
    const cx = width / 2;
    this.cameras.main.setBackgroundColor(COLORS.background);
    this.storage = new StorageManager();

    // Header
    const backBtn = this.add.text(20, 40, '< Back', {
      fontSize: '18px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff'
    }).setInteractive({ useHandCursor: true });
    backBtn.on('pointerdown', () => {
      this.cameras.main.fadeOut(200);
      this.time.delayedCall(200, () => this.scene.start('MenuScene'));
    });

    this.add.text(cx, 40, 'Settings', {
      fontSize: '24px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5);

    let currentY = 100;
    const settingGap = 70;

    // Sound Effects Toggle
    currentY = this.createToggle(cx, currentY, 'Sound Effects',
      this.storage.getSetting('sfxEnabled', true),
      (enabled) => {
        this.storage.saveSetting('sfxEnabled', enabled);
      }
    );

    // Music Toggle
    currentY += settingGap;
    currentY = this.createToggle(cx, currentY, 'Music',
      this.storage.getSetting('musicEnabled', true),
      (enabled) => {
        this.storage.saveSetting('musicEnabled', enabled);
      }
    );

    // Haptic Feedback Toggle
    currentY += settingGap;
    currentY = this.createToggle(cx, currentY, 'Haptic Feedback',
      this.storage.getSetting('hapticEnabled', true),
      (enabled) => {
        this.storage.saveSetting('hapticEnabled', enabled);
      }
    );

    // Reset Progress Button
    currentY += settingGap + 20;
    this.createDangerButton(cx, currentY, 'Reset All Progress', () => {
      this.showResetConfirmation(cx, height / 2);
    });

    // Credits section
    const creditsY = height - 120;
    this.add.text(cx, creditsY, 'Traffic Puzzle Escape', {
      fontSize: '16px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#aaaaaa'
    }).setOrigin(0.5);

    this.add.text(cx, creditsY + 25, 'v1.0.0', {
      fontSize: '14px',
      fontFamily: 'Arial, sans-serif',
      color: '#666666'
    }).setOrigin(0.5);

    this.add.text(cx, creditsY + 50, 'A mobile puzzle game', {
      fontSize: '13px',
      fontFamily: 'Arial, sans-serif',
      color: '#555555'
    }).setOrigin(0.5);

    this.cameras.main.fadeIn(200);
  }

  createToggle(cx, y, label, initialValue, onToggle) {
    const width = this.cameras.main.width;
    const toggleWidth = 54;
    const toggleHeight = 30;
    const padding = 30;

    // Label
    this.add.text(padding, y, label, {
      fontSize: '17px',
      fontFamily: 'Arial, sans-serif',
      color: '#ffffff'
    }).setOrigin(0, 0.5);

    // Toggle background
    const toggleX = width - padding - toggleWidth / 2;
    const toggleBg = this.add.graphics();
    let isOn = initialValue;

    const drawToggle = () => {
      toggleBg.clear();
      toggleBg.fillStyle(isOn ? 0x4ecdc4 : 0x444444, 1);
      toggleBg.fillRoundedRect(toggleX - toggleWidth / 2, y - toggleHeight / 2, toggleWidth, toggleHeight, toggleHeight / 2);

      // Knob
      const knobX = isOn ? toggleX + toggleWidth / 2 - toggleHeight / 2 : toggleX - toggleWidth / 2 + toggleHeight / 2;
      toggleBg.fillStyle(0xffffff, 1);
      toggleBg.fillCircle(knobX, y, toggleHeight / 2 - 3);
    };

    drawToggle();

    // Interactive zone
    const hitArea = this.add.rectangle(toggleX, y, toggleWidth + 20, toggleHeight + 20, 0x000000, 0)
      .setInteractive({ useHandCursor: true });

    hitArea.on('pointerdown', () => {
      isOn = !isOn;
      drawToggle();
      onToggle(isOn);
    });

    return y;
  }

  createDangerButton(x, y, text, callback) {
    const btnWidth = 220;
    const btnHeight = 48;
    const container = this.add.container(x, y);

    const bg = this.add.graphics();
    bg.fillStyle(0x442222, 1);
    bg.lineStyle(2, 0xe94560, 0.8);
    bg.fillRoundedRect(-btnWidth / 2, -btnHeight / 2, btnWidth, btnHeight, 10);
    bg.strokeRoundedRect(-btnWidth / 2, -btnHeight / 2, btnWidth, btnHeight, 10);

    const btnText = this.add.text(0, 0, text, {
      fontSize: '15px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#e94560'
    }).setOrigin(0.5);

    container.add([bg, btnText]);
    container.setSize(btnWidth, btnHeight);
    container.setInteractive({ useHandCursor: true });

    container.on('pointerdown', () => {
      this.tweens.add({
        targets: container,
        scaleX: 0.95,
        scaleY: 0.95,
        duration: 80,
        yoyo: true,
        onComplete: callback
      });
    });
  }

  showResetConfirmation(cx, cy) {
    const { width, height } = this.cameras.main;

    // Overlay
    const overlay = this.add.rectangle(cx, cy, width, height, 0x000000, 0.7).setDepth(50).setInteractive();

    // Panel
    const panelW = Math.min(width * 0.85, 300);
    const panelH = 200;
    const panel = this.add.graphics().setDepth(51);
    panel.fillStyle(0x1e2a4a, 1);
    panel.fillRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 14);
    panel.lineStyle(2, 0xe94560, 0.5);
    panel.strokeRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 14);

    // Warning text
    const warnText = this.add.text(cx, cy - 60, 'Reset Progress?', {
      fontSize: '20px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#e94560'
    }).setOrigin(0.5).setDepth(52);

    const descText = this.add.text(cx, cy - 25, 'This will delete all your\nsaved progress and stars.', {
      fontSize: '14px',
      fontFamily: 'Arial, sans-serif',
      color: '#aaaaaa',
      align: 'center'
    }).setOrigin(0.5).setDepth(52);

    // Confirm button
    const confirmBtn = this.add.container(cx - 60, cy + 50).setDepth(52);
    const confirmBg = this.add.graphics();
    confirmBg.fillStyle(0xe94560, 1);
    confirmBg.fillRoundedRect(-50, -20, 100, 40, 8);
    const confirmText = this.add.text(0, 0, 'Reset', {
      fontSize: '15px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5);
    confirmBtn.add([confirmBg, confirmText]);
    confirmBtn.setSize(100, 40).setInteractive({ useHandCursor: true });

    confirmBtn.on('pointerdown', () => {
      this.storage.clearAll();
      this.closeDialog([overlay, panel, warnText, descText, confirmBtn, cancelBtn]);
      // Show confirmation feedback
      const done = this.add.text(cx, cy, 'Progress Reset!', {
        fontSize: '18px',
        fontFamily: 'Arial, sans-serif',
        fontStyle: 'bold',
        color: '#4ecdc4'
      }).setOrigin(0.5).setDepth(100);
      this.tweens.add({
        targets: done,
        alpha: 0,
        y: cy - 30,
        duration: 1500,
        onComplete: () => done.destroy()
      });
    });

    // Cancel button
    const cancelBtn = this.add.container(cx + 60, cy + 50).setDepth(52);
    const cancelBg = this.add.graphics();
    cancelBg.fillStyle(0x333333, 1);
    cancelBg.fillRoundedRect(-50, -20, 100, 40, 8);
    const cancelText = this.add.text(0, 0, 'Cancel', {
      fontSize: '15px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5);
    cancelBtn.add([cancelBg, cancelText]);
    cancelBtn.setSize(100, 40).setInteractive({ useHandCursor: true });

    cancelBtn.on('pointerdown', () => {
      this.closeDialog([overlay, panel, warnText, descText, confirmBtn, cancelBtn]);
    });
  }

  closeDialog(elements) {
    elements.forEach(el => {
      if (el && el.destroy) el.destroy();
    });
  }
}
