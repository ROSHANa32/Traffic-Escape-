import StorageManager from '../utils/StorageManager.js';
import { levels } from '../levels/levelData.js';

export default class LevelManager {
  constructor() {
    this.storage = new StorageManager();
    this.levels = levels;
    this.currentLevel = 1;
  }

  getLevelData(levelNumber) {
    if (levelNumber < 1 || levelNumber > this.levels.length) return null;
    return this.levels[levelNumber - 1];
  }

  getTotalLevels() {
    return this.levels.length;
  }

  isLevelUnlocked(levelNumber) {
    if (levelNumber === 1) return true;
    const progress = this.storage.getLevelProgress(levelNumber - 1);
    return progress && progress.completed;
  }

  getLevelProgress(levelNumber) {
    return this.storage.getLevelProgress(levelNumber);
  }

  completeLevel(levelNumber, moves, stars) {
    const existing = this.storage.getLevelProgress(levelNumber);
    const bestMoves = existing ? Math.min(existing.moves || Infinity, moves) : moves;
    const bestStars = existing ? Math.max(existing.stars || 0, stars) : stars;

    this.storage.saveLevelProgress(levelNumber, {
      completed: true,
      moves: bestMoves,
      stars: bestStars
    });

    // Unlock next level
    if (levelNumber < this.levels.length) {
      const nextProgress = this.storage.getLevelProgress(levelNumber + 1);
      if (!nextProgress) {
        this.storage.saveLevelProgress(levelNumber + 1, {
          completed: false,
          moves: 0,
          stars: 0
        });
      }
    }
  }

  getCompletedCount() {
    let count = 0;
    for (let i = 1; i <= this.levels.length; i++) {
      const progress = this.storage.getLevelProgress(i);
      if (progress && progress.completed) count++;
    }
    return count;
  }

  getTotalStars() {
    let total = 0;
    for (let i = 1; i <= this.levels.length; i++) {
      const progress = this.storage.getLevelProgress(i);
      if (progress && progress.stars) total += progress.stars;
    }
    return total;
  }

  getMaxStars() {
    return this.levels.length * 3;
  }
}
