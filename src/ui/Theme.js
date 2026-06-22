import Phaser from 'phaser';
import { COLORS, HEX, ANIM } from '../config/gameConfig.js';

/**
 * Shared visual helpers that give every scene the same bright, polished,
 * Play-Store-style look. Everything is drawn programmatically with Phaser
 * graphics so there are no external/trademarked assets.
 */

/**
 * Paints the cheerful sky-blue gradient backdrop with a soft grass band and a
 * few drifting clouds. Call this first in every scene's create()/preload().
 * Returns nothing; all elements sit at a negative depth behind the UI.
 */
export function addBackground(scene, options = {}) {
  const { width, height } = scene.cameras.main;
  scene.cameras.main.setBackgroundColor(COLORS.background);

  const sky = scene.add.graphics().setDepth(-100);
  sky.fillGradientStyle(COLORS.bgTop, COLORS.bgTop, COLORS.bgBottom, COLORS.bgBottom, 1);
  sky.fillRect(0, 0, width, height);

  // soft grass band along the very bottom for a grounded, friendly feel
  const groundH = Math.max(36, height * 0.06);
  const ground = scene.add.graphics().setDepth(-99);
  ground.fillStyle(COLORS.ground, 1);
  ground.fillRect(0, height - groundH, width, groundH);
  ground.fillStyle(0xffffff, 0.12);
  ground.fillRect(0, height - groundH, width, 4);

  if (options.clouds !== false) {
    addClouds(scene, width, height, options.cloudCount != null ? options.cloudCount : 4);
  }
}

/** A handful of slow-drifting soft clouds for atmosphere. */
export function addClouds(scene, width, height, count = 4) {
  for (let i = 0; i < count; i++) {
    const cy = Phaser.Math.Between(Math.round(height * 0.05), Math.round(height * 0.45));
    const scale = Phaser.Math.FloatBetween(0.7, 1.3);
    const cloud = drawCloud(scene).setDepth(-98);
    cloud.setScale(scale).setAlpha(0.9);
    cloud.x = Phaser.Math.Between(0, width);
    cloud.y = cy;
    const speed = Phaser.Math.Between(26000, 48000);
    const drift = () => {
      cloud.x = -90;
      scene.tweens.add({
        targets: cloud,
        x: width + 90,
        duration: speed,
        ease: 'Linear',
        onComplete: drift,
      });
    };
    // start partway across so they don't all line up
    scene.tweens.add({
      targets: cloud,
      x: width + 90,
      duration: speed * (1 - cloud.x / (width + 90)),
      ease: 'Linear',
      onComplete: drift,
    });
  }
}

/** A single fluffy cloud as a Container of overlapping white blobs. */
export function drawCloud(scene) {
  const c = scene.add.container(0, 0);
  const g = scene.add.graphics();
  g.fillStyle(COLORS.cloud, 1);
  g.fillCircle(0, 0, 18);
  g.fillCircle(20, -6, 22);
  g.fillCircle(44, 2, 16);
  g.fillRoundedRect(-10, 2, 60, 16, 8);
  c.add(g);
  return c;
}

/**
 * Creates a chunky, glossy, tactile button as a Phaser.Container centred on
 * (x, y). Soft drop shadow, vertical colour gradient, a glossy top highlight,
 * a press-down/pop animation, and hover scaling.
 *
 * @returns {Phaser.GameObjects.Container}
 */
export function glossyButton(scene, x, y, w, h, label, color, onClick, opts = {}) {
  const radius = opts.radius != null ? opts.radius : 16;
  const disabled = !!opts.disabled;
  const fontSize = opts.fontSize || Math.round(h * 0.36);
  const container = scene.add.container(x, y);

  const darker = Phaser.Display.Color.IntegerToColor(color).darken(26).color;

  // drop shadow
  const shadow = scene.add.graphics();
  shadow.fillStyle(0x123047, disabled ? 0.12 : 0.28);
  shadow.fillRoundedRect(-w / 2, -h / 2 + 6, w, h, radius);

  // body gradient
  const bg = scene.add.graphics();
  bg.fillGradientStyle(color, color, darker, darker, disabled ? 0.55 : 1);
  bg.fillRoundedRect(-w / 2, -h / 2, w, h, radius);
  // glossy top highlight
  bg.fillStyle(0xffffff, disabled ? 0.06 : 0.22);
  bg.fillRoundedRect(-w / 2 + 5, -h / 2 + 5, w - 10, h * 0.4, radius - 4);
  // crisp inner rim
  bg.lineStyle(2, 0xffffff, disabled ? 0.08 : 0.35);
  bg.strokeRoundedRect(-w / 2, -h / 2, w, h, radius);

  const txt = scene.add.text(0, 0, label, {
    fontSize: fontSize + 'px',
    fontFamily: 'Arial Black, Arial, sans-serif',
    fontStyle: 'bold',
    color: disabled ? '#e9eef2' : '#ffffff',
  }).setOrigin(0.5);
  txt.setShadow(0, 2, '#0a2030', 3);

  const children = [shadow, bg, txt];
  if (opts.icon) {
    const ic = scene.add.text(-w / 2 + h * 0.5, 0, opts.icon, {
      fontSize: Math.round(h * 0.42) + 'px',
    }).setOrigin(0.5);
    children.push(ic);
    txt.x = h * 0.18; // nudge label right of the icon
  }
  container.add(children);

  container.setSize(w, h);
  if (!disabled || opts.alwaysInteractive) {
    container.setInteractive({ useHandCursor: true });
    container.on('pointerover', () => { if (!disabled) container.setScale(1.03); });
    container.on('pointerout', () => container.setScale(1));
    container.on('pointerdown', () => {
      scene.tweens.add({
        targets: container,
        scaleX: 0.94, scaleY: 0.94,
        duration: ANIM.buttonPress,
        yoyo: true,
        onComplete: () => onClick && onClick(),
      });
    });
  }
  return container;
}

/**
 * A pill-shaped "< Back" control for sub-screens. Returns the container.
 */
export function backButton(scene, x, y, onClick) {
  const w = 84, h = 36;
  const c = scene.add.container(x + w / 2, y);
  const g = scene.add.graphics();
  g.fillStyle(0xffffff, 0.92);
  g.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
  g.lineStyle(2, COLORS.boardFrame, 0.25);
  g.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
  const t = scene.add.text(0, 0, '\u2039 Back', {
    fontSize: '16px', fontFamily: 'Arial, sans-serif', fontStyle: 'bold', color: HEX.text,
  }).setOrigin(0.5);
  c.add([g, t]);
  c.setSize(w, h).setInteractive({ useHandCursor: true });
  c.on('pointerdown', () => {
    scene.tweens.add({ targets: c, scaleX: 0.93, scaleY: 0.93, duration: 80, yoyo: true, onComplete: () => onClick && onClick() });
  });
  return c;
}

/**
 * A soft white rounded "title chip" so dark text reads clearly over the sky.
 */
export function headerChip(scene, x, y, w, h, opts = {}) {
  const g = scene.add.graphics();
  g.fillStyle(0xffffff, opts.alpha != null ? opts.alpha : 0.82);
  g.fillRoundedRect(x - w / 2, y - h / 2, w, h, opts.radius != null ? opts.radius : h / 2);
  if (opts.stroke !== false) {
    g.lineStyle(2, COLORS.boardFrame, 0.12);
    g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, opts.radius != null ? opts.radius : h / 2);
  }
  return g;
}

/**
 * Draws a glossy, top-down cartoon vehicle into the given Container, centred at
 * its origin. Used by GameScene for the board pieces and MenuScene for the
 * decorative driving car so the art style is consistent everywhere.
 *
 * @param {Phaser.GameObjects.Container} container
 * @param {object} cfg { w, h, orientation, color, isPlayer }
 */
export function drawVehicle(scene, container, cfg) {
  const { w, h, orientation = 'horizontal', color, isPlayer = false } = cfg;
  const horizontal = orientation === 'horizontal';
  const baseColor = Phaser.Display.Color.IntegerToColor(color);
  const dark = baseColor.clone().darken(24).color;
  const darker = baseColor.clone().darken(42).color;
  const light = baseColor.clone().brighten(28).color;
  const radius = Math.min(w, h) * 0.32;

  // contact shadow
  const shadow = scene.add.graphics();
  shadow.fillStyle(0x123047, 0.22);
  shadow.fillRoundedRect(-w / 2 + 3, -h / 2 + 5, w, h, radius);
  container.add(shadow);

  // body with a vertical gloss gradient
  const body = scene.add.graphics();
  if (horizontal) {
    body.fillGradientStyle(light, light, dark, dark, 1);
  } else {
    body.fillGradientStyle(light, dark, light, dark, 1);
  }
  body.fillRoundedRect(-w / 2, -h / 2, w, h, radius);
  // darker chassis rim
  body.lineStyle(2, darker, 0.6);
  body.strokeRoundedRect(-w / 2, -h / 2, w, h, radius);
  container.add(body);

  // cabin / windshield glass (a lighter inset capsule running along the length)
  const glass = scene.add.graphics();
  glass.fillStyle(0xdff3ff, 0.85);
  const inset = Math.min(w, h) * 0.22;
  if (horizontal) {
    const gw = w * 0.42;
    glass.fillRoundedRect(-gw / 2, -h / 2 + inset, gw, h - inset * 2, radius * 0.5);
  } else {
    const gh = h * 0.42;
    glass.fillRoundedRect(-w / 2 + inset, -gh / 2, w - inset * 2, gh, radius * 0.5);
  }
  // window divider
  glass.fillStyle(darker, 0.35);
  if (horizontal) glass.fillRect(-1, -h / 2 + inset, 2, h - inset * 2);
  else glass.fillRect(-w / 2 + inset, -1, w - inset * 2, 2);
  container.add(glass);

  // glossy top highlight strip
  const gloss = scene.add.graphics();
  gloss.fillStyle(0xffffff, 0.22);
  if (horizontal) {
    gloss.fillRoundedRect(-w / 2 + 4, -h / 2 + 4, w - 8, h * 0.26, radius * 0.5);
  } else {
    gloss.fillRoundedRect(-w / 2 + 4, -h / 2 + 4, w * 0.32, h - 8, radius * 0.5);
  }
  container.add(gloss);

  // headlights at the "front" (right for horizontal, top for vertical)
  const lights = scene.add.graphics();
  lights.fillStyle(0xfff4c2, 0.95);
  const lr = Math.max(2.5, Math.min(w, h) * 0.07);
  if (horizontal) {
    lights.fillCircle(w / 2 - lr * 1.6, -h / 4, lr);
    lights.fillCircle(w / 2 - lr * 1.6, h / 4, lr);
  } else {
    lights.fillCircle(-w / 4, -h / 2 + lr * 1.6, lr);
    lights.fillCircle(w / 4, -h / 2 + lr * 1.6, lr);
  }
  container.add(lights);

  // the hero car gets a small forward arrow so the goal is obvious
  if (isPlayer) {
    const arrow = scene.add.text(
      horizontal ? w * 0.18 : 0,
      horizontal ? 0 : -h * 0.18,
      horizontal ? '\u25B6' : '\u25B2',
      { fontSize: Math.round(Math.min(w, h) * 0.34) + 'px', color: '#ffffff' }
    ).setOrigin(0.5);
    arrow.setShadow(0, 1, '#7a1414', 2);
    container.add(arrow);
  }
}
