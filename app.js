/**
 * app.js — Uygulama & Sınav Vaka Kontrolcüsü (Aşama 2)
 * DOM (index.html) ↔ data.js (evaluateWeld, EXAM_CASES) ↔ charts.js ↔ scene3d.js
 */
import {
  METHODS, MATERIALS, POLARITIES, SHIELDING, CONSUMABLES, TUNGSTEN_ELECTRODES, PWHT_OPTIONS,
  getConsumablesForMethod, getDefaultConsumable, resolveTungsten,
  evaluateWeld, EXAM_CASES, getIdealParamsForCase, DETECTIVE_CASES
} from './data.js';
import { drawHardnessChart, bindHardnessChartInteractions } from './charts.js';
import { WeldScene3D, computeThermalScale } from './scene3d.js';
import { WeldingAudioEngine } from './audio.js';
import { VirtualMicroscope } from './microscope.js';
import { NDTInspector } from './ndt.js';
import { MetallurgyDiagramsModal } from './metallurgy.js';
import { MechanicalTestModal } from './mechtest.js';
import { ManualWeldController } from './manual_weld.js';
import { InspectorShiftController } from './inspector_shift.js';
import { StressTest3DController } from './stresstest3d.js';

// ---------------------------------------------------------------------------
// DOM
// ---------------------------------------------------------------------------
const $ = (id) => document.getElementById(id);
const els = {
  appShell: $('app-shell'),
  viewportArea: $('viewport-area'),
  btnTouchOrbitLock: $('btn-touch-orbit-lock'),
  btnMiniStart: $('btn-mini-start'),
  btnMiniSection: $('btn-mini-section'),
  btnMiniScope: $('btn-mini-scope'),
  btnMiniNdt: $('btn-mini-ndt'),
  btnMiniDiagram: $('btn-mini-diagram'),
  btnModeLab: $('btn-mode-lab'),
  btnModeExam: $('btn-mode-exam'),
  btnModeDetective: $('btn-mode-detective'),
  btnUiSimple: $('btn-ui-simple'),
  btnUiExpert: $('btn-ui-expert'),
  btnTheme: $('btn-theme-toggle'),
  btnLabMenu: $('btn-lab-menu'),
  labMenu: $('lab-menu'),
  labMenuWrap: $('lab-menu-wrap'),
  modeChip: $('mode-chip'),
  modeChipLabel: $('mode-chip-label'),
  btnModeChipExit: $('btn-mode-chip-exit'),
  onboardStrip: $('onboard-strip'),
  btnOnboardClose: $('btn-onboard-close'),
  btnResetParams: $('btn-reset-params'),
  advSettings: $('advanced-settings'),
  examCountPill: $('exam-count-pill'),
  detectiveCountPill: $('detective-count-pill'),
  camBtns: { overview: $('btn-cam-overview'), arc: $('btn-cam-arc'), section: $('btn-cam-section') },
  btnThermal: $('btn-cam-thermal'),
  btnDistortion: $('btn-distortion-mode'),
  btnChipSlag: $('btn-chip-slag'),
  btnStressTest: $('btn-stress-test'),
  weldControlWrap: $('weld-control-mode'),
  btnCtrlAuto: $('btn-ctrl-auto'),
  btnCtrlManual: $('btn-ctrl-manual'),
  thermalLegend: $('thermal-legend'),
  thermalLegendMeta: $('thermal-legend-meta'),
  thermalTicks: [
    $('thermal-tick-max'),
    $('thermal-tick-75'),
    $('thermal-tick-50'),
    $('thermal-tick-25'),
    $('thermal-tick-min')
  ],
  btnAudioToggle: $('btn-audio-toggle'),
  sliderAudioVol: $('slider-audio-vol'),
  btnFullscreen: $('btn-fullscreen'),
  canvasContainer: $('canvas-container'),
  lblTelHeat: $('lbl-tel-heat'),
  lblTelPen: $('lbl-tel-pen'),
  lblTelHaz: $('lbl-tel-haz'),
  lblTelCool: $('lbl-tel-cool'),
  telHeat: $('tel-heat-input'),
  telPeak: $('tel-peak-temp'),
  telPen: $('tel-penetration'),
  telHaz: $('tel-haz-width'),
  telCool: $('tel-cooling'),
  telStatus: $('tel-status-badge'),
  telDefects: $('tel-defect-badges'),
  phaseLabel: $('weld-phase-label'),
  progressFill: $('weld-progress-fill'),
  examPanel: $('exam-panel'),
  btnPrevCase: $('btn-prev-case'),
  selectCase: $('select-exam-case'),
  btnNextCase: $('btn-next-case'),
  caseMeta: $('exam-case-meta'),
  caseTitle: $('exam-case-title'),
  caseBrief: $('exam-case-brief'),
  caseConstraints: $('exam-case-constraints'),
  btnEvaluate: $('btn-evaluate-case'),
  btnResetProgress: $('btn-reset-exam-progress'),
  btnCompareIdeal: $('btn-compare-ideal'),
  scoreBox: $('exam-score-box'),
  scoreValue: $('exam-score-value'),
  scoreGrade: $('exam-score-grade'),
  rubricList: $('exam-rubric-list'),
  feedback: $('exam-feedback-text'),
  detectivePanel: $('detective-panel'),
  detOverallScore: $('detective-overall-score'),
  btnPrevDet: $('btn-prev-detective'),
  selectDetCase: $('select-detective-case'),
  btnNextDet: $('btn-next-detective'),
  detMeta: $('detective-meta'),
  detTitle: $('detective-title'),
  detReport: $('detective-report'),
  detSpecimenBox: $('detective-specimen-box'),
  btnDetSection: $('btn-det-section'),
  btnDetScope: $('btn-det-scope'),
  btnDetNdt: $('btn-det-ndt'),
  btnDetThermal: $('btn-det-thermal'),
  btnDetMetallurgy: $('btn-det-metallurgy'),
  btnDetMechtest: $('btn-det-mechtest'),
  detCauseOptions: $('detective-cause-options'),
  detFixOptions: $('detective-fix-options'),
  btnSubmitDet: $('btn-submit-detective'),
  detResultBox: $('detective-result-box'),
  detScoreValue: $('detective-score-value'),
  detVerdictBadge: $('detective-verdict-badge'),
  detStageVerdicts: $('detective-stage-verdicts'),
  detExplanation: $('detective-explanation'),
  paramsForm: $('params-form'),
  selMethod: $('select-method'),
  methodHint: $('method-hint'),
  selMaterial: $('select-material'),
  materialHint: $('material-hint'),
  ssBanner: $('solid-state-banner'),
  groupPolarity: $('group-polarity'),
  selPolarity: $('select-polarity'),
  polarityHint: $('polarity-hint'),
  groupShielding: $('group-shielding'),
  selShielding: $('select-shielding'),
  shieldingHint: $('shielding-hint'),
  groupConsumable: $('group-consumable'),
  labelConsumable: $('label-consumable'),
  selConsumable: $('select-consumable'),
  consumableHint: $('consumable-hint'),
  groupTungsten: $('group-tungsten'),
  selTungsten: $('select-tungsten'),
  tungstenHint: $('tungsten-hint'),
  groupCurrent: $('group-slider-current'),
  labelCurrent: $('label-current'),
  slCurrent: $('slider-current'),
  valCurrent: $('val-current'),
  unitCurrent: $('label-current-unit'),
  groupSpeed: $('group-slider-speed'),
  labelSpeed: $('label-speed'),
  slSpeed: $('slider-speed'),
  valSpeed: $('val-speed'),
  unitSpeed: $('label-speed-unit'),
  groupPreheat: $('group-slider-preheat'),
  labelPreheat: $('label-preheat'),
  slPreheat: $('slider-preheat'),
  valPreheat: $('val-preheat'),
  unitPreheat: $('label-preheat-unit'),
  groupPwht: $('group-pwht'),
  selPwht: $('select-pwht'),
  pwhtHint: $('pwht-hint'),
  btnStart: $('btn-start-weld'),
  btnSection: $('btn-toggle-section'),
  btnOpenScope: $('btn-open-microscope'),
  btnOpenNdt: $('btn-open-ndt'),
  btnOpenMetallurgy: $('btn-open-metallurgy'),
  btnOpenMechtest: $('btn-open-mechtest'),
  drawer: $('bottom-drawer'),
  btnDrawer: $('btn-toggle-drawer'),
  btnPinRefA: $('btn-pin-ref-a'),
  btnClearRefA: $('btn-clear-ref-a'),
  chartAbBadge: $('chart-ab-badge'),
  behaviorPill: $('chart-behavior-pill'),
  chart: $('hardness-chart'),
  analysis: $('analysis-log'),
  scopeToolbar: $('microscope-toolbar'),
  scopePanel: $('microscope-panel'),
  scopeCanvas: $('microscope-canvas'),
  scopeZoneLabel: $('microscope-zone-label'),
  scopePhaseTitle: $('microscope-phase-title'),
  scopeCaption: $('microscope-caption'),
  btnCloseScope: $('btn-close-microscope'),
  ndtModal: $('ndt-modal'),
  btnCloseNdt: $('btn-close-ndt'),
  ndtRtCanvas: $('ndt-rt-canvas'),
  ndtUtCanvas: $('ndt-ut-canvas'),
  ndtProbeSlider: $('slider-ndt-probe'),
  ndtProbeVal: $('val-ndt-probe'),
  ndtUtReadout: $('ndt-ut-readout'),
  ndtSummary: $('ndt-summary'),
  btnNdtJump: $('btn-ndt-jump-defect'),
  metModal: $('metallurgy-modal'),
  btnCloseMet: $('btn-close-metallurgy'),
  metSummary: $('metallurgy-summary'),
  metReadout: $('metallurgy-readout'),
  metPaneSch: $('met-pane-schaeffler'),
  metPaneCct: $('met-pane-cct'),
  metSchCanvas: $('met-schaeffler-canvas'),
  metCctCanvas: $('met-cct-canvas'),
  mechModal: $('mechtest-modal'),
  btnCloseMech: $('btn-close-mechtest'),
  btnRunTensile: $('btn-run-tensile'),
  mechSummary: $('mechtest-summary'),
  mechReadout: $('mechtest-readout'),
  mechTensileCanvas: $('mech-tensile-canvas'),
  mechCharpyCanvas: $('mech-charpy-canvas')
};

// ---------------------------------------------------------------------------
// Durum
// ---------------------------------------------------------------------------
const STORAGE_KEY = 'kaynakSim3d.examResults.v1';
const DETECTIVE_STORAGE_KEY = 'kaynakSim3d.detectiveResults.v1';
const UI_MODE_KEY = 'kaynakSim3d.ui.mode.v3';
const THEME_KEY = 'kaynakSim3d.ui.theme.v3';
const ONBOARD_KEY = 'kaynakSim3d.ui.onboarded.v3';
function safeGet(key) {
  try { return localStorage.getItem(key); } catch (e) { return null; }
}
function safeSet(key, val) {
  try { localStorage.setItem(key, val); } catch (e) { /* özel/kısıtlı depolama */ }
}
const state = {
  mode: 'lab',
  controlMode: 'auto',
  caseIndex: 0,
  detectiveIndex: 0,
  detectiveSelCause: null,
  detectiveSelFix: null,
  ev: null,
  refA: null,
  section: false,
  thermal: false,
  distortion: '1x',
  cam: 'overview',
  welding: false,
  touchOrbitUnlocked: false,
  lastWeldKey: null,
  lastConfigKey: null,
  lastExamAttemptEv: null,
  labParams: null,
  examResults: loadStorage(STORAGE_KEY),
  detectiveResults: loadStorage(DETECTIVE_STORAGE_KEY)
};

function loadStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || '{}') || {};
  } catch (e) {
    return {};
  }
}
function saveResults() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.examResults));
  } catch (e) { /* depolama yoksa yoksay */ }
}
function saveDetectiveResults() {
  try {
    localStorage.setItem(DETECTIVE_STORAGE_KEY, JSON.stringify(state.detectiveResults));
  } catch (e) { /* depolama yoksa yoksay */ }
}

// ---------------------------------------------------------------------------
// Yardımcılar
// ---------------------------------------------------------------------------
const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const firstSentence = (s) => {
  const t = String(s || '');
  const m = t.match(/^.*?[.!?](\s|$)/);
  return (m ? m[0] : t).trim();
};
const fmt = (v, d = 1) => (Number.isFinite(Number(v)) ? Number(v).toFixed(d) : '—');
const keyOf = (p) => JSON.stringify(p);
const currentCase = () => EXAM_CASES[state.caseIndex];
const currentDetectiveCase = () => DETECTIVE_CASES[state.detectiveIndex];

function option(value, text) {
  const o = document.createElement('option');
  o.value = value;
  o.textContent = text;
  return o;
}

function fillGrouped(select, all, allowed, labelFn, okLabel, otherLabel) {
  const prev = select.value;
  select.innerHTML = '';
  const ok = document.createElement('optgroup');
  ok.label = okLabel;
  const other = document.createElement('optgroup');
  other.label = otherLabel;
  Object.values(all).forEach((item) => {
    (allowed.includes(item.id) ? ok : other).appendChild(option(item.id, labelFn(item)));
  });
  if (ok.children.length) select.appendChild(ok);
  if (other.children.length) select.appendChild(other);
  if (prev && all[prev]) select.value = prev;
}

// ---------------------------------------------------------------------------
// 3B Sahne + Tur 2 Modülleri (Ses, Mikroskop, NDT)
// ---------------------------------------------------------------------------
let scene = null;
try {
  scene = new WeldScene3D(els.canvasContainer);
} catch (err) {
  console.error('[3B Sahne] WebGL başlatılamadı:', err);
  els.canvasContainer.innerHTML =
    '<div style="display:flex;align-items:center;justify-content:center;height:100%;color:#fca5a5;font:600 14px sans-serif;text-align:center;padding:24px">' +
    'WebGL / Three.js sahnesi başlatılamadı. Tarayıcınızın donanım hızlandırmasını açıp sayfayı yerel sunucu (BASLAT.bat) üzerinden yeniden yükleyin.<br>' +
    'Metalurjik analiz, sertlik grafiği ve sınav puanlaması çalışmaya devam eder.</div>';
}

const audio = new WeldingAudioEngine();
const microscope = new VirtualMicroscope({
  panelEl: els.scopePanel,
  canvasEl: els.scopeCanvas,
  zoneLabelEl: els.scopeZoneLabel,
  phaseTitleEl: els.scopePhaseTitle,
  captionEl: els.scopeCaption,
  closeBtn: els.btnCloseScope,
  magBtns: Array.from(document.querySelectorAll('.scope-mag-btn')),
  zoneBtns: Array.from(document.querySelectorAll('.scope-zone-btn')),
  toolbarEl: els.scopeToolbar,
  onStateChange: (isOpen) => {
    els.appShell?.classList.toggle('microscope-open', isOpen);
    els.btnMiniScope?.classList.toggle('active', isOpen);
    els.btnMiniScope?.setAttribute('aria-pressed', String(isOpen));
  }
});
const ndt = new NDTInspector({
  modalEl: els.ndtModal,
  closeBtn: els.btnCloseNdt,
  rtCanvas: els.ndtRtCanvas,
  utCanvas: els.ndtUtCanvas,
  probeSlider: els.ndtProbeSlider,
  probeValEl: els.ndtProbeVal,
  utReadoutEl: els.ndtUtReadout,
  summaryEl: els.ndtSummary,
  jumpDefectBtn: els.btnNdtJump
});
const metallurgy = new MetallurgyDiagramsModal({
  modalEl: els.metModal,
  closeBtn: els.btnCloseMet,
  tabBtns: Array.from(document.querySelectorAll('.met-tab-btn')),
  schaefflerPane: els.metPaneSch,
  cctPane: els.metPaneCct,
  schaefflerCanvas: els.metSchCanvas,
  cctCanvas: els.metCctCanvas,
  summaryEl: els.metSummary,
  readoutEl: els.metReadout
});
const mechtest = new MechanicalTestModal({
  modalEl: els.mechModal,
  closeBtn: els.btnCloseMech,
  runTensileBtn: els.btnRunTensile,
  tensileCanvas: els.mechTensileCanvas,
  charpyCanvas: els.mechCharpyCanvas,
  summaryEl: els.mechSummary,
  readoutEl: els.mechReadout
});

scene?.setSectionClickHandler((zoneKey) => {
  microscope.open(zoneKey);
});

if (scene) {
  scene.onSlagChip = (info) => {
    if (info?.chipped) {
      audio.playSlagChip();
      if (info.remaining === 0 && els.phaseLabel) {
        els.phaseLabel.textContent = 'Cüruf tamamen temizlendi — parlak metalik kaynak dikişi açığa çıktı.';
      }
    }
    syncSlagUi(info);
  };
}

// ---------------------------------------------------------------------------
// v4.0 Modülleri: Usta Eli Manuel Kaynak, Kalite Kontrol Vardiyası & 3B Yük Testi
// ---------------------------------------------------------------------------
let inspectorShift = null;
const stressTest = new StressTest3DController({
  viewportEl: els.viewportArea,
  scene,
  audio,
  onStateChange: () => syncStressUi()
});

const manualWeld = new ManualWeldController({
  viewportEl: els.viewportArea,
  scene,
  audio,
  onComplete: () => syncStressUi(),
  onCancel: () => syncStressUi()
});

inspectorShift = new InspectorShiftController({
  detectivePanelEl: els.detectivePanel,
  audio,
  scene,
  onLoadSpecimen: (params, part) => {
    stressTest.reset();
    if (state.section) setSection(false);
    if (state.thermal) setThermal(false);
    microscope.close();
    ndt.close();
    metallurgy.close();
    mechtest.close();
    applyParamsToForm(params);
    state.lastConfigKey = null;
    state.lastWeldKey = null;
    update();
    if (els.phaseLabel && part) {
      els.phaseLabel.textContent = `🛃 Vardiya Parça ${part.partNumber}/5 (${part.serialNo}) masada — bütçenizi yöneterek inceleyin ve ONAYLA / REDDET damgasını vurun.`;
    }
  },
  onOpenTool: (tier) => {
    if (tier === 'visual') {
      if (scene?.canChipSlag()) chipSlag();
      else setCamera('arc');
    } else if (tier === 'wps_thermal') {
      metallurgy.open();
    } else if (tier === 'ndt') {
      ndt.open();
    } else if (tier === 'destructive') {
      setSection(true);
      setCamera('section');
      openMicroscopeInteractive('cghaz');
    }
  },
  onTabChange: (tab) => {
    stressTest.reset();
    if (tab === 'classic') {
      loadDetectiveCase(state.detectiveIndex);
    } else {
      update();
    }
    syncWeldControlUi();
  },
  onShiftFinish: () => {
    update();
  }
});

function isUnstampedShiftInspection() {
  return Boolean(
    state.mode === 'detective' &&
    inspectorShift?.isShiftActive() &&
    inspectorShift.currentPart() &&
    !inspectorShift.currentPart().decision &&
    !inspectorShift.shiftFinished
  );
}

function guardShiftToolAccess(tier, openFn) {
  if (!isUnstampedShiftInspection()) {
    openFn();
    return true;
  }
  const part = inspectorShift.currentPart();
  if (part?.unlockedTools?.[tier]) {
    openFn();
    return true;
  }
  return inspectorShift.useTool(tier);
}

function setWeldControlMode(mode) {
  const m = mode === 'manual' ? 'manual' : 'auto';
  state.controlMode = m;
  manualWeld.setControlMode(m);
  syncWeldControlUi();
  return m;
}

function syncWeldControlUi() {
  const isManual = state.controlMode === 'manual';
  els.btnCtrlAuto?.classList.toggle('active', !isManual);
  els.btnCtrlAuto?.setAttribute('aria-pressed', String(!isManual));
  els.btnCtrlManual?.classList.toggle('active', isManual);
  els.btnCtrlManual?.setAttribute('aria-pressed', String(isManual));
  els.weldControlWrap?.classList.toggle('hidden', state.mode === 'detective');
  if (!state.welding && state.mode !== 'detective' && els.btnStart) {
    els.btnStart.textContent = isManual
      ? '🥽 Maskeyi İndir & Manuel Kaynat'
      : '▶ Kaynağı Başlat / Tekrarla';
  }
}

function syncStressUi() {
  const btn = els.btnStressTest;
  if (!btn) return;
  const canRun = Boolean((scene?.hasWeld || stressTest.active) && !state.welding && !manualWeld.active);
  btn.disabled = !canRun;
  btn.classList.toggle('active', stressTest.active);
  btn.textContent = stressTest.active ? '↺ Yük Testini Kapat' : '💥 3B Yük Testi';
}

function runStressTest() {
  if (!state.ev || state.welding || manualWeld.active) return Promise.resolve(null);
  if (!scene?.hasWeld && !stressTest.active) return Promise.resolve(null);
  if (isUnstampedShiftInspection() && !inspectorShift.currentPart()?.unlockedTools?.destructive) {
    inspectorShift.useTool('destructive');
    return Promise.resolve({ pendingDestructiveConfirm: true });
  }
  audio.unlock();
  return stressTest.toggle(state.ev);
}

function resetStressTest() {
  stressTest.reset();
  syncStressUi();
}

// ---------------------------------------------------------------------------
// Form Doldurma
// ---------------------------------------------------------------------------
function populateStaticSelects() {
  els.selMethod.innerHTML = '';
  const grpFusion = document.createElement('optgroup');
  const grpSolid = document.createElement('optgroup');
  Object.values(METHODS).forEach((m) => {
    const opt = option(m.id, `${m.shortName} — ${m.code}`);
    (m.solidState ? grpSolid : grpFusion).appendChild(opt);
  });
  grpFusion.label = `Ergitme & Direnç Kaynağı Yöntemleri (${grpFusion.children.length})`;
  grpSolid.label = `Katı Hal Kaynağı Yöntemleri — SSW (${grpSolid.children.length})`;
  if (grpFusion.children.length) els.selMethod.appendChild(grpFusion);
  if (grpSolid.children.length) els.selMethod.appendChild(grpSolid);

  els.selMaterial.innerHTML = '';
  Object.values(MATERIALS).forEach((m) => els.selMaterial.appendChild(option(m.id, m.name)));

  if (els.selTungsten) {
    els.selTungsten.innerHTML = '';
    Object.values(TUNGSTEN_ELECTRODES).forEach((w) => els.selTungsten.appendChild(option(w.id, w.name)));
    els.selTungsten.value = 'AUTO';
  }
  if (els.selPwht) {
    els.selPwht.innerHTML = '';
    Object.values(PWHT_OPTIONS).forEach((pw) => els.selPwht.appendChild(option(pw.id, pw.name)));
    els.selPwht.value = 'NONE';
  }
  if (els.examCountPill) els.examCountPill.textContent = String(EXAM_CASES.length);
  if (els.detectiveCountPill) els.detectiveCountPill.textContent = String(DETECTIVE_CASES.length);
  els.selectCaseFill = () => {
    const prev = state.caseIndex;
    els.selectCase.innerHTML = '';
    EXAM_CASES.forEach((c, i) => {
      const r = state.examResults[c.id];
      const tag = r ? ` — ${r.best}/100 ${r.best >= 70 ? '✓' : '✗'}` : '';
      els.selectCase.appendChild(option(String(i), `Vaka ${c.number}: ${c.shortTitle}${tag}`));
    });
    els.selectCase.value = String(prev);
  };
  els.selectCaseFill();

  els.selectDetCaseFill = () => {
    if (!els.selectDetCase) return;
    const prev = state.detectiveIndex;
    els.selectDetCase.innerHTML = '';
    DETECTIVE_CASES.forEach((c, i) => {
      const r = state.detectiveResults[c.id];
      const tag = r ? ` — ${r.best}/100 ${r.best === 100 ? '✓' : '•'}` : '';
      els.selectDetCase.appendChild(option(String(i), `Vaka ${c.number}: ${c.shortTitle}${tag}`));
    });
    els.selectDetCase.value = String(prev);
  };
  els.selectDetCaseFill();
}

function rebuildMethodDependentSelects(method) {
  fillGrouped(
    els.selPolarity, POLARITIES, method.allowedPolarities || [], (p) => p.name,
    'Bu yöntem için uygun', 'Diğer (sınav hatası denemesi)'
  );
  fillGrouped(
    els.selShielding, SHIELDING, method.allowedShielding || [], (s) => s.name,
    'Bu yöntem için uygun', 'Diğer (hatalı seçim denemesi)'
  );
}

const CONSUMABLE_LABELS = {
  SMAW: 'Örtülü Elektrot / Örtü (Flux) Tipi',
  SAW: 'Kaynak Tozu (Flaks) Tipi',
  TIG: 'İlave Tel / Dolgu Metali',
  MIG_MAG: 'Sürekli Kaynak Teli (Dolgu)',
  FCAW: 'Özlü Tel / Dolgu Metali'
};

function rebuildConsumableSelect(methodId, materialId, shieldingId, { resetToDefault = false } = {}) {
  const m = METHODS[methodId] || METHODS.SMAW;
  const hasCustomUI = Boolean(m.solidState || m.hideArcControls);
  const list = hasCustomUI ? [] : getConsumablesForMethod(methodId);
  const showCons = list.length > 0;
  const showTung = !hasCustomUI && methodId === 'TIG';

  els.groupConsumable?.classList.toggle('hidden', !showCons);
  els.groupTungsten?.classList.toggle('hidden', !showTung);
  if (els.labelConsumable) {
    els.labelConsumable.textContent = CONSUMABLE_LABELS[methodId] || 'Elektrot / Örtü / Dolgu';
  }
  if (!showCons || !els.selConsumable) return;

  const prev = els.selConsumable.value;
  const validIds = list.map((c) => c.id);
  els.selConsumable.innerHTML = '';

  if (methodId === 'MIG_MAG' || methodId === 'TIG' || methodId === 'FCAW' || methodId === 'SMAW') {
    const okGrp = document.createElement('optgroup');
    okGrp.label = 'Bu malzeme için uygun';
    const otherGrp = document.createElement('optgroup');
    otherGrp.label = methodId === 'SMAW' ? 'Diğer örtülü elektrotlar (uyumsuzluk denemesi)' : 'Diğer dolgu telleri (uyumsuzluk denemesi)';
    list.forEach((item) => {
      const ok = Array.isArray(item.compatibleMaterials) && item.compatibleMaterials.includes(materialId);
      (ok ? okGrp : otherGrp).appendChild(option(item.id, item.name));
    });
    if (okGrp.children.length) els.selConsumable.appendChild(okGrp);
    if (otherGrp.children.length) els.selConsumable.appendChild(otherGrp);
  } else {
    list.forEach((item) => els.selConsumable.appendChild(option(item.id, item.name)));
  }

  if (!resetToDefault && prev && validIds.includes(prev)) {
    els.selConsumable.value = prev;
  } else {
    const defId = getDefaultConsumable(methodId, materialId, shieldingId);
    if (defId && validIds.includes(defId)) els.selConsumable.value = defId;
    else if (validIds.length) els.selConsumable.value = validIds[0];
  }
}

function setSliderRange(slider, range, value) {
  slider.min = range.min;
  slider.max = range.max;
  slider.step = range.step;
  const v = Math.min(range.max, Math.max(range.min, Number(value)));
  slider.value = String(v);
}

const DEFAULT_PREHEAT_RANGE = { min: 0, max: 400, default: 0, step: 10 };

/** Yöntem değiştiğinde slider sınırları, etiketler, polarite & koruyucu ortam görünürlüğü */
function applyMethod(methodId, { resetDefaults }) {
  const prevMethodId = state.lastAppliedMethodId || null;
  const prevM = prevMethodId ? METHODS[prevMethodId] : null;
  const m = METHODS[methodId] || METHODS.SMAW;
  const isSS = Boolean(m.solidState);
  const hasCustomUI = Boolean(m.solidState || m.hideArcControls);
  const prevCustomUI = Boolean(prevM && (prevM.solidState || prevM.hideArcControls));
  const modeSwitched = Boolean(prevM && (prevCustomUI !== hasCustomUI || (hasCustomUI && prevM.id !== m.id)));

  rebuildMethodDependentSelects(m);
  const pRange = m.preheatRange || DEFAULT_PREHEAT_RANGE;
  const shouldResetValues = resetDefaults || modeSwitched;

  setSliderRange(els.slCurrent, m.currentRange, shouldResetValues ? m.currentRange.default : els.slCurrent.value);
  setSliderRange(els.slSpeed, m.speedRange, shouldResetValues ? m.speedRange.default : els.slSpeed.value);
  setSliderRange(els.slPreheat, pRange, shouldResetValues ? pRange.default : els.slPreheat.value);

  const polOk = (m.allowedPolarities || []).includes(els.selPolarity.value);
  const shOk = (m.allowedShielding || []).includes(els.selShielding.value);
  if (shouldResetValues || !polOk) els.selPolarity.value = m.defaultPolarity || (m.allowedPolarities || ['DCEN'])[0] || 'DCEN';
  if (shouldResetValues || !shOk) els.selShielding.value = m.defaultShielding || (m.allowedShielding || ['ARGON'])[0];

  const activeMat = state.mode === 'exam' ? currentCase().material : els.selMaterial.value;
  rebuildConsumableSelect(m.id, activeMat, els.selShielding.value, { resetToDefault: shouldResetValues });
  if (els.selTungsten && (shouldResetValues || !TUNGSTEN_ELECTRODES[els.selTungsten.value])) {
    els.selTungsten.value = 'AUTO';
  }
  if (els.selPwht && (resetDefaults || !PWHT_OPTIONS[els.selPwht.value])) {
    els.selPwht.value = 'NONE';
  }

  // Dinamik sağ panel: Katı hal veya elektriksiz özel yöntemlerde (CW/HPW/TW) kutuplama/gaz gizlenir, kaydırıcı etiketleri uyarlanır
  els.groupPolarity?.classList.toggle('hidden', hasCustomUI);
  els.groupShielding?.classList.toggle('hidden', hasCustomUI);
  if (els.ssBanner) {
    els.ssBanner.classList.toggle('hidden', !hasCustomUI);
    els.ssBanner.textContent = hasCustomUI && m.controls?.banner ? m.controls.banner : '';
  }

  const showSlider3 = !hasCustomUI || m.usesSlider3 !== false;
  els.groupPreheat?.classList.toggle('hidden', !showSlider3);

  if (hasCustomUI && m.controls) {
    if (els.labelCurrent) els.labelCurrent.textContent = m.controls.current.label;
    if (els.labelSpeed) els.labelSpeed.textContent = m.controls.speed.label;
    if (els.unitSpeed) els.unitSpeed.textContent = m.controls.speed.unit;
    if (els.labelPreheat) els.labelPreheat.textContent = m.controls.preheat.label;
    if (els.unitPreheat) els.unitPreheat.textContent = m.controls.preheat.unit;
  } else {
    if (els.labelCurrent) els.labelCurrent.textContent = 'Akım / Enerji Şiddeti';
    if (els.labelSpeed) els.labelSpeed.textContent = 'İlerleme Hızı (v)';
    if (els.unitSpeed) els.unitSpeed.textContent = 'mm/s';
    if (els.labelPreheat) els.labelPreheat.textContent = 'Ön Isıtma Sıcaklığı (T_ön)';
    if (els.unitPreheat) els.unitPreheat.textContent = '°C';
  }

  state.lastAppliedMethodId = m.id;
  refreshPolarityField(m);
}

function refreshPolarityField(m) {
  const disabled = !m.usesPolarity || Boolean(m.solidState || m.hideArcControls);
  els.groupPolarity.classList.toggle('disabled-field', disabled);
  els.selPolarity.disabled = disabled || state.welding;
}

function applyParamsToForm(p) {
  if (!p) return;
  if (p.material) els.selMaterial.value = p.material;
  els.selMethod.value = p.method;
  applyMethod(p.method, { resetDefaults: false });
  if (p.material) els.selMaterial.value = p.material;
  if (p.polarity && POLARITIES[p.polarity]) els.selPolarity.value = p.polarity;
  if (p.shielding && SHIELDING[p.shielding]) els.selShielding.value = p.shielding;
  rebuildConsumableSelect(p.method, els.selMaterial.value, els.selShielding.value, { resetToDefault: true });
  if (els.selConsumable) {
    const validIds = getConsumablesForMethod(p.method).map((c) => c.id);
    if (p.consumable && validIds.includes(p.consumable)) {
      els.selConsumable.value = p.consumable;
    } else {
      const defC = getDefaultConsumable(p.method, els.selMaterial.value, els.selShielding.value);
      if (defC && validIds.includes(defC)) els.selConsumable.value = defC;
    }
  }
  if (els.selTungsten) {
    els.selTungsten.value = p.tungsten && TUNGSTEN_ELECTRODES[p.tungsten] ? p.tungsten : 'AUTO';
  }
  if (els.selPwht) {
    els.selPwht.value = p.pwht && PWHT_OPTIONS[p.pwht] ? p.pwht : 'NONE';
  }
  const m = METHODS[p.method] || METHODS.SMAW;
  const pRange = m.preheatRange || DEFAULT_PREHEAT_RANGE;
  setSliderRange(els.slCurrent, m.currentRange, p.current ?? m.currentRange.default);
  setSliderRange(els.slSpeed, m.speedRange, p.speed ?? m.speedRange.default);
  setSliderRange(els.slPreheat, pRange, p.preheat ?? pRange.default);
}

const LAB_THICKNESS_MM = {
  RSW: 1.5,
  TIG: 3.5,
  OAW: 4,
  MIG_MAG: 5,
  PAW: 5,
  SMAW: 8,
  FCAW: 10,
  LBW: 10,
  SAW: 20,
  EBW: 24,
  FSW: 5,
  EXW: 10,
  FRW: 24,
  DFW: 12,
  CW: 4,
  HPW: 18,
  TW: 36,
  USW: 0.8,
  ESW: 65
};

function readParams() {
  if (state.mode === 'detective') {
    if (inspectorShift?.isShiftActive() && inspectorShift.currentPart()) {
      return { ...inspectorShift.currentPart().params };
    }
    return { ...currentDetectiveCase().specimenParams };
  }
  const c = state.mode === 'exam' ? currentCase() : null;
  const method = els.selMethod.value;
  const hasCons = !METHODS[method]?.solidState && !METHODS[method]?.hideArcControls && getConsumablesForMethod(method).length > 0;
  return {
    method,
    material: c ? c.material : els.selMaterial.value,
    polarity: els.selPolarity.value,
    shielding: els.selShielding.value,
    consumable: hasCons && els.selConsumable?.value ? els.selConsumable.value : null,
    tungsten: method === 'TIG' ? (els.selTungsten?.value || 'AUTO') : null,
    pwht: els.selPwht?.value || 'NONE',
    current: Number(els.slCurrent.value),
    speed: Number(els.slSpeed.value),
    preheat: Number(els.slPreheat.value),
    thickness: c ? Number(c.thicknessMm) || 6 : (LAB_THICKNESS_MM[method] ?? 6)
  };
}

// ---------------------------------------------------------------------------
// Görüntüleme: ipuçları, telemetri, analiz, grafik
// ---------------------------------------------------------------------------
function renderReadouts(p) {
  const m = METHODS[p.method];
  if ((m?.solidState || m?.hideArcControls) && m.controls) {
    els.valCurrent.textContent = fmt(p.current, m.controls.current.decimals ?? 0);
    els.unitCurrent.textContent = m.controls.current.unit;
    els.valSpeed.textContent = fmt(p.speed, m.controls.speed.decimals ?? 1);
    if (els.unitSpeed) els.unitSpeed.textContent = m.controls.speed.unit;
    els.valPreheat.textContent = fmt(p.preheat, m.controls.preheat.decimals ?? 0);
    if (els.unitPreheat) els.unitPreheat.textContent = m.controls.preheat.unit;
    return;
  }
  els.valCurrent.textContent = String(p.current);
  els.valSpeed.textContent = fmt(p.speed, 1);
  els.valPreheat.textContent = String(p.preheat);
  if (els.unitSpeed) els.unitSpeed.textContent = 'mm/s';
  if (els.unitPreheat) els.unitPreheat.textContent = '°C';
  let unit = 'A';
  if (p.method === 'RSW') unit = `birim (≈ ${fmt(p.current * 0.06, 1)} kA)`;
  else if (p.method === 'EBW' || p.method === 'LBW') unit = `birim (≈ ${fmt(p.current * 0.025, 2)} kW huzme)`;
  else if (p.method === 'OAW') unit = 'birim (alev gücü)';
  els.unitCurrent.textContent = unit;
}

function renderHints(p, ev = null) {
  const m = METHODS[p.method];
  const mat = MATERIALS[p.material];
  const pol = POLARITIES[p.polarity];
  const sh = SHIELDING[p.shielding];
  if (m) {
    els.methodHint.textContent = `${m.powerDensityLabel ? m.powerDensityLabel + ' • ' : ''}${m.automation ? m.automation + ' • ' : ''}${firstSentence(m.description)}`;
  }
  if (mat) {
    const ce = mat.carbonEquivalent != null ? ` • C_eş = ${mat.carbonEquivalent}` : '';
    const pre = mat.recommendedPreheatC > 0 ? ` • Önerilen T_ön ≈ ${mat.recommendedPreheatC} °C` : '';
    els.materialHint.textContent = `${mat.hazBehaviorLabel}${ce}${pre}${state.mode === 'exam' ? ' • 🔒 Vaka malzemesi sabit' : ''}`;
  }
  if (m && !m.usesPolarity) {
    els.polarityHint.textContent = 'Bu yöntemde kutuplama seçimi uygulanmaz (huzme / alev / direnç ısısı).';
  } else if (pol) {
    const ok = (m?.allowedPolarities || []).includes(pol.id);
    els.polarityHint.textContent = `${firstSentence(pol.description)}${ok ? '' : ' ⚠ Bu yöntem için tipik değil.'}`;
  }
  if (sh) {
    const ok = (m?.allowedShielding || []).includes(sh.id);
    els.shieldingHint.textContent = `${firstSentence(sh.description)}${ok ? '' : ' ⚠ Bu yöntem için tipik değil.'}`;
  }
  if (els.consumableHint) {
    els.consumableHint.classList.remove('warn', 'danger');
    const cons = p.consumable ? CONSUMABLES[p.consumable] : null;
    if (cons) {
      let note = firstSentence(cons.description);
      if ((cons.kind === 'filler_wire' || cons.kind === 'smaw_electrode') && Array.isArray(cons.compatibleMaterials) && !cons.compatibleMaterials.includes(p.material)) {
        note += ' ⚠ Seçili ana malzeme ile uyumsuz sarf malzeme!';
        els.consumableHint.classList.add('danger');
      } else if (cons.id === 'E6010_CELLULOSIC' && p.material === 'HIGH_CE_STEEL') {
        note += ' ⚠ Yüksek H₂ — soğuk çatlak riski!';
        els.consumableHint.classList.add('danger');
      } else if (cons.id === 'E6013_RUTILE' && p.material === 'HIGH_CE_STEEL') {
        note += ' ⚠ Yüksek C_eş çelikte Bazik (E7018) önerilir.';
        els.consumableHint.classList.add('warn');
      }
      els.consumableHint.textContent = note;
    } else {
      els.consumableHint.textContent = '';
    }
  }
  if (els.tungstenHint) {
    els.tungstenHint.classList.remove('warn', 'danger');
    if (p.method === 'TIG') {
      const w = resolveTungsten(p.tungsten || 'AUTO', p.polarity);
      if (w.isAuto) {
        els.tungstenHint.textContent = `Otomatik → ${p.polarity} için ${w.shortName} aktif.`;
      } else if (p.polarity === 'DCEP' && w.effectiveId === 'W_16') {
        els.tungstenHint.textContent = '⛔ DCEP (~%70 ısı uçta) + 1,6 mm ince tungsten: Uç erimesi ve havuzda tungsten kalıntısı oluşur!';
        els.tungstenHint.classList.add('danger');
      } else if (p.polarity === 'DCEP' && w.effectiveId === 'W_24') {
        els.tungstenHint.textContent = '⚠ DCEP için 4,0–6,4 mm kalın künt tungsten önerilir; 2,4 mm aşırı ısınabilir.';
        els.tungstenHint.classList.add('warn');
      } else if (p.polarity === 'DCEN' && w.effectiveId === 'W_40') {
        els.tungstenHint.textContent = '⚠ DCEN için 1,6 mm ince sivri tungsten idealdir; 4,0–6,4 mm künt uç arkı dağıtır.';
        els.tungstenHint.classList.add('warn');
      } else if (p.polarity === 'AC' && w.effectiveId === 'W_16') {
        els.tungstenHint.textContent = '⚠ AC-TIG için 2,4 mm orta çap + yuvarlatılmış uç idealdir.';
        els.tungstenHint.classList.add('warn');
      } else {
        els.tungstenHint.textContent = firstSentence(TUNGSTEN_ELECTRODES[w.effectiveId]?.description || '');
      }
    } else {
      els.tungstenHint.textContent = '';
    }
  }
  if (els.pwhtHint) {
    els.pwhtHint.classList.remove('warn', 'danger');
    const pw = PWHT_OPTIONS[p.pwht || 'NONE'] || PWHT_OPTIONS.NONE;
    if (pw.id === 'NONE') {
      els.pwhtHint.textContent = 'Kaynak sonrası ısıl işlem yok (ham mikroyapı).';
    } else if (ev?.pwhtInfo) {
      const ef = ev.pwhtInfo.effectType;
      if (['sensitization_hazard', 'sigma_hazard', 'overtemp_melt'].includes(ef)) {
        els.pwhtHint.classList.add('danger');
      } else if (['ferritic_irreversible', 'inapplicable', 'dissimilar_compromise', 'full_anneal'].includes(ef)) {
        els.pwhtHint.classList.add('warn');
      }
      els.pwhtHint.textContent = ev.pwhtInfo.note || firstSentence(pw.description);
    } else {
      els.pwhtHint.textContent = firstSentence(pw.description);
    }
  }
}

const STATUS_TEXT = { pass: 'UYGUN', warning: 'UYARI', fail: 'KRİTİK HATA' };
const STATUS_CLASS = { pass: 'badge-ok', warning: 'badge-warn', fail: 'badge-fail' };

function renderTelemetry(ev, phase = 'preview') {
  if (ev.isSolidState && ev.solidStateMetrics) {
    const sm = ev.solidStateMetrics;
    if (sm.type === 'FSW') {
      if (els.lblTelHeat) els.lblTelHeat.textContent = 'SÜRTÜNME ISISI (T < T_erg)';
      if (els.lblTelPen) els.lblTelPen.textContent = 'PİM × OMUZ BÖLGESİ';
      if (els.lblTelHaz) els.lblTelHaz.textContent = 'TMAZ + HAZ GENİŞLİĞİ';
      if (els.lblTelCool) els.lblTelCool.textContent = 'KATI HAL REJİMİ';
      els.telHeat.textContent = `${fmt(ev.heatInputKjMm, 2)} kJ/mm • ~%${sm.peakTempPctTm} T_erg`;
      els.telPen.textContent = `${fmt(ev.penetration.depthMm, 1)} × ${fmt(ev.penetration.widthMm, 1)} mm`;
      els.telHaz.textContent = `${fmt(ev.hazWidthMm, 1)} mm`;
      els.telCool.textContent = `${sm.revPerMm} dev/mm`;
    } else if (sm.type === 'EXW') {
      if (els.lblTelHeat) els.lblTelHeat.textContent = 'ÇARPIŞMA / STAND-OFF';
      if (els.lblTelPen) els.lblTelPen.textContent = 'ARA YÜZEY PROFİLİ';
      if (els.lblTelHaz) els.lblTelHaz.textContent = 'DEFORMASYON BANDI';
      if (els.lblTelCool) els.lblTelCool.textContent = 'PROSES MODU';
      els.telHeat.textContent = `Enerji %${sm.energyPct} • s = ${fmt(sm.standOffMm, 1)} mm`;
      els.telPen.textContent = `${sm.interfaceState === 'wavy' ? 'Dalgalı' : sm.interfaceState === 'imc' ? 'IMC Cepli' : 'Düz/Zayıf'} (${fmt(sm.waveAmpMm, 2)} mm)`;
      els.telHaz.textContent = `${fmt(ev.hazWidthMm, 2)} mm`;
      els.telCool.textContent = 'Katı Hal Şok';
    } else if (sm.type === 'FRW') {
      if (els.lblTelHeat) els.lblTelHeat.textContent = 'SÜRTÜNME & YIĞMA';
      if (els.lblTelPen) els.lblTelPen.textContent = 'ÇAPAK (FLASH) / KISALMA';
      if (els.lblTelHaz) els.lblTelHaz.textContent = 'DAR ITAB GENİŞLİĞİ';
      if (els.lblTelCool) els.lblTelCool.textContent = 'PROSES MODU';
      els.telHeat.textContent = `${fmt(sm.frictionTimeS, 1)} sn • ${sm.upsetMPa} MPa`;
      els.telPen.textContent = `Çapak ${fmt(sm.flashMm, 1)} mm • ΔL ${fmt(sm.upsetMm, 1)} mm`;
      els.telHaz.textContent = `${fmt(ev.hazWidthMm, 1)} mm`;
      els.telCool.textContent = 'Katı Hal (Eksenel)';
    } else if (sm.type === 'DFW') {
      if (els.lblTelHeat) els.lblTelHeat.textContent = 'VAKUM FIRINI SICAKLIĞI';
      if (els.lblTelPen) els.lblTelPen.textContent = 'ATOMİK BAĞLANMA';
      if (els.lblTelHaz) els.lblTelHaz.textContent = 'DİFÜZYON GEÇİŞİ';
      if (els.lblTelCool) els.lblTelCool.textContent = 'ORTAM / SÜRE';
      els.telHeat.textContent = `%${sm.tempPctTm} T_m (~${sm.tempC} °C / ${sm.tempK} K)`;
      els.telPen.textContent = `%${sm.bondPct} Bağ • ${sm.pressureMPa} MPa`;
      els.telHaz.textContent = `${fmt(ev.hazWidthMm, 2)} mm (Üniform)`;
      els.telCool.textContent = `Vakum • ${sm.holdMin} dk`;
    } else if (sm.type === 'CW') {
      if (els.lblTelHeat) els.lblTelHeat.textContent = 'ISI GİRDİSİ (DIŞ ISI YOK)';
      if (els.lblTelPen) els.lblTelPen.textContent = 'EZİLME / PRES BASINCI';
      if (els.lblTelHaz) els.lblTelHaz.textContent = 'ITAB (HAZ) GENİŞLİĞİ';
      if (els.lblTelCool) els.lblTelCool.textContent = 'YÜZEY TEMİZLİĞİ';
      els.telHeat.textContent = `E ≈ ${fmt(ev.heatInputKjMm, 2)} kJ/mm (~${sm.peakTempC} °C)`;
      els.telPen.textContent = `%${sm.deformationPct} • ${sm.pressureMPa} MPa`;
      els.telHaz.textContent = `0.0 mm (ITAB Yok)`;
      els.telCool.textContent = `%${sm.cleanlinessPct} (Fırçalı)`;
    } else if (sm.type === 'HPW') {
      if (els.lblTelHeat) els.lblTelHeat.textContent = 'ISITMA SICAKLIĞI';
      if (els.lblTelPen) els.lblTelPen.textContent = 'YIĞILMA / ŞİŞKİNLİK';
      if (els.lblTelHaz) els.lblTelHaz.textContent = 'DRX + ITAB GENİŞLİĞİ';
      if (els.lblTelCool) els.lblTelCool.textContent = 'PRES SÜRESİ';
      els.telHeat.textContent = `%${sm.tempPctTm} T_erg (~${sm.tempC} °C)`;
      els.telPen.textContent = `${sm.pressureMPa} MPa • ${fmt(sm.upsetCollarMm, 1)} mm`;
      els.telHaz.textContent = `${fmt(ev.hazWidthMm, 1)} mm`;
      els.telCool.textContent = `${sm.holdSec} sn (Katı Hal)`;
    } else if (sm.type === 'USW') {
      if (els.lblTelHeat) els.lblTelHeat.textContent = 'TİTREŞİM / SÜRTÜNME ISISI';
      if (els.lblTelPen) els.lblTelPen.textContent = 'GENLİK / SIKIŞTIRMA';
      if (els.lblTelHaz) els.lblTelHaz.textContent = 'ITAB (HAZ) GENİŞLİĞİ';
      if (els.lblTelCool) els.lblTelCool.textContent = 'FREKANS / SÜRE';
      els.telHeat.textContent = `E ≈ ${fmt(ev.heatInputKjMm, 2)} kJ/mm (~${sm.peakTempC} °C)`;
      els.telPen.textContent = `%${sm.ampPct} (~${fmt(sm.amplitudeUm, 0)} µm) • ${fmt(sm.pressureMPa, 1)} MPa`;
      els.telHaz.textContent = `0.0 mm (ITAB Yok)`;
      els.telCool.textContent = `${sm.freqKhz} kHz • ${fmt(sm.weldTimeS, 1)} sn`;
    }
  } else if (ev.isElectroslag && ev.eswMetrics) {
    const em = ev.eswMetrics;
    if (els.lblTelHeat) els.lblTelHeat.textContent = 'CÜRUF SICAKLIĞI / ISI GİRDİSİ';
    if (els.lblTelPen) els.lblTelPen.textContent = 'AKIM / DİKEY HIZ';
    if (els.lblTelHaz) els.lblTelHaz.textContent = 'GENİŞ CGHAZ (ITAB)';
    if (els.lblTelCool) els.lblTelCool.textContent = 'CÜRUF DERİNLİĞİ / SOĞUMA';
    els.telHeat.textContent = `~${em.slagTempC} °C • E = ${fmt(ev.heatInputKjMm, 1)} kJ/mm`;
    els.telPen.textContent = `${em.currentA} A • ${fmt(em.climbSpeedMmS, 1)} mm/s`;
    els.telHaz.textContent = `${fmt(ev.hazWidthMm, 1)} mm${em.pwhtRefined ? ' (PWHT)' : ' (Kaba)'}`;
    els.telCool.textContent = `${em.slagDepthMm} mm • ${ev.coolingRate.valueCPerSec} °C/s`;
  } else if (ev.isThermit && ev.thermitMetrics) {
    const tm = ev.thermitMetrics;
    if (els.lblTelHeat) els.lblTelHeat.textContent = 'TEPKİME / ISI GİRDİSİ';
    if (els.lblTelPen) els.lblTelPen.textContent = 'TERMİT ŞARJI / KALIP';
    if (els.lblTelHaz) els.lblTelHaz.textContent = 'GENİŞ DÖKÜM ITAB';
    if (els.lblTelCool) els.lblTelCool.textContent = 'SOĞUMA / ÖN ISITMA';
    els.telHeat.textContent = `~${tm.reactionTempC} °C • ${fmt(ev.heatInputKjMm, 2)} kJ/mm`;
    els.telPen.textContent = `%${tm.chargePct} • ${tm.gapMm} mm aralık`;
    els.telHaz.textContent = `${fmt(ev.hazWidthMm, 1)} mm`;
    els.telCool.textContent = `${ev.coolingRate.class} • ${Math.round(ev.params.preheat)} °C`;
  } else {
    if (els.lblTelHeat) els.lblTelHeat.textContent = 'ISI GİRDİSİ (E)';
    if (els.lblTelPen) els.lblTelPen.textContent = 'NÜFUZİYET (D × G)';
    if (els.lblTelHaz) els.lblTelHaz.textContent = 'ITAB (HAZ) GENİŞLİĞİ';
    if (els.lblTelCool) els.lblTelCool.textContent = 'SOĞUMA HIZI';
    let heat = `${fmt(ev.heatInputKjMm, 2)} kJ/mm`;
    if (ev.beamPowerKw) heat += ` • ${fmt(ev.beamPowerKw, 2)} kW`;
    if (ev.rswCurrentKa) heat += ` • ${fmt(ev.rswCurrentKa, 1)} kA`;
    els.telHeat.textContent = heat;
    const p = ev.penetration;
    const tag = p.isKeyhole ? ' (keyhole)' : p.isNugget ? ' (çekirdek)' : '';
    els.telPen.textContent = `${fmt(p.depthMm, 1)} × ${fmt(p.widthMm, 1)} mm${tag}`;
    els.telHaz.textContent = `${fmt(ev.hazWidthMm, 1)} mm`;
    els.telCool.textContent = `${ev.coolingRate.class} (${fmt(ev.coolingRate.valueCPerSec, 0)} °C/s)`;
  }
  if (isUnstampedShiftInspection()) {
    const part = inspectorShift.currentPart();
    setStatusBadge('idle', `🛃 MUAYENE BEKLİYOR • PARÇA ${part.partNumber}/5`);
    const canRevealDefects = Boolean(part.unlockedTools.destructive || part.unlockedTools.ndt);
    els.telDefects.innerHTML = canRevealDefects
      ? (ev.defects || [])
          .filter((d) => part.unlockedTools.destructive || !['sensitization', 'sigma_phase', 'grain_growth', 'kissing_bond'].includes(d.code))
          .map((d) => `<span class="defect-pill ${d.severity === 'critical' ? 'critical' : 'warning'}" title="${esc(d.explanation)}">${esc(d.title)}</span>`)
          .join('')
      : '<span class="defect-pill">Muayene aracı seçin</span>';
    return;
  }
  setStatusBadge(phase === 'welding' ? 'idle' : ev.status, phase === 'welding' ? 'KAYNAK SÜRÜYOR…' : `${phase === 'result' ? 'SONUÇ' : 'ÖNGÖRÜ'}: ${STATUS_TEXT[ev.status] || ev.status} • ${ev.qualityScore}/100`);
  els.telDefects.innerHTML = (ev.defects || [])
    .map((d) => `<span class="defect-pill ${d.severity === 'critical' ? 'critical' : 'warning'}" title="${esc(d.explanation)}">${esc(d.title)}</span>`)
    .join('');
}

function setStatusBadge(status, text) {
  els.telStatus.className = `status-badge ${STATUS_CLASS[status] || 'badge-idle'}`;
  els.telStatus.textContent = text;
}

function renderAnalysis(ev) {
  const hs = ev.hardnessSummary || {};
  const p = ev.penetration;
  const m = METHODS[ev.params?.method];
  let html = `<p class="analysis-summary"><strong>${esc(ev.effectiveMethodLabel)}</strong> — ${esc(ev.summaryText)}</p>`;
  html += '<ul class="analysis-metrics">';
  if (ev.isSolidState && ev.solidStateMetrics) {
    const sm = ev.solidStateMetrics;
    if (sm.type === 'FSW') {
      html += `<li>FSW Parametreleri: <strong>${sm.rpm} RPM • ${fmt(sm.feedMmS, 1)} mm/s • %${sm.plungePct} dalma</strong> (${sm.revPerMm} dev/mm, T_pik ≈ %${sm.peakTempPctTm} T_erg)</li>`;
      html += `<li>Mikroyapı Bölgeleri: <strong>NZ/SZ ±${fmt(sm.nzHalfMm, 1)} mm</strong> | <strong>TMAZ ${fmt(sm.tmazWidthMm, 1)} mm</strong> | <strong>HAZ ${fmt(sm.hazBandMm, 1)} mm</strong> (Sıvı havuz &amp; ark yok)</li>`;
    } else if (sm.type === 'EXW') {
      html += `<li>EXW Parametreleri: <strong>Enerji %${sm.energyPct} • Stand-off ${fmt(sm.standOffMm, 1)} mm</strong> (Çarpışma İndeksi: ${sm.impactIndex})</li>`;
      html += `<li>Ara Yüzey Karakteri: <strong>${esc(sm.interfaceType)}</strong> • Dalga genliği: <strong>${fmt(sm.waveAmpMm, 2)} mm</strong> • Deformasyon bandı: ${fmt(ev.hazWidthMm, 2)} mm</li>`;
    } else if (sm.type === 'FRW') {
      html += `<li>FRW Parametreleri: <strong>Sürtünme ${fmt(sm.frictionTimeS, 1)} sn • Eksenel Yığma ${sm.upsetMPa} MPa</strong></li>`;
      html += `<li>Çapak &amp; ITAB: <strong>Simetrik çapak ${fmt(sm.flashMm, 1)} mm</strong> • Eksenel kısalma ${fmt(sm.upsetMm, 1)} mm • Dar ITAB ${fmt(ev.hazWidthMm, 2)} mm</li>`;
    } else if (sm.type === 'DFW') {
      html += `<li>DFW Vakum Fırını: <strong>%${sm.tempPctTm} T_m(K) (~${sm.tempC} °C / ${sm.tempK} K) • ${sm.pressureMPa} MPa • ${sm.holdMin} dk</strong></li>`;
      html += `<li>Atomik Yayınma: <strong>%${sm.bondPct} ara yüzey kapanması</strong> • Geçiş bandı ${fmt(ev.hazWidthMm, 2)} mm (Lokal ITAB yok)</li>`;
    } else if (sm.type === 'CW') {
      html += `<li>CW Parametreleri: <strong>%${sm.deformationPct} ezilme • ${sm.pressureMPa} MPa pres • %${sm.cleanlinessPct} yüzey temizliği</strong></li>`;
      html += `<li>Termal Durum: <strong>E ≈ ${fmt(ev.heatInputKjMm, 2)} kJ/mm (~${sm.peakTempC} °C) • ITAB = 0 mm</strong> (Soğuk çapak: ${fmt(sm.flashMm, 1)} mm)</li>`;
    } else if (sm.type === 'HPW') {
      html += `<li>HPW Parametreleri: <strong>%${sm.tempPctTm} T_erg (~${sm.tempC} °C) • ${sm.pressureMPa} MPa yığılma • ${sm.holdSec} sn</strong></li>`;
      html += `<li>Sıcak Yığılma: <strong>Simetrik şişkinlik ${fmt(sm.upsetCollarMm, 1)} mm</strong> • DRX + ITAB: ${fmt(ev.hazWidthMm, 2)} mm</li>`;
    } else if (sm.type === 'USW') {
      html += `<li>USW Parametreleri: <strong>${sm.freqKhz} kHz • Genlik %${sm.ampPct} (~${fmt(sm.amplitudeUm, 1)} µm) • ${fmt(sm.pressureMPa, 1)} MPa • ${fmt(sm.weldTimeS, 1)} sn</strong></li>`;
      html += `<li>Termal Durum: <strong>E ≈ ${fmt(ev.heatInputKjMm, 2)} kJ/mm (~${sm.peakTempC} °C) • ITAB = 0 mm</strong> (Ergime &amp; IMC yok)</li>`;
    }
    html += `<li>Sertlik Profili: <strong>Pik ${hs.peakHV ?? '—'} HV</strong> • <strong>Min ${hs.minHV ?? '—'} HV</strong> — ${esc(hs.annotationText || '')}</li>`;
  } else if (ev.isElectroslag && ev.eswMetrics) {
    const em = ev.eswMetrics;
    html += `<li>ESW Cüruf Direnci: <strong>${em.currentA} A • U ≈ ${fmt(em.voltage, 1)} V • v_dikey = ${fmt(em.climbSpeedMmS, 1)} mm/s</strong></li>`;
    html += `<li>Cüruf Banyosu: <strong>${em.slagDepthMm} mm derinlik • ~${em.slagTempC} °C</strong> • E = <strong>${fmt(ev.heatInputKjMm, 2)} kJ/mm</strong></li>`;
    html += `<li>Döküm &amp; CGHAZ: <strong>Geniş ITAB ${fmt(ev.hazWidthMm, 1)} mm</strong> • Soğuma: ${esc(ev.coolingRate.class)} (${fmt(ev.coolingRate.valueCPerSec, 1)} °C/s)</li>`;
    html += `<li>Sertlik: AM ${hs.baseHV ?? '—'} HV • Pik ${hs.peakHV ?? '—'} HV • Min ${hs.minHV ?? '—'} HV — ${esc(hs.annotationText || '')}</li>`;
  } else if (ev.isThermit && ev.thermitMetrics) {
    const tm = ev.thermitMetrics;
    html += `<li>Tepkime: <strong>Fe₂O₃ + 2Al → 2Fe + Al₂O₃ + Isı (~${tm.reactionTempC} °C)</strong> • E = <strong>${fmt(ev.heatInputKjMm, 2)} kJ/mm</strong></li>`;
    html += `<li>Kalıp &amp; Şarj: <strong>%${tm.chargePct} şarj • ${tm.gapMm} mm kalıp aralığı</strong> (dolum oranı: ${tm.fillRatio}) • Ön ısıtma: <strong>${Math.round(ev.params.preheat)} °C</strong></li>`;
    html += `<li>Geniş ITAB &amp; Soğuma: <strong>${fmt(ev.hazWidthMm, 1)} mm</strong> • ${esc(ev.coolingRate.class)} (${fmt(ev.coolingRate.valueCPerSec, 1)} °C/s)</li>`;
    html += `<li>Sertlik: AM ${hs.baseHV ?? '—'} HV • Pik ${hs.peakHV ?? '—'} HV • Min ${hs.minHV ?? '—'} HV — ${esc(hs.annotationText || '')}</li>`;
  } else {
    const extraPower =
      m?.visualType === 'arc' && ev.voltage
        ? ` (U ≈ ${fmt(ev.voltage, 1)} V)`
        : ev.beamPowerKw
        ? ` (P ≈ ${fmt(ev.beamPowerKw, 2)} kW)`
        : ev.rswCurrentKa
        ? ` (I ≈ ${fmt(ev.rswCurrentKa, 1)} kA)`
        : '';
    html += `<li>Isı girdisi: <strong>${fmt(ev.heatInputKjMm, 2)} kJ/mm</strong>${extraPower}</li>`;
    html += `<li>Nüfuziyet: <strong>${fmt(p.depthMm, 2)} × ${fmt(p.widthMm, 2)} mm</strong> • D/G = ${p.aspectRatio}:1 • Profil: ${esc(p.profileShape)}</li>`;
    if (hs.isBilateral) {
      html += `<li>Asimetrik ITAB: <strong>Sol ${fmt(hs.leftHazWidthMm, 2)} mm</strong> | <strong>Sağ ${fmt(hs.rightHazWidthMm, 2)} mm</strong> • Soğuma: ${esc(ev.coolingRate.class)} (${fmt(ev.coolingRate.valueCPerSec, 1)} °C/s)</li>`;
      html += `<li>Baz Sertlik: <strong>${esc(hs.leftLabel || 'Sol')} ${hs.leftBaseHV} HV</strong> | <strong>${esc(hs.rightLabel || 'Sağ')} ${hs.rightBaseHV} HV</strong> • Pik ${hs.peakHV ?? '—'} HV • Min ${hs.minHV ?? '—'} HV</li>`;
    } else {
      html += `<li>ITAB genişliği: <strong>${fmt(ev.hazWidthMm, 2)} mm</strong> • Soğuma: ${esc(ev.coolingRate.class)} (${fmt(ev.coolingRate.valueCPerSec, 1)} °C/s)</li>`;
      html += `<li>Sertlik: AM ${hs.baseHV ?? '—'} HV • Pik ${hs.peakHV ?? '—'} HV • Min ${hs.minHV ?? '—'} HV — ${esc(hs.annotationText || '')}</li>`;
    }
    if (ev.dilutionPct != null) {
      html += `<li>Seyrelme (Schaeffler–Bystram): <strong>%${fmt(ev.dilutionPct, 1)}</strong> — ${esc(ev.schaefflerZone || '')}</li>`;
    }
    if (ev.consumableInfo) {
      html += `<li>Sarf Malzeme: <strong>${esc(ev.consumableInfo.name)}</strong></li>`;
    }
    if (ev.tungstenInfo) {
      const ti = ev.tungstenInfo;
      const wWarn = ti.isMelting ? ' — <strong style="color:#f87171">UÇ ERİMESİ / W KALINTISI!</strong>' : '';
      html += `<li>Tungsten Elektrot: <strong>${esc(ti.shortName)}${ti.isAuto ? ' (Oto)' : ''}</strong>${wWarn}</li>`;
    }
  }
  if (ev.pwhtInfo && ev.params?.pwht && ev.params.pwht !== 'NONE') {
    html += `<li>PWHT (Isıl İşlem): <strong>${esc(ev.pwhtInfo.name)}</strong> — ${esc(ev.pwhtInfo.note || '')}</li>`;
  }
  html += `<li>Distorsiyon: <strong>${esc(ev.distortionLevel)}</strong> • Kalite skoru: <strong>${ev.qualityScore}/100</strong></li>`;
  html += '</ul>';
  if (ev.defects && ev.defects.length) {
    html += ev.defects
      .map(
        (d) =>
          `<div class="analysis-defect-item${d.severity === 'critical' ? '' : ' warning'}"><strong>${d.severity === 'critical' ? '⛔' : '⚠'} ${esc(d.title)}</strong><span> ${esc(d.explanation)}</span></div>`
      )
      .join('');
  } else {
    html += `<div class="analysis-ok-box">✓ Hatasız birleştirme öngörülüyor — ${esc(hs.behaviorLabel || '')}</div>`;
  }
  els.analysis.innerHTML = html;
  els.behaviorPill.textContent = hs.behaviorLabel || '—';
}

// ---------------------------------------------------------------------------
// 2B Grafik A/B Referans Karşılaştırma
// ---------------------------------------------------------------------------
function buildRefALabel(ev) {
  const mat = MATERIALS[ev.params.material];
  const matShort = mat ? mat.shortName : ev.params.material;
  const methTag = ev.params.method === 'MIG_MAG'
    ? (ev.effectiveMethodLabel.startsWith('MIG') ? 'MIG' : 'MAG')
    : ev.params.method;
  const pwhtTag = ev.params.pwht && ev.params.pwht !== 'NONE'
    ? ` • ${PWHT_OPTIONS[ev.params.pwht]?.shortName || ev.params.pwht}`
    : '';
  if (ev.isSolidState || ev.isElectroslag) {
    return `Ref A: ${methTag} • ${matShort}${pwhtTag}`;
  }
  const preheatTag = ev.params.preheat > 0 ? `${ev.params.preheat}°C` : '0°C';
  return `Ref A: ${methTag} • ${matShort} • ${preheatTag}${pwhtTag}`;
}

function fmtSigned(val, digits = 1) {
  if (!Number.isFinite(val)) return '—';
  const rounded = Number(val.toFixed(digits));
  if (Math.abs(rounded) < Math.pow(10, -digits) * 0.5) return `${(0).toFixed(digits)}`;
  return `${rounded > 0 ? '+' : ''}${rounded.toFixed(digits)}`;
}

function renderAbBadge() {
  if (!els.chartAbBadge) return;
  const ref = state.refA;
  const cur = state.ev;
  if (!ref || !cur) {
    els.chartAbBadge.classList.add('hidden');
    els.chartAbBadge.innerHTML = '';
    if (els.btnClearRefA) els.btnClearRefA.disabled = true;
    if (els.btnPinRefA) els.btnPinRefA.classList.remove('active');
    return;
  }
  if (els.btnClearRefA) els.btnClearRefA.disabled = false;
  if (els.btnPinRefA) els.btnPinRefA.classList.add('active');
  els.chartAbBadge.classList.remove('hidden');

  const dPeak = (cur.hardnessSummary?.peakHV ?? 0) - (ref.hardnessSummary?.peakHV ?? 0);
  const dMin = (cur.hardnessSummary?.minHV ?? 0) - (ref.hardnessSummary?.minHV ?? 0);
  const dHaz = (cur.hazWidthMm ?? 0) - (ref.hazWidthMm ?? 0);
  const isSoftMat = ['AL_2024_T6', 'COLD_WORKED_METAL', 'ASYM_COLD_WORKED'].includes(cur.params?.material);
  const hvDeltaVal = isSoftMat ? dMin : dPeak;
  const hvDeltaLbl = isSoftMat ? 'Δ Min' : 'Δ Pik';
  const hvCls = isSoftMat
    ? (dMin > 0.5 ? 'delta-down' : dMin < -0.5 ? 'delta-up' : '')
    : (dPeak < -0.5 ? 'delta-down' : dPeak > 0.5 ? 'delta-up' : '');
  const hazCls = dHaz < -0.05 ? 'delta-down' : dHaz > 0.05 ? 'delta-up' : '';

  els.chartAbBadge.innerHTML =
    `<span class="ab-ref-tag" title="${esc(ref.fullLabel)}"><span class="ab-dash-swatch"></span>${esc(ref.label)} <span class="ab-solid-swatch"></span>B</span>` +
    `<span class="ab-deltas" title="Δ Pik: ${fmtSigned(dPeak, 1)} HV • Δ Min: ${fmtSigned(dMin, 1)} HV">` +
    `<span class="ab-delta-pill ${hvCls}">${hvDeltaLbl}: ${fmtSigned(hvDeltaVal, 1)} HV</span>` +
    `<span class="ab-delta-pill ${hazCls}">Δ ITAB: ${fmtSigned(dHaz, 2)} mm</span>` +
    `</span>`;
}

function pinRefA(sourceEv = null, customLabel = null, isExamCompare = false) {
  const ev = sourceEv && sourceEv.hardnessProfile ? sourceEv : state.ev;
  if (!ev) return;
  if (els.drawer.classList.contains('collapsed')) toggleDrawer(true);
  const lbl = customLabel || buildRefALabel(ev);
  state.refA = {
    label: lbl,
    fullLabel: `${lbl} • ${ev.effectiveMethodLabel} • E = ${ev.heatInputKjMm} kJ/mm`,
    isExamCompare: Boolean(isExamCompare),
    params: { ...ev.params },
    hazWidthMm: ev.hazWidthMm,
    zones: { ...ev.zones },
    hardnessSummary: { ...ev.hardnessSummary },
    hardnessProfile: (ev.hardnessProfile || []).map((pt) => ({ ...pt }))
  };
  renderAbBadge();
  requestAnimationFrame(redrawChart);
}

function clearRefA() {
  state.refA = null;
  renderAbBadge();
  requestAnimationFrame(redrawChart);
}

function redrawChart() {
  if (!state.ev || !els.chart) return;
  try {
    renderAbBadge();
    drawHardnessChart(els.chart, state.ev, state.refA);
  } catch (e) {
    console.error('[Grafik]', e);
  }
}

// ---------------------------------------------------------------------------
// Ana güncelleme döngüsü (her parametre değişikliği)
// ---------------------------------------------------------------------------
let updatePending = false;
function scheduleUpdate() {
  if (updatePending) return;
  updatePending = true;
  requestAnimationFrame(() => {
    updatePending = false;
    update();
  });
}

function renderThermalLegendMeta(ev) {
  if (!ev) return;
  const sc = computeThermalScale(ev);
  if (els.telPeak) {
    els.telPeak.textContent = `${sc.tMax} °C`;
  }
  if (els.thermalLegend) {
    els.thermalLegend.dataset.tmax = String(sc.tMax);
    els.thermalLegend.dataset.mode = sc.mode;
  }
  if (els.thermalTicks?.length === 5) {
    const span = Math.max(10, sc.tMax - sc.tAmb);
    const roundTick = (v) => (span < 100 ? Math.round(v) : Math.round(v / 10) * 10);
    const vals = [
      `${sc.tMax} °C`,
      `${roundTick(sc.tAmb + span * 0.75)}`,
      `${roundTick(sc.tAmb + span * 0.50)}`,
      `${roundTick(sc.tAmb + span * 0.25)}`,
      `${sc.tAmb} °C`
    ];
    els.thermalTicks.forEach((el, idx) => {
      if (el) el.textContent = vals[idx];
    });
  }
  if (!els.thermalLegendMeta) return;
  if (ev.params?.method === 'CW') {
    els.thermalLegendMeta.textContent = `Oda Sıc. • E ≈ 0 (ITAB Yok)`;
  } else if (ev.params?.method === 'USW') {
    els.thermalLegendMeta.textContent = `Ultrasonik ~${sc.tMax} °C • ITAB Yok`;
  } else if (ev.params?.method === 'ESW') {
    els.thermalLegendMeta.textContent = `Cüruf ~${sc.tMax} °C • h=${ev.params.preheat} mm`;
  } else if (ev.params?.method === 'TW') {
    els.thermalLegendMeta.textContent = `Termit ~${sc.tMax} °C • T_ön: ${ev.params.preheat} °C`;
  } else if (ev.isSolidState) {
    els.thermalLegendMeta.textContent = `Katı Hal • < ${sc.tm} °C`;
  } else if (sc.keyhole) {
    els.thermalLegendMeta.textContent = `Keyhole • T_ön: ${ev.params.preheat} °C`;
  } else {
    els.thermalLegendMeta.textContent = `E: ${fmt(ev.heatInputKjMm, 2)} kJ/mm • T_ön: ${ev.params.preheat} °C`;
  }
}

function update() {
  const p = readParams();
  renderReadouts(p);
  const ev = evaluateWeld(p);
  state.ev = ev;
  renderHints(p, ev);
  const key = keyOf(p);
  const sameAsWeld = key === state.lastWeldKey || state.mode === 'detective';
  renderTelemetry(ev, sameAsWeld ? 'result' : 'preview');
  renderAnalysis(ev);
  redrawChart();
  microscope.updateEvaluation(ev);
  ndt.updateEvaluation(ev);
  metallurgy.updateEvaluation(ev);
  mechtest.updateEvaluation(ev);
  renderThermalLegendMeta(ev);
  if (scene && key !== state.lastConfigKey) {
    stressTest.reset();
    manualWeld.hideScoreCard();
    if (state.mode === 'detective') {
      scene.showCompletedWeld(ev);
      state.lastConfigKey = key;
      state.lastWeldKey = key;
      els.progressFill.style.width = '100%';
    } else {
      scene.updateConfig(ev);
      state.lastConfigKey = key;
      state.lastWeldKey = null;
      els.progressFill.style.width = '0%';
      els.phaseLabel.textContent = state.section
        ? 'Önizleme — öngörülen enine kesit gösteriliyor. Kaynağı başlatarak canlı dikişi oluşturun.'
        : 'Hazır — parametreler 3B önizlemeye uygulandı. ▶ Kaynağı Başlat';
    }
  }
  syncSlagUi();
  syncStressUi();
  syncWeldControlUi();
  syncContextControls();
}

// ---------------------------------------------------------------------------
// Kaynak akışı
// ---------------------------------------------------------------------------
function setWelding(on) {
  state.welding = on;
  const lockMat = state.mode === 'exam' || state.mode === 'detective';
  [
    els.selMethod, els.selShielding, els.selConsumable, els.selTungsten, els.selPwht, els.slCurrent, els.slSpeed, els.slPreheat,
    els.selectCase, els.btnPrevCase, els.btnNextCase, els.btnEvaluate, els.btnCompareIdeal, els.btnResetProgress,
    els.selectDetCase, els.btnPrevDet, els.btnNextDet, els.btnSubmitDet,
    els.btnModeLab, els.btnModeExam, els.btnModeDetective, els.btnResetParams
  ].forEach((el) => { if (el) el.disabled = on; });
  els.selMaterial.disabled = on || lockMat;
  refreshPolarityField(METHODS[els.selMethod.value] || METHODS.SMAW);
  els.btnStart.textContent = on
    ? '■ Kaynağı Durdur'
    : (state.mode === 'detective'
        ? '▶ Numune Kaynağını Tekrar İzle'
        : state.controlMode === 'manual'
        ? '🥽 Maskeyi İndir & Manuel Kaynat'
        : '▶ Kaynağı Başlat / Tekrarla');
  els.btnStart.classList.toggle('active', on);
  if (els.btnMiniStart) {
    els.btnMiniStart.textContent = on ? '■ Durdur' : (state.controlMode === 'manual' && state.mode !== 'detective' ? '🥽 Usta' : '▶ Başlat');
    els.btnMiniStart.classList.toggle('active', on);
  }
  if (els.btnCtrlAuto) els.btnCtrlAuto.disabled = on;
  if (els.btnCtrlManual) els.btnCtrlManual.disabled = on;
  syncSlagUi();
  syncStressUi();
}

async function runWeld({ forceAuto = false } = {}) {
  if (state.welding || manualWeld.active) return null;
  dismissOnboarding();
  stressTest.reset();
  manualWeld.hideScoreCard();
  const p = readParams();
  const baseEv = evaluateWeld(p);

  // FAZ 1: "Usta Eli" Manuel Mod Akışı
  if (!forceAuto && state.controlMode === 'manual' && state.mode !== 'detective') {
    if (!manualWeld.isManualMethod(p.method)) {
      const mRes = await manualWeld.promptMachineCycle(baseEv, () => runWeld({ forceAuto: true }));
      return mRes?.cancelled ? null : (mRes?.ev || state.ev);
    }
    state.ev = baseEv;
    const key = keyOf(p);
    state.lastConfigKey = key;
    setWelding(true);
    els.progressFill.style.width = '0%';
    let mRes = { cancelled: true };
    try {
      mRes = await manualWeld.startSession(baseEv, (prog, label) => {
        els.progressFill.style.width = `${(prog * 100).toFixed(1)}%`;
        if (label) els.phaseLabel.textContent = label;
      });
    } finally {
      setWelding(false);
    }
    if (mRes?.cancelled || !mRes?.ev) {
      els.phaseLabel.textContent = 'Manuel kaynak iptal edildi — maske kaldırıldı.';
      renderTelemetry(baseEv, 'preview');
      syncStressUi();
      return null;
    }
    state.ev = mRes.ev;
    state.lastWeldKey = key;
    els.progressFill.style.width = '100%';
    renderTelemetry(state.ev, 'result');
    renderAnalysis(state.ev);
    redrawChart();
    microscope.updateEvaluation(state.ev);
    ndt.updateEvaluation(state.ev);
    metallurgy.updateEvaluation(state.ev);
    mechtest.updateEvaluation(state.ev);
    renderThermalLegendMeta(state.ev);
    syncSlagUi();
    syncStressUi();
    return state.ev;
  }

  const ev = baseEv;
  state.ev = ev;
  const key = keyOf(p);
  renderTelemetry(ev, 'welding');
  renderAnalysis(ev);
  redrawChart();
  microscope.updateEvaluation(ev);
  ndt.updateEvaluation(ev);
  metallurgy.updateEvaluation(ev);
  mechtest.updateEvaluation(ev);
  renderThermalLegendMeta(ev);
  setWelding(true);
  els.progressFill.style.width = '0%';
  let res = { cancelled: false };
  try {
    audio.start(ev);
    if (scene) {
      state.lastConfigKey = key;
      res = await scene.startWeld(ev, (prog, label) => {
        els.progressFill.style.width = `${(prog * 100).toFixed(1)}%`;
        if (label) els.phaseLabel.textContent = label;
        audio.updateProgress(prog, label);
      });
    } else {
      els.progressFill.style.width = '100%';
    }
  } catch (err) {
    console.error('[Kaynak Animasyonu]', err);
    res = { cancelled: true, error: err };
  } finally {
    audio.stop();
    setWelding(false);
  }
  if (res.cancelled) {
    els.phaseLabel.textContent = 'Kaynak durduruldu — parametreleri düzenleyip yeniden başlatabilirsiniz.';
    renderTelemetry(ev, 'preview');
    return null;
  }
  state.lastWeldKey = key;
  renderTelemetry(ev, 'result');
  syncSlagUi();
  syncStressUi();
  return ev;
}

async function onStartWeld() {
  audio.unlock();
  if (manualWeld.active) {
    manualWeld.cancelSession();
    return;
  }
  if (state.welding) {
    audio.stop();
    scene?.cancelWeld();
    return;
  }
  if (state.mode === 'exam') {
    await runExamAttempt(true);
    return;
  }
  const ev = await runWeld();
  if (!ev) return;
  if (state.mode === 'detective') {
    els.phaseLabel.textContent = `Arıza Vakası ${currentDetectiveCase().number} tekrar izlendi — Kesit, Mikroskop ve NDT araçlarıyla teşhisinizi tamamlayın.`;
    return;
  }
  const n = ev.defects.length;
  if (n) {
    const titles = ev.defects.map((d) => d.title).join(' • ');
    els.phaseLabel.textContent = `Kaynak tamamlandı — ${n} hata tespit edildi: ${titles}. ◫ Kesiti Aç veya 📡 NDT ile inceleyin.`;
    if (els.drawer.classList.contains('collapsed')) toggleDrawer(true);
    els.btnSection.classList.add('attention');
    setTimeout(() => els.btnSection.classList.remove('attention'), 4000);
    if (state.section) scene?.setSectionMode(true);
  } else {
    els.phaseLabel.textContent = `Kaynak tamamlandı — hatasız dikiş (Kalite ${ev.qualityScore}/100). Kesit, Mikroskop veya NDT ile inceleyebilirsiniz.`;
  }
}

// ---------------------------------------------------------------------------
// Sınav vaka modu
// ---------------------------------------------------------------------------
function overallStats() {
  const vals = EXAM_CASES.map((c) => state.examResults[c.id]?.best).filter((v) => Number.isFinite(v));
  const sum = vals.reduce((a, b) => a + b, 0);
  return {
    done: vals.length,
    sum,
    avg: vals.length ? Math.round(sum / vals.length) : 0,
    passed: vals.filter((v) => v >= 70).length
  };
}

function renderCaseMeta() {
  const c = currentCase();
  const st = overallStats();
  const mat = MATERIALS[c.material];
  const chip = (t, cls = '') => `<span class="meta-chip ${cls}">${esc(t)}</span>`;
  const r = state.examResults[c.id];
  els.caseMeta.innerHTML = [
    chip(`Vaka ${c.number}/${EXAM_CASES.length}`, 'strong'),
    chip(`Zorluk: ${c.difficulty}`),
    chip(c.category),
    chip(`${mat ? mat.shortName : c.material} • ${c.thicknessMm} mm • ${c.jointType}`),
    r ? chip(`En iyi: ${r.best}/100 (${r.grade})`, r.best >= 70 ? 'ok' : 'fail') : chip('Henüz denenmedi'),
    chip(`Genel skor: ${st.sum}/${EXAM_CASES.length * 100} • ${st.done}/${EXAM_CASES.length} vaka • Ort. ${st.avg} • Geçilen ${st.passed}`, 'overall')
  ].join('');
}

function loadCase(index) {
  if (state.welding) return;
  const n = EXAM_CASES.length;
  state.caseIndex = ((index % n) + n) % n;
  const c = currentCase();
  els.selectCase.value = String(state.caseIndex);
  els.caseTitle.textContent = `Vaka ${c.number}: ${c.title}`;
  els.caseBrief.textContent = c.brief;
  els.caseConstraints.innerHTML = (c.constraints || []).map((t) => `<li>${esc(t)}</li>`).join('');
  els.scoreBox.classList.add('hidden');
  renderCaseMeta();
  if (state.refA?.isExamCompare) {
    state.refA = null;
  }
  applyParamsToForm({ ...c.initialParams, material: c.material });
  els.selMaterial.value = c.material;
  els.selMaterial.disabled = true;
  state.lastConfigKey = null;
  state.lastWeldKey = null;
  state.lastExamAttemptEv = null;
  update();
  els.phaseLabel.textContent = `Vaka ${c.number} yüklendi — parametreleri seçip ▶ Kaynağı Başlat veya "Vakayı Değerlendir" ile puanlayın.`;
}

function renderScore(res, ev) {
  els.scoreBox.classList.remove('hidden');
  els.scoreValue.textContent = `${res.totalScore} / 100`;
  els.scoreGrade.textContent = res.grade;
  els.scoreGrade.classList.toggle('fail', !res.passed);
  els.rubricList.innerHTML = (res.rubric || [])
    .map(
      (r) =>
        `<div class="rubric-item ${esc(r.status)}"><div class="rubric-head"><span>${esc(r.criterion)}</span><strong>${r.earned}/${r.max}</strong></div><p>${esc(r.note)}</p></div>`
    )
    .join('');
  const defects = ev.defects.length
    ? `<div class="feedback-defects">${ev.defects
        .map((d) => `<span class="defect-pill ${d.severity === 'critical' ? 'critical' : 'warning'}">${esc(d.title)}</span>`)
        .join(' ')}</div>`
    : '<div class="feedback-defects"><span class="defect-pill ok">Hatasız kesit</span></div>';
  const st = overallStats();
  els.feedback.innerHTML =
    defects +
    `<div class="feedback-body">${esc(res.feedback).replace(/\n/g, '<br>')}</div>` +
    `<div class="feedback-overall">Genel ilerleme: <strong>${st.sum}/${EXAM_CASES.length * 100}</strong> • ${st.done}/${EXAM_CASES.length} vaka denendi • Ortalama ${st.avg} • ${st.passed} vaka geçildi</div>`;
  els.scoreBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

async function runExamAttempt(forceWeld = false) {
  if (state.welding) return;
  const c = currentCase();
  const p = readParams();
  let ev;
  if (!forceWeld && state.lastWeldKey === keyOf(p) && state.ev) {
    ev = state.ev;
  } else {
    els.scoreBox.classList.add('hidden');
    ev = await runWeld();
    if (!ev) return;
  }
  state.lastExamAttemptEv = ev;
  // Bitişte otomatik 3B kesit kamerası
  setSection(true);
  setCamera('section');
  let res;
  try {
    res = c.score(p, ev);
  } catch (e) {
    console.error('[Sınav puanlama]', e);
    return;
  }
  const prev = state.examResults[c.id];
  state.examResults[c.id] = {
    best: Math.max(prev?.best ?? 0, res.totalScore),
    last: res.totalScore,
    grade: prev && prev.best > res.totalScore ? prev.grade : res.grade,
    attempts: (prev?.attempts || 0) + 1
  };
  saveResults();
  els.selectCaseFill();
  renderCaseMeta();
  renderScore(res, ev);
  els.phaseLabel.textContent = `Vaka ${c.number} değerlendirildi: ${res.totalScore}/100 (${res.grade}) — ${res.passed ? 'BAŞARILI' : 'YETERSİZ'}. Kesitte hata işaretlerini inceleyin.`;
  if (els.drawer.classList.contains('collapsed')) toggleDrawer(true);
}

function compareWithIdealCaseSolution() {
  if (state.welding || state.mode !== 'exam') return null;
  const c = currentCase();
  const studentEv = state.lastExamAttemptEv || state.ev;
  const idealParams = getIdealParamsForCase(c);
  if (!studentEv || !idealParams) return null;

  pinRefA(studentEv, `Ref A: Öğrenci (Vaka ${c.number})`, true);
  applyParamsToForm({ ...idealParams, material: c.material });
  els.selMaterial.value = c.material;
  els.selMaterial.disabled = true;
  state.lastConfigKey = null;
  update();
  if (!state.section) {
    setSection(true);
    setCamera('section');
  }
  if (els.drawer.classList.contains('collapsed')) toggleDrawer(true);
  els.phaseLabel.textContent =
    `Vaka ${c.number} A/B Kıyaslama: Kesikli mor eğri (Ref A) sizin denemeniz, parlak eğri (B) vakanın 100/100 ideal çözümü.`;
  return { refA: state.refA, idealEv: state.ev };
}

function resetExamProgress() {
  if (state.welding) return;
  state.examResults = {};
  state.detectiveResults = {};
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(DETECTIVE_STORAGE_KEY);
  } catch (_) { /* yoksay */ }
  els.selectCaseFill?.();
  els.selectDetCaseFill?.();
  renderCaseMeta();
  renderDetectiveMeta();
  els.scoreBox?.classList.add('hidden');
  els.phaseLabel.textContent = 'Kayıtlı sınav ve arıza dedektifi ilerlemesi sıfırlandı.';
}

// ---------------------------------------------------------------------------
// 3. Oyun Modu: Arıza Dedektifi (Adli Metalurji — 8 Vaka)
// ---------------------------------------------------------------------------
function detectiveStats() {
  const vals = DETECTIVE_CASES.map((c) => state.detectiveResults[c.id]?.best).filter((v) => Number.isFinite(v));
  const sum = vals.reduce((a, b) => a + b, 0);
  const solved = vals.filter((v) => v === 100).length;
  return { done: vals.length, sum, max: DETECTIVE_CASES.length * 100, solved };
}

function renderDetectiveMeta() {
  const c = currentDetectiveCase();
  const st = detectiveStats();
  const r = state.detectiveResults[c.id];
  if (els.detOverallScore) els.detOverallScore.textContent = `${st.sum} / ${st.max}`;
  const chip = (t, cls = '') => `<span class="meta-chip ${cls}">${esc(t)}</span>`;
  if (els.detMeta) {
    els.detMeta.innerHTML = [
      chip(`Adli Vaka ${c.number}/${DETECTIVE_CASES.length}`, 'strong'),
      chip(c.sector),
      r ? chip(`En iyi: ${r.best}/100`, r.best === 100 ? 'ok' : 'fail') : chip('İnceleniyor'),
      chip(`İpucu Araçlar: ${c.hintTools}`, 'overall')
    ].join('');
  }
}

function renderDetectiveOptionList(container, options, selectedIdx, type) {
  if (!container) return;
  const letters = ['A', 'B', 'C', 'D'];
  container.innerHTML = '';
  options.forEach((text, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'det-opt' + (selectedIdx === idx ? ' selected' : '');
    btn.dataset.index = String(idx);
    btn.innerHTML = `<span class="det-opt-key">${letters[idx]})</span><span>${esc(text)}</span>`;
    btn.addEventListener('click', () => {
      if (type === 'cause') state.detectiveSelCause = idx;
      else state.detectiveSelFix = idx;
      container.querySelectorAll('.det-opt').forEach((b) => {
        b.classList.remove('correct', 'wrong');
        b.classList.toggle('selected', Number(b.dataset.index) === idx);
      });
    });
    container.appendChild(btn);
  });
}

function loadDetectiveCase(index) {
  if (state.welding) return;
  const n = DETECTIVE_CASES.length;
  state.detectiveIndex = ((index % n) + n) % n;
  state.detectiveSelCause = null;
  state.detectiveSelFix = null;

  const c = currentDetectiveCase();
  const sp = c.specimenParams;
  const mat = MATERIALS[sp.material];
  const meth = METHODS[sp.method];
  const pol = POLARITIES[sp.polarity];
  const sh = SHIELDING[sp.shielding];

  if (els.selectDetCase) els.selectDetCase.value = String(state.detectiveIndex);
  if (els.detTitle) els.detTitle.textContent = `Vaka ${c.number}: ${c.title}`;
  if (els.detReport) els.detReport.textContent = c.fieldReport;
  if (els.detSpecimenBox) {
    const polPart = meth && meth.usesPolarity && pol
      ? ` • ${esc(pol.shortName)}`
      : '';
    let energyPart = `I=${sp.current} A`;
    if (sp.method === 'OAW') {
      const evPreview = evaluateWeld(sp);
      energyPart = `Alev Gücü=${sp.current} birim (E≈${fmt(evPreview.heatInputKjMm, 2)} kJ/mm)`;
    } else if (sp.method === 'EBW' || sp.method === 'LBW') {
      energyPart = `Huzme≈${fmt(sp.current * 0.025, 2)} kW`;
    } else if (sp.method === 'RSW') {
      energyPart = `I≈${fmt(sp.current * 0.06, 1)} kA`;
    } else if (sp.method === 'ESW') {
      energyPart = `I=${sp.current} A, v_dikey=${sp.speed} mm/s`;
    } else if (meth?.solidState && meth.controls) {
      energyPart = `${meth.controls.current.label}=${sp.current} ${meth.controls.current.unit}`;
    }
    els.detSpecimenBox.innerHTML =
      `<strong>NUMUNE KAYDI:</strong> ${esc(mat ? mat.shortName : sp.material)} (${sp.thickness} mm) • ` +
      `${esc(meth ? meth.shortName : sp.method)}${polPart} • ` +
      `${esc(sh ? sh.shortName : sp.shielding)} • ${esc(energyPart)}, v=${sp.speed} mm/s, T_ön=${sp.preheat} °C`;
  }

  renderDetectiveMeta();
  renderDetectiveOptionList(els.detCauseOptions, c.rootCauseOptions, null, 'cause');
  renderDetectiveOptionList(els.detFixOptions, c.fixOptions, null, 'fix');
  els.detResultBox?.classList.add('hidden');

  applyParamsToForm(sp);
  state.lastConfigKey = null;
  state.lastWeldKey = null;
  update();

  if (els.drawer.classList.contains('collapsed')) toggleDrawer(true);
  els.phaseLabel.textContent = `Arıza Dedektifi Vaka ${c.number}/${n} sahneye yüklendi — 3B Kesit, Sertlik Grafiği, Mikroskop ve NDT (RT/UT) ile inceleyip teşhis koyun.`;
}

function submitDetectiveCase(overrideCause = null, overrideFix = null) {
  const c = currentDetectiveCase();
  if (overrideCause !== null) state.detectiveSelCause = overrideCause;
  if (overrideFix !== null) state.detectiveSelFix = overrideFix;

  if (state.detectiveSelCause === null || state.detectiveSelFix === null) {
    if (els.detResultBox) {
      els.detResultBox.classList.remove('hidden');
      if (els.detScoreValue) els.detScoreValue.textContent = 'Eksik Seçim';
      if (els.detVerdictBadge) {
        els.detVerdictBadge.textContent = '!';
        els.detVerdictBadge.classList.add('fail');
      }
      if (els.detStageVerdicts) {
        els.detStageVerdicts.innerHTML =
          '<div class="det-verdict-row fail">Lütfen hem (A) Kök Neden hem (B) Düzeltme Çözümü için birer şık seçin.</div>';
      }
      if (els.detExplanation) els.detExplanation.innerHTML = '';
    }
    return null;
  }

  const okA = state.detectiveSelCause === c.correctCauseIndex;
  const okB = state.detectiveSelFix === c.correctFixIndex;
  const score = (okA ? 50 : 0) + (okB ? 50 : 0);

  // Şıkları görsel olarak işaretle
  const markOpts = (container, selectedIdx, correctIdx) => {
    container?.querySelectorAll('.det-opt').forEach((b) => {
      const i = Number(b.dataset.index);
      b.classList.remove('selected', 'correct', 'wrong');
      if (i === correctIdx) b.classList.add('correct');
      else if (i === selectedIdx && selectedIdx !== correctIdx) b.classList.add('wrong');
    });
  };
  markOpts(els.detCauseOptions, state.detectiveSelCause, c.correctCauseIndex);
  markOpts(els.detFixOptions, state.detectiveSelFix, c.correctFixIndex);

  const prev = state.detectiveResults[c.id];
  state.detectiveResults[c.id] = {
    best: Math.max(prev?.best ?? 0, score),
    last: score
  };
  saveDetectiveResults();
  els.selectDetCaseFill?.();
  renderDetectiveMeta();

  const st = detectiveStats();
  if (els.detResultBox) {
    els.detResultBox.classList.remove('hidden');
    if (els.detScoreValue) els.detScoreValue.textContent = `${score} / 100`;
    if (els.detVerdictBadge) {
      els.detVerdictBadge.textContent = score === 100 ? 'TAM TEŞHİS' : score === 50 ? 'KISMİ' : 'HATALI';
      els.detVerdictBadge.classList.toggle('fail', score < 100);
    }
    if (els.detStageVerdicts) {
      els.detStageVerdicts.innerHTML =
        `<div class="det-verdict-row${okA ? '' : ' fail'}">(A) Kök Neden: ${okA ? '✓ Doğru (+50 Puan)' : '✗ Yanlış (0/50)'}</div>` +
        `<div class="det-verdict-row${okB ? '' : ' fail'}">(B) Düzeltme Çözümü: ${okB ? '✓ Doğru (+50 Puan)' : '✗ Yanlış (0/50)'}</div>`;
    }
    if (els.detExplanation) {
      els.detExplanation.innerHTML =
        `<div class="feedback-body"><strong>Metalurjik Çözüm:</strong> ${esc(c.explanation)}</div>` +
        `<div class="feedback-overall">Toplam Dedektif Puanı: <strong>${st.sum} / ${st.max}</strong> • ${st.solved}/${DETECTIVE_CASES.length} tam teşhis</div>`;
    }
    els.detResultBox.scrollIntoView({ behavior: 'auto', block: 'end' });
  }
  return { score, okA, okB, totalScore: st.sum };
}

// ---------------------------------------------------------------------------
// Mod, kamera, kesit, termal, ses, alt panel
// ---------------------------------------------------------------------------
function setMode(mode) {
  if (state.welding || manualWeld.active || mode === state.mode) return;
  audio.stop();
  stressTest.reset();
  manualWeld.hideScoreCard();
  if (state.mode === 'lab') {
    state.labParams = readParams();
  }
  state.mode = mode;

  els.examPanel.classList.toggle('hidden', mode !== 'exam');
  els.detectivePanel?.classList.toggle('hidden', mode !== 'detective');
  els.paramsForm?.classList.toggle('hidden', mode === 'detective');

  els.btnModeLab.classList.toggle('active', mode === 'lab');
  els.btnModeExam.classList.toggle('active', mode === 'exam');
  els.btnModeDetective?.classList.toggle('active', mode === 'detective');

  if (mode === 'exam') {
    els.btnStart.textContent = '▶ Kaynağı Başlat / Tekrarla';
    loadCase(state.caseIndex);
  } else if (mode === 'detective') {
    els.btnStart.textContent = '▶ Numune Kaynağını Tekrar İzle';
    if (inspectorShift?.isShiftActive()) {
      inspectorShift.setTab('shift');
    } else {
      loadDetectiveCase(state.detectiveIndex);
    }
  } else {
    els.btnStart.textContent = '▶ Kaynağı Başlat / Tekrarla';
    els.selMaterial.disabled = false;
    if (state.labParams) applyParamsToForm(state.labParams);
    state.lastConfigKey = null;
    state.lastWeldKey = null;
    update();
  }
  syncModeChip();
  syncWeldControlUi();
  syncStressUi();
}

// ---------------------------------------------------------------------------
// v3.0 Arayüz Modu (Sade/Uzman), Açık/Koyu Tema, Menü & İlk Açılış Rehberi
// ---------------------------------------------------------------------------
function syncAdvancedSettings() {
  if (!els.advSettings) return;
  const ui = document.documentElement.dataset.ui || 'simple';
  els.advSettings.open = ui === 'expert' || state.mode === 'exam';
}

function syncContextControls() {
  const m = METHODS[els.selMethod.value] || METHODS.SMAW;
  els.btnChipSlag?.classList.toggle('is-ctx-hidden', !m.hasSlag);
  els.btnDistortion?.classList.toggle('is-ctx-hidden', Boolean(m.solidState || m.hideArcControls));
}

function setUiMode(mode) {
  const normalized = mode === 'expert' ? 'expert' : 'simple';
  document.documentElement.dataset.ui = normalized;
  if (els.btnUiSimple) {
    els.btnUiSimple.classList.toggle('active', normalized === 'simple');
    els.btnUiSimple.setAttribute('aria-pressed', String(normalized === 'simple'));
  }
  if (els.btnUiExpert) {
    els.btnUiExpert.classList.toggle('active', normalized === 'expert');
    els.btnUiExpert.setAttribute('aria-pressed', String(normalized === 'expert'));
  }
  safeSet(UI_MODE_KEY, normalized);
  syncAdvancedSettings();
  syncContextControls();
  scheduleViewportResize();
  return normalized;
}

function setTheme(theme) {
  const normalized = theme === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.theme = normalized;
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', normalized === 'light' ? '#f4f6f9' : '#0f1216');
  if (els.btnTheme) {
    if (normalized === 'dark') {
      els.btnTheme.innerHTML = '<span class="ico" aria-hidden="true">☀</span><span class="lbl">Açık</span>';
      els.btnTheme.setAttribute('aria-label', 'Açık temaya geç');
      els.btnTheme.title = 'Açık temaya geç (Projektör için)';
    } else {
      els.btnTheme.innerHTML = '<span class="ico" aria-hidden="true">☾</span><span class="lbl">Koyu</span>';
      els.btnTheme.setAttribute('aria-label', 'Koyu temaya geç');
      els.btnTheme.title = 'Koyu temaya geç';
    }
  }
  safeSet(THEME_KEY, normalized);
  redrawChart();
  return normalized;
}

function toggleLabMenu(force) {
  if (!els.labMenu || !els.btnLabMenu) return false;
  const isClosed = els.labMenu.classList.contains('hidden');
  const open = typeof force === 'boolean' ? force : isClosed;
  els.labMenu.classList.toggle('hidden', !open);
  els.btnLabMenu.setAttribute('aria-expanded', String(open));
  return open;
}

function syncModeChip() {
  document.documentElement.dataset.appMode = state.mode;
  if (els.modeChip && els.modeChipLabel) {
    if (state.mode === 'lab') {
      els.modeChip.classList.add('hidden');
    } else {
      els.modeChip.classList.remove('hidden');
      els.modeChipLabel.textContent = state.mode === 'exam' ? 'Sınav Vaka Modu' : 'Arıza Dedektifi';
    }
  }
  syncAdvancedSettings();
}

function dismissOnboarding() {
  if (!els.onboardStrip) return;
  els.onboardStrip.classList.add('hidden');
  safeSet(ONBOARD_KEY, '1');
}

function resetParams() {
  if (state.welding || manualWeld.active) return;
  stressTest.reset();
  manualWeld.hideScoreCard();
  if (state.mode === 'exam') {
    loadCase(state.caseIndex);
  } else if (state.mode === 'detective') {
    loadDetectiveCase(state.detectiveIndex);
  } else {
    applyMethod(els.selMethod.value, { resetDefaults: true });
    state.lastConfigKey = null;
    update();
  }
  setThermal(false);
  setSection(false);
  setCamera('overview');
}

function setCamera(name) {
  state.cam = name;
  Object.entries(els.camBtns).forEach(([k, b]) => b && b.classList.toggle('active', k === name));
  scene?.setCameraPreset(name);
}

function setSection(on) {
  if (on && stressTest.active) stressTest.reset();
  state.section = !!on;
  els.btnSection.classList.toggle('active', state.section);
  els.btnSection.setAttribute('aria-pressed', String(state.section));
  if (els.btnMiniSection) {
    els.btnMiniSection.classList.toggle('active', state.section);
    els.btnMiniSection.setAttribute('aria-pressed', String(state.section));
  }
  scene?.setSectionMode(state.section);
  microscope.setToolbarVisible(state.section || microscope.isOpen);
  syncSlagUi();
}

function syncDistortionUi() {
  const m = state.distortion || '1x';
  scene?.setDistortionMode?.(m);
  const btn = els.btnDistortion;
  if (!btn) return;
  btn.dataset.dist = m;
  if (m === '5x') {
    btn.textContent = '📐 Çarpılma: 5×';
    btn.title = '3B Açısal Çarpılma: 5× Öğretici Abartma — tıklayarak Kapalı (Kelepçeli) moduna geçin';
  } else if (m === 'off') {
    btn.textContent = '📐 Kapalı (Kelepçeli)';
    btn.title = '3B Açısal Çarpılma: Kapalı (Kelepçeli) — tıklayarak 1× Gerçekçi moduna geçin';
  } else {
    btn.textContent = '📐 Çarpılma: 1×';
    btn.title = '3B Açısal Çarpılma: 1× Gerçekçi — tıklayarak 5× Öğretici veya Kapalı (Kelepçeli) moduna geçin';
  }
}

function setDistortion(mode) {
  state.distortion = mode === '5x' || mode === 'off' ? mode : '1x';
  syncDistortionUi();
  return state.distortion;
}

function cycleDistortion() {
  const order = ['1x', '5x', 'off'];
  const next = order[(order.indexOf(state.distortion) + 1) % order.length];
  return setDistortion(next);
}

function syncSlagUi(status = null) {
  const btn = els.btnChipSlag;
  if (!btn) return;
  const st = status || scene?.getSlagStatus?.() || { hasSlag: false, canChip: false, remaining: 0, total: 10, broken: 0 };
  const ready = Boolean(st.canChip && !state.welding && !state.section);
  const cleared = Boolean(st.hasSlag && !ready && st.remaining === 0 && scene?.hasWeld);
  btn.disabled = !ready;
  btn.classList.toggle('ready', ready);
  btn.classList.toggle('cleared', cleared);
  if (ready) {
    btn.title = `Cüruf kabuğunu kırın (Kalan: ${st.remaining}/${st.total}) — butona basın veya 3B dikiş üstüne tıklayın`;
  } else if (cleared) {
    btn.title = 'Tüm cüruf segmentleri temizlendi — alttaki parlak metalik dikiş açığa çıktı';
  } else if (st.hasSlag && state.section) {
    btn.title = 'Cüruf kırmak için önce Canlı Kesit görünümünü kapatın';
  } else if (st.hasSlag) {
    btn.title = 'SMAW / FCAW / SAW kaynağı tamamlandıktan sonra cüruf kabuğu kırılabilir';
  } else {
    btn.title = 'Yalnızca cüruf oluşturan yöntemlerde (SMAW / FCAW / SAW) aktiftir';
  }
}

function chipSlag() {
  audio.unlock();
  const ok = scene?.startChipSlagWave?.() || false;
  syncSlagUi();
  return ok;
}

function syncMobileOrbitMode() {
  const isMobile = typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 900px)').matches;
  if (!isMobile) {
    scene?.setTouchOrbitEnabled?.(true);
    return;
  }
  const unlocked = Boolean(state.touchOrbitUnlocked);
  scene?.setTouchOrbitEnabled?.(unlocked);
  if (els.btnTouchOrbitLock) {
    els.btnTouchOrbitLock.textContent = unlocked ? '🔓 Döndür' : '🔒 Kaydırma';
    els.btnTouchOrbitLock.classList.toggle('active', unlocked);
    els.btnTouchOrbitLock.setAttribute('aria-pressed', String(unlocked));
    els.btnTouchOrbitLock.title = unlocked
      ? '3B sahne döndürme aktif — sayfa kaydırmak için kilitleyin'
      : 'Sayfa kaydırma açık (3B döndürme kilitli) — 3B döndürmek için dokunun';
  }
}

function toggleSection() {
  if (!state.section && isUnstampedShiftInspection()) {
    guardShiftToolAccess('destructive', () => {
      setSection(true);
      setCamera('section');
    });
    return;
  }
  const on = !state.section;
  setSection(on);
  if (on) setCamera('section');
  else if (state.cam === 'section') setCamera('overview');
}

function setThermal(on) {
  state.thermal = Boolean(on);
  scene?.setThermalMode(state.thermal);
  els.btnThermal?.classList.toggle('active', state.thermal);
  els.btnThermal?.setAttribute('aria-pressed', String(state.thermal));
  els.thermalLegend?.classList.toggle('hidden', !state.thermal);
  if (state.thermal && state.ev) renderThermalLegendMeta(state.ev);
}

function toggleThermal() {
  if (!state.thermal && isUnstampedShiftInspection()) {
    guardShiftToolAccess('wps_thermal', () => setThermal(true));
    return;
  }
  setThermal(!state.thermal);
}

function openMicroscopeInteractive(zone = 'cghaz') {
  if (isUnstampedShiftInspection() && !inspectorShift.currentPart()?.unlockedTools?.destructive) {
    guardShiftToolAccess('destructive', () => openMicroscopeInteractive(zone));
    return;
  }
  if (!state.section) {
    setSection(true);
    setCamera('section');
  }
  microscope.setToolbarVisible(true);
  microscope.open(zone);
}

function syncAudioUi() {
  if (!els.btnAudioToggle) return;
  const muted = audio.muted;
  els.btnAudioToggle.textContent = muted ? '🔇' : '🔊';
  els.btnAudioToggle.classList.toggle('muted', muted);
  els.btnAudioToggle.setAttribute('aria-pressed', String(!muted));
}

function isFullscreenSupported() {
  const doc = document;
  const root = doc.documentElement;
  if (!root) return false;
  const hasRequest =
    typeof root.requestFullscreen === 'function' ||
    typeof root.webkitRequestFullscreen === 'function';
  if (!hasRequest) return false;
  if (doc.fullscreenEnabled === false || doc.webkitFullscreenEnabled === false) return false;
  return true;
}

function getFullscreenElement() {
  return document.fullscreenElement || document.webkitFullscreenElement || null;
}

function syncFullscreenUi() {
  const btn = els.btnFullscreen;
  if (!btn) return;
  if (!isFullscreenSupported()) {
    btn.classList.add('hidden');
    return;
  }
  btn.classList.remove('hidden');
  const active = Boolean(getFullscreenElement());
  btn.classList.toggle('active', active);
  btn.setAttribute('aria-pressed', String(active));
  btn.innerHTML = active
    ? '<span class="ico" aria-hidden="true">✕</span><span class="lbl">Çık</span>'
    : '<span class="ico" aria-hidden="true">⛶</span><span class="lbl">Tam Ekran</span>';
  btn.title = active
    ? 'Tam ekrandan çık (Esc)'
    : 'Tam ekran moduna geç (tarayıcı çubuklarını gizle)';
}

let viewportResizeTimers = [];
function scheduleViewportResize() {
  const apply = () => {
    scene?.resize();
    redrawChart();
  };
  apply();
  requestAnimationFrame(apply);
  viewportResizeTimers.forEach((id) => clearTimeout(id));
  viewportResizeTimers = [
    setTimeout(apply, 100),
    setTimeout(apply, 280)
  ];
}

async function toggleFullscreen() {
  if (!isFullscreenSupported()) return false;
  const root = document.documentElement;
  try {
    if (getFullscreenElement()) {
      if (typeof document.exitFullscreen === 'function') {
        await document.exitFullscreen();
      } else if (typeof document.webkitExitFullscreen === 'function') {
        document.webkitExitFullscreen();
      }
    } else if (typeof root.requestFullscreen === 'function') {
      try {
        await root.requestFullscreen({ navigationUI: 'hide' });
      } catch (optErr) {
        if (!getFullscreenElement()) {
          await root.requestFullscreen();
        }
      }
    } else if (typeof root.webkitRequestFullscreen === 'function') {
      root.webkitRequestFullscreen();
    }
    syncFullscreenUi();
    scheduleViewportResize();
    return Boolean(getFullscreenElement());
  } catch (err) {
    syncFullscreenUi();
    return false;
  }
}

function toggleDrawer(forceOpen) {
  const collapsed = els.drawer.classList.contains('collapsed');
  const open = typeof forceOpen === 'boolean' ? forceOpen : collapsed;
  els.drawer.classList.toggle('collapsed', !open);
  els.btnDrawer.textContent = open ? 'Grafiği Gizle ▾' : 'Grafiği Göster ▴';
  els.btnDrawer.setAttribute('aria-expanded', String(open));
  const after = () => {
    scene?.resize();
    redrawChart();
  };
  requestAnimationFrame(after);
  setTimeout(after, 360);
}

// ---------------------------------------------------------------------------
// Olay bağlama
// ---------------------------------------------------------------------------
function bindEvents() {
  els.btnModeLab.addEventListener('click', () => setMode('lab'));
  els.btnModeExam.addEventListener('click', () => setMode('exam'));
  els.btnModeDetective?.addEventListener('click', () => setMode('detective'));
  els.btnUiSimple?.addEventListener('click', () => setUiMode('simple'));
  els.btnUiExpert?.addEventListener('click', () => setUiMode('expert'));
  els.btnTheme?.addEventListener('click', () => {
    setTheme(document.documentElement.dataset.theme === 'light' ? 'dark' : 'light');
  });
  els.btnLabMenu?.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleLabMenu();
  });
  els.labMenu?.addEventListener('click', (e) => {
    if (e.target.closest('button')) toggleLabMenu(false);
  });
  document.addEventListener('pointerdown', (e) => {
    if (els.labMenu && !els.labMenu.classList.contains('hidden') && els.labMenuWrap && !els.labMenuWrap.contains(e.target)) {
      toggleLabMenu(false);
    }
  });
  els.btnModeChipExit?.addEventListener('click', () => setMode('lab'));
  els.btnOnboardClose?.addEventListener('click', dismissOnboarding);
  els.btnResetParams?.addEventListener('click', resetParams);
  document.querySelectorAll('[data-proxy]').forEach((b) => {
    b.addEventListener('click', () => document.getElementById(b.dataset.proxy)?.click());
  });
  Object.entries(els.camBtns).forEach(([name, b]) =>
    b?.addEventListener('click', () => {
      if (name === 'section' && !state.section) setSection(true);
      setCamera(name);
    })
  );
  els.btnThermal?.addEventListener('click', toggleThermal);
  els.btnDistortion?.addEventListener('click', cycleDistortion);
  els.btnChipSlag?.addEventListener('click', chipSlag);
  els.btnStressTest?.addEventListener('click', () => runStressTest());
  els.btnCtrlAuto?.addEventListener('click', () => setWeldControlMode('auto'));
  els.btnCtrlManual?.addEventListener('click', () => setWeldControlMode('manual'));

  els.btnAudioToggle?.addEventListener('click', () => {
    audio.toggleMute();
    syncAudioUi();
  });
  els.sliderAudioVol?.addEventListener('input', () => {
    audio.unlock();
    audio.setVolume(Number(els.sliderAudioVol.value) / 100);
    syncAudioUi();
  });
  els.btnFullscreen?.addEventListener('click', () => {
    toggleFullscreen();
  });

  els.selMethod.addEventListener('change', () => {
    audio.stop();
    applyMethod(els.selMethod.value, { resetDefaults: state.mode === 'lab' });
    update();
  });
  els.selMaterial.addEventListener('change', () => {
    const mId = els.selMethod.value;
    if (mId === 'MIG_MAG' || mId === 'TIG' || mId === 'FCAW' || mId === 'SMAW') {
      rebuildConsumableSelect(mId, els.selMaterial.value, els.selShielding.value, { resetToDefault: true });
    }
    update();
  });
  els.selPolarity.addEventListener('change', () => update());
  els.selShielding.addEventListener('change', () => {
    if (els.selMethod.value === 'SMAW' && els.selConsumable) {
      const synced = getDefaultConsumable('SMAW', els.selMaterial.value, els.selShielding.value);
      if (synced) els.selConsumable.value = synced;
    }
    update();
  });
  els.selConsumable?.addEventListener('change', () => {
    if (els.selMethod.value === 'SMAW') {
      const c = CONSUMABLES[els.selConsumable.value];
      if (c?.shieldingId && SHIELDING[c.shieldingId]) {
        els.selShielding.value = c.shieldingId;
      }
    }
    update();
  });
  els.selTungsten?.addEventListener('change', () => update());
  els.selPwht?.addEventListener('change', () => update());
  [els.slCurrent, els.slSpeed, els.slPreheat].forEach((el) => {
    el.addEventListener('input', () => {
      renderReadouts(readParams());
      scheduleUpdate();
    });
  });

  els.btnStart.addEventListener('click', onStartWeld);
  els.btnSection.addEventListener('click', toggleSection);
  els.btnOpenScope?.addEventListener('click', () => {
    if (microscope.isOpen) microscope.close();
    else openMicroscopeInteractive('cghaz');
  });
  els.btnOpenNdt?.addEventListener('click', () => {
    if (ndt.isOpen) ndt.close();
    else guardShiftToolAccess('ndt', () => ndt.open());
  });
  els.btnOpenMetallurgy?.addEventListener('click', () => {
    if (metallurgy.isOpen) metallurgy.close();
    else guardShiftToolAccess('wps_thermal', () => metallurgy.open());
  });
  els.btnOpenMechtest?.addEventListener('click', () => {
    if (mechtest.isOpen) mechtest.close();
    else guardShiftToolAccess('destructive', () => mechtest.open());
  });
  els.btnTouchOrbitLock?.addEventListener('click', () => {
    state.touchOrbitUnlocked = !state.touchOrbitUnlocked;
    syncMobileOrbitMode();
  });
  els.btnMiniStart?.addEventListener('click', () => {
    if (!state.welding) {
      els.viewportArea?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    onStartWeld();
  });
  els.btnMiniSection?.addEventListener('click', () => {
    toggleSection();
    if (state.section) {
      els.viewportArea?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
  els.btnMiniScope?.addEventListener('click', () => {
    if (microscope.isOpen) {
      microscope.close();
    } else {
      openMicroscopeInteractive('cghaz');
      requestAnimationFrame(() => {
        els.scopePanel?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    }
  });
  els.btnMiniNdt?.addEventListener('click', () => {
    if (ndt.isOpen) ndt.close();
    else guardShiftToolAccess('ndt', () => ndt.open());
  });
  els.btnMiniDiagram?.addEventListener('click', () => {
    if (metallurgy.isOpen) metallurgy.close();
    else guardShiftToolAccess('wps_thermal', () => metallurgy.open());
  });
  if (typeof window.matchMedia === 'function') {
    const mqMobile = window.matchMedia('(max-width: 900px)');
    const onMqChange = () => {
      state.touchOrbitUnlocked = false;
      syncMobileOrbitMode();
      scene?.resize();
    };
    if (mqMobile.addEventListener) mqMobile.addEventListener('change', onMqChange);
    else if (mqMobile.addListener) mqMobile.addListener(onMqChange);
  }
  els.btnDrawer.addEventListener('click', () => toggleDrawer());
  els.btnPinRefA?.addEventListener('click', () => pinRefA());
  els.btnClearRefA?.addEventListener('click', clearRefA);
  els.drawer.addEventListener('transitionend', () => {
    scene?.resize();
    redrawChart();
  });

  els.btnPrevCase.addEventListener('click', () => loadCase(state.caseIndex - 1));
  els.btnNextCase.addEventListener('click', () => loadCase(state.caseIndex + 1));
  els.selectCase.addEventListener('change', () => loadCase(Number(els.selectCase.value)));
  els.btnEvaluate.addEventListener('click', () => runExamAttempt(false));
  els.btnCompareIdeal?.addEventListener('click', compareWithIdealCaseSolution);
  els.btnResetProgress?.addEventListener('click', resetExamProgress);

  // Arıza Dedektifi olayları
  els.btnPrevDet?.addEventListener('click', () => loadDetectiveCase(state.detectiveIndex - 1));
  els.btnNextDet?.addEventListener('click', () => loadDetectiveCase(state.detectiveIndex + 1));
  els.selectDetCase?.addEventListener('change', () => loadDetectiveCase(Number(els.selectDetCase.value)));
  els.btnSubmitDet?.addEventListener('click', () => submitDetectiveCase());
  els.btnDetSection?.addEventListener('click', toggleSection);
  els.btnDetScope?.addEventListener('click', () => openMicroscopeInteractive('cghaz'));
  els.btnDetNdt?.addEventListener('click', () => ndt.open());
  els.btnDetThermal?.addEventListener('click', toggleThermal);
  els.btnDetMetallurgy?.addEventListener('click', () => metallurgy.open());
  els.btnDetMechtest?.addEventListener('click', () => mechtest.open());

  // 2B Sertlik Grafiği ↔ 3B Canlı Kesit Probu ↔ Sanal Mikroskop Senkronu
  bindHardnessChartInteractions(els.chart, {
    onHover: (sample) => {
      scene?.setSectionProbe(sample);
    },
    onLeave: () => {
      scene?.setSectionProbe(null);
    },
    onClick: (sample) => {
      if (sample?.microscopeZone) {
        openMicroscopeInteractive(sample.microscopeZone);
      }
    }
  });

  // Grafik ve 3B sahne yeniden boyutlandırma (tam ekran & yön değişikliği dahil)
  const wrap = els.chart?.parentElement;
  if (wrap && 'ResizeObserver' in window) {
    let raf = 0;
    new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(redrawChart);
    }).observe(wrap);
  }
  const onViewportChange = () => {
    syncFullscreenUi();
    scheduleViewportResize();
  };
  window.addEventListener('resize', () => {
    requestAnimationFrame(() => {
      scene?.resize();
      redrawChart();
    });
  });
  document.addEventListener('fullscreenchange', onViewportChange);
  document.addEventListener('webkitfullscreenchange', onViewportChange);
  window.addEventListener('orientationchange', onViewportChange);
  window.visualViewport?.addEventListener('resize', () => {
    requestAnimationFrame(() => {
      scene?.resize();
      redrawChart();
    });
  });

  // Klavye kısayolları (form alanı dışında): Boşluk = kaynak, K = kesit, T = termal, Esc = modal kapat, 1/2/3 = kamera
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (els.labMenu && !els.labMenu.classList.contains('hidden')) {
        toggleLabMenu(false);
        return;
      }
      if (stressTest.active) stressTest.reset();
      else if (mechtest.isOpen) mechtest.close();
      else if (metallurgy.isOpen) metallurgy.close();
      else if (ndt.isOpen) ndt.close();
      else if (microscope.isOpen) microscope.close();
      return;
    }
    const tag = (e.target?.tagName || '').toLowerCase();
    if (['input', 'select', 'textarea', 'button'].includes(tag)) return;
    if (e.code === 'Space') { e.preventDefault(); onStartWeld(); }
    else if (e.key === 'k' || e.key === 'K') toggleSection();
    else if (e.key === 't' || e.key === 'T') toggleThermal();
    else if (e.key === '1') setCamera('overview');
    else if (e.key === '2') setCamera('arc');
    else if (e.key === '3') { if (!state.section) setSection(true); setCamera('section'); }
  });
}

// ---------------------------------------------------------------------------
// Başlat
// ---------------------------------------------------------------------------
function init() {
  populateStaticSelects();
  const startMethod = METHODS.SMAW ? 'SMAW' : Object.keys(METHODS)[0];
  els.selMethod.value = startMethod;
  els.selMaterial.value = MATERIALS.LOW_CARBON_STEEL ? 'LOW_CARBON_STEEL' : Object.keys(MATERIALS)[0];
  applyMethod(startMethod, { resetDefaults: true });
  els.slPreheat.value = '0';
  syncAudioUi();
  syncFullscreenUi();
  syncDistortionUi();
  syncMobileOrbitMode();
  bindEvents();
  setUiMode(document.documentElement.dataset.ui || 'simple');
  setTheme(document.documentElement.dataset.theme || 'dark');
  syncModeChip();
  if (els.onboardStrip) {
    els.onboardStrip.classList.toggle('hidden', safeGet(ONBOARD_KEY) === '1');
  }
  update();
  syncSlagUi();
  syncStressUi();
  syncWeldControlUi();
  setStatusBadge('idle', 'HAZIR');
  els.phaseLabel.textContent = 'Beklemede — Parametreleri seçip kaynağı başlatın';
  els.drawer.classList.contains('collapsed') && toggleDrawer(false);
  if (scene) setCamera('overview');
  // Hata ayıklama / otomatik test erişimi
  window.__weldApp = {
    state, scene, audio, microscope, ndt, metallurgy, mechtest,
    manualWeld, inspectorShift, stressTest,
    update, runWeld, runExamAttempt, setMode, setSection, setCamera,
    setWeldControlMode, runStressTest, resetStressTest,
    setThermal, toggleThermal, setDistortion, cycleDistortion, chipSlag, computeThermalScale,
    toggleFullscreen, syncFullscreenUi, scheduleViewportResize,
    loadCase, loadDetectiveCase, submitDetectiveCase,
    pinRefA, clearRefA, compareWithIdealCaseSolution, resetExamProgress, openMicroscopeInteractive,
    setUiMode, setTheme, toggleLabMenu, applyParamsToForm, readParams, resetParams, dismissOnboarding, syncContextControls
  };
}

init();
