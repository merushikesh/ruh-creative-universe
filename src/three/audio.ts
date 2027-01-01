/**
 * Optional procedural Web Audio soundscape (muted by default).
 * Produces a gentle single-cylinder vintage motorcycle idle and soft road breeze.
 */
export class JourneyAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private engineOsc: OscillatorNode | null = null;
  private subOsc: OscillatorNode | null = null;
  private lfo: OscillatorNode | null = null;
  private breezeGain: GainNode | null = null;
  private enabled = false;

  public isEnabled(): boolean {
    return this.enabled;
  }

  public toggle(): boolean {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.ensureStarted();
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      this.setVolume(0.18);
    } else {
      this.setVolume(0);
    }
    return this.enabled;
  }

  public setSpeed(speedNorm: number): void {
    if (!this.ctx || !this.engineOsc || !this.subOsc || !this.lfo || !this.breezeGain || !this.enabled) {
      return;
    }
    const now = this.ctx.currentTime;
    const baseFreq = 36 + speedNorm * 26;
    this.engineOsc.frequency.setTargetAtTime(baseFreq, now, 0.25);
    this.subOsc.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.25);
    this.lfo.frequency.setTargetAtTime(4.8 + speedNorm * 6.5, now, 0.25);
    this.breezeGain.gain.setTargetAtTime(0.015 + speedNorm * 0.045, now, 0.35);
  }

  private ensureStarted(): void {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    // Classic thumper low-pass filter
    const engineFilter = ctx.createBiquadFilter();
    engineFilter.type = 'lowpass';
    engineFilter.frequency.value = 180;
    engineFilter.Q.value = 1.6;

    const engineGain = ctx.createGain();
    engineGain.gain.value = 0.25;

    // Pulse LFO mimicking single-cylinder rhythm
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 4.8;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.16;
    lfo.connect(lfoGain);
    lfoGain.connect(engineGain.gain);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.value = 38;

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 19;

    osc1.connect(engineFilter);
    osc2.connect(engineFilter);
    engineFilter.connect(engineGain);
    engineGain.connect(master);

    // Soft wind / monsoon breeze noise
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const breezeFilter = ctx.createBiquadFilter();
    breezeFilter.type = 'bandpass';
    breezeFilter.frequency.value = 520;
    breezeFilter.Q.value = 0.7;

    const breezeGain = ctx.createGain();
    breezeGain.gain.value = 0.02;

    noise.connect(breezeFilter);
    breezeFilter.connect(breezeGain);
    breezeGain.connect(master);

    osc1.start();
    osc2.start();
    lfo.start();
    noise.start();

    this.ctx = ctx;
    this.masterGain = master;
    this.engineOsc = osc1;
    this.subOsc = osc2;
    this.lfo = lfo;
    this.breezeGain = breezeGain;
  }

  private setVolume(target: number): void {
    if (!this.ctx || !this.masterGain) return;
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.25);
  }

  public dispose(): void {
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
      this.engineOsc = null;
      this.subOsc = null;
      this.lfo = null;
      this.breezeGain = null;
    }
  }
}
