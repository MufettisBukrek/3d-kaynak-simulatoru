/**
 * ndt.js — Tahribatsız Muayene (NDT) Modülü
 * 1) Röntgen (RT) Radyografi Filmi (Canvas — siyah-beyaz negatif film greni)
 * 2) Ultrasonik Muayene (UT A-Scan Osiloskop + 0–100 mm İnteraktif Prob)
 */

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/**
 * evaluateWeld() hata listesinden hem RT filminde hem UT A-Scan'de eşzamanlı görünecek
 * deterministik 0–100 mm dikiş içi süreksizlik haritası üretir.
 */
export function buildNdtIndications(evalResult) {
  if (!evalResult) return [];
  const defects = evalResult.defects || [];
  const method = evalResult.params?.method || 'SMAW';
  const thickness = Math.max(1.5, Number(evalResult.params?.thickness) || 6);
  const seed = hashStr(JSON.stringify(evalResult.params || {}) + '|' + defects.map((d) => d.code).join(','));
  const rnd = mulberry32(seed);
  const items = [];

  // RSW: Hatalar yalnızca 5 dairesel punta noktasında (15, 32.5, 50, 67.5, 85 mm) konumlanır
  if (method === 'RSW') {
    const spots = [50, 32.5, 67.5, 15, 85];
    for (const d of defects) {
      const code = d.code;
      if (!['lack_of_fusion', 'oxide_defect', 'undercut', 'porosity', 'hot_crack', 'cold_crack'].includes(code)) continue;
      for (const sx of spots) {
        items.push({
          type: code === 'oxide_defect' ? 'slag' : code === 'undercut' ? 'undercut' : code === 'porosity' ? 'porosity' : code.includes('crack') ? 'crack' : 'root_lof',
          code,
          title: d.title,
          xMm: sx,
          xStart: sx - 3.6,
          xEnd: sx + 3.6,
          spanMm: 4.2,
          yOffsetNorm: 0,
          depthMm: thickness * 0.5,
          echoAmp: code === 'undercut' ? 62 : 80
        });
      }
    }
    return items;
  }

  // CW / USW: Kissing bond (soğuk yapışma / ince oksit filmi) standart RT ve UT'de tespiti çok zordur!
  if (method === 'CW' || method === 'USW') {
    for (const d of defects) {
      if (d.code === 'kissing_bond' || d.code === 'oxide_defect') {
        items.push({
          type: 'kissing_bond',
          code: d.code,
          title: d.title,
          rtInvisible: true,
          isKissingBond: true,
          xMm: 50,
          xStart: 24,
          xEnd: 76,
          spanMm: 26,
          yOffsetNorm: 0,
          depthMm: thickness * 0.5,
          echoAmp: 16 // Eşik %40'ın çok altında düşük genlikli belirsiz arayüz sinyali
        });
      } else if (d.code === 'usw_foil_tear') {
        items.push({
          type: 'crack',
          code: d.code,
          title: d.title,
          xMm: 54,
          xStart: 38,
          xEnd: 70,
          spanMm: 16,
          yOffsetNorm: 0.35,
          depthMm: thickness * 0.25,
          echoAmp: 78
        });
      }
    }
    return items;
  }

  // ESW: Yan duvar birleşmeme (iki kenarda net çizgisel RT + UT yüksek eko) ve merkez sıcak çatlak
  if (method === 'ESW') {
    for (const d of defects) {
      if (d.code === 'lack_of_fusion') {
        items.push({
          type: 'root_lof',
          code: d.code,
          title: d.title,
          xMm: 50,
          xStart: 18,
          xEnd: 82,
          spanMm: 32,
          yOffsetNorm: 0.72,
          depthMm: thickness * 0.42,
          echoAmp: 88
        });
        items.push({
          type: 'root_lof',
          code: d.code,
          title: d.title,
          xMm: 50,
          xStart: 22,
          xEnd: 78,
          spanMm: 28,
          yOffsetNorm: -0.72,
          depthMm: thickness * 0.58,
          echoAmp: 86
        });
      } else if (d.code === 'hot_crack') {
        items.push({
          type: 'crack',
          code: d.code,
          title: d.title,
          xMm: 50,
          xStart: 20,
          xEnd: 80,
          spanMm: 30,
          yOffsetNorm: 0.0,
          depthMm: thickness * 0.50,
          echoAmp: 92
        });
      } else if (d.code === 'slag') {
        items.push({
          type: 'slag',
          code: d.code,
          title: d.title,
          xMm: 46,
          spanMm: 12,
          yOffsetNorm: 0.18,
          depthMm: thickness * 0.45,
          echoAmp: 76
        });
      }
    }
    return items;
  }

  // HPW: Dairesel/alın arayüz oksit ekosu
  if (method === 'HPW') {
    for (const d of defects) {
      if (d.code === 'oxide_defect' || d.code === 'lack_of_fusion') {
        items.push({
          type: 'slag',
          code: d.code,
          title: d.title,
          xMm: 50,
          xStart: 28,
          xEnd: 72,
          spanMm: 22,
          yOffsetNorm: 0,
          depthMm: thickness * 0.5,
          echoAmp: 82
        });
      }
    }
    return items;
  }

  // TW: Çekme boşluğu, Al₂O₃ cüruf kapanımı ve soğuk çatlak
  if (method === 'TW') {
    for (const d of defects) {
      if (d.code === 'shrinkage_cavity') {
        items.push({
          type: 'shrinkage',
          code: d.code,
          title: d.title,
          xMm: 50,
          xStart: 42,
          xEnd: 58,
          spanMm: 10,
          yOffsetNorm: -0.05,
          depthMm: thickness * 0.34,
          echoAmp: 92
        });
      } else if (d.code === 'slag') {
        items.push({
          type: 'slag',
          code: d.code,
          title: d.title,
          xMm: 42,
          spanMm: 11,
          yOffsetNorm: 0.22,
          depthMm: thickness * 0.52,
          echoAmp: 84
        });
      } else if (d.code === 'cold_crack') {
        items.push({
          type: 'crack',
          code: d.code,
          title: d.title,
          xMm: 62,
          xStart: 56,
          xEnd: 68,
          spanMm: 6,
          yOffsetNorm: 0.45,
          depthMm: thickness * 0.56,
          echoAmp: 88
        });
      } else if (d.code === 'lack_of_fusion') {
        items.push({
          type: 'root_lof',
          code: d.code,
          title: d.title,
          xMm: 50,
          xStart: 36,
          xEnd: 64,
          spanMm: 14,
          yOffsetNorm: 0,
          depthMm: thickness * 0.78,
          echoAmp: 84
        });
      }
    }
    return items;
  }

  // FRW: Dairesel mil alın yüzeyinde (merkez 50 mm, çap taraması ~26..74 mm) konumlanır
  if (method === 'FRW') {
    for (const d of defects) {
      if (d.code === 'frw_cold_bond' || d.code === 'frw_unsuitable') {
        items.push({
          type: 'root_lof',
          code: d.code,
          title: d.title,
          xMm: 50,
          xStart: 30,
          xEnd: 70,
          spanMm: 20,
          yOffsetNorm: 0,
          depthMm: thickness * 0.5,
          echoAmp: 84
        });
      }
    }
    return items;
  }

  for (const d of defects) {
    const code = d.code;
    // Boşluksuz mikroyapısal/korozyon bulguları (sensitization, sigma_phase, excess_ferrite, grain_growth, haz_softening, pwht_ineffective) RT/UT sinyali üretmez
    if (code === 'porosity' || code === 'zn_vaporization' || code === 'dfw_microvoids') {
      const clusters = code === 'zn_vaporization' ? 4 : 3;
      for (let i = 0; i < clusters; i++) {
        const xMm = 16 + i * (68 / Math.max(1, clusters - 1)) + (rnd() - 0.5) * 9;
        items.push({
          type: 'porosity',
          code,
          title: d.title,
          xMm: clamp(xMm, 10, 90),
          spanMm: code === 'zn_vaporization' ? 14 : 9,
          yOffsetNorm: (rnd() - 0.5) * 0.36,
          depthMm: thickness * (0.28 + rnd() * 0.42),
          echoAmp: code === 'zn_vaporization' ? 76 : 64 + rnd() * 14,
          spongy: code === 'zn_vaporization'
        });
      }
    } else if (code === 'hot_crack' || code === 'exw_brittle_fracture') {
      const xStart = 24 + rnd() * 10;
      const xEnd = 70 + rnd() * 12;
      items.push({
        type: 'crack',
        code,
        title: d.title,
        xMm: (xStart + xEnd) / 2,
        xStart,
        xEnd,
        spanMm: (xEnd - xStart) / 2,
        yOffsetNorm: 0.0, // Merkez hattı boyunca sıcak çatlak
        depthMm: thickness * 0.46,
        echoAmp: 88
      });
    } else if (code === 'cold_crack') {
      const xStart = 30 + rnd() * 10;
      const xEnd = 68 + rnd() * 10;
      items.push({
        type: 'crack',
        code,
        title: d.title,
        xMm: (xStart + xEnd) / 2,
        xStart,
        xEnd,
        spanMm: (xEnd - xStart) / 2,
        yOffsetNorm: 0.52, // ITAB / dikiş kenarı soğuk çatlağı
        depthMm: thickness * 0.58,
        echoAmp: 85
      });
    } else if (code === 'kissing_bond') {
      items.push({
        type: 'kissing_bond',
        code,
        title: d.title,
        rtInvisible: true,
        isKissingBond: true,
        xMm: 50,
        xStart: 24,
        xEnd: 76,
        spanMm: 26,
        yOffsetNorm: 0.0,
        depthMm: thickness * 0.84,
        echoAmp: 16 // Standart darbe-eko UT'de %40 eşiği altında çok zayıf sinyal
      });
    } else if (
      code === 'lack_of_fusion' ||
      code === 'frw_cold_bond' ||
      code === 'exw_weak_bond'
    ) {
      const xStart = 18 + rnd() * 10;
      const xEnd = 80 - rnd() * 8;
      items.push({
        type: 'root_lof',
        code,
        title: d.title,
        xMm: (xStart + xEnd) / 2,
        xStart,
        xEnd,
        spanMm: (xEnd - xStart) / 2,
        yOffsetNorm: 0.0,
        depthMm: thickness * 0.84, // Kök bölgesinde
        echoAmp: 82
      });
    } else if (code === 'tungsten_inclusion') {
      const n = 4;
      for (let i = 0; i < n; i++) {
        const xMm = 20 + i * 20 + (rnd() - 0.5) * 8;
        items.push({
          type: 'tungsten',
          code,
          title: d.title,
          xMm: clamp(xMm, 12, 88),
          spanMm: 5.5,
          yOffsetNorm: (rnd() - 0.5) * 0.34,
          depthMm: thickness * (0.28 + rnd() * 0.36),
          echoAmp: 79
        });
      }
    } else if (code === 'slag' || code === 'oxide_defect' || code === 'exw_imc_pockets') {
      const n = 2;
      for (let i = 0; i < n; i++) {
        const xMm = 28 + i * 38 + (rnd() - 0.5) * 10;
        items.push({
          type: 'slag',
          code,
          title: d.title,
          xMm: clamp(xMm, 14, 86),
          spanMm: 9.5,
          yOffsetNorm: (i === 0 ? -0.22 : 0.24),
          depthMm: thickness * (0.42 + i * 0.2),
          echoAmp: 74
        });
      }
    } else if (code === 'undercut') {
      const xStart = 20;
      const xEnd = 78;
      items.push({
        type: 'undercut',
        code,
        title: d.title,
        xMm: 49,
        xStart,
        xEnd,
        spanMm: 29,
        yOffsetNorm: -0.78, // Dikiş kenarı bandı
        depthMm: thickness * 0.16,
        echoAmp: 54
      });
    } else if (code === 'burn_through') {
      const pts = Array.isArray(d.xMmList) && d.xMmList.length ? d.xMmList : [52];
      for (const bx of pts) {
        items.push({
          type: 'burn_through',
          code,
          title: d.title,
          xMm: clamp(bx, 12, 88),
          xStart: clamp(bx - 5.5, 8, 86),
          xEnd: clamp(bx + 5.5, 14, 92),
          spanMm: 11,
          yOffsetNorm: 0.0,
          depthMm: thickness * 0.65,
          echoAmp: 94
        });
      }
    } else if (code === 'tunnel_void') {
      items.push({
        type: 'tunnel',
        code,
        title: d.title,
        xMm: 50,
        xStart: 16,
        xEnd: 84,
        spanMm: 34,
        yOffsetNorm: 0.28,
        depthMm: thickness * 0.55,
        echoAmp: 86
      });
    }
  }

  return items;
}

// ============================================================================
// 1) RÖNTGEN (RT) RADYOGRAFİ FİLMİ ÇİZİMİ
// ============================================================================
function drawRadiograph(canvas, evalResult, indications, probeMm) {
  if (!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const wCss = Math.max(260, canvas.clientWidth || 420);
  const hCss = Math.max(150, canvas.clientHeight || 190);
  const W = Math.round(wCss * dpr);
  const H = Math.round(hCss * dpr);
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const seed = hashStr('rt|' + JSON.stringify(evalResult?.params || {}));
  const rnd = mulberry32(seed);

  // Negatif X-ışını film zemini (ana metal bölgesi koyu füme gri)
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, '#161b20');
  bgGrad.addColorStop(0.24, '#272f36');
  bgGrad.addColorStop(0.5, '#2b343c');
  bgGrad.addColorStop(0.76, '#272f36');
  bgGrad.addColorStop(1, '#161b20');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  const padX = W * 0.06;
  const filmW = W - padX * 2;
  const xOf = (mm) => padX + (clamp(mm, 0, 100) / 100) * filmW;
  const midY = H * 0.52;
  const beadHalfH = H * 0.16;
  const method = evalResult?.params?.method || 'SMAW';
  const defectCodes = new Set((evalResult?.defects || []).map((d) => d.code));

  if (method === 'RSW') {
    // RSW Bindirme Sacı + 5 Dairesel Punta Çekirdeği (100 mm boyuna dikiş YOK!)
    ctx.fillStyle = 'rgba(180, 194, 206, 0.14)';
    ctx.fillRect(padX, midY - H * 0.24, filmW, H * 0.48);
    ctx.strokeStyle = 'rgba(210, 224, 236, 0.26)';
    ctx.lineWidth = 1.2 * dpr;
    ctx.strokeRect(padX, midY - H * 0.24, filmW, H * 0.48);

    const spots = [15, 32.5, 50, 67.5, 85];
    const hasLof = defectCodes.has('lack_of_fusion');
    const hasOxide = defectCodes.has('oxide_defect');
    const hasExpulsion = defectCodes.has('undercut');
    const spotR = Math.min(H * 0.15, filmW * 0.055) * (hasLof ? 0.65 : 1.0);

    for (const smm of spots) {
      const sx = xOf(smm);
      // Bakır elektrot baskı halkası
      ctx.strokeStyle = 'rgba(226, 236, 245, 0.30)';
      ctx.lineWidth = 1.5 * dpr;
      ctx.beginPath();
      ctx.arc(sx, midY, spotR * 1.28, 0, Math.PI * 2);
      ctx.stroke();

      // Punta çekirdeği (nugget) radyografik yoğunluğu
      const ng = ctx.createRadialGradient(sx, midY, spotR * 0.1, sx, midY, spotR);
      ng.addColorStop(0, hasLof ? 'rgba(90, 102, 114, 0.35)' : 'rgba(222, 232, 242, 0.66)');
      ng.addColorStop(0.8, hasLof ? 'rgba(40, 48, 56, 0.30)' : 'rgba(186, 198, 210, 0.42)');
      ng.addColorStop(1, 'rgba(180, 194, 206, 0)');
      ctx.fillStyle = ng;
      ctx.beginPath();
      ctx.arc(sx, midY, spotR, 0, Math.PI * 2);
      ctx.fill();

      if (hasLof) {
        ctx.strokeStyle = 'rgba(5, 8, 12, 0.92)';
        ctx.lineWidth = 2.2 * dpr;
        ctx.beginPath();
        ctx.arc(sx, midY, spotR * 0.72, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (hasOxide) {
        ctx.fillStyle = 'rgba(8, 12, 16, 0.9)';
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * Math.PI * 2 + smm;
          ctx.beginPath();
          ctx.arc(sx + Math.cos(a) * spotR * 0.38, midY + Math.sin(a) * spotR * 0.38, 2.3 * dpr, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (hasExpulsion) {
        ctx.strokeStyle = 'rgba(6, 10, 14, 0.85)';
        ctx.lineWidth = 1.6 * dpr;
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(sx + Math.cos(a) * spotR * 0.9, midY + Math.sin(a) * spotR * 0.9);
          ctx.lineTo(sx + Math.cos(a) * spotR * 1.48, midY + Math.sin(a) * spotR * 1.48);
          ctx.stroke();
        }
      }
    }
  } else if (method === 'FRW') {
    // FRW Eksenel Dairesel Mil Alın Yüzeyi + Dış Simetrik Çapak (Flash) Halkası
    const cx = xOf(50);
    const shaftR = Math.min(H * 0.28, filmW * 0.20);
    const flashR = shaftR * (defectCodes.has('frw_excess_flash') ? 1.36 : 1.18);

    // Dış simetrik çapak (flash) halkası (kalın metal -> negatif filmde açık gri halka)
    const fg = ctx.createRadialGradient(cx, midY, shaftR * 0.85, cx, midY, flashR);
    fg.addColorStop(0, 'rgba(205, 218, 230, 0.45)');
    fg.addColorStop(0.65, 'rgba(232, 240, 248, 0.65)');
    fg.addColorStop(1, 'rgba(180, 194, 206, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(cx, midY, flashR, 0, Math.PI * 2);
    ctx.fill();

    // Dairesel mil alın kesiti
    const sg = ctx.createRadialGradient(cx, midY, 2, cx, midY, shaftR);
    sg.addColorStop(0, 'rgba(212, 224, 234, 0.58)');
    sg.addColorStop(1, 'rgba(176, 190, 204, 0.44)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(cx, midY, shaftR, 0, Math.PI * 2);
    ctx.fill();

    // Dönme akış halkaları
    ctx.strokeStyle = 'rgba(236, 242, 248, 0.16)';
    ctx.lineWidth = 1.3 * dpr;
    for (let r = 0.28; r <= 0.92; r += 0.22) {
      ctx.beginPath();
      ctx.arc(cx, midY, shaftR * r, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (defectCodes.has('frw_cold_bond') || defectCodes.has('frw_unsuitable')) {
      ctx.strokeStyle = 'rgba(5, 8, 12, 0.94)';
      ctx.lineWidth = 3.2 * dpr;
      ctx.setLineDash([6 * dpr, 4 * dpr]);
      ctx.beginPath();
      ctx.arc(cx, midY, shaftR * 0.56, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(5, 8, 12, 0.90)';
      ctx.beginPath();
      ctx.arc(cx, midY, shaftR * 0.22, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Dikiş takviyesi (kalınlık daha fazla -> X-ışını daha çok soğurulur -> negatif filmde DAHA AÇIK GRİ!)
    const weldGrad = ctx.createLinearGradient(0, midY - beadHalfH * 1.25, 0, midY + beadHalfH * 1.25);
    weldGrad.addColorStop(0, 'rgba(180, 194, 206, 0.0)');
    weldGrad.addColorStop(0.18, 'rgba(185, 198, 210, 0.34)');
    weldGrad.addColorStop(0.5, 'rgba(214, 224, 232, 0.58)');
    weldGrad.addColorStop(0.82, 'rgba(185, 198, 210, 0.34)');
    weldGrad.addColorStop(1, 'rgba(180, 194, 206, 0.0)');
    ctx.fillStyle = weldGrad;
    ctx.fillRect(padX, midY - beadHalfH * 1.25, filmW, beadHalfH * 2.5);

    // Hafif dikiş dalgası izi (radyografik yoğunluk salınımı)
    ctx.strokeStyle = 'rgba(230, 238, 245, 0.12)';
    ctx.lineWidth = 2.2 * dpr;
    for (let mm = 2; mm <= 98; mm += 3.2) {
      const rx = xOf(mm);
      ctx.beginPath();
      ctx.arc(rx, midY, beadHalfH * 0.85, -0.85, 0.85);
      ctx.stroke();
    }
  }

  // Tel IQI / penetrametre göstergesi (sol üst — ders/laboratuvar gerçekçiliği, standart kodu yok)
  ctx.strokeStyle = 'rgba(220, 232, 242, 0.42)';
  for (let i = 0; i < 5; i++) {
    ctx.lineWidth = (0.7 + i * 0.35) * dpr;
    const ix = padX + 10 * dpr + i * 6 * dpr;
    ctx.beginPath();
    ctx.moveTo(ix, midY - beadHalfH * 1.65);
    ctx.lineTo(ix, midY - beadHalfH * 0.75);
    ctx.stroke();
  }

  // Hataları negatif filmde KOYU yoğunluk olarak çiz (RSW/FRW özel çizimleri yukarıda yapıldı)
  for (const ind of (method === 'RSW' || method === 'FRW' ? [] : indications)) {
    const y = midY + ind.yOffsetNorm * beadHalfH;

    if (ind.type === 'porosity') {
      const count = ind.spongy ? 14 : 6;
      for (let k = 0; k < count; k++) {
        const px = xOf(ind.xMm + (rnd() - 0.5) * ind.spanMm * 1.6);
        const py = y + (rnd() - 0.5) * beadHalfH * 0.9;
        const pr = (ind.spongy ? 1.8 + rnd() * 3.8 : 2.0 + rnd() * 3.2) * dpr;
        const g = ctx.createRadialGradient(px, py, pr * 0.15, px, py, pr);
        g.addColorStop(0, 'rgba(5, 8, 12, 0.96)');
        g.addColorStop(0.75, 'rgba(12, 16, 20, 0.85)');
        g.addColorStop(1, 'rgba(20, 26, 32, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (ind.type === 'crack') {
      const x0 = xOf(ind.xStart);
      const x1 = xOf(ind.xEnd);
      const segs = 22;
      ctx.save();
      ctx.strokeStyle = 'rgba(4, 7, 10, 0.94)';
      ctx.lineWidth = 1.8 * dpr;
      ctx.beginPath();
      ctx.moveTo(x0, y);
      for (let s = 1; s < segs; s++) {
        const t = s / segs;
        const cx = x0 + (x1 - x0) * t;
        const cy = y + (rnd() - 0.5) * 8.5 * dpr;
        ctx.lineTo(cx, cy);
      }
      ctx.lineTo(x1, y);
      ctx.stroke();
      ctx.restore();
    } else if (ind.type === 'root_lof') {
      const x0 = xOf(ind.xStart);
      const x1 = xOf(ind.xEnd);
      ctx.fillStyle = 'rgba(6, 9, 13, 0.90)';
      ctx.fillRect(x0, y - 2.3 * dpr, x1 - x0, 4.6 * dpr);
    } else if (ind.type === 'tungsten') {
      // Tungsten yüksek yoğunluklu (radyopak) olduğundan negatif RT filminde PARLAK BEYAZ nokta olarak görünür!
      const cx = xOf(ind.xMm);
      const count = 3;
      for (let k = 0; k < count; k++) {
        const tx = cx + (rnd() - 0.5) * 10 * dpr;
        const ty = y + (rnd() - 0.5) * beadHalfH * 0.45;
        const tr = (1.8 + rnd() * 2.0) * dpr;
        ctx.fillStyle = 'rgba(246, 251, 255, 0.96)';
        ctx.beginPath();
        ctx.arc(tx, ty, tr, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (ind.type === 'kissing_bond' || ind.type === 'cw_kissing_bond') {
      // Kissing bond hacimsel boşluk içermediği için standart RT ve darbe-eko UT ile tespiti çok zordur
      const x0 = xOf(ind.xStart);
      const x1 = xOf(ind.xEnd);
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.07)';
      ctx.lineWidth = 1.0 * dpr;
      ctx.beginPath();
      ctx.moveTo(x0, midY);
      ctx.lineTo(x1, midY);
      ctx.stroke();
      ctx.fillStyle = 'rgba(251, 191, 36, 0.84)';
      ctx.font = `700 ${Math.round(8.6 * dpr)}px "JetBrains Mono", Consolas, monospace`;
      ctx.textAlign = 'center';
      ctx.fillText(
        "KISSING BOND: STANDART RT & UT İLE TESPİTİ ÇOK ZOR",
        xOf(50),
        midY - beadHalfH * 1.35
      );
    } else if (ind.type === 'shrinkage') {
      const cx = xOf(ind.xMm);
      const rx = (ind.spanMm / 100) * filmW * 0.7;
      ctx.fillStyle = 'rgba(4, 7, 10, 0.96)';
      ctx.beginPath();
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        const rr = k % 2 === 0 ? 1.0 : 0.48;
        const vx = cx + Math.cos(a) * rx * rr;
        const vy = y + Math.sin(a) * beadHalfH * 0.62 * rr;
        if (k === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      ctx.fill();
    } else if (ind.type === 'slag') {
      const cx = xOf(ind.xMm);
      const rx = (ind.spanMm / 100) * filmW * 0.55;
      ctx.fillStyle = 'rgba(8, 12, 16, 0.88)';
      ctx.beginPath();
      for (let k = 0; k < 9; k++) {
        const a = (k / 9) * Math.PI * 2;
        const radX = rx * (0.6 + rnd() * 0.55);
        const radY = beadHalfH * (0.24 + rnd() * 0.25);
        const vx = cx + Math.cos(a) * radX;
        const vy = y + Math.sin(a) * radY;
        if (k === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      ctx.fill();
    } else if (ind.type === 'undercut') {
      const x0 = xOf(ind.xStart);
      const x1 = xOf(ind.xEnd);
      for (const side of [-1, 1]) {
        const uy = midY + side * beadHalfH * 0.92;
        const g = ctx.createLinearGradient(0, uy - 4 * dpr, 0, uy + 4 * dpr);
        g.addColorStop(0, 'rgba(10, 14, 18, 0)');
        g.addColorStop(0.5, 'rgba(8, 12, 16, 0.78)');
        g.addColorStop(1, 'rgba(10, 14, 18, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(x0, uy - 4 * dpr, x1 - x0, 8 * dpr);
      }
    } else if (ind.type === 'burn_through') {
      const cx = xOf(ind.xMm);
      const rx = Math.max(6 * dpr, (ind.spanMm / 100) * filmW * 0.52);
      const ry = beadHalfH * 0.88;
      // Ergimiş ince kenar halkası + merkezde tam delinmiş siyah boşluk
      ctx.fillStyle = 'rgba(226, 236, 246, 0.42)';
      ctx.beginPath();
      ctx.ellipse(cx, y, rx * 1.24, ry * 1.18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(2, 4, 8, 0.98)';
      ctx.beginPath();
      ctx.ellipse(cx, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (ind.type === 'tunnel') {
      const x0 = xOf(ind.xStart);
      const x1 = xOf(ind.xEnd);
      const g = ctx.createLinearGradient(0, y - 5 * dpr, 0, y + 5 * dpr);
      g.addColorStop(0, 'rgba(6, 10, 14, 0)');
      g.addColorStop(0.5, 'rgba(5, 8, 12, 0.92)');
      g.addColorStop(1, 'rgba(6, 10, 14, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(x0, y - 5 * dpr, x1 - x0, 10 * dpr);
    }
  }

  // Gerçekçi film greni (ince fotoğrafik beneklenme)
  for (let i = 0; i < 900; i++) {
    const gx = rnd() * W;
    const gy = rnd() * H;
    const bright = rnd() > 0.5;
    ctx.fillStyle = bright ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.07)';
    ctx.fillRect(gx, gy, 1.4 * dpr, 1.4 * dpr);
  }

  // Üst cetvel (0 – 100 mm kurşun işaretleri)
  ctx.fillStyle = 'rgba(215, 228, 240, 0.65)';
  ctx.font = `700 ${Math.round(9.5 * dpr)}px "JetBrains Mono", Consolas, monospace`;
  ctx.textAlign = 'center';
  for (let mm = 0; mm <= 100; mm += 20) {
    const tx = xOf(mm);
    ctx.fillRect(tx - 0.5 * dpr, 6 * dpr, 1 * dpr, 7 * dpr);
    ctx.fillText(`${mm}`, tx, 22 * dpr);
  }

  // Sol ve sağ kurşun film etiketleri
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(215, 228, 240, 0.58)';
  const filmTag =
    method === 'RSW'
      ? 'RT-NEGATİF FİLM (RSW 5 PUNTA BİNDİRME)'
      : method === 'FRW'
      ? 'RT-NEGATİF FİLM (FRW DAİRESEL MİL ALIN YÜZEYİ)'
      : method === 'CW'
      ? 'RT-NEGATİF FİLM (CW — KISSING BOND TESPİTİ ÇOK ZOR)'
      : method === 'USW'
      ? 'RT-NEGATİF FİLM (USW — KISSING BOND TESPİTİ ÇOK ZOR)'
      : method === 'ESW'
      ? 'RT-NEGATİF FİLM (ESW DİKEY KALIN LEVHA)'
      : method === 'HPW'
      ? 'RT-NEGATİF FİLM (HPW ALIN YIĞILMA ARAYÜZÜ)'
      : method === 'TW'
      ? 'RT-NEGATİF FİLM (TW GENİŞ DÖKÜM YAKASI)'
      : 'RT-NEGATİF FİLM (ÜSTTEN)';
  ctx.fillText(filmTag, padX, H - 8 * dpr);
  ctx.textAlign = 'right';
  const hasNonVolDefects = !indications.length && (evalResult?.defects?.length || 0) > 0;
  ctx.fillText(
    indications.length
      ? `${indications.length} SÜREKSİZLİK`
      : hasNonVolDefects
      ? 'HACİMSEL KUSUR YOK (METALOGRAFİ)'
      : 'HOMOJEN / HATASIZ',
    W - padX,
    H - 8 * dpr
  );

  // Senkronize UT Prob tarama çizgisi
  const px = xOf(probeMm);
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.92)';
  ctx.lineWidth = 1.8 * dpr;
  ctx.setLineDash([5 * dpr, 3 * dpr]);
  ctx.beginPath();
  ctx.moveTo(px, 25 * dpr);
  ctx.lineTo(px, H - 22 * dpr);
  ctx.stroke();
  ctx.setLineDash([]);

  // Prob üçgen işareti
  ctx.fillStyle = '#22d3ee';
  ctx.beginPath();
  ctx.moveTo(px, 26 * dpr);
  ctx.lineTo(px - 5 * dpr, 18 * dpr);
  ctx.lineTo(px + 5 * dpr, 18 * dpr);
  ctx.closePath();
  ctx.fill();
}

// ============================================================================
// 2) ULTRASONİK MUAYENE (UT A-SCAN OSİLOSKOP)
// ============================================================================
function computeUtEchoAt(probeMm, evalResult, indications) {
  const thickness = Math.max(1.5, Number(evalResult?.params?.thickness) || 6);
  let bestHit = null;
  let bestAmp = 0;

  for (const ind of indications) {
    let proximity = 0;
    if (ind.xStart != null && ind.xEnd != null) {
      if (probeMm >= ind.xStart && probeMm <= ind.xEnd) {
        const edge = Math.min(probeMm - ind.xStart, ind.xEnd - probeMm);
        proximity = clamp(0.75 + edge * 0.08, 0.75, 1.0);
      } else {
        const d = Math.min(Math.abs(probeMm - ind.xStart), Math.abs(probeMm - ind.xEnd));
        proximity = Math.exp(-(d * d) / 14);
      }
    } else {
      const d = Math.abs(probeMm - ind.xMm);
      const sigma = Math.max(3.2, ind.spanMm * 0.55);
      proximity = Math.exp(-(d * d) / (2 * sigma * sigma));
    }

    const amp = ind.echoAmp * proximity;
    if (amp > bestAmp) {
      bestAmp = amp;
      bestHit = { ...ind, measuredAmp: amp };
    }
  }

  const detected = bestHit && !bestHit.isKissingBond && bestAmp >= 32 ? bestHit : null;
  const kissingHit = bestHit && bestHit.isKissingBond && bestAmp >= 8 ? bestHit : null;
  const backwallAmp = detected
    ? clamp(88 - detected.measuredAmp * 0.48, 28, 86)
    : kissingHit
    ? clamp(86 - kissingHit.measuredAmp * 0.14, 78, 88)
    : 88;
  return { thickness, detected, kissingHit, bestAmp, backwallAmp };
}

function drawUtAScan(canvas, evalResult, indications, probeMm) {
  if (!canvas) return null;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const wCss = Math.max(260, canvas.clientWidth || 420);
  const hCss = Math.max(150, canvas.clientHeight || 190);
  const W = Math.round(wCss * dpr);
  const H = Math.round(hCss * dpr);
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const ut = computeUtEchoAt(probeMm, evalResult, indications);
  const maxDepth = Math.max(ut.thickness * 1.32, 4.0);

  // Koyu yeşil/camgöbeği CRT osiloskop ekranı
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#041417');
  bg.addColorStop(1, '#030d12');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const padL = 34 * dpr;
  const padR = 14 * dpr;
  const padT = 18 * dpr;
  const padB = 26 * dpr;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const xDepth = (mm) => padL + (clamp(mm, 0, maxDepth) / maxDepth) * plotW;
  const yAmp = (pct) => padT + plotH * (1 - clamp(pct, 0, 100) / 100);

  // Osiloskop ızgarası (10 × 5 bölme)
  ctx.strokeStyle = 'rgba(20, 184, 166, 0.17)';
  ctx.lineWidth = 1 * dpr;
  for (let i = 0; i <= 10; i++) {
    const gx = padL + (plotW * i) / 10;
    ctx.beginPath();
    ctx.moveTo(gx, padT);
    ctx.lineTo(gx, padT + plotH);
    ctx.stroke();
  }
  for (let j = 0; j <= 5; j++) {
    const gy = padT + (plotH * j) / 5;
    ctx.beginPath();
    ctx.moveTo(padL, gy);
    ctx.lineTo(padL + plotW, gy);
    ctx.stroke();
  }

  // Eşik Referans Çizgisi (%40)
  const gateY = yAmp(40);
  ctx.save();
  ctx.strokeStyle = 'rgba(251, 146, 60, 0.85)';
  ctx.lineWidth = 1.4 * dpr;
  ctx.setLineDash([6 * dpr, 4 * dpr]);
  ctx.beginPath();
  ctx.moveTo(padL, gateY);
  ctx.lineTo(padL + plotW, gateY);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = '#fb923c';
  ctx.font = `700 ${Math.round(8.8 * dpr)}px "JetBrains Mono", Consolas, monospace`;
  ctx.textAlign = 'right';
  ctx.fillText('EŞİK %40', padL + plotW - 4 * dpr, gateY - 4 * dpr);

  // A-Scan sinyal izi (Giriş Ekosu + Hata Ekosu + Arka Duvar Ekosu + taban gürültüsü)
  const samples = 240;
  const rnd = mulberry32(hashStr(`ut|${Math.round(probeMm * 2)}|${ut.thickness}`));
  const pts = [];
  for (let i = 0; i <= samples; i++) {
    const dMm = (i / samples) * maxDepth;
    // Taban elektronik gürültüsü
    let amp = 1.5 + rnd() * 2.8;

    // 1) Giriş Ekosu (0 mm civarı)
    const initD = dMm - maxDepth * 0.025;
    amp += 95 * Math.exp(-(initD * initD) / (2 * Math.pow(maxDepth * 0.015, 2)));

    // 2) Hata Ekosu (varsa) veya Kissing Bond çok zayıf/belirsiz arayüz sinyali
    if (ut.detected) {
      const fD = dMm - ut.detected.depthMm;
      const sigma = maxDepth * 0.017;
      amp += ut.detected.measuredAmp * Math.exp(-(fD * fD) / (2 * sigma * sigma));
    } else if (ut.kissingHit) {
      const fD = dMm - ut.kissingHit.depthMm;
      const sigma = maxDepth * 0.022;
      amp += ut.kissingHit.measuredAmp * Math.exp(-(fD * fD) / (2 * sigma * sigma));
    } else if (ut.bestAmp > 6) {
      // Zayıf kenar yansıması
      const near = indications[0];
      if (near) {
        const fD = dMm - near.depthMm;
        amp += ut.bestAmp * Math.exp(-(fD * fD) / (2 * Math.pow(maxDepth * 0.018, 2)));
      }
    }

    // 3) Arka Duvar Ekosu (plaka kalınlığında)
    const bwD = dMm - ut.thickness;
    amp += ut.backwallAmp * Math.exp(-(bwD * bwD) / (2 * Math.pow(maxDepth * 0.019, 2)));

    pts.push([xDepth(dMm), yAmp(amp)]);
  }

  // Parlak fosfor izi
  ctx.save();
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.25)';
  ctx.lineWidth = 4.5 * dpr;
  ctx.beginPath();
  pts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();

  ctx.strokeStyle = '#2dd4bf';
  ctx.lineWidth = 1.9 * dpr;
  ctx.beginPath();
  pts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();
  ctx.restore();

  // Eko etiketleri
  ctx.font = `700 ${Math.round(9 * dpr)}px "JetBrains Mono", Consolas, monospace`;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#5eead4';
  ctx.fillText('GİRİŞ (0)', xDepth(maxDepth * 0.04), padT + 11 * dpr);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#5eead4';
  ctx.fillText(`ARKA DUVAR (${ut.thickness.toFixed(1)} mm)`, xDepth(ut.thickness), padT + 11 * dpr);

  if (ut.detected) {
    const fx = xDepth(ut.detected.depthMm);
    const fy = yAmp(ut.detected.measuredAmp);
    ctx.fillStyle = '#f87171';
    ctx.beginPath();
    ctx.arc(fx, fy, 4 * dpr, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fecaca';
    ctx.fillText(`HATA EKOSU (${ut.detected.depthMm.toFixed(1)} mm)`, fx, Math.max(padT + 22 * dpr, fy - 7 * dpr));
  } else if (ut.kissingHit) {
    const fx = xDepth(ut.kissingHit.depthMm);
    const fy = yAmp(ut.kissingHit.measuredAmp);
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(fx, fy, 3.4 * dpr, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde68a';
    ctx.fillText(`ZAYIF / BELİRSİZ (~%${Math.round(ut.kissingHit.measuredAmp)})`, fx, Math.max(padT + 28 * dpr, fy - 8 * dpr));
  }

  // Eksen etiketleri
  ctx.fillStyle = '#94a3b8';
  ctx.font = `600 ${Math.round(8.8 * dpr)}px "JetBrains Mono", Consolas, monospace`;
  ctx.textAlign = 'right';
  ctx.fillText('100%', padL - 5 * dpr, padT + 4 * dpr);
  ctx.fillText('40%', padL - 5 * dpr, gateY + 3 * dpr);
  ctx.fillText('0%', padL - 5 * dpr, padT + plotH + 3 * dpr);

  for (let s = 0; s <= 4; s++) {
    const dm = (maxDepth * s) / 4;
    ctx.textAlign = s === 0 ? 'left' : s === 4 ? 'right' : 'center';
    ctx.fillText(`${dm.toFixed(1)} mm`, xDepth(dm), H - 7 * dpr);
  }

  return ut;
}

// ============================================================================
// NDT MODAL / PANEL KONTROLCÜSÜ
// ============================================================================
export class NDTInspector {
  constructor({
    modalEl,
    closeBtn,
    rtCanvas,
    utCanvas,
    probeSlider,
    probeValEl,
    utReadoutEl,
    summaryEl,
    jumpDefectBtn
  }) {
    this.modalEl = modalEl;
    this.closeBtn = closeBtn;
    this.rtCanvas = rtCanvas;
    this.utCanvas = utCanvas;
    this.probeSlider = probeSlider;
    this.probeValEl = probeValEl;
    this.utReadoutEl = utReadoutEl;
    this.summaryEl = summaryEl;
    this.jumpDefectBtn = jumpDefectBtn;

    this.isOpen = false;
    this.probeMm = 50;
    this.evalResult = null;
    this.indications = [];
    this._lastSig = null;
    this._draggingRt = false;
    this._activePointerId = null;
    this._bindEvents();
  }

  _bindEvents() {
    this.closeBtn?.addEventListener('click', () => this.close());
    this.modalEl?.addEventListener('click', (e) => {
      if (e.target === this.modalEl) this.close();
    });
    this.probeSlider?.addEventListener('input', () => {
      this.setProbePosition(Number(this.probeSlider.value));
    });
    const moveProbeFromEvent = (e) => {
      if (!this.rtCanvas) return;
      const rect = this.rtCanvas.getBoundingClientRect();
      const pad = rect.width * 0.06;
      const frac = clamp((e.clientX - rect.left - pad) / Math.max(1, rect.width - pad * 2), 0, 1);
      this.setProbePosition(Math.round(frac * 200) / 2);
    };
    const stopDrag = (e) => {
      if (!this._draggingRt) return;
      if (this._activePointerId != null && e?.pointerId != null && e.pointerId !== this._activePointerId) return;
      try {
        if (this._activePointerId != null) this.rtCanvas?.releasePointerCapture?.(this._activePointerId);
      } catch (_) { /* yoksay */ }
      this._draggingRt = false;
      this._activePointerId = null;
    };
    this.rtCanvas?.addEventListener('click', moveProbeFromEvent);
    this.rtCanvas?.addEventListener('pointerdown', (e) => {
      if (!this.isOpen) return;
      this._draggingRt = true;
      this._activePointerId = e.pointerId ?? null;
      try {
        if (e.pointerId != null) this.rtCanvas.setPointerCapture?.(e.pointerId);
      } catch (_) { /* yoksay */ }
      if (e.cancelable) e.preventDefault();
      moveProbeFromEvent(e);
    });
    this.rtCanvas?.addEventListener('pointermove', (e) => {
      if (!this._draggingRt || !this.isOpen) return;
      if (this._activePointerId != null && e.pointerId != null && e.pointerId !== this._activePointerId) return;
      if (e.cancelable) e.preventDefault();
      moveProbeFromEvent(e);
    });
    this.rtCanvas?.addEventListener('pointerup', stopDrag);
    this.rtCanvas?.addEventListener('pointercancel', stopDrag);
    window.addEventListener('pointermove', (e) => {
      if (!this._draggingRt || !this.isOpen) return;
      if (this._activePointerId != null && e.pointerId != null && e.pointerId !== this._activePointerId) return;
      moveProbeFromEvent(e);
    });
    window.addEventListener('pointerup', stopDrag);
    window.addEventListener('pointercancel', stopDrag);
    this.jumpDefectBtn?.addEventListener('click', () => {
      if (this.indications.length) {
        this.setProbePosition(Math.round(this.indications[0].xMm * 2) / 2);
      }
    });
    window.addEventListener('resize', () => {
      if (this.isOpen) this.render();
    });
  }

  updateEvaluation(evalResult) {
    this.evalResult = evalResult;
    this.indications = buildNdtIndications(evalResult);
    const sig = JSON.stringify(evalResult?.params || {}) + '|' + this.indications.map((i) => `${i.code}@${i.xMm.toFixed(1)}`).join(',');
    if (sig !== this._lastSig) {
      this._lastSig = sig;
      this.probeMm = this.indications.length ? Math.round(this.indications[0].xMm * 2) / 2 : 50;
      if (this.probeSlider) this.probeSlider.value = String(this.probeMm);
    }
    if (this.isOpen) this.render();
  }

  open() {
    this.isOpen = true;
    this.modalEl?.classList.remove('hidden');
    // Prob kilidi olmadan varsa ilk iç hatanın üzerine otomatik konumlan
    if (this.indications.length) {
      this.probeMm = Math.round(this.indications[0].xMm * 2) / 2;
    } else {
      this.probeMm = 50;
    }
    if (this.probeSlider) this.probeSlider.value = String(this.probeMm);
    this.render();
    requestAnimationFrame(() => {
      if (this.isOpen) this.render();
    });
  }

  close() {
    this.isOpen = false;
    this.modalEl?.classList.add('hidden');
  }

  toggle() {
    if (this.isOpen) this.close();
    else this.open();
  }

  setProbePosition(mm) {
    this.probeMm = clamp(Number(mm) || 0, 0, 100);
    if (this.probeSlider) this.probeSlider.value = String(this.probeMm);
    if (this.probeValEl) this.probeValEl.textContent = `${this.probeMm.toFixed(1)} mm`;
    if (this.isOpen) this.render();
  }

  render() {
    if (this.probeValEl) this.probeValEl.textContent = `${this.probeMm.toFixed(1)} mm`;
    if (this.jumpDefectBtn) this.jumpDefectBtn.disabled = this.indications.length === 0;

    drawRadiograph(this.rtCanvas, this.evalResult, this.indications, this.probeMm);
    const ut = drawUtAScan(this.utCanvas, this.evalResult, this.indications, this.probeMm);

    if (this.utReadoutEl && ut) {
      const nonVolDefects = !this.indications.length && (this.evalResult?.defects?.length || 0) > 0;
      if (ut.detected) {
        this.utReadoutEl.className = 'ndt-ut-readout alert';
        this.utReadoutEl.innerHTML =
          `<strong>⚠ HATA EKOSU ALGILANDI:</strong> ${esc(ut.detected.title)} • ` +
          `Konum: <strong>${this.probeMm.toFixed(1)} mm</strong> • ` +
          `Tahmini Derinlik: <strong>${ut.detected.depthMm.toFixed(1)} mm</strong> • ` +
          `Genlik: <strong>%${Math.round(ut.detected.measuredAmp)}</strong>`;
      } else if (ut.kissingHit) {
        this.utReadoutEl.className = 'ndt-ut-readout alert';
        this.utReadoutEl.innerHTML =
          `<strong>⚠ ZAYIF / BELİRSİZ ARAYÜZ SİNYALİ (~%${Math.round(ut.kissingHit.measuredAmp)}, eşik %40 altı):</strong> ${esc(ut.kissingHit.title)} • ` +
          `Arka Duvar Geçişi: <strong>%${Math.round(ut.backwallAmp)}</strong> — ` +
          `<em>Standart UT ve RT ile tespiti çok zordur (yüksek kaçırma riski); Phased Array, doğrusal olmayan ultrasonik muayene veya tahribatlı soyma/eğme testi gerekir.</em>`;
      } else if (nonVolDefects) {
        this.utReadoutEl.className = 'ndt-ut-readout ok';
        this.utReadoutEl.innerHTML =
          `<strong>ℹ İÇ HACİMSEL SÜREKSİZLİK YOK:</strong> ${this.probeMm.toFixed(1)} mm konumunda çatlak/gözenek ekosu yok ` +
          `(Arka Duvar: <strong>${ut.thickness.toFixed(1)} mm • %${Math.round(ut.backwallAmp)}</strong>) — ` +
          `<em>Mikroyapısal/korozyon riski metalografi ile incelenmeli.</em>`;
      } else {
        this.utReadoutEl.className = 'ndt-ut-readout ok';
        this.utReadoutEl.innerHTML =
          `<strong>✓ TEMİZ BÖLGE:</strong> ${this.probeMm.toFixed(1)} mm konumunda eşik üstü iç süreksizlik yok • ` +
          `Arka Duvar Ekosu: <strong>${ut.thickness.toFixed(1)} mm (%${Math.round(ut.backwallAmp)})</strong>`;
      }
    }

    if (this.summaryEl) {
      const defects = this.evalResult?.defects || [];
      if (this.indications.length) {
        const uniq = [...new Set(this.indications.map((i) => i.title))];
        const hasKb = this.indications.some((i) => i.isKissingBond);
        this.summaryEl.innerHTML =
          `<span class="ndt-pill ${hasKb ? 'warn' : 'fail'}">${hasKb ? 'Tespiti Zor Süreksizlik (Kissing Bond)' : `${this.indications.length} RT/UT Sinyali`}</span>` +
          `<span>${hasKb
            ? `<strong>Standart UT ve RT ile tespiti çok zordur (yüksek kaçırma riski); Phased Array, doğrusal olmayan ultrasonik muayene veya tahribatlı soyma/eğme testi gerekir.</strong> (${esc(uniq.join(' • '))})`
            : `Tespit edilen hacimsel/düzlemsel süreksizlikler: <strong>${esc(uniq.join(' • '))}</strong>. Prob kaydırıcısını veya RT filmini tıklayarak derinliği okuyun.`
          }</span>`;
      } else if (defects.length) {
        const uniq = [...new Set(defects.map((d) => d.title))];
        this.summaryEl.innerHTML =
          `<span class="ndt-pill warn">Metalurjik Bulgu (Boşluksuz)</span>` +
          `<span><strong>İç hacimsel süreksizlik yok — mikroyapısal/korozyon riski metalografi ile incelenmeli</strong> (${esc(uniq.join(' • '))}). 2B Sertlik Grafiği ve Sanal Mikroskobu kontrol edin.</span>`;
      } else {
        this.summaryEl.innerHTML =
          `<span class="ndt-pill ok">RT &amp; UT Temiz</span>` +
          `<span>Radyografi filminde gözenek, çatlak, cüruf veya kök hatası yok; ultrasonik tarama boyunca yalnızca giriş ve arka duvar ekosu alınıyor.</span>`;
      }
    }
  }
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export default NDTInspector;
