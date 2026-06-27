class AudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      console.warn("Web Audio API not supported", e);
    }
  }

  resume() {
    this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    this.playButtonPress();
    return this.muted;
  }

  isMuted() {
    return this.muted;
  }

  playTone(freq, duration, type = 'square', volume = 0.05) {
    this.resume();
    if (this.muted || !this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

    // Retro volume envelope: fast decay
    gainNode.gain.setValueAtTime(volume, this.ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

    osc.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playButtonPress() {
    // A classic short high-frequency tick
    this.playTone(800, 0.03, 'sine', 0.08);
  }

  playMove() {
    // Tiny subtle feedback tick for snake movement (very short, very quiet)
    // Classic snake usually had no movement sounds, but it's optional.
    // Let's only play ticks for actual menu presses to avoid sound fatigue.
  }

  playEat() {
    // Happy retro arpeggio: two rapid ascending notes
    const time = this.ctx ? this.ctx.currentTime : 0;
    this.playTone(880, 0.08, 'square', 0.06);
    setTimeout(() => {
      this.playTone(1318.51, 0.15, 'square', 0.05); // E6
    }, 70);
  }

  playGameOver() {
    // Sad retro descending arpeggio: three descending notes
    this.playTone(392, 0.15, 'square', 0.08); // G4
    setTimeout(() => {
      this.playTone(311.13, 0.18, 'square', 0.08); // Eb4
    }, 130);
    setTimeout(() => {
      this.playTone(246.94, 0.35, 'square', 0.08); // B3
    }, 280);
  }

  playStart() {
    // Quick little game start melody
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((freq, index) => {
      setTimeout(() => {
        this.playTone(freq, 0.12, 'square', 0.05);
      }, index * 100);
    });
  }
}

// Export as global/singleton
const NokiaAudio = new AudioEngine();
window.NokiaAudio = NokiaAudio;
