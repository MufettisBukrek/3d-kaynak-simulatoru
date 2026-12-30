/**
 * manual_weld.js — FAZ 1: "Usta Eli" Manuel Kaynak Modu & Otomatik Kararan Kaynak Maskesi (ADF Vizör HUD)
 *
 * - Manuel Ark / Alev Yöntemleri: SMAW, TIG, MIG_MAG, FCAW, OAW, PAW
 * - Makine / Pres / Fırın / Patlama Yöntemleri: SAW, EBW, LBW, RSW, FSW, EXW, FRW, DFW, CW, HPW, TW, USW, ESW
 *   (Kibarca makine çevrimi olduğunu belirten etkileşimli tetikleme konsolu + sorunsuz otomatik çevrim yönlendirmesi)
 * - Harici görsel/ses bağımlılığı yoktur: tüm vizör efektleri CSS + Canvas 2D, sesler audio.js ile üretilir.
 */

export const MANUAL_TORCH_METHODS = new Set(['SMAW', 'TIG', 'MIG_MAG', 'FCAW', 'OAW', 'PAW']);

const MACHINE_TRIGGERS = {
  EXW: {
    icon: '🧨',
    unitTitle: 'Patlamalı Kaynak Ateşleme Konsolu',
    reason: 'EXW yüksek hızlı patlama şoku ile mikrosaniyeler içinde gerçekleşir; elde torçla yürütülmez.',
    actionLabel: '🧨 Emniyeti Aç & Detonasyonu Ateşle'
  },
  TW: {
    icon: '🪣',
    unitTitle: 'Alüminotermik Pota Döküm İstasyonu',
    reason: 'Termit kaynağında ~2680 °C ekzotermik reaksiyon potada tamamlanır ve tek hamlede kum kalıba dökülür.',
    actionLabel: '🪣 Pota Tapasını Çek & Dökümü Başlat'
  },
  RSW: {
    icon: '🦶',
    unitTitle: 'Pnömatik Direnç Punta Pedalı',
    reason: 'RSW bakır elektrot çeneleri arasında Sıkıştırma → Joule Akımı → Tutma makine çevrimiyle çalışır.',
    actionLabel: '🦶 Punta Ayak Pedalına Bas'
  },
  SAW: {
    icon: '🚜',
    unitTitle: 'Tozaltı (SAW) Otomatik Traktör Ünitesi',
    reason: 'SAW arkı granül toz yığını altında gizlidir; sabit hızlı motorlu traktör kafasıyla yürütülür.',
    actionLabel: '🚜 Traktör & Toz Akış Çevrimini Başlat'
  },
  EBW: {
    icon: '🌌',
    unitTitle: 'Yüksek Vakum Elektron Huzme (EBW) CNC Kabini',
    reason: 'EBW yüksek vakum odası içinde elektromanyetik saptırma bobinleri ve CNC tabla ile otomatik yürütülür.',
    actionLabel: '⚡ Vakum Kilitle & Huzmeyi Ateşle'
  },
  LBW: {
    icon: '🔴',
    unitTitle: 'Fiber Lazer (LBW) Robotik Optik Kafası',
    reason: 'LBW yüksek hız ve odak hassasiyeti gerektirdiğinden CNC/robotik optik kafa ile yürütülür.',
    actionLabel: '🔴 Lazer Huzme Çevrimini Ateşle'
  },
  FSW: {
    icon: '⚙',
    unitTitle: 'FSW CNC Sürtünme Karıştırma Tezgâhı',
    reason: 'FSW yüksek eksenel dalma kuvveti altında rijit CNC iş miliyle katı halde yürütülür.',
    actionLabel: '⚙ İş Milini Dalma & İlerlemeye Ver'
  },
  FRW: {
    icon: '🔄',
    unitTitle: 'Döner Sürtünme (FRW) Torna & Yığma Presi',
    reason: 'FRW yüksek devirli ayna ve hidrolik eksenel yığma silindiriyle otomatik çevrimde birleştirilir.',
    actionLabel: '🔄 Ayna Sürtünme & Yığma Çevrimini Başlat'
  },
  DFW: {
    icon: '🔥',
    unitTitle: 'Vakum Difüzyon Fırını & Hidrolik Baskı',
    reason: 'DFW kapalı vakum kamarada sabit sıcaklık ve basınç altında atomik yayınmayla gerçekleşir.',
    actionLabel: '🔥 Vakum Pres & Difüzyon Çevrimini Başlat'
  },
  CW: {
    icon: '🗜',
    unitTitle: 'Soğuk Basınç (CW) Hidrolik Kalıp Presi',
    reason: 'CW oda sıcaklığında yüksek tonajlı hidrolik çenelerin plastik ezme darbesiyle birleşir.',
    actionLabel: '🗜 Hidrolik Pres Kolunu İndir'
  },
  HPW: {
    icon: '🟠',
    unitTitle: 'İndüksiyonlu Sıcak Basınç (HPW) Ünitesi',
    reason: 'HPW indüksiyon bobini ısıtması ardından senkron hidrolik yığılma darbesiyle çalışır.',
    actionLabel: '🟠 İndüksiyon & Sıcak Yığılmayı Tetikle'
  },
  USW: {
    icon: '〰',
    unitTitle: '20 kHz Ultrasonik Sonotrod Presi',
    reason: 'USW pnömatik sıkıştırma altında yüksek frekanslı sonotrod darbesiyle saniyeler içinde tamamlanır.',
    actionLabel: '〰 Sonotrod Akustik Darbesini Tetikle'
  },
  ESW: {
    icon: '🏗',
    unitTitle: 'Elektrocuruf (ESW) Dikey Tırmanma Kızakları',
    reason: 'ESW su soğutmalı bakır pabuçlar arasında otomatik yükselen cüruf banyosu çevrimiyle çalışır.',
    actionLabel: '🏗 Cüruf Banyosu & Dikey Tırmanmayı Başlat'
  }
};

const WELD_X0 = -4.0;
const WELD_X1 = 4.0;
const BEAD_N = 220;
const N_BINS = 40;
const LENS_STORAGE_KEY = 'kaynakSim3d.adfLens.v4';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/**
 * Oyuncunun manuel el becerisi istatistiklerini ve ürettiği el kusurlarını
 * evaluateWeld() çıktısına gerçekçi şekilde birleştirir (3B Kesit, NDT RT/UT ve Mekanik Testte görünür!).
 */
export function applyManualOutcomeToEval(baseEv, report) {
  if (!baseEv || !report) return baseEv;
  const ev = {
    ...baseEv,
    defects: Array.isArray(baseEv.defects) ? baseEv.defects.map((d) => ({ ...d })) : [],
    manualReport: { ...report }
  };

  const hasCode = (c) => ev.defects.some((d) => d.code === c);
  const upsertDefect = (code, title, severity, explanation, extra = {}) => {
    const existing = ev.defects.find((d) => d.code === code);
    if (existing) {
      if (severity === 'critical') existing.severity = 'critical';
      existing.explanation = `${existing.explanation} [Usta Eli: ${explanation}]`;
      Object.assign(existing, extra);
    } else {
      ev.defects.push({ code, title, severity, explanation, manualOrigin: true, ...extra });
    }
  };

  if (report.burnThroughCount > 0) {
    upsertDefect(
      'burn_through',
      'Havuz Sarkması / Delinme (Burn-Through — El Hatası)',
      'critical',
      `Torç aynı noktada fazla oyalandığı için aşırı ısı birikimiyle kaynak havuzu çöktü ve plaka ${report.burnThroughCount} noktada delindi.`,
      { xMmList: report.burnXmmList || [52] }
    );
  }

  if (report.tungstenDipCount > 0) {
    upsertDefect(
      'tungsten_inclusion',
      'Tungsten Kalıntısı (Havuza Tungsten Teması — El Hatası)',
      'critical',
      `TIG torcu kaynak havuzuna ${report.tungstenDipCount} kez temas etti ("Bzzzt!"); kırılan yüksek yoğunluklu tungsten parçacıkları dikiş içinde hapsoldu.`
    );
  }

  if (report.offCenterRatio > 0.18) {
    upsertDefect(
      'lack_of_fusion',
      'Yan Duvar Birleşmeme (Merkez Kaçıklığı — El Hatası)',
      report.offCenterRatio > 0.34 ? 'critical' : 'warning',
      `Torç dikiş ekseninden %${Math.round(report.offCenterRatio * 100)} oranında saptı; kaynak ağzı yan duvarlarında yetersiz ergime oluştu.`
    );
  }

  if (report.fastRatio > 0.22) {
    upsertDefect(
      'undercut',
      'Yanma Oluğu & Cılız Dikiş (Aşırı Hızlı Çekme — El Hatası)',
      report.fastRatio > 0.42 ? 'critical' : 'warning',
      `Torç dikişin %${Math.round(report.fastRatio * 100)}'lik kısmında ideal hızdan çok hızlı çekildi; kesit cılız kaldı ve dikiş kenarlarında yanma oluğu oluştu.`
    );
    if (report.fastRatio > 0.36 && !hasCode('lack_of_fusion')) {
      upsertDefect(
        'lack_of_fusion',
        'Eksik Nüfuziyet (Aşırı Hızlı Torç İlerlemesi)',
        'critical',
        'Çok hızlı el ilerlemesi birim boya düşen ısı girdisini düşürerek kök nüfuziyetini eksik bıraktı.'
      );
    }
  }

  if (report.longArcRatio > 0.24 || report.stickCount >= 2) {
    upsertDefect(
      'porosity',
      report.stickCount >= 2
        ? 'Ark Kesintisi & Gözeneklilik (Elektrot Yapışması — El Hatası)'
        : 'Uzun Ark Gözenekliliği & Sıçrantı (El Hatası)',
      report.longArcRatio > 0.45 ? 'critical' : 'warning',
      report.stickCount >= 2
        ? `Elektrot ${report.stickCount} kez iş parçasına yapıştı (Stick); yeniden tutuşturma bölgelerinde gaz koruması bozulup gözenek oluştu.`
        : `Elektrot eridikçe aşağı yeterince beslenmediği için ark uzadı; atmosferik gazlar havuza karışarak gözenek ve yoğun sıçrantı üretti.`
    );
  }

  if (baseEv.params?.method === 'TIG' && report.missedDabRatio > 0.55 && !hasCode('undercut')) {
    upsertDefect(
      'undercut',
      'Yetersiz Dolgu Besleme / Çökük Dikiş (TIG Dab Eksikliği)',
      'warning',
      'TIG kaynağında ritmik ilave tel daldırma (dabbing) ihmal edildiği için dikiş tacı çökük kaldı.'
    );
  }

  const hasCrit = ev.defects.some((d) => d.severity === 'critical');
  const hasWarn = ev.defects.some((d) => d.severity === 'warning');
  const blendedQuality = Math.round(clamp(baseEv.qualityScore * 0.45 + report.skillScore * 0.55 - (hasCrit ? 22 : 0), 0, 100));
  ev.qualityScore = hasCrit ? Math.min(blendedQuality, 58) : blendedQuality;
  ev.status = hasCrit ? 'fail' : (hasWarn ? 'warning' : 'pass');
  ev.summaryText = `${baseEv.summaryText} • [Usta Eli Skoru: ${report.skillScore}/100 — ${report.rankTitle}]`;
  return ev;
}

export class ManualWeldController {
  constructor({ viewportEl, scene, audio, onComplete, onCancel }) {
    this.viewportEl = viewportEl;
    this.scene = scene;
    this.audio = audio;
    this.onComplete = onComplete;
    this.onCancel = onCancel;

    this.controlMode = 'auto'; // 'auto' | 'manual'
    this.active = false;
    this.machinePromptOpen = false;
    this.lensColor = this._loadLensColor();
    this.lastReport = null;

    this._session = null;
    this._removeHook = null;
    this._sparks2d = [];

    this._buildDom();
    this._bindEvents();
  }

  _loadLensColor() {
    try {
      const v = localStorage.getItem(LENS_STORAGE_KEY);
      return v === 'amber' ? 'amber' : 'green';
    } catch (_) {
      return 'green';
    }
  }

  setLensFilter(color) {
    this.lensColor = color === 'amber' ? 'amber' : 'green';
    try { localStorage.setItem(LENS_STORAGE_KEY, this.lensColor); } catch (_) {}
    if (this.visorEl) {
      this.visorEl.dataset.lens = this.lensColor;
    }
    this.btnLensGreen?.classList.toggle('active', this.lensColor === 'green');
    this.btnLensAmber?.classList.toggle('active', this.lensColor === 'amber');
    return this.lensColor;
  }

  setControlMode(mode) {
    this.controlMode = mode === 'manual' ? 'manual' : 'auto';
    return this.controlMode;
  }

  isManualMethod(methodId) {
    return MANUAL_TORCH_METHODS.has(String(methodId || '').toUpperCase());
  }

  _buildDom() {
    if (!this.viewportEl) return;

    // 1) ADF Otomatik Kararan Maske Vizör HUD
    const visor = document.createElement('div');
    visor.id = 'adf-visor-hud';
    visor.className = 'adf-visor-hud hidden';
    visor.dataset.lens = this.lensColor;
    visor.dataset.dark = 'false';
    visor.innerHTML = `
      <div class="adf-tint-layer"></div>
      <canvas id="adf-spark-canvas" class="adf-spark-canvas"></canvas>
      <div class="adf-vignette-frame"></div>

      <div class="adf-top-bar">
        <div class="adf-sensor-group">
          <span class="adf-led"></span>
          <span id="adf-din-label" class="adf-din-label">ADF DIN 3 → 11 HAZIR</span>
          <div class="adf-lens-switch" role="group" aria-label="ADF Cam Filtre Rengi">
            <button id="btn-adf-green" type="button" class="adf-chip-btn ${this.lensColor === 'green' ? 'active' : ''}" title="Klasik Yeşil ADF Kaynak Camı">🟢 Yeşil</button>
            <button id="btn-adf-amber" type="button" class="adf-chip-btn ${this.lensColor === 'amber' ? 'active' : ''}" title="Kehribar / TrueColor Kaynak Camı">🟠 Kehribar</button>
          </div>
        </div>

        <div id="adf-combo-pill" class="adf-combo-pill">
          🔥 Kusursuz Havuz <strong id="adf-combo-val">×0</strong>
        </div>

        <div class="adf-top-actions">
          <button id="btn-adf-finish" type="button" class="adf-action-btn ok hidden" title="Kaynağı tamamla ve puanla">✓ Bitir</button>
          <button id="btn-adf-cancel" type="button" class="adf-action-btn cancel" title="Manuel kaynağı iptal et">✕ Maskeyi Kaldır</button>
        </div>
      </div>

      <div id="adf-alert-banner" class="adf-alert-banner">
        👆 Sol uçtan basılı tutup sağa doğru sabit hızla sürükleyerek arkı yürütün!
      </div>

      <div class="adf-reticle-track" aria-hidden="true">
        <div class="adf-track-centerline"></div>
        <div id="adf-track-fill" class="adf-track-fill" style="width:0%"></div>
        <div id="adf-track-cursor" class="adf-track-cursor" style="left:0%"></div>
      </div>

      <div class="adf-gauges-row">
        <div class="adf-gauge-card">
          <span class="adf-g-lbl">İLERLEME HIZI</span>
          <div class="adf-g-bar"><div id="adf-speed-fill" class="adf-g-fill" style="width:0%"></div><span class="adf-g-sweet"></span></div>
          <span id="adf-speed-txt" class="adf-g-val">Beklemede</span>
        </div>

        <div class="adf-gauge-card">
          <span class="adf-g-lbl">YANAL MERKEZ</span>
          <div class="adf-g-bar center-bar"><div id="adf-center-dot" class="adf-g-dot" style="left:50%"></div></div>
          <span id="adf-center-txt" class="adf-g-val">Merkezde</span>
        </div>

        <div id="adf-heat-card" class="adf-gauge-card">
          <span class="adf-g-lbl">HAVUZ ISISI (DELİNME)</span>
          <div class="adf-g-bar"><div id="adf-heat-fill" class="adf-g-fill" style="width:20%"></div></div>
          <span id="adf-heat-txt" class="adf-g-val">Normal</span>
        </div>

        <div id="adf-arcgap-card" class="adf-gauge-card hidden">
          <span id="adf-arcgap-lbl" class="adf-g-lbl">ARK BOYU</span>
          <div class="adf-g-bar"><div id="adf-arcgap-fill" class="adf-g-fill" style="width:50%"></div><span class="adf-g-sweet"></span></div>
          <span id="adf-arcgap-txt" class="adf-g-val">İdeal</span>
        </div>
      </div>

      <div id="adf-method-controls" class="adf-method-controls">
        <!-- SMAW Özel Kontroller -->
        <div id="adf-smaw-pad" class="adf-special-pad hidden">
          <button id="btn-smaw-feed" type="button" class="adf-pad-btn primary">⬇ Elektrot Besle <small>[S / Tekerlek]</small></button>
          <button id="btn-smaw-pull" type="button" class="adf-pad-btn">⬆ Geri Çek <small>[W]</small></button>
          <button id="btn-smaw-shake" type="button" class="adf-pad-btn danger hidden">👋 Silkele &amp; Kurtar!</button>
        </div>

        <!-- TIG Özel Kontroller -->
        <div id="adf-tig-pad" class="adf-special-pad hidden">
          <div class="tig-rhythm-ring-wrap" title="Halka yeşil hedefe geldiğinde Tel Daldır (Space) basın">
            <div id="tig-rhythm-pulse" class="tig-rhythm-pulse"></div>
            <span class="tig-rhythm-target"></span>
          </div>
          <button id="btn-tig-dab" type="button" class="adf-pad-btn primary">🥢 Tel Daldır (Dab) <small>[SPACE / Sağ Tık]</small></button>
          <button id="btn-tig-dip-down" type="button" class="adf-pad-btn" title="Ark boyunu kısalt (fazla bastırırsanız tungsten havuza değer!)">⬇ Torç Yaklaştır <small>[S]</small></button>
          <button id="btn-tig-lift" type="button" class="adf-pad-btn" title="Ark boyunu aç">⬆ Torç Kaldır <small>[W]</small></button>
        </div>
      </div>
    `;
    this.viewportEl.appendChild(visor);
    this.visorEl = visor;
    this.sparkCanvas = visor.querySelector('#adf-spark-canvas');
    this.btnLensGreen = visor.querySelector('#btn-adf-green');
    this.btnLensAmber = visor.querySelector('#btn-adf-amber');
    this.btnFinish = visor.querySelector('#btn-adf-finish');
    this.btnCancel = visor.querySelector('#btn-adf-cancel');
    this.dinLabel = visor.querySelector('#adf-din-label');
    this.comboPill = visor.querySelector('#adf-combo-pill');
    this.comboVal = visor.querySelector('#adf-combo-val');
    this.alertBanner = visor.querySelector('#adf-alert-banner');
    this.trackFill = visor.querySelector('#adf-track-fill');
    this.trackCursor = visor.querySelector('#adf-track-cursor');
    this.speedFill = visor.querySelector('#adf-speed-fill');
    this.speedTxt = visor.querySelector('#adf-speed-txt');
    this.centerDot = visor.querySelector('#adf-center-dot');
    this.centerTxt = visor.querySelector('#adf-center-txt');
    this.heatFill = visor.querySelector('#adf-heat-fill');
    this.heatTxt = visor.querySelector('#adf-heat-txt');
    this.arcGapCard = visor.querySelector('#adf-arcgap-card');
    this.arcGapLbl = visor.querySelector('#adf-arcgap-lbl');
    this.arcGapFill = visor.querySelector('#adf-arcgap-fill');
    this.arcGapTxt = visor.querySelector('#adf-arcgap-txt');
    this.smawPad = visor.querySelector('#adf-smaw-pad');
    this.btnSmawFeed = visor.querySelector('#btn-smaw-feed');
    this.btnSmawPull = visor.querySelector('#btn-smaw-pull');
    this.btnSmawShake = visor.querySelector('#btn-smaw-shake');
    this.tigPad = visor.querySelector('#adf-tig-pad');
    this.tigRhythmPulse = visor.querySelector('#tig-rhythm-pulse');
    this.btnTigDab = visor.querySelector('#btn-tig-dab');
    this.btnTigDipDown = visor.querySelector('#btn-tig-dip-down');
    this.btnTigLift = visor.querySelector('#btn-tig-lift');

    // 2) Makine Çevrimi Operatör Konsolu (Otomatik/Pres/Fırın/Patlama yöntemleri için kibar etkileşim kartı)
    const mach = document.createElement('div');
    mach.id = 'machine-cycle-overlay';
    mach.className = 'machine-cycle-overlay hidden';
    mach.innerHTML = `
      <div class="machine-console-card" role="dialog" aria-label="Makine Çevrimi Operatör Konsolu">
        <div class="mc-header">
          <span id="mc-icon" class="mc-icon">🎛</span>
          <div>
            <span class="mc-kicker">MAKİNE / OTOMATİK PROSES ÇEVRİMİ</span>
            <h3 id="mc-title">Makine Operatör Konsolu</h3>
          </div>
          <button id="btn-mc-close" type="button" class="scope-close-btn" title="Kapat">✕</button>
        </div>
        <p id="mc-reason" class="mc-reason"></p>
        <div class="mc-actions">
          <button id="btn-mc-trigger" type="button" class="mc-trigger-btn">▶ Makine Çevrimini Tetikle</button>
          <button id="btn-mc-auto" type="button" class="btn-ghost">🤖 Standart Otomatik Çevrim</button>
        </div>
      </div>
    `;
    this.viewportEl.appendChild(mach);
    this.machineOverlay = mach;
    this.mcIcon = mach.querySelector('#mc-icon');
    this.mcTitle = mach.querySelector('#mc-title');
    this.mcReason = mach.querySelector('#mc-reason');
    this.btnMcTrigger = mach.querySelector('#btn-mc-trigger');
    this.btnMcAuto = mach.querySelector('#btn-mc-auto');
    this.btnMcClose = mach.querySelector('#btn-mc-close');

    // 3) Manuel El Becerisi / Ustalık Skoru Sonuç Kartı
    const card = document.createElement('div');
    card.id = 'manual-score-card';
    card.className = 'manual-score-card hidden';
    this.viewportEl.appendChild(card);
    this.scoreCardEl = card;
  }

  _bindEvents() {
    this.btnLensGreen?.addEventListener('click', (e) => { e.stopPropagation(); this.setLensFilter('green'); });
    this.btnLensAmber?.addEventListener('click', (e) => { e.stopPropagation(); this.setLensFilter('amber'); });
    this.btnCancel?.addEventListener('click', (e) => { e.stopPropagation(); this.cancelSession(); });
    this.btnFinish?.addEventListener('click', (e) => { e.stopPropagation(); this.finishSession(); });

    // SMAW besleme tuşları
    const bindHold = (btn, flagName) => {
      if (!btn) return;
      const start = (e) => { e.stopPropagation(); if (this._session) this._session[flagName] = true; };
      const end = () => { if (this._session) this._session[flagName] = false; };
      btn.addEventListener('pointerdown', start);
      btn.addEventListener('pointerup', end);
      btn.addEventListener('pointerleave', end);
      btn.addEventListener('pointercancel', end);
    };
    bindHold(this.btnSmawFeed, 'feedingDown');
    bindHold(this.btnSmawPull, 'pullingUp');
    bindHold(this.btnTigDipDown, 'feedingDown');
    bindHold(this.btnTigLift, 'pullingUp');

    this.btnSmawShake?.addEventListener('click', (e) => {
      e.stopPropagation();
      this._releaseStuckElectrode();
    });

    this.btnTigDab?.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      e.preventDefault();
      this.triggerTigDab();
    });

    // Vizör üzerinde fare / dokunmatik sürükleme
    this.visorEl?.addEventListener('pointerdown', (e) => {
      if (!this.active || !this._session) return;
      if (e.target.closest('button')) return;
      if (e.button === 2 && this._session.method === 'TIG') {
        e.preventDefault();
        this.triggerTigDab();
        return;
      }
      e.preventDefault();
      const s = this._session;
      s.pointerDown = true;
      s.pointerId = e.pointerId;
      try { this.visorEl.setPointerCapture?.(e.pointerId); } catch (_) {}
      this._updatePointerCoords(e.clientX, e.clientY, true);
      if (!s.isStuck) {
        s.arcLit = true;
        this.visorEl.dataset.dark = 'true';
        this.dinLabel.textContent = `ADF DIN 11 KARARDI (${this.lensColor === 'amber' ? 'KEHRİBAR' : 'YEŞİL'})`;
      }
    });

    this.visorEl?.addEventListener('pointermove', (e) => {
      if (!this.active || !this._session) return;
      const s = this._session;
      if (!s.pointerDown) return;
      this._updatePointerCoords(e.clientX, e.clientY, false);
    });

    const endPointer = (e) => {
      if (!this.active || !this._session) return;
      const s = this._session;
      if (s.pointerId !== null && e.pointerId !== undefined && e.pointerId !== s.pointerId) return;
      s.pointerDown = false;
      s.pointerId = null;
      s.arcLit = false;
      this.visorEl.dataset.dark = 'false';
      this.dinLabel.textContent = 'ADF DIN 3 BEKLEME — Devam etmek için sürükleyin';
    };
    this.visorEl?.addEventListener('pointerup', endPointer);
    this.visorEl?.addEventListener('pointercancel', endPointer);
    this.visorEl?.addEventListener('contextmenu', (e) => {
      if (this.active) e.preventDefault();
    });

    // Tekerlek ile SMAW/TIG ark boyu hassas besleme
    this.visorEl?.addEventListener('wheel', (e) => {
      if (!this.active || !this._session) return;
      const s = this._session;
      if (s.method === 'SMAW' || s.method === 'TIG') {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.18 : 0.18;
        this.adjustArcGap(delta);
      }
    }, { passive: false });

    // Klavye kontrolleri (Space = TIG Dab, S/Down = Besle, W/Up = Kaldır)
    window.addEventListener('keydown', (e) => {
      if (!this.active || !this._session) return;
      const s = this._session;
      if (e.code === 'Space' && s.method === 'TIG') {
        e.preventDefault();
        e.stopImmediatePropagation();
        this.triggerTigDab();
      } else if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') {
        e.preventDefault();
        s.feedingDown = true;
      } else if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') {
        e.preventDefault();
        s.pullingUp = true;
      } else if (e.key === 'Escape') {
        e.preventDefault();
        this.cancelSession();
      }
    }, true);

    window.addEventListener('keyup', (e) => {
      if (!this.active || !this._session) return;
      const s = this._session;
      if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') s.feedingDown = false;
      if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') s.pullingUp = false;
    });
  }

  _updatePointerCoords(clientX, clientY, isInitial) {
    const s = this._session;
    if (!s || !this.visorEl) return;
    const rect = this.visorEl.getBoundingClientRect();
    const padX = rect.width * 0.10;
    const usableW = Math.max(80, rect.width - padX * 2);
    const normX = clamp((clientX - rect.left - padX) / usableW, 0, 1);
    const centerY = rect.top + rect.height * 0.50;
    const normZ = clamp((clientY - centerY) / Math.max(50, rect.height * 0.24), -1, 1);

    // Yapışmış SMAW elektrodu kurtarmak için sağa-sola silkeleme algılama
    if (s.isStuck) {
      const dx = clientX - (s.lastRawClientX ?? clientX);
      if (Math.abs(dx) > 14) {
        const dir = dx > 0 ? 1 : -1;
        if (s.lastShakeDir !== 0 && dir !== s.lastShakeDir) {
          s.shakeReversals++;
          this._spawn2dSparks(6);
          if (s.shakeReversals >= 3) {
            this._releaseStuckElectrode();
          }
        }
        s.lastShakeDir = dir;
        s.lastRawClientX = clientX;
      }
      return;
    }

    s.lastRawClientX = clientX;
    const desiredX = lerp(WELD_X0, WELD_X1, normX);
    if (isInitial) {
      // Oyuncu kaldığı yerin yakınından veya başlangıçtan yakalar
      if (s.maxReachedX <= WELD_X0 + 0.25 && desiredX < WELD_X0 + 1.8) {
        s.targetX = Math.max(WELD_X0, desiredX);
      } else {
        s.targetX = clamp(desiredX, s.maxReachedX - 0.35, WELD_X1);
      }
    } else {
      // Geriye çok gitmesini önle, ileri sürüklemeyi takip et
      s.targetX = clamp(desiredX, s.x - 0.25, WELD_X1);
    }
    s.targetZ = normZ * 0.42;
  }

  /** Makine çevrimi yöntemlerinde etkileşimli operatör konsolu açar */
  promptMachineCycle(baseEv, runAutoCallback) {
    const methodId = baseEv?.params?.method || 'SAW';
    const info = MACHINE_TRIGGERS[methodId] || {
      icon: '🎛',
      unitTitle: `${methodId} Otomatik Makine Çevrimi`,
      reason: 'Bu yöntem endüstriyel makine/otomasyon çevrimi ile yürütülür.',
      actionLabel: '▶ Makine Çevrimini Tetikle'
    };
    this.hideScoreCard();
    this.machinePromptOpen = true;
    this.mcIcon.textContent = info.icon;
    this.mcTitle.textContent = info.unitTitle;
    this.mcReason.textContent = info.reason;
    this.btnMcTrigger.textContent = info.actionLabel;
    this.machineOverlay.classList.remove('hidden');

    return new Promise((resolve) => {
      const cleanup = () => {
        this.machinePromptOpen = false;
        this.machineOverlay.classList.add('hidden');
        this.btnMcTrigger.onclick = null;
        this.btnMcAuto.onclick = null;
        this.btnMcClose.onclick = null;
      };
      const triggerRun = async () => {
        cleanup();
        this.audio?.playInspectorStamp?.(true);
        this.scene?.triggerShake?.(0.35, 0.18);
        const res = typeof runAutoCallback === 'function' ? await runAutoCallback() : baseEv;
        resolve({ mode: 'machine_triggered', ev: res });
      };
      this.btnMcTrigger.onclick = triggerRun;
      this.btnMcAuto.onclick = triggerRun;
      this.btnMcClose.onclick = () => {
        cleanup();
        resolve({ cancelled: true });
      };
    });
  }

  hideScoreCard() {
    this.scoreCardEl?.classList.add('hidden');
  }

  /** Manuel ark/alev kaynağını ADF maske indirerek başlatır */
  startSession(baseEv, opts = {}) {
    const onProgress = typeof opts === 'function' ? opts : opts?.onProgress;
    if (!baseEv) return Promise.resolve({ cancelled: true });
    const method = baseEv.params?.method || 'SMAW';
    if (!this.isManualMethod(method)) {
      return Promise.resolve({ unsupportedManual: true });
    }
    if (this.active) this.cancelSession();
    this.hideScoreCard();

    this.scene?.updateConfig(baseEv);
    this.scene?.setSectionMode(false);
    const prevControlsEnabled = this.scene?.controls ? this.scene.controls.enabled : true;
    if (this.scene?.controls) this.scene.controls.enabled = false;

    const paramSpeed = clamp(Number(baseEv.params?.speed) || 3.5, 1, 20);
    const vIdeal = clamp(0.85 + paramSpeed * 0.10, 0.95, 1.85); // sahne birimi / sn

    const stations = Array.from({ length: N_BINS }, () => ({
      visited: false,
      dwell: 0,
      heatLoad: 0,
      burned: false,
      z: 0,
      wMul: 1,
      hMul: 1,
      dabBonus: 0,
      speedSamples: []
    }));

    this._session = {
      baseEv,
      method,
      vIdeal,
      onProgress,
      prevControlsEnabled,
      x: WELD_X0,
      z: 0,
      targetX: WELD_X0,
      targetZ: 0,
      maxReachedX: WELD_X0,
      vCurrent: 0,
      pointerDown: false,
      pointerId: null,
      arcLit: false,
      arcGap: 1.0, // 1.0 = ideal, <=0.18 = stick/dip, >1.55 = uzun ark
      rodRemain: 1.0,
      feedingDown: false,
      pullingUp: false,
      isStuck: false,
      stickCount: 0,
      shakeReversals: 0,
      lastShakeDir: 0,
      lastRawClientX: null,
      dabPhase: 0,
      dabPulse: 0,
      goodDabs: 0,
      totalDabCycles: 0,
      tungstenDipCount: 0,
      tungstenFlash: 0,
      burnThroughCount: 0,
      burnXmmList: [],
      defectMarkers: [],
      stations,
      combo: 0,
      comboTimer: 0,
      maxCombo: 0,
      activeFrames: 0,
      fastFrames: 0,
      offCenterFrames: 0,
      longArcFrames: 0,
      goodSpeedFrames: 0,
      elapsed: 0,
      resolve: null
    };

    // UI hazırla & Maskeyi "Şlak!" sesiyle indir
    this.active = true;
    this._sparks2d = [];
    this.visorEl.dataset.lens = this.lensColor;
    this.visorEl.dataset.dark = 'false';
    this.visorEl.classList.remove('hidden', 'visor-dropping');
    void this.visorEl.offsetWidth;
    this.visorEl.classList.add('visor-dropping');
    this.audio?.playHelmetDrop?.();
    this.audio?.start(baseEv);
    this.audio?.setManualArcFeedback?.({ comboNorm: 0, arcLengthNorm: 1, isStuck: false, arcLit: false });

    const isSmaw = method === 'SMAW';
    const isTig = method === 'TIG';
    this.smawPad?.classList.toggle('hidden', !isSmaw);
    this.btnSmawShake?.classList.add('hidden');
    this.tigPad?.classList.toggle('hidden', !isTig);
    this.arcGapCard?.classList.toggle('hidden', !(isSmaw || isTig));
    if (this.arcGapLbl) {
      this.arcGapLbl.textContent = isTig ? 'TUNGSTEN MESAFESİ' : 'ELEKTROT ARK BOYU';
    }
    this.btnFinish?.classList.add('hidden');
    this.dinLabel.textContent = 'ADF DIN 3 HAZIR — Sürükleyerek Arkı Ateşleyin';
    this.comboVal.textContent = '×0';
    this.alertBanner.className = 'adf-alert-banner';
    this.alertBanner.textContent = isSmaw
      ? '👆 Sürükleyerek ilerleyin • Elektrot eridikçe [⬇ Besle / Tekerlek / S] ile ark boyunu koruyun!'
      : isTig
      ? '👆 Sürükleyerek ilerleyin • Ritim halkasında [SPACE / Tel Daldır] ile balık pulu oluşturun!'
      : '👆 Sol uçtan basılı tutup sağa doğru sabit hızla ve merkezde sürükleyin!';

    this.scene?.setManualTorchPose({ x: WELD_X0, z: 0, yLift: 0, arcOn: false, followCam: true });

    this._removeHook = this.scene?.addFrameHook((dt) => this._step(dt));

    return new Promise((resolve) => {
      this._session.resolve = resolve;
    });
  }

  adjustArcGap(delta) {
    const s = this._session;
    if (!s || s.isStuck) return;
    s.arcGap = clamp(s.arcGap + delta, 0.05, 2.2);
    if (s.arcLit && s.arcGap <= 0.18) {
      if (s.method === 'SMAW') this._triggerSmawStick();
      else if (s.method === 'TIG') this._triggerTigTungstenDip();
    }
  }

  triggerTigDab() {
    const s = this._session;
    if (!s || s.method !== 'TIG') return false;
    s.dabPulse = 1.0;
    // Eğer torç havuza çok yakınsa tel daldırırken tungsten temas riski artar
    if (s.arcLit && s.arcGap <= 0.24) {
      this._triggerTigTungstenDip();
      return false;
    }
    const inWindow = s.dabPhase >= 0.42 && s.dabPhase <= 0.96;
    if (inWindow) {
      s.goodDabs++;
      s.combo++;
      s.maxCombo = Math.max(s.maxCombo, s.combo);
      this.audio?.playTigDab?.(true);
      const bi = clamp(Math.floor(((s.x - WELD_X0) / (WELD_X1 - WELD_X0)) * N_BINS), 0, N_BINS - 1);
      s.stations[bi].dabBonus = 1.0;
      s.stations[bi].wMul = clamp(s.stations[bi].wMul * 1.06, 0.6, 1.35);
      this._setAlert('ok', '🥢 MÜKEMMEL BALIK PULU (DAB)! Ritim tam isabet!');
    } else {
      this.audio?.playTigDab?.(false);
    }
    return inWindow;
  }

  _triggerSmawStick() {
    const s = this._session;
    if (!s || s.isStuck) return;
    s.isStuck = true;
    s.arcLit = false;
    s.stickCount++;
    s.shakeReversals = 0;
    s.lastShakeDir = 0;
    s.combo = 0;
    this.visorEl.dataset.dark = 'false';
    this.btnSmawShake?.classList.remove('hidden');
    this.audio?.setManualArcFeedback?.({ arcLit: false, isStuck: true });
    this.audio?.startStickHum?.();
    this.scene?.triggerShake?.(0.55, 0.24);
    this._spawn2dSparks(14);
    this._setAlert('danger', '⚡ ELEKTROT YAPIŞTI (STICK)! Kurtarmak için fareyi sağa-sola silkeleyin!');
  }

  _releaseStuckElectrode() {
    const s = this._session;
    if (!s || !s.isStuck) return;
    s.isStuck = false;
    s.arcGap = 0.95;
    s.shakeReversals = 0;
    this.btnSmawShake?.classList.add('hidden');
    this.audio?.playStickRelease?.();
    this.scene?.triggerShake?.(0.35, 0.16);
    this._spawn2dSparks(18);
    if (s.pointerDown) {
      s.arcLit = true;
      this.visorEl.dataset.dark = 'true';
    }
    this._setAlert('warn', '✓ Elektrot kurtarıldı — ark boyunu koruyarak ilerlemeye devam edin.');
  }

  _triggerTigTungstenDip() {
    const s = this._session;
    if (!s) return;
    s.tungstenDipCount++;
    s.tungstenFlash = 1.0;
    s.arcGap = 0.85;
    s.combo = 0;
    const xMm = Math.round(((s.x - WELD_X0) / (WELD_X1 - WELD_X0)) * 100);
    s.defectMarkers.push({ type: 'tungsten_inclusion', x: s.x, z: s.z, xMm });
    this.audio?.playTungstenDip?.();
    this.scene?.triggerShake?.(0.6, 0.22);
    this._spawn2dSparks(22);
    this._setAlert('danger', '⚡ BZZZT! TUNGSTEN HAVUZA DEĞDİ — Tungsten Kalıntısı Oluştu!');
  }

  _setAlert(level, text) {
    if (!this.alertBanner) return;
    this.alertBanner.className = `adf-alert-banner ${level || ''}`;
    this.alertBanner.textContent = text;
  }

  _step(dt) {
    const s = this._session;
    if (!this.active || !s) return;
    s.elapsed += dt;
    s.dabPulse = Math.max(0, s.dabPulse - dt * 3.4);
    s.tungstenFlash = Math.max(0, s.tungstenFlash - dt * 3.2);

    // Ark boyu besleme / erime fiziği
    if (s.feedingDown && !s.isStuck) {
      this.adjustArcGap(-dt * 1.45);
    }
    if (s.pullingUp && !s.isStuck) {
      this.adjustArcGap(dt * 1.35);
    }

    const prevX = s.x;
    if (s.arcLit && !s.isStuck) {
      // Yumuşak torç takibi
      const maxStep = dt * 6.5;
      const dxRaw = clamp(s.targetX - s.x, -maxStep * 0.3, maxStep);
      s.x = clamp(s.x + dxRaw * clamp(dt * 14, 0.15, 0.85), WELD_X0, WELD_X1);
      s.z = lerp(s.z, s.targetZ, clamp(dt * 12, 0.1, 0.8));
      s.maxReachedX = Math.max(s.maxReachedX, s.x);
    }
    const instV = Math.max(0, (s.x - prevX) / Math.max(0.004, dt));
    s.vCurrent = lerp(s.vCurrent, instV, clamp(dt * 8, 0.08, 0.5));

    let poolScale = 1.0;
    const progress = clamp((s.maxReachedX - WELD_X0) / (WELD_X1 - WELD_X0), 0, 1);
    const bi = clamp(Math.floor(((s.x - WELD_X0) / (WELD_X1 - WELD_X0)) * N_BINS), 0, N_BINS - 1);
    const st = s.stations[bi];

    if (s.arcLit && !s.isStuck) {
      s.activeFrames++;
      st.visited = true;
      st.z = lerp(st.z, s.z, 0.45);

      // SMAW elektrot erimesi → beslenmezse ark uzar!
      if (s.method === 'SMAW') {
        s.rodRemain = Math.max(0.12, s.rodRemain - dt * 0.085);
        s.arcGap = clamp(s.arcGap + dt * 0.34, 0.05, 2.25);
        if (s.arcGap > 1.55) {
          s.longArcFrames++;
          if (Math.random() < 0.35) this._spawn2dSparks(2);
        }
      }

      // TIG ritim sayacı
      if (s.method === 'TIG' && s.vCurrent > 0.18) {
        const prevPhase = s.dabPhase;
        s.dabPhase = (s.dabPhase + dt * 1.15) % 1;
        if (s.dabPhase < prevPhase) s.totalDabCycles++;
        if (this.tigRhythmPulse) {
          const sc = 0.35 + s.dabPhase * 0.85;
          this.tigRhythmPulse.style.transform = `scale(${sc.toFixed(2)})`;
          this.tigRhythmPulse.classList.toggle('in-zone', s.dabPhase >= 0.45 && s.dabPhase <= 0.95);
        }
      }

      // Hız ve Delinme (Burn-through) Analizi
      const speedRatio = s.vCurrent / s.vIdeal;
      const absZ = Math.abs(s.z);
      const isOffCenter = absZ > 0.19;
      const isTooFast = speedRatio > 1.72;
      const isDwelling = speedRatio < 0.28;

      if (isOffCenter) s.offCenterFrames++;
      if (isTooFast) {
        s.fastFrames++;
        st.wMul = Math.min(st.wMul, 0.56);
        st.hMul = Math.min(st.hMul, 0.54);
        poolScale = 0.65;
      } else if (isDwelling) {
        const thinFactor = (Number(s.baseEv.params?.thickness) || 6) <= 3.5 ? 1.35 : 1.0;
        st.dwell += dt;
        st.heatLoad = clamp(st.heatLoad + dt * 0.82 * thinFactor, 0, 1.25);
        st.wMul = clamp(1 + st.heatLoad * 0.55, 1, 1.75);
        poolScale = 1.0 + st.heatLoad * 0.95;
        if (st.heatLoad >= 1.0 && !st.burned) {
          st.burned = true;
          s.burnThroughCount++;
          const xMm = Math.round(((s.x - WELD_X0) / (WELD_X1 - WELD_X0)) * 100);
          s.burnXmmList.push(xMm);
          s.defectMarkers.push({ type: 'burn_through', x: s.x, z: s.z, xMm });
          s.combo = 0;
          this.audio?.playBurnThroughSizzle?.();
          this.scene?.triggerShake?.(0.8, 0.30);
          this._spawn2dSparks(26);
          this._setAlert('danger', '🕳 HAVUZ SARKTI / DELİNDİ (BURN-THROUGH)! Aynı noktada beklemeyin!');
        }
      } else {
        s.goodSpeedFrames++;
        st.heatLoad = Math.max(0, st.heatLoad - dt * 0.5);
        st.wMul = lerp(st.wMul, 1.02 + Math.min(0.16, absZ * 0.6), 0.25);
        st.hMul = lerp(st.hMul, 1.0, 0.25);
      }

      // Kombo ("Kusursuz Havuz") güncellemesi
      const goodArc = s.arcGap >= 0.32 && s.arcGap <= 1.48;
      if (!isOffCenter && !isTooFast && !isDwelling && goodArc && !st.burned) {
        s.comboTimer += dt;
        if (s.comboTimer >= 0.32) {
          s.comboTimer = 0;
          s.combo++;
          s.maxCombo = Math.max(s.maxCombo, s.combo);
        }
        if (s.combo >= 3 && s.tungstenFlash <= 0) {
          this._setAlert('ok', `🔥 KUSURSUZ HAVUZ ×${s.combo} — Pastırma cızırtısı uyumunda harika gidiyorsunuz!`);
        }
      } else {
        s.comboTimer = 0;
        if (isTooFast) {
          s.combo = Math.max(0, s.combo - 1);
          this._setAlert('warn', '⚡ ÇOK HIZLI ÇEKİYORSUNUZ! Cılız dikiş ve yanma oluğu (undercut) oluşuyor.');
        } else if (isOffCenter) {
          s.combo = 0;
          this._setAlert('warn', '↔ MERKEZ HATTINDAN SAPTINIZ! Yan duvar birleşmeme riski.');
        } else if (!goodArc && s.method === 'SMAW') {
          this._setAlert('warn', '⚠ ARK UZADI! Elektrot eridikçe [⬇ Besle / Tekerlek] ile yaklaştırın.');
        } else if (isDwelling && !st.burned && st.heatLoad > 0.52) {
          this._setAlert('warn', '🌡 AŞIRI ISI BİRİKİYOR! Delinmeyi önlemek için torcu ilerletin!');
        }
      }

      if (Math.random() < 0.22) this._spawn2dSparks(1);
    }

    // 3B Sahne Torç & Dikiş Güncellemesi
    const countReached = Math.min(BEAD_N, Math.floor(progress * BEAD_N));
    for (let i = Math.max(0, countReached - 5); i < countReached; i++) {
      if (this.scene?.beadHeat) this.scene.beadHeat[i] = 1.0;
    }
    if (this.scene?.beadHeatAttr) this.scene.beadHeatAttr.needsUpdate = true;

    const yLift = clamp((s.arcGap - 1.0) * 0.14, -0.05, 0.22);
    this.scene?.setManualTorchPose({
      x: s.x,
      z: s.z,
      yLift,
      arcOn: s.arcLit && !s.isStuck,
      poolScale,
      stuckGlow: s.isStuck ? 1 : 0,
      tungstenFlash: s.tungstenFlash,
      dabPulse: s.dabPulse,
      rodRemainFrac: s.method === 'SMAW' ? s.rodRemain : null,
      dt,
      followCam: true
    });
    this.scene?.applyManualBeadProfile(s.stations, countReached, s.defectMarkers);

    const comboNorm = clamp(s.combo / 12, 0, 1);
    this.audio?.setManualArcFeedback?.({
      comboNorm,
      arcLengthNorm: s.arcGap,
      isStuck: s.isStuck,
      arcLit: s.arcLit
    });

    this._updateHudGauges(s, progress, st?.heatLoad || 0);
    this._render2dSparks(dt);

    if (typeof s.onProgress === 'function') {
      s.onProgress(progress, `🥽 Usta Eli Manuel Kaynak — %${Math.round(progress * 100)} (Kombo ×${s.combo})`);
    }

    if (progress >= 0.85) {
      this.btnFinish?.classList.remove('hidden');
    }
    if (progress >= 0.985) {
      this.finishSession();
    }
  }

  _updateHudGauges(s, progress, heatLoad) {
    const pct = (progress * 100).toFixed(1);
    if (this.trackFill) this.trackFill.style.width = `${pct}%`;
    if (this.trackCursor) this.trackCursor.style.left = `${pct}%`;
    if (this.comboVal) this.comboVal.textContent = `×${s.combo}`;
    this.comboPill?.classList.toggle('hot', s.combo >= 4);

    // Hız göstergesi (%50 = ideal)
    const spPct = clamp((s.vCurrent / (s.vIdeal * 2.0)) * 100, 0, 100);
    if (this.speedFill) {
      this.speedFill.style.width = `${spPct.toFixed(0)}%`;
      this.speedFill.dataset.state = spPct > 84 ? 'danger' : (spPct >= 28 && spPct <= 78 ? 'ok' : 'warn');
    }
    if (this.speedTxt) {
      this.speedTxt.textContent = !s.arcLit ? 'Ark Kapalı' : spPct > 84 ? 'Çok Hızlı!' : spPct < 16 ? 'Çok Yavaş!' : 'İdeal Hız';
    }

    // Merkezleme göstergesi
    const cPct = clamp(50 + (s.z / 0.42) * 46, 4, 96);
    if (this.centerDot) this.centerDot.style.left = `${cPct.toFixed(0)}%`;
    if (this.centerTxt) {
      this.centerTxt.textContent = Math.abs(s.z) > 0.19 ? 'Sapma Var!' : 'Merkezde';
    }

    // Havuz ısısı / Delinme riski
    const hPct = clamp(22 + heatLoad * 78, 12, 100);
    if (this.heatFill) {
      this.heatFill.style.width = `${hPct.toFixed(0)}%`;
      this.heatFill.dataset.state = heatLoad >= 0.85 ? 'danger' : heatLoad >= 0.5 ? 'warn' : 'ok';
    }
    if (this.heatTxt) {
      this.heatTxt.textContent = heatLoad >= 1.0 ? 'DELİNDİ!' : heatLoad >= 0.55 ? 'Aşırı Sıcak!' : 'Dengeli';
    }

    // Ark boyu (SMAW / TIG)
    if (s.method === 'SMAW' || s.method === 'TIG') {
      const aPct = clamp((s.arcGap / 2.0) * 100, 2, 100);
      if (this.arcGapFill) {
        this.arcGapFill.style.width = `${aPct.toFixed(0)}%`;
        this.arcGapFill.dataset.state = (s.arcGap <= 0.24 || s.arcGap > 1.55) ? 'danger' : 'ok';
      }
      if (this.arcGapTxt) {
        this.arcGapTxt.textContent = s.isStuck ? 'YAPIŞTI!' : s.arcGap <= 0.24 ? 'Çok Yakın!' : s.arcGap > 1.55 ? 'Uzun Ark!' : 'İdeal';
      }
    }
  }

  _spawn2dSparks(n = 3) {
    if (!this.sparkCanvas) return;
    const w = this.sparkCanvas.clientWidth || 640;
    const h = this.sparkCanvas.clientHeight || 380;
    for (let i = 0; i < n; i++) {
      const cx = w * (0.35 + Math.random() * 0.35);
      const cy = h * (0.32 + Math.random() * 0.36);
      const ang = Math.random() * Math.PI * 2;
      const spd = 80 + Math.random() * 240;
      this._sparks2d.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        r: 1.5 + Math.random() * 2.8,
        life: 0.25 + Math.random() * 0.35,
        max: 0.55
      });
    }
  }

  _render2dSparks(dt) {
    const cv = this.sparkCanvas;
    if (!cv) return;
    const w = Math.max(100, cv.clientWidth || 640);
    const h = Math.max(80, cv.clientHeight || 360);
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    for (let i = this._sparks2d.length - 1; i >= 0; i--) {
      const p = this._sparks2d[i];
      p.life -= dt;
      if (p.life <= 0) {
        this._sparks2d.splice(i, 1);
        continue;
      }
      p.vy += 260 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const a = clamp(p.life / p.max, 0, 1);
      ctx.strokeStyle = `rgba(255, 200, 110, ${(a * 0.85).toFixed(2)})`;
      ctx.lineWidth = p.r;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.vx * 0.028, p.y - p.vy * 0.028);
      ctx.stroke();
    }
  }

  _computeSkillReport(s) {
    const frames = Math.max(1, s.activeFrames);
    const fastRatio = s.fastFrames / frames;
    const offCenterRatio = s.offCenterFrames / frames;
    const longArcRatio = s.longArcFrames / frames;
    const coverage = clamp((s.maxReachedX - WELD_X0) / (WELD_X1 - WELD_X0), 0, 1);
    const missedDabRatio = s.method === 'TIG' && s.totalDabCycles >= 2
      ? clamp(1 - s.goodDabs / Math.max(1, s.totalDabCycles), 0, 1)
      : 0;

    const speedScore = Math.round(clamp(100 - fastRatio * 95 - s.burnThroughCount * 28, 0, 100));
    const centerScore = Math.round(clamp(100 - offCenterRatio * 115, 0, 100));
    let techniqueScore = 100;
    if (s.method === 'SMAW') {
      techniqueScore = Math.round(clamp(100 - s.stickCount * 22 - longArcRatio * 85, 0, 100));
    } else if (s.method === 'TIG') {
      techniqueScore = Math.round(clamp(100 - s.tungstenDipCount * 32 - missedDabRatio * 45, 0, 100));
    } else {
      techniqueScore = Math.round(clamp(92 + Math.min(8, s.maxCombo), 0, 100));
    }

    const rawSkill = (speedScore * 0.38 + centerScore * 0.34 + techniqueScore * 0.28) * clamp(0.45 + 0.55 * coverage, 0.4, 1);
    const comboBonus = Math.min(8, Math.floor(s.maxCombo / 3));
    const skillScore = Math.round(clamp(rawSkill + comboBonus, 0, 100));

    let rankTitle = 'Başusta Kaynakçı';
    let rankBadge = 'S';
    if (skillScore >= 90 && s.burnThroughCount === 0 && s.tungstenDipCount === 0) {
      rankTitle = 'Başusta Kaynakçı';
      rankBadge = 'S';
    } else if (skillScore >= 76) {
      rankTitle = 'Usta Kaynakçı';
      rankBadge = 'A';
    } else if (skillScore >= 58) {
      rankTitle = 'Kalfa Kaynakçı';
      rankBadge = 'B';
    } else {
      rankTitle = 'Çırak — El Pratiği Gerekli';
      rankBadge = 'C';
    }

    return {
      method: s.method,
      skillScore,
      rankBadge,
      rankTitle,
      speedScore,
      centerScore,
      techniqueScore,
      maxCombo: s.maxCombo,
      coveragePct: Math.round(coverage * 100),
      fastRatio,
      offCenterRatio,
      longArcRatio,
      missedDabRatio,
      goodDabs: s.goodDabs,
      stickCount: s.stickCount,
      tungstenDipCount: s.tungstenDipCount,
      burnThroughCount: s.burnThroughCount,
      burnXmmList: [...s.burnXmmList]
    };
  }

  finishSession() {
    const s = this._session;
    if (!this.active || !s) return null;
    this._teardownActiveLoop();

    const report = this._computeSkillReport(s);
    const finalEv = applyManualOutcomeToEval(s.baseEv, report);
    this.lastReport = report;

    this.scene?.finalizeManualWeld(finalEv, s.stations, s.defectMarkers);
    this.scene?.setCameraPreset('overview');
    this.audio?.playHelmetLift?.();
    if (report.skillScore >= 78 && finalEv.status !== 'fail') {
      this.audio?.playSuccessFanfare?.();
    }

    this._renderScoreCard(report, finalEv);
    const payload = { cancelled: false, ev: finalEv, report };
    s.resolve?.(payload);
    this.onComplete?.(payload);
    return payload;
  }

  cancelSession() {
    const s = this._session;
    if (!this.active || !s) return;
    this._teardownActiveLoop();
    this.scene?.updateConfig(s.baseEv);
    this.scene?.setCameraPreset('overview');
    this.audio?.playHelmetLift?.();
    const payload = { cancelled: true };
    s.resolve?.(payload);
    this.onCancel?.(payload);
  }

  _teardownActiveLoop() {
    const s = this._session;
    this.active = false;
    this._session = null;
    if (this._removeHook) {
      this._removeHook();
      this._removeHook = null;
    }
    this.audio?.stopStickHum?.();
    this.audio?.stop?.();
    this.visorEl?.classList.add('hidden');
    this.visorEl?.classList.remove('visor-dropping');
    if (this.scene?.controls && s) {
      this.scene.controls.enabled = s.prevControlsEnabled;
    }
  }

  _renderScoreCard(rep, finalEv) {
    if (!this.scoreCardEl) return;
    const manualDefects = (finalEv.defects || []).filter((d) => d.manualOrigin);
    const allDefects = finalEv.defects || [];
    const cls = rep.skillScore >= 78 && !manualDefects.some((d) => d.severity === 'critical')
      ? 'ok'
      : rep.skillScore >= 55
      ? 'warn'
      : 'fail';

    const defectHtml = allDefects.length
      ? allDefects.map((d) =>
          `<span class="defect-pill ${d.severity === 'critical' ? 'critical' : 'warning'}">${esc(d.title)}</span>`
        ).join(' ')
      : '<span class="defect-pill ok">✓ Kusursuz El Dikişi — 0 Hata</span>';

    this.scoreCardEl.innerHTML = `
      <div class="msc-head">
        <div>
          <span class="msc-kicker">🥽 USTA ELİ — MANUEL KAYNAK KARNESİ</span>
          <h3 class="msc-title">${esc(rep.rankTitle)}</h3>
        </div>
        <div class="msc-score-badge ${cls}">
          <strong>${rep.skillScore}</strong><span>/100</span>
        </div>
      </div>
      <div class="msc-bars">
        <div class="msc-metric"><span>İlerleme Hızı</span><strong>${rep.speedScore}/100</strong></div>
        <div class="msc-metric"><span>Yanal Merkez</span><strong>${rep.centerScore}/100</strong></div>
        <div class="msc-metric"><span>Ark &amp; Teknik</span><strong>${rep.techniqueScore}/100</strong></div>
        <div class="msc-metric"><span>Maks. Kombo</span><strong>×${rep.maxCombo}</strong></div>
      </div>
      <div class="msc-defects">${defectHtml}</div>
      <p class="msc-note">Ürettiğiniz dikiş profili ve el kusurları <strong>3B Kesit</strong>, <strong>📡 NDT Röntgen/UT</strong>, <strong>⚙ Mekanik Test</strong> ve <strong>💥 3B Yük Testi</strong>ne canlı aktarıldı.</p>
      <div class="msc-actions">
        <button id="btn-msc-close" type="button" class="btn-primary">3B Dikişi İncele</button>
      </div>
    `;
    this.scoreCardEl.classList.remove('hidden');
    this.scoreCardEl.querySelector('#btn-msc-close')?.addEventListener('click', () => this.hideScoreCard());
  }

  /**
   * Otomatik / Playwright doğrulama kancası:
   * Belirtilen el senaryosunu ('ideal' | 'burn_through' | 'fast_undercut' | 'smaw_stick' | 'tig_tungsten_dip' | 'off_center')
   * gerçek fizik adımlarıyla koşturup tamamlar.
   */
  async simulateScenario(baseEv, scenario = 'ideal') {
    const method = baseEv?.params?.method || 'SMAW';
    if (!this.isManualMethod(method)) {
      return { unsupportedManual: true };
    }
    const p = this.startSession(baseEv);
    const s = this._session;
    if (!s) return p;

    s.pointerDown = true;
    s.arcLit = true;
    this.visorEl.dataset.dark = 'true';

    const dt = 0.05;
    if (scenario === 'burn_through') {
      // İlk %35 ilerle, sonra tek noktada uzun süre oyalanarak havuzu del, sonra bitir
      for (let i = 0; i < 22; i++) {
        s.targetX = Math.min(WELD_X1, s.x + s.vIdeal * dt);
        if (method === 'SMAW') s.arcGap = 1.0;
        this._step(dt);
      }
      for (let i = 0; i < 34; i++) {
        s.targetX = s.x; // oyalanma!
        if (method === 'SMAW') s.arcGap = 1.0;
        this._step(dt);
      }
      while (this.active && s.maxReachedX < WELD_X1 - 0.12) {
        s.targetX = Math.min(WELD_X1, s.x + s.vIdeal * dt * 1.15);
        if (method === 'SMAW') s.arcGap = 1.0;
        this._step(dt);
      }
    } else if (scenario === 'smaw_stick') {
      for (let i = 0; i < 15; i++) {
        s.targetX = Math.min(WELD_X1, s.x + s.vIdeal * dt);
        this._step(dt);
      }
      // Fazla bastır -> Elektrot Yapışması (Stick!)
      this.adjustArcGap(-1.2);
      this._step(dt);
      // Silkeleyerek kurtar ve ikinci kez yapıştırıp kurtar
      this._releaseStuckElectrode();
      s.arcLit = true;
      for (let i = 0; i < 15; i++) {
        s.targetX = Math.min(WELD_X1, s.x + s.vIdeal * dt);
        this._step(dt);
      }
      this.adjustArcGap(-1.2);
      this._step(dt);
      this._releaseStuckElectrode();
      s.arcLit = true;
      while (this.active && s.maxReachedX < WELD_X1 - 0.12) {
        s.targetX = Math.min(WELD_X1, s.x + s.vIdeal * dt * 1.1);
        s.arcGap = 1.0;
        this._step(dt);
      }
    } else if (scenario === 'tig_tungsten_dip') {
      for (let i = 0; i < 18; i++) {
        s.targetX = Math.min(WELD_X1, s.x + s.vIdeal * dt);
        this._step(dt);
      }
      // Tungsteni havuza değdir ("Bzzzt!")
      this.adjustArcGap(-1.1);
      this._step(dt);
      while (this.active && s.maxReachedX < WELD_X1 - 0.12) {
        s.targetX = Math.min(WELD_X1, s.x + s.vIdeal * dt * 1.05);
        if (s.dabPhase >= 0.55 && s.dabPhase <= 0.85) this.triggerTigDab();
        this._step(dt);
      }
    } else if (scenario === 'fast_undercut') {
      while (this.active && s.maxReachedX < WELD_X1 - 0.12) {
        s.targetX = Math.min(WELD_X1, s.x + s.vIdeal * dt * 2.65);
        if (method === 'SMAW') s.arcGap = 1.0;
        this._step(dt);
      }
    } else if (scenario === 'off_center') {
      while (this.active && s.maxReachedX < WELD_X1 - 0.12) {
        s.targetX = Math.min(WELD_X1, s.x + s.vIdeal * dt);
        s.targetZ = 0.34;
        if (method === 'SMAW') s.arcGap = 1.0;
        this._step(dt);
      }
    } else {
      // 'ideal' — kararlı hız, merkezde, SMAW beslemeli / TIG ritmik dab'lı
      while (this.active && s.maxReachedX < WELD_X1 - 0.12) {
        s.targetX = Math.min(WELD_X1, s.x + s.vIdeal * dt);
        s.targetZ = Math.sin(s.elapsed * 3.0) * 0.04;
        if (method === 'SMAW') s.arcGap = 1.0;
        if (method === 'TIG' && s.dabPhase >= 0.62 && s.dabPhase <= 0.78) {
          this.triggerTigDab();
        }
        this._step(dt);
      }
    }

    if (this.active) this.finishSession();
    return p;
  }
}

export default ManualWeldController;
