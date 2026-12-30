/**
 * microscope.js — Tıklanabilir Sanal Metalografi Mikroskobu (Optik Mercek)
 * Seçili malzeme + bölge + evaluateWeld() soğuma hızı/hatalarına göre HTML5 Canvas üzerinde
 * metalurjik olarak doğru mikroyapı ve 2 satırlık ders notu açıklaması çizer.
 */

const ZONE_META = {
  fz: { id: 'fz', label: 'Kaynak Metali / NZ', short: 'FZ / NZ' },
  cghaz: { id: 'cghaz', label: 'İri Taneli ITAB / TMAZ', short: 'İri ITAB / TMAZ' },
  fghaz: { id: 'fghaz', label: 'İnce Taneli ITAB', short: 'İnce ITAB' },
  bm: { id: 'bm', label: 'Ana Metal', short: 'Ana Metal' }
};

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

/**
 * Seçili bölge, malzeme ve değerlendirme sonucuna göre mikroyapı türünü ve 2 satırlık açıklamayı belirler.
 */
export function getMicrostructureInfo(evalResult, zoneKey = 'cghaz') {
  const zone = ZONE_META[zoneKey] ? zoneKey : 'cghaz';
  if (!evalResult) {
    return {
      zone,
      zoneLabel: ZONE_META[zone].label,
      phaseTitle: 'Hazır',
      line1: 'Mikroyapı incelemek için kesit üzerinden bir bölge seçin.',
      line2: '200× ve 500× büyütme arasında geçiş yapabilirsiniz.',
      mode: 'ferrite_pearlite'
    };
  }

  const p = evalResult.params || {};
  const mat = p.material || 'LOW_CARBON_STEEL';
  const method = p.method || 'SMAW';
  const isSS = Boolean(evalResult.isSolidState);
  const coolCode = evalResult.coolingRate?.code || 'medium';
  const heat = Number(evalResult.heatInputKjMm) || 0.7;
  const preheat = Number(p.preheat) || 0;
  const peakHV = Number(evalResult.hardnessSummary?.peakHV) || 200;
  const codes = new Set((evalResult.defects || []).map((d) => d.code));

  const hasHotCrack = codes.has('hot_crack');
  const hasColdCrack = codes.has('cold_crack');
  const hasPorosity = codes.has('porosity') || codes.has('zn_vaporization');
  const hasSlagOxide = codes.has('slag') || codes.has('oxide_defect');
  const pwht = p.pwht || 'NONE';
  const hasSensitization =
    codes.has('sensitization') ||
    (mat === 'AUSTENITIC_SS' && (heat > 1.25 || preheat > 120 || p.shielding === 'CO2_100' || pwht === 'TEMPER_650'));
  const hasSigma =
    codes.has('sigma_phase') ||
    (mat === 'DUPLEX_SS_2205' && (heat > 2.50 || preheat > 150 || pwht === 'TEMPER_650' || pwht === 'NORMALIZE_910'));
  const hasExcessFerrite =
    codes.has('excess_ferrite') ||
    (mat === 'DUPLEX_SS_2205' && (coolCode === 'very_fast' || heat < 0.50));
  const isTemperedMartensite = mat === 'HIGH_CE_STEEL' && pwht === 'TEMPER_650';
  const isMartensitic =
    mat === 'HIGH_CE_STEEL' && !isTemperedMartensite && (coolCode === 'very_fast' || coolCode === 'fast' || peakHV >= 330 || hasColdCrack);

  // --- 1) KAYNAK METALİ / NZ ---
  if (zone === 'fz') {
    if (isSS && method === 'FSW') {
      const hasVoid = codes.has('tunnel_void') || codes.has('kissing_bond');
      return {
        zone,
        zoneLabel: 'Karıştırma Bölgesi (FSW NZ / SZ)',
        phaseTitle: 'Dinamik Yeniden Kristalleşmiş İnce Eşeksenli Taneler',
        line1: 'Ergime olmadan yoğun plastik deformasyonla ince eşeksenli taneler ve soğan halkası akış bandı oluştu.',
        line2: hasVoid
          ? 'Yetersiz devir/dalma nedeniyle karıştırma bölgesinde tünel boşluğu veya kök bağsızlığı görülmekte.'
          : 'Sıvılaşma olmadığı için ergitme kaynaklarındaki kolonsal dendrit ve katılaşma çatlağı görülmez.',
        mode: 'fsw_nz',
        defects: { tunnelVoid: hasVoid }
      };
    }
    if (isSS && method === 'EXW') {
      const hasImc = codes.has('exw_imc_pockets');
      return {
        zone,
        zoneLabel: 'Patlamalı Kaynak Ara Yüzeyi (EXW)',
        phaseTitle: hasImc ? 'Dalgalı Ara Yüzey + Kırılgan IMC Cepleri' : 'Sinüzoidal Dalgalı Katı Hal Ara Yüzeyi',
        line1: 'Yüksek hızlı çarpışma jetiyle yüzey oksitleri temizlenip mekanik kilitlenmeli dalgalı bağ kuruldu.',
        line2: hasImc
          ? 'Aşırı patlayıcı enerjisi dalga girdaplarında kırılgan intermetalik (IMC) ergime cepleri oluşturdu.'
          : 'Katı hal darbesi sayesinde erime olmadan yüksek dayanımlı metalurjik geçiş elde edildi.',
        mode: 'exw_interface',
        defects: { imc: hasImc, weak: codes.has('exw_weak_bond') }
      };
    }
    if (isSS && method === 'CW') {
      const hasKb = codes.has('kissing_bond') || codes.has('oxide_defect');
      return {
        zone,
        zoneLabel: 'Soğuk Basınç Arayüzü (CW)',
        phaseTitle: hasKb ? 'Uzamış Soğuk Pekleşmiş Taneler + Kesintisiz Oksit Filmi' : 'İleri Derecede Uzamış Soğuk Pekleşmiş Taneler (ITAB Yok)',
        line1: 'Oda sıcaklığında yüksek plastik ezilmeyle (%50–80) taneler arayüz boyunca ileri derecede yassılaşıp pekleşti; dış ısı ve ITAB yoktur.',
        line2: hasKb
          ? 'Yetersiz ezilme/basınç veya kirli yüzey nedeniyle merkezde kesintisiz koyu oksit filmi (kissing bond) kaldı.'
          : 'Oksit kabuğu parçalanıp temiz metaller doğrudan atomik temasla güçlü soğuk bağ kurdu.',
        mode: 'cw_interface',
        defects: { kissingBond: hasKb }
      };
    }
    if (isSS && method === 'USW') {
      const hasWeak = codes.has('kissing_bond') || codes.has('oxide_defect');
      const hasTear = codes.has('usw_foil_tear');
      return {
        zone,
        zoneLabel: 'Ultrasonik Bindirme Arayüzü (USW)',
        phaseTitle: hasWeak
          ? 'Zayıf Bağ — Ayrık Oksit Şeridi / Eksik Kaynak'
          : hasTear
          ? 'Aşırı Akustik Baskı — Folyo Yırtılması & Sonotrod İz Hasarı'
          : 'ITAB\'sız İnce Plastik Deformasyonlu Mikro-Dalgalı Arayüz',
        line1: '20–40 kHz yüksek frekanslı yatay sonotrod titreşimi yüzey oksidini kırıp ergime, ITAB ve kırılgan intermetalik (IMC) olmadan ince dalgalı katı hal bağı kurdu.',
        line2: hasWeak
          ? 'Düşük genlik/sıkıştırma veya kirli yüzey nedeniyle arayüzde ayrık koyu oksit şeridi ve eksik metal-metal temas kaldı.'
          : hasTear
          ? 'Aşırı genlik/baskı ince folyo kenarında yırtılma ve derin sonotrod diş izi hasarı oluşturdu.'
          : 'Temiz, ergimesiz ve IMC\'siz ince ultrasonik bindirme arayüzü elde edildi.',
        mode: 'usw_interface',
        defects: { weakBond: hasWeak, foilTear: hasTear }
      };
    }
    if (method === 'TW') {
      return {
        zone,
        zoneLabel: 'Dış ITAB — Yumuşamış Bant (TW)',
        phaseTitle: 'Yumuşamış Küreselleşmiş Perlit Bandı (Ac₁ Altı)',
        line1: 'Ray çeliğinde ITAB dış kenarındaki Ac₁ altına yakın bölgede perlit lamelleri küreselleşerek yerel yumuşama çukuru oluşturdu.',
        line2: 'Sertlik grafiğinde ana metal tabanının (185 HV) altındaki dış ITAB çukuru bu küreselleşmiş perlit bandına karşılık gelir.',
        mode: 'fine_fp'
      };
    }
    if (method === 'ESW') {
      const pwhtNorm = pwht === 'NORMALIZE_910';
      const pwhtTempOnly = pwht === 'TEMPER_650';
      const hasLof = codes.has('lack_of_fusion');
      return {
        zone,
        zoneLabel: 'Elektrocuruf Döküm Bölgesi (ESW — FZ)',
        phaseTitle: pwhtNorm
          ? '~910 °C Normalize Edilmiş İnce Eşeksenli ESW Kaynak Metali'
          : pwhtTempOnly
          ? '650 °C Menevişlenmiş Kaba Sütunsal ESW Dendritleri (Tane İncelmez!)'
          : 'Çok Kaba Sütunsal Döküm Dendritleri (ESW)',
        line1: pwhtNorm
          ? '~910 °C (Ac₃ üstü + havada soğuma) Normalizasyon kaba sütunsal ESW döküm yapısını gerçekten incelterek yüksek tokluklu eşeksenli yapı oluşturdu.'
          : pwhtTempOnly
          ? '650 °C Gerilim Giderme / Menevişleme Ac₁ altında kaldığı için kalıntı gerilmeyi azaltır fakat kaba sütunsal döküm dendritlerini İNCELTEMEZ.'
          : 'İletken cürufun çok yüksek ısı girdisi (~1800 °C) ve yavaş soğuma kaba sütunsal döküm dendritleri oluşturdu.',
        line2: hasHotCrack
          ? 'Dik form faktörü nedeniyle merkez hattında keskin katılaşma (sıcak) çatlağı oluştu!'
          : hasLof
          ? 'Düşük akım / derin cüruf banyosu nedeniyle kalın levha kenarında yan duvar birleşmeme çizgisi kaldı.'
          : hasSlagOxide
          ? 'Sığ cüruf banyosu nedeniyle cüruf kapanımı görülmektedir.'
          : pwhtNorm
          ? 'Homojen, ince taneli ve yüksek tokluklu dikey tek paso yapı sağlandı.'
          : 'Kaba döküm ve CGHAZ tanelerini inceltmek için ~910 °C Normalizasyon gereklidir.',
        mode: pwhtNorm ? 'fine_fp' : 'esw_cast_dendrites',
        defects: { hotCrack: hasHotCrack, slag: hasSlagOxide, lof: hasLof }
      };
    }
    if (isSS && method === 'HPW') {
      const hasOx = codes.has('oxide_defect') || codes.has('lack_of_fusion');
      const hasCoarse = codes.has('grain_growth');
      return {
        zone,
        zoneLabel: 'Sıcak Basınç Arayüzü (HPW — DRX)',
        phaseTitle: hasOx ? 'Arayüz Oksit Kalıntı Dizilimi (Yetersiz Yığılma)' : hasCoarse ? 'Aşırı Isınmış Kaba Taneler (>0,85 T_erg)' : 'İnce Eşeksenli Dinamik Yeniden Kristalleşmiş (DRX) Taneler',
        line1: '0,70–0,85 T_erg sıcak yığılma altında ergime olmadan dinamik yeniden kristalleşmeyle ince eşeksenli taneler oluştu.',
        line2: hasOx
          ? 'Düşük sıcaklık/basınç yüzünden arayüz boyunca koyu oksit kalıntı dizilimi hapsoldu.'
          : hasCoarse
          ? 'Aşırı sıcaklık tane büyümesine ve tane sınırı yanmasına yol açtı.'
          : 'Oksitsiz ve homojen ince taneli sıcak basınç bağı sağlandı.',
        mode: 'hpw_interface',
        defects: { oxide: hasOx, coarse: hasCoarse }
      };
    }
    if (method === 'TW') {
      const hasShr = codes.has('shrinkage_cavity');
      const hasSl = codes.has('slag');
      return {
        zone,
        zoneLabel: 'Alüminotermik Döküm Bölgesi (TW — FZ)',
        phaseTitle: 'Kaba Sütunsal & Eşeksenli Döküm Dendritleri',
        line1: 'Çok yüksek ısı girdisi (~2700 °C) ve yavaş döküm soğumasıyla çok kaba sütunsal ve merkez eşeksenli dendritik yapı oluştu.',
        line2: hasShr || hasSl
          ? `Dikkat: Dökümde ${[hasShr ? 'çekme boşluğu (shrinkage cavity)' : '', hasSl ? 'Al₂O₃ korund cüruf kapanımı' : ''].filter(Boolean).join(' ve ')} gözlenmektedir.`
          : 'Kalıp aralığı ve şarj dengeli olduğundan boşluksuz ve cürufsuz döküm elde edildi.',
        mode: 'tw_cast_dendrites',
        defects: { shrinkage: hasShr, slag: hasSl }
      };
    }
    if (isSS && method === 'DFW') {
      const hasVoids = codes.has('dfw_microvoids');
      return {
        zone,
        zoneLabel: mat === 'TUNGSTEN_COPPER' ? 'Atomik Difüzyon Ara Yüzeyi (W–Cu DFW)' : 'Atomik Difüzyon Ara Yüzeyi (DFW)',
        phaseTitle: hasVoids ? 'Eksik Kapanmış W–Cu Difüzyon Hattı (Mikro Boşluklu)' : 'Bütünleşmiş W–Cu Atomik Yayınma Sınırı',
        line1: mat === 'TUNGSTEN_COPPER'
          ? 'Üstte kızıl-turuncu Bakır (Cu) ve altta gri refrakter Tungsten (W) taneleri vakumda ergimeden atomik yayınmayla bağlandı.'
          : 'Vakum altında ergime sıcaklığı altında atomik yayınma ile temas sınırı boyunca taneler birleşti.',
        line2: hasVoids
          ? 'Düşük sıcaklık, basınç veya süre nedeniyle ara yüzey boyunca koyu mikro boşluklar açık kaldı.'
          : 'Sıvı havuz oluşmadan ara yüzeydeki pürüzler kapandı ve homojen katı hal bağı sağlandı.',
        mode: 'dfw_interface',
        defects: { microvoids: hasVoids, coarse: codes.has('dfw_grain_growth') }
      };
    }

    // Heterojen Ergitme Özel FZ Dalları (W–Cu, Çelik+Al, Karbon Çeliği + AISI 304)
    if (mat === 'TUNGSTEN_COPPER') {
      return {
        zone,
        zoneLabel: 'Kaynak Bölgesi — W–Cu Uyumsuz Bölge',
        phaseTitle: isSS ? 'Mekanik Şok / Takım Kırılma Hasarlı W–Cu Ara Yüzeyi' : 'Karışmayan W–Cu Faz Ayrışması & Cu Buharlaşma Boşlukları',
        line1: isSS
          ? 'Gevrek refrakter Tungsten mekanik sürtünme/patlama şokuna dayanamayarak ara yüzeyde mikro çatlaklar oluşturdu.'
          : 'Tungsten (3422 °C) katı kalırken Bakır (1085 °C / kaynama 2562 °C) buharlaşıp ayrıştı; sıvı çözünürlük yoktur!',
        line2: 'W–Cu çiftinde ergitme veya mekanik şok yerine yalnızca vakumlu Difüzyon Kaynağı (DFW) kullanılmalıdır.',
        mode: 'w_cu_unmixed'
      };
    }
    if (mat === 'STEEL_AL_CLAD') {
      return {
        zone,
        zoneLabel: 'Kaynak Metali — Çelik + Alüminyum Karışım Bölgesi',
        phaseTitle: 'Kırılgan Fe₂Al₅ / FeAl₃ İntermetalik Faz (IMC) Plakaları & Çatlak',
        line1: 'Sıvı demir ve alüminyum karıştığında iğnesel/plakalı çok sert ve cam gibi kırılgan Fe–Al IMC bileşikleri çökeldi.',
        line2: 'Katılaşma gerilmesi altında IMC fazı boydan boya çatladı; bu çift için katı hal Patlamalı Kaynak (EXW) şarttır.',
        mode: 'fe_al_imc'
      };
    }
    if (mat === 'DISSIMILAR_CS_304') {
      const dil = Number(evalResult.dilutionPct) || 26;
      const schCode = evalResult.schaefflerCode;
      const isSchMart = schCode ? ['M', 'AM', 'AMF', 'MF'].includes(schCode) : (dil > 36 || hasColdCrack);
      if (isSchMart) {
        return {
          zone,
          zoneLabel: `Kaynak Metali — CS + AISI 304 (Seyrelme %${dil})`,
          phaseTitle: `Schaeffler–Bystram: ${evalResult.schaefflerZone || 'Martenzit'}`,
          line1: `Yüksek seyrelme (%${dil}) veya uyumsuz sarf havuzun Cr/Ni oranını düşürüp iğnesel martenzit oluşturdu!`,
          line2: 'Sert ve kırılgan martenzitik kaynak metali soğuk çatlak üretir; aşırı alaşımlı E309L / ER309L (23Cr–13Ni) ve %D ≤ %30 gerekir.',
          mode: 'martensite',
          defects: { coldCrack: true }
        };
      }
      return {
        zone,
        zoneLabel: `Kaynak Metali — Geçiş Dikişi (Seyrelme %${dil})`,
        phaseTitle: evalResult.schaefflerZone || 'Östenit Matris + δ-Ferrit (A+F)',
        line1: `E309L/ER309L (23Cr–13Ni) geçiş sarfı bileşimi Schaeffler diyagramında ${evalResult.schaefflerZone || 'A+F'} bölgesinde tuttu.`,
        line2: 'Östenit matris içindeki δ-ferrit adacıkları martenzitik soğuk çatlağı önler (ideal güvenlik bandı %5–10 δ-F).',
        mode: 'austenite_delta_ferrite'
      };
    }
    if (isSS && method === 'FRW') {
      const coldBond = codes.has('frw_cold_bond');
      return {
        zone,
        zoneLabel: 'Döner Sürtünme Bağlantı Hattı (FRW)',
        phaseTitle: 'Dinamik Yeniden Kristalleşmiş İnce Bağ Bandı',
        line1: 'Dönme sürtünmesi ve eksenel yığma ile oksitler çapağa atılarak temiz ince taneli bağ kuruldu.',
        line2: coldBond
          ? 'Yetersiz sürtünme süresi veya yığma basıncı ara yüzeyde soğuk bağ ve oksit kalıntısı bıraktı.'
          : 'Ergime gerçekleşmediği için dendritik döküm yapısı ve gözenek oluşmadan sağlam birleşti.',
        mode: 'fsw_nz',
        defects: { tunnelVoid: coldBond }
      };
    }

    // Ergitme Kaynağı FZ
    const extras = [];
    if (hasHotCrack) extras.push('dendrit sınırlarında katılaşma (sıcak) çatlağı ayrışması');
    if (hasPorosity) extras.push(codes.has('zn_vaporization') ? 'yoğun Zn buharlaşma gözenekleri' : 'gaz gözenekleri');
    if (hasSlagOxide) extras.push('koyu oksit/cüruf kalıntıları');
    return {
      zone,
      zoneLabel: 'Kaynak Metali — Ergitme Bölgesi (FZ)',
      phaseTitle: 'Kolonsal Dendritik Katılaşma Yapısı',
      line1: 'Erimiş havuz, füzyon sınırından dikiş merkezine doğru yönlenmiş kolonsal dendritler halinde katılaştı.',
      line2: extras.length
        ? `Dikkat: Dikiş içinde ${extras.join(', ')} gözlenmektedir.`
        : 'Temiz, gözeneksiz ve çatlak içermeyen homojen kolonsal dendritik kaynak metali elde edildi.',
      mode: 'dendrites',
      mat,
      defects: { hotCrack: hasHotCrack, porosity: hasPorosity, slagOxide: hasSlagOxide, znSpongy: codes.has('zn_vaporization') }
    };
  }

  // --- 2) İRİ TANELİ ITAB (CGHAZ) / TMAZ ---
  if (zone === 'cghaz') {
    if (method === 'CW') {
      return {
        zone,
        zoneLabel: 'Soğuk Plastik Deformasyon Geçişi (CW — ITAB Yok)',
        phaseTitle: 'CW Yönteminde Dış Isı Olmadığı İçin ITAB Oluşmaz',
        line1: 'CW oda sıcaklığında (E ≈ 0) gerçekleştiğinden yeniden kristalleşme, aşırı yaşlanma veya martenzit oluşumu (ITAB) görülmez.',
        line2: 'Arayüz yakınında yalnızca hafif uzamış soğuk şekillenmiş taneler bulunur.',
        mode: 'cold_worked_bm'
      };
    }
    if (method === 'USW') {
      return {
        zone,
        zoneLabel: 'Ultrasonik Geçiş — ITAB Yok (USW)',
        phaseTitle: 'USW\'de Ergime Altı Akustik Titreşim Nedeniyle ITAB Oluşmaz',
        line1: 'Ultrasonik kaynakta sıcaklık ~130–280 °C düzeyinde kaldığından ergime, overaging veya faz dönüşümlü ITAB oluşmaz.',
        line2: 'Ana metal başlangıç tane yapısını ve elektriksel iletkenliğini tam olarak korur.',
        mode: 'al_t6_bm'
      };
    }
    if (method === 'TW') {
      return {
        zone,
        zoneLabel: 'Dış ITAB — Yumuşamış Bant (TW)',
        phaseTitle: 'Yumuşamış Küreselleşmiş Perlit Bandı (Ac₁ Altı)',
        line1: 'Ray çeliğinde ITAB dış kenarındaki Ac₁ altına yakın bölgede perlit lamelleri küreselleşerek yerel yumuşama çukuru oluşturdu.',
        line2: 'Sertlik grafiğinde ana metal tabanının (185 HV) altındaki dış ITAB çukuru bu küreselleşmiş perlit bandına karşılık gelir.',
        mode: 'fine_fp'
      };
    }
    if (method === 'ESW') {
      const pwhtNorm = pwht === 'NORMALIZE_910';
      const pwhtTempOnly = pwht === 'TEMPER_650';
      const hasLof = codes.has('lack_of_fusion');
      return {
        zone,
        zoneLabel: pwhtNorm ? 'ESW ~910 °C Normalize Edilmiş ITAB' : pwhtTempOnly ? 'ESW 650 °C Menevişlenmiş Dev CGHAZ (Tane İncelmez!)' : 'ESW Dev Taneli ITAB (CGHAZ)',
        phaseTitle: pwhtNorm
          ? '~910 °C Normalizasyon Sonrası İnce Eşeksenli Ferrit-Perlit Yapı'
          : pwhtTempOnly
          ? '650 °C Menevişlenmiş Dev Taneli CGHAZ (Kaba Tane Korundu)'
          : 'Dev Taneli Kaba Widmanstätten CGHAZ (Düşük Tokluk)',
        line1: pwhtNorm
          ? '~910 °C (Ac₃ üstü östenitleme + havada soğuma) Normalizasyon dev taneli CGHAZ yapısını gerçekten inceltti.'
          : pwhtTempOnly
          ? '650 °C Gerilim Giderme / Menevişleme Ac₁ altında kaldığından dev CGHAZ östenit tanelerini İNCELTEMEDİ; kaba tane yapısı korunuyor.'
          : 'Çok yüksek ısı girdisi (10–40+ kJ/mm) ve yavaş soğuma ESW füzyon sınırında dev taneli kırılgan CGHAZ oluşturdu.',
        line2: pwhtNorm
          ? 'Charpy darbe enerjisi belirgin biçimde yükselerek güvenli mühendislik sınırının üzerine çıktı.'
          : 'Ham durumda veya 650 °C menevişlemede kaba CGHAZ tokluğu düşüktür; ~910 °C Normalizasyon uygulanmalıdır.',
        mode: pwhtNorm ? 'fine_fp' : 'ferritic_coarse',
        defects: { veryCoarse: !pwhtNorm, coldCrack: hasLof }
      };
    }
    if (method === 'TW') {
      const coldMart = mat === 'HIGH_CE_STEEL' && (preheat < 750 || hasColdCrack);
      return {
        zone,
        zoneLabel: 'Geniş Kaba Taneli Döküm ITAB (TW)',
        phaseTitle: coldMart ? 'Yetersiz Ön Isıtma — Martenzit İğnecikleri & Soğuk Çatlak!' : 'Kaba Taneli Ferrit + Perlit / Beynit ITAB',
        line1: coldMart
          ? 'Yetersiz ray ucu ön ısıtması (< 750 °C) döküm sınırında hızlı soğuma yaparak gevrek martenzit riski oluşturdu!'
          : '750–1000 °C ray ucu ön ısıtması soğumayı yavaşlatarak martenzitsiz ancak geniş kaba ferrit-perlit/beynit ITAB üretti.',
        line2: coldMart
          ? 'Termit ray kaynağında 750–1000 °C (hedef ~850–950 °C) ön ısıtma yapılmazsa çatlama riski doğar.'
          : 'ITAB dış kenarında (Ac₁ altı) yumuşamış küreselleşmiş perlit çukuru oluşur.',
        mode: coldMart ? 'martensite' : 'bainite_fp',
        defects: { coldCrack: hasColdCrack }
      };
    }
    if (isSS && (method === 'FSW' || method === 'FRW')) {
      return {
        zone,
        zoneLabel: 'Termo-Mekanik Etkilenen Bölge (TMAZ)',
        phaseTitle: 'Plastik Akışla Eğilmiş ve Uzamış Taneler',
        line1: 'Takım dönmesi/yığma gerilmesiyle taneler akış yönünde şiddetle büküldü fakat tam yeniden kristalleşmedi.',
        line2: 'Ergitme kaynaklarında görülmeyen bu geçiş bölgesi, NZ ile ITAB arasında köprü görevi görür.',
        mode: 'tmaz_deformed',
        mat
      };
    }
    if (mat === 'HIGH_CE_STEEL') {
      if (isTemperedMartensite) {
        return {
          zone,
          zoneLabel: 'İri Taneli ITAB (CGHAZ — 650 °C Menevişlenmiş)',
          phaseTitle: 'Temperlenmiş Martenzit (Ferrit + İnce Küresel Fe₃C)',
          line1: '600–700 °C PWHT menevişlemesi kırılgan iğnesel HMT martenziti tok temperlenmiş martenzite dönüştürdü.',
          line2: 'ITAB sertlik piki güvenli sınıra indi ve çentik darbe tokluğu belirgin biçimde yükseldi.',
          mode: 'bainite_fp'
        };
      }
      if (isMartensitic) {
        return {
          zone,
          zoneLabel: 'İri Taneli ITAB (CGHAZ — Yüksek C_eş)',
          phaseTitle: 'Sert ve Kırılgan İğnesel Martenzit (HMT)',
          line1: 'Hızlı soğuma sonucu ITAB\'da sert ve kırılgan iğnesel martenzit oluştu — sertlik piki bu yapıdan kaynaklanır.',
          line2: hasColdCrack
            ? 'Martenzitik matris içinde hidrojen ve kalıntı gerilme etkisiyle keskin zikzak soğuk çatlak ilerlemiş!'
            : 'Ön ısıtma (≥ 215 °C) uygulanarak soğuma yavaşlatılmazsa soğuk çatlak riski çok yüksektir.',
          mode: 'martensite',
          defects: { coldCrack: hasColdCrack }
        };
      }
      return {
        zone,
        zoneLabel: 'İri Taneli ITAB (CGHAZ — Ön Isıtmalı)',
        phaseTitle: 'Beynit + İnce Ferrit-Perlit Geçiş Yapısı',
        line1: 'Yeterli ön ısıtma soğuma hızını kritik değerin altına düşürerek sert martenzit oluşumunu engelledi.',
        line2: 'ITAB\'da tokluğu yüksek beynit ile ince ferrit-perlit kolonileri dengeli biçimde dağıldı.',
        mode: 'bainite_fp'
      };
    }
    if (mat === 'AUSTENITIC_SS') {
      return {
        zone,
        zoneLabel: 'İri Taneli ITAB (AISI 304)',
        phaseTitle: hasSensitization ? 'İkizlenmeli Östenit + Cr₂₃C₆ Karbür Ağı' : 'Temiz İkizlenmeli Östenit Taneleri',
        line1: hasSensitization
          ? '450–850 °C aralığında uzun kalma sonucu östenit tane sınırlarında koyu Cr₂₃C₆ karbür ağı çökeldi.'
          : 'Düşük ısı girdisi sayesinde östenit taneleri ikizlenmeli yapısını korudu ve karbür çökelmesi önlendi.',
        line2: hasSensitization
          ? 'Tane sınırları kromca fakirleştiği için taneler arası korozyon ve dikiş kenarı sızıntısı gelişir.'
          : 'Martenzit dönüşümü görülmez; düşük enerji ile korozyon direnci korunmuştur.',
        mode: 'austenite',
        defects: { sensitization: hasSensitization, hotCrack: hasHotCrack }
      };
    }
    if (mat === 'AL_2024_T6') {
      if (pwht === 'T6_REAGE') {
        return {
          zone,
          zoneLabel: 'ITAB (Al 2024-T6 — T6 Yeniden Yaşlandırılmış)',
          phaseTitle: 'Yeniden Çözündürülüp İnce Dağıtılmış Uyumlu Al₂Cu (T6)',
          line1: 'Çözeltiye alma (495 °C) + su verme + 190 °C yaşlandırma çökeltileri yeniden ince ve homojen dağıttı.',
          line2: 'ITAB yumuşama çukuru belirgin biçimde toparlanarak ana metal sertliğine yaklaştı.',
          mode: 'al_t6_bm'
        };
      }
      return {
        zone,
        zoneLabel: 'Sıcak ITAB — Çökelti Çözünmesi (Al 2024-T6)',
        phaseTitle: 'Çökelti Çözünmesi (Solutionized Zone — Çökeltisiz α-Al)',
        line1: 'Ergime sınırına komşu sıcak ITAB\'da (T > T_solvus) sertleştirici Al₂Cu çökeltileri katı çözeltiye çözünüp kaybolduğu için yumuşama oluştu.',
        line2: 'Sertlik grafiğindeki ergime sınırı komşusu yumuşama bu çökelti çözünmesinden kaynaklanır; kısmi aşırı yaşlanma dış/soğuk ITAB tarafındadır.',
        mode: 'al_solutionized',
        defects: { liquation: hasHotCrack }
      };
    }
    if (mat === 'DUPLEX_SS_2205') {
      return {
        zone,
        zoneLabel: 'İri Taneli ITAB (Dubleks 2205)',
        phaseTitle: hasSigma
          ? 'δ-Ferrit + γ-Östenit + Kırılgan σ (Sigma) Fazı'
          : hasExcessFerrite
          ? 'Aşırı δ-Ferrit Baskın Gevrek ITAB'
          : 'Dengeli %50 δ-Ferrit + %50 γ-Östenit',
        line1: hasSigma
          ? 'Çok yavaş soğuma 560–980 °C aralığında faz sınırlarında kırılgan koyu σ (sigma) fazı benekleri çökeltmiş.'
          : hasExcessFerrite
          ? 'Aşırı hızlı soğuma östenit dönüşümünü bastırarak kaba δ-ferrit matrisini baskın hale getirdi.'
          : 'Orta soğuma penceresi korunarak ferrit matris içinde dengeli östenit adacıkları elde edildi.',
        line2: hasSigma || hasExcessFerrite
          ? 'Faz dengesinin bozulması darbe tokluğunu ve korozyon direncini ciddi biçimde düşürür.'
          : 'Hem mekanik dayanım hem süneklik korunmuştur.',
        mode: 'duplex',
        defects: { sigma: hasSigma, excessFerrite: hasExcessFerrite }
      };
    }
    if (mat === 'FERRITIC_SS_430') {
      const veryCoarse = heat > 0.80 || preheat > 120 || codes.has('grain_growth') || hasColdCrack;
      return {
        zone,
        zoneLabel: 'İri Taneli ITAB (Ferritik AISI 430)',
        phaseTitle: veryCoarse
          ? 'İri Ferrit Taneleri + Tane Sınırı Martenziti Ağı'
          : 'Kontrollü Ferrit ITAB + Kısmi Tane Sınırı Martenziti',
        line1: veryCoarse
          ? 'Tam α↔γ dönüşümü olmadığından aşırı büyüyen ferrit taneleri ısıl işlemle inceltilemez; yüksek sıcaklık ITAB\'ında tane sınırlarında kısmi östenitten hızlı soğumayla gevrek tane sınırı martenziti oluşmuştur.'
          : 'Düşük ısı girdisi tane kabalaşmasını sınırladı; ancak yüksek sıcaklık ITAB tane sınırlarında eser miktarda tane sınırı martenziti görülebilir.',
        line2: veryCoarse
          ? (pwht !== 'NONE'
              ? 'PWHT UYARISI: Tane sınırı martenziti yumuşasa da kaba ferrit taneleri İNCELTEMEZ; gevreklik sürer.'
              : 'İri ferrit taneleri ve tane sınırı martenziti darbe tokluğunu düşürerek gevrek kırılma yaratır.')
          : 'Saf Argon, düşük enerji ve TiN/TiC stabilizasyon ile kontrollü ITAB elde edildi.',
        mode: 'ferritic_coarse',
        defects: { veryCoarse, coldCrack: hasColdCrack, gbMartensite: true }
      };
    }
    if (mat === 'TUNGSTEN_COPPER') {
      const coarse = codes.has('dfw_grain_growth');
      return {
        zone,
        zoneLabel: 'W–Cu Isıl Geçiş Bölgesi (Tungsten / Bakır)',
        phaseTitle: coarse ? 'İrileşmiş Bakır & Refrakter Tungsten Geçişi' : 'Refrakter Poligonal Tungsten (W) + İkizlenmeli Bakır (Cu)',
        line1: 'Sol/alt bölgede 3422 °C ergimeli sert poligonal Tungsten taneleri, sağ/üst bölgede yüksek iletkenlikli Bakır taneleri.',
        line2: coarse
          ? 'Aşırı DFW sıcaklığı/süresi bakır tarafında tane kabalaşmasına yol açtı; %55–72 T_erg idealdir.'
          : 'Vakumlu DFW\'de lokal ark ITAB\'ı oluşmadan temiz çift fazlı geçiş korunur.',
        mode: 'w_cu_bimetal',
        defects: { coarse }
      };
    }
    if (mat === 'STEEL_AL_CLAD') {
      return {
        zone,
        zoneLabel: isSS && method === 'EXW' ? 'EXW Şok Deformasyon Bandı (Çelik / Al)' : 'Çelik – Alüminyum ITAB Geçişi',
        phaseTitle: isSS && method === 'EXW' ? 'Şok Pekleşmeli Çelik & Alüminyum Sınır Taneleri' : 'Çelik ITAB + Alüminyum Termal Yumuşama Bandı',
        line1: isSS && method === 'EXW'
          ? 'Patlamalı çarpışma sınırına komşu çok dar bantta şok dalgasıyla pekleşmiş çelik ve alüminyum taneleri.'
          : 'Çelik (1520 °C) ve Alüminyum (660 °C) sınırında şiddetli ısıl uyumsuzluk ve Fe–Al difüzyon reaksiyonu görülür.',
        line2: 'Ergitme yerine EXW kullanıldığında geniş ısıl ITAB oluşmadan ana metal özellikleri korunur.',
        mode: 'fe_al_bimetal'
      };
    }
    if (mat === 'DISSIMILAR_CS_304') {
      const csSens = heat > 1.35 || preheat > 160 || codes.has('sensitization');
      return {
        zone,
        zoneLabel: 'Heterojen İri ITAB (Sol: Karbon Çeliği • Sağ: AISI 304)',
        phaseTitle: csSens ? 'CS Sertleşmiş ITAB + 304 Sınırında Karbon Göçü / Cr₂₃C₆' : 'Sol: CS Beynitik ITAB • Sağ: Temiz İkizlenmeli 304 ITAB',
        line1: 'Sol yarıda allotropik dönüşüm geçiren karbon çeliği ITAB\'ı; sağ yarıda YMK östenitik AISI 304 ITAB\'ı bir arada görülür.',
        line2: csSens
          ? 'Yüksek ısı/ön ısıtma karbon çeliğinden 304 tarafına karbon göçünü ve tane sınırlarında Cr₂₃C₆ çökelmesini tetikledi!'
          : 'Kontrollü ısı girdisiyle CS tarafında aşırı martenzit, 304 tarafında ise Cr₂₃C₆ duyarlılaşması önlendi.',
        mode: 'cs_304_bimetal',
        defects: { sensitization: csSens }
      };
    }
    if (mat === 'COLD_WORKED_METAL' || mat === 'ASYM_COLD_WORKED') {
      return {
        zone,
        zoneLabel: 'İri Taneli ITAB (Yeniden Kristalleşme)',
        phaseTitle: 'Kabalaşmış Eşeksenli Yeniden Kristalleşmiş Taneler',
        line1: 'T_ykr üzerindeki sıcaklık soğuk şekillendirilmiş uzamış taneleri silip yeni iri eşeksenli taneler oluşturdu.',
        line2: 'Pekleşme sertliği tamamen kaybolduğu için sertlik grafiğinde derin ve geniş yumuşama çukuru oluştu.',
        mode: 'recrystallized_coarse'
      };
    }
    if (mat === 'TI_6AL_4V') {
      return {
        zone,
        zoneLabel: 'İri Taneli ITAB (Ti-6Al-4V)',
        phaseTitle: 'İri Öncül β Taneleri İçinde İğnesel α\' Martenziti',
        line1: '~995 °C β-transus geçiş sıcaklığı (saf Ti: 882 °C) üzerinde hızla soğuyan Ti-6Al-4V\'de iğnesel α\' martenziti oluştu.',
        line2: 'Bu sertleşmiş bandın sünekliğini artırmak için 600–700 °C\'de gerilim giderme tavlaması önerilir.',
        mode: 'martensite',
        defects: { coldCrack: false }
      };
    }
    if (mat === 'BRASS_CUZN') {
      return {
        zone,
        zoneLabel: 'İri Taneli ITAB (Pirinç Cu–Zn)',
        phaseTitle: codes.has('zn_vaporization') ? 'Çinkosuzlaşmış Gözenekli α-Pirinç' : 'İrileşmiş İkizlenmeli α-Pirinç',
        line1: codes.has('zn_vaporization')
          ? 'Yüzeyde Cu₂O kapağı kurulamadığı için çinko buharlaştı; tane sınırlarında koyu süngerimsi boşluklar kaldı.'
          : 'Oksitleyici alevin kurduğu Cu₂O bariyeri çinko kaybını önleyerek yoğun α-pirinç dokusunu korudu.',
        line2: 'ITAB\'da ısıl tavlama etkisiyle hafif tane irileşmesi ve ılımlı yumuşama görülür.',
        mode: 'brass',
        defects: { dezinc: codes.has('zn_vaporization') }
      };
    }
    return {
      zone,
      zoneLabel: 'İri Taneli ITAB (CGHAZ)',
      phaseTitle: 'İrileşmiş Ferrit + Perlit / Widmanstätten Yapı',
      line1: 'Füzyon sınırına komşu yüksek tepe sıcaklığı nedeniyle öncül östenit taneleri irileşti.',
      line2: 'Düşük karbon eşdeğeri sayesinde kırılgan martenzit yerine dengeli ferrit-perlit yapısı oluştu.',
      mode: 'bainite_fp'
    };
  }

  // --- 3) İNCE TANELİ ITAB (FGHAZ) ---
  if (zone === 'fghaz') {
    if (method === 'CW') {
      return {
        zone,
        zoneLabel: 'ITAB Yok — Etkilenmemiş Ana Metal (CW)',
        phaseTitle: 'CW Yönteminde Dış Isı Olmadığı İçin ITAB Oluşmaz',
        line1: 'Soğuk basınç kaynağında sıcaklık yalnızca ~35–50 °C düzeyindedir; mikroyapısal ısıl dönüşüm yoktur.',
        line2: 'Ana metal başlangıç dayanımını ve tane yapısını tam olarak korur.',
        mode: 'cold_worked_bm'
      };
    }
    if (method === 'USW') {
      return {
        zone,
        zoneLabel: 'ITAB Yok — Etkilenmemiş Folyo (USW)',
        phaseTitle: 'USW\'de Ergime Altı Akustik Titreşim Nedeniyle ITAB Oluşmaz',
        line1: 'Ultrasonik kaynakta aşırı ısınma ve overaging oluşmadığı için tane yapısı bozulmaz.',
        line2: 'Ana metal mekanik dayanımını ve yüzey özelliklerini korur.',
        mode: 'al_t6_bm'
      };
    }
    if (method === 'TW') {
      return {
        zone,
        zoneLabel: 'Dış ITAB — Yumuşamış Bant (TW)',
        phaseTitle: 'Yumuşamış Küreselleşmiş Perlit Bandı (Ac₁ Altı)',
        line1: 'Ray çeliğinde ITAB dış kenarındaki Ac₁ altına yakın bölgede perlit lamelleri küreselleşerek yerel yumuşama çukuru oluşturdu.',
        line2: 'Sertlik grafiğinde ana metal tabanının (185 HV) altındaki dış ITAB çukuru bu küreselleşmiş perlit bandına karşılık gelir.',
        mode: 'fine_fp'
      };
    }
    if (method === 'ESW') {
      const pwhtNorm = pwht === 'NORMALIZE_910';
      const pwhtTempOnly = pwht === 'TEMPER_650';
      return {
        zone,
        zoneLabel: pwhtNorm ? 'ESW ~910 °C Normalize Edilmiş Geçiş ITAB' : 'ESW Geniş Geçiş ITAB (FGHAZ)',
        phaseTitle: pwhtNorm
          ? '~910 °C Normalizasyon İle İnce Eşeksenli Ferrit-Perlit Yapı'
          : pwhtTempOnly
          ? '650 °C Menevişlenmiş Geçiş ITAB (Tane Boyutu Korundu)'
          : 'Yavaş Soğumuş Geniş ESW Geçiş ITAB Bandı',
        line1: pwhtNorm
          ? '~910 °C Normalizasyon ESW geçiş bölgesindeki tane yapısını ve tokluğu homojenleştirdi.'
          : 'ESW\'nin yüksek ısı girdisi geçiş ITAB bandını standart ark kaynaklarına kıyasla belirgin şekilde genişletti.',
        line2: pwhtNorm
          ? 'İnce taneli homojen yapı çatlak ilerleme direncini artırır.'
          : 'Kaba taneleri inceltmek ve darbe tokluğunu yükseltmek için ~910 °C Normalizasyon uygulanmalıdır.',
        mode: pwhtNorm ? 'fine_fp' : 'bainite_fp'
      };
    }
    if (mat === 'AUSTENITIC_SS') {
      return {
        zone,
        zoneLabel: 'Duyarlılaşma Bandı / İnce ITAB (AISI 304)',
        phaseTitle: hasSensitization ? '450–850 °C Cr₂₃C₆ Duyarlılaşma Bölgesi' : 'Kararlı Östenit Geçiş Bölgesi',
        line1: hasSensitization
          ? '450–850 °C tepe sıcaklığına çıkan bu banttaki tane sınırları boyunca yoğun Cr₂₃C₆ karbür ağı oluştu.'
          : 'Hızlı soğuma sayesinde 450–850 °C aralığı hızla geçildi; tane sınırları temiz kaldı.',
        line2: hasSensitization
          ? 'Korozif ortamlarda dikişe paralel birkaç mm uzaktan sızıntı/çatlama bu bantta başlar.'
          : 'Taneler arası korozyon riski düşük tutulmuştur.',
        mode: 'austenite',
        defects: { sensitization: hasSensitization, hotCrack: false }
      };
    }
    if (mat === 'AL_2024_T6') {
      if (pwht === 'T6_REAGE') {
        return {
          zone,
          zoneLabel: 'İnce ITAB (Al 2024-T6 — T6 Yeniden Yaşlandırılmış)',
          phaseTitle: 'Toparlanmış Homojen İnce T6 (Al₂Cu) Çökelti Dağılımı',
          line1: 'T6 yeniden yaşlandırma ısıl işlemi 250–380 °C bandındaki kaba çökeltileri çözüp ince uyumlu yapıyı geri kazandırdı.',
          line2: 'Sertlik çukuru büyük ölçüde kapandığı için çekme dayanımı belirgin biçimde yükseldi.',
          mode: 'al_t6_bm'
        };
      }
      return {
        zone,
        zoneLabel: 'Dış / Soğuk ITAB — Kısmi Aşırı Yaşlanma (Al 2024-T6)',
        phaseTitle: 'Kısmi Aşırı Yaşlanma / Kaba Al₂Cu Çökeltileri (250–380 °C)',
        line1: 'Ergime sınırından uzak dış/soğuk ITAB bandında tepe sıcaklığı 250–380 °C\'ye ulaştığından çökeltiler kısmen kabalaştı (aşırı yaşlanma).',
        line2: 'Sıcak ITAB tarafındaki çökelti çözünmesine göre daha ılımlı bir yumuşama oluşturur; T6 PWHT ile toparlanır.',
        mode: 'al_overaged',
        defects: { liquation: false }
      };
    }
    if (mat === 'COLD_WORKED_METAL' || mat === 'ASYM_COLD_WORKED') {
      return {
        zone,
        zoneLabel: 'İnce ITAB — Yeniden Kristalleşme Geçişi',
        phaseTitle: 'Yeni Oluşmuş Eşeksenli İnce Taneler',
        line1: 'T_ykr eşiğini yeni aşan bu bölgede ezilmiş taneler gerinimsiz ince eşeksenli tanelere dönüştü.',
        line2: 'Dislokasyon yoğunluğu düştüğü için ana metale kıyasla belirgin sertlik düşüşü gözlenir.',
        mode: 'fsw_nz',
        defects: { tunnelVoid: false }
      };
    }
    if (mat === 'DUPLEX_SS_2205') {
      return {
        zone,
        zoneLabel: 'İnce ITAB — 560–980 °C Geçiş Bandı (2205)',
        phaseTitle: hasSigma ? 'σ (Sigma) Fazı Çökelmiş Dubleks Bant' : 'Dengeli İnce Dubleks Geçişi',
        line1: hasSigma
          ? 'Yavaş soğuma bu sıcaklık bandında kırılgan σ fazı beneklerinin çökelmesine zemin hazırladı.'
          : 'δ-ferrit ve γ-östenit dengesi yaklaşık %50–%50 oranında korundu.',
        line2: 'Dubleks çeliklerde ısı girdisinin orta pencerede tutulması bu bandın tokluğunu belirler.',
        mode: 'duplex',
        defects: { sigma: hasSigma, excessFerrite: false }
      };
    }
    if (mat === 'FERRITIC_SS_430') {
      return {
        zone,
        zoneLabel: 'İnce ITAB (Ferritik AISI 430)',
        phaseTitle: 'Orta Düzeyde Büyümüş Ferrit Taneleri',
        line1: 'Sıcaklık düştükçe tane kabalaşması azalır ancak ana metale göre hâlâ belirgin büyüme vardır.',
        line2: pwht !== 'NONE'
          ? 'Allotropik dönüşüm olmadığından uygulanan PWHT tane boyutunu küçültemez.'
          : '475 °C gevrekliğinden kaçınmak için ön ısıtma ve pasolar arası sıcaklık düşük tutulmalıdır.',
        mode: 'ferritic_coarse',
        defects: { veryCoarse: false, coldCrack: false }
      };
    }
    if (mat === 'TUNGSTEN_COPPER') {
      return {
        zone,
        zoneLabel: 'Dış Geçiş Bölgesi (Tungsten W / Bakır Cu)',
        phaseTitle: 'Üniform Vakum Fırını Bölgesi (Refrakter W + Tavlı Cu)',
        line1: 'Tungsten taneleri yüksek sıcaklıkta kararlılığını korurken bakır fazı tavlama ikizleriyle gerilimsizleşti.',
        line2: 'W (HMK refrakter) ve Cu (YMK iletken) karşılıklı çözünürlüğü olmayan iki ayrı saf metal fazıdır.',
        mode: 'w_cu_bimetal',
        defects: { coarse: codes.has('dfw_grain_growth') }
      };
    }
    if (mat === 'STEEL_AL_CLAD') {
      return {
        zone,
        zoneLabel: 'Dış Geçiş Bölgesi (Çelik / Alüminyum)',
        phaseTitle: 'Etkilenmemiş Çelik (F+P) & Alüminyum Geçiş Sınırı',
        line1: 'Ara yüzeyden uzaklaştıkça alt levhada ince ferrit-perlit çelik, üst levhada eşeksenli alüminyum dokusu görülür.',
        line2: 'Katı hal EXW prosesinde ısıl yayılma çok sınırlı kaldığı için bu bölge ana metal özelliklerini korur.',
        mode: 'fe_al_bimetal'
      };
    }
    if (mat === 'DISSIMILAR_CS_304') {
      const csSens = heat > 1.35 || preheat > 160 || codes.has('sensitization');
      return {
        zone,
        zoneLabel: 'Heterojen İnce ITAB (Sol: CS Normalize • Sağ: 304 Geçiş)',
        phaseTitle: csSens ? 'CS İnce Ferrit-Perlit • 304 Tarafında 450–850 °C Cr₂₃C₆ Ağı' : 'CS İnce Normalize Ferrit-Perlit • 304 Temiz Östenit',
        line1: 'Sol karbon çeliği tarafında ince eşeksenli normalize taneler, sağ AISI 304 tarafında ikizlenmeli östenit görülür.',
        line2: csSens
          ? 'Yavaş soğuma sağdaki 304 tane sınırlarında Cr₂₃C₆ karbür ağı oluşturarak korozyon direncini düşürdü.'
          : 'Düşük ısı girdisiyle 304 tarafında 450–850 °C duyarlılaşma bandı hızla geçildi.',
        mode: 'cs_304_bimetal',
        defects: { sensitization: csSens }
      };
    }
    return {
      zone,
      zoneLabel: 'İnce Taneli ITAB (FGHAZ — Normalize Bant)',
      phaseTitle: 'İnce Eşeksenli Normalize Ferrit + Perlit',
      line1: 'A₃ sıcaklığının hemen üzerine çıkıp soğuyan bu bölgede ince ve tok yeniden kristalleşmiş taneler oluştu.',
      line2: 'İri taneli ITAB\'a göre darbe tokluğu belirgin biçimde daha yüksektir.',
      mode: 'fine_fp'
    };
  }

  // --- 4) ANA METAL (BM) ---
  if (mat === 'COLD_WORKED_METAL' || mat === 'ASYM_COLD_WORKED') {
    return {
      zone,
      zoneLabel: 'Ana Metal (BM — Soğuk Şekillendirilmiş)',
      phaseTitle: 'Haddeleme Yönünde Uzamış / Ezilmiş Taneler',
      line1: 'Plastik deformasyon sonucu haddeleme doğrultusunda uzamış ve yoğun dislokasyonlu pekleşmiş taneler.',
      line2: 'Kaynak ısısından etkilenmediği için yüksek baz sertliğini ve mukavemetini tam korur.',
      mode: 'cold_worked_bm'
    };
  }
  if (mat === 'AL_2024_T6') {
    return {
      zone,
      zoneLabel: 'Ana Metal (BM — Al 2024-T6)',
      phaseTitle: 'İnce ve Homojen Dağılmış T6 Çökeltileri',
      line1: 'Yapay yaşlandırma (T6) ile tane içine homojen dağılmış çok ince uyumlu Al₂Cu çökeltileri.',
      line2: 'Dislokasyon hareketini engelleyen bu ince çökeltiler alaşıma yüksek başlangıç sertliği verir.',
      mode: 'al_t6_bm'
    };
  }
  if (mat === 'AUSTENITIC_SS') {
    return {
      zone,
      zoneLabel: 'Ana Metal (BM — AISI 304)',
      phaseTitle: 'İkizlenmeli Eşeksenli Östenit (YMK)',
      line1: 'Tavlama ikizlenmeleri (düz paralel bantlar) içeren temiz eşeksenli östenit taneleri.',
      line2: 'Krom homojen dağıldığı için pasif Cr₂O₃ filmi bozulmaz ve korozyon direnci tamdır.',
      mode: 'austenite',
      defects: { sensitization: false, hotCrack: false }
    };
  }
  if (mat === 'DUPLEX_SS_2205') {
    return {
      zone,
      zoneLabel: 'Ana Metal (BM — Dubleks 2205)',
      phaseTitle: 'Dengeli %50 δ-Ferrit Matris + %50 γ-Östenit Adacıkları',
      line1: 'Koyu dağlanmış ferrit matris içinde haddeleme doğrultusunda uzanmış açık renkli östenit adacıkları.',
      line2: 'Çift fazlı bu denge yüksek akma dayanımı ile gerilmeli korozyon direncini bir arada sunar.',
      mode: 'duplex',
      defects: { sigma: false, excessFerrite: false }
    };
  }
  if (mat === 'FERRITIC_SS_430') {
    return {
      zone,
      zoneLabel: 'Ana Metal (BM — Ferritik AISI 430)',
      phaseTitle: 'İnce Eşeksenli Tek Fazlı Ferrit (HMK)',
      line1: 'Isı etkisinden uzak bölgede ince, üniform eşeksenli ferrit taneleri korunmuştur.',
      line2: 'ITAB\'daki iri tanelerle karşılaştırıldığında tane boyutu farkı çarpıcı biçimde görülür.',
      mode: 'ferritic_bm'
    };
  }
  if (mat === 'BRASS_CUZN') {
    return {
      zone,
      zoneLabel: 'Ana Metal (BM — Pirinç Cu–Zn)',
      phaseTitle: 'İkizlenmeli Homojen α-Pirinç Taneleri',
      line1: 'Çinko oranının (%30) korunduğu temiz, yoğun ve tavlama ikizli α-pirinç mikroyapısı.',
      line2: 'Gözenek veya çinkosuzlaşma olmadan homojen mekanik özellik sergiler.',
      mode: 'brass',
      defects: { dezinc: false }
    };
  }
  if (mat === 'TI_6AL_4V') {
    return {
      zone,
      zoneLabel: 'Ana Metal (BM — Ti-6Al-4V)',
      phaseTitle: 'Eşeksenli α + Taneler Arası β Çift Fazlı Yapı',
      line1: 'Açık renkli eşeksenli α taneleri ile tane sınırlarına yerleşmiş koyu β fazından oluşan havacılık dokusu.',
      line2: 'Yüksek özgül dayanım ve kırılma tokluğu bu ince çift fazlı mikroyapıdan gelir.',
      mode: 'ti_bm'
    };
  }
  if (mat === 'TUNGSTEN_COPPER') {
    return {
      zone,
      zoneLabel: 'Heterojen Ana Metal Çifti (Tungsten W / Bakır Cu)',
      phaseTitle: 'Sol/Alt: Poligonal Refrakter Tungsten (W) • Sağ/Üst: İkizlenmeli Bakır (Cu)',
      line1: 'Yüksek sertlikli gri sinterlenmiş Tungsten (360 HV, T_erg 3422 °C) ile kızıl-turuncu iletken Bakır (95 HV, T_erg 1085 °C).',
      line2: 'Karşılıklı sıvı çözünürlüğü olmayan refrakter–iletken çiftidir; vakum altında katı hal DFW ile birleştirilir.',
      mode: 'w_cu_bimetal',
      defects: { coarse: false }
    };
  }
  if (mat === 'STEEL_AL_CLAD') {
    return {
      zone,
      zoneLabel: 'Heterojen Ana Metal Çifti (Çelik + Alüminyum)',
      phaseTitle: 'Sol/Alt: Ferrit+Perlit Çelik (165 HV) • Sağ/Üst: Eşeksenli Alüminyum (110 HV)',
      line1: 'Sol yarıda perlit adacıklı yapı çeliği, sağ yarıda açık gümüşi eşeksenli alüminyum ana metal taneleri.',
      line2: 'Büyük ergime sıcaklığı farkı ve kırılgan Fe–Al IMC riski nedeniyle katı hal EXW geçiş levhası olarak birleştirilir.',
      mode: 'fe_al_bimetal'
    };
  }
  if (mat === 'DISSIMILAR_CS_304') {
    return {
      zone,
      zoneLabel: 'Heterojen Ana Metal Çifti (Karbon Çeliği + AISI 304)',
      phaseTitle: 'Sol: Ferrit+Perlit Karbon Çeliği (155 HV) • Sağ: İkizlenmeli Östenit 304 (175 HV)',
      line1: 'Sol yarıda HMK ferrit + koyu perlit kolonili karbon çeliği; sağ yarıda tavlama ikizli YMK AISI 304 paslanmaz çelik.',
      line2: 'İki farklı alaşımın güvenli birleşmesi için ER309L (23Cr–13Ni) geçiş teli ve düşük seyrelme (%D ≤ %30) şarttır.',
      mode: 'cs_304_bimetal',
      defects: { sensitization: false }
    };
  }
  const highPearlite = mat === 'HIGH_CE_STEEL';
  return {
    zone,
    zoneLabel: 'Ana Metal (BM — Ferrit + Perlit)',
    phaseTitle: highPearlite ? 'Yüksek Perlitli Ferrit + Perlit Yapısı' : 'Düşük Karbonlu Ferrit + Perlit Yapısı',
    line1: highPearlite
      ? 'Açık renkli ferrit taneleri arasında yüksek karbon eşdeğerini gösteren yoğun koyu perlit kolonileri.'
      : 'Açık renkli sünek ferrit matris içinde az miktarda koyu perlit adacıkları dağılmıştır.',
    line2: 'Kaynak ısısından etkilenmemiş referans ana metal yapısıdır.',
    mode: 'ferrite_pearlite',
    highPearlite
  };
}

// ============================================================================
// PROSEDÜREL MİKROYAPI ÇİZİM MOTORU (HTML5 CANVAS)
// ============================================================================
function drawMicrostructureCanvas(canvas, info, evalResult, mag = 200) {
  if (!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cssSize = Math.max(180, canvas.clientWidth || 236);
  const size = Math.round(cssSize * dpr);
  if (canvas.width !== size || canvas.height !== size) {
    canvas.width = size;
    canvas.height = size;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const S = size;
  const cx = S / 2;
  const cy = S / 2;
  const R = S * 0.485;
  const scaleFactor = mag === 500 ? 1.55 : 1.0;

  ctx.save();
  ctx.clearRect(0, 0, S, S);

  // Dairesel optik mercek kırpması
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.clip();

  const seed = hashStr(
    `${evalResult?.params?.material || 'm'}|${evalResult?.params?.method || 'w'}|${info.zone}|${info.mode}|${mag}|${JSON.stringify(info.defects || {})}`
  );
  const rnd = mulberry32(seed);

  // Dağlanmış metal zemin tonu
  const isBrass = info.mode === 'brass';
  const baseBg = isBrass ? '#c7b37a' : info.mode === 'al_overaged' || info.mode === 'al_t6_bm' ? '#cfd7df' : '#bfc8d1';
  ctx.fillStyle = baseBg;
  ctx.fillRect(0, 0, S, S);

  // Mode'a göre prosedürel mikroyapı çiz
  switch (info.mode) {
    case 'dendrites':
      drawDendrites(ctx, S, rnd, scaleFactor, info.defects || {}, info.mat);
      break;
    case 'fsw_nz':
      drawEquiaxedGrains(ctx, S, rnd, Math.round(95 / scaleFactor), '#b5c1cc', '#334155', 1.1, { onionRings: true, tunnelVoid: info.defects?.tunnelVoid });
      break;
    case 'exw_interface':
      drawExwInterface(ctx, S, rnd, scaleFactor, info.defects || {});
      break;
    case 'dfw_interface':
      drawDfwInterface(ctx, S, rnd, scaleFactor, info.defects || {});
      break;
    case 'cw_interface':
      drawCwInterface(ctx, S, rnd, scaleFactor, info.defects || {});
      break;
    case 'usw_interface':
      drawUswInterface(ctx, S, rnd, scaleFactor, info.defects || {});
      break;
    case 'esw_cast_dendrites':
      drawEswCastDendrites(ctx, S, rnd, scaleFactor, info.defects || {});
      break;
    case 'hpw_interface':
      drawHpwInterface(ctx, S, rnd, scaleFactor, info.defects || {});
      break;
    case 'tw_cast_dendrites':
      drawTwCastDendrites(ctx, S, rnd, scaleFactor, info.defects || {});
      break;
    case 'tmaz_deformed':
      drawTmazGrains(ctx, S, rnd, scaleFactor);
      break;
    case 'martensite':
      drawMartensite(ctx, S, rnd, scaleFactor, Boolean(info.defects?.coldCrack));
      break;
    case 'bainite_fp':
      drawFerritePearlite(ctx, S, rnd, Math.round(32 / scaleFactor), 0.42, true);
      break;
    case 'fine_fp':
      drawFerritePearlite(ctx, S, rnd, Math.round(85 / scaleFactor), 0.30, false);
      break;
    case 'austenite':
      drawAustenite(ctx, S, rnd, Math.round(38 / scaleFactor), Boolean(info.defects?.sensitization), Boolean(info.defects?.hotCrack));
      break;
    case 'al_solutionized':
      drawAlSolutionized(ctx, S, rnd, scaleFactor, Boolean(info.defects?.liquation));
      break;
    case 'al_overaged':
      drawAlPrecipitates(ctx, S, rnd, scaleFactor, true, Boolean(info.defects?.liquation));
      break;
    case 'al_t6_bm':
      drawAlPrecipitates(ctx, S, rnd, scaleFactor, false, false);
      break;
    case 'duplex':
      drawDuplex(ctx, S, rnd, scaleFactor, Boolean(info.defects?.sigma), Boolean(info.defects?.excessFerrite));
      break;
    case 'ferritic_coarse':
      drawEquiaxedGrains(ctx, S, rnd, info.defects?.veryCoarse ? Math.max(7, Math.round(11 / scaleFactor)) : Math.round(28 / scaleFactor), '#c6cfd8', '#263240', 2.0, { crack: info.defects?.coldCrack, gbMartensite: info.defects?.gbMartensite });
      break;
    case 'ferritic_bm':
      drawEquiaxedGrains(ctx, S, rnd, Math.round(70 / scaleFactor), '#c4cdd6', '#334155', 1.2, {});
      break;
    case 'recrystallized_coarse':
      drawEquiaxedGrains(ctx, S, rnd, Math.max(10, Math.round(18 / scaleFactor)), '#ccbca5', '#3e3328', 1.7, {});
      break;
    case 'cold_worked_bm':
      drawColdWorkedGrains(ctx, S, rnd, scaleFactor);
      break;
    case 'brass':
      drawBrass(ctx, S, rnd, Math.round(34 / scaleFactor), Boolean(info.defects?.dezinc));
      break;
    case 'ti_bm':
      drawTiAlphaBeta(ctx, S, rnd, scaleFactor);
      break;
    case 'w_cu_bimetal':
      drawWCuBimetal(ctx, S, rnd, scaleFactor, Boolean(info.defects?.coarse));
      break;
    case 'w_cu_unmixed':
      drawWCuUnmixed(ctx, S, rnd, scaleFactor);
      break;
    case 'fe_al_bimetal':
      drawFeAlBimetal(ctx, S, rnd, scaleFactor);
      break;
    case 'fe_al_imc':
      drawFeAlImc(ctx, S, rnd, scaleFactor);
      break;
    case 'cs_304_bimetal':
      drawCs304Bimetal(ctx, S, rnd, scaleFactor, Boolean(info.defects?.sensitization));
      break;
    case 'austenite_delta_ferrite':
      drawAusteniteDeltaFerrite(ctx, S, rnd, scaleFactor);
      break;
    default:
      drawFerritePearlite(ctx, S, rnd, Math.round(54 / scaleFactor), info.highPearlite ? 0.55 : 0.18, false);
      break;
  }

  // İnce optik parlatma dokusu / mikrogren
  ctx.fillStyle = 'rgba(15, 23, 42, 0.045)';
  for (let i = 0; i < 240; i++) {
    ctx.fillRect(rnd() * S, rnd() * S, 1.5 * dpr, 1.5 * dpr);
  }

  // Mercek kenar vinyeti + ince optik nişangâh
  const vig = ctx.createRadialGradient(cx, cy, R * 0.62, cx, cy, R);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(0.84, 'rgba(5,10,18,0.18)');
  vig.addColorStop(1, 'rgba(2,6,14,0.72)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, S, S);

  // Nişangâh artı işareti (çok hafif)
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.25)';
  ctx.lineWidth = Math.max(1, dpr * 0.8);
  ctx.beginPath();
  ctx.moveTo(cx - R * 0.14, cy);
  ctx.lineTo(cx + R * 0.14, cy);
  ctx.moveTo(cx, cy - R * 0.14);
  ctx.lineTo(cx, cy + R * 0.14);
  ctx.stroke();

  // 50 µm ölçek çubuğu (sağ alt — mercek içinde net)
  const barW = mag === 500 ? S * 0.30 : S * 0.18;
  const bx = cx + R * 0.10;
  const by = cy + R * 0.68;
  ctx.fillStyle = 'rgba(10, 15, 24, 0.82)';
  ctx.fillRect(bx - 6 * dpr, by - 13 * dpr, barW + 12 * dpr, 20 * dpr);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(bx, by, barW, 2.5 * dpr);
  ctx.font = `700 ${Math.round(9.5 * dpr)}px "JetBrains Mono", Consolas, monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('50 µm', bx + barW / 2, by - 3 * dpr);

  // Büyütme etiketi (üst orta)
  ctx.fillStyle = 'rgba(10, 15, 24, 0.78)';
  const pillW = 54 * dpr;
  ctx.fillRect(cx - pillW / 2, cy - R * 0.86, pillW, 16 * dpr);
  ctx.fillStyle = '#22d3ee';
  ctx.font = `800 ${Math.round(10 * dpr)}px "JetBrains Mono", Consolas, monospace`;
  ctx.fillText(`${mag}×`, cx, cy - R * 0.86 + 11.5 * dpr);

  ctx.restore();

  // Metalik mercek dış halkası
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3 * dpr;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, R - 2 * dpr, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
  ctx.lineWidth = 1.2 * dpr;
  ctx.stroke();
}

// --- Voronoi / Poligonal Tane Üretici (hızlı hücre boyama) ---
function drawVoronoiCells(ctx, S, pts, styleFn, boundaryColor = '#2d3748', boundaryWidth = 1.6) {
  // Yaklaşık poligonal hücreleri doğrudan yarı-düzlem kırpmasıyla çiz (hızlı ve jilet gibi keskin sınır!)
  const pad = S * 0.1;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    let poly = [
      [-pad, -pad],
      [S + pad, -pad],
      [S + pad, S + pad],
      [-pad, S + pad]
    ];
    for (let j = 0; j < pts.length; j++) {
      if (i === j) continue;
      const q = pts[j];
      const mx = (p.x + q.x) * 0.5;
      const my = (p.y + q.y) * 0.5;
      const dx = q.x - p.x;
      const dy = q.y - p.y;
      poly = clipPolygonHalfPlane(poly, mx, my, dx, dy);
      if (poly.length < 3) break;
    }
    if (poly.length < 3) continue;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(poly[0][0], poly[0][1]);
    for (let k = 1; k < poly.length; k++) ctx.lineTo(poly[k][0], poly[k][1]);
    ctx.closePath();
    styleFn(ctx, p, poly, i);
    ctx.strokeStyle = boundaryColor;
    ctx.lineWidth = boundaryWidth;
    ctx.stroke();
    ctx.restore();
  }
}

function clipPolygonHalfPlane(poly, mx, my, dx, dy) {
  const out = [];
  const inside = (pt) => (pt[0] - mx) * dx + (pt[1] - my) * dy <= 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const ia = inside(a);
    const ib = inside(b);
    if (ia && ib) {
      out.push(b);
    } else if (ia && !ib) {
      out.push(intersect(a, b, mx, my, dx, dy));
    } else if (!ia && ib) {
      out.push(intersect(a, b, mx, my, dx, dy), b);
    }
  }
  return out;
}

function intersect(a, b, mx, my, dx, dy) {
  const da = (a[0] - mx) * dx + (a[1] - my) * dy;
  const db = (b[0] - mx) * dx + (b[1] - my) * dy;
  const t = da / (da - db || 1e-6);
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

function jitterGridPoints(S, count, rnd, stretchX = 1, stretchY = 1) {
  const cols = Math.max(3, Math.round(Math.sqrt(count * (stretchY / stretchX))));
  const rows = Math.max(3, Math.round(count / cols));
  const cw = S / cols;
  const ch = S / rows;
  const pts = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      pts.push({
        x: (c + 0.18 + rnd() * 0.64) * cw,
        y: (r + 0.18 + rnd() * 0.64) * ch,
        r: rnd(),
        angle: rnd() * Math.PI
      });
    }
  }
  return pts;
}

function drawDendrites(ctx, S, rnd, scaleFactor, defects, mat) {
  const bg = mat === 'BRASS_CUZN' ? '#bfa76c' : '#9aa8b8';
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, S, S);

  // Sol ve sağ füzyon sınırlarından merkeze (x = S/2) uzanan kolonsal dendritler
  const cols = Math.max(10, Math.round(24 / scaleFactor));
  const stepY = S / cols;
  for (let side of [-1, 1]) {
    for (let i = -2; i <= cols + 2; i++) {
      const y0 = i * stepY + (rnd() - 0.5) * stepY * 0.45;
      const xStart = side < 0 ? 0 : S;
      const xEnd = S * 0.5 + (rnd() - 0.5) * S * 0.05;
      const yEnd = y0 - S * 0.18 + (rnd() - 0.5) * S * 0.08;
      const shade = Math.round(145 + rnd() * 55);
      ctx.strokeStyle = mat === 'BRASS_CUZN' ? `rgb(${shade + 25}, ${shade + 8}, ${shade - 45})` : `rgb(${shade}, ${shade + 10}, ${shade + 20})`;
      ctx.lineWidth = (2.8 + rnd() * 2.2) * scaleFactor;
      ctx.beginPath();
      ctx.moveTo(xStart, y0);
      ctx.lineTo(xEnd, yEnd);
      ctx.stroke();

      // İkincil dendrit kolları (balık kılçığı dallanma)
      const branches = Math.max(5, Math.round(11 / scaleFactor));
      ctx.lineWidth = (1.1 + rnd() * 0.7) * scaleFactor;
      ctx.strokeStyle = 'rgba(38, 52, 69, 0.58)';
      for (let b = 1; b < branches; b++) {
        const t = b / branches;
        const bx = xStart + (xEnd - xStart) * t;
        const by = y0 + (yEnd - y0) * t;
        const blen = (6 + rnd() * 9) * scaleFactor;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx - side * blen * 0.45, by - blen);
        ctx.moveTo(bx, by);
        ctx.lineTo(bx - side * blen * 0.45, by + blen * 0.85);
        ctx.stroke();
      }
    }
  }

  // Merkez katılaşma düzlemi çizgisi
  ctx.strokeStyle = 'rgba(30, 41, 59, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(S * 0.5, 0);
  ctx.lineTo(S * 0.5, S);
  ctx.stroke();

  // Sıcak çatlak: dendrit sınırlarında kırmızı/koyu ayrışma hattı
  if (defects.hotCrack) {
    ctx.save();
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 5.5 * scaleFactor;
    drawZigzagLine(ctx, S * 0.5, S * 0.08, S * 0.5, S * 0.92, 16, 8 * scaleFactor, rnd);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.2 * scaleFactor;
    drawZigzagLine(ctx, S * 0.5, S * 0.08, S * 0.5, S * 0.92, 16, 8 * scaleFactor, rnd);
    ctx.restore();
  }

  // Gözenekler
  if (defects.porosity) {
    const nPores = defects.znSpongy ? 26 : 11;
    for (let i = 0; i < nPores; i++) {
      const px = S * (0.18 + rnd() * 0.64);
      const py = S * (0.18 + rnd() * 0.64);
      const pr = (defects.znSpongy ? 4 + rnd() * 9 : 5 + rnd() * 10) * scaleFactor;
      const g = ctx.createRadialGradient(px - pr * 0.25, py - pr * 0.25, pr * 0.1, px, py, pr);
      g.addColorStop(0, '#1e293b');
      g.addColorStop(0.8, '#020617');
      g.addColorStop(1, '#334155');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(226,232,240,0.45)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  // Cüruf / Oksit kalıntıları
  if (defects.slagOxide) {
    for (let i = 0; i < 7; i++) {
      const sx = S * (0.22 + rnd() * 0.56);
      const sy = S * (0.20 + rnd() * 0.60);
      const sr = (7 + rnd() * 11) * scaleFactor;
      ctx.fillStyle = '#1c1917';
      ctx.beginPath();
      for (let k = 0; k < 7; k++) {
        const ang = (k / 7) * Math.PI * 2;
        const rr = sr * (0.55 + rnd() * 0.65);
        const vx = sx + Math.cos(ang) * rr;
        const vy = sy + Math.sin(ang) * rr;
        if (k === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      ctx.fill();
    }
  }
}

function drawZigzagLine(ctx, x0, y0, x1, y1, segs, amp, rnd) {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  for (let i = 1; i < segs; i++) {
    const t = i / segs;
    const nx = x0 + (x1 - x0) * t + (rnd() - 0.5) * amp * 2;
    const ny = y0 + (y1 - y0) * t + (rnd() - 0.5) * amp * 0.5;
    ctx.lineTo(nx, ny);
  }
  ctx.lineTo(x1, y1);
  ctx.stroke();
}

function drawEquiaxedGrains(ctx, S, rnd, count, baseHex, borderColor, lw, opts = {}) {
  const pts = jitterGridPoints(S, Math.max(6, count), rnd);
  drawVoronoiCells(ctx, S, pts, (c, p) => {
    const delta = Math.round((p.r - 0.5) * 34);
    c.fillStyle = shadeHex(baseHex, delta);
    c.fill();
  }, borderColor, lw);

  if (opts.onionRings) {
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.22)';
    ctx.lineWidth = 2;
    for (let r = S * 0.14; r < S * 0.65; r += S * 0.11) {
      ctx.beginPath();
      ctx.arc(S * 0.5, S * 0.58, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  if (opts.tunnelVoid) {
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.ellipse(S * 0.56, S * 0.52, S * 0.11, S * 0.075, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  if (opts.gbMartensite) {
    // Yüksek sıcaklık AISI 430 ITAB tane sınırları boyunca koyu iğnesel tane sınırı martenziti ağı
    ctx.save();
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      for (let j = i + 1; j < pts.length; j++) {
        const q = pts[j];
        const dist = Math.hypot(q.x - p.x, q.y - p.y);
        if (dist < S * 0.42) {
          const mx = (p.x + q.x) * 0.5;
          const my = (p.y + q.y) * 0.5;
          const ang = Math.atan2(q.y - p.y, q.x - p.x) + Math.PI * 0.5;
          ctx.save();
          ctx.translate(mx, my);
          ctx.rotate(ang);
          ctx.fillStyle = 'rgba(30, 41, 59, 0.72)';
          ctx.fillRect(-S * 0.04, -2.0, S * 0.08, 4.0);
          ctx.restore();
        }
      }
    }
    ctx.restore();
  }
  if (opts.crack) {
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 3.5;
    drawZigzagLine(ctx, S * 0.22, S * 0.24, S * 0.78, S * 0.76, 12, 11, rnd);
  }
}

function drawMartensite(ctx, S, rnd, scaleFactor, hasColdCrack) {
  // Öncül iri östenit tane sınırları
  const pts = jitterGridPoints(S, Math.max(8, Math.round(14 / scaleFactor)), rnd);
  drawVoronoiCells(ctx, S, pts, (c, p) => {
    c.fillStyle = shadeHex('#9aa5b2', Math.round((p.r - 0.5) * 26));
    c.fill();
    c.clip();

    // Tane içinde 3 ana kristalografik açıda keskin iğnesel martenzit lath/iğneleri
    const baseAngles = [p.angle, p.angle + 1.05, p.angle + 2.1];
    const needles = Math.round(34 * scaleFactor);
    for (let k = 0; k < needles; k++) {
      const ang = baseAngles[k % 3] + (rnd() - 0.5) * 0.14;
      const nx = p.x + (rnd() - 0.5) * S * 0.38;
      const ny = p.y + (rnd() - 0.5) * S * 0.38;
      const len = (14 + rnd() * 26) * scaleFactor;
      const w = (1.1 + rnd() * 1.4) * scaleFactor;
      c.save();
      c.translate(nx, ny);
      c.rotate(ang);
      c.fillStyle = k % 2 === 0 ? 'rgba(30, 41, 59, 0.72)' : 'rgba(226, 232, 240, 0.55)';
      c.beginPath();
      c.moveTo(-len / 2, 0);
      c.lineTo(0, -w);
      c.lineTo(len / 2, 0);
      c.lineTo(0, w);
      c.closePath();
      c.fill();
      c.restore();
    }
  }, '#334155', 1.4);

  if (hasColdCrack) {
    ctx.save();
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 4.6 * scaleFactor;
    drawZigzagLine(ctx, S * 0.16, S * 0.78, S * 0.82, S * 0.20, 15, 13 * scaleFactor, rnd);
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 1.8 * scaleFactor;
    drawZigzagLine(ctx, S * 0.16, S * 0.78, S * 0.82, S * 0.20, 15, 13 * scaleFactor, rnd);
    ctx.restore();
  }
}

function drawFerritePearlite(ctx, S, rnd, count, pearliteFrac, withBainite) {
  const pts = jitterGridPoints(S, Math.max(10, count), rnd);
  drawVoronoiCells(ctx, S, pts, (c, p) => {
    const isPearlite = p.r < pearliteFrac;
    c.fillStyle = isPearlite ? '#64748b' : shadeHex('#d4dde6', Math.round((p.r - 0.5) * 20));
    c.fill();
    if (isPearlite) {
      c.clip();
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.angle);
      c.strokeStyle = withBainite ? 'rgba(15, 23, 42, 0.58)' : 'rgba(15, 23, 42, 0.72)';
      c.lineWidth = withBainite ? 1.4 : 1.1;
      const spacing = withBainite ? 4.2 : 3.2;
      for (let y = -S * 0.35; y < S * 0.35; y += spacing) {
        c.beginPath();
        c.moveTo(-S * 0.35, y);
        c.lineTo(S * 0.35, y + (withBainite ? 5 : 0));
        c.stroke();
      }
      c.restore();
    }
  }, '#334155', 1.3);
}

function drawAustenite(ctx, S, rnd, count, sensitization, hotCrack) {
  const pts = jitterGridPoints(S, Math.max(10, count), rnd);
  const borderCol = sensitization ? '#18181b' : '#475569';
  const borderW = sensitization ? 4.2 : 1.4;

  drawVoronoiCells(ctx, S, pts, (c, p) => {
    c.fillStyle = shadeHex('#d0d8e2', Math.round((p.r - 0.5) * 24));
    c.fill();
    c.clip();
    // Tavlama ikizlenmeleri (düz paralel bantlar)
    if (p.r > 0.25) {
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.angle);
      c.fillStyle = 'rgba(71, 85, 105, 0.22)';
      c.fillRect(-S * 0.3, -10, S * 0.6, 7);
      c.fillRect(-S * 0.3, 4, S * 0.6, 5);
      c.restore();
    }
  }, borderCol, borderW);

  // Duyarlılaşma varsa tane sınırlarında koyu Cr23C6 karbür boncukları vurgusu
  if (sensitization) {
    ctx.strokeStyle = 'rgba(127, 29, 29, 0.55)';
    ctx.lineWidth = 1.6;
    drawVoronoiCells(ctx, S, pts, () => {}, 'rgba(180, 35, 24, 0.55)', 1.5);
  }
  if (hotCrack) {
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2.6;
    drawZigzagLine(ctx, S * 0.26, S * 0.18, S * 0.72, S * 0.84, 11, 9, rnd);
  }
}

function drawAlSolutionized(ctx, S, rnd, scaleFactor, liquation) {
  // Çökelti çözünmesi (solutionized zone): çökeltisiz temiz α-Al katı çözeltisi taneleri
  const count = Math.max(10, Math.round(20 / scaleFactor));
  const pts = jitterGridPoints(S, count, rnd);
  drawVoronoiCells(ctx, S, pts, (c, p) => {
    c.fillStyle = shadeHex('#dce4ec', Math.round((p.r - 0.5) * 14));
    c.fill();
  }, liquation ? '#991b1b' : '#4b5563', liquation ? 2.7 : 1.3);
}

function drawAlPrecipitates(ctx, S, rnd, scaleFactor, overaged, liquation) {
  const count = overaged ? Math.max(10, Math.round(18 / scaleFactor)) : Math.round(42 / scaleFactor);
  const pts = jitterGridPoints(S, count, rnd);
  drawVoronoiCells(ctx, S, pts, (c, p) => {
    c.fillStyle = shadeHex('#d5dde5', Math.round((p.r - 0.5) * 18));
    c.fill();
    c.clip();

    if (overaged) {
      // Kabalaşmış çökelti kümeleri (overaging)
      const blobs = Math.round(9 * scaleFactor);
      c.fillStyle = '#334155';
      for (let k = 0; k < blobs; k++) {
        const bx = p.x + (rnd() - 0.5) * S * 0.24;
        const by = p.y + (rnd() - 0.5) * S * 0.24;
        const rx = (2.8 + rnd() * 4.0) * scaleFactor;
        const ry = (1.6 + rnd() * 2.5) * scaleFactor;
        c.beginPath();
        c.ellipse(bx, by, rx, ry, rnd() * Math.PI, 0, Math.PI * 2);
        c.fill();
      }
    } else {
      // İnce, homojen T6 çökeltileri
      const dots = Math.round(32 * scaleFactor);
      c.fillStyle = 'rgba(51, 65, 85, 0.55)';
      for (let k = 0; k < dots; k++) {
        const bx = p.x + (rnd() - 0.5) * S * 0.22;
        const by = p.y + (rnd() - 0.5) * S * 0.22;
        c.fillRect(bx, by, 1.5 * scaleFactor, 1.5 * scaleFactor);
      }
    }
  }, liquation ? '#991b1b' : '#475569', liquation ? 2.6 : 1.2);
}

function drawDuplex(ctx, S, rnd, scaleFactor, hasSigma, excessFerrite) {
  // Koyu dağlanmış δ-ferrit matris
  ctx.fillStyle = excessFerrite ? '#5e6e80' : '#738598';
  ctx.fillRect(0, 0, S, S);

  // Açık renkli γ-östenit adacıkları
  const islandCount = excessFerrite ? Math.round(14 / scaleFactor) : Math.round(36 / scaleFactor);
  for (let i = 0; i < islandCount; i++) {
    const ix = rnd() * S;
    const iy = rnd() * S;
    const rx = (excessFerrite ? 12 + rnd() * 14 : 20 + rnd() * 26) * scaleFactor;
    const ry = (excessFerrite ? 4 + rnd() * 5 : 8 + rnd() * 11) * scaleFactor;
    ctx.save();
    ctx.translate(ix, iy);
    ctx.rotate((rnd() - 0.5) * 0.35);
    ctx.fillStyle = '#dde5ee';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Kırılgan sigma (σ) fazı benekleri (faz sınırlarında koyu kızıl/siyah çökelme)
    if (hasSigma) {
      const specks = 4 + Math.floor(rnd() * 5);
      for (let k = 0; k < specks; k++) {
        const ang = rnd() * Math.PI * 2;
        const sx = Math.cos(ang) * rx;
        const sy = Math.sin(ang) * ry;
        ctx.fillStyle = k % 2 === 0 ? '#7f1d1d' : '#18181b';
        ctx.beginPath();
        ctx.arc(sx, sy, (2.2 + rnd() * 2.4) * scaleFactor, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
}

function drawColdWorkedGrains(ctx, S, rnd, scaleFactor) {
  // Haddeleme yönünde şiddetle uzamış / ezilmiş bantlı taneler
  const rows = Math.max(12, Math.round(24 / scaleFactor));
  const rowH = S / rows;
  for (let r = 0; r <= rows; r++) {
    const y = r * rowH;
    let x = -20;
    while (x < S + 20) {
      const w = (45 + rnd() * 75) * scaleFactor;
      const shade = Math.round((rnd() - 0.5) * 32);
      ctx.fillStyle = shadeHex('#c4b199', shade);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w, y + (rnd() - 0.5) * 3);
      ctx.lineTo(x + w - 8, y + rowH);
      ctx.lineTo(x - 8, y + rowH);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#473c30';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // Kayma / deformasyon çizgileri
      ctx.strokeStyle = 'rgba(60, 48, 36, 0.26)';
      ctx.beginPath();
      ctx.moveTo(x + w * 0.2, y + 1);
      ctx.lineTo(x + w * 0.35, y + rowH - 1);
      ctx.moveTo(x + w * 0.55, y + 1);
      ctx.lineTo(x + w * 0.70, y + rowH - 1);
      ctx.stroke();
      x += w - 4;
    }
  }
}

function drawTmazGrains(ctx, S, rnd, scaleFactor) {
  // TMAZ: Yukarı doğru kavisli plastik akış çizgileri boyunca bükülmüş taneler
  ctx.fillStyle = '#bcc6d2';
  ctx.fillRect(0, 0, S, S);
  const bands = Math.max(10, Math.round(18 / scaleFactor));
  for (let i = -3; i < bands + 3; i++) {
    const base = (i / bands) * S;
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.4;
    ctx.fillStyle = shadeHex('#c2ccd6', Math.round((rnd() - 0.5) * 30));
    ctx.beginPath();
    ctx.moveTo(0, base);
    ctx.bezierCurveTo(S * 0.35, base - S * 0.04, S * 0.65, base - S * 0.24, S, base - S * 0.36);
    ctx.lineTo(S, base - S * 0.36 + S / bands);
    ctx.bezierCurveTo(S * 0.65, base - S * 0.24 + S / bands, S * 0.35, base - S * 0.04 + S / bands, 0, base + S / bands);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

function drawExwInterface(ctx, S, rnd, scaleFactor, defects) {
  // Üst ve alt iki farklı metali ayıran sinüzoidal dalgalı ara yüzey
  const amp = defects.weak ? S * 0.015 : S * 0.095;
  const freq = 2.6;
  ctx.fillStyle = '#d4dce6';
  ctx.fillRect(0, 0, S, S * 0.55);
  ctx.fillStyle = '#6f7e8e';
  ctx.beginPath();
  ctx.moveTo(0, S);
  for (let x = 0; x <= S; x += 3) {
    const t = (x / S) * Math.PI * 2 * freq;
    const y = S * 0.5 + Math.sin(t) * amp + Math.sin(t * 2) * amp * 0.22;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(S, S);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = defects.imc ? '#ef4444' : '#1e293b';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  for (let x = 0; x <= S; x += 3) {
    const t = (x / S) * Math.PI * 2 * freq;
    const y = S * 0.5 + Math.sin(t) * amp + Math.sin(t * 2) * amp * 0.22;
    if (x === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  if (defects.imc) {
    for (let k = 0; k < 5; k++) {
      const wx = S * (0.14 + k * 0.18);
      const wy = S * 0.5 + Math.sin((wx / S) * Math.PI * 2 * freq) * amp;
      ctx.fillStyle = '#7f1d1d';
      ctx.beginPath();
      ctx.ellipse(wx, wy, 10 * scaleFactor, 6 * scaleFactor, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawDfwInterface(ctx, S, rnd, scaleFactor, defects) {
  const pts = jitterGridPoints(S, defects.coarse ? 14 : 44, rnd);
  drawVoronoiCells(ctx, S, pts, (c, p) => {
    const isTop = p.y < S * 0.5;
    c.fillStyle = shadeHex(isTop ? '#c88c60' : '#7d8a98', Math.round((p.r - 0.5) * 24));
    c.fill();
  }, '#334155', 1.3);

  ctx.strokeStyle = 'rgba(248, 250, 252, 0.55)';
  ctx.setLineDash([6, 5]);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, S * 0.5);
  ctx.lineTo(S, S * 0.5);
  ctx.stroke();
  ctx.setLineDash([]);

  if (defects.microvoids) {
    for (let i = 0; i < 14; i++) {
      const vx = S * (0.10 + i * 0.062 + (rnd() - 0.5) * 0.02);
      const vy = S * 0.5 + (rnd() - 0.5) * 4;
      ctx.fillStyle = '#090d16';
      ctx.beginPath();
      ctx.ellipse(vx, vy, (3.2 + rnd() * 3) * scaleFactor, (2.2 + rnd() * 1.8) * scaleFactor, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawCwInterface(ctx, S, rnd, scaleFactor, defects) {
  // İleri derecede uzamış/yassılaşmış soğuk pekleşmiş taneler (dikey/eğimli akış)
  const rows = Math.max(16, Math.round(28 / scaleFactor));
  const rowH = S / rows;
  for (let r = 0; r <= rows; r++) {
    const y = r * rowH;
    const isCenter = Math.abs(y - S * 0.5) < S * 0.14;
    let x = -20;
    while (x < S + 20) {
      const w = (isCenter ? 72 : 48) * scaleFactor + rnd() * 36;
      ctx.fillStyle = shadeHex(isCenter ? '#b3c6da' : '#c6b49d', Math.round((rnd() - 0.5) * 28));
      ctx.fillRect(x, y, w, rowH);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = isCenter ? 0.9 : 1.1;
      ctx.strokeRect(x, y, w, rowH);
      x += w;
    }
  }
  if (defects.kissingBond) {
    // Kesintisiz koyu oksit filmi (kissing bond)
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, S * 0.5 - 3.5 * scaleFactor, S, 7 * scaleFactor);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, S * 0.5 - 4 * scaleFactor); ctx.lineTo(S, S * 0.5 - 4 * scaleFactor);
    ctx.moveTo(0, S * 0.5 + 4 * scaleFactor); ctx.lineTo(S, S * 0.5 + 4 * scaleFactor);
    ctx.stroke();
  } else {
    // Parçalanmış ince arayüz izi (doğrudan atomik temas)
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.setLineDash([4, 10]);
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(0, S * 0.5); ctx.lineTo(S, S * 0.5); ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawHpwInterface(ctx, S, rnd, scaleFactor, defects) {
  const count = defects.coarse ? 12 : 68;
  drawEquiaxedGrains(ctx, S, rnd, Math.round(count / scaleFactor), '#c2ccd6', '#334155', defects.coarse ? 1.8 : 1.1, {});
  if (defects.oxide) {
    for (let i = 0; i < 12; i++) {
      const ox = S * (0.08 + i * 0.076 + (rnd() - 0.5) * 0.02);
      const oy = S * 0.5 + (rnd() - 0.5) * 6;
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.ellipse(ox, oy, (5.5 + rnd() * 4) * scaleFactor, (2.6 + rnd() * 2) * scaleFactor, (rnd() - 0.5) * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawTwCastDendrites(ctx, S, rnd, scaleFactor, defects) {
  // Kaba sütunsal dış dendritler + merkez eşeksenli döküm yapısı
  drawDendrites(ctx, S, rnd, scaleFactor * 1.45, { hotCrack: false, porosity: false, slagOxide: defects.slag }, 'LOW_CARBON_STEEL');
  if (defects.shrinkage) {
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      const rr = (k % 2 === 0 ? 0.14 : 0.07) * S;
      const px = S * 0.5 + Math.cos(a) * rr * 0.72;
      const py = S * 0.46 + Math.sin(a) * rr * 1.15;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function drawUswInterface(ctx, S, rnd, scaleFactor, defects) {
  // Üst Al folyo + Alt Cu şerit ince plastik deformasyonlu mikro-dalgalı bindirme arayüzü (ITAB yok)
  ctx.fillStyle = '#d3dde8';
  ctx.fillRect(0, 0, S, S * 0.5);
  ctx.fillStyle = '#c8804c';
  ctx.fillRect(0, S * 0.5, S, S * 0.5);

  const rows = Math.max(10, Math.round(16 / scaleFactor));
  const rowH = S / rows;
  for (let r = 0; r < rows; r++) {
    const isTop = r < rows / 2;
    const isBand = Math.abs(r - rows / 2) <= 1.2;
    ctx.strokeStyle = isTop ? 'rgba(51, 65, 85, 0.35)' : 'rgba(92, 42, 16, 0.38)';
    ctx.lineWidth = isBand ? 1.4 : 0.9;
    let x = -12;
    while (x < S + 12) {
      const w = (isBand ? 54 : 38) * scaleFactor + rnd() * 24;
      ctx.strokeRect(x, r * rowH, w, rowH);
      x += w;
    }
  }

  // Mikro-dalgalı akustik bindirme sınırı
  ctx.beginPath();
  for (let x = 0; x <= S; x += 6) {
    const y = S * 0.5 + Math.sin((x / S) * Math.PI * 14) * (defects.weakBond ? 1.5 : 5.5) * scaleFactor;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = defects.weakBond ? '#ef4444' : '#0ea5e9';
  ctx.lineWidth = defects.weakBond ? 3.5 : 2.2;
  ctx.stroke();

  if (defects.weakBond) {
    ctx.fillStyle = '#090d16';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(S * (0.06 + i * 0.16), S * 0.5 - 3.2 * scaleFactor, S * 0.11, 6.4 * scaleFactor);
    }
  }
  if (defects.foilTear) {
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(S * 0.38, S * 0.08);
    ctx.lineTo(S * 0.44, S * 0.24);
    ctx.lineTo(S * 0.40, S * 0.44);
    ctx.stroke();
  }
}

function drawEswCastDendrites(ctx, S, rnd, scaleFactor, defects) {
  // Çok kaba sütunsal döküm dendritleri + opsiyonel merkez sıcak çatlak / yan duvar birleşmeme çizgisi
  drawDendrites(ctx, S, rnd, scaleFactor * 1.55, {
    hotCrack: Boolean(defects.hotCrack),
    porosity: false,
    slagOxide: Boolean(defects.slag)
  }, 'LOW_CARBON_STEEL');

  if (defects.lof) {
    for (const sx of [S * 0.14, S * 0.86]) {
      ctx.fillStyle = '#090d16';
      ctx.fillRect(sx - 4 * scaleFactor, 0, 8 * scaleFactor, S);
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(sx - 4.5 * scaleFactor, 0); ctx.lineTo(sx - 4.5 * scaleFactor, S);
      ctx.moveTo(sx + 4.5 * scaleFactor, 0); ctx.lineTo(sx + 4.5 * scaleFactor, S);
      ctx.stroke();
    }
  }
}

function drawBrass(ctx, S, rnd, count, dezinc) {
  const pts = jitterGridPoints(S, Math.max(10, count), rnd);
  drawVoronoiCells(ctx, S, pts, (c, p) => {
    c.fillStyle = shadeHex(dezinc ? '#b59c72' : '#d2b66c', Math.round((p.r - 0.5) * 26));
    c.fill();
    c.clip();
    if (p.r > 0.3) {
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.angle);
      c.fillStyle = 'rgba(110, 82, 24, 0.22)';
      c.fillRect(-S * 0.3, -6, S * 0.6, 5);
      c.restore();
    }
  }, '#5c4923', 1.3);

  if (dezinc) {
    for (let i = 0; i < 22; i++) {
      const px = S * (0.15 + rnd() * 0.70);
      const py = S * (0.15 + rnd() * 0.70);
      ctx.fillStyle = '#1c1917';
      ctx.beginPath();
      ctx.arc(px, py, 3.5 + rnd() * 6.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawTiAlphaBeta(ctx, S, rnd, scaleFactor) {
  const pts = jitterGridPoints(S, Math.round(52 / scaleFactor), rnd);
  drawVoronoiCells(ctx, S, pts, (c, p) => {
    const isBeta = p.r < 0.24;
    c.fillStyle = isBeta ? '#4b5563' : shadeHex('#cdd5df', Math.round((p.r - 0.5) * 20));
    c.fill();
  }, '#334155', 1.3);
}

function drawBimetalTag(ctx, S, leftTag, rightTag) {
  const fs = Math.max(11, Math.round(S * 0.046));
  ctx.save();
  ctx.font = `800 ${fs}px "JetBrains Mono", Consolas, monospace`;
  ctx.textBaseline = 'middle';
  for (const [txt, x] of [[leftTag, S * 0.23], [rightTag, S * 0.77]]) {
    const tw = ctx.measureText(txt).width + 12;
    ctx.fillStyle = 'rgba(10, 15, 24, 0.78)';
    ctx.fillRect(x - tw / 2, S * 0.22 - fs * 0.7, tw, fs * 1.4);
    ctx.fillStyle = '#e2e8f0';
    ctx.textAlign = 'center';
    ctx.fillText(txt, x, S * 0.22);
  }
  ctx.restore();
}

function drawWCuBimetal(ctx, S, rnd, scaleFactor, coarse) {
  const pts = jitterGridPoints(S, Math.max(12, Math.round((coarse ? 22 : 48) / scaleFactor)), rnd);
  drawVoronoiCells(ctx, S, pts, (c, p) => {
    const isCu = p.x >= S * 0.5;
    c.fillStyle = shadeHex(isCu ? '#c97d4b' : '#6b7684', Math.round((p.r - 0.5) * 26));
    c.fill();
    if (isCu && p.r > 0.3) {
      c.clip();
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.angle);
      c.fillStyle = 'rgba(120, 53, 15, 0.24)';
      c.fillRect(-S * 0.25, -5, S * 0.5, 4.5);
      c.restore();
    }
  }, '#27303d', 1.4);
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.7)';
  ctx.setLineDash([5, 4]);
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(S * 0.5, 0); ctx.lineTo(S * 0.5, S); ctx.stroke();
  ctx.setLineDash([]);
  drawBimetalTag(ctx, S, 'W (360 HV)', 'Cu (95 HV)');
}

function drawWCuUnmixed(ctx, S, rnd, scaleFactor) {
  ctx.fillStyle = '#b97344';
  ctx.fillRect(0, 0, S, S);
  // Çözünmeden katı kalmış köşeli gri Tungsten blokları
  for (let i = 0; i < 14; i++) {
    const cx = S * (0.12 + rnd() * 0.76);
    const cy = S * (0.12 + rnd() * 0.76);
    const r = (14 + rnd() * 20) * scaleFactor;
    ctx.fillStyle = shadeHex('#646f7d', Math.round((rnd() - 0.5) * 20));
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + rnd() * 0.3;
      const rr = r * (0.7 + rnd() * 0.4);
      const px = cx + Math.cos(a) * rr;
      const py = cy + Math.sin(a) * rr;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  // Bakır buharlaşma gözenekleri + ayrışma çatlağı
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.arc(S * (0.18 + rnd() * 0.64), S * (0.18 + rnd() * 0.64), (5 + rnd() * 8) * scaleFactor, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 2.6 * scaleFactor;
  drawZigzagLine(ctx, S * 0.48, S * 0.08, S * 0.52, S * 0.92, 14, 10 * scaleFactor, rnd);
}

function drawFeAlBimetal(ctx, S, rnd, scaleFactor) {
  const pts = jitterGridPoints(S, Math.max(14, Math.round(48 / scaleFactor)), rnd);
  drawVoronoiCells(ctx, S, pts, (c, p) => {
    const isAl = p.x >= S * 0.5;
    if (isAl) {
      c.fillStyle = shadeHex('#d8e0e8', Math.round((p.r - 0.5) * 18));
      c.fill();
    } else {
      const isPearl = p.r < 0.24;
      c.fillStyle = isPearl ? '#64748b' : shadeHex('#bfc9d4', Math.round((p.r - 0.5) * 18));
      c.fill();
    }
  }, '#334155', 1.3);
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(S * 0.5, 0); ctx.lineTo(S * 0.5, S); ctx.stroke();
  drawBimetalTag(ctx, S, 'Çelik', 'Al');
}

function drawFeAlImc(ctx, S, rnd, scaleFactor) {
  ctx.fillStyle = '#aeb8c4';
  ctx.fillRect(0, 0, S, S);
  // Kırılgan bloklu/iğnesel Fe2Al5 - FeAl3 intermetalik plakalar
  for (let i = 0; i < 36; i++) {
    const x = rnd() * S;
    const y = rnd() * S;
    const len = (22 + rnd() * 32) * scaleFactor;
    const w = (3.2 + rnd() * 4.5) * scaleFactor;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((rnd() - 0.5) * 2.4);
    ctx.fillStyle = i % 2 === 0 ? '#3b4252' : '#5b4b66';
    ctx.fillRect(-len / 2, -w / 2, len, w);
    ctx.restore();
  }
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 3.2 * scaleFactor;
  drawZigzagLine(ctx, S * 0.18, S * 0.2, S * 0.82, S * 0.8, 15, 11 * scaleFactor, rnd);
}

function drawCs304Bimetal(ctx, S, rnd, scaleFactor, sensitization) {
  const pts = jitterGridPoints(S, Math.max(14, Math.round(44 / scaleFactor)), rnd);
  drawVoronoiCells(ctx, S, pts, (c, p) => {
    const is304 = p.x >= S * 0.5;
    if (is304) {
      c.fillStyle = shadeHex('#d3dbe4', Math.round((p.r - 0.5) * 22));
      c.fill();
      if (p.r > 0.28) {
        c.clip();
        c.save();
        c.translate(p.x, p.y);
        c.rotate(p.angle);
        c.fillStyle = 'rgba(71, 85, 105, 0.22)';
        c.fillRect(-S * 0.25, -8, S * 0.5, 5.5);
        c.fillRect(-S * 0.25, 3, S * 0.5, 4.5);
        c.restore();
      }
    } else {
      const isPearl = p.r < 0.28;
      c.fillStyle = isPearl ? '#5f6f82' : shadeHex('#c8d2dc', Math.round((p.r - 0.5) * 18));
      c.fill();
    }
  }, sensitization ? '#7f1d1d' : '#334155', sensitization ? 2.6 : 1.35);
  ctx.strokeStyle = '#fb923c';
  ctx.setLineDash([6, 4]);
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(S * 0.5, 0); ctx.lineTo(S * 0.5, S); ctx.stroke();
  ctx.setLineDash([]);
  drawBimetalTag(ctx, S, 'CS', 'AISI 304');
}

function drawAusteniteDeltaFerrite(ctx, S, rnd, scaleFactor) {
  const pts = jitterGridPoints(S, Math.max(12, Math.round(34 / scaleFactor)), rnd);
  drawVoronoiCells(ctx, S, pts, (c, p) => {
    c.fillStyle = shadeHex('#d2dae3', Math.round((p.r - 0.5) * 20));
    c.fill();
    c.clip();
    // Östenit matris içinde %5-10 vermiküler/iskeletsel δ-ferrit şeritleri
    c.strokeStyle = 'rgba(45, 62, 80, 0.72)';
    c.lineWidth = 2.0 * scaleFactor;
    for (let k = 0; k < 3; k++) {
      const sx = p.x + (rnd() - 0.5) * S * 0.16;
      const sy = p.y + (rnd() - 0.5) * S * 0.16;
      c.beginPath();
      c.moveTo(sx - 10 * scaleFactor, sy - 5 * scaleFactor);
      c.quadraticCurveTo(sx, sy + 6 * scaleFactor, sx + 11 * scaleFactor, sy - 3 * scaleFactor);
      c.stroke();
    }
  }, '#475569', 1.3);
}

function shadeHex(hex, delta) {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = Math.max(0, Math.min(255, ((n >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (n & 255) + delta));
  return `rgb(${r},${g},${b})`;
}

// ============================================================================
// SANAL METALOGRAFİ MİKROSKOBU UI KONTROLCÜSÜ
// ============================================================================
export class VirtualMicroscope {
  constructor({ panelEl, canvasEl, zoneLabelEl, phaseTitleEl, captionEl, closeBtn, magBtns, zoneBtns, toolbarEl, onStateChange }) {
    this.panelEl = panelEl;
    this.canvasEl = canvasEl;
    this.zoneLabelEl = zoneLabelEl;
    this.phaseTitleEl = phaseTitleEl;
    this.captionEl = captionEl;
    this.closeBtn = closeBtn;
    this.magBtns = magBtns || [];
    this.zoneBtns = zoneBtns || [];
    this.toolbarEl = toolbarEl;
    this.onStateChange = typeof onStateChange === 'function' ? onStateChange : null;

    this.isOpen = false;
    this.zone = 'cghaz';
    this.mag = 200;
    this.evalResult = null;
    this._bindEvents();
  }

  _bindEvents() {
    this.closeBtn?.addEventListener('click', () => this.close());
    this.magBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = Number(btn.dataset.mag) === 500 ? 500 : 200;
        this.setMagnification(m);
      });
    });
    this.zoneBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const z = btn.dataset.zone || 'cghaz';
        this.open(z);
      });
    });
  }

  setToolbarVisible(visible) {
    if (!this.toolbarEl) return;
    this.toolbarEl.classList.toggle('hidden', !visible);
  }

  updateEvaluation(evalResult) {
    this.evalResult = evalResult;
    if (this.isOpen) this.render();
  }

  open(zoneKey) {
    if (zoneKey && ZONE_META[zoneKey]) this.zone = zoneKey;
    this.isOpen = true;
    this.panelEl?.classList.remove('hidden');
    this._syncButtons();
    this.render();
    this.onStateChange?.(true, this.zone);
  }

  close() {
    this.isOpen = false;
    this.panelEl?.classList.add('hidden');
    this._syncButtons();
    this.onStateChange?.(false, this.zone);
  }

  toggle(zoneKey) {
    if (this.isOpen && (!zoneKey || zoneKey === this.zone)) this.close();
    else this.open(zoneKey || this.zone);
  }

  setZone(zoneKey) {
    if (!ZONE_META[zoneKey]) return;
    this.zone = zoneKey;
    this._syncButtons();
    if (this.isOpen) this.render();
  }

  setMagnification(mag) {
    this.mag = mag === 500 ? 500 : 200;
    this._syncButtons();
    if (this.isOpen) this.render();
  }

  _syncButtons() {
    this.zoneBtns.forEach((b) => {
      b.classList.toggle('active', this.isOpen && b.dataset.zone === this.zone);
    });
    this.magBtns.forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.mag) === this.mag);
    });
  }

  render() {
    const info = getMicrostructureInfo(this.evalResult, this.zone);
    if (this.zoneLabelEl) this.zoneLabelEl.textContent = info.zoneLabel;
    if (this.phaseTitleEl) this.phaseTitleEl.textContent = info.phaseTitle;
    if (this.captionEl) {
      this.captionEl.innerHTML = `<span class="scope-line-1">${esc(info.line1)}</span><span class="scope-line-2">${esc(info.line2)}</span>`;
    }
    drawMicrostructureCanvas(this.canvasEl, info, this.evalResult, this.mag);
  }
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export default VirtualMicroscope;
