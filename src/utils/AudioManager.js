import StorageManager from './StorageManager.js';

export default class AudioManager {
  constructor(scene) {
    this.scene = scene;
    this.storage = new StorageManager();
    this.isMuted = this.storage.getSetting('muted', false);
    this.musicVolume = this.storage.getSetting('musicVolume', 0.5);
    this.sfxVolume = this.storage.getSetting('sfxVolume', 0.8);
  }

  playSound(key, volume = 1.0) {
    if (this.isMuted) return;
    try {
      if (this.scene.sound && this.scene.cache.audio.exists(key)) {
        this.scene.sound.play(key, { volume: volume * this.sfxVolume });
      }
    } catch (e) {
      // Sound not loaded, silently ignore
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    this.storage.saveSetting('muted', this.isMuted);
    if (this.isMuted && this.scene.sound) {
      this.scene.sound.stopAll();
    }
    return this.isMuted;
  }

  setMusicVolume(vol) {
    this.musicVolume = vol;
    this.storage.saveSetting('musicVolume', vol);
  }

  setSfxVolume(vol) {
    this.sfxVolume = vol;
    this.storage.saveSetting('sfxVolume', vol);
  }
}
