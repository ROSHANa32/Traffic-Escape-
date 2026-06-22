import Phaser from 'phaser';
import BootScene from './scenes/BootScene.js';
import MenuScene from './scenes/MenuScene.js';
import GameScene from './scenes/GameScene.js';
import LevelSelectScene from './scenes/LevelSelectScene.js';
import LeaderboardScene from './scenes/LeaderboardScene.js';
import SettingsScene from './scenes/SettingsScene.js';

const config = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: Math.min(window.innerWidth, 480),
  height: Math.min(window.innerHeight, 854),
  backgroundColor: '#4cb8f0',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    min: {
      width: 320,
      height: 480
    },
    max: {
      width: 480,
      height: 854
    }
  },
  scene: [BootScene, MenuScene, GameScene, LevelSelectScene, LeaderboardScene, SettingsScene],
  input: {
    activePointers: 1
  },
  render: {
    pixelArt: false,
    antialias: true,
    roundPixels: true
  }
};

const game = new Phaser.Game(config);

// Handle resize
window.addEventListener('resize', () => {
  game.scale.resize(
    Math.min(window.innerWidth, 480),
    Math.min(window.innerHeight, 854)
  );
});
