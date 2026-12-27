/**
 * audio.js — Prosedürel Kaynak Sesi Motoru (Web Audio API)
 * Harici ses dosyası (.mp3/.wav) olmadan 14 kaynak yöntemine özgü gerçekçi ses sentezi.
 * Headless tarayıcılarda veya ses cihazı olmayan ortamlarda hata fırlatmadan sessizce çalışır.
 */

export class WeldingAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.noiseBuffer = null;
    this.muted = false;
    this.volume = 0.55;
    this.active = false;
    this.activeMethod = null;
    this.supported = typeof window !== 'undefined' && Boolean(window.AudioContext || window.webkitAudioContext);
    this._nodes = [];
    this._crackleTimer = null;
    this._rswLastPhase = -1;
    this._exwFired = false;
    this._voiceGain = null;
    this._profileGain = null;
    this._rswHumGain = null;
    this._frictOsc = null;
    this._cwPressGain = null;
    this._hpwPressGain = null;
    this._hpwPressed = false;
    this._twPourGain = null;
    this._uswGain = null;
    this._eswGain = null;
    this._evalResult = null;
  }

  /** Kullanıcı etkileşimi sırasında AudioContext başlatır veya uyandırır. */
  unlock() {
    if (!this.supported) return false;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : this.volume;
        this.masterGain.connect(this.ctx.destination);
        this.noiseBuffer = this._createNoiseBuffer(this.ctx, 2.0);
      }
      if (this.ctx.state === 'suspended') {
        const p = this.ctx.resume();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
      return true;
    } catch (_) {
      this.supported = false;
      return false;
    }
  }

  _createNoiseBuffer(ctx, durationSec = 2.0) {
    const sampleRate = ctx.sampleRate || 44100;
    const length = Math.max(1024, Math.floor(sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    this._applyMasterGain();
    return this.muted;
  }

  toggleMute() {
    this.unlock();
    return this.setMuted(!this.muted);
  }

  setVolume(vol) {
    const v = Math.max(0, Math.min(1, Number(vol) || 0));
    this.volume = v;
    if (v > 0 && this.muted) this.muted = false;
    this._applyMasterGain();
    return this.volume;
  }

  _applyMasterGain() {
    if (!this.ctx || !this.masterGain) return;
    try {
      const now = this.ctx.currentTime;
      const target = this.muted ? 0 : this.volume;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(target, now, 0.03);
    } catch (_) { /* yoksay */ }
  }

  /**
   * Seçili yöntem ve kaynak değerlendirme sonucuna göre prosedürel sesi başlatır.
   * @param {object} evalResult data.js evaluateWeld() çıktısı
   */
  start(evalResult) {
    this.stop(true);
    if (!evalResult || !this.supported) return;
    if (!this.unlock() || !this.ctx || !this.masterGain) return;

    const ctx = this.ctx;
    const params = evalResult.params || {};
    const method = params.method || 'SMAW';
    const shielding = params.shielding || 'ARGON';
    const hints = evalResult.visualHints || {};

    this._evalResult = evalResult;
    this.activeMethod = method;
    this.active = true;
    this._rswLastPhase = -1;
    this._exwFired = false;

    try {
      const now = ctx.currentTime;
      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(0.0001, now);
      voiceGain.gain.linearRampToValueAtTime(1.0, now + 0.08);
      voiceGain.connect(this.masterGain);
      this._voiceGain = voiceGain;
      this._nodes.push(voiceGain);

      if (method === 'MIG_MAG' || method === 'SMAW' || method === 'FCAW') {
        const highCrackle = method === 'SMAW' || shielding === 'CO2_100' || Boolean(hints.showSpatter);
        this._startArcFrying(ctx, voiceGain, { method, highCrackle });
      } else if (method === 'TIG' || method === 'PAW') {
        this._startTigPaw(ctx, voiceGain, method === 'PAW');
      } else if (method === 'SAW') {
        this._startSaw(ctx, voiceGain);
      } else if (method === 'OAW') {
        this._startOawFlame(ctx, voiceGain, hints.flameType || 'neutral');
      } else if (method === 'EBW' || method === 'LBW') {
        this._startBeam(ctx, voiceGain, method === 'EBW');
      } else if (method === 'RSW') {
        this._startRsw(ctx, voiceGain);
      } else if (method === 'FSW' || method === 'FRW') {
        this._startMechanicalFriction(ctx, voiceGain, method, params.current);
      } else if (method === 'EXW') {
        this._startExwAmbient(ctx, voiceGain);
      } else if (method === 'DFW') {
        this._startDfwVacuum(ctx, voiceGain);
      } else if (method === 'CW') {
        this._startCwPress(ctx, voiceGain);
      } else if (method === 'HPW') {
        this._startHpwInductionPress(ctx, voiceGain);
      } else if (method === 'TW') {
        this._startTwThermit(ctx, voiceGain);
      } else if (method === 'USW') {
        this._startUswUltrasonic(ctx, voiceGain);
      } else if (method === 'ESW') {
        this._startEswElectroslag(ctx, voiceGain);
      } else {
        this._startArcFrying(ctx, voiceGain, { method: 'SMAW', highCrackle: false });
      }
    } catch (_) {
      this.stop(true);
    }
  }

  /**
   * Animasyon ilerlemesine göre RSW fazlarını, EXW darbesini veya FSW/FRW tınısını modüle eder.
   */
  updateProgress(progress, phaseLabel = '') {
    if (!this.active || !this.ctx || !this._voiceGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    try {
      if (this.activeMethod === 'RSW') {
        const lbl = String(phaseLabel || '').toLowerCase();
        const isCurrent = lbl.includes('akım') || lbl.includes('joule');
        const isSqueeze = lbl.includes('sıkıştırma') || lbl.includes('squeeze');
        const phaseCode = isSqueeze ? 1 : isCurrent ? 2 : 0;
        if (phaseCode !== this._rswLastPhase) {
          this._rswLastPhase = phaseCode;
          if (isSqueeze) this._triggerClick(ctx, this._voiceGain, 0.42, 420);
          if (this._rswHumGain) {
            this._rswHumGain.gain.cancelScheduledValues(now);
            this._rswHumGain.gain.setTargetAtTime(isCurrent ? 0.55 : 0.03, now, 0.025);
          }
        }
      } else if (this.activeMethod === 'EXW') {
        if (!this._exwFired && progress >= 0.14) {
          this._exwFired = true;
          this._triggerExwThump(ctx, this._voiceGain);
        }
      } else if (this.activeMethod === 'FSW' || this.activeMethod === 'FRW') {
        if (this._frictOsc) {
          const pitchBoost = this.activeMethod === 'FRW' ? (progress > 0.72 ? -35 : progress * 45) : progress * 18;
          this._frictOsc.frequency.setTargetAtTime(Math.max(45, this._frictBaseHz + pitchBoost), now, 0.08);
        }
      } else if (this.activeMethod === 'CW') {
        if (this._cwPressGain) {
          const press = progress >= 0.14 && progress <= 0.80 ? 0.28 : 0.05;
          this._cwPressGain.gain.setTargetAtTime(press, now, 0.05);
        }
      } else if (this.activeMethod === 'HPW') {
        if (this._hpwPressGain && !this._hpwPressed && progress >= 0.48) {
          this._hpwPressed = true;
          this._triggerClick(ctx, this._voiceGain, 0.48, 220);
          this._hpwPressGain.gain.setTargetAtTime(0.24, now, 0.04);
        }
      } else if (this.activeMethod === 'TW') {
        if (this._twPourGain) {
          const pouring = progress >= 0.24 && progress <= 0.72;
          this._twPourGain.gain.setTargetAtTime(pouring ? 0.34 : 0.06, now, 0.08);
        }
      } else if (this.activeMethod === 'USW') {
        if (this._uswGain) {
          const vibrating = progress >= 0.16 && progress <= 0.88;
          this._uswGain.gain.setTargetAtTime(vibrating ? 0.22 : 0.015, now, 0.03);
        }
      } else if (this.activeMethod === 'ESW') {
        if (this._eswGain) {
          const slagActive = progress >= 0.08 && progress <= 0.92;
          this._eswGain.gain.setTargetAtTime(slagActive ? 0.30 : 0.14, now, 0.09);
        }
      }
    } catch (_) { /* yoksay */ }
  }

  /** Kaynak bittiğinde veya yöntem değiştiğinde sesi yumuşak gain düşüşüyle durdurur. */
  stop(immediate = false) {
    if (this._crackleTimer) {
      clearInterval(this._crackleTimer);
      this._crackleTimer = null;
    }
    this.active = false;
    this.activeMethod = null;
    this._rswHumGain = null;
    this._frictOsc = null;
    this._cwPressGain = null;
    this._hpwPressGain = null;
    this._hpwPressed = false;
    this._twPourGain = null;
    this._uswGain = null;
    this._eswGain = null;
    this._evalResult = null;

    const nodes = this._nodes;
    const vg = this._voiceGain;
    this._nodes = [];
    this._voiceGain = null;

    if (!this.ctx || !nodes.length) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const fadeSec = immediate ? 0.03 : 0.12;

    try {
      if (vg) {
        vg.gain.cancelScheduledValues(now);
        vg.gain.setValueAtTime(Math.max(0.0001, vg.gain.value), now);
        vg.gain.exponentialRampToValueAtTime(0.0001, now + fadeSec);
      }
      setTimeout(() => {
        for (const n of nodes) {
          try {
            if (typeof n.stop === 'function') n.stop();
          } catch (_) { /* zaten durdu */ }
          try {
            if (typeof n.disconnect === 'function') n.disconnect();
          } catch (_) { /* yoksay */ }
        }
      }, Math.ceil(fadeSec * 1000) + 45);
    } catch (_) { /* yoksay */ }
  }

  // -------------------------------------------------------------------------
  // Yönteme Özel Prosedürel Ses Profilleri
  // -------------------------------------------------------------------------
  _loopNoise(ctx) {
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    src.start(0, Math.random() * 1.2);
    this._nodes.push(src);
    return src;
  }

  _startOsc(ctx, type, freq) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    osc.start();
    this._nodes.push(osc);
    return osc;
  }

  /** MIG/MAG, SMAW, FCAW: Yağda kızaran dinamik ark çıtırtısı + 100 Hz uğultu */
  _startArcFrying(ctx, out, { method, highCrackle }) {
    // 100 Hz ark uğultusu + hafif 200 Hz harmonik
    const hum = this._startOsc(ctx, 'sawtooth', 100);
    const hum2 = this._startOsc(ctx, 'triangle', 150);
    const humLp = ctx.createBiquadFilter();
    humLp.type = 'lowpass';
    humLp.frequency.value = highCrackle ? 320 : 250;
    const humGain = ctx.createGain();
    humGain.gain.value = method === 'SMAW' ? 0.16 : 0.13;
    hum.connect(humLp);
    hum2.connect(humLp);
    humLp.connect(humGain);
    humGain.connect(out);
    this._nodes.push(humLp, humGain);

    // Sürekli cızırtı tabanı (bant geçiren gürültü)
    const noise = this._loopNoise(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = highCrackle ? 2400 : 3100;
    bp.Q.value = highCrackle ? 0.9 : 1.3;
    const nGain = ctx.createGain();
    nGain.gain.value = highCrackle ? 0.24 : 0.17;
    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(out);
    this._nodes.push(bp, nGain);

    // Rastgele yağda kızarma çıtırtı darbeleri (CO2/SMAW'da daha şiddetli ve düzensiz)
    const intervalMs = highCrackle ? 34 : 46;
    this._crackleTimer = setInterval(() => {
      if (!this.active || !this.ctx || !this._voiceGain) return;
      const bursts = highCrackle ? (Math.random() < 0.72 ? 2 : 1) : (Math.random() < 0.45 ? 1 : 0);
      for (let i = 0; i < bursts; i++) {
        this._spawnCracklePulse(ctx, out, highCrackle);
      }
    }, intervalMs);
  }

  _spawnCracklePulse(ctx, out, highCrackle) {
    try {
      const now = ctx.currentTime + Math.random() * 0.025;
      const dur = highCrackle ? 0.012 + Math.random() * 0.028 : 0.008 + Math.random() * 0.016;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.value = (highCrackle ? 1400 : 2800) + Math.random() * 3400;
      hp.Q.value = 1.4 + Math.random() * 2.2;
      const g = ctx.createGain();
      const peak = (highCrackle ? 0.34 : 0.19) * (0.45 + Math.random() * 0.85);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(hp);
      hp.connect(g);
      g.connect(out);
      src.onended = () => {
        try { src.disconnect(); } catch (_) { /* yoksay */ }
        try { hp.disconnect(); } catch (_) { /* yoksay */ }
        try { g.disconnect(); } catch (_) { /* yoksay */ }
      };
      src.start(now, Math.random() * 1.5, dur + 0.01);
    } catch (_) { /* yoksay */ }
  }

  /** TIG / PAW: Temiz yüksek frekanslı kararlı ark vızıltısı + koruyucu gaz akışı */
  _startTigPaw(ctx, out, isPaw) {
    const baseHz = isPaw ? 440 : 340;
    const osc1 = this._startOsc(ctx, 'sawtooth', baseHz);
    const osc2 = this._startOsc(ctx, 'sine', baseHz * 2);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = isPaw ? 1150 : 880;
    bp.Q.value = 1.8;
    const oscGain = ctx.createGain();
    oscGain.gain.value = isPaw ? 0.14 : 0.11;
    osc1.connect(bp);
    osc2.connect(bp);
    bp.connect(oscGain);
    oscGain.connect(out);
    this._nodes.push(bp, oscGain);

    // Koruyucu argon gaz akışı
    const gas = this._loopNoise(ctx);
    const gasF = ctx.createBiquadFilter();
    gasF.type = 'bandpass';
    gasF.frequency.value = isPaw ? 3600 : 2600;
    gasF.Q.value = 1.2;
    const gasGain = ctx.createGain();
    gasGain.gain.value = isPaw ? 0.13 : 0.095;
    gas.connect(gasF);
    gasF.connect(gasGain);
    gasGain.connect(out);
    this._nodes.push(gasF, gasGain);
  }

  /** SAW: Toz altı boğuk, derin granüler ark uğultusu (yüksek frekanslar sönümlü) */
  _startSaw(ctx, out) {
    const sub = this._startOsc(ctx, 'sawtooth', 92);
    const lp1 = ctx.createBiquadFilter();
    lp1.type = 'lowpass';
    lp1.frequency.value = 220;
    const g1 = ctx.createGain();
    g1.gain.value = 0.24;
    sub.connect(lp1);
    lp1.connect(g1);
    g1.connect(out);
    this._nodes.push(lp1, g1);

    const gran = this._loopNoise(ctx);
    const lp2 = ctx.createBiquadFilter();
    lp2.type = 'lowpass';
    lp2.frequency.value = 340;
    const g2 = ctx.createGain();
    g2.gain.value = 0.28;
    gran.connect(lp2);
    lp2.connect(g2);
    g2.connect(out);
    this._nodes.push(lp2, g2);
  }

  /** OAW: Üfleç gaz alevi tıslaması/kükremesi (alev tipine göre tını değişir) */
  _startOawFlame(ctx, out, flameType) {
    const noise = this._loopNoise(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    // Oksitleyici: daha keskin/yüksek tıslama; Redükleyici: daha yumuşak/düşük tüy sesi
    bp.frequency.value = flameType === 'oxidizing' ? 1650 : flameType === 'reducing' ? 820 : 1180;
    bp.Q.value = flameType === 'oxidizing' ? 1.5 : 0.85;
    const gNoise = ctx.createGain();
    gNoise.gain.value = flameType === 'oxidizing' ? 0.30 : flameType === 'reducing' ? 0.21 : 0.25;
    noise.connect(bp);
    bp.connect(gNoise);
    gNoise.connect(out);
    this._nodes.push(bp, gNoise);

    // Üfleç alt kükreme tabanı
    const roarNoise = this._loopNoise(ctx);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = flameType === 'oxidizing' ? 320 : 240;
    const gRoar = ctx.createGain();
    gRoar.gain.value = 0.22;
    roarNoise.connect(lp);
    lp.connect(gRoar);
    gRoar.connect(out);
    this._nodes.push(lp, gRoar);
  }

  /** EBW / LBW: İnce temiz yüksek enerji huzme uğultusu (EBW vakumda boğuk/minimal) */
  _startBeam(ctx, out, isEbw) {
    if (isEbw) {
      const vac = this._startOsc(ctx, 'sine', 64);
      const hv = this._startOsc(ctx, 'sine', 1650);
      const gVac = ctx.createGain();
      gVac.gain.value = 0.09;
      const gHv = ctx.createGain();
      gHv.gain.value = 0.025;
      vac.connect(gVac);
      hv.connect(gHv);
      gVac.connect(out);
      gHv.connect(out);
      this._nodes.push(gVac, gHv);
    } else {
      const beam = this._startOsc(ctx, 'triangle', 1280);
      const sub = this._startOsc(ctx, 'sine', 240);
      const gBeam = ctx.createGain();
      gBeam.gain.value = 0.065;
      const gSub = ctx.createGain();
      gSub.gain.value = 0.075;
      beam.connect(gBeam);
      sub.connect(gSub);
      gBeam.connect(out);
      gSub.connect(out);

      const hiss = this._loopNoise(ctx);
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 4200;
      const gHiss = ctx.createGain();
      gHiss.gain.value = 0.06;
      hiss.connect(hp);
      hp.connect(gHiss);
      gHiss.connect(out);
      this._nodes.push(gBeam, gSub, hp, gHiss);
    }
  }

  /** RSW: Sıkıştırma tık sesi + kısa güçlü 50 Hz trafo uğultusu */
  _startRsw(ctx, out) {
    const o50 = this._startOsc(ctx, 'sawtooth', 50);
    const o100 = this._startOsc(ctx, 'triangle', 100);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 260;
    const humGain = ctx.createGain();
    humGain.gain.value = 0.02;
    o50.connect(lp);
    o100.connect(lp);
    lp.connect(humGain);
    humGain.connect(out);
    this._rswHumGain = humGain;
    this._nodes.push(lp, humGain);
    this._triggerClick(ctx, out, 0.4, 380);
  }

  _triggerClick(ctx, out, peak = 0.4, freq = 420) {
    try {
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = freq;
      bp.Q.value = 2.0;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
      src.connect(bp);
      bp.connect(g);
      g.connect(out);
      src.onended = () => {
        try { src.disconnect(); } catch (_) { /* yoksay */ }
        try { bp.disconnect(); } catch (_) { /* yoksay */ }
        try { g.disconnect(); } catch (_) { /* yoksay */ }
      };
      src.start(now, 0.1, 0.06);
    } catch (_) { /* yoksay */ }
  }

  /** CW: Ağır hidrolik presleme uğultusu ve metal ezilme gerilmesi */
  _startCwPress(ctx, out) {
    const o1 = this._startOsc(ctx, 'sawtooth', 54);
    const o2 = this._startOsc(ctx, 'triangle', 82);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 180;
    const gPump = ctx.createGain();
    gPump.gain.value = 0.14;
    o1.connect(lp);
    o2.connect(lp);
    lp.connect(gPump);
    gPump.connect(out);

    const crush = this._loopNoise(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 260;
    bp.Q.value = 1.4;
    const gCrush = ctx.createGain();
    gCrush.gain.value = 0.05;
    crush.connect(bp);
    bp.connect(gCrush);
    gCrush.connect(out);
    this._cwPressGain = gCrush;
    this._nodes.push(lp, gPump, bp, gCrush);
    this._triggerClick(ctx, out, 0.36, 180);
  }

  /** HPW: İndüksiyon uğultusu + sıcak pres/yığılma sesi */
  _startHpwInductionPress(ctx, out) {
    this._hpwPressed = false;
    const o1 = this._startOsc(ctx, 'sine', 120);
    const o2 = this._startOsc(ctx, 'triangle', 240);
    const gInd = ctx.createGain();
    gInd.gain.value = 0.12;
    o1.connect(gInd);
    o2.connect(gInd);
    gInd.connect(out);

    const pressNoise = this._loopNoise(ctx);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 320;
    const gPress = ctx.createGain();
    gPress.gain.value = 0.03;
    pressNoise.connect(lp);
    lp.connect(gPress);
    gPress.connect(out);
    this._hpwPressGain = gPress;
    this._nodes.push(gInd, lp, gPress);
  }

  /** TW: Ateşleme tıslaması + ekzotermik fokurdama / döküm gürlemesi */
  _startTwThermit(ctx, out) {
    const hiss = this._loopNoise(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1850;
    bp.Q.value = 0.75;
    const gHiss = ctx.createGain();
    gHiss.gain.value = 0.22;
    hiss.connect(bp);
    bp.connect(gHiss);
    gHiss.connect(out);

    const pour = this._loopNoise(ctx);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 290;
    const gPour = ctx.createGain();
    gPour.gain.value = 0.06;
    pour.connect(lp);
    lp.connect(gPour);
    gPour.connect(out);
    this._twPourGain = gPour;
    this._nodes.push(bp, gHiss, lp, gPour);

    this._crackleTimer = setInterval(() => {
      if (!this.active || !this.ctx || !this._voiceGain) return;
      if (Math.random() < 0.75) this._spawnCracklePulse(ctx, out, true);
    }, 52);
  }

  /** USW: Tiz, temiz yüksek frekanslı ultrasonik vızıltı/titreşim sesi */
  _startUswUltrasonic(ctx, out) {
    const o1 = this._startOsc(ctx, 'sine', 2720);
    const o2 = this._startOsc(ctx, 'triangle', 5440);
    const gUsw = ctx.createGain();
    gUsw.gain.value = 0.02;
    o1.connect(gUsw);
    o2.connect(gUsw);
    gUsw.connect(out);

    const hiss = this._loopNoise(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 3850;
    bp.Q.value = 3.2;
    const gHiss = ctx.createGain();
    gHiss.gain.value = 0.09;
    hiss.connect(bp);
    bp.connect(gHiss);
    gHiss.connect(gUsw);

    this._uswGain = gUsw;
    this._nodes.push(gUsw, bp, gHiss);
    this._triggerClick(ctx, out, 0.32, 620);
  }

  /** ESW: Derin elektrik dirençli ergimiş cüruf fokurdaması ve trafo uğultusu */
  _startEswElectroslag(ctx, out) {
    const hum50 = this._startOsc(ctx, 'sawtooth', 50);
    const hum100 = this._startOsc(ctx, 'triangle', 100);
    const lpHum = ctx.createBiquadFilter();
    lpHum.type = 'lowpass';
    lpHum.frequency.value = 190;
    const gHum = ctx.createGain();
    gHum.gain.value = 0.16;
    hum50.connect(lpHum);
    hum100.connect(lpHum);
    lpHum.connect(gHum);
    gHum.connect(out);

    const bubbleNoise = this._loopNoise(ctx);
    const lpBub = ctx.createBiquadFilter();
    lpBub.type = 'lowpass';
    lpBub.frequency.value = 260;
    const gBub = ctx.createGain();
    gBub.gain.value = 0.18;
    bubbleNoise.connect(lpBub);
    lpBub.connect(gBub);
    gBub.connect(out);

    this._eswGain = gBub;
    this._nodes.push(lpHum, gHum, lpBub, gBub);

    this._crackleTimer = setInterval(() => {
      if (!this.active || !this.ctx || !this._voiceGain) return;
      if (Math.random() < 0.65) {
        try {
          const now = ctx.currentTime;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          const f0 = 75 + Math.random() * 55;
          osc.frequency.setValueAtTime(f0, now);
          osc.frequency.exponentialRampToValueAtTime(f0 * 1.9, now + 0.09);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(0.18, now + 0.015);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
          osc.connect(g);
          g.connect(out);
          osc.onended = () => {
            try { osc.disconnect(); } catch (_) { /* yoksay */ }
            try { g.disconnect(); } catch (_) { /* yoksay */ }
          };
          osc.start(now);
          osc.stop(now + 0.13);
        } catch (_) { /* yoksay */ }
      }
    }, 115);
  }

  /** FSW / FRW: Dönen mekanik sürtünme uğultusu */
  _startMechanicalFriction(ctx, out, method, currentVal) {
    const baseHz = method === 'FSW'
      ? 68 + Math.min(90, Math.max(0, (Number(currentVal) || 900) * 0.045))
      : 105;
    this._frictBaseHz = baseHz;
    const osc = this._startOsc(ctx, 'sawtooth', baseHz);
    const lfo = this._startOsc(ctx, 'sine', method === 'FSW' ? 12 : 18);
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 8;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    this._frictOsc = osc;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 420;
    const gOsc = ctx.createGain();
    gOsc.gain.value = 0.17;
    osc.connect(lp);
    lp.connect(gOsc);
    gOsc.connect(out);

    const scrape = this._loopNoise(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = method === 'FSW' ? 760 : 940;
    bp.Q.value = 1.6;
    const gScrape = ctx.createGain();
    gScrape.gain.value = 0.12;
    scrape.connect(bp);
    bp.connect(gScrape);
    gScrape.connect(out);
    this._nodes.push(lfoGain, lp, gOsc, bp, gScrape);
  }

  /** EXW: Bekleme anında sessiz, çarpışma anında tek anlık tok basınç darbesi */
  _startExwAmbient(ctx, out) {
    // Çok hafif hazırlık uğultusu; ana darbe updateProgress >= 0.14 anında tetiklenir
    const amb = this._startOsc(ctx, 'sine', 52);
    const g = ctx.createGain();
    g.gain.value = 0.015;
    amb.connect(g);
    g.connect(out);
    this._nodes.push(g);
  }

  _triggerExwThump(ctx, out) {
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.exponentialRampToValueAtTime(28, now + 0.28);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.85, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.45);
      osc.onended = () => {
        try { osc.disconnect(); } catch (_) { /* yoksay */ }
        try { g.disconnect(); } catch (_) { /* yoksay */ }
      };

      const shock = ctx.createBufferSource();
      shock.buffer = this.noiseBuffer;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(700, now);
      lp.frequency.exponentialRampToValueAtTime(110, now + 0.25);
      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.0001, now);
      sg.gain.linearRampToValueAtTime(0.55, now + 0.006);
      sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.30);
      shock.connect(lp);
      lp.connect(sg);
      sg.connect(out);
      shock.onended = () => {
        try { shock.disconnect(); } catch (_) { /* yoksay */ }
        try { lp.disconnect(); } catch (_) { /* yoksay */ }
        try { sg.disconnect(); } catch (_) { /* yoksay */ }
      };
      shock.start(now, 0, 0.32);
    } catch (_) { /* yoksay */ }
  }

  /** DFW: Çok hafif vakum pompa uğultusu */
  _startDfwVacuum(ctx, out) {
    const o1 = this._startOsc(ctx, 'sine', 58);
    const o2 = this._startOsc(ctx, 'triangle', 116);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 160;
    const g = ctx.createGain();
    g.gain.value = 0.08;
    o1.connect(lp);
    o2.connect(lp);
    lp.connect(g);
    g.connect(out);
    this._nodes.push(lp, g);
  }

  /**
   * Cüruf çekici vuruş sesi: kısa metalik "tınk" çınlaması + gevrek cüruf çatlaması.
   * Yalnızca ses açıksa çalar; tüm geçici Web Audio düğümleri onended üzerinde disconnect() edilir.
   */
  playSlagChip() {
    if (this.muted || this.volume <= 0 || !this.supported) return;
    if (!this.unlock() || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const out = this.masterGain;
    try {
      const now = ctx.currentTime;
      const safeDisconnect = (...nodes) => {
        for (const n of nodes) {
          try { n?.disconnect(); } catch (_) { /* yoksay */ }
        }
      };

      // 1) Metalik çekiç "tınk" çınlaması (iki inharmonik yüksek frekans kısmi tonu)
      const jitter = 0.92 + Math.random() * 0.18;
      const tones = [
        { type: 'triangle', f0: 2550 * jitter, f1: 2380 * jitter, peak: 0.34, dur: 0.17 },
        { type: 'sine', f0: 4320 * jitter, f1: 4160 * jitter, peak: 0.22, dur: 0.12 }
      ];
      for (const tn of tones) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = tn.type;
        osc.frequency.setValueAtTime(tn.f0, now);
        osc.frequency.exponentialRampToValueAtTime(tn.f1, now + tn.dur);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(tn.peak, now + 0.0025);
        g.gain.exponentialRampToValueAtTime(0.0001, now + tn.dur);
        osc.connect(g);
        g.connect(out);
        osc.onended = () => safeDisconnect(osc, g);
        osc.start(now);
        osc.stop(now + tn.dur + 0.015);
      }

      // 2) Gevrek cüruf kabuğu çatlaması ve uçuşan kırık çıtırtıları
      if (this.noiseBuffer) {
        const bursts = [
          { delay: 0.0, freq: 3400 + Math.random() * 900, q: 1.5, peak: 0.42, dur: 0.055 },
          { delay: 0.022, freq: 4800 + Math.random() * 1100, q: 2.2, peak: 0.24, dur: 0.036 },
          { delay: 0.052, freq: 5400 + Math.random() * 1200, q: 2.6, peak: 0.15, dur: 0.028 }
        ];
        for (const b of bursts) {
          const src = ctx.createBufferSource();
          src.buffer = this.noiseBuffer;
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.value = b.freq;
          bp.Q.value = b.q;
          const g = ctx.createGain();
          const t0 = now + b.delay;
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.linearRampToValueAtTime(b.peak, t0 + 0.002);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + b.dur);
          src.connect(bp);
          bp.connect(g);
          g.connect(out);
          src.onended = () => safeDisconnect(src, bp, g);
          const off = Math.random() * Math.max(0.05, this.noiseBuffer.duration - b.dur - 0.05);
          src.start(t0, off, b.dur + 0.015);
        }
      }
    } catch (_) { /* yoksay */ }
  }
}

export default WeldingAudioEngine;
