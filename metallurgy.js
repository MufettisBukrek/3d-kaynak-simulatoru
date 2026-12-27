/**
 * metallurgy.js — İleri Kaynak Metalurjisi Diyagram Modülü (ES Module)
 *
 * Sekme 1: Canlı Schaeffler–Bystram Faz & Seyrelme (%D) Diyagramı (Canvas)
 * Sekme 2: Mini CCT / Sürekli Soğuma (Δt_8/5) & PWHT Isıl Çevrim Diyagramı (Canvas)
 *
 * Saf HTML5 Canvas — Harici kütüphane gerektirmez.
 */
import { MATERIALS, CONSUMABLES, PWHT_OPTIONS } from './data.js';

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const round = (v, d = 1) => {
  const f = Math.pow(10, d);
  return Math.round(v * f) / f;
};

// ============================================================================
// 1. SCHAEFFLER–BYSTRAM KİMYASAL EŞDEĞER VERİ TABANI (Cr_eş, Ni_eş)
// ============================================================================
const FERROUS_SCHAEFFLER_MATERIALS = new Set([
  'LOW_CARBON_STEEL',
  'HIGH_CE_STEEL',
  'AUSTENITIC_SS',
  'DUPLEX_SS_2205',
  'FERRITIC_SS_430',
  'DISSIMILAR_CS_304'
]);

const BASE_EQUIVALENTS = {
  LOW_CARBON_STEEL: {
    isDissimilar: false,
    a: { label: 'S235 Düşük C Çelik', short: 'S235', crEq: 0.6, niEq: 3.4, color: '#38bdf8' }
  },
  HIGH_CE_STEEL: {
    isDissimilar: false,
    a: { label: 'Yüksek C_eş Çelik (0.62)', short: 'Yüksek C_eş', crEq: 1.9, niEq: 8.6, color: '#f97316' }
  },
  AUSTENITIC_SS: {
    isDissimilar: false,
    a: { label: 'AISI 304 (18Cr-8Ni)', short: 'AISI 304', crEq: 18.8, niEq: 10.4, color: '#22d3ee' }
  },
  DUPLEX_SS_2205: {
    isDissimilar: false,
    a: { label: 'Dubleks 2205 (22Cr-5.5Ni-3Mo)', short: '2205', crEq: 25.6, niEq: 8.9, color: '#a855f7' }
  },
  FERRITIC_SS_430: {
    isDissimilar: false,
    a: { label: 'Ferritik AISI 430 (%17 Cr)', short: 'AISI 430', crEq: 17.4, niEq: 2.2, color: '#fbbf24' }
  },
  DISSIMILAR_CS_304: {
    isDissimilar: true,
    a: { label: 'Ana Metal A: Karbon Çeliği', short: 'AM-A (CS)', crEq: 0.6, niEq: 3.6, color: '#fb923c' },
    b: { label: 'Ana Metal B: AISI 304', short: 'AM-B (304)', crEq: 18.8, niEq: 10.4, color: '#22d3ee' }
  }
};

const FILLER_EQUIVALENTS = {
  ER309L: { short: 'ER309L (23Cr-13Ni)', crEq: 23.8, niEq: 13.4, isStainless: true },
  E309LT_1: { short: 'E309LT-1 Özlü (23Cr-13Ni)', crEq: 23.6, niEq: 13.2, isStainless: true },
  ER308L: { short: 'ER308L (19.5Cr-10Ni)', crEq: 19.8, niEq: 10.5, isStainless: true },
  E308LT_1: { short: 'E308LT-1 Özlü (19.5Cr-10Ni)', crEq: 19.6, niEq: 10.4, isStainless: true },
  ER2209: { short: 'ER2209 (22.5Cr-9Ni-3Mo)', crEq: 25.8, niEq: 10.2, isStainless: true },
  E2209T_1: { short: 'E2209T-1 Özlü (22.5Cr-9Ni)', crEq: 25.5, niEq: 10.1, isStainless: true },
  ER70S_6: { short: 'ER70S-6 (Karbon Çeliği)', crEq: 1.1, niEq: 3.6, isStainless: false },
  E71T_8: { short: 'E71T-8 (Bazik Özlü CS)', crEq: 0.9, niEq: 3.8, isStainless: false },
  E71T_1: { short: 'E71T-1 (Rutil Özlü CS)', crEq: 0.9, niEq: 3.5, isStainless: false },
  E7018_BASIC: { short: 'E7018 (Bazik Çelik)', crEq: 0.8, niEq: 3.4, isStainless: false },
  E6013_RUTILE: { short: 'E6013 (Rutil Çelik)', crEq: 0.6, niEq: 3.1, isStainless: false },
  E6010_CELLULOSIC: { short: 'E6010 (Selülozik Çelik)', crEq: 0.6, niEq: 3.0, isStainless: false },
  SAW_BASIC: { short: 'SAW S2 + Bazik Toz', crEq: 0.9, niEq: 3.4, isStainless: false },
  SAW_RUTILE: { short: 'SAW S2 + Rutil Toz', crEq: 0.8, niEq: 3.2, isStainless: false }
};

const METHOD_NOMINAL_DILUTION = {
  TIG: 24,
  MIG_MAG: 28,
  FCAW: 27,
  SMAW: 26,
  SAW: 54,
  PAW: 62,
  LBW: 72,
  EBW: 75,
  OAW: 38,
  RSW: 100,
  ESW: 48
};

/**
 * Verilen (Cr_eş, Ni_eş) koordinatının Schaeffler diyagramındaki faz bölgesini sınıflandırır.
 */
export function classifySchaefflerPoint(crEq, niEq) {
  // Temel sınır fonksiyonları
  // 1) A / A+M (Martenzit başlangıç sınırı, Cr <= 15.2 için): (0, 21.5) -> (15.2, 9.6)
  const niAusteniteMartensite = 21.5 - 0.783 * crEq;
  // 2) 0% δ-Ferrit sınırı (A / A+F): (15.2, 9.6) -> (26.0, 20.1)
  const niZeroFerrite = 9.6 + 0.972 * (crEq - 15.2);
  // 3) %5 δ-Ferrit çizgisi: (16.6, 9.4) -> (27.5, 19.2)
  const ni5Ferrite = 9.4 + 0.899 * (crEq - 16.6);
  // 4) %10 δ-Ferrit çizgisi: (18.0, 9.1) -> (29.2, 18.7)
  const ni10Ferrite = 9.1 + 0.857 * (crEq - 18.0);
  // 5) %100 Ferrit üst sınırı (A+F / F): (19.2, 5.2) -> (32.0, 15.0)
  const niFullFerrite = 5.2 + 0.766 * (crEq - 19.2);
  // 6) A+F / A+M+F alt sınırı (15.2, 9.6) -> (19.2, 5.2)
  const niTripleUpper = 9.6 - 1.10 * (crEq - 15.2);
  // 7) Saf Martenzit üst sınırı: (0, 13.0) -> (12.2, 6.8) -> (16.5, 0)
  const niPureMartensite = crEq <= 12.2
    ? 13.0 - 0.508 * crEq
    : 6.8 - 1.581 * (crEq - 12.2);

  if (crEq < 15.2) {
    if (niEq >= niAusteniteMartensite) {
      return {
        code: 'A',
        zone: 'Saf Östenit (A — %0 δ-Ferrit)',
        ferritePct: 0,
        riskLevel: 'warn',
        riskText: 'Tam östenitik katılaşma: S/P safsızlıklarıyla düşük ergimeli tane sınırı filmi ve sıcak çatlak riski taşır.'
      };
    }
    if (niEq <= Math.max(0, niPureMartensite)) {
      return {
        code: 'M',
        zone: 'Martenzit (M — Sert & Gevrek)',
        ferritePct: 0,
        riskLevel: 'critical',
        riskText: 'Yüksek sertlik ve hidrojen kaynaklı soğuk çatlak riski! Düşük Cr/Ni çeliklerde CCT soğuma hızı belirleyicidir.'
      };
    }
    // (12.2, 6.8) - (15.2, 9.6) - (19.2, 5.2) üçgeni kontrolü
    if (crEq >= 12.2 && niEq <= 6.8 + 0.933 * (crEq - 12.2) && niEq >= 6.8 - 0.228 * (crEq - 12.2)) {
      return {
        code: 'AMF',
        zone: 'Östenit + Martenzit + Ferrit (Ö+M+F)',
        ferritePct: 4,
        riskLevel: 'critical',
        riskText: 'Kısmi martenzit oluşumu nedeniyle füzyon sınırında gevrekleşme ve soğuk çatlak riski mevcuttur.'
      };
    }
    if (crEq >= 12.2 && niEq < 6.8) {
      return {
        code: 'MF',
        zone: 'Martenzit + Ferrit (M+F)',
        ferritePct: 25,
        riskLevel: 'critical',
        riskText: 'Martenzit + iri ferrit karışımı; düşük darbe tokluğu ve çatlama riski.'
      };
    }
    return {
      code: 'AM',
      zone: 'Östenit + Martenzit (Ö+M — Gevrek Geçiş)',
      ferritePct: 0,
      riskLevel: 'critical',
      riskText: 'Aşırı seyrelme veya yetersiz Cr/Ni nedeniyle dikişte kırılgan martenzit fazı oluşur!'
    };
  }

  // crEq >= 15.2
  if (niEq >= niZeroFerrite) {
    return {
      code: 'A',
      zone: 'Saf Östenit (A — %0 δ-Ferrit)',
      ferritePct: 0,
      riskLevel: 'warn',
      riskText: 'δ-ferrit içermez (%0 δ-F): Katılaşma (sıcak) çatlağına duyarlı tam östenitik bölge.'
    };
  }

  if (crEq <= 19.2 && niEq < niTripleUpper) {
    if (niEq >= Math.max(0, 6.8 - 0.228 * (crEq - 12.2))) {
      return {
        code: 'AMF',
        zone: 'Östenit + Martenzit + Ferrit (Ö+M+F)',
        ferritePct: 6,
        riskLevel: 'critical',
        riskText: 'Geçiş üçgeni: Dikişte kısmi martenzit oluşumu ve soğuk çatlak tehlikesi!'
      };
    }
    const mLine = 6.8 - 1.581 * (crEq - 12.2);
    if (niEq < mLine) {
      return {
        code: 'M',
        zone: 'Martenzit (M)',
        ferritePct: 0,
        riskLevel: 'critical',
        riskText: 'Kırılgan martenzitik yapı.'
      };
    }
    return {
      code: 'MF',
      zone: 'Martenzit + Ferrit (M+F)',
      ferritePct: 35,
      riskLevel: 'critical',
      riskText: 'Kaba ferrit + martenzit karışımı; düşük tokluk.'
    };
  }

  if (niEq <= niFullFerrite) {
    if (crEq < 19.8 && niEq < 5.2 * (1 - (crEq - 19.2) / 0.6)) {
      return {
        code: 'MF',
        zone: 'Martenzit + Ferrit (M+F)',
        ferritePct: 60,
        riskLevel: 'warn',
        riskText: 'Ferrit ağırlıklı M+F yapısı; iri tane gevrekliği riski.'
      };
    }
    return {
      code: 'F',
      zone: 'Ferrit (F — %100 δ/α-Ferrit)',
      ferritePct: 100,
      riskLevel: 'warn',
      riskText: 'Allotropik dönüşümsüz HMK ferritik bölge: Yüksek ısıda iri tane büyümesi ve gevreklik (PWHT ile inceltilemez).'
    };
  }

  // A + F bölgesi (niFullFerrite < niEq < niZeroFerrite)
  if (niEq <= ni5Ferrite && niEq >= ni10Ferrite) {
    const fEst = round(5 + ((ni5Ferrite - niEq) / Math.max(0.2, ni5Ferrite - ni10Ferrite)) * 5, 1);
    return {
      code: 'AF_SAFE',
      zone: `Östenit + %${fEst} δ-Ferrit (GÜVENLİ PENCERE)`,
      ferritePct: fEst,
      riskLevel: 'ok',
      riskText: 'İdeal paslanmaz dikiş penceresi (%5–10 δ-Ferrit): P/S safsızlıklarını çözerek sıcak çatlağı önler, σ fazı ve martenzit oluşturmaz.'
    };
  }

  if (niEq > ni5Ferrite) {
    const fEst = round(clamp(((niZeroFerrite - niEq) / Math.max(0.2, niZeroFerrite - ni5Ferrite)) * 5, 0.5, 4.9), 1);
    return {
      code: 'AF_LOW',
      zone: `Östenit + %${fEst} δ-Ferrit (Düşük Ferrit)`,
      ferritePct: fEst,
      riskLevel: 'ok',
      riskText: 'Düşük δ-ferritli östenitik yapı; sıcak çatlak direnci sınırda kabul edilebilir.'
    };
  }

  // niEq < ni10Ferrite -> %10..%100 arası δ-ferrit
  const span = Math.max(0.4, ni10Ferrite - niFullFerrite);
  const fEst = round(clamp(10 + ((ni10Ferrite - niEq) / span) * 85, 10.5, 95), 0);
  const isDuplexIdeal = fEst >= 35 && fEst <= 65;
  return {
    code: isDuplexIdeal ? 'AF_DUPLEX' : 'AF_HIGH',
    zone: isDuplexIdeal
      ? `Dubleks Östenit + ~%${fEst} δ-Ferrit`
      : `Östenit + ~%${fEst} δ-Ferrit (Yüksek Ferrit)`,
    ferritePct: fEst,
    riskLevel: fEst > 70 ? 'warn' : 'ok',
    riskText: isDuplexIdeal
      ? 'Dubleks 2205 dengeli faz bölgesi; ancak yavaş soğumada 560–980 °C σ (sigma) fazı çökelmesine dikkat edilmelidir.'
      : fEst > 30
      ? 'Yüksek δ-ferrit oranı: Uzun süre 560–980 °C bandında kalırsa kırılgan σ fazı riski artar.'
      : 'Tampon tel / orta δ-ferritli östenitik bölge; seyrelmeye karşı güvenli rezerv sağlar.'
  };
}

/**
 * Mevcut değerlendirme sonucu için Schaeffler–Bystram hesap özetini üretir.
 */
export function computeSchaefflerState(ev) {
  if (!ev || !ev.params) return null;
  const matId = ev.params.material;
  const mat = MATERIALS[matId];
  const isFerrous = FERROUS_SCHAEFFLER_MATERIALS.has(matId);
  if (ev.params.method === 'CW' || ev.params.method === 'HPW' || ev.params.method === 'USW') {
    return {
      applicable: false,
      materialName: mat ? mat.name : matId,
      notice:
        `${ev.params.method} katı hal basınç kaynağı olduğundan sıvı ergime havuzu ve alaşım seyrelmesi (%D) oluşmaz. ` +
        `Sıcaklık/dönüşüm davranışını "2. CCT / Δt₈/₅ & PWHT" sekmesinden inceleyebilirsiniz.`
    };
  }
  if (!isFerrous) {
    return {
      applicable: false,
      materialName: mat ? mat.name : matId,
      notice:
        `Schaeffler–Bystram diyagramı yalnızca Fe–Cr–Ni esaslı çelik ve paslanmaz çelik sistemlerine özgüdür. ` +
        `Seçili malzeme (${mat ? mat.shortName : matId}) için yaşlanma, yeniden kristalleşme veya katı hal termal çevrimini "2. CCT / Δt₈/₅ & PWHT" sekmesinden inceleyiniz.`
    };
  }

  const baseInfo = BASE_EQUIVALENTS[matId];
  const consId = ev.params.consumable;
  const filler = ev.params.method === 'TW'
    ? { short: 'Termit Sıvı Fe (Fe₂O₃+2Al)', crEq: 0.7, niEq: 4.2, isStainless: false }
    : ev.params.method === 'ESW'
    ? { short: 'ESW Elektrot Teli (S2Mo / EM12K)', crEq: 1.0, niEq: 3.8, isStainless: false }
    : (consId && FILLER_EQUIVALENTS[consId] ? FILLER_EQUIVALENTS[consId] : null);
  const consObj = consId ? CONSUMABLES[consId] : null;
  const hasIncompatibleNonFerrousFiller = Boolean(
    consObj && consObj.kind === 'filler_wire' && !filler
  );

  // Seyrelme oranı (%D): DISSIMILAR_CS_304'te evaluateWeld'in dilutionPct değerini birebir kullan
  let dilutionPct = ev.dilutionPct;
  if (!Number.isFinite(dilutionPct)) {
    if (ev.isSolidState) {
      dilutionPct = 100;
    } else if (!filler) {
      dilutionPct = 100; // Otojen (dolgusuz LBW/EBW/PAW/OAW/RSW)
    } else {
      const baseD = METHOD_NOMINAL_DILUTION[ev.params.method] ?? 30;
      const heatAdj = clamp(((ev.heatInputKjMm || 0.8) - 0.85) * 12, -6, 18);
      dilutionPct = round(clamp(baseD + heatAdj, 15, 85), 1);
    }
  }
  const dFrac = clamp(dilutionPct / 100, 0, 1);

  // Ana metal etkin karışım noktası
  let baseMix;
  if (baseInfo.isDissimilar) {
    // Yüksek seyrelmede (>%31) yüksek ısı iletkenlikli karbon çeliği ergime payı ve C alımı artar
    const csShare = dilutionPct > 36 ? 0.68 : dilutionPct > 31 ? 0.60 : 0.50;
    const co2CarbonBoost = ev.params.shielding === 'CO2_100' ? 1.2 : 0;
    baseMix = {
      label: `Ana Metal Karışımı (%${Math.round(csShare * 100)} CS + %${Math.round((1 - csShare) * 100)} 304)`,
      short: 'AM Karışım',
      crEq: round(baseInfo.a.crEq * csShare + baseInfo.b.crEq * (1 - csShare), 2),
      niEq: round(baseInfo.a.niEq * csShare + baseInfo.b.niEq * (1 - csShare) + co2CarbonBoost, 2)
    };
  } else {
    baseMix = { ...baseInfo.a };
  }

  let weldPoint;
  if (filler && !ev.isSolidState) {
    weldPoint = {
      crEq: round(baseMix.crEq * dFrac + filler.crEq * (1 - dFrac), 2),
      niEq: round(baseMix.niEq * dFrac + filler.niEq * (1 - dFrac), 2)
    };
  } else {
    weldPoint = { crEq: baseMix.crEq, niEq: baseMix.niEq };
  }

  let phase = classifySchaefflerPoint(weldPoint.crEq, weldPoint.niEq);

  // DISSIMILAR_CS_304 için evaluateWeld ile tam tutarlılık
  if (matId === 'DISSIMILAR_CS_304' && ev.schaefflerZone) {
    if (dilutionPct > 36 || (filler && !filler.isStainless) || (consId === 'ER308L' || consId === 'E308LT_1')) {
      phase = {
        ...phase,
        zone: ev.schaefflerZone,
        riskLevel: 'critical',
        riskText:
          filler && !filler.isStainless
            ? `${filler.short} teli havuzun Cr/Ni oranını çökertti; dikiş kırılgan martenzit bölgesinde!`
            : (consId === 'ER308L' || consId === 'E308LT_1')
            ? `${filler.short} farklı metal kaynağında yeterli Cr/Ni tamponuna sahip değil; seyrelmeyle martenzit oluşur (ER309L seçin).`
            : `Aşırı seyrelme (%${dilutionPct} > %35) dikişi Schaeffler–Bystram martenzit bölgesine itti!`
      };
    } else if (dilutionPct > 31) {
      phase = {
        ...phase,
        zone: ev.schaefflerZone,
        riskLevel: 'warn',
        riskText: `Seyrelme (%${dilutionPct}) %30 güvenlik sınırının hemen üzerinde; kısmi martenzit riski mevcut.`
      };
    }
  }

  if (hasIncompatibleNonFerrousFiller) {
    phase = {
      code: 'IMC_ERR',
      zone: `Uyumsuz Demir Dışı Tel (${consObj.shortName}) — Kırılgan İntermetalik!`,
      ferritePct: 0,
      riskLevel: 'critical',
      riskText: `Çelik/paslanmaz kaynağında ${consObj.shortName} kullanılması Fe–Al / Fe–Ti / Fe–Cu kırılgan fazları ve sıcak çatlak üretir.`
    };
  }

  return {
    applicable: true,
    materialId: matId,
    materialName: mat ? mat.shortName : matId,
    isDissimilar: baseInfo.isDissimilar,
    baseA: baseInfo.a,
    baseB: baseInfo.b || null,
    baseMix,
    filler: !ev.isSolidState ? filler : null,
    isAutogenous: Boolean(ev.isSolidState || !filler),
    dilutionPct: ev.isSolidState || !filler ? 100 : dilutionPct,
    weldPoint,
    phase
  };
}

// ============================================================================
// 2. SCHAEFFLER–BYSTRAM CANVAS ÇİZİCİ
// ============================================================================
function drawSchaefflerCanvas(canvas, ev, st) {
  if (!canvas) return;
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

  ctx.fillStyle = '#090e16';
  ctx.fillRect(0, 0, W, H);

  const pad = { top: 24, right: 20, bottom: 38, left: 48 };
  const pw = Math.max(60, W - pad.left - pad.right);
  const ph = Math.max(60, H - pad.top - pad.bottom);

  const CR_MAX = 32;
  const NI_MAX = 28;
  const X = (cr) => pad.left + (clamp(cr, 0, CR_MAX) / CR_MAX) * pw;
  const Y = (ni) => pad.top + ph - (clamp(ni, 0, NI_MAX) / NI_MAX) * ph;

  const fillPoly = (pts, fill, stroke = null, lw = 1.2) => {
    ctx.beginPath();
    pts.forEach(([cr, ni], i) => (i === 0 ? ctx.moveTo(X(cr), Y(ni)) : ctx.lineTo(X(cr), Y(ni))));
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.stroke();
    }
  };

  // Arka plan faz bölgeleri (poligon dolguları)
  ctx.save();
  ctx.beginPath();
  ctx.rect(pad.left, pad.top, pw, ph);
  ctx.clip();

  // 1) Östenit (A)
  fillPoly(
    [[0, 28], [0, 21.5], [15.2, 9.6], [26.0, 20.1], [32, 26.0], [32, 28]],
    'rgba(56, 189, 248, 0.10)'
  );
  // 2) Östenit + Martenzit (Ö+M)
  fillPoly(
    [[0, 21.5], [15.2, 9.6], [12.2, 6.8], [0, 13.0]],
    'rgba(244, 63, 94, 0.13)'
  );
  // 3) Martenzit (M)
  fillPoly(
    [[0, 13.0], [12.2, 6.8], [16.5, 0], [0, 0]],
    'rgba(239, 68, 68, 0.20)'
  );
  // 4) Ö+M+F Üçgeni
  fillPoly(
    [[12.2, 6.8], [15.2, 9.6], [19.2, 5.2]],
    'rgba(249, 115, 22, 0.18)'
  );
  // 5) M+F Bölgesi
  fillPoly(
    [[12.2, 6.8], [19.2, 5.2], [19.8, 0], [16.5, 0]],
    'rgba(245, 158, 11, 0.14)'
  );
  // 6) Östenit + Ferrit (Ö+F) genel bölge
  fillPoly(
    [[15.2, 9.6], [26.0, 20.1], [32, 26.0], [32, 15.0], [19.2, 5.2]],
    'rgba(168, 85, 247, 0.09)'
  );
  // 7) Ferrit (F)
  fillPoly(
    [[19.8, 0], [19.2, 5.2], [32, 15.0], [32, 0]],
    'rgba(234, 179, 8, 0.13)'
  );
  // 8) GÜVENLİ PENCERE: Östenit + %5–10 δ-Ferrit (Yeşil Vurgulu Koridor!)
  fillPoly(
    [[16.6, 9.4], [27.5, 19.2], [29.2, 18.7], [18.0, 9.1]],
    'rgba(16, 185, 129, 0.30)',
    'rgba(52, 211, 153, 0.85)',
    1.6
  );

  // Izgara çizgileri
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.11)';
  ctx.lineWidth = 1;
  for (let cr = 4; cr < CR_MAX; cr += 4) {
    ctx.beginPath(); ctx.moveTo(X(cr), pad.top); ctx.lineTo(X(cr), pad.top + ph); ctx.stroke();
  }
  for (let ni = 4; ni < NI_MAX; ni += 4) {
    ctx.beginPath(); ctx.moveTo(pad.left, Y(ni)); ctx.lineTo(pad.left + pw, Y(ni)); ctx.stroke();
  }

  // Ana faz sınır çizgileri
  const strokeSeg = (pts, col, lw = 1.6, dash = []) => {
    ctx.save();
    ctx.setLineDash(dash);
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.beginPath();
    pts.forEach(([cr, ni], i) => (i === 0 ? ctx.moveTo(X(cr), Y(ni)) : ctx.lineTo(X(cr), Y(ni))));
    ctx.stroke();
    ctx.restore();
  };

  strokeSeg([[0, 21.5], [15.2, 9.6]], 'rgba(248, 113, 113, 0.72)', 1.7);
  strokeSeg([[0, 13.0], [12.2, 6.8], [16.5, 0]], 'rgba(239, 68, 68, 0.80)', 1.7);
  strokeSeg([[15.2, 9.6], [28.0, 22.0]], 'rgba(56, 189, 248, 0.75)', 1.6); // %0 Ferrit
  strokeSeg([[12.2, 6.8], [15.2, 9.6], [19.2, 5.2], [12.2, 6.8]], 'rgba(251, 146, 60, 0.72)', 1.4);
  strokeSeg([[19.2, 5.2], [19.8, 0]], 'rgba(250, 204, 21, 0.65)', 1.4);
  strokeSeg([[19.2, 5.2], [32.0, 15.0]], 'rgba(250, 204, 21, 0.75)', 1.6); // %100 Ferrit
  // Eş-ferrit kesikli çizgileri (%20, %40)
  strokeSeg([[18.5, 8.0], [31.5, 19.2]], 'rgba(192, 132, 252, 0.36)', 1.1, [5, 4]);
  strokeSeg([[18.9, 6.7], [32.0, 17.2]], 'rgba(192, 132, 252, 0.36)', 1.1, [5, 4]);

  // Bölge Etiketleri
  const lbl = (cr, ni, txt, col, size = 10.5) => {
    ctx.font = `700 ${size}px "JetBrains Mono", Consolas, monospace`;
    ctx.fillStyle = col;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(txt, X(cr), Y(ni));
  };
  lbl(9.5, 22.5, 'ÖSTENİT (A)', 'rgba(125, 211, 252, 0.85)', 11);
  lbl(9.5, 20.6, '(%0 δ-F • Sıcak Çatlak Riski)', 'rgba(125, 211, 252, 0.62)', 8.8);
  lbl(6.2, 13.8, 'Ö + M', 'rgba(253, 164, 175, 0.85)', 10.5);
  lbl(5.6, 5.6, 'MARTENZİT (M)', 'rgba(252, 165, 165, 0.92)', 11);
  lbl(5.6, 3.8, '(Sert & Soğuk Çatlak)', 'rgba(252, 165, 165, 0.68)', 8.8);
  lbl(15.6, 6.9, 'Ö+M+F', 'rgba(253, 186, 116, 0.9)', 9.2);
  lbl(16.7, 2.5, 'M+F', 'rgba(253, 224, 71, 0.82)', 9.5);
  lbl(26.5, 5.2, 'FERRİT (F)', 'rgba(253, 224, 71, 0.9)', 11);
  lbl(26.5, 3.5, '(İri Tane Gevrekliği)', 'rgba(253, 224, 71, 0.68)', 8.8);
  lbl(26.2, 13.2, 'Ö + δ-FERRİT', 'rgba(216, 180, 254, 0.82)', 10);

  // Güvenli pencere eğik etiketi
  ctx.save();
  ctx.translate(X(22.6), Y(14.3));
  ctx.rotate(-Math.atan2((Y(9.3) - Y(19.0)), (X(28.3) - X(17.3))));
  ctx.font = '800 9.4px "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle = '#6ee7b7';
  ctx.textAlign = 'center';
  ctx.fillText('Ö + %5–10 δ-F (GÜVENLİ)', 0, 0);
  ctx.restore();

  // --------------------------------------------------------------------------
  // CANLI NOKTALAR VE SEYRELME (%D) VEKTÖRÜ
  // --------------------------------------------------------------------------
  const drawNode = (cr, ni, color, ringCol, title, offsetDir = 1) => {
    const px = X(cr);
    const py = Y(ni);
    ctx.save();
    ctx.beginPath();
    ctx.arc(px, py, 5.2, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.strokeStyle = ringCol;
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();

    ctx.font = '700 9.6px "Segoe UI", system-ui, sans-serif';
    const tw = ctx.measureText(title).width;
    const bw = tw + 10;
    const bh = 16;
    let bx = px + 8;
    if (bx + bw > pad.left + pw - 4) bx = px - bw - 8;
    bx = clamp(bx, pad.left + 3, pad.left + pw - bw - 3);
    let by = py + (offsetDir > 0 ? -bh - 5 : 6);
    by = clamp(by, pad.top + 3, pad.top + ph - bh - 3);

    ctx.fillStyle = 'rgba(10, 15, 24, 0.90)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f1f5f9';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, bx + 5, by + bh / 2 + 0.5);
    ctx.restore();
  };

  if (st && st.applicable) {
    if (st.isDissimilar && st.baseB) {
      // Ana Metal A ↔ Ana Metal B bağlantı çizgisi
      strokeSeg(
        [[st.baseA.crEq, st.baseA.niEq], [st.baseB.crEq, st.baseB.niEq]],
        'rgba(226, 232, 240, 0.52)',
        1.5,
        [4, 4]
      );
      drawNode(st.baseA.crEq, st.baseA.niEq, st.baseA.color, '#090e16', st.baseA.short, -1);
      drawNode(st.baseB.crEq, st.baseB.niEq, st.baseB.color, '#090e16', st.baseB.short, 1);
      drawNode(st.baseMix.crEq, st.baseMix.niEq, '#cbd5e1', '#090e16', st.baseMix.short, -1);
    } else {
      drawNode(st.baseA.crEq, st.baseA.niEq, st.baseA.color, '#090e16', `AM: ${st.baseA.short}`, -1);
    }

    if (st.filler) {
      // Dolgu Teli → Ana Metal Karışımı Seyrelme (%D) Vektörü
      strokeSeg(
        [[st.filler.crEq, st.filler.niEq], [st.baseMix.crEq, st.baseMix.niEq]],
        'rgba(192, 132, 252, 0.80)',
        2.0,
        [6, 4]
      );
      // Dolgu -> Havuz yön oku
      strokeSeg(
        [[st.filler.crEq, st.filler.niEq], [st.weldPoint.crEq, st.weldPoint.niEq]],
        '#e879f9',
        2.4
      );
      drawNode(st.filler.crEq, st.filler.niEq, '#c084fc', '#090e16', `Tel: ${st.filler.short.split(' ')[0]}`, 1);
    }

    // Kaynak Havuzu Hedef Noktası (Parlak Halka)
    const wx = X(st.weldPoint.crEq);
    const wy = Y(st.weldPoint.niEq);
    const wCol =
      st.phase.riskLevel === 'critical'
        ? '#ef4444'
        : st.phase.riskLevel === 'warn'
        ? '#f59e0b'
        : '#10b981';

    ctx.beginPath();
    ctx.arc(wx, wy, 10.5, 0, Math.PI * 2);
    ctx.fillStyle =
      st.phase.riskLevel === 'critical'
        ? 'rgba(239, 68, 68, 0.28)'
        : st.phase.riskLevel === 'warn'
        ? 'rgba(245, 158, 11, 0.26)'
        : 'rgba(16, 185, 129, 0.30)';
    ctx.fill();

    drawNode(
      st.weldPoint.crEq,
      st.weldPoint.niEq,
      wCol,
      '#ffffff',
      `HAVUZ (%D=${st.dilutionPct}%)`,
      st.filler && Math.abs(st.weldPoint.niEq - st.filler.niEq) < 3.5 ? -1 : (st.weldPoint.niEq > 14 ? -1 : 1)
    );
  } else if (st && !st.applicable) {
    // Demir dışı bilgi kartı katmanı
    const cw = Math.min(pw - 28, 430);
    const ch = 82;
    const cx = pad.left + (pw - cw) / 2;
    const cy = pad.top + (ph - ch) / 2;
    ctx.fillStyle = 'rgba(11, 17, 27, 0.92)';
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.65)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cx, cy, cw, ch, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#22d3ee';
    ctx.font = '800 11px "JetBrains Mono", Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`DEMİR DIŞI / ÖZEL SİSTEM: ${st.materialName}`, cx + cw / 2, cy + 23);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 10.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillText('Schaeffler–Bystram diyagramı çelik ve paslanmaz çeliklere (Fe–Cr–Ni) özgüdür.', cx + cw / 2, cy + 44);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('Bu alaşımın dönüşüm / yaşlanma eğrisi için "2. CCT / Δt₈/₅ & PWHT" sekmesine geçin.', cx + cw / 2, cy + 63);
  }

  ctx.restore();

  // Çerçeve ve Eksen Değerleri
  ctx.strokeStyle = '#33455e';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(pad.left + 0.5, pad.top + 0.5, pw, ph);

  ctx.font = '10px "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle = '#8fa3bd';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (let cr = 0; cr <= CR_MAX; cr += 4) {
    ctx.fillText(String(cr), X(cr), pad.top + ph + 5);
  }
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let ni = 0; ni <= NI_MAX; ni += 4) {
    ctx.fillText(String(ni), pad.left - 6, Y(ni));
  }

  ctx.font = '700 10px "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle = '#cbd5e1';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText('Krom Eşdeğeri  Cr_eş = %Cr + %Mo + 1.5×%Si + 0.5×%Nb  →', pad.left + pw / 2, H - 3);

  ctx.save();
  ctx.translate(14, pad.top + ph / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Nikel Eşdeğeri  Ni_eş = %Ni + 30×%C + 0.5×%Mn  →', 0, 0);
  ctx.restore();
}

// ============================================================================
// 3. MİNİ CCT / SÜREKLİ SOĞUMA (Δt_8/5) VE PWHT ÇEVRİMİ
// ============================================================================
export function computeCctState(ev) {
  if (!ev || !ev.params) return null;
  const matId = ev.params.material;
  const mat = MATERIALS[matId];
  const pwhtId = ev.params.pwht || 'NONE';
  const pwht = PWHT_OPTIONS[pwhtId] || PWHT_OPTIONS.NONE;
  const coolRate = Math.max(2.0, Number(ev.coolingRate?.valueCPerSec) || 25);
  const methodId = ev.params.method;
  const preheat = (ev.isSolidState || methodId === 'ESW') ? 25 : Number(ev.params.preheat) || 0;
  const heatKj = Number(ev.heatInputKjMm) || 0.8;

  // Δt_8/5 (800 -> 500 °C geçiş süresi, sn) veya Alüminyum için Δt_380/250
  const isAl = matId === 'AL_2024_T6' || (matId === 'STEEL_AL_CLAD' && !ev.isSolidState);
  const tMaxPlot = isAl ? 700 : 1450;
  const peakT = methodId === 'CW'
    ? Number(ev.solidStateMetrics?.peakTempC) || 45
    : methodId === 'USW'
    ? Number(ev.solidStateMetrics?.peakTempC) || 195
    : methodId === 'HPW'
    ? clamp(Number(ev.solidStateMetrics?.tempC) || 1100, 350, tMaxPlot - 40)
    : ev.isSolidState
    ? round(clamp((mat?.meltingPointC || 1400) * ((ev.solidStateMetrics?.peakTempPctTm || ev.solidStateMetrics?.tempPctTm || 72) / 100), 360, tMaxPlot - 40), 0)
    : isAl
    ? 635
    : Math.min(tMaxPlot - 40, Math.max(1150, (mat?.meltingPointC || 1480) - 90));

  const dt85 = (methodId === 'CW' || methodId === 'USW')
    ? 0
    : methodId === 'TW'
    ? round(clamp(preheat >= 250 ? 36 + (preheat - 250) * 0.12 : 6.8 + preheat * 0.04, 6.0, 68), 1)
    : methodId === 'ESW'
    ? round(clamp(300 / Math.max(2.0, coolRate), 42, 160), 1)
    : round(clamp(300 / coolRate, 0.8, 220), 1);
  const dtAlCrit = round(clamp(130 / (coolRate * 0.52), 1.2, 140), 1);

  let regimeTitle = '';
  let regimeRisk = 'ok';
  let regimeDetail = '';

  if (methodId === 'CW') {
    regimeRisk = ev.status === 'fail' ? 'critical' : ev.status === 'warning' ? 'warn' : 'ok';
    regimeTitle = `CW Oda Sıcaklığı (T_pik ≈ ${peakT} °C << T_ykr — Faz Dönüşümü & ITAB Yok)`;
    regimeDetail = 'Dış ısı kullanılmadığından (E ≈ 0) soğuma eğrisi düz yatay olarak oda sıcaklığında kalır; ITAB yumuşaması, martenzit veya Cr₂₃C₆ çökelmesi gerçekleşmez.';
  } else if (methodId === 'USW') {
    regimeRisk = ev.status === 'fail' ? 'critical' : ev.status === 'warning' ? 'warn' : 'ok';
    regimeTitle = `USW Ergime Altı Akustik Sürtünme (T_pik ≈ ${peakT} °C — ITAB Yok)`;
    regimeDetail = '20–40 kHz ultrasonik titreşim lokal sürtünme sıcaklığını ~130–280 °C düzeyinde tutar; aşırı yaşlanma (overaging) veya kırılgan IMC faz dönüşümü oluşmaz.';
  } else if (methodId === 'ESW') {
    regimeRisk = ev.eswMetrics?.pwhtRefined ? 'ok' : (ev.status === 'fail' ? 'critical' : 'warn');
    regimeTitle = ev.eswMetrics?.pwhtRefined
      ? `ESW Çok Yavaş Soğuma (Δt8/5 ≈ ${dt85} s) + PWHT Tokluk İyileştirmesi`
      : `ESW Çok Yavaş Soğuma (Δt8/5 ≈ ${dt85} s) → Kaba Sütunsal Dendrit & CGHAZ`;
    regimeDetail = ev.eswMetrics?.pwhtRefined
      ? 'Menevişleme / Normalizasyon PWHT çevrimi çok geniş kaba taneli ESW ITAB yapısını incelterek darbe tokluğunu belirgin biçimde artırdı.'
      : 'ESW yüksek ısı girdisi çok yavaş soğumaya ve kaba taneli ITAB gevrekliğine yol açar; PWHT (Menevişleme / Normalizasyon) önerilir.';
  } else if (matId === 'HIGH_CE_STEEL') {
    if (dt85 < 11.5 && preheat < 175) {
      regimeRisk = pwhtId === 'TEMPER_650' ? 'warn' : 'critical';
      regimeTitle = pwhtId === 'TEMPER_650'
        ? `Hızlı Soğuma (Δt8/5 ≈ ${dt85} s) → Martenzit + 650 °C Menevişleme`
        : `Kritik Hız Aşıldı (Δt8/5 ≈ ${dt85} s < 12 s) → Kırılgan İğnesel Martenzit!`;
      regimeDetail = pwhtId === 'TEMPER_650'
        ? 'Soğumada M_s (295 °C) altında martenzit oluştu; 600–700 °C PWHT menevişlemesi sertliği düşürüp tokluğu yükseltti (ancak kaynak anı soğuk çatlağını önlemek için ≥215 °C ön ısıtma şarttır).'
        : 'Ön ısıtmasız hızlı soğuma beynit/perlit burnunu teğet geçip M_s (295 °C) altında sert HMT martenzite dönüştü. T_ön ≥ 215 °C ile eğriyi sağa kaydırın veya PWHT menevişleme uygulayın.';
    } else {
      regimeRisk = 'ok';
      regimeTitle = `Kontrollü Soğuma (Δt8/5 ≈ ${dt85} s) → Beynit / İnce Ferrit-Perlit`;
      regimeDetail = `T_ön = ${preheat} °C ön ısıtma soğuma eğrisini sağa kaydırarak saf martenzit bölgesinden çıkardı${pwhtId === 'TEMPER_650' ? '; 650 °C PWHT kalıntı gerilmeleri de giderdi.' : '.'}`;
    }
  } else if (matId === 'AUSTENITIC_SS') {
    const hitCarbide = heatKj > 1.25 || preheat > 120 || pwhtId === 'TEMPER_650';
    regimeRisk = pwhtId === 'TEMPER_650' ? 'critical' : hitCarbide ? 'warn' : 'ok';
    regimeTitle = hitCarbide
      ? `450–850 °C Bandında Uzun Kalış (Δt8/5 ≈ ${dt85} s) → Cr₂₃C₆ Duyarlılaşması!`
      : `Hızlı Geçiş (Δt8/5 ≈ ${dt85} s) → Karbürsüz Temiz Östenit`;
    regimeDetail = pwhtId === 'TEMPER_650'
      ? '600–700 °C PWHT eğrisi tam Cr₂₃C₆ karbür burnunun göbeğine oturarak tane sınırlarında krom fakirleşmesi yarattı!'
      : hitCarbide
      ? 'Yavaş soğuma eğrisi 450–850 °C Cr₂₃C₆ çökelme burnunu kesti; düşük ısı girdisi ve 0 °C ön ısıtma kullanılmalıdır.'
      : 'Soğuma eğrisi 450–850 °C Cr₂₃C₆ duyarlılaşma burnunu kesmeden güvenle indi.';
  } else if (matId === 'DUPLEX_SS_2205') {
    const tooFast = ev.coolingRate?.code === 'very_fast' || heatKj < 0.45;
    const hitSigma = ev.coolingRate?.code === 'slow' || heatKj > 1.45 || preheat > 155 || pwhtId === 'TEMPER_650';
    regimeRisk = hitSigma || tooFast ? 'critical' : 'ok';
    regimeTitle = hitSigma
      ? `Yavaş Soğuma / PWHT (Δt8/5 ≈ ${dt85} s) → 560–980 °C Kırılgan σ (Sigma) Fazı!`
      : tooFast
      ? `Aşırı Hızlı Soğuma (Δt8/5 ≈ ${dt85} s) → δ→γ Bastırıldı (%75+ δ-Ferrit Gevrekliği)`
      : `Dar Pencere Yakalandı (Δt8/5 ≈ ${dt85} s) → Dengeli %50 δ + %50 γ`;
    regimeDetail = hitSigma
      ? 'Eğri 560–980 °C intermetalik σ fazı burnunu kesti; darbe tokluğu dramatik biçimde düşer.'
      : tooFast
      ? 'Çok düşük ısı girdisi 1250→800 °C arasında östenit oluşumuna zaman tanımadı.'
      : 'Soğuma eğrisi hem aşırı δ-ferrit hem de σ fazı burnunun arasından güvenle geçti.';
  } else if (matId === 'FERRITIC_SS_430') {
    const coarse = heatKj > 1.05 || preheat > 150;
    regimeRisk = coarse || pwhtId !== 'NONE' ? 'warn' : 'ok';
    regimeTitle = pwhtId !== 'NONE'
      ? `PWHT ETKİSİZ — AISI 430 Allotropik Dönüşümsüz (İri Tane İnceltilemez!)`
      : coarse
      ? `>950 °C Bandında Uzun Kalış (Δt8/5 ≈ ${dt85} s) → Kalıcı İri Ferrit Tanesi`
      : `Düşük Isı Girdisi (Δt8/5 ≈ ${dt85} s) → Sınırlı Tane Büyümesi`;
    regimeDetail = pwhtId !== 'NONE'
      ? 'Ferritik AISI 430 ergimeye kadar α↔γ faz dönüşümü geçirmez; seçilen ısıl işlem kabalaşmış ITAB tanelerini kesinlikle inceltemez ve gevreklik sürer!'
      : 'Allotropik dönüşüm olmadığından aşırı ısıda büyüyen ferrit taneleri soğumada veya sonradan tavlamayla küçültülemez.';
  } else if (matId === 'AL_2024_T6') {
    if (pwhtId === 'TEMPER_650') {
      regimeRisk = 'critical';
      regimeTitle = '600–700 °C Hatalı PWHT — Ötektik Ergime Sınırı (502–638 °C) Aşıldı!';
      regimeDetail = 'Çelik menevişleme sıcaklığı Al 2024-T6 alaşımını kısmen ergitip tahrip eder; T6 Yeniden Yaşlandırma seçilmelidir.';
    } else if (pwhtId === 'T6_REAGE') {
      regimeRisk = 'ok';
      regimeTitle = `250–380 °C Overaging (${dtAlCrit} s) + T6 Yeniden Yaşlandırma Toparlanması`;
      regimeDetail = 'Kaynak soğumasında kabalaşan Al₂Cu (θ) çökeltileri 495 °C çözeltiye alma + su verme + 190 °C T6 yaşlandırma çevrimiyle yeniden ince θ\'\'/θ\' olarak çökeltildi.';
    } else {
      regimeRisk = heatKj > 1.0 ? 'warn' : 'ok';
      regimeTitle = `250–380 °C Kritik Bandı Geçişi (~${dtAlCrit} s) → Al₂Cu Aşırı Yaşlanma (Overaging)`;
      regimeDetail = 'Soğuma eğrisi 250–380 °C Al₂Cu (θ) kabalaşma burnundan geçerek ITAB yumuşama çukuru oluşturdu; T6 PWHT ile toparlanabilir.';
    }
  } else {
    regimeRisk = ev.status === 'fail' ? 'critical' : ev.status === 'warning' ? 'warn' : 'ok';
    regimeTitle = `${mat ? mat.shortName : matId} Termal Çevrimi (Δt8/5 ≈ ${dt85} s)`;
    regimeDetail = ev.pwhtInfo?.note || ev.hardnessSummary?.annotationText || 'Anlık ısı girdisi ve soğuma hızı eğrisi.';
  }

  return {
    materialId: matId,
    materialName: mat ? mat.shortName : matId,
    isAl,
    tMaxPlot,
    peakT,
    preheat,
    dt85,
    dtAlCrit,
    pwhtId,
    pwhtName: pwht.shortName,
    regimeTitle,
    regimeRisk,
    regimeDetail
  };
}

function drawCctCanvas(canvas, ev, cct) {
  if (!canvas || !cct) return;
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

  ctx.fillStyle = '#090e16';
  ctx.fillRect(0, 0, W, H);

  const pad = { top: 24, right: 22, bottom: 38, left: 52 };
  const pw = Math.max(60, W - pad.left - pad.right);
  const ph = Math.max(60, H - pad.top - pad.bottom);

  const LOG_MIN = -1; // 0.1 s
  const LOG_MAX = 4;  // 10,000 s
  const T_MAX = cct.tMaxPlot;

  const X = (sec) => {
    const lg = clamp(Math.log10(Math.max(0.1, sec)), LOG_MIN, LOG_MAX);
    return pad.left + ((lg - LOG_MIN) / (LOG_MAX - LOG_MIN)) * pw;
  };
  const Y = (tempC) => pad.top + ph - (clamp(tempC, 0, T_MAX) / T_MAX) * ph;

  ctx.save();
  ctx.beginPath();
  ctx.rect(pad.left, pad.top, pw, ph);
  ctx.clip();

  // Logaritmik ızgara
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.11)';
  ctx.lineWidth = 1;
  for (let lg = LOG_MIN; lg <= LOG_MAX; lg++) {
    const base = Math.pow(10, lg);
    const x0 = X(base);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
    ctx.beginPath(); ctx.moveTo(x0, pad.top); ctx.lineTo(x0, pad.top + ph); ctx.stroke();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.07)';
    for (const m of [2, 5]) {
      if (lg < LOG_MAX) {
        const xm = X(base * m);
        ctx.beginPath(); ctx.moveTo(xm, pad.top); ctx.lineTo(xm, pad.top + ph); ctx.stroke();
      }
    }
  }
  const tStep = cct.isAl ? 100 : 200;
  for (let t = tStep; t < T_MAX; t += tStep) {
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
    ctx.beginPath(); ctx.moveTo(pad.left, Y(t)); ctx.lineTo(pad.left + pw, Y(t)); ctx.stroke();
  }

  // C-Eğrisi (Dönüşüm Burnu) Çizici
  const drawNose = (tTop, tNose, tBot, secNose, secRight, fillCol, strokeCol, label, labelSec = null) => {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(X(secRight), Y(tTop));
    ctx.quadraticCurveTo(X(secNose * 0.72), Y((tTop + tNose) * 0.5), X(secNose), Y(tNose));
    ctx.quadraticCurveTo(X(secNose * 0.75), Y((tBot + tNose) * 0.5), X(secRight), Y(tBot));
    ctx.closePath();
    ctx.fillStyle = fillCol;
    ctx.fill();
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.font = '700 10px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = strokeCol;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, X(labelSec || secNose * 1.45), Y(tNose));
    ctx.restore();
  };

  const drawHLine = (temp, col, label, dash = [5, 4]) => {
    ctx.save();
    ctx.setLineDash(dash);
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(pad.left, Y(temp));
    ctx.lineTo(pad.left + pw, Y(temp));
    ctx.stroke();
    ctx.font = '700 9.4px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = col;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(label, pad.left + 6, Y(temp) - 2);
    ctx.restore();
  };

  // Kritik 800–500 °C (veya Al için 380–250 °C) ölçüm kuşağı
  if (cct.isAl) {
    ctx.fillStyle = 'rgba(251, 191, 36, 0.06)';
    ctx.fillRect(pad.left, Y(380), pw, Y(250) - Y(380));
  } else {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.05)';
    ctx.fillRect(pad.left, Y(800), pw, Y(500) - Y(800));
  }

  // Malzemeye Özel CCT Dönüşüm Burunları
  const mId = cct.materialId;
  if (mId === 'HIGH_CE_STEEL') {
    drawHLine(790, 'rgba(148, 163, 184, 0.65)', 'Ac₃ ≈ 790 °C');
    drawHLine(295, 'rgba(248, 113, 113, 0.85)', 'M_s ≈ 295 °C (Martenzit Başlangıcı)', [3, 3]);
    // Martenzit kutusu (sol alt, t < 15s, T < 295°C)
    ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
    ctx.fillRect(pad.left, Y(295), X(14) - pad.left, Y(90) - Y(295));
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.65)';
    ctx.strokeRect(pad.left, Y(295), X(14) - pad.left, Y(90) - Y(295));
    ctx.font = '800 10px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = '#fca5a5';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('MARTENZİT (HMT)', pad.left + 8, Y(195));

    drawNose(575, 455, 320, 9.5, 900, 'rgba(34, 211, 238, 0.15)', '#22d3ee', 'BEYNİT (B)', 18);
    drawNose(745, 650, 565, 34, 10000, 'rgba(16, 185, 129, 0.16)', '#34d399', 'FERRİT + PERLİT (F+P)', 75);
  } else if (mId === 'LOW_CARBON_STEEL') {
    drawHLine(845, 'rgba(148, 163, 184, 0.6)', 'Ac₃ ≈ 845 °C');
    drawHLine(430, 'rgba(248, 113, 113, 0.6)', 'M_s ≈ 430 °C');
    ctx.fillStyle = 'rgba(239, 68, 68, 0.15)';
    ctx.fillRect(pad.left, Y(430), X(1.2) - pad.left, Y(180) - Y(430));
    drawNose(600, 495, 430, 0.85, 80, 'rgba(34, 211, 238, 0.13)', '#22d3ee', 'BEYNİT', 1.8);
    drawNose(790, 675, 560, 1.9, 10000, 'rgba(16, 185, 129, 0.17)', '#34d399', 'FERRİT + PERLİT (Sünek)', 5.5);
  } else if (mId === 'AUSTENITIC_SS' || mId === 'DISSIMILAR_CS_304') {
    drawHLine(850, 'rgba(251, 191, 36, 0.55)', '850 °C Duyarlılaşma Üst Sınırı');
    drawHLine(450, 'rgba(251, 191, 36, 0.55)', '450 °C Duyarlılaşma Alt Sınırı');
    drawNose(855, 665, 450, 18, 10000, 'rgba(245, 158, 11, 0.22)', '#fbbf24', 'Cr₂₃C₆ KARBÜR (Duyarlılaşma)', 32);
    drawNose(960, 780, 580, 420, 10000, 'rgba(239, 68, 68, 0.16)', '#f87171', 'σ (Sigma) Fazı', 650);
    if (mId === 'DISSIMILAR_CS_304') {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.16)';
      ctx.fillRect(pad.left, Y(340), X(8) - pad.left, Y(120) - Y(340));
      ctx.font = '700 9.2px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = '#fca5a5';
      ctx.textAlign = 'left';
      ctx.fillText('CS ITAB Martenzit', pad.left + 6, Y(230));
    }
  } else if (mId === 'DUPLEX_SS_2205') {
    // Sol hızlı soğuma aşırı ferrit bölgesi
    ctx.fillStyle = 'rgba(245, 158, 11, 0.17)';
    ctx.fillRect(pad.left, Y(1250), X(3.8) - pad.left, Y(800) - Y(1250));
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)';
    ctx.strokeRect(pad.left, Y(1250), X(3.8) - pad.left, Y(800) - Y(1250));
    ctx.font = '700 9.2px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = '#fde68a';
    ctx.textAlign = 'left';
    ctx.fillText('Aşırı δ-Ferrit (<4s)', pad.left + 5, Y(1025));

    // Güvenli δ -> γ penceresi
    ctx.fillStyle = 'rgba(16, 185, 129, 0.12)';
    ctx.fillRect(X(3.8), Y(1220), X(24) - X(3.8), Y(800) - Y(1220));
    ctx.fillStyle = '#6ee7b7';
    ctx.textAlign = 'left';
    ctx.fillText('İdeal %50δ+%50γ', X(4.4), Y(1025));

    // Sağ kırılgan Sigma fazı burnu
    drawNose(980, 810, 560, 25, 10000, 'rgba(239, 68, 68, 0.24)', '#f87171', 'KIRILGAN σ (SİGMA) FAZI', 45);
  } else if (mId === 'FERRITIC_SS_430') {
    ctx.fillStyle = 'rgba(239, 68, 68, 0.18)';
    ctx.fillRect(pad.left, Y(1420), pw, Y(950) - Y(1420));
    drawHLine(950, 'rgba(248, 113, 113, 0.85)', '950 °C İri Ferrit Tane Büyümesi Eşiği (Allotropik Dönüşüm YOK!)');
    drawNose(540, 475, 400, 180, 10000, 'rgba(245, 158, 11, 0.20)', '#fbbf24', '475 °C Gevrekleşmesi', 300);
  } else if (mId === 'AL_2024_T6') {
    drawHLine(502, 'rgba(56, 189, 248, 0.72)', '502 °C Çözeltiye Alma / Ötektik Alt Sınırı');
    drawNose(400, 315, 240, 1.5, 10000, 'rgba(245, 158, 11, 0.24)', '#fbbf24', '250–380 °C Al₂Cu (θ) Overaging Yumuşama Burnu', 3.2);
  } else if (mId === 'TI_6AL_4V') {
    drawHLine(882, 'rgba(192, 132, 252, 0.8)', '882 °C β-Transus');
    ctx.fillStyle = 'rgba(249, 115, 22, 0.17)';
    ctx.fillRect(pad.left, Y(780), X(9) - pad.left, Y(420) - Y(780));
    ctx.font = '700 9.5px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = '#fdba74';
    ctx.fillText("α' Titanyum Martenziti", pad.left + 8, Y(600));
    drawNose(860, 720, 560, 9.5, 10000, 'rgba(16, 185, 129, 0.16)', '#34d399', 'α + β Lamelli Yapı', 20);
  } else {
    drawHLine(480, 'rgba(56, 189, 248, 0.75)', 'T_ykr ≈ 450–520 °C Yeniden Kristalleşme Yumuşama Bandı');
    drawNose(620, 480, 360, 2.2, 10000, 'rgba(56, 189, 248, 0.16)', '#38bdf8', 'Tavlama / Tane Büyümesi Bölgesi', 5.0);
  }

  // --------------------------------------------------------------------------
  // CANLI SOĞUMA EĞRİSİ T(t) ÇİZİMİ
  // --------------------------------------------------------------------------
  const tAmb = Math.max(25, cct.preheat);
  // T(t) = tAmb + (peakT - tAmb) * exp(-(t / tau)^p) -> dt85 ile kalibre
  let tau = 4.0;
  const pExp = 0.68;
  if (cct.isAl) {
    const f1 = Math.pow(-Math.log(clamp((380 - 25) / (cct.peakT - 25), 0.05, 0.95)), 1 / pExp);
    const f2 = Math.pow(-Math.log(clamp((250 - 25) / (cct.peakT - 25), 0.02, 0.92)), 1 / pExp);
    tau = cct.dtAlCrit / Math.max(0.15, f2 - f1);
  } else {
    const denom = Math.max(300, cct.peakT - tAmb);
    const r800 = clamp((800 - tAmb) / denom, 0.05, 0.96);
    const r500 = clamp((500 - tAmb) / denom, 0.015, 0.90);
    const f1 = Math.pow(-Math.log(r800), 1 / pExp);
    const f2 = Math.pow(-Math.log(r500), 1 / pExp);
    tau = cct.dt85 / Math.max(0.15, f2 - f1);
  }

  const curvePts = [];
  for (let i = 0; i <= 90; i++) {
    const lg = LOG_MIN + ((LOG_MAX - LOG_MIN) * i) / 90;
    const sec = Math.pow(10, lg);
    const temp = tAmb + (cct.peakT - tAmb) * Math.exp(-Math.pow(sec / Math.max(0.15, tau), pExp));
    curvePts.push([X(sec), Y(temp), sec, temp]);
  }

  const curveCol =
    cct.regimeRisk === 'critical' ? '#f87171' : cct.regimeRisk === 'warn' ? '#fbbf24' : '#38bdf8';

  ctx.save();
  ctx.beginPath();
  curvePts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.strokeStyle = curveCol;
  ctx.lineWidth = 2.8;
  ctx.shadowColor = curveCol;
  ctx.shadowBlur = 7;
  ctx.stroke();
  ctx.restore();

  // Δt_8/5 (veya Δt_380/250) işaretçileri
  const tHi = cct.isAl ? 380 : 800;
  const tLo = cct.isAl ? 250 : 500;
  const findSecForT = (targetT) => {
    for (let i = 1; i < curvePts.length; i++) {
      if (curvePts[i][3] <= targetT) {
        const prev = curvePts[i - 1];
        const cur = curvePts[i];
        const f = (prev[3] - targetT) / Math.max(1e-3, prev[3] - cur[3]);
        return prev[2] + (cur[2] - prev[2]) * clamp(f, 0, 1);
      }
    }
    return null;
  };
  const s1 = findSecForT(tHi);
  const s2 = findSecForT(tLo);
  if (s1 && s2 && s2 > s1) {
    ctx.save();
    for (const [s, t] of [[s1, tHi], [s2, tLo]]) {
      ctx.beginPath();
      ctx.arc(X(s), Y(t), 4, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = curveCol;
      ctx.lineWidth = 2;
      ctx.fill();
      ctx.stroke();
    }
    const yMid = Y((tHi + tLo) / 2);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(X(s1), yMid);
    ctx.lineTo(X(s2), yMid);
    ctx.stroke();

    const badgeTxt = cct.isAl ? `Δt(380/250) ≈ ${cct.dtAlCrit} s` : `Δt(8/5) ≈ ${cct.dt85} s`;
    ctx.font = '800 9.6px "JetBrains Mono", Consolas, monospace';
    const bw = ctx.measureText(badgeTxt).width + 12;
    const bx = clamp((X(s1) + X(s2)) / 2 - bw / 2, pad.left + 4, pad.left + pw - bw - 4);
    ctx.fillStyle = 'rgba(10, 16, 26, 0.92)';
    ctx.strokeStyle = curveCol;
    ctx.beginPath();
    ctx.roundRect(bx, yMid - 10, bw, 19, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeTxt, bx + bw / 2, yMid - 0.5);
    ctx.restore();
  }

  // Ön ısıtma taban çizgisi
  if (cct.preheat > 30) {
    drawHLine(cct.preheat, 'rgba(52, 211, 153, 0.75)', `T_ön = ${cct.preheat} °C (Ön Isıtma Tabanı)`, [2, 3]);
  }

  // --------------------------------------------------------------------------
  // PWHT (KAYNAK SONRASI ISIL İŞLEM) KESİKLİ ÇEVRİM ADIMI
  // --------------------------------------------------------------------------
  if (cct.pwhtId !== 'NONE') {
    const startSec = clamp((s2 || 30) * 2.4, 35, 320);
    const pwhtCol =
      mId === 'FERRITIC_SS_430' || (cct.pwhtId === 'TEMPER_650' && ['AUSTENITIC_SS', 'DUPLEX_SS_2205', 'AL_2024_T6'].includes(mId))
        ? '#f59e0b'
        : '#c084fc';

    ctx.save();
    ctx.setLineDash([7, 4]);
    ctx.strokeStyle = pwhtCol;
    ctx.lineWidth = 2.4;
    ctx.beginPath();

    const startT = tAmb + (cct.peakT - tAmb) * Math.exp(-Math.pow(startSec / Math.max(0.15, tau), pExp));
    ctx.moveTo(X(startSec), Y(startT));

    if (cct.pwhtId === 'TEMPER_650') {
      const tHold = Math.min(T_MAX - 15, 650);
      ctx.lineTo(X(startSec * 1.9), Y(tHold));
      ctx.lineTo(X(3600), Y(tHold));
      ctx.lineTo(X(9500), Y(80));
      ctx.stroke();

      const lblPwht = mId === 'FERRITIC_SS_430'
        ? 'PWHT 650 °C (ETKİSİZ: Faz Dönüşümü Yok!)'
        : 'PWHT: 650 °C Menevişleme / Gerilim Giderme';
      ctx.setLineDash([]);
      ctx.font = '800 9.6px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = pwhtCol;
      ctx.textAlign = 'right';
      ctx.fillText(lblPwht, pad.left + pw - 8, Y(tHold) - 7);
    } else if (cct.pwhtId === 'T6_REAGE') {
      ctx.lineTo(X(startSec * 1.7), Y(495));
      ctx.lineTo(X(startSec * 4.2), Y(495)); // Çözeltiye alma
      ctx.lineTo(X(startSec * 4.8), Y(55));  // Su verme (quench)
      ctx.lineTo(X(startSec * 6.8), Y(190)); // Yapay yaşlandırma
      ctx.lineTo(X(6200), Y(190));
      ctx.lineTo(X(9500), Y(45));
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.font = '800 9.5px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = pwhtCol;
      ctx.textAlign = 'right';
      ctx.fillText(
        mId === 'AL_2024_T6' ? 'PWHT: 495 °C Çözelti + Su Verme + 190 °C T6' : 'PWHT: T6 Yaşlandırma (Uyumsuz Alaşım)',
        pad.left + pw - 8,
        Y(190) - 7
      );
    }
    ctx.restore();
  }

  ctx.restore();

  // Çerçeve ve Eksen Etiketleri
  ctx.strokeStyle = '#33455e';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(pad.left + 0.5, pad.top + 0.5, pw, ph);

  ctx.font = '10px "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle = '#8fa3bd';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const timeTicks = [
    [0.1, '0.1s'],
    [1, '1s'],
    [10, '10s'],
    [100, '100s'],
    [1000, '10³s'],
    [10000, '10⁴s']
  ];
  for (const [sec, txt] of timeTicks) {
    ctx.fillText(txt, X(sec), pad.top + ph + 5);
  }

  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let t = 0; t <= T_MAX; t += tStep) {
    ctx.fillText(String(t), pad.left - 6, Y(t));
  }

  ctx.font = '700 10px "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle = '#cbd5e1';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText('Zaman  t [s]  (Logaritmik Sürekli Soğuma Ekseni)  →', pad.left + pw / 2, H - 3);

  ctx.save();
  ctx.translate(14, pad.top + ph / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Sıcaklık  T (°C)  →', 0, 0);
  ctx.restore();
}

// ============================================================================
// 4. MODAL SINIFI: MetallurgyDiagramsModal
// ============================================================================
export class MetallurgyDiagramsModal {
  constructor({
    modalEl,
    closeBtn,
    tabBtns = [],
    schaefflerPane,
    cctPane,
    schaefflerCanvas,
    cctCanvas,
    summaryEl,
    readoutEl
  }) {
    this.modalEl = modalEl;
    this.closeBtn = closeBtn;
    this.tabBtns = tabBtns;
    this.schaefflerPane = schaefflerPane;
    this.cctPane = cctPane;
    this.schaefflerCanvas = schaefflerCanvas;
    this.cctCanvas = cctCanvas;
    this.summaryEl = summaryEl;
    this.readoutEl = readoutEl;

    this.isOpen = false;
    this.activeTab = 'schaeffler';
    this.evalResult = null;

    this._bindEvents();
  }

  _bindEvents() {
    this.closeBtn?.addEventListener('click', () => this.close());
    this.modalEl?.addEventListener('click', (e) => {
      if (e.target === this.modalEl) this.close();
    });
    this.tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        if (tab) this.setTab(tab);
      });
    });
    window.addEventListener('resize', () => {
      if (this.isOpen) this.render();
    });
  }

  setTab(tabName) {
    this.activeTab = tabName === 'cct' ? 'cct' : 'schaeffler';
    this.tabBtns.forEach((b) => {
      const on = b.dataset.tab === this.activeTab;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', String(on));
    });
    this.schaefflerPane?.classList.toggle('hidden', this.activeTab !== 'schaeffler');
    this.cctPane?.classList.toggle('hidden', this.activeTab !== 'cct');
    if (this.isOpen) {
      this.render();
      requestAnimationFrame(() => {
        if (this.isOpen) this.render();
      });
    }
  }

  open(tab = null) {
    if (!this.modalEl) return;
    if (tab) this.activeTab = tab === 'cct' ? 'cct' : 'schaeffler';
    this.isOpen = true;
    this.modalEl.classList.remove('hidden');
    this.setTab(this.activeTab);
  }

  close() {
    if (!this.modalEl) return;
    this.isOpen = false;
    this.modalEl.classList.add('hidden');
  }

  toggle() {
    if (this.isOpen) this.close();
    else this.open();
  }

  updateEvaluation(evalResult) {
    this.evalResult = evalResult;
    if (this.isOpen) this.render();
  }

  render() {
    if (!this.isOpen || !this.evalResult) return;
    const ev = this.evalResult;
    const sch = computeSchaefflerState(ev);
    const cct = computeCctState(ev);

    if (this.activeTab === 'schaeffler') {
      drawSchaefflerCanvas(this.schaefflerCanvas, ev, sch);
      this._renderSchaefflerText(ev, sch);
    } else {
      drawCctCanvas(this.cctCanvas, ev, cct);
      this._renderCctText(ev, cct);
    }
  }

  _renderSchaefflerText(ev, sch) {
    if (!sch) return;
    if (!sch.applicable) {
      if (this.summaryEl) {
        this.summaryEl.innerHTML =
          `<span class="ndt-pill warn">DEMİR DIŞI / KATI HAL SİSTEMİ</span>` +
          `<span><strong>${sch.materialName}</strong> — Schaeffler–Bystram diyagramı çelik/paslanmaz çelik (Fe–Cr–Ni) sistemine özgüdür.</span>`;
      }
      if (this.readoutEl) {
        this.readoutEl.className = 'ndt-ut-readout';
        this.readoutEl.textContent = sch.notice;
      }
      return;
    }

    const cls = sch.phase.riskLevel === 'critical' ? 'fail' : sch.phase.riskLevel === 'warn' ? 'warn' : 'ok';
    const fillerTxt = sch.filler
      ? `Dolgu: <strong>${sch.filler.short}</strong> (${sch.filler.crEq} / ${sch.filler.niEq})`
      : `<strong>Otojen / Dolgusuz</strong> (%D = %100)`;

    if (this.summaryEl) {
      this.summaryEl.innerHTML =
        `<span class="ndt-pill ${cls}">${sch.phase.zone}</span>` +
        `<span>Seyrelme <strong>%D = %${sch.dilutionPct}</strong> • ${fillerTxt} • ` +
        `Havuz: <strong>Cr_eş = ${sch.weldPoint.crEq}</strong>, <strong>Ni_eş = ${sch.weldPoint.niEq}</strong></span>`;
    }
    if (this.readoutEl) {
      this.readoutEl.className = `ndt-ut-readout${sch.phase.riskLevel === 'critical' ? ' alert' : ''}`;
      this.readoutEl.textContent = sch.phase.riskText;
    }
  }

  _renderCctText(ev, cct) {
    if (!cct) return;
    const cls = cct.regimeRisk === 'critical' ? 'fail' : cct.regimeRisk === 'warn' ? 'warn' : 'ok';
    if (this.summaryEl) {
      this.summaryEl.innerHTML =
        `<span class="ndt-pill ${cls}">${cct.regimeTitle}</span>` +
        `<span>E = <strong>${ev.heatInputKjMm} kJ/mm</strong> • T_ön = <strong>${cct.preheat} °C</strong> • ` +
        `PWHT: <strong>${cct.pwhtName}</strong></span>`;
    }
    if (this.readoutEl) {
      this.readoutEl.className = `ndt-ut-readout${cct.regimeRisk === 'critical' ? ' alert' : ''}`;
      this.readoutEl.textContent = cct.regimeDetail;
    }
  }
}
