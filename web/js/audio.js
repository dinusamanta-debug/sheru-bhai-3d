/* Web Audio SFX Synthesizer + Android Haptic Bridge */
(function () {
  const hasNative = () => typeof window.AndroidBridge !== 'undefined';

  function haptic(ms) {
    try {
      if (hasNative() && typeof window.AndroidBridge.vibrate === 'function') {
        window.AndroidBridge.vibrate(ms | 0);
      } else if (navigator.vibrate) {
        navigator.vibrate(ms);
      }
    } catch (_) {}
  }

  class SheruAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.engineOsc = null;
      this.engineGain = null;
      this.engineFilter = null;
      this.sirenOsc = null;
      this.sirenGain = null;
      this.sirenPhase = 0;
      this.rotorTimer = 0;
      this.currentVehType = null;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        return;
      }
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        this._setupContinuous();
      } catch (_) {}
    }

    _setupContinuous() {
      if (!this.ctx) return;
      // Engine loop
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = 55;
      filter.type = 'lowpass';
      filter.frequency.value = 260;
      gain.gain.value = 0;
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      this.engineOsc = osc;
      this.engineFilter = filter;
      this.engineGain = gain;

      // Police siren loop
      const sOsc = this.ctx.createOscillator();
      const sGain = this.ctx.createGain();
      sOsc.type = 'triangle';
      sOsc.frequency.value = 660;
      sGain.gain.value = 0;
      sOsc.connect(sGain);
      sGain.connect(this.ctx.destination);
      sOsc.start();
      this.sirenOsc = sOsc;
      this.sirenGain = sGain;
    }

    setMuted(m) {
      this.muted = !!m;
      if (this.muted && this.ctx) {
        if (this.engineGain) this.engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
        if (this.sirenGain) this.sirenGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
      }
    }

    updateLoop(dt, state) {
      if (!this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;

      if (this.muted) {
        this.engineGain.gain.setTargetAtTime(0, now, 0.05);
        this.sirenGain.gain.setTargetAtTime(0, now, 0.05);
        return;
      }

      if (state.inVehicle) {
        const t = state.vehType;
        const speedNorm = Math.min(1, Math.abs(state.speed) / (t === 'jet' ? 85 : t === 'hypercar' || t === 'diamond_car' || t === 'formula' ? 58 : 38));
        if (t === 'heli') {
          this.engineOsc.type = 'triangle';
          this.engineOsc.frequency.setTargetAtTime(48 + speedNorm * 22, now, 0.08);
          this.engineFilter.frequency.setTargetAtTime(180 + speedNorm * 140, now, 0.08);
          this.engineGain.gain.setTargetAtTime(0.05, now, 0.08);
          this.rotorTimer += dt;
          if (this.rotorTimer > (state.altitude > 1 ? 0.11 : 0.16)) {
            this.rotorTimer = 0;
            this._thump(95, 0.035, 0.06);
          }
        } else if (t === 'jet') {
          this.engineOsc.type = 'sawtooth';
          this.engineOsc.frequency.setTargetAtTime(110 + speedNorm * 140, now, 0.08);
          this.engineFilter.frequency.setTargetAtTime(600 + speedNorm * 1800, now, 0.08);
          this.engineGain.gain.setTargetAtTime(0.038 + speedNorm * 0.04, now, 0.08);
        } else if (t === 'bike') {
          this.engineOsc.type = 'sawtooth';
          this.engineOsc.frequency.setTargetAtTime(85 + speedNorm * 210, now, 0.06);
          this.engineFilter.frequency.setTargetAtTime(480 + speedNorm * 950, now, 0.06);
          this.engineGain.gain.setTargetAtTime(0.025 + speedNorm * 0.032, now, 0.06);
        } else if (t === 'truck') {
          this.engineOsc.type = 'sawtooth';
          this.engineOsc.frequency.setTargetAtTime(34 + speedNorm * 68 + (state.nitro ? 24 : 0), now, 0.08);
          this.engineFilter.frequency.setTargetAtTime(160 + speedNorm * 420 + (state.nitro ? 240 : 0), now, 0.08);
          this.engineGain.gain.setTargetAtTime(0.042 + speedNorm * 0.04, now, 0.08);
        } else {
          this.engineOsc.type = 'sawtooth';
          const base = t === 'formula' ? 92 : t === 'hypercar' || t === 'diamond_car' ? 68 : 52;
          const range = t === 'formula' ? 230 : t === 'hypercar' || t === 'diamond_car' ? 165 : 110;
          this.engineOsc.frequency.setTargetAtTime(base + speedNorm * range + (state.nitro ? 42 : 0), now, 0.06);
          this.engineFilter.frequency.setTargetAtTime(240 + speedNorm * 780 + (state.nitro ? 420 : 0), now, 0.06);
          this.engineGain.gain.setTargetAtTime(0.022 + speedNorm * 0.036, now, 0.06);
        }
      } else {
        this.engineGain.gain.setTargetAtTime(0, now, 0.08);
      }

      if (state.wantedStars > 0 && state.policeClose) {
        this.sirenPhase += dt * (2.6 + state.wantedStars * 0.25);
        const f = 620 + Math.sin(this.sirenPhase * Math.PI) * 240;
        this.sirenOsc.frequency.setTargetAtTime(f, now, 0.03);
        const vol = Math.max(0.008, Math.min(0.045, 0.055 * (1 - state.policeDist / 90)));
        this.sirenGain.gain.setTargetAtTime(vol, now, 0.06);
      } else {
        this.sirenGain.gain.setTargetAtTime(0, now, 0.1);
      }
    }

    _thump(freq, vol, dur) {
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(32, now + dur);
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.01);
    }

    click() {
      this.init();
      haptic(12);
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(760, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.055);
      g.gain.setValueAtTime(0.055, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.065);
    }

    horn() {
      this.init();
      haptic(40);
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      [392, 494].forEach((freq) => {
        const osc = this.ctx.createOscillator();
        const f = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now);
        f.type = 'lowpass';
        f.frequency.value = 1400;
        g.gain.setValueAtTime(0.05, now);
        g.gain.setValueAtTime(0.05, now + 0.22);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
        osc.connect(f);
        f.connect(g);
        g.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.36);
      });
    }

    roar() {
      this.init();
      haptic(90);
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      // Layered low lion growl + noise burst
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc2.type = 'triangle';
      osc.frequency.setValueAtTime(118, now);
      osc.frequency.linearRampToValueAtTime(165, now + 0.12);
      osc.frequency.exponentialRampToValueAtTime(58, now + 0.72);
      osc2.frequency.setValueAtTime(59, now);
      osc2.frequency.exponentialRampToValueAtTime(34, now + 0.72);
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(340, now);
      filter.frequency.exponentialRampToValueAtTime(160, now + 0.7);
      filter.Q.value = 1.6;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.18, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.78);
      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc2.start(now);
      osc.stop(now + 0.8);
      osc2.stop(now + 0.8);
    }

    shoot(weaponType) {
      this.init();
      haptic(28);
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      if (weaponType === 'diamond_beam') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1320, now);
        osc.frequency.exponentialRampToValueAtTime(280, now + 0.16);
        g.gain.setValueAtTime(0.09, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      } else if (weaponType === 'royal_bazooka') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(210, now);
        osc.frequency.exponentialRampToValueAtTime(48, now + 0.28);
        g.gain.setValueAtTime(0.12, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
      } else {
        osc.type = 'square';
        osc.frequency.setValueAtTime(640, now);
        osc.frequency.exponentialRampToValueAtTime(140, now + 0.11);
        g.gain.setValueAtTime(0.065, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
      }
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.32);
    }

    explosion() {
      this.init();
      haptic(110);
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const bufferSize = this.ctx.sampleRate * 0.45;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.8);
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520, now);
      filter.frequency.exponentialRampToValueAtTime(90, now + 0.42);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.24, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.44);
      noise.connect(filter);
      filter.connect(g);
      g.connect(this.ctx.destination);
      noise.start(now);
      this._thump(110, 0.22, 0.36);
    }

    cash() {
      this.init();
      haptic(25);
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      [660, 880, 1180].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.055);
        g.gain.setValueAtTime(0.075, now + i * 0.055);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.055 + 0.16);
        osc.connect(g);
        g.connect(this.ctx.destination);
        osc.start(now + i * 0.055);
        osc.stop(now + i * 0.055 + 0.18);
      });
    }

    summon() {
      this.init();
      haptic(45);
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      [440, 554, 659, 880].forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.06);
        g.gain.setValueAtTime(0.06, now + i * 0.06);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.06 + 0.28);
        osc.connect(g);
        g.connect(this.ctx.destination);
        osc.start(now + i * 0.06);
        osc.stop(now + i * 0.06 + 0.3);
      });
    }

    shutter() {
      this.init();
      haptic(35);
      if (!this.ctx || this.muted) return;
      this._thump(1400, 0.09, 0.045);
      setTimeout(() => this._thump(950, 0.07, 0.055), 55);
    }

    jump() {
      this.init();
      haptic(18);
      if (!this.ctx || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.13);
      g.gain.setValueAtTime(0.06, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    }
  }

  window.SheruAudio = new SheruAudio();
  window.sheruHaptic = haptic;
})();
