/**
 * 3B Kaynak Teknolojileri Laboratuvarı
 * 2B Yüksek DPI (Retina) Canlı Sertlik–Mesafe (ITAB / HAZ) Grafik Modülü
 *
 * Özellikler:
 * - Tek taraflı (0 → +mm) standart profil
 * - Çift taraflı (−mm ← 0 → +mm) asimetrik profil (%30 vs %45 P.D., Karbon Çeliği + AISI 304)
 * - A/B Referans Karşılaştırma katmanı (Ref A kesikli eğri + Güncel B parlak eğri)
 *
 * Saf HTML5 Canvas — Harici kütüphane gerektirmez.
 */

function niceStep(range, targetTicks = 4) {
  const safeRange = Number.isFinite(range) && range > 0 ? range : 10;
  const rough = safeRange / Math.max(1, targetTicks);
  const pow = Math.pow(10, Math.floor(Math.log10(Math.max(1e-6, rough))));
  const norm = rough / pow;
  if (norm <= 1.2) return 1 * pow;
  if (norm <= 2.5) return 2 * pow;
  if (norm <= 5.5) return 5 * pow;
  return 10 * pow;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawSmoothCurve(ctx, pts) {
  if (!pts.length) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length - 1; i++) {
    const midX = (pts[i].x + pts[i + 1].x) / 2;
    const midY = (pts[i].y + pts[i + 1].y) / 2;
    ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
  }
  const last = pts[pts.length - 1];
  ctx.lineTo(last.x, last.y);
}

function normalizeRefProfile(refA, targetBilateral) {
  if (!refA || !Array.isArray(refA.hardnessProfile) || refA.hardnessProfile.length < 2) {
    return null;
  }
  const src = refA.hardnessProfile;
  const refBilateral = Boolean(refA.zones?.isBilateral);
  if (targetBilateral && !refBilateral) {
    // Tek taraflı Ref A'yı simetrik olarak -mm .. +mm eksenine yansıt
    const mirroredLeft = src
      .slice(1)
      .reverse()
      .map((p) => ({ ...p, distanceMm: -p.distanceMm }));
    return [...mirroredLeft, ...src];
  }
  if (!targetBilateral && refBilateral) {
    // Çift taraflı Ref A'nın +mm sağ yarısını kullan
    const rightHalf = src.filter((p) => p.distanceMm >= -1e-6);
    return rightHalf.length >= 2 ? rightHalf : src;
  }
  return src;
}

/**
 * Verilen HTML5 Canvas üzerine yüksek DPI Sertlik (HV) – Kaynak Merkezinden Mesafe (mm)
 * grafiğini çizer; opsiyonel Ref A eğrisini kesikli çizgiyle üst üste bindirir.
 *
 * @param {HTMLCanvasElement} canvas
 * @param {Object} evaluationResult evaluateWeld(params) dönüş objesi
 * @param {Object|null} [refA=null] Sabitlenmiş Referans A anlık görüntüsü
 */
export function drawHardnessChart(canvas, evaluationResult, refA = null) {
  if (!canvas || typeof canvas.getContext !== 'function') return;

  const rect = canvas.parentElement
    ? canvas.parentElement.getBoundingClientRect()
    : canvas.getBoundingClientRect();
  const width = Math.floor(rect.width);
  const height = Math.floor(rect.height);

  // Panel gizli veya sıfır boyutluysa güvenli çık
  if (width < 60 || height < 50) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }

  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Arka plan temizliği
  ctx.fillStyle = '#0c121b';
  ctx.fillRect(0, 0, width, height);

  canvas.__lastEval = evaluationResult || null;
  canvas.__lastRefA = refA || null;

  if (!evaluationResult || !Array.isArray(evaluationResult.hardnessProfile) || evaluationResult.hardnessProfile.length < 2) {
    canvas.__chartMeta = null;
    ctx.fillStyle = '#6c7f99';
    ctx.font = '12px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Sertlik–Mesafe (HV–mm) profili için kaynak parametrelerini seçin', width / 2, height / 2);
    return;
  }

  const profile = evaluationResult.hardnessProfile;
  const zones = evaluationResult.zones || {};
  const summary = evaluationResult.hardnessSummary || {};
  const materialId = evaluationResult.params?.material || '';
  const isBilateral = Boolean(zones.isBilateral);

  const refPointsRaw = normalizeRefProfile(refA, isBilateral);

  // Çizim alanı kenar boşlukları
  const pad = { top: 23, right: 16, bottom: 32, left: 46 };
  const plotW = Math.max(40, width - pad.left - pad.right);
  const plotH = Math.max(30, height - pad.top - pad.bottom);

  // X ekseni sınırları (Ref A + Güncel B ortak eksen!)
  let xMin = 0;
  let xMax = Math.max(1, zones.maxDistanceMm || 10);
  if (isBilateral) {
    const curMaxAbs = Math.max(
      Math.abs(zones.minDistanceMm || 0),
      Math.abs(zones.maxDistanceMm || 10),
      1
    );
    const refMaxAbs = refPointsRaw
      ? refPointsRaw.reduce((acc, p) => Math.max(acc, Math.abs(p.distanceMm)), 0)
      : 0;
    const maxAbs = Math.max(curMaxAbs, refMaxAbs, 2);
    xMin = -maxAbs;
    xMax = maxAbs;
  } else if (refPointsRaw) {
    const refMax = refPointsRaw.reduce((acc, p) => Math.max(acc, p.distanceMm), 0);
    xMax = Math.max(xMax, refMax, 2);
  }
  const xSpan = Math.max(0.5, xMax - xMin);

  // Y ekseni aralığı (HV) — Güncel B ve Ref A eğrilerinin tamamını kapsar
  const hvCandidates = [summary.minHV, summary.peakHV, summary.baseHV];
  if (isBilateral) {
    hvCandidates.push(summary.leftBaseHV, summary.rightBaseHV);
  }
  if (refPointsRaw) {
    for (let i = 0; i < refPointsRaw.length; i++) {
      hvCandidates.push(refPointsRaw[i].hardnessHV);
    }
  }
  const validHV = hvCandidates.filter((v) => Number.isFinite(v));
  const rawMin = validHV.length ? Math.min(...validHV) : 60;
  const rawMax = validHV.length ? Math.max(...validHV) : 250;
  const span = Math.max(60, rawMax - rawMin);
  const yStep = niceStep(span * 1.35, 4);
  const yMin = Math.max(0, Math.floor((rawMin - span * 0.24) / yStep) * yStep);
  const yMax = Math.ceil((rawMax + span * 0.30) / yStep) * yStep;
  const ySpan = Math.max(10, yMax - yMin);

  const xScale = (mm) => pad.left + ((mm - xMin) / xSpan) * plotW;
  const yScale = (hv) => pad.top + plotH - ((hv - yMin) / ySpan) * plotH;
  const xEnd = pad.left + plotW;

  const isCriticalPeak =
    (materialId === 'HIGH_CE_STEEL' && summary.peakHV >= 380) ||
    (materialId === 'DISSIMILAR_CS_304' && (evaluationResult.dilutionPct ?? 0) > 36) ||
    (materialId === 'DUPLEX_SS_2205' && summary.peakHV >= 315) ||
    (zones.mode === 'exw' && evaluationResult.solidStateMetrics?.interfaceState === 'imc') ||
    (zones.mode === 'dfw' && evaluationResult.solidStateMetrics?.hasGrainGrowth) ||
    (zones.mode === 'cw' && evaluationResult.solidStateMetrics?.hasKissingBond) ||
    (zones.mode === 'usw' && (evaluationResult.solidStateMetrics?.hasWeakBond || evaluationResult.solidStateMetrics?.hasFoilTear)) ||
    (zones.mode === 'hpw' && (evaluationResult.solidStateMetrics?.hasOxide || evaluationResult.solidStateMetrics?.hasGrainGrowth)) ||
    (zones.mode === 'esw' && (evaluationResult.eswMetrics?.hasHotCrack || evaluationResult.eswMetrics?.hasLof)) ||
    (zones.mode === 'tw' && summary.peakHV >= 340);

  // Üst Bölge Etiketi Çizici
  const drawZoneLabel = (xStart, xStop, label, color, shortLabel = null) => {
    const bandW = xStop - xStart;
    if (bandW < 18) return;
    const cx = xStart + bandW / 2;
    ctx.fillStyle = color;
    ctx.font = '700 9px "JetBrains Mono", Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const text = bandW < 54 ? (shortLabel || label.split(' ')[0]) : label;
    ctx.fillText(text, cx, pad.top - 11, Math.max(16, bandW - 2));
  };

  // --------------------------------------------------------------------------
  // 1. RENKLİ METALURJİK BÖLGE BANTLARI
  // --------------------------------------------------------------------------
  if (zones.mode === 'fsw') {
    const xHazL = xScale(zones.hazLeftMm);
    const xTmazL = xScale(zones.tmazLeftMm);
    const xNzL = xScale(zones.nzLeftMm);
    const xNzR = xScale(zones.nzRightMm);
    const xTmazR = xScale(zones.tmazRightMm);
    const xHazR = xScale(zones.hazRightMm);

    ctx.fillStyle = 'rgba(148, 163, 184, 0.05)';
    ctx.fillRect(pad.left, pad.top, Math.max(0, xHazL - pad.left), plotH);
    ctx.fillStyle = 'rgba(6, 182, 212, 0.13)';
    ctx.fillRect(xHazL, pad.top, Math.max(0, xTmazL - xHazL), plotH);
    ctx.fillStyle = 'rgba(168, 85, 247, 0.14)';
    ctx.fillRect(xTmazL, pad.top, Math.max(0, xNzL - xTmazL), plotH);
    ctx.fillStyle = 'rgba(245, 158, 11, 0.16)';
    ctx.fillRect(xNzL, pad.top, Math.max(0, xNzR - xNzL), plotH);
    ctx.fillStyle = 'rgba(168, 85, 247, 0.14)';
    ctx.fillRect(xNzR, pad.top, Math.max(0, xTmazR - xNzR), plotH);
    ctx.fillStyle = 'rgba(6, 182, 212, 0.13)';
    ctx.fillRect(xTmazR, pad.top, Math.max(0, xHazR - xTmazR), plotH);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.05)';
    ctx.fillRect(xHazR, pad.top, Math.max(0, xEnd - xHazR), plotH);

    drawZoneLabel(pad.left, xHazL, 'ANA METAL', '#94a3b8', 'BM');
    drawZoneLabel(xHazL, xTmazL, 'HAZ', '#22d3ee', 'HAZ');
    drawZoneLabel(xTmazL, xNzL, 'TMAZ', '#c084fc', 'TMAZ');
    drawZoneLabel(xNzL, xNzR, 'NZ/SZ', '#fbbf24', 'NZ/SZ');
    drawZoneLabel(xNzR, xTmazR, 'TMAZ', '#c084fc', 'TMAZ');
    drawZoneLabel(xTmazR, xHazR, 'HAZ', '#22d3ee', 'HAZ');
    drawZoneLabel(xHazR, xEnd, 'ANA METAL', '#94a3b8', 'BM');
  } else if (zones.mode === 'exw' || zones.mode === 'frw' || zones.mode === 'dfw' || zones.mode === 'cw' || zones.mode === 'hpw' || zones.mode === 'tw' || zones.mode === 'usw' || zones.mode === 'esw') {
    const xHazL = xScale(zones.hazLeftMm);
    const xFzL = xScale(zones.fzLeftMm);
    const xFzR = xScale(zones.fzRightMm);
    const xHazR = xScale(zones.hazRightMm);

    const isExw = zones.mode === 'exw';
    const isFrw = zones.mode === 'frw';
    const isDfw = zones.mode === 'dfw';
    const isCw = zones.mode === 'cw';
    const isHpw = zones.mode === 'hpw';
    const isTw = zones.mode === 'tw';
    const isUsw = zones.mode === 'usw';
    const isEsw = zones.mode === 'esw';

    ctx.fillStyle = 'rgba(100, 116, 139, 0.08)';
    ctx.fillRect(pad.left, pad.top, Math.max(0, xHazL - pad.left), plotH);

    ctx.fillStyle = isDfw ? 'rgba(168, 85, 247, 0.09)' : (isCw || isUsw) ? 'rgba(56, 189, 248, 0.10)' : (isTw || isEsw) ? 'rgba(249, 115, 22, 0.11)' : 'rgba(6, 182, 212, 0.12)';
    ctx.fillRect(xHazL, pad.top, Math.max(0, xFzL - xHazL), plotH);

    ctx.fillStyle = isCriticalPeak
      ? 'rgba(239, 68, 68, 0.20)'
      : isDfw
      ? 'rgba(168, 85, 247, 0.18)'
      : (isExw || isCw || isUsw)
      ? 'rgba(34, 211, 238, 0.18)'
      : 'rgba(249, 115, 22, 0.16)';
    ctx.fillRect(xFzL, pad.top, Math.max(0, xFzR - xFzL), plotH);

    ctx.fillStyle = isDfw ? 'rgba(168, 85, 247, 0.09)' : (isCw || isUsw) ? 'rgba(56, 189, 248, 0.10)' : (isTw || isEsw) ? 'rgba(249, 115, 22, 0.11)' : 'rgba(6, 182, 212, 0.12)';
    ctx.fillRect(xFzR, pad.top, Math.max(0, xHazR - xFzR), plotH);

    ctx.fillStyle = 'rgba(203, 213, 225, 0.06)';
    ctx.fillRect(xHazR, pad.top, Math.max(0, xEnd - xHazR), plotH);

    const leftLbl = isFrw ? 'SOL MİL (BM)' : (zones.leftZoneName || 'ALT / SOL');
    const rightLbl = isFrw ? 'SAĞ MİL (BM)' : (zones.rightZoneName || 'ÜST / SAĞ');
    const sideBandLbl = isExw ? 'DEFORM.' : (isCw || isUsw) ? 'ITAB YOK' : isDfw ? 'GEÇİŞ' : isTw ? 'GENİŞ ITAB' : isEsw ? 'CGHAZ' : isHpw ? 'DRX/ITAB' : 'DAR ITAB';
    const centerLbl = (isExw || isCw || isUsw) ? 'ARA YÜZEY' : isDfw ? 'DİFÜZYON' : isTw ? 'DÖKÜM FZ' : isEsw ? 'ESW DÖKÜM' : isHpw ? 'DRX / S. YIĞILMA' : 'TMAZ';

    drawZoneLabel(pad.left, xHazL, leftLbl, '#cbd5e1', isFrw ? 'SOL' : leftLbl.split(' ')[0]);
    drawZoneLabel(pad.left === xHazL ? xHazL : xHazL, xFzL, sideBandLbl, isDfw ? '#c084fc' : (isTw || isEsw) ? '#fb923c' : '#22d3ee', (isCw || isUsw) ? 'YOK' : (isTw || isEsw) ? 'ITAB' : isFrw ? 'ITAB' : sideBandLbl.split(' ')[0]);
    drawZoneLabel(xFzL, xFzR, centerLbl, isCriticalPeak ? '#f87171' : isDfw ? '#d8b4fe' : '#fbbf24', isDfw ? 'DFW' : (isExw || isCw || isUsw) ? 'ARA' : (isTw || isEsw) ? 'FZ' : isHpw ? 'DRX' : 'TMAZ');
    drawZoneLabel(xFzR, xHazR, sideBandLbl, isDfw ? '#c084fc' : (isTw || isEsw) ? '#fb923c' : '#22d3ee', (isCw || isUsw) ? 'YOK' : (isTw || isEsw) ? 'ITAB' : isFrw ? 'ITAB' : sideBandLbl.split(' ')[0]);
    drawZoneLabel(xHazR, xEnd, rightLbl, '#e2e8f0', isFrw ? 'SAĞ' : rightLbl.split(' ')[0]);
  } else if (isBilateral) {
    const xHazL = xScale(zones.hazLeftMm);
    const xFzL = xScale(zones.fzLeftMm);
    const xFzR = xScale(zones.fzRightMm);
    const xHazR = xScale(zones.hazRightMm);
    const isDissimilar = materialId === 'DISSIMILAR_CS_304';

    // Sol Ana Metal
    ctx.fillStyle = isDissimilar ? 'rgba(100, 116, 139, 0.09)' : 'rgba(194, 164, 126, 0.06)';
    ctx.fillRect(pad.left, pad.top, Math.max(0, xHazL - pad.left), plotH);

    // Sol ITAB
    ctx.fillStyle = isDissimilar ? 'rgba(245, 158, 11, 0.13)' : 'rgba(6, 182, 212, 0.11)';
    ctx.fillRect(xHazL, pad.top, Math.max(0, xFzL - xHazL), plotH);

    // Kaynak Metali (FZ)
    ctx.fillStyle = isCriticalPeak ? 'rgba(239, 68, 68, 0.17)' : 'rgba(249, 115, 22, 0.14)';
    ctx.fillRect(xFzL, pad.top, Math.max(0, xFzR - xFzL), plotH);

    // Sağ ITAB
    ctx.fillStyle = isDissimilar ? 'rgba(6, 182, 212, 0.11)' : 'rgba(56, 189, 248, 0.18)';
    ctx.fillRect(xFzR, pad.top, Math.max(0, xHazR - xFzR), plotH);

    // Sağ Ana Metal
    ctx.fillStyle = isDissimilar ? 'rgba(203, 213, 225, 0.07)' : 'rgba(148, 163, 184, 0.05)';
    ctx.fillRect(xHazR, pad.top, Math.max(0, xEnd - xHazR), plotH);

    drawZoneLabel(pad.left, xHazL, isDissimilar ? 'SOL (CS)' : 'SOL (%30)', '#cbd5e1');
    drawZoneLabel(xHazL, xFzL, 'SOL ITAB', isDissimilar ? '#fbbf24' : '#22d3ee');
    drawZoneLabel(xFzL, xFzR, 'FZ', isCriticalPeak ? '#f87171' : '#fb923c');
    drawZoneLabel(xFzR, xHazR, isDissimilar ? 'SAĞ ITAB' : 'SAĞ ITAB (%45)', isDissimilar ? '#22d3ee' : '#38bdf8');
    drawZoneLabel(xHazR, xEnd, isDissimilar ? 'SAĞ (304)' : 'SAĞ (%45)', '#e2e8f0');
  } else {
    const xFz = xScale(zones.fzEndMm);
    const xHaz = xScale(zones.hazEndMm);

    // Kaynak Metali (FZ)
    ctx.fillStyle = 'rgba(249, 115, 22, 0.13)';
    ctx.fillRect(pad.left, pad.top, Math.max(0, xFz - pad.left), plotH);

    // ITAB (HAZ)
    ctx.fillStyle = isCriticalPeak ? 'rgba(239, 68, 68, 0.13)' : 'rgba(6, 182, 212, 0.13)';
    ctx.fillRect(xFz, pad.top, Math.max(0, xHaz - xFz), plotH);

    // Ana Metal (BM)
    ctx.fillStyle = 'rgba(148, 163, 184, 0.05)';
    ctx.fillRect(xHaz, pad.top, Math.max(0, xEnd - xHaz), plotH);

    drawZoneLabel(pad.left, xFz, 'KAYNAK (FZ)', '#fb923c');
    drawZoneLabel(xFz, xHaz, 'ITAB (HAZ)', isCriticalPeak ? '#f87171' : '#22d3ee');
    drawZoneLabel(xHaz, xEnd, 'ANA METAL', '#94a3b8');
  }

  // --------------------------------------------------------------------------
  // 2. IZGARA (GRID) VE EKSEN DEĞERLERİ
  // --------------------------------------------------------------------------
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
  ctx.lineWidth = 1;
  ctx.font = '10px "JetBrains Mono", Consolas, monospace';
  ctx.fillStyle = '#7e93ae';

  // Yatay HV ızgaraları
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let hv = yMin; hv <= yMax + 0.01; hv += yStep) {
    const y = Math.round(yScale(hv)) + 0.5;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(xEnd, y);
    ctx.stroke();
    ctx.fillText(String(Math.round(hv)), pad.left - 6, y);
  }

  // Dikey Mesafe (mm) ızgaraları
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  if (isBilateral) {
    const halfStep = niceStep(xMax, 3);
    const maxK = Math.floor(xMax / halfStep);
    for (let k = -maxK; k <= maxK; k++) {
      const mm = k * halfStep;
      const x = Math.round(xScale(mm)) + 0.5;
      ctx.strokeStyle = k === 0 ? 'rgba(249, 115, 22, 0.30)' : 'rgba(148, 163, 184, 0.12)';
      ctx.beginPath();
      ctx.moveTo(x, pad.top);
      ctx.lineTo(x, pad.top + plotH);
      ctx.stroke();
      const label = k === 0 ? '0' : `${mm > 0 ? '+' : ''}${Number(mm.toFixed(1))}`;
      ctx.fillStyle = k === 0 ? '#fb923c' : '#7e93ae';
      ctx.fillText(label, x, pad.top + plotH + 4);
    }
  } else {
    const xStep = niceStep(xMax, 6);
    for (let mm = 0; mm <= xMax + 0.01; mm += xStep) {
      const x = Math.round(xScale(mm)) + 0.5;
      ctx.beginPath();
      ctx.moveTo(x, pad.top);
      ctx.lineTo(x, pad.top + plotH);
      ctx.stroke();
      ctx.fillText(mm === 0 ? '0' : Number(mm.toFixed(1)).toString(), x, pad.top + plotH + 4);
    }
  }

  // Bölge sınır çizgileri ve Ana Metal Baz Sertlik Referans Çizgisi
  ctx.save();
  ctx.setLineDash([4, 3]);
  ctx.lineWidth = 1.1;

  if (zones.mode === 'fsw') {
    const xNzL = xScale(zones.nzLeftMm);
    const xNzR = xScale(zones.nzRightMm);
    const xTmazL = xScale(zones.tmazLeftMm);
    const xTmazR = xScale(zones.tmazRightMm);
    const xHazL = xScale(zones.hazLeftMm);
    const xHazR = xScale(zones.hazRightMm);
    const xZero = xScale(0);

    ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
    for (const bx of [xNzL, xNzR]) {
      ctx.beginPath(); ctx.moveTo(bx, pad.top); ctx.lineTo(bx, pad.top + plotH); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(192, 132, 252, 0.55)';
    for (const tx of [xTmazL, xTmazR]) {
      ctx.beginPath(); ctx.moveTo(tx, pad.top); ctx.lineTo(tx, pad.top + plotH); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.52)';
    for (const hx of [xHazL, xHazR]) {
      ctx.beginPath(); ctx.moveTo(hx, pad.top); ctx.lineTo(hx, pad.top + plotH); ctx.stroke();
    }

    const yLeftBase = yScale(summary.leftBaseHV ?? summary.baseHV);
    const yRightBase = yScale(summary.rightBaseHV ?? summary.baseHV);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.42)';
    ctx.beginPath(); ctx.moveTo(pad.left, yLeftBase); ctx.lineTo(xZero, yLeftBase); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(xZero, yRightBase); ctx.lineTo(xEnd, yRightBase); ctx.stroke();
  } else if (isBilateral) {
    const xHazL = xScale(zones.hazLeftMm);
    const xFzL = xScale(zones.fzLeftMm);
    const xFzR = xScale(zones.fzRightMm);
    const xHazR = xScale(zones.hazRightMm);
    const xZero = xScale(0);

    ctx.strokeStyle = 'rgba(251, 146, 60, 0.52)';
    for (const bx of [xFzL, xFzR]) {
      ctx.beginPath();
      ctx.moveTo(bx, pad.top);
      ctx.lineTo(bx, pad.top + plotH);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.52)';
    for (const hx of [xHazL, xHazR]) {
      ctx.beginPath();
      ctx.moveTo(hx, pad.top);
      ctx.lineTo(hx, pad.top + plotH);
      ctx.stroke();
    }

    // Sol ve Sağ farklı baz sertlik referans çizgileri
    const yLeftBase = yScale(summary.leftBaseHV ?? summary.baseHV);
    const yRightBase = yScale(summary.rightBaseHV ?? summary.baseHV);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.42)';
    ctx.beginPath();
    ctx.moveTo(pad.left, yLeftBase);
    ctx.lineTo(xZero, yLeftBase);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(xZero, yRightBase);
    ctx.lineTo(xEnd, yRightBase);
    ctx.stroke();
  } else {
    const xFz = xScale(zones.fzEndMm);
    const xHaz = xScale(zones.hazEndMm);
    const yBase = yScale(summary.baseHV);

    ctx.strokeStyle = 'rgba(251, 146, 60, 0.55)';
    ctx.beginPath();
    ctx.moveTo(xFz, pad.top);
    ctx.lineTo(xFz, pad.top + plotH);
    ctx.stroke();

    ctx.strokeStyle = isCriticalPeak ? 'rgba(248, 113, 113, 0.55)' : 'rgba(34, 211, 238, 0.55)';
    ctx.beginPath();
    ctx.moveTo(xHaz, pad.top);
    ctx.lineTo(xHaz, pad.top + plotH);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.42)';
    ctx.beginPath();
    ctx.moveTo(pad.left, yBase);
    ctx.lineTo(xEnd, yBase);
    ctx.stroke();
  }

  // 350 HV Martenzit / Soğuk Çatlak Eşiği (Yüksek C_eş ve Farklı Metal çiftinde)
  if ((materialId === 'HIGH_CE_STEEL' || materialId === 'DISSIMILAR_CS_304') && 350 > yMin && 350 < yMax) {
    const y350 = yScale(350);
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.55)';
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    ctx.moveTo(pad.left, y350);
    ctx.lineTo(xEnd, y350);
    ctx.stroke();

    ctx.fillStyle = 'rgba(248, 113, 113, 0.88)';
    ctx.font = '600 9px "JetBrains Mono", Consolas, monospace';
    ctx.textBaseline = 'bottom';
    if (isBilateral) {
      ctx.textAlign = 'left';
      ctx.fillText('350 HV Martenzit Eşiği', pad.left + 5, y350 - 2);
    } else {
      ctx.textAlign = 'right';
      ctx.fillText('350 HV Çatlak Eşiği', xEnd - 4, y350 - 2);
    }
  }
  ctx.restore();

  // --------------------------------------------------------------------------
  // 3. EĞRİ ALTI DOLGU (Güncel B Profili)
  // --------------------------------------------------------------------------
  const pts = profile.map((p) => ({
    x: xScale(p.distanceMm),
    y: yScale(p.hardnessHV),
    hv: p.hardnessHV,
    mm: p.distanceMm,
    zone: p.zone
  }));

  const isHardeningDominant =
    zones.mode === 'fsw'
      ? !(materialId === 'AL_2024_T6' || materialId === 'COLD_WORKED_METAL' || materialId === 'ASYM_COLD_WORKED')
      : zones.mode === 'exw'
      ? evaluationResult.solidStateMetrics?.interfaceState !== 'flat'
      : zones.mode === 'cw'
      ? !evaluationResult.solidStateMetrics?.hasKissingBond
      : zones.mode === 'usw'
      ? !evaluationResult.solidStateMetrics?.hasWeakBond
      : zones.mode === 'hpw'
      ? !(evaluationResult.solidStateMetrics?.hasOxide || evaluationResult.solidStateMetrics?.hasGrainGrowth || ['AL_2024_T6', 'COLD_WORKED_METAL', 'ASYM_COLD_WORKED', 'BRASS_CUZN'].includes(materialId))
      : zones.mode === 'tw' || zones.mode === 'esw'
      ? true
      : zones.mode === 'dfw'
      ? Boolean(evaluationResult.solidStateMetrics?.hasGrainGrowth)
      : zones.mode === 'frw'
      ? !evaluationResult.solidStateMetrics?.hasColdBond &&
        !['AL_2024_T6', 'COLD_WORKED_METAL', 'ASYM_COLD_WORKED', 'BRASS_CUZN'].includes(materialId)
      : materialId === 'ASYM_COLD_WORKED' || materialId === 'FERRITIC_SS_430'
      ? false
      : materialId === 'DISSIMILAR_CS_304' || materialId === 'DUPLEX_SS_2205'
      ? true
      : (summary.peakHV - summary.baseHV) >= (summary.baseHV - summary.minHV);

  const curveColor =
    zones.mode === 'dfw' && !isCriticalPeak
      ? '#a78bfa'
      : zones.mode === 'exw' && evaluationResult.solidStateMetrics?.interfaceState === 'wavy'
      ? '#22d3ee'
      : isHardeningDominant
      ? (isCriticalPeak ? '#f87171' : '#fb923c')
      : '#38bdf8';

  const baseYForMm = (mm) => {
    if (!isBilateral) return yScale(summary.baseHV);
    return yScale(mm < 0 ? (summary.leftBaseHV ?? summary.baseHV) : (summary.rightBaseHV ?? summary.baseHV));
  };

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(pts[0].x, baseYForMm(pts[0].mm));
  for (let i = 0; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }
  ctx.lineTo(pts[pts.length - 1].x, baseYForMm(pts[pts.length - 1].mm));
  if (isBilateral) {
    const xZero = xScale(0);
    ctx.lineTo(xZero, yScale(summary.rightBaseHV ?? summary.baseHV));
    ctx.lineTo(xZero, yScale(summary.leftBaseHV ?? summary.baseHV));
  }
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + plotH);
  if (isHardeningDominant) {
    grad.addColorStop(0, isCriticalPeak ? 'rgba(239, 68, 68, 0.32)' : 'rgba(249, 115, 22, 0.28)');
    grad.addColorStop(1, 'rgba(249, 115, 22, 0.02)');
  } else {
    grad.addColorStop(0, 'rgba(56, 189, 248, 0.04)');
    grad.addColorStop(1, 'rgba(56, 189, 248, 0.30)');
  }
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();

  // --------------------------------------------------------------------------
  // 4. REFERANS A (KESİKLİ A/B KARŞILAŞTIRMA EĞRİSİ)
  // --------------------------------------------------------------------------
  if (refPointsRaw && refPointsRaw.length >= 2) {
    const refPts = refPointsRaw.map((p) => ({
      x: xScale(p.distanceMm),
      y: yScale(p.hardnessHV),
      hv: p.hardnessHV,
      mm: p.distanceMm
    }));

    ctx.save();
    drawSmoothCurve(ctx, refPts);
    ctx.setLineDash([7, 4]);
    ctx.strokeStyle = 'rgba(192, 132, 252, 0.88)'; // Parlak yarı saydam mor/eflatun (Ref A)
    ctx.lineWidth = 2.0;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();

    // Ref A pik/dip odak noktası işareti
    let refFocus = refPts[0];
    for (let i = 1; i < refPts.length; i++) {
      if (isHardeningDominant ? refPts[i].hv > refFocus.hv : refPts[i].hv < refFocus.hv) {
        refFocus = refPts[i];
      }
    }
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(refFocus.x, refFocus.y, 4.2, 0, Math.PI * 2);
    ctx.fillStyle = '#0c121b';
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 2;
    ctx.fill();
    ctx.stroke();

    ctx.font = '700 9px "JetBrains Mono", Consolas, monospace';
    ctx.fillStyle = '#d8b4fe';
    ctx.textAlign = refFocus.x > xEnd - 44 ? 'right' : 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`A:${refFocus.hv}`, refFocus.x + (refFocus.x > xEnd - 44 ? -6 : 6), Math.max(pad.top + 11, refFocus.y - 4));
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 5. ANA GÜNCEL (B) SERTLİK–MESAFE EĞRİSİ
  // --------------------------------------------------------------------------
  ctx.save();
  drawSmoothCurve(ctx, pts);
  ctx.strokeStyle = curveColor;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.shadowColor = curveColor;
  ctx.shadowBlur = 8;
  ctx.stroke();
  ctx.restore();

  // FSW "W" profili merkez NZ/SZ tepe noktası vurgusu
  if (zones.mode === 'fsw' && !isHardeningDominant) {
    const midPt = pts[Math.floor(pts.length / 2)];
    if (midPt) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(midPt.x, midPt.y, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = '#0c121b';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.fill();
      ctx.stroke();
      ctx.font = '700 9px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = '#fde68a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`NZ:${Math.round(midPt.hv)}`, midPt.x, Math.max(pad.top + 11, midPt.y - 6));
      ctx.restore();
    }
  }

  // --------------------------------------------------------------------------
  // 6. KRİTİK NOKTA İŞARETÇİSİ VE AÇIKLAMA BALONU (Pik / Çukur)
  // --------------------------------------------------------------------------
  let focusMM = isHardeningDominant ? summary.peakDistanceMm : summary.minDistanceMm;
  let focusHV = isHardeningDominant ? summary.peakHV : summary.minHV;
  if (zones.mode === 'dfw' && pts.length > 2) {
    const midPt = pts[Math.floor(pts.length / 2)];
    focusMM = midPt.mm;
    focusHV = midPt.hv;
  }
  const fx = xScale(focusMM);
  const fy = yScale(focusHV);

  ctx.save();
  ctx.beginPath();
  ctx.arc(fx, fy, 6.5, 0, Math.PI * 2);
  ctx.fillStyle = isHardeningDominant ? 'rgba(248, 113, 113, 0.25)' : 'rgba(56, 189, 248, 0.25)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(fx, fy, 3.6, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = curveColor;
  ctx.lineWidth = 2;
  ctx.fill();
  ctx.stroke();

  const labelText = summary.annotationText || `${focusHV} HV`;
  ctx.font = '700 10px "Segoe UI", system-ui, sans-serif';
  const textW = ctx.measureText(labelText).width;
  const boxW = Math.min(textW + 14, plotW - 12);
  const boxH = 20;

  let boxX = fx + 12;
  if (boxX + boxW > xEnd - 4) {
    boxX = fx - boxW - 12;
  }
  boxX = Math.max(pad.left + 4, Math.min(boxX, xEnd - boxW - 4));

  let boxY = isHardeningDominant ? fy - 4 : fy - boxH + 4;
  if (boxY < pad.top + 3) boxY = pad.top + 3;
  if (boxY + boxH > pad.top + plotH - 3) boxY = pad.top + plotH - boxH - 3;

  ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(fx, fy);
  ctx.lineTo(boxX > fx ? boxX : boxX + boxW, boxY + boxH / 2);
  ctx.stroke();

  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 4);
  ctx.fillStyle = 'rgba(13, 19, 28, 0.92)';
  ctx.fill();
  ctx.strokeStyle = curveColor;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = '#f1f5f9';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(labelText, boxX + 7, boxY + boxH / 2 + 0.5, boxW - 12);
  ctx.restore();

  // --------------------------------------------------------------------------
  // 7. EKSEN ÇERÇEVESİ VE EKSEN BAŞLIKLARI
  // --------------------------------------------------------------------------
  ctx.strokeStyle = '#33455e';
  ctx.lineWidth = 1;
  ctx.strokeRect(pad.left + 0.5, pad.top + 0.5, plotW, plotH);

  // Y ekseni başlığı (HV)
  ctx.save();
  ctx.translate(13, pad.top + plotH / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 9.5px "JetBrains Mono", Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SERTLİK (HV)', 0, 0);
  ctx.restore();

  // X ekseni başlığı (mm)
  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 9px "JetBrains Mono", Consolas, monospace';
  ctx.textAlign = isBilateral ? 'center' : 'right';
  ctx.textBaseline = 'bottom';
  if (zones.mode === 'fsw') {
    ctx.fillText('← Geri Çekilen (−mm)  |  FSW Merkezi NZ/SZ (0)  |  İlerleyen (+mm) →', pad.left + plotW / 2, height - 2);
  } else if (zones.mode === 'exw') {
    ctx.fillText('← Alt Levha (−mm)  |  Dalgalı Ara Yüzey (0)  |  Üst Levha (+mm) →', pad.left + plotW / 2, height - 2);
  } else if (zones.mode === 'frw') {
    ctx.fillText('← Sol Mil (−mm)  |  Sürtünme Hattı (0)  |  Sağ Mil (+mm) →', pad.left + plotW / 2, height - 2);
  } else if (zones.mode === 'cw') {
    ctx.fillText('← Sol Parça (−mm)  |  Soğuk Pekleşme Arayüzü (ITAB Yok)  |  Sağ Parça (+mm) →', pad.left + plotW / 2, height - 2);
  } else if (zones.mode === 'usw') {
    ctx.fillText('← Alt Şerit (−mm)  |  Ultrasonik Bindirme Arayüzü (ITAB Yok)  |  Üst Şerit (+mm) →', pad.left + plotW / 2, height - 2);
  } else if (zones.mode === 'esw') {
    ctx.fillText('← Sol Kalın Levha (−mm)  |  ESW Döküm FZ & CGHAZ (0)  |  Sağ Kalın Levha (+mm) →', pad.left + plotW / 2, height - 2);
  } else if (zones.mode === 'hpw') {
    ctx.fillText('← Sol Parça (−mm)  |  Sıcak Yığılma DRX Arayüzü (0)  |  Sağ Parça (+mm) →', pad.left + plotW / 2, height - 2);
  } else if (zones.mode === 'tw') {
    ctx.fillText('← Sol Ray / Profil (−mm)  |  Termit Döküm FZ (0)  |  Sağ Ray / Profil (+mm) →', pad.left + plotW / 2, height - 2);
  } else if (zones.mode === 'dfw') {
    ctx.fillText('← Alt/Sol Blok (−mm)  |  Difüzyon Ara Yüzeyi (0)  |  Üst/Sağ Blok (+mm) →', pad.left + plotW / 2, height - 2);
  } else if (isBilateral) {
    ctx.fillText('← Sol (−mm)  |  Kaynak Merkezi (0)  |  Sağ (+mm) →', pad.left + plotW / 2, height - 2);
  } else {
    ctx.fillText('Kaynak Merkezinden Mesafe (mm) →', xEnd, height - 2);
  }

  // Baz sertlik etiketleri
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 8.8px "JetBrains Mono", Consolas, monospace';
  if (isBilateral && summary.leftBaseHV !== summary.rightBaseHV) {
    const yLB = yScale(summary.leftBaseHV ?? summary.baseHV);
    const yRB = yScale(summary.rightBaseHV ?? summary.baseHV);
    ctx.textAlign = 'left';
    ctx.textBaseline = yLB > pad.top + 14 ? 'bottom' : 'top';
    ctx.fillText(`Sol Baz: ${summary.leftBaseHV} HV`, pad.left + 4, yLB + (yLB > pad.top + 14 ? -2 : 2));
    ctx.textAlign = 'right';
    ctx.textBaseline = yRB > pad.top + 14 ? 'bottom' : 'top';
    ctx.fillText(`Sağ Baz: ${summary.rightBaseHV} HV`, xEnd - 4, yRB + (yRB > pad.top + 14 ? -2 : 2));
  } else {
    const yBase = yScale(summary.baseHV);
    ctx.textAlign = 'right';
    ctx.textBaseline = yBase > pad.top + 16 ? 'bottom' : 'top';
    ctx.fillText(`Baz: ${summary.baseHV} HV`, xEnd - 4, yBase + (yBase > pad.top + 16 ? -2 : 2));
  }

  // Etkileşim metriklerini kaydet (hover / click senkronu için)
  canvas.__chartMeta = {
    pad,
    plotW,
    plotH,
    xMin,
    xMax,
    xSpan,
    yMin,
    yMax,
    ySpan,
    width,
    height,
    isBilateral,
    zones,
    evaluationResult
  };

  // --------------------------------------------------------------------------
  // 8. CANLI İMLEÇ DİKEY OKUMA ÇİZGİSİ VE (mm, HV, alt bölge) ETİKETİ
  // --------------------------------------------------------------------------
  if (Number.isFinite(canvas.__hoverMm)) {
    const sample = sampleProfileAtMm(evaluationResult, canvas.__hoverMm);
    if (sample) {
      const hx = xScale(sample.mm);
      const hy = yScale(sample.hv);

      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.88)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(hx, pad.top);
      ctx.lineTo(hx, pad.top + plotH);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(34, 211, 238, 0.28)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(pad.left, hy);
      ctx.lineTo(hx, hy);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(hx, hy, 7.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(34, 211, 238, 0.24)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(hx, hy, 4.0, 0, Math.PI * 2);
      ctx.fillStyle = '#0c121b';
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2.2;
      ctx.fill();
      ctx.stroke();

      const mmTxt = `${sample.mm > 0 && isBilateral ? '+' : ''}${sample.mm.toFixed(2)} mm`;
      const line1 = `${mmTxt}  •  ${sample.hv.toFixed(1)} HV`;
      const line2 = `${sample.subzone || sample.zone} (🔬 Tıkla)`;

      ctx.font = '700 10px "JetBrains Mono", Consolas, monospace';
      const w1 = ctx.measureText(line1).width;
      ctx.font = '600 9.4px "Segoe UI", system-ui, sans-serif';
      const w2 = ctx.measureText(line2).width;

      const tipW = Math.min(Math.max(w1, w2) + 16, plotW - 10);
      const tipH = 34;
      let tipX = hx + 11;
      if (tipX + tipW > xEnd - 4) tipX = hx - tipW - 11;
      tipX = Math.max(pad.left + 4, Math.min(tipX, xEnd - tipW - 4));

      let tipY = pad.top + 5;
      if (Math.abs(hy - (tipY + tipH / 2)) < 22 && hy < pad.top + plotH * 0.55) {
        tipY = Math.min(pad.top + plotH - tipH - 5, hy + 12);
      }

      drawRoundedRect(ctx, tipX, tipY, tipW, tipH, 5);
      ctx.fillStyle = 'rgba(9, 15, 24, 0.94)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.85)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.font = '700 10px "JetBrains Mono", Consolas, monospace';
      ctx.fillStyle = '#22d3ee';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(line1, tipX + 8, tipY + 4, tipW - 14);

      ctx.font = '600 9.4px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText(line2, tipX + 8, tipY + 18, tipW - 14);
      ctx.restore();
    }
  }
}

/**
 * Verilen mesafe (mm) için sertlik profilinden enterpolasyonlu (mm, hv, zone, subzone)
 * ve karşılık gelen Sanal Mikroskop bölge anahtarını ('fz' | 'cghaz' | 'fghaz' | 'bm') döndürür.
 */
export function sampleProfileAtMm(evaluationResult, rawMm) {
  if (!evaluationResult || !Array.isArray(evaluationResult.hardnessProfile) || evaluationResult.hardnessProfile.length < 2) {
    return null;
  }
  const prof = evaluationResult.hardnessProfile;
  const zones = evaluationResult.zones || {};
  const minMm = prof[0].distanceMm;
  const maxMm = prof[prof.length - 1].distanceMm;
  const mm = Math.max(minMm, Math.min(maxMm, Number(rawMm) || 0));

  let p0 = prof[0];
  let p1 = prof[prof.length - 1];
  for (let i = 0; i < prof.length - 1; i++) {
    if (mm >= prof[i].distanceMm - 1e-6 && mm <= prof[i + 1].distanceMm + 1e-6) {
      p0 = prof[i];
      p1 = prof[i + 1];
      break;
    }
  }
  const span = Math.max(1e-6, p1.distanceMm - p0.distanceMm);
  const f = Math.max(0, Math.min(1, (mm - p0.distanceMm) / span));
  const hv = p0.hardnessHV + (p1.hardnessHV - p0.hardnessHV) * f;
  const near = f < 0.5 ? p0 : p1;
  const zone = near.zone || 'BM';
  const subzone = near.subzone || zone;

  let microscopeZone = 'cghaz';
  if (zone === 'FZ' || zone === 'NZ' || zone === 'INTERFACE') {
    microscopeZone = 'fz';
  } else if (zone === 'TMAZ') {
    microscopeZone = 'cghaz';
  } else if (zone === 'BM') {
    microscopeZone = 'bm';
  } else if (zone === 'HAZ') {
    const absMm = Math.abs(mm);
    let t = 0.35;
    if (zones.mode === 'fsw') {
      const inner = Math.abs(mm < 0 ? (zones.tmazLeftMm ?? -3) : (zones.tmazRightMm ?? 3));
      const outer = Math.abs(mm < 0 ? (zones.hazLeftMm ?? -6) : (zones.hazRightMm ?? 6));
      t = (absMm - inner) / Math.max(0.2, outer - inner);
    } else if (zones.isBilateral) {
      const inner = Math.abs(mm < 0 ? (zones.fzLeftMm ?? -2) : (zones.fzRightMm ?? 2));
      const outer = Math.abs(mm < 0 ? (zones.hazLeftMm ?? -6) : (zones.hazRightMm ?? 6));
      t = (absMm - inner) / Math.max(0.2, outer - inner);
    } else {
      const inner = Number(zones.fzEndMm) || 2;
      const outer = Number(zones.hazEndMm) || 6;
      t = (mm - inner) / Math.max(0.2, outer - inner);
    }
    microscopeZone = t < 0.52 ? 'cghaz' : 'fghaz';
  }

  return {
    mm,
    hv,
    zone,
    subzone,
    microscopeZone
  };
}

/**
 * 2B Sertlik Grafiği fare gezdirme (hover) ve tıklama (click -> mikroskop) olaylarını bağlar.
 */
export function bindHardnessChartInteractions(canvas, { onHover, onLeave, onClick } = {}) {
  if (!canvas || canvas.__interactionsBound) return;
  canvas.__interactionsBound = true;
  canvas.style.cursor = 'crosshair';

  const resolveSampleFromEvent = (e) => {
    const meta = canvas.__chartMeta;
    if (!meta || !meta.evaluationResult) return null;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;
    const { pad, plotW, plotH, xMin, xSpan, evaluationResult } = meta;
    if (relX < pad.left - 6 || relX > pad.left + plotW + 6 || relY < pad.top - 14 || relY > pad.top + plotH + 14) {
      return null;
    }
    const frac = Math.max(0, Math.min(1, (relX - pad.left) / Math.max(1, plotW)));
    const mm = xMin + frac * xSpan;
    return sampleProfileAtMm(evaluationResult, mm);
  };

  canvas.addEventListener('pointermove', (e) => {
    const sample = resolveSampleFromEvent(e);
    if (!sample) {
      if (canvas.__hoverMm != null) {
        canvas.__hoverMm = null;
        if (canvas.__lastEval) drawHardnessChart(canvas, canvas.__lastEval, canvas.__lastRefA);
        onLeave?.();
      }
      return;
    }
    canvas.__hoverMm = sample.mm;
    if (canvas.__lastEval) drawHardnessChart(canvas, canvas.__lastEval, canvas.__lastRefA);
    onHover?.(sample);
  });

  canvas.addEventListener('pointerleave', () => {
    if (canvas.__hoverMm != null) {
      canvas.__hoverMm = null;
      if (canvas.__lastEval) drawHardnessChart(canvas, canvas.__lastEval, canvas.__lastRefA);
    }
    onLeave?.();
  });

  canvas.addEventListener('click', (e) => {
    const sample = resolveSampleFromEvent(e);
    if (sample) onClick?.(sample);
  });
}
