import Phaser from 'phaser';
import { getRankInfo } from '../engine/RankSystem.js';

/**
 * A self-contained, always-visible rank meter.
 *
 * Shows the player's current rank badge, name, a glossy progress bar toward the
 * next rank, and their star total. It renders the same for brand-new players
 * (Rookie, empty bar) as for veterans, so EVERY user always sees their rank.
 *
 * Usage:
 *   const meter = createRankMeter(scene, x, y, { width: 300, levelManager });
 *   // returns a Phaser.Container centered on (x, y)
 */
export function createRankMeter(scene, x, y, options = {}) {
  const width = options.width || 300;
  const height = options.height || 78;
  const levelManager = options.levelManager;
  const animate = options.animate !== false;

  const info = getRankInfo(levelManager);
  const accent = Phaser.Display.Color.HexStringToColor(info.rank.color).color;

  const container = scene.add.container(x, y);
  const halfW = width / 2;
  const halfH = height / 2;

  // --- Card background: drop shadow, gradient body, accent border + top gloss ---
  const card = scene.add.graphics();
  card.fillStyle(0x000000, 0.3);
  card.fillRoundedRect(-halfW + 3, -halfH + 5, width, height, 16);
  card.fillGradientStyle(0x232c4a, 0x232c4a, 0x141a30, 0x141a30, 1);
  card.fillRoundedRect(-halfW, -halfH, width, height, 16);
  card.lineStyle(2, accent, 0.85);
  card.strokeRoundedRect(-halfW, -halfH, width, height, 16);
  // top gloss strip
  card.fillStyle(0xffffff, 0.06);
  card.fillRoundedRect(-halfW + 4, -halfH + 4, width - 8, height * 0.32, 12);
  container.add(card);

  // --- Badge medallion on the left ---
  const badgeX = -halfW + 34;
  const badge = scene.add.graphics();
  badge.fillStyle(accent, 0.18);
  badge.fillCircle(badgeX, 0, 26);
  badge.lineStyle(2, accent, 0.9);
  badge.strokeCircle(badgeX, 0, 26);
  container.add(badge);

  const icon = scene.add.text(badgeX, 0, info.rank.icon, { fontSize: '28px' }).setOrigin(0.5);
  container.add(icon);

  // --- "RANK" label + rank name ---
  const textX = -halfW + 72;
  const rankLabel = scene.add.text(textX, -halfH + 12, 'YOUR RANK', {
    fontSize: '10px',
    fontFamily: 'Arial, sans-serif',
    fontStyle: 'bold',
    color: '#8c93b0'
  }).setOrigin(0, 0);
  container.add(rankLabel);

  const rankName = scene.add.text(textX, -halfH + 24, info.rank.name.toUpperCase(), {
    fontSize: '20px',
    fontFamily: 'Arial Black, Arial, sans-serif',
    fontStyle: 'bold',
    color: info.rank.color
  }).setOrigin(0, 0);
  container.add(rankName);

  // --- Star total on the right of the name row ---
  const starText = scene.add.text(halfW - 14, -halfH + 16, `\u2605 ${info.totalStars}`, {
    fontSize: '14px',
    fontFamily: 'Arial, sans-serif',
    fontStyle: 'bold',
    color: '#ffd700'
  }).setOrigin(1, 0);
  container.add(starText);

  // --- Progress bar toward next rank ---
  const barX = textX;
  const barY = halfH - 20;
  const barWidth = (halfW - 14) - barX; // from text column to right padding
  const barHeight = 9;

  const track = scene.add.graphics();
  track.fillStyle(0x0d1124, 1);
  track.fillRoundedRect(barX, barY, barWidth, barHeight, barHeight / 2);
  container.add(track);

  const fillW = Math.max(0, barWidth * info.progressToNext);
  if (fillW > 2) {
    const fill = scene.add.graphics();
    fill.fillStyle(accent, 1);
    fill.fillRoundedRect(barX, barY, fillW, barHeight, barHeight / 2);
    fill.fillStyle(0xffffff, 0.25);
    fill.fillRoundedRect(barX, barY, fillW, barHeight / 2, barHeight / 2);
    container.add(fill);
    if (animate) {
      // Grow the fill from the left edge of the track using a reveal mask.
      const maskShape = scene.make.graphics({ x: 0, y: 0, add: false });
      const mask = maskShape.createGeometryMask();
      fill.setMask(mask);
      const drawMask = (w) => {
        maskShape.clear();
        maskShape.fillStyle(0xffffff);
        // mask geometry is in world space; offset by the meter container origin
        maskShape.fillRect(x + barX, y + barY - 2, w, barHeight + 4);
      };
      const prog = { w: 0 };
      drawMask(0);
      scene.tweens.add({
        targets: prog,
        w: fillW,
        duration: 700,
        ease: 'Cubic.easeOut',
        delay: 150,
        onUpdate: () => drawMask(prog.w),
        onComplete: () => { fill.clearMask(true); }
      });
    }
  }

  // --- Caption under the bar: progress to next rank, or maxed ---
  let caption;
  if (info.nextRank) {
    caption = `${info.completed}/${info.totalLevels} levels  \u2022  Next: ${info.nextRank.name}`;
  } else {
    caption = `${info.completed}/${info.totalLevels} levels  \u2022  Max rank reached!`;
  }
  const captionText = scene.add.text(barX, barY - 9, caption, {
    fontSize: '10px',
    fontFamily: 'Arial, sans-serif',
    color: '#9aa0bd'
  }).setOrigin(0, 0.5);
  container.add(captionText);

  // subtle idle pulse on the badge so the meter feels alive
  if (animate) {
    scene.tweens.add({
      targets: icon,
      scaleX: 1.08, scaleY: 1.08,
      duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
    });
  }

  container.setSize(width, height);
  return container;
}

/**
 * A compact one-line rank chip for the in-game HUD.
 * Returns a Phaser.Container anchored by its center.
 */
export function createRankChip(scene, x, y, options = {}) {
  const levelManager = options.levelManager;
  const info = getRankInfo(levelManager);
  const accent = Phaser.Display.Color.HexStringToColor(info.rank.color).color;

  const container = scene.add.container(x, y);
  const label = `${info.rank.name}`;

  const tmp = scene.add.text(0, 0, label, {
    fontSize: '12px', fontFamily: 'Arial, sans-serif', fontStyle: 'bold'
  });
  const textW = tmp.width;
  tmp.destroy();

  const padL = 26, padR = 12;
  const w = padL + textW + padR + 26;
  const h = 26;

  const bg = scene.add.graphics();
  bg.fillStyle(0x141a30, 0.92);
  bg.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
  bg.lineStyle(1.5, accent, 0.9);
  bg.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
  container.add(bg);

  const icon = scene.add.text(-w / 2 + 14, 0, info.rank.icon, { fontSize: '15px' }).setOrigin(0.5);
  container.add(icon);

  const name = scene.add.text(-w / 2 + padL, 0, label, {
    fontSize: '12px', fontFamily: 'Arial, sans-serif', fontStyle: 'bold', color: info.rank.color
  }).setOrigin(0, 0.5);
  container.add(name);

  const stars = scene.add.text(w / 2 - 10, 0, `\u2605${info.totalStars}`, {
    fontSize: '11px', fontFamily: 'Arial, sans-serif', color: '#ffd700'
  }).setOrigin(1, 0.5);
  container.add(stars);

  container.setSize(w, h);
  return container;
}
