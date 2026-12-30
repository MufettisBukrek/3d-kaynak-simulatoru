/**
 * mechtest.js — Sanal Tahribatlı Mekanik Test İstasyonu: Çekme & Charpy (ES Module)
 *
 * 1. Sanal Çekme Testi: ~2 sn görsel enine kaynaklı numune çekme/kopma animasyonu +
 *    canlı Gerilme (σ, MPa) – Birim Şekil Değiştirme (ε, %) eğrisi.
 * 2. Charpy V-Çentik Darbe Tokluğu: Ana Metal (BM), Kaynak Metali (FZ) ve ITAB (HAZ)
 *    darbe enerjisi (Joule) karşılaştırması (PWHT etkisini canlı yansıtır).
 *
 * Saf HTML5 Canvas — Harici kütüphane gerektirmez.
 */
import { MATERIALS, PWHT_OPTIONS } from './data.js';

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const round = (v, d = 1) => {
  const f = Math.pow(10, d);
  return Math.round(v * f) / f;
};

// Malzeme baz çekme & Charpy referans değerleri
const BASE_MECH = {
  LOW_CARBON_STEEL: { yieldMPa: 245, utsMPa: 415, elongPct: 26, charpyBM: 115, charpyIdealFZ: 102, charpyIdealHAZ: 96 },
  HIGH_CE_STEEL: { yieldMPa: 460, utsMPa: 680, elongPct: 17, charpyBM: 68, charpyIdealFZ: 64, charpyIdealHAZ: 58 },
  AUSTENITIC_SS: { yieldMPa: 235, utsMPa: 585, elongPct: 42, charpyBM: 165, charpyIdealFZ: 142, charpyIdealHAZ: 152 },
  AL_2024_T6: { yieldMPa: 345, utsMPa: 465, elongPct: 12, charpyBM: 26, charpyIdealFZ: 18, charpyIdealHAZ: 20 },
  COLD_WORKED_METAL: { yieldMPa: 310, utsMPa: 410, elongPct: 13, charpyBM: 54, charpyIdealFZ: 48, charpyIdealHAZ: 52 },
  ASYM_COLD_WORKED: { yieldMPa: 330, utsMPa: 430, elongPct: 12, charpyBM: 52, charpyIdealFZ: 48, charpyIdealHAZ: 50 },
  BRASS_CUZN: { yieldMPa: 155, utsMPa: 345, elongPct: 32, charpyBM: 62, charpyIdealFZ: 50, charpyIdealHAZ: 58 },
  TI_6AL_4V: { yieldMPa: 860, utsMPa: 950, elongPct: 13, charpyBM: 38, charpyIdealFZ: 32, charpyIdealHAZ: 30 },
  DUPLEX_SS_2205: { yieldMPa: 480, utsMPa: 710, elongPct: 25, charpyBM: 120, charpyIdealFZ: 95, charpyIdealHAZ: 98 },
  FERRITIC_SS_430: { yieldMPa: 285, utsMPa: 460, elongPct: 21, charpyBM: 46, charpyIdealFZ: 36, charpyIdealHAZ: 34 },
  DISSIMILAR_CS_304: { yieldMPa: 250, utsMPa: 440, elongPct: 24, charpyBM: 105, charpyIdealFZ: 92, charpyIdealHAZ: 84 },
  STEEL_AL_CLAD: { yieldMPa: 175, utsMPa: 265, elongPct: 19, charpyBM: 44, charpyIdealFZ: 38, charpyIdealHAZ: 40 },
  TUNGSTEN_COPPER: { yieldMPa: 140, utsMPa: 245, elongPct: 24, charpyBM: 48, charpyIdealFZ: 40, charpyIdealHAZ: 42 }
};

const SEAM_VOID_CODES = new Set([
  'burn_through',
  'hot_crack',
  'lack_of_fusion',
  'tungsten_inclusion',
  'porosity',
  'zn_vaporization',
  'oxide_defect',
  'slag',
  'tunnel_void',
  'kissing_bond',
  'fsw_tool_limit',
  'exw_weak_bond',
  'exw_imc_pockets',
  'exw_brittle_fracture',
  'frw_cold_bond',
  'frw_unsuitable',
  'dfw_microvoids',
  'shrinkage_cavity',
  'usw_foil_tear'
]);

/**
 * evaluateWeld(params) çıktısından çekme testi kopma rejimi, σ-ε eğrisi parametreleri
 * ve Charpy V-çentik darbe enerjilerini (J) hesaplar.
 */
export function computeMechanicalProperties(ev) {
  if (!ev || !ev.params) return null;
  const matId = ev.params.material;
  const mat = MATERIALS[matId];
  const pwhtId = ev.params.pwht || 'NONE';
  const pwht = PWHT_OPTIONS[pwhtId] || PWHT_OPTIONS.NONE;
  const base = BASE_MECH[matId] || BASE_MECH.LOW_CARBON_STEEL;
  const hs = ev.hardnessSummary || {};
  const defects = ev.defects || [];

  const critDefects = defects.filter((d) => d.severity === 'critical');
  const warnDefects = defects.filter((d) => d.severity === 'warning');
  const hasCode = (c) => defects.some((d) => d.code === c);
  const hasCritCode = (c) => critDefects.some((d) => d.code === c);

  // --------------------------------------------------------------------------
  // 1. CHARPY V-ÇENTİK DARBE TOKLUĞU (Joule: Ana Metal vs FZ vs ITAB)
  // --------------------------------------------------------------------------
  let charpyBM = base.charpyBM;
  let charpyFZ = base.charpyIdealFZ;
  let charpyHAZ = base.charpyIdealHAZ;
  let asWeldedCharpyHAZ = null;

  if (matId === 'HIGH_CE_STEEL') {
    const unpreheatedMartensite = (ev.params.preheat || 0) < 175 && (ev.coolingRate?.valueCPerSec || 40) > 25;
    const rawHazJ = unpreheatedMartensite ? 13 : Math.max(42, round(66 - Math.max(0, (hs.peakHV || 280) - 270) * 0.18, 0));
    const rawFzJ = hasCritCode('cold_crack') && ev.params.shielding !== 'BASIC_FLUX' ? 18 : unpreheatedMartensite ? 26 : 64;
    asWeldedCharpyHAZ = rawHazJ;

    if (pwhtId === 'TEMPER_650') {
      charpyHAZ = unpreheatedMartensite ? 68 : 78;
      charpyFZ = Math.max(rawFzJ, 70);
    } else if (pwhtId === 'NORMALIZE_910') {
      charpyHAZ = 82;
      charpyFZ = 76;
    } else {
      charpyHAZ = rawHazJ;
      charpyFZ = rawFzJ;
    }
  } else if (matId === 'FERRITIC_SS_430') {
    if (hasCode('grain_growth')) {
      // PWHT ne seçilirse seçilsin iri tane inceltilemez!
      charpyHAZ = 11;
      charpyFZ = 18;
      asWeldedCharpyHAZ = 11;
    } else {
      charpyHAZ = 34;
      charpyFZ = 38;
    }
  } else if (matId === 'DUPLEX_SS_2205') {
    if (hasCode('sigma_phase')) {
      charpyHAZ = 9;
      charpyFZ = 11;
    } else if (hasCode('excess_ferrite')) {
      charpyHAZ = 21;
      charpyFZ = 24;
    }
  } else if (matId === 'AUSTENITIC_SS') {
    if (hasCode('sensitization')) {
      charpyHAZ = pwhtId === 'TEMPER_650' ? 76 : 108;
      charpyFZ = 118;
    }
  } else if (matId === 'AL_2024_T6') {
    const rawHazJ = 16;
    asWeldedCharpyHAZ = rawHazJ;
    if (pwhtId === 'TEMPER_650') {
      charpyBM = 6;
      charpyHAZ = 5;
      charpyFZ = 5;
    } else if (pwhtId === 'T6_REAGE') {
      charpyHAZ = 24;
      charpyFZ = ev.isSolidState ? 25 : 20;
    } else {
      charpyHAZ = rawHazJ;
      charpyFZ = ev.isSolidState ? 21 : 15;
    }
  } else if (matId === 'TI_6AL_4V') {
    const rawHazJ = 22;
    asWeldedCharpyHAZ = rawHazJ;
    charpyHAZ = pwhtId === 'TEMPER_650' ? 36 : rawHazJ;
    charpyFZ = pwhtId === 'TEMPER_650' ? 35 : 25;
  } else if (matId === 'DISSIMILAR_CS_304') {
    const highDil = (ev.dilutionPct || 25) > 35 || hasCritCode('cold_crack');
    if (highDil) {
      charpyFZ = 12;
      charpyHAZ = 38;
    } else if (pwhtId === 'TEMPER_650') {
      charpyHAZ = 58;
      charpyFZ = 66;
    }
  }

  // Kritik dikiş süreksizlikleri FZ darbe enerjisini düşürür
  const hasCriticalSeamVoid = critDefects.some((d) => SEAM_VOID_CODES.has(d.code));
  const hasDissimilarFzMartensite =
    (matId === 'DISSIMILAR_CS_304' && hasCritCode('cold_crack')) ||
    (matId === 'FERRITIC_SS_430' && ev.params.consumable === 'ER70S_6' && hasCritCode('cold_crack'));

  const methodId = ev.params.method;
  const isCwBad = methodId === 'CW' && defects.some((d) => d.code === 'kissing_bond' || d.code === 'oxide_defect');
  const isUswBad = methodId === 'USW' && defects.some((d) => d.code === 'kissing_bond' || d.code === 'oxide_defect' || d.code === 'usw_foil_tear');
  const isHpwBad = methodId === 'HPW' && defects.some((d) => d.code === 'oxide_defect' || d.code === 'lack_of_fusion');

  if (methodId === 'TW') {
    const coldMart = matId === 'HIGH_CE_STEEL' && (ev.params.preheat || 0) < 750;
    const rawFz = coldMart ? 13 : 23;
    const rawHaz = coldMart ? 11 : 36;
    asWeldedCharpyHAZ = rawHaz;
    if (pwhtId === 'NORMALIZE_910') {
      charpyFZ = 64;
      charpyHAZ = 72;
    } else if (pwhtId === 'TEMPER_650') {
      charpyFZ = 32;
      charpyHAZ = 42;
    } else {
      charpyFZ = rawFz;
      charpyHAZ = rawHaz;
    }
  } else if (methodId === 'ESW') {
    const isSteel = ['LOW_CARBON_STEEL', 'HIGH_CE_STEEL', 'DISSIMILAR_CS_304'].includes(matId);
    if (isSteel) {
      const rawHaz = 17;
      const rawFz = 19;
      asWeldedCharpyHAZ = rawHaz;
      if (pwhtId === 'NORMALIZE_910') {
        charpyHAZ = 88;
        charpyFZ = 82;
      } else if (pwhtId === 'TEMPER_650') {
        charpyHAZ = 24;
        charpyFZ = 25;
      } else {
        charpyHAZ = rawHaz;
        charpyFZ = rawFz;
      }
    }
  }

  if (hasCriticalSeamVoid || isCwBad || isUswBad || isHpwBad) {
    charpyFZ = Math.min(charpyFZ, 10);
  }

  // --------------------------------------------------------------------------
  // 2. ÇEKME TESTİ KOPMA YERİ, MODU VE σ–ε EĞRİSİ PARAMETRELERİ
  // --------------------------------------------------------------------------
  const unpreheatedHighCeBrittleHaz =
    matId === 'HIGH_CE_STEEL' &&
    pwhtId !== 'TEMPER_650' &&
    ((hs.peakHV || 0) >= 365 || ((ev.params.preheat || 0) < 175 && hasCode('cold_crack')));

  const ferriticCoarseBrittleHaz =
    matId === 'FERRITIC_SS_430' && (hasCode('grain_growth') || (ev.heatInputKjMm || 0) > 1.05);

  const duplexBrittleHaz =
    matId === 'DUPLEX_SS_2205' && (hasCode('sigma_phase') || hasCode('excess_ferrite'));

  const highCeHighHydrogenSeamCrack =
    matId === 'HIGH_CE_STEEL' &&
    hasCritCode('cold_crack') &&
    ['CELLULOSIC_FLUX', 'NONE'].includes(ev.params.shielding) &&
    (ev.params.preheat || 0) >= 175;

  let fractureZoneCode = 'BM'; // 'BM' | 'HAZ' | 'FZ'
  let fractureSide = 'right';  // 'left' | 'center' | 'right'
  let fractureLocationLabel = 'Ana Metal (BM)';
  let isDuctile = true;
  let yieldMPa = base.yieldMPa;
  let utsMPa = base.utsMPa;
  let fractureMPa = round(base.utsMPa * 0.80, 0);
  let elongPct = base.elongPct;
  let verdictClass = 'ok';
  let explanation = '';

  // DURUM D: Kritik İç Süreksizlik / CW Kissing Bond / USW Zayıf Bağ / HPW Oksit -> Kaynak Dikişinden (FZ) Erken Gevrek Kırılma
  if (hasCriticalSeamVoid || hasDissimilarFzMartensite || highCeHighHydrogenSeamCrack || isCwBad || isUswBad || isHpwBad) {
    fractureZoneCode = 'FZ';
    fractureSide = 'center';
    fractureLocationLabel = isCwBad
      ? 'CW Arayüzü (Soğuk Yapışma / Kissing Bond)'
      : isUswBad
      ? (hasCode('usw_foil_tear') ? 'USW Sonotrod İz Kenarı (Folyo Yırtılması)' : 'USW Bindirme Arayüzü (Zayıf Bağ / Ayrılma)')
      : isHpwBad
      ? 'HPW Arayüzü (Oksit Kapanımı)'
      : 'Kaynak Dikişi (FZ — İç Süreksizlik)';
    isDuctile = false;
    verdictClass = 'fail';
    const primaryDefect =
      critDefects.find((d) => SEAM_VOID_CODES.has(d.code)) || defects.find((d) => d.code === 'kissing_bond' || d.code === 'oxide_defect' || d.code === 'usw_foil_tear') || critDefects[0] || defects[0];
    utsMPa = round(base.utsMPa * ((isCwBad || isUswBad) ? 0.34 : hasCritCode('lack_of_fusion') || hasCritCode('hot_crack') ? 0.48 : 0.58), 0);
    yieldMPa = Math.min(base.yieldMPa, round(utsMPa * 0.92, 0));
    fractureMPa = utsMPa;
    elongPct = round(clamp(isCwBad ? 1.2 : isUswBad ? 1.4 : base.elongPct * 0.14, 1.0, 3.8), 1);
    explanation = isCwBad
      ? 'Soğuk yapışma (kissing bond) veya arayüz oksit bariyeri nedeniyle numune plastik şekil değiştiremeden merkez arayüzden erken ve gevrek ayrıldı!'
      : isUswBad
      ? (hasCode('usw_foil_tear')
          ? 'Aşırı ultrasonik genlik/baskı folyo kenarını zedeleyip yırtılma başlattığından numune sonotrod iz kenarından erken koptu!'
          : 'Düşük genlik/sıkıştırma veya yüzey oksidi nedeniyle ultrasonik bindirme bağı eksik kaldı; numune arayüzden erken ayrıldı!')
      : `Kritik iç süreksizlik (${primaryDefect ? primaryDefect.title : 'Dikiş Kusuru'}) kesit alanını düşürüp şiddetli çentik etkisi yarattı; numune akma/pekleşme tamamlanmadan Kaynak Dikişinden (FZ) erken ve boyunsuz (gevrek) koptu!`;
  }
  // DURUM C: Yüksek C_eş Martenzitik ITAB / AISI 430 İri Taneli ITAB / Dubleks σ -> ITAB'dan Gevrek Kırılma
  else if (unpreheatedHighCeBrittleHaz || ferriticCoarseBrittleHaz || duplexBrittleHaz) {
    fractureZoneCode = 'HAZ';
    fractureSide = 'left';
    fractureLocationLabel = 'İri Taneli ITAB (HAZ — Gevrek Kırılma)';
    isDuctile = false;
    verdictClass = 'fail';

    if (unpreheatedHighCeBrittleHaz) {
      utsMPa = round(base.utsMPa * 0.72, 0);
      yieldMPa = Math.min(base.yieldMPa, round(utsMPa * 0.94, 0));
      fractureMPa = utsMPa;
      elongPct = 2.4;
      explanation =
        `Ön ısıtmasız hızlı soğumayla ITAB'da oluşan menevişlenmemiş iğnesel martenzit (${round(hs.peakHV || 420, 0)} HV) plastik şekil değiştiremedi; numune boyun vermeden ITAB'dan ani gevrek kırılmaya uğradı!`;
    } else if (ferriticCoarseBrittleHaz) {
      utsMPa = round(base.utsMPa * 0.76, 0);
      yieldMPa = Math.min(base.yieldMPa, round(utsMPa * 0.90, 0));
      fractureMPa = utsMPa;
      elongPct = 3.1;
      explanation =
        pwhtId !== 'NONE'
          ? `Aşırı ısı girdisiyle kabalaşan ferritik AISI 430 ITAB taneleri tam α↔γ dönüşümü olmadığı için seçilen PWHT (${pwht.shortName}) ile inceltilemedi; tane sınırı martenziti ve iri ferrit nedeniyle numune ITAB'dan gevrek kırıldı!`
          : `Yüksek ısı girdisiyle aşırı irileşen HMK ferritik ITAB taneleri ve kısmi tane sınırı martenziti tokluğu çökertti; numune boyun vermeden ITAB'dan ani gevrek kırıldı!`;
    } else {
      utsMPa = round(base.utsMPa * 0.78, 0);
      yieldMPa = Math.min(base.yieldMPa, round(utsMPa * 0.92, 0));
      fractureMPa = utsMPa;
      elongPct = 2.9;
      explanation =
        hasCode('sigma_phase')
          ? `560–980 °C bandında çökelen kırılgan intermetalik σ (sigma) fazı nedeniyle numune ITAB'dan boyunsuz gevrek kırıldı!`
          : `Aşırı hızlı soğuma sonucu %75+ δ-ferritli kalan ITAB sünekliğini kaybederek gevrek kırıldı!`;
    }
  }
  // DURUM B: Al 2024-T6 Overaging veya Soğuk Deformasyonlu Yeniden Kristalleşme -> ITAB Yumuşama Çukurundan Sünek Kopma (CW/USW hariç — ITAB yok!)
  else if (
    methodId !== 'CW' &&
    methodId !== 'USW' &&
    ((matId === 'AL_2024_T6' && pwhtId !== 'T6_REAGE') ||
      matId === 'COLD_WORKED_METAL' ||
      matId === 'ASYM_COLD_WORKED' ||
      (matId === 'BRASS_CUZN' && (hs.minHV || 100) < (hs.baseHV || 115) - 12))
  ) {
    fractureZoneCode = 'HAZ';
    fractureSide = 'right';
    isDuctile = true;
    verdictClass = warnDefects.some((d) => d.code === 'haz_softening' || d.code === 'fsw_overheat') ? 'warn' : 'ok';

    const refBaseHV = matId === 'ASYM_COLD_WORKED' ? (hs.rightBaseHV || 138) : (hs.baseHV || 135);
    const minHV = hs.minHV || refBaseHV * 0.72;
    const strengthRatio = clamp(minHV / Math.max(60, refBaseHV), 0.56, 0.92);

    utsMPa = round(base.utsMPa * strengthRatio, 0);
    yieldMPa = round(base.yieldMPa * clamp(strengthRatio * 0.94, 0.50, 0.92), 0);
    fractureMPa = round(utsMPa * 0.82, 0);
    // Deformasyon dar yumuşak ITAB bandında lokalize olduğu için toplam uzama ana metalden düşüktür
    elongPct = round(clamp(base.elongPct * (0.68 + strengthRatio * 0.22), 5.5, base.elongPct), 1);

    if (matId === 'ASYM_COLD_WORKED') {
      fractureLocationLabel = 'Sağ ITAB Yumuşama Çukuru (%45 P.D. — En Zayıf Bölge)';
      explanation =
        `%45 soğuk deformasyonlu sağ levhada T_ykr daha düşük olduğundan daha geniş ve derin yumuşama çukuru (${round(minHV, 0)} HV) oluştu; numune sağ ITAB'dan sünek boyun vererek koptu.`;
    } else if (matId === 'AL_2024_T6') {
      fractureLocationLabel = 'ITAB Yumuşama Çukuru (Al2Cu Overaging)';
      explanation =
        `250–380 °C bandında uyumlu θ''/θ' çökeltilerinin uyumsuz kaba Al2Cu (θ) fazına dönüşmesi (overaging) ITAB sertliğini ${round(minHV, 0)} HV'ye düşürdü; kopma ITAB yumuşama çukurundan boyun vererek gerçekleşti. (T6 PWHT ile toparlanabilir.)`;
    } else {
      fractureLocationLabel = 'ITAB Yumuşama Çukuru (Yeniden Kristalleşme)';
      explanation =
        `T_ykr üzerinde dislokasyon yoğunluğunun silinmesiyle yumuşayan ITAB bandı (${round(minHV, 0)} HV) en düşük akma dayanımlı kesit olarak sünek boyun verip koptu.`;
    }
  }
  // DURUM A-özel: Al 2024-T6 + T6 Yeniden Yaşlandırma (ITAB toparlandı!)
  else if (matId === 'AL_2024_T6' && pwhtId === 'T6_REAGE') {
    isDuctile = true;
    verdictClass = 'ok';
    if (ev.isSolidState) {
      fractureZoneCode = 'BM';
      fractureSide = 'right';
      fractureLocationLabel = 'Ana Metal / Toparlanmış Geçiş (~%95 T6 Dayanımı)';
      utsMPa = 442;
      yieldMPa = 328;
      fractureMPa = 378;
      elongPct = 11.4;
      explanation =
        `FSW katı hal dikişine uygulanan T6 yeniden yaşlandırma ITAB overaging çukurunu tamamen toparladı; çekme dayanımı ~442 MPa düzeyine yükseldi ve numune sünek koptu!`;
    } else {
      fractureZoneCode = 'FZ';
      fractureSide = 'center';
      fractureLocationLabel = 'Döküm ER4043 Kaynak Metali (ITAB T6 ile Toparlandı!)';
      utsMPa = 388;
      yieldMPa = 275;
      fractureMPa = 332;
      elongPct = 9.8;
      explanation =
        `T6 yeniden yaşlandırma ITAB overaging çukurunu ~129 HV'ye yükseltti! Artık ITAB ana metale yakın dayanımda olduğundan sünek kopma daha yumuşak olan ER4043 döküm dikişine (~388 MPa) taşındı.`;
    }
  }
  // DURUM A: Hatasız İdeal S235 / Ön Isıtmalı veya Menevişli Yüksek Dayanımlı Kaynak -> Ana Metalden Sünek Boyun Vererek Kopma
  else {
    fractureZoneCode = 'BM';
    fractureSide = matId === 'STEEL_AL_CLAD' || matId === 'TUNGSTEN_COPPER' ? 'right' : 'left';
    isDuctile = true;
    verdictClass = warnDefects.length ? 'warn' : 'ok';

    const warnPenalty = warnDefects.length ? 0.96 : 1.0;
    utsMPa = round(base.utsMPa * warnPenalty, 0);
    yieldMPa = round(base.yieldMPa * warnPenalty, 0);
    fractureMPa = round(utsMPa * 0.78, 0);
    elongPct = round(base.elongPct * warnPenalty, 1);

    if (matId === 'STEEL_AL_CLAD') {
      fractureLocationLabel = 'Alüminyum Ana Metal (Dalgalı EXW Ara Yüzeyi Sağlam!)';
      explanation =
        `Dalgalı EXW ara yüzeyi her iki metalden de yüksek bağ dayanımı sağladı; çekme testinde kopma ara yüzeyden değil daha düşük dayanımlı Alüminyum ana metalden sünek boyun vererek gerçekleşti.`;
    } else if (matId === 'TUNGSTEN_COPPER') {
      fractureLocationLabel = 'Bakır Ana Metal (W–Cu Difüzyon Bağı Sağlam!)';
      explanation =
        `Vakum DFW atomik yayınma bağı kusursuz çalıştı; kopma ara yüzeyden değil daha sünek ve düşük akma dayanımlı Bakır (Cu) ana metalden boyun vererek gerçekleşti.`;
    } else if (matId === 'DISSIMILAR_CS_304') {
      fractureSide = 'left';
      fractureLocationLabel = 'Sol Ana Metal (Karbon Çeliği — 309L Dikiş Sağlam)';
      explanation =
        `ER309L geçiş teli ve kontrollü seyrelme (%${ev.dilutionPct || 25}) martenzitsiz sağlam dikiş üretti; numune daha düşük çekme dayanımlı Karbon Çeliği ana metalinden sünek boyun vererek koptu.`;
    } else if (matId === 'HIGH_CE_STEEL' && pwhtId === 'TEMPER_650') {
      fractureLocationLabel = 'Ana Metal (BM — 650 °C Menevişli Tok Bağlantı)';
      explanation =
        `Ön ısıtma + 600–700 °C menevişleme ITAB sertliğini güvenli düzeye indirip tokluğu yükseltti; numune kaynak dışındaki Ana Metalden sünek boyun vererek koptu.`;
    } else if (methodId === 'CW') {
      fractureLocationLabel = 'Ana Metal (BM — Soğuk Pekleşmiş CW Arayüzü Sağlam!)';
      explanation =
        `CW kaynağında dış ısı ve ITAB yumuşaması oluşmadı; soğuk pekleşmiş arayüz ana metalden daha sert ve güçlü olduğundan kopma ana metalden (%${elongPct} uzama) sünek boyun vererek gerçekleşti.`;
    } else if (methodId === 'USW') {
      fractureLocationLabel = 'Ana Metal (BM — USW Arayüzü Sağlam, ITAB Yok!)';
      explanation =
        `Ultrasonik kaynakta (USW) ergime, ITAB yumuşaması ve kırılgan IMC oluşmadı; numune bindirme arayüzünden değil ana metalden (%${elongPct} uzama) sünek yırtılarak koptu.`;
    } else if (methodId === 'HPW') {
      fractureLocationLabel = 'Ana Metal (BM — DRX Sıcak Yığılma Bağı Sağlam!)';
      explanation =
        `0,70–0,85 T_erg sıcak yığılmayla oluşan ince eşeksenli DRX bağ oksitsiz ve güçlüdür; kopma ana metalden sünek boyun vererek gerçekleşti.`;
    } else {
      fractureLocationLabel = 'Ana Metal (BM — Sünek Boyun Verme)';
      explanation =
        `Kaynak metali ve ITAB dayanımı ana metalin üzerinde ve iç süreksizlik yok; numune kaynak bölgesi dışındaki Ana Metalden sağlıklı sünek boyun vererek (%${elongPct} uzama) koptu.`;
    }
  }

  return {
    materialId: matId,
    materialName: mat ? mat.shortName : matId,
    pwhtId,
    pwhtName: pwht.shortName,
    fractureZoneCode,
    fractureSide,
    fractureLocationLabel,
    isDuctile,
     fractureModeLabel: isDuctile ? 'Sünek (Boyun Vererek Kopma)' : 'Gevrek (Boyunsuz Ani Kırılma)',
    yieldMPa,
    utsMPa,
    fractureMPa,
    elongPct,
    baseUtsMPa: base.utsMPa,
    baseElongPct: base.elongPct,
    charpy: {
      bm: charpyBM,
      fz: charpyFZ,
      haz: charpyHAZ,
      asWeldedHaz: asWeldedCharpyHAZ
    },
    verdictClass,
    explanation
  };
}

/**
 * Normalize ilerleme p ∈ [0, 1] için anlık (ε %, σ MPa) eğri noktasını üretir.
 */
function sampleStressStrain(mech, u) {
  const eMax = mech.elongPct;
  const eps = u * eMax;
  const eYield = Math.min(eMax * 0.14, Math.max(0.35, mech.yieldMPa / 1800));

  if (!mech.isDuctile) {
    // Gevrek: doğrusal elastik + çok kısa yataylaşma ve aniden kopma (boyun verme yok)
    const eEl = Math.min(eMax * 0.62, Math.max(0.4, eYield));
    if (eps <= eEl) {
      return { eps, sigma: mech.yieldMPa * (eps / Math.max(1e-4, eEl)) };
    }
    const f = (eps - eEl) / Math.max(1e-4, eMax - eEl);
    return { eps, sigma: mech.yieldMPa + (mech.utsMPa - mech.yieldMPa) * Math.pow(f, 0.55) };
  }

  // Sünek: elastik (0..eYield) -> pekleşme (eYield..eUts) -> boyun verme düşüşü (eUts..eMax)
  const eUts = eYield + (eMax - eYield) * 0.68;
  if (eps <= eYield) {
    return { eps, sigma: mech.yieldMPa * (eps / Math.max(1e-4, eYield)) };
  }
  if (eps <= eUts) {
    const f = (eps - eYield) / Math.max(1e-4, eUts - eYield);
    return { eps, sigma: mech.yieldMPa + (mech.utsMPa - mech.yieldMPa) * Math.sin((f * Math.PI) / 2) };
  }
  const f = (eps - eUts) / Math.max(1e-4, eMax - eUts);
  return { eps, sigma: mech.utsMPa - (mech.utsMPa - mech.fractureMPa) * f * f };
}

// ============================================================================
// 1. CANVAS ÇİZİCİ: SANAL ÇEKME NUMUNESİ + CANLI σ–ε EĞRİSİ
// ============================================================================
function drawTensileCanvas(canvas, mech, progress = 0) {
  if (!canvas || !mech) return;
  const rect = canvas.parentElement ? canvas.parentElement.getBoundingClientRect() : canvas.getBoundingClientRect();
  const W = Math.floor(rect.width);
  const H = Math.floor(rect.height);
  if (W < 80 || H < 80) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  ctx.fillStyle = '#080d14';
  ctx.fillRect(0, 0, W, H);

  // Üst Bölüm (%37 yükseklik): Görsel Çekme Numunesi & Çeneler
  const specH = Math.max(76, Math.round(H * 0.36));
  drawSpecimenViewport(ctx, W, specH, mech, progress);

  // Alt Bölüm (%63 yükseklik): Gerilme–Birim Şekil Değiştirme (σ–ε) Grafiği
  const plotTop = specH + 4;
  const plotH = H - plotTop;
  drawStressStrainPlot(ctx, 0, plotTop, W, plotH, mech, progress);
}

function drawSpecimenViewport(ctx, W, H, mech, progress) {
  ctx.save();
  ctx.fillStyle = '#0b121c';
  ctx.fillRect(6, 4, W - 12, H - 8);
  ctx.strokeStyle = '#233246';
  ctx.lineWidth = 1;
  ctx.strokeRect(6.5, 4.5, W - 13, H - 9);

  const cy = H * 0.54;
  const broken = progress >= 0.995;
  const stretchPx = (progress * clamp(mech.elongPct, 2, 36) / 36) * Math.min(34, W * 0.08);
  const gapPx = broken ? (mech.isDuctile ? 9 : 13) : 0;

  const halfSpan = Math.min(W * 0.33, 145) + stretchPx * 0.5;
  const gaugeHalf = halfSpan * 0.72;
  const baseHalfThick = clamp(H * 0.17, 11, 16);
  const gripHalfThick = baseHalfThick * 1.55;

  // Kopma merkezi koordinatı (numune ekseni u ∈ [-1, +1])
  let fracU = -0.58; // Sol Ana Metal
  if (mech.fractureZoneCode === 'FZ') fracU = 0.0;
  else if (mech.fractureZoneCode === 'HAZ') fracU = mech.fractureSide === 'left' ? -0.24 : 0.24;
  else fracU = mech.fractureSide === 'right' ? 0.58 : -0.58;

  const neckAmount = mech.isDuctile && progress > 0.62
    ? clamp((progress - 0.62) / 0.38, 0, 1) * 0.44
    : 0;

  const halfThicknessAt = (u) => {
    const absU = Math.abs(u);
    let h = baseHalfThick;
    // Omuz geçişi (|u| > 0.75)
    if (absU > 0.75) {
      const f = (absU - 0.75) / 0.25;
      h = baseHalfThick + (gripHalfThick - baseHalfThick) * (f * f);
    } else {
      // Homojen uzama incelmesi
      const uniThin = mech.isDuctile ? progress * 0.08 : progress * 0.02;
      h *= 1 - uniThin;
    }
    // Lokal boyun verme (necking) çukuru
    if (neckAmount > 0) {
      const dist = (u - fracU) / 0.15;
      h *= 1 - neckAmount * Math.exp(-dist * dist);
    }
    return h;
  };

  const cx = W / 2;
  const uToX = (u) => {
    let x = cx + u * halfSpan;
    if (broken) {
      x += u < fracU ? -gapPx * 0.5 : gapPx * 0.5;
    }
    return x;
  };

  // Numuneyi sol ve sağ parça olarak çiz
  const drawSegment = (u0, u1, isLeftPiece) => {
    const steps = 34;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const u = u0 + ((u1 - u0) * i) / steps;
      const x = uToX(u);
      const y = cy - halfThicknessAt(u);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    // Kopma yüzeyi profili (sünek = cup-cone, gevrek = dik zikzak klivaj)
    if (broken && isLeftPiece) {
      const xF = uToX(u1);
      const hF = halfThicknessAt(u1);
      if (mech.isDuctile) {
        ctx.lineTo(xF + 3, cy - hF * 0.45);
        ctx.lineTo(xF - 2, cy);
        ctx.lineTo(xF + 3, cy + hF * 0.45);
      } else {
        ctx.lineTo(xF + 2, cy - hF * 0.5);
        ctx.lineTo(xF - 2, cy);
        ctx.lineTo(xF + 2, cy + hF * 0.5);
      }
    }
    for (let i = steps; i >= 0; i--) {
      const u = u0 + ((u1 - u0) * i) / steps;
      const x = uToX(u);
      const y = cy + halfThicknessAt(u);
      if (i === steps && !(broken && isLeftPiece)) ctx.lineTo(x, y);
      else ctx.lineTo(x, y);
    }
    if (broken && !isLeftPiece) {
      const xF = uToX(u0);
      const hF = halfThicknessAt(u0);
      if (mech.isDuctile) {
        ctx.lineTo(xF - 2, cy + hF * 0.45);
        ctx.lineTo(xF + 3, cy);
        ctx.lineTo(xF - 2, cy - hF * 0.45);
      } else {
        ctx.lineTo(xF - 2, cy + hF * 0.5);
        ctx.lineTo(xF + 2, cy);
        ctx.lineTo(xF - 2, cy - hF * 0.5);
      }
    }
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, cy - gripHalfThick, 0, cy + gripHalfThick);
    grad.addColorStop(0, '#94a3b8');
    grad.addColorStop(0.45, '#cbd5e1');
    grad.addColorStop(1, '#475569');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  };

  if (broken) {
    drawSegment(-1, fracU, true);
    drawSegment(fracU, 1, false);
  } else {
    drawSegment(-1, 1, true);
  }

  // Kaynak Dikişi (FZ) ve Sol/Sağ ITAB renk bantları (numune üzerinde)
  const drawBandOverlay = (uStart, uEnd, color) => {
    if (broken && uStart < fracU && uEnd > fracU) {
      drawBandOverlay(uStart, fracU - 0.005, color);
      drawBandOverlay(fracU + 0.005, uEnd, color);
      return;
    }
    const um = (uStart + uEnd) * 0.5;
    const h = halfThicknessAt(um) - 0.8;
    const x1 = uToX(uStart);
    const x2 = uToX(uEnd);
    ctx.fillStyle = color;
    ctx.fillRect(Math.min(x1, x2), cy - h, Math.abs(x2 - x1), h * 2);
  };
  drawBandOverlay(-0.32, -0.13, 'rgba(6, 182, 212, 0.34)'); // Sol ITAB
  drawBandOverlay(0.13, 0.32, 'rgba(6, 182, 212, 0.34)');  // Sağ ITAB
  drawBandOverlay(-0.13, 0.13, 'rgba(249, 115, 22, 0.44)'); // Merkez FZ

  // Hidrolik Çekme Çeneleri + Kuvvet Okları
  const gripW = 24;
  const xLeftGrip = uToX(-1) - gripW + 3;
  const xRightGrip = uToX(1) - 3;
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 1.3;
  ctx.fillRect(xLeftGrip, cy - gripHalfThick - 4, gripW, (gripHalfThick + 4) * 2);
  ctx.strokeRect(xLeftGrip, cy - gripHalfThick - 4, gripW, (gripHalfThick + 4) * 2);
  ctx.fillRect(xRightGrip, cy - gripHalfThick - 4, gripW, (gripHalfThick + 4) * 2);
  ctx.strokeRect(xRightGrip, cy - gripHalfThick - 4, gripW, (gripHalfThick + 4) * 2);

  // Çekme kuvveti okları (← F   F →)
  ctx.font = '800 10px "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle = '#fb923c';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  if (xLeftGrip > 26) ctx.fillText('← F', xLeftGrip - 5, cy);
  ctx.textAlign = 'left';
  if (xRightGrip + gripW < W - 26) ctx.fillText('F →', xRightGrip + gripW + 5, cy);

  // Kopma Noktası İşaretçisi (koptuğunda)
  if (broken) {
    const fx = cx + fracU * halfSpan;
    const fCol = mech.isDuctile ? '#38bdf8' : '#ef4444';
    ctx.strokeStyle = fCol;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(fx, cy, baseHalfThick + 7, 0, Math.PI * 2);
    ctx.stroke();

    ctx.font = '800 9.5px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = fCol;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(
      `KOPMA: ${mech.fractureZoneCode === 'BM' ? 'ANA METAL' : mech.fractureZoneCode === 'HAZ' ? 'ITAB (HAZ)' : 'KAYNAK DİKİŞİ (FZ)'} (${mech.isDuctile ? 'SÜNEK' : 'GEVREK'})`,
      W / 2,
      8
    );
  } else {
    ctx.font = '700 9.3px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(
      progress > 0 ? `ÇEKME SÜRÜYOR… (%${Math.round(progress * 100)})` : 'ENİNE KAYNAKLI ÇEKME NUMUNESİ (AM — ITAB — FZ — ITAB — AM)',
      W / 2,
      8
    );
  }

  // Bölge kısa etiketleri
  ctx.font = '700 8.5px "JetBrains Mono", Consolas, monospace';
  ctx.textBaseline = 'bottom';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('AM', cx - gaugeHalf * 0.8, H - 6);
  ctx.fillText('AM', cx + gaugeHalf * 0.8, H - 6);
  ctx.fillStyle = '#22d3ee';
  ctx.fillText('ITAB', cx - halfSpan * 0.23, H - 6);
  ctx.fillText('ITAB', cx + halfSpan * 0.23, H - 6);
  ctx.fillStyle = '#fb923c';
  ctx.fillText('FZ', cx, H - 6);

  ctx.restore();
}

function drawStressStrainPlot(ctx, x0, y0, W, H, mech, progress) {
  const pad = { top: 18, right: 18, bottom: 32, left: 48 };
  const pw = Math.max(50, W - pad.left - pad.right);
  const ph = Math.max(40, H - pad.top - pad.bottom);

  const xMax = Math.max(10, Math.ceil(Math.max(mech.elongPct, mech.baseElongPct) * 1.15 / 5) * 5);
  const yMax = Math.max(200, Math.ceil(Math.max(mech.utsMPa, mech.baseUtsMPa) * 1.18 / 100) * 100);

  const X = (eps) => x0 + pad.left + (clamp(eps, 0, xMax) / xMax) * pw;
  const Y = (sig) => y0 + pad.top + ph - (clamp(sig, 0, yMax) / yMax) * ph;

  // Izgara
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
  ctx.lineWidth = 1;
  ctx.font = '9.5px "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle = '#7e93ae';

  const yStep = yMax <= 500 ? 100 : 200;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let s = 0; s <= yMax; s += yStep) {
    const py = Math.round(Y(s)) + 0.5;
    ctx.beginPath(); ctx.moveTo(x0 + pad.left, py); ctx.lineTo(x0 + pad.left + pw, py); ctx.stroke();
    ctx.fillText(String(s), x0 + pad.left - 5, py);
  }

  const xStep = xMax <= 20 ? 5 : 10;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (let e = 0; e <= xMax; e += xStep) {
    const px = Math.round(X(e)) + 0.5;
    ctx.beginPath(); ctx.moveTo(px, y0 + pad.top); ctx.lineTo(px, y0 + pad.top + ph); ctx.stroke();
    ctx.fillText(`%${e}`, px, y0 + pad.top + ph + 4);
  }

  // Arka plan soluk tam referans yörüngesi (henüz test başlamadıysa veya sürerken)
  ctx.save();
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i <= 60; i++) {
    const pt = sampleStressStrain(mech, i / 60);
    if (i === 0) ctx.moveTo(X(pt.eps), Y(pt.sigma));
    else ctx.lineTo(X(pt.eps), Y(pt.sigma));
  }
  ctx.stroke();
  ctx.restore();

  // Canlı çizilen σ–ε eğrisi (0 .. progress)
  if (progress > 0.002) {
    const col = !mech.isDuctile ? '#f87171' : mech.fractureZoneCode === 'HAZ' ? '#38bdf8' : '#34d399';
    const steps = Math.max(4, Math.round(80 * progress));
    const drawn = [];
    for (let i = 0; i <= steps; i++) {
      const u = (progress * i) / steps;
      drawn.push(sampleStressStrain(mech, u));
    }

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(X(0), Y(0));
    drawn.forEach((pt) => ctx.lineTo(X(pt.eps), Y(pt.sigma)));
    ctx.lineTo(X(drawn[drawn.length - 1].eps), Y(0));
    ctx.closePath();
    ctx.fillStyle = !mech.isDuctile
      ? 'rgba(239, 68, 68, 0.16)'
      : mech.fractureZoneCode === 'HAZ'
      ? 'rgba(56, 189, 248, 0.16)'
      : 'rgba(16, 185, 129, 0.16)';
    ctx.fill();

    ctx.beginPath();
    drawn.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(X(pt.eps), Y(pt.sigma)) : ctx.lineTo(X(pt.eps), Y(pt.sigma))));
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.6;
    ctx.shadowColor = col;
    ctx.shadowBlur = 6;
    ctx.stroke();
    ctx.restore();

    // Son nokta / Kopma çarpı (✕) işareti
    const last = drawn[drawn.length - 1];
    const lx = X(last.eps);
    const ly = Y(last.sigma);
    if (progress >= 0.995) {
      ctx.save();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(lx - 5, ly - 5); ctx.lineTo(lx + 5, ly + 5);
      ctx.moveTo(lx + 5, ly - 5); ctx.lineTo(lx - 5, ly + 5);
      ctx.stroke();

      // R_m (UTS) tepe etiketi
      const uPeak = mech.isDuctile ? 0.70 : 1.0;
      const pk = sampleStressStrain(mech, uPeak);
      ctx.font = '800 9.6px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = X(pk.eps) > x0 + pad.left + pw - 95 ? 'right' : 'left';
      ctx.fillText(
        `R_m = ${mech.utsMPa} MPa • ε_k = %${mech.elongPct}`,
        X(pk.eps) + (X(pk.eps) > x0 + pad.left + pw - 95 ? -8 : 8),
        Math.max(y0 + pad.top + 12, Y(pk.sigma) - 8)
      );
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(lx, ly, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }
  }

  ctx.strokeStyle = '#33455e';
  ctx.lineWidth = 1.1;
  ctx.strokeRect(x0 + pad.left + 0.5, y0 + pad.top + 0.5, pw, ph);

  ctx.font = '700 9.5px "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle = '#cbd5e1';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText('Birim Şekil Değiştirme  ε (%)  →', x0 + pad.left + pw / 2, y0 + H - 2);

  ctx.save();
  ctx.translate(13, y0 + pad.top + ph / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Gerilme  σ (MPa)', 0, 0);
  ctx.restore();
}

// ============================================================================
// 2. CANVAS ÇİZİCİ: CHARPY V-ÇENTİK DARBE TOKLUĞU (JOULE ÇUBUK GRAFİĞİ)
// ============================================================================
function drawCharpyCanvas(canvas, mech) {
  if (!canvas || !mech) return;
  const rect = canvas.parentElement ? canvas.parentElement.getBoundingClientRect() : canvas.getBoundingClientRect();
  const W = Math.floor(rect.width);
  const H = Math.floor(rect.height);
  if (W < 80 || H < 80) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  ctx.fillStyle = '#080d14';
  ctx.fillRect(0, 0, W, H);

  const pad = { top: 28, right: 20, bottom: 48, left: 48 };
  const pw = Math.max(60, W - pad.left - pad.right);
  const ph = Math.max(60, H - pad.top - pad.bottom);

  const ch = mech.charpy;
  const maxVal = Math.max(60, ch.bm, ch.fz, ch.haz, ch.asWeldedHaz || 0);
  const yMax = Math.ceil((maxVal * 1.22) / 20) * 20;
  const Y = (j) => pad.top + ph - (clamp(j, 0, yMax) / yMax) * ph;

  // Yatay ızgara
  const yStep = yMax <= 80 ? 20 : 40;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
  ctx.lineWidth = 1;
  ctx.font = '10px "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle = '#7e93ae';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let j = 0; j <= yMax; j += yStep) {
    const py = Math.round(Y(j)) + 0.5;
    ctx.beginPath(); ctx.moveTo(pad.left, py); ctx.lineTo(pad.left + pw, py); ctx.stroke();
    ctx.fillText(`${j}`, pad.left - 6, py);
  }

  // Malzeme ailesine uygun Charpy minimum darbe tokluğu referans eşiği (Çeliklerde EN ISO 27 J)
  const minToughJ =
    mech.materialId === 'AL_2024_T6'
      ? 14
      : mech.materialId === 'TI_6AL_4V'
      ? 18
      : 27;
  const minToughLabel =
    minToughJ === 27
      ? '27 J (EN ISO Gevreklik Sınırı)'
      : `${minToughJ} J (${mech.materialName} Kritik Tokluk Sınırı)`;

  const bars = [
    { key: 'bm', label: 'Ana Metal (BM)', val: ch.bm, baseColor: '#64748b', bright: '#94a3b8' },
    { key: 'fz', label: 'Kaynak Metali (FZ)', val: ch.fz, baseColor: '#ea580c', bright: '#fb923c' },
    { key: 'haz', label: 'ITAB (HAZ)', val: ch.haz, baseColor: '#0891b2', bright: '#22d3ee', rawVal: ch.asWeldedHaz }
  ];

  const slotW = pw / bars.length;
  const barW = Math.min(68, slotW * 0.52);

  bars.forEach((b, idx) => {
    const cx = pad.left + slotW * (idx + 0.5);
    const bx = cx - barW / 2;
    const by = Y(b.val);
    const bh = pad.top + ph - by;
    const isLow = b.val < minToughJ;

    // PWHT öncesi ham değer gölgesi (varsa)
    if (mech.pwhtId !== 'NONE' && Number.isFinite(b.rawVal) && Math.abs(b.rawVal - b.val) >= 2) {
      const ry = Y(b.rawVal);
      const rh = pad.top + ph - ry;
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(bx - 3, ry, barW + 6, rh);
      ctx.restore();
    }

    const grad = ctx.createLinearGradient(0, by, 0, pad.top + ph);
    if (isLow) {
      grad.addColorStop(0, '#f87171');
      grad.addColorStop(1, 'rgba(153, 27, 27, 0.45)');
    } else {
      grad.addColorStop(0, b.bright);
      grad.addColorStop(1, 'rgba(15, 23, 42, 0.55)');
    }

    ctx.fillStyle = grad;
    ctx.strokeStyle = isLow ? '#ef4444' : b.bright;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(bx, by, barW, Math.max(2, bh), [5, 5, 0, 0]);
    ctx.fill();
    ctx.stroke();

    // Joule değeri etiketi
    ctx.font = '800 12px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = isLow ? '#fca5a5' : '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`${b.val} J`, cx, by - 5);

    // PWHT delta rozeti
    if (mech.pwhtId !== 'NONE' && Number.isFinite(b.rawVal)) {
      const diff = b.val - b.rawVal;
      const dTxt = diff === 0 ? 'PWHT: +0 J' : `PWHT: ${diff > 0 ? '+' : ''}${diff} J`;
      ctx.font = '700 9px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = diff > 0 ? '#6ee7b7' : '#fde68a';
      ctx.fillText(dTxt, cx, by - 20);
    }

    // X ekseni kategori etiketi
    ctx.font = '700 10.2px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#cbd5e1';
    ctx.textBaseline = 'top';
    ctx.fillText(b.label, cx, pad.top + ph + 8);

    ctx.font = '600 9px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = isLow ? '#f87171' : '#6ee7b7';
    ctx.fillText(isLow ? `Gevrek (<${minToughJ} J)` : 'Tok / Sünek', cx, pad.top + ph + 23);
  });

  if (minToughJ < yMax) {
    const yLim = Y(minToughJ);
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.85)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pad.left, yLim);
    ctx.lineTo(pad.left + pw, yLim);
    ctx.stroke();
    ctx.font = '700 9.2px "JetBrains Mono", Consolas, monospace';
    const lw = ctx.measureText(minToughLabel).width + 8;
    ctx.fillStyle = 'rgba(8, 13, 20, 0.88)';
    ctx.fillRect(pad.left + pw - lw - 3, yLim + 2, lw, 13);
    ctx.fillStyle = '#fca5a5';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText(minToughLabel, pad.left + pw - 6, yLim + 3);
    ctx.restore();
  }

  ctx.strokeStyle = '#33455e';
  ctx.lineWidth = 1.1;
  ctx.strokeRect(pad.left + 0.5, pad.top + 0.5, pw, ph);

  ctx.save();
  ctx.translate(14, pad.top + ph / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.font = '700 10px "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle = '#cbd5e1';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Charpy V-Çentik Darbe Enerjisi (Joule)', 0, 0);
  ctx.restore();
}

// ============================================================================
// 3. MODAL SINIFI: MechanicalTestModal
// ============================================================================
export class MechanicalTestModal {
  constructor({
    modalEl,
    closeBtn,
    runTensileBtn,
    tensileCanvas,
    charpyCanvas,
    summaryEl,
    readoutEl
  }) {
    this.modalEl = modalEl;
    this.closeBtn = closeBtn;
    this.runTensileBtn = runTensileBtn;
    this.tensileCanvas = tensileCanvas;
    this.charpyCanvas = charpyCanvas;
    this.summaryEl = summaryEl;
    this.readoutEl = readoutEl;

    this.isOpen = false;
    this.evalResult = null;
    this.mech = null;
    this.progress = 1; // Açılışta hazır/tamamlanmış eğri, butona basınca 0 -> 1 (~1.9 sn) animasyon
    this.animId = 0;
    this.isAnimating = false;
    this._lastSig = '';

    this._bindEvents();
  }

  _bindEvents() {
    this.closeBtn?.addEventListener('click', () => this.close());
    this.modalEl?.addEventListener('click', (e) => {
      if (e.target === this.modalEl) this.close();
    });
    this.runTensileBtn?.addEventListener('click', () => this.startTensileTest());
    window.addEventListener('resize', () => {
      if (this.isOpen) this.render();
    });
  }

  open() {
    if (!this.modalEl) return;
    this.isOpen = true;
    this.modalEl.classList.remove('hidden');
    if (this.evalResult) {
      this.mech = computeMechanicalProperties(this.evalResult);
    }
    this.render();
    requestAnimationFrame(() => {
      if (this.isOpen) this.render();
    });
  }

  close() {
    if (!this.modalEl) return;
    this._stopAnim();
    this.isOpen = false;
    this.modalEl.classList.add('hidden');
  }

  toggle() {
    if (this.isOpen) this.close();
    else this.open();
  }

  _stopAnim() {
    if (this.animId) {
      cancelAnimationFrame(this.animId);
      this.animId = 0;
    }
    this.isAnimating = false;
    if (this.runTensileBtn) {
      this.runTensileBtn.textContent = '▶ Çekme Testini Başlat';
      this.runTensileBtn.disabled = false;
    }
  }

  updateEvaluation(evalResult) {
    this.evalResult = evalResult;
    const sig = evalResult ? JSON.stringify(evalResult.params) : '';
    const changed = sig !== this._lastSig;
    this._lastSig = sig;
    this.mech = evalResult ? computeMechanicalProperties(evalResult) : null;
    if (changed && !this.isAnimating) {
      this.progress = 1;
    }
    if (this.isOpen) this.render();
  }

  /**
   * ~1.9 saniyelik canlı çekme ve kopma animasyonunu çalıştırır (Promise döndürür).
   */
  startTensileTest(durationMs = 1900) {
    if (!this.evalResult) return Promise.resolve(null);
    this._stopAnim();
    this.mech = computeMechanicalProperties(this.evalResult);
    this.progress = 0;
    this.isAnimating = true;
    if (this.runTensileBtn) {
      this.runTensileBtn.textContent = '⏳ Çekme Testi Sürüyor…';
      this.runTensileBtn.disabled = true;
    }

    const t0 = performance.now();
    const dur = Math.max(120, Number(durationMs) || 1900);

    return new Promise((resolve) => {
      const step = (now) => {
        if (!this.isAnimating) {
          resolve(this.mech);
          return;
        }
        const raw = clamp((now - t0) / dur, 0, 1);
        this.progress = raw;
        this.render();
        if (raw < 1) {
          this.animId = requestAnimationFrame(step);
        } else {
          this._stopAnim();
          this.progress = 1;
          this.render();
          resolve(this.mech);
        }
      };
      this.animId = requestAnimationFrame(step);
    });
  }

  render() {
    if (!this.isOpen || !this.mech) return;
    const m = this.mech;
    drawTensileCanvas(this.tensileCanvas, m, this.progress);
    drawCharpyCanvas(this.charpyCanvas, m);

    if (this.summaryEl) {
      const done = this.progress >= 0.995;
      const cls = m.verdictClass;
      this.summaryEl.innerHTML =
        `<span class="ndt-pill ${cls}">${done ? `KOPMA: ${m.fractureLocationLabel}` : 'ÇEKME TESTİ SÜRÜYOR…'}</span>` +
        `<span>Mod: <strong>${m.fractureModeLabel}</strong> • ` +
        `Çekme Dayanımı (R_m): <strong>${m.utsMPa} MPa</strong> • ` +
        `Kopma Uzaması (ε): <strong>%${m.elongPct}</strong> • ` +
        `PWHT: <strong>${m.pwhtName}</strong></span>`;
    }

    if (this.readoutEl) {
      this.readoutEl.className = `ndt-ut-readout${m.verdictClass === 'fail' ? ' alert' : ''}`;
      this.readoutEl.textContent = m.explanation;
    }
  }
}
