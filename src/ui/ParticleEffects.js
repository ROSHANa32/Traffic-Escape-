import Phaser from 'phaser';

const CONFETTI_COLORS = [0xe94560, 0x4ecdc4, 0xffe66d, 0x6c5ce7, 0xffd700, 0x74b9ff, 0xf38181, 0x95e1d3];

/**
 * Creates a confetti burst effect at the given position
 */
export function createConfetti(scene, x, y, count = 40) {
  for (let i = 0; i < count; i++) {
    const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
    const size = Phaser.Math.Between(4, 10);
    const isCircle = Math.random() > 0.5;

    let particle;
    if (isCircle) {
      particle = scene.add.circle(x, y, size / 2, color, 1).setDepth(100);
    } else {
      particle = scene.add.rectangle(x, y, size, size * 0.6, color, 1).setDepth(100);
    }

    const angle = Phaser.Math.Between(0, 360);
    const speed = Phaser.Math.Between(150, 400);
    const vx = Math.cos(Phaser.Math.DegToRad(angle)) * speed;
    const vy = Math.sin(Phaser.Math.DegToRad(angle)) * speed - 200;

    scene.tweens.add({
      targets: particle,
      x: x + vx * 0.8,
      y: y + vy * 0.8 + 300,
      alpha: 0,
      angle: Phaser.Math.Between(-360, 360),
      scaleX: 0.2,
      scaleY: 0.2,
      duration: Phaser.Math.Between(1000, 2000),
      ease: 'Cubic.easeOut',
      onComplete: () => {
        particle.destroy();
      }
    });
  }
}

/**
 * Creates a subtle sparkle effect at the given position
 */
export function createSparkle(scene, x, y, count = 8) {
  for (let i = 0; i < count; i++) {
    const angle = (360 / count) * i;
    const distance = Phaser.Math.Between(20, 50);
    const targetX = x + Math.cos(Phaser.Math.DegToRad(angle)) * distance;
    const targetY = y + Math.sin(Phaser.Math.DegToRad(angle)) * distance;

    const spark = scene.add.circle(x, y, 3, 0xffd700, 1).setDepth(100);

    scene.tweens.add({
      targets: spark,
      x: targetX,
      y: targetY,
      alpha: 0,
      scaleX: 0,
      scaleY: 0,
      duration: 600,
      delay: i * 50,
      ease: 'Power2',
      onComplete: () => {
        spark.destroy();
      }
    });
  }
}

/**
 * Creates floating ambient particles for background atmosphere
 */
export function createAmbientParticles(scene, width, height, count = 20) {
  const particles = [];
  // Soft white "sun motes" that read nicely over the bright sky backdrop.
  const colors = [0xffffff, 0xfff4c2, 0xffffff, 0xeaf7ff];

  for (let i = 0; i < count; i++) {
    const x = Phaser.Math.Between(0, width);
    const y = Phaser.Math.Between(0, height);
    const size = Phaser.Math.Between(2, 5);
    const alpha = Phaser.Math.FloatBetween(0.12, 0.4);
    const color = colors[i % colors.length];

    const particle = scene.add.circle(x, y, size, color, alpha).setDepth(0);
    particles.push(particle);

    scene.tweens.add({
      targets: particle,
      y: particle.y - Phaser.Math.Between(80, 200),
      x: particle.x + Phaser.Math.Between(-30, 30),
      alpha: 0,
      duration: Phaser.Math.Between(4000, 8000),
      repeat: -1,
      delay: Phaser.Math.Between(0, 3000),
      onRepeat: () => {
        particle.x = Phaser.Math.Between(0, width);
        particle.y = height + 10;
        particle.alpha = alpha;
      }
    });
  }

  return particles;
}
