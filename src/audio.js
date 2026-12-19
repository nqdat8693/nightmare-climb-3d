// Procedural Web Audio SFX for Nightmare Climb (Catherine Mobile)
class NightmareSound {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) this.ctx = new Ctx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(m) {
    this.muted = m;
  }

  _tone(f1, f2, dur, type = "sine", vol = 0.13, delay = 0) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f1, t);
    if (f2 !== f1) osc.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + dur);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  playStep(combo = 1) {
    this._tone(240 + Math.min(combo * 24, 240), 340 + Math.min(combo * 24, 240), 0.07, "triangle", 0.12);
  }

  playPush() {
    this._tone(140, 95, 0.14, "sawtooth", 0.11);
  }

  playHeavyTug() {
    this._tone(110, 75, 0.11, "square", 0.11);
  }

  playBlocked() {
    this._tone(150, 110, 0.08, "square", 0.08);
  }

  playCrack() {
    this._tone(340, 120, 0.18, "sawtooth", 0.1);
  }

  playIce() {
    this._tone(780, 1120, 0.14, "sine", 0.1);
  }

  playSpring() {
    this._tone(220, 760, 0.22, "triangle", 0.15);
  }

  playBomb() {
    this._tone(130, 38, 0.36, "sawtooth", 0.2);
  }

  playCoin() {
    this._tone(880, 1320, 0.12, "sine", 0.14);
  }

  playUndo() {
    this._tone(520, 320, 0.12, "triangle", 0.12);
  }

  playCollapse() {
    this._tone(95, 42, 0.35, "sawtooth", 0.16);
  }

  playDeath() {
    this._tone(220, 60, 0.45, "sawtooth", 0.18);
  }

  playBell() {
    [523, 659, 784, 1046, 1318].forEach((n, i) => {
      this._tone(n, n, 0.35, "triangle", 0.14, i * 0.09);
    });
  }
}

export const sound = new NightmareSound();
