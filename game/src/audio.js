// The sound of the session, all synthesized: a low hum underneath and one
// soft chime each time a petal settles. Nothing is loaded from a file, and
// the whole of it fades as the scene dims. Audio starts only after the
// player first touches the page, as browsers require.
import { CHIME_FREQUENCIES, CHIME_VOLUME, HUM_VOLUME } from './config.js';

export class LullockAudio {
  constructor() {
    this.context = null;
    this.humGain = null;
    this.started = false;
  }

  /** Begin the hum. Call from the player's first gesture. */
  begin() {
    if (this.started) return;
    try {
      const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContextClass) return;
      this.context = new AudioContextClass();
      const master = this.context.createGain();
      master.gain.value = 1;
      master.connect(this.context.destination);
      this.humGain = this.context.createGain();
      this.humGain.gain.value = HUM_VOLUME;
      const filter = this.context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      this.humGain.connect(filter);
      filter.connect(master);
      for (const frequency of [110, 164.81]) {
        const oscillator = this.context.createOscillator();
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        oscillator.connect(this.humGain);
        oscillator.start();
      }
      this.master = master;
      this.started = true;
    } catch {
      // Silence is a valid lullaby: the session plays on without sound.
      this.context = null;
    }
  }

  /** How loud the session is now: full at first light, a whisper at full dim. */
  setDim(dim) {
    if (!this.context || !this.humGain) return;
    const target = HUM_VOLUME * (1 - dim * 0.85);
    this.humGain.gain.setTargetAtTime(target, this.context.currentTime, 1.2);
  }

  /** One soft note for the petal that just settled, higher as the ring fills. */
  chime(settledCount) {
    if (!this.context || !this.master) return;
    const frequency = CHIME_FREQUENCIES[Math.min(settledCount - 1, CHIME_FREQUENCIES.length - 1)];
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(0, this.context.currentTime);
    gain.gain.linearRampToValueAtTime(CHIME_VOLUME, this.context.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.context.currentTime + 2.4);
    const oscillator = this.context.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    oscillator.connect(gain);
    gain.connect(this.master);
    oscillator.start();
    oscillator.stop(this.context.currentTime + 2.5);
  }
}
