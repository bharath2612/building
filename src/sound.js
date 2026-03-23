// Sound engine — city ambience + elevator ding + construction synth

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem('sound-muted') === 'true';
    this.masterGain = null;
    this.initialized = false;
    this.ambience = null;
    this.ambienceGain = null;
    this.dingBuffer = null;
  }

  init() {
    if (this.initialized) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.2;
      this.masterGain.connect(this.ctx.destination);
      this.initialized = true;

      // Pre-load elevator ding
      fetch('/sounds/elevator-ding.mp3')
        .then(r => r.arrayBuffer())
        .then(buf => this.ctx.decodeAudioData(buf))
        .then(decoded => { this.dingBuffer = decoded; })
        .catch(() => {});
    } catch (e) {
      // Web Audio not supported
    }
  }

  async resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
  }

  // ─── City ambience (looping) ───
  startAmbience() {
    if (this.ambience || !this.initialized) return;

    this.ambienceGain = this.ctx.createGain();
    this.ambienceGain.gain.value = 0;
    this.ambienceGain.connect(this.masterGain);

    // Use HTML Audio element for streaming large file
    this.ambience = new Audio('/sounds/city-ambience.mp3');
    this.ambience.loop = true;
    this.ambience.volume = 1; // controlled by gain node

    const source = this.ctx.createMediaElementSource(this.ambience);
    source.connect(this.ambienceGain);
    this._ambienceSource = source;

    this.resume().then(() => {
      this.ambience.play().catch(() => {});
      // Fade in over 2 seconds
      this.ambienceGain.gain.linearRampToValueAtTime(0.6, this.ctx.currentTime + 2);
    });
  }

  stopAmbience() {
    if (!this.ambience) return;
    if (this.ambienceGain && this.ctx) {
      // Fade out over 0.5s
      this.ambienceGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.5);
      setTimeout(() => {
        this.ambience.pause();
        this.ambience.currentTime = 0;
      }, 600);
    }
  }

  resumeAmbience() {
    if (!this.ambience || !this.ambienceGain || !this.ctx) return;
    this.ambience.play().catch(() => {});
    this.ambienceGain.gain.linearRampToValueAtTime(0.6, this.ctx.currentTime + 1);
  }

  // ─── Elevator ding ───
  playElevatorDing() {
    if (this.muted || !this.ctx || !this.dingBuffer) return;
    this.resume();

    const source = this.ctx.createBufferSource();
    source.buffer = this.dingBuffer;

    const gain = this.ctx.createGain();
    gain.gain.value = 1.5; // ding is prominent
    source.connect(gain);
    gain.connect(this.masterGain);
    source.start(0);
  }

  // ─── Construction sounds (synth) ───
  playConstructionHit(pitch = 1) {
    if (this.muted || !this.ctx) return;
    this.resume();

    const now = this.ctx.currentTime;
    const duration = 0.25;

    const bufferSize = this.ctx.sampleRate * duration;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.15));
    }

    const noiseSource = this.ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;

    const bandpass = this.ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(800 * pitch, now);
    bandpass.frequency.exponentialRampToValueAtTime(2000 * pitch, now + duration);
    bandpass.Q.value = 2;

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.6, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noiseSource.connect(bandpass);
    bandpass.connect(noiseGain);
    noiseGain.connect(this.masterGain);
    noiseSource.start(now);
    noiseSource.stop(now + duration);

    const ping = this.ctx.createOscillator();
    ping.type = 'sine';
    ping.frequency.setValueAtTime(1200 * pitch, now);
    ping.frequency.exponentialRampToValueAtTime(800 * pitch, now + 0.08);

    const pingGain = this.ctx.createGain();
    pingGain.gain.setValueAtTime(0.3, now);
    pingGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    ping.connect(pingGain);
    pingGain.connect(this.masterGain);
    ping.start(now);
    ping.stop(now + 0.15);
  }

  playCompletionChime() {
    if (this.muted || !this.ctx) return;
    this.resume();

    const now = this.ctx.currentTime;
    const duration = 0.8;

    [880, 1320].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.detune.value = i === 1 ? 5 : -5;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.25, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + duration);
    });
  }

  toggleMute() {
    this.muted = !this.muted;
    localStorage.setItem('sound-muted', this.muted);
    if (this.masterGain) {
      this.masterGain.gain.value = this.muted ? 0 : 0.2;
    }
    return this.muted;
  }
}
