import Phaser from 'phaser';
import { COLORS, HEX, ANIM } from '../config/gameConfig.js';

/**
 * Shared visual helpers that give every scene the same polished, casual
 * "Traffic Escape!" look — a soft foggy-daylight sky, a city block surround
 * (pitched-roof houses, trees, grass), grey asphalt roads, and glossy overhead
 * cartoon cars. Everything is drawn programmatically with Phaser graphics so
 * there are no external/trademarked assets.
 */

/**
 * Paints the soft, hazy daylight backdrop with a grass band, a sprinkling of
 * little houses + trees along the bottom, and a few drifting fog wisps. Call
 * this first in every scene's create()/preload(). All elements sit at a
 * negative depth behind the UI.
 */
export function addBackground(scene, options = {}) {
  const { width, height } = scene.cameras.main;
  scene.cameras.main.setBackgroundColor(COLORS.background);

  const sky = scene.add.graphics().setDepth(-100);
  sky.fillGradientStyle(COLORS.bgTop, COLORS.bgTop, COLORS.bgBottom, COLORS.bgBottom, 1);
  sky.fillRect(0, 0, width, height);

  // grass band along the bottom — the city sits on it
  const groundH = Math.max(70, height * 0.12);
  const ground = scene.add.graphics().setDepth(-95);
  ground.fillStyle(COLORS.ground, 1);
  ground.fillRect(0, height - groundH, width, groundH);
  ground.fillStyle(COLORS.grassDark, 0.5);
  ground.fillRect(0, height - groundH, width, 5);

  // a friendly little skyline of houses + trees along the grass band
  if (options.city !== false) {
    drawCityStrip(scene, 0, height - groundH + 6, width, -94);
  }

  if (options.clouds !== false) {
    addClouds(scene, width, height, options.cloudCount != null ? options.cloudCount : 3);
  }
}

/** A row of small houses interspersed with trees, sitting on the grass band. */
export function drawCityStrip(scene, x, baseY, width, depth = -94) {
  let cx = x + 18;
  let i = 0;
  while (cx < x + width - 10) {
    if (i % 3 === 1) {
      const t = drawTree(scene, Phaser.Math.Between(14, 18)).setDepth(depth);
      t.setPosition(cx, baseY - 4);
      cx += 34;
    } else {
      const w = Phaser.Math.Between(34, 46);
      const h = Phaser.Math.Between(26, 36);
      const house = drawHouse(scene, w, h, i % 2 === 0).setDepth(depth);
      house.setPosition(cx + w / 2, baseY - h / 2);
      cx += w + 12;
    }
    i++;
  }
}

/** A single cartoon house (cream wall + pitched roof) as a Container. */
export function drawHouse(scene, w, h, brownRoof = true) {
  const c = scene.add.container(0, 0);
  const g = scene.add.graphics();
  const wall = brownRoof ? COLORS.houseWall : COLORS.houseWallAlt;
  const roof = brownRoof ? COLORS.roofBrown : COLORS.roofDark;

  // soft shadow on the grass
  g.fillStyle(0x2b3a2b, 0.12);
  g.fillEllipse(0, h / 2 + 3, w * 1.1, 8);
  // wall
  g.fillStyle(wall, 1);
  g.fillRoundedRect(-w / 2, -h / 2 + h * 0.34, w, h * 0.66, 3);
  // pitched roof (triangle overhanging the wall)
  g.fillStyle(roof, 1);
  g.fillTriangle(-w / 2 - 3, -h / 2 + h * 0.34, w / 2 + 3, -h / 2 + h * 0.34, 0, -h / 2);
  // door + window
  g.fillStyle(roof, 0.85);
  g.fillRoundedRect(-w * 0.14, h * 0.06, w * 0.28, h * 0.28, 2);
  g.fillStyle(0xbfe2f0, 0.95);
  g.fillRoundedRect(w * 0.12, -h * 0.02, w * 0.2, w * 0.2, 2);
  c.add(g);
  return c;
}

/** A single round cartoon tree as a Container. */
export function drawTree(scene, r = 16) {
  const c = scene.add.container(0, 0);
  const g = scene.add.graphics();
  g.fillStyle(0x2b3a2b, 0.12);
  g.fillEllipse(0, r * 1.1, r * 1.4, 6);
  g.fillStyle(COLORS.treeTrunk, 1);
  g.fillRoundedRect(-r * 0.16, 0, r * 0.32, r * 1.1, 2);
  g.fillStyle(COLORS.treeLeafDark, 1);
  g.fillCircle(0, -r * 0.2, r);
  g.fillStyle(COLORS.treeLeaf, 1);
  g.fillCircle(-r * 0.3, -r * 0.45, r * 0.7);
  g.fillCircle(r * 0.35, -r * 0.3, r * 0.6);
  c.add(g);
  return c;
}

/**
 * Draws the chunky, slightly-tilted golden "TRAFFIC ESCAPE!" wordmark centred
 * at (x, y) as a Container. An original stylized text treatment — bold filled
 * lettering with a dark outline and a soft drop shadow (no trademarked font).
 *
 * @returns {Phaser.GameObjects.Container}
 */
export function drawTitle(scene, x, y, opts = {}) {
  const fontSize = opts.fontSize || 52;
  const container = scene.add.container(x, y);
  const style = {
    fontSize: fontSize + 'px',
    fontFamily: 'Arial Black, Arial, sans-serif',
    fontStyle: 'bold',
    color: HEX.titleFill,
    align: 'center',
    stroke: HEX.titleStroke,
    strokeThickness: Math.max(5, Math.round(fontSize * 0.14)),
  };

  // soft drop shadow underneath
  const shadow = scene.add.text(0, 4, 'TRAFFIC\nESCAPE!', {
    ...style, color: '#2a1d05', stroke: '#2a1d05',
  }).setOrigin(0.5).setAlpha(0.35);
  shadow.setLineSpacing(-fontSize * 0.12);

  const title = scene.add.text(0, 0, 'TRAFFIC\nESCAPE!', style).setOrigin(0.5);
  title.setLineSpacing(-fontSize * 0.12);
  // subtle inner gloss along the top of the lettering
  title.setShadow(0, 2, '#c9961c', 0, true, false);

  container.add([shadow, title]);
  container.setAngle(opts.angle != null ? opts.angle : -4);
  container.setData('titleText', title);
  return container;
}

/** A handful of slow-drifting soft fog wisps for atmosphere. */
export function addClouds(scene, width, height, count = 3) {
  for (let i = 0; i < count; i++) {
    const cy = Phaser.Math.Between(Math.round(height * 0.05), Math.round(height * 0.4));
    const scale = Phaser.Math.FloatBetween(0.8, 1.5);
    const cloud = drawCloud(scene).setDepth(-98);
    cloud.setScale(scale).setAlpha(0.7);
    cloud.x = Phaser.Math.Between(0, width);
    cloud.y = cy;
    const speed = Phaser.Math.Between(30000, 52000);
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
    scene.tweens.add({
      targets: cloud,
      x: width + 90,
      duration: speed * (1 - cloud.x / (width + 90)),
      ease: 'Linear',
      onComplete: drift,
    });
  }
}

/** A single fluffy cloud / fog wisp as a Container of overlapping white blobs. */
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
  shadow.fillStyle(0x1b2430, disabled ? 0.12 : 0.28);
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
 * Draws a glossy, top-down cartoon car into the given Container, centred at its
 * origin. Non-player cars are rendered white / light-grey (regardless of the
 * hue baked into level data) with a soft blue shadow, window highlights and a
 * directional ROOF ARROW showing the axis the car can slide along. The hero
 * car is bright yellow/orange with a forward arrow toward the exit. Used by
 * GameScene for the board pieces and MenuScene for the decorative driving car.
 *
 * @param {Phaser.GameObjects.Container} container
 * @param {object} cfg { w, h, orientation, color, isPlayer, tintIndex }
 */
export function drawVehicle(scene, container, cfg) {
  const { w, h, orientation = 'horizontal', isPlayer = false, tintIndex = 0 } = cfg;
  const horizontal = orientation === 'horizontal';

  // Hero is yellow/orange; every other car is a glossy white/light-grey.
  const colorInt = isPlayer
    ? COLORS.playerCar
    : COLORS.carWhites[Math.abs(tintIndex) % COLORS.carWhites.length];

  const baseColor = Phaser.Display.Color.IntegerToColor(colorInt);
  const dark = baseColor.clone().darken(isPlayer ? 22 : 12).color;
  const darker = baseColor.clone().darken(isPlayer ? 40 : 26).color;
  const light = baseColor.clone().brighten(isPlayer ? 24 : 12).color;
  const radius = Math.min(w, h) * 0.34;

  // soft blue contact shadow
  const shadow = scene.add.graphics();
  shadow.fillStyle(COLORS.carShadow, 0.35);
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
  // chassis rim
  body.lineStyle(2, darker, isPlayer ? 0.55 : 0.4);
  body.strokeRoundedRect(-w / 2, -h / 2, w, h, radius);
  container.add(body);

  // cabin / windshield glass (a darker tinted capsule running along the length)
  const glass = scene.add.graphics();
  glass.fillStyle(0x9fc4dd, 0.92);
  const inset = Math.min(w, h) * 0.2;
  if (horizontal) {
    const gw = w * 0.4;
    glass.fillRoundedRect(-gw / 2, -h / 2 + inset, gw, h - inset * 2, radius * 0.5);
  } else {
    const gh = h * 0.4;
    glass.fillRoundedRect(-w / 2 + inset, -gh / 2, w - inset * 2, gh, radius * 0.5);
  }
  // window divider
  glass.fillStyle(darker, 0.3);
  if (horizontal) glass.fillRect(-1, -h / 2 + inset, 2, h - inset * 2);
  else glass.fillRect(-w / 2 + inset, -1, w - inset * 2, 2);
  container.add(glass);

  // glossy top highlight strip
  const gloss = scene.add.graphics();
  gloss.fillStyle(0xffffff, 0.3);
  if (horizontal) {
    gloss.fillRoundedRect(-w / 2 + 4, -h / 2 + 4, w - 8, h * 0.22, radius * 0.5);
  } else {
    gloss.fillRoundedRect(-w / 2 + 4, -h / 2 + 4, w * 0.28, h - 8, radius * 0.5);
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

  // directional ROOF ARROW — shows the axis the car can slide along. The hero
  // points forward (toward the exit); other cars get a double-headed arrow.
  const arrowColor = isPlayer ? '#ffffff' : '#3a4250';
  const glyph = isPlayer
    ? (horizontal ? '\u25B6' : '\u25B2')          // ▶ / ▲ forward
    : (horizontal ? '\u2194' : '\u2195');          // ↔ / ↕ both ways
  const arrow = scene.add.text(0, 0, glyph, {
    fontSize: Math.round(Math.min(w, h) * (isPlayer ? 0.4 : 0.46)) + 'px',
    fontStyle: 'bold',
    color: arrowColor,
  }).setOrigin(0.5);
  arrow.setShadow(0, 1, isPlayer ? '#7a4a00' : '#ffffff', 2);
  container.add(arrow);
}
