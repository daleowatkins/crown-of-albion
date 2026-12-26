export class SoundEngine {
  constructor(muted = false) {
    this.ctx = null;
    this.muted = muted;
    this.musicTimer = null;
    this.musicMode = null;
    this.musicStep = 0;
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AC = typeof window !== 'undefined' ? (window.AudioContext || window.webkitAudioContext) : null;
    if (!AC) return;
    try {
      this.ctx = new AC();
    } catch {
      this.ctx = null;
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.muted) {
      this.stopMusic();
    } else if (this.musicMode) {
      this.startMusic(this.musicMode);
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  playTone(freq, dur, type = 'triangle', vol = 0.08, endFreq = null, delay = 0) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + Math.min(0.015, dur * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  playNoise(dur, vol = 0.07, cutoff = 1200, delay = 0) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const bufferSize = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, now);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  play(name) {
    if (this.muted || !this.ctx) return;
    switch (name) {
      case 'slash':
        this.playNoise(0.11, 0.09, 2600);
        this.playTone(420, 0.09, 'sawtooth', 0.05, 160);
        break;
      case 'heavy':
        this.playNoise(0.16, 0.12, 1700);
        this.playTone(230, 0.18, 'sawtooth', 0.08, 72);
        break;
      case 'hit':
        this.playNoise(0.09, 0.12, 1100);
        this.playTone(150, 0.08, 'square', 0.07, 65);
        break;
      case 'playerHit':
        this.playNoise(0.14, 0.15, 700);
        this.playTone(135, 0.18, 'sawtooth', 0.1, 48);
        break;
      case 'dodge':
        this.playNoise(0.12, 0.06, 1800);
        this.playTone(300, 0.08, 'triangle', 0.03, 520);
        break;
      case 'perfectDodge':
        this.playTone(660, 0.14, 'triangle', 0.08, 990);
        this.playTone(990, 0.18, 'sine', 0.06, 1320, 0.06);
        break;
      case 'flask':
        this.playTone(392, 0.1, 'sine', 0.07, 523);
        this.playTone(523, 0.14, 'sine', 0.07, 659, 0.09);
        this.playTone(784, 0.2, 'triangle', 0.06, 784, 0.18);
        break;
      case 'horn':
        this.playTone(196, 0.45, 'sawtooth', 0.065, 198);
        this.playTone(294, 0.5, 'sawtooth', 0.06, 296, 0.14);
        break;
      case 'arrow':
        this.playNoise(0.06, 0.04, 3400);
        this.playTone(720, 0.06, 'triangle', 0.03, 380);
        break;
      case 'bossRoar':
        this.playNoise(0.45, 0.13, 520);
        this.playTone(110, 0.5, 'sawtooth', 0.09, 52);
        this.playTone(82, 0.45, 'square', 0.05, 42, 0.05);
        break;
      case 'stagger':
        this.playTone(520, 0.12, 'triangle', 0.09, 180);
        this.playTone(220, 0.32, 'sawtooth', 0.08, 110, 0.05);
        break;
      case 'coin':
        this.playTone(988, 0.08, 'square', 0.045, 988);
        this.playTone(1319, 0.16, 'square', 0.045, 1319, 0.07);
        break;
      case 'victory': {
        const notes = [392, 494, 587, 784];
        notes.forEach((n, i) => {
          this.playTone(n, i === 3 ? 0.45 : 0.18, 'triangle', 0.08, n, i * 0.13);
        });
        break;
      }
      case 'defeat': {
        const notes = [294, 262, 220, 175];
        notes.forEach((n, i) => {
          this.playTone(n, i === 3 ? 0.5 : 0.22, 'sawtooth', 0.05, n * 0.96, i * 0.18);
        });
        break;
      }
      case 'click':
        this.playTone(520, 0.04, 'triangle', 0.04, 410);
        break;
      default:
        break;
    }
  }

  startMusic(mode) {
    this.musicMode = mode;
    this.stopMusic();
    if (this.muted) return;

    // Gentle medieval Dorian lute arpeggio for map/tavern, low drum pulse for boss
    const tavernNotes = [293.66, 349.23, 440, 523.25, 440, 392, 349.23, 329.63];
    const bossBass = [146.83, 146.83, 174.61, 130.81, 146.83, 146.83, 164.81, 110];
    const stepMs = mode === 'combat' ? 280 : 420;

    this.musicTimer = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const i = this.musicStep++ % 8;
      if (mode === 'combat') {
        const f = bossBass[i];
        this.playTone(f, 0.2, 'triangle', 0.032, f * 0.98);
        if (i % 2 === 0) this.playNoise(0.06, 0.025, 220);
      } else {
        const f = tavernNotes[i];
        this.playTone(f, 0.34, 'triangle', 0.022, f * 0.995);
        if (i % 4 === 0) this.playTone(f / 2, 0.65, 'sine', 0.025, f / 2);
      }
    }, stepMs);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
