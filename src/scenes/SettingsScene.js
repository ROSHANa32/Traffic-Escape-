import Phaser from 'phaser';
import { COLORS, HEX, ANIM } from '../config/gameConfig.js';
import StorageManager from '../utils/StorageManager.js';
import { addBackground, backButton, headerChip, glossyButton } from '../ui/Theme.js';

export default class SettingsScene extends Phaser.Scene {
  constructor() {
    super({ key: 'SettingsScene' });
  }

  create() {
    const { width, height } = this.cameras.main;
    const cx = width / 2;
    addBackground(this, { cloudCount: 3 });
    this.storage = new StorageManager();

    // Header
    backButton(this, 16, 40, () => {
      this.cameras.main.fadeOut(200);
      this.time.delayedCall(200, () => this.scene.start('MenuScene'));
    });

    headerChip(this, cx, 40, 160, 40);
    this.add.text(cx, 40, 'Settings', {
      fontSize: '22px',
      fontFamily: 'Arial Black, Arial, sans-serif',
      fontStyle: 'bold',
      color: HEX.text
    }).setOrigin(0.5);

    let currentY = 110;
    const settingGap = 70;

    // A soft white panel behind the toggles for readability
    const panelTop = currentY - 36;
    const panelBottom = currentY + settingGap * 2 + 36;
    const panel = this.add.graphics();
    panel.fillStyle(0xffffff, 0.9);
    panel.fillRoundedRect(20, panelTop, width - 40, panelBottom - panelTop, 16);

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
    currentY += settingGap + 30;
    this.createDangerButton(cx, currentY, 'Reset All Progress', () => {
      this.showResetConfirmation(cx, height / 2);
    });

    // Credits section
    const creditsY = height - 120;
    this.add.text(cx, creditsY, 'Gridlock Getaway', {
      fontSize: '16px',
      fontFamily: 'Arial Black, Arial, sans-serif',
      fontStyle: 'bold',
      color: HEX.text
    }).setOrigin(0.5);

    this.add.text(cx, creditsY + 25, 'v1.0.0', {
      fontSize: '14px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: HEX.textSecondary
    }).setOrigin(0.5);

    this.add.text(cx, creditsY + 50, 'A mobile puzzle game', {
      fontSize: '13px',
      fontFamily: 'Arial, sans-serif',
      color: HEX.textSecondary
    }).setOrigin(0.5);

    this.cameras.main.fadeIn(200);
  }

  createToggle(cx, y, label, initialValue, onToggle) {
    const width = this.cameras.main.width;
    const toggleWidth = 54;
    const toggleHeight = 30;
    const padding = 36;

    // Label
    this.add.text(padding, y, label, {
      fontSize: '17px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: HEX.text
    }).setOrigin(0, 0.5);

    // Toggle background
    const toggleX = width - padding - toggleWidth / 2;
    const toggleBg = this.add.graphics();
    let isOn = initialValue;

    const drawToggle = () => {
      toggleBg.clear();
      toggleBg.fillStyle(isOn ? COLORS.success : 0xc7d3dc, 1);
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
    return glossyButton(this, x, y, 220, 48, text, 0xff4d4d, callback, { fontSize: 15 });
  }

  showResetConfirmation(cx, cy) {
    const { width, height } = this.cameras.main;

    // Overlay
    const overlay = this.add.rectangle(cx, cy, width, height, COLORS.overlay, 0.55).setDepth(50).setInteractive();

    // Panel
    const panelW = Math.min(width * 0.85, 300);
    const panelH = 200;
    const panel = this.add.graphics().setDepth(51);
    panel.fillStyle(0x123047, 0.3);
    panel.fillRoundedRect(cx - panelW / 2, cy - panelH / 2 + 6, panelW, panelH, 18);
    panel.fillStyle(0xffffff, 1);
    panel.fillRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 18);
    panel.lineStyle(3, 0xff4d4d, 0.6);
    panel.strokeRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 18);

    // Warning text
    const warnText = this.add.text(cx, cy - 60, 'Reset Progress?', {
      fontSize: '20px',
      fontFamily: 'Arial Black, Arial, sans-serif',
      fontStyle: 'bold',
      color: HEX.player
    }).setOrigin(0.5).setDepth(52);

    const descText = this.add.text(cx, cy - 25, 'This will delete all your\nsaved progress and stars.', {
      fontSize: '14px',
      fontFamily: 'Arial, sans-serif',
      fontStyle: 'bold',
      color: HEX.textSecondary,
      align: 'center'
    }).setOrigin(0.5).setDepth(52);

    // Confirm button
    const confirmBtn = this.add.container(cx - 60, cy + 50).setDepth(52);
    const confirmBg = this.add.graphics();
    confirmBg.fillStyle(0xff4d4d, 1);
    confirmBg.fillRoundedRect(-50, -20, 100, 40, 10);
    const confirmText = this.add.text(0, 0, 'Reset', {
      fontSize: '15px',
      fontFamily: 'Arial Black, Arial, sans-serif',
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
        fontFamily: 'Arial Black, Arial, sans-serif',
        fontStyle: 'bold',
        color: HEX.primary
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
    cancelBg.fillStyle(0x607d9b, 1);
    cancelBg.fillRoundedRect(-50, -20, 100, 40, 10);
    const cancelText = this.add.text(0, 0, 'Cancel', {
      fontSize: '15px',
      fontFamily: 'Arial Black, Arial, sans-serif',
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
