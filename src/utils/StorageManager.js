const STORAGE_KEY = 'traffic_escape_';

export default class StorageManager {
  constructor() {
    this.prefix = STORAGE_KEY;
  }

  saveLevelProgress(levelNumber, data) {
    try {
      const key = `${this.prefix}level_${levelNumber}`;
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.warn('Failed to save level progress:', e);
    }
  }

  getLevelProgress(levelNumber) {
    try {
      const key = `${this.prefix}level_${levelNumber}`;
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.warn('Failed to load level progress:', e);
      return null;
    }
  }

  savePlayerProfile(profile) {
    try {
      localStorage.setItem(`${this.prefix}profile`, JSON.stringify(profile));
    } catch (e) {
      console.warn('Failed to save player profile:', e);
    }
  }

  getPlayerProfile() {
    try {
      const data = localStorage.getItem(`${this.prefix}profile`);
      return data ? JSON.parse(data) : this.getDefaultProfile();
    } catch (e) {
      return this.getDefaultProfile();
    }
  }

  getDefaultProfile() {
    return {
      name: 'Player',
      totalMoves: 0,
      totalTime: 0,
      levelsCompleted: 0
    };
  }

  saveSetting(key, value) {
    try {
      localStorage.setItem(`${this.prefix}setting_${key}`, JSON.stringify(value));
    } catch (e) {
      console.warn('Failed to save setting:', e);
    }
  }

  getSetting(key, defaultValue = null) {
    try {
      const data = localStorage.getItem(`${this.prefix}setting_${key}`);
      return data ? JSON.parse(data) : defaultValue;
    } catch (e) {
      return defaultValue;
    }
  }

  clearAll() {
    try {
      const keys = Object.keys(localStorage).filter(k => k.startsWith(this.prefix));
      keys.forEach(k => localStorage.removeItem(k));
    } catch (e) {
      console.warn('Failed to clear storage:', e);
    }
  }
}
