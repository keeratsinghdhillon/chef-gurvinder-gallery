/**
 * Soft generative "light jazz" bed, synthesised with the Web Audio API (no audio file needed).
 * A ii–V–I–vi loop in C: warm pad, upright-style bass, brushed tick and sparse pentatonic keys.
 */
const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);
const BPM = 76;
const BEAT = 60 / BPM;
const CHORDS = [
  { bass: 38, notes: [53, 57, 60, 64] }, // Dm9
  { bass: 43, notes: [53, 59, 62, 64] }, // G13
  { bass: 36, notes: [52, 55, 59, 62] }, // Cmaj9
  { bass: 45, notes: [55, 60, 64, 67] }, // Am7
];
const SCALE = [72, 74, 76, 79, 81, 84];

class AmbientMusic {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private timer: number | null = null;
  private nextBeat = 0;
  private beatIndex = 0;
  playing = false;

  start() {
    if (this.playing) return;
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      const master = ctx.createGain();
      master.gain.setValueAtTime(0, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 2.5);
      // gentle echo for space
      const delay = ctx.createDelay(1);
      delay.delayTime.value = BEAT * 0.75;
      const fb = ctx.createGain();
      fb.gain.value = 0.28;
      const wet = ctx.createGain();
      wet.gain.value = 0.3;
      delay.connect(fb).connect(delay);
      master.connect(delay);
      delay.connect(wet).connect(ctx.destination);
      master.connect(ctx.destination);
      this.ctx = ctx;
      this.master = master;
      this.nextBeat = ctx.currentTime + 0.1;
      this.beatIndex = 0;
      this.timer = window.setInterval(() => this.schedule(), 250);
      this.schedule();
      this.playing = true;
    } catch (e) {
      console.warn("Web Audio unavailable", e);
    }
  }

  stop() {
    if (!this.playing || !this.ctx || !this.master) return;
    const ctx = this.ctx;
    this.master.gain.cancelScheduledValues(ctx.currentTime);
    this.master.gain.setValueAtTime(this.master.gain.value, ctx.currentTime);
    this.master.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.2);
    if (this.timer) window.clearInterval(this.timer);
    this.timer = null;
    this.playing = false;
    window.setTimeout(() => ctx.close(), 1500);
    this.ctx = null;
    this.master = null;
  }

  private schedule() {
    const ctx = this.ctx;
    if (!ctx) return;
    while (this.nextBeat < ctx.currentTime + 1) {
      this.playBeat(this.nextBeat, this.beatIndex);
      this.nextBeat += BEAT;
      this.beatIndex += 1;
    }
  }

  private tone(t: number, freq: number, dur: number, type: OscillatorType, vol: number, attack: number, lowpass?: number) {
    const ctx = this.ctx!;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node: AudioNode = osc;
    if (lowpass) {
      const f = ctx.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = lowpass;
      osc.connect(f);
      node = f;
    }
    node.connect(g).connect(this.master!);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  private playBeat(t: number, i: number) {
    const ctx = this.ctx!;
    const beatInBar = i % 4;
    const chord = CHORDS[Math.floor(i / 8) % CHORDS.length];
    // pad: re-voiced every 2 bars
    if (i % 8 === 0) chord.notes.forEach((n, k) => this.tone(t + k * 0.03, hz(n), BEAT * 8.5, "triangle", 0.05, 0.5, 900));
    // bass on 1 and 3, with a passing note on 4
    if (beatInBar === 0 || beatInBar === 2) this.tone(t, hz(chord.bass), BEAT * 1.6, "sine", 0.2, 0.02);
    if (beatInBar === 3 && Math.random() < 0.5) this.tone(t + BEAT * 0.5, hz(chord.bass + 2), BEAT, "sine", 0.1, 0.02);
    // brushed tick on 2 and 4
    if (beatInBar === 1 || beatInBar === 3) {
      const len = Math.floor(ctx.sampleRate * 0.08);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let s = 0; s < len; s++) d[s] = (Math.random() * 2 - 1) * (1 - s / len);
      const src = ctx.createBufferSource();
      const hp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      src.buffer = buf;
      hp.type = "highpass";
      hp.frequency.value = 5500;
      g.gain.value = 0.05;
      src.connect(hp).connect(g).connect(this.master!);
      src.start(t);
    }
    // sparse keys, swung eighth
    for (const off of [0, 0.66]) {
      if (Math.random() < (off ? 0.18 : 0.26)) {
        const n = SCALE[Math.floor(Math.random() * SCALE.length)];
        this.tone(t + off * BEAT, hz(n), BEAT * 2.2, "sine", 0.07, 0.01);
        this.tone(t + off * BEAT, hz(n) * 2, BEAT * 1.2, "sine", 0.015, 0.01);
      }
    }
  }
}

export const ambientMusic = new AmbientMusic();
