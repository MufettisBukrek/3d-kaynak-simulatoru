/**
 * 3B Kaynak Teknolojileri Laboratuvarı & Sınav Vaka Simülatörü
 * Metalurji, Proses Fiziği & Sınav Vaka Veri Motoru (ES Module)
 *
 * Kaynak: Kaynak Teknolojileri Tüm Dönem Ders Notları (1–12. Haftalar)
 */

// ============================================================================
// 1. KUTUPLAMA (POLARİTE) TANIMLARI
// ============================================================================
export const POLARITIES = {
  DCEN: {
    id: 'DCEN',
    code: 'DCEN / DCSP',
    name: 'Düz Kutuplama (DCEN — Elektrot −, İş Parçası +)',
    shortName: 'DCEN (Düz)',
    workpieceHeatRatio: 0.70,
    electrodeHeatRatio: 0.30,
    penetrationMultiplier: 1.30,
    widthMultiplier: 0.80,
    distortionLevel: 'Maksimum',
    cathodicCleaning: false,
    cathodicCleaningStrength: 0.0,
    allowsThinTungsten: true,
    description:
      'Ark ısısının %70\'i iş parçasına, %30\'u elektrota aktarılır. Dar ve derin (V) nüfuziyet verir, ince çaplı tungsten elektrot yalnızca DCEN\'de güvenle kullanılabilir; ancak oksit temizleme etkisi yoktur ve termal distorsiyon maksimumdur.'
  },
  DCEP: {
    id: 'DCEP',
    code: 'DCEP / DCRP',
    name: 'Ters Kutuplama (DCEP — Elektrot +, İş Parçası −)',
    shortName: 'DCEP (Ters)',
    workpieceHeatRatio: 0.30,
    electrodeHeatRatio: 0.70,
    penetrationMultiplier: 0.75,
    widthMultiplier: 1.25,
    distortionLevel: 'Minimum',
    cathodicCleaning: true,
    cathodicCleaningStrength: 1.0,
    allowsThinTungsten: false,
    description:
      'Ark ısısının %70\'i elektrota, %30\'u iş parçasına gider. Pozitif gaz iyonlarının bombardımanıyla katodik oksit temizleme (Al₂O₃ / MgO) sağlar, termal distorsiyon minimumdur. MIG\'de %70 ısı eriyen telle havuza dönerken TIG\'de harcanmayan tungstende boşa gider (kalın W elektrot şarttır).'
  },
  AC: {
    id: 'AC',
    code: 'AC',
    name: 'Alternatif Akım (AC — %50 / %50 Isı Dağılımı)',
    shortName: 'AC (Alternatif)',
    workpieceHeatRatio: 0.50,
    electrodeHeatRatio: 0.50,
    penetrationMultiplier: 1.00,
    widthMultiplier: 1.00,
    distortionLevel: 'Orta',
    cathodicCleaning: true,
    cathodicCleaningStrength: 0.65,
    allowsThinTungsten: false,
    description:
      'Polarite periyodik olarak değişir; %50 iş parçası – %50 elektrot ısı dağılımı sunar. Penetrasyon, distorsiyon ve katodik oksit temizleme açısından DCEN ile DCEP\'in ortasındadır (AC-TIG alüminyum kaynağında yaygın).'
  }
};

// ============================================================================
// 2. KORUYUCU ORTAM / GAZ / ÖRTÜ / ALEV TANIMLARI
// ============================================================================
export const SHIELDING = {
  ARGON: {
    id: 'ARGON',
    name: 'Saf Argon (%100 Ar — İnert Soygaz)',
    shortName: '%100 Ar',
    category: 'inert_gas',
    activeGas: false,
    hydrogenLevel: 'very_low',
    hasSlag: false,
    containsHalides: false,
    penetrationBonus: 1.00,
    spatterRisk: false,
    flameChem: null,
    description:
      'Yüksek ark sıcaklığında ayrışmadan sistemden uzaklaşan inert soygazdır. Al, Ti, Mg gibi reaktif metallerde (TIG/MIG/PAW) ve paslanmaz çelikte temiz, cürufsuz koruma sağlar.'
  },
  CO2_100: {
    id: 'CO2_100',
    name: '%100 Saf CO₂ (Aktif MAG Gazı)',
    shortName: '%100 CO₂',
    category: 'active_gas',
    activeGas: true,
    hydrogenLevel: 'low',
    hasSlag: false,
    containsHalides: false,
    penetrationBonus: 1.35,
    spatterRisk: true,
    flameChem: null,
    description:
      'Ucuz aktif gazdır; ark sıcaklığını 6000–10000 K düzeyine çıkarıp çok derin nüfuziyet üretir. Kalın çeliklerde verimlidir ancak ince sacı delebilir, ark kararsızlığı/sıçrama yaratır ve Al/Ti/paslanmaz için uygun değildir.'
  },
  AR_CO2: {
    id: 'AR_CO2',
    name: 'Ar + %20 CO₂ Karışım (MAG Aktif Karışım)',
    shortName: 'Ar + %20 CO₂',
    category: 'active_gas',
    activeGas: true,
    hydrogenLevel: 'low',
    hasSlag: false,
    containsHalides: false,
    penetrationBonus: 1.12,
    spatterRisk: false,
    flameChem: null,
    description:
      'Saf CO₂\'nin sıçrama ve delinme eğilimini argon ilavesiyle dizginleyen kararlı MAG karışım gazıdır; yapısal çeliklerde dengeli nüfuziyet sunar.'
  },
  BASIC_FLUX: {
    id: 'BASIC_FLUX',
    name: 'Bazik Örtü (CaCO₃ / CaF₂ — Düşük H₂)',
    shortName: 'Bazik Örtü (Low-H)',
    category: 'flux_coated',
    activeGas: false,
    hydrogenLevel: 'very_low',
    hasSlag: true,
    containsHalides: false,
    penetrationBonus: 1.05,
    spatterRisk: false,
    flameChem: null,
    description:
      'Kalsiyum karbonat/florür esaslı düşük hidrojenli (Low-Hydrogen) kaplamadır. Yüksek dayanımlı ve yüksek C_eş çeliklerde hidrojen kaynaklı soğuk çatlağı önlemek için fırınlanıp kuru kullanılır.'
  },
  RUTILE_FLUX: {
    id: 'RUTILE_FLUX',
    name: 'Rutil Örtü (TiO₂ — Orta H₂)',
    shortName: 'Rutil Örtü',
    category: 'flux_coated',
    activeGas: false,
    hydrogenLevel: 'medium',
    hasSlag: true,
    containsHalides: false,
    penetrationBonus: 0.95,
    spatterRisk: false,
    flameChem: null,
    description:
      'Titanyum dioksit bazlı genel amaçlı örtüdür; arkı kolay tutuşur ve estetik dikiş verir ancak orta düzeyde H₂ ürettiğinden yüksek sertleşebilir kalın çeliklerde soğuk çatlak riski taşır.'
  },
  CELLULOSIC_FLUX: {
    id: 'CELLULOSIC_FLUX',
    name: 'Selülozik Örtü (C₆H₁₀O₅ — Yüksek H₂)',
    shortName: 'Selülozik (Yüksek H₂)',
    category: 'flux_coated',
    activeGas: false,
    hydrogenLevel: 'high',
    hasSlag: true,
    containsHalides: false,
    penetrationBonus: 1.25,
    spatterRisk: true,
    flameChem: null,
    description:
      'Organik selüloz bozunmasıyla yoğun H₂/CO üretir; derin nüfuziyetli boru kök pasolarında etkilidir fakat yüksek C_eş çeliklerde hidrojen kaynaklı soğuk çatlağı şiddetle tetikler.'
  },
  GRANULAR_FLUX: {
    id: 'GRANULAR_FLUX',
    name: 'Granül Flaks Tozu (SAW — F/Cl/O₂ İçerikli)',
    shortName: 'Granül Flaks (SAW)',
    category: 'granular_flux',
    activeGas: false,
    hydrogenLevel: 'low',
    hasSlag: true,
    containsHalides: true,
    penetrationBonus: 1.20,
    spatterRisk: false,
    flameChem: null,
    description:
      'Tozaltı kaynağında arkı tamamen örten kuru granül flaks tozudur (~%100 biriktirme, geri kazanılabilir). İçerdiği F, Cl, O₂ bileşikleri nedeniyle Al, Mg ve Ti gibi reaktif metallerde kesinlikle kullanılamaz.'
  },
  VACUUM: {
    id: 'VACUUM',
    name: 'Yüksek Vakum Haznesi (EBW)',
    shortName: 'Vakum',
    category: 'vacuum',
    activeGas: false,
    hydrogenLevel: 'none',
    hasSlag: false,
    containsHalides: false,
    penetrationBonus: 1.00,
    spatterRisk: false,
    flameChem: null,
    description:
      'Elektronların hava molekülleriyle saçılmasını önleyen ve reaktif metalleri (Ti, Zr) atmosferik O₂/N₂/H₂ kirliliğinden mutlak biçimde izole eden yüksek vakum ortamıdır.'
  },
  NEUTRAL_FLAME: {
    id: 'NEUTRAL_FLAME',
    name: 'Nötr Alev (O₂/C₂H₂ ≈ 1:1 — ~3150°C)',
    shortName: 'Nötr Alev',
    category: 'flame',
    activeGas: false,
    hydrogenLevel: 'medium',
    hasSlag: false,
    containsHalides: false,
    penetrationBonus: 1.00,
    spatterRisk: false,
    flameChem: 'neutral',
    flameTempC: 3150,
    description:
      'Stokiyometrik 1:1 birincil yanma oranıyla dengeli kimyasal atmosfer üretir; düşük karbonlu çelikler ve dökme demir için standart oksiasetilen alevidir.'
  },
  OXIDIZING_FLAME: {
    id: 'OXIDIZING_FLAME',
    name: 'Oksitleyici Alev (Fazla O₂ — ~3400°C)',
    shortName: 'Oksitleyici Alev',
    category: 'flame',
    activeGas: true,
    hydrogenLevel: 'low',
    hasSlag: false,
    containsHalides: false,
    penetrationBonus: 1.12,
    spatterRisk: false,
    flameChem: 'oxidizing',
    flameTempC: 3400,
    description:
      'En yüksek alev sıcaklığına ulaşır. Pirinçte (Cu–Zn) yüzeyde bakırdan yüksek ergimeli (~1235°C) kasıtlı Cu₂O kapağı kurarak çinko buharlaşmasını (907°C) önler; çelikte ise karbon kaybına (dekarbürizasyon) yol açar.'
  },
  REDUCING_FLAME: {
    id: 'REDUCING_FLAME',
    name: 'Redükleyici / Karbürleyici Alev (Fazla C₂H₂ — ~2950°C)',
    shortName: 'Redükleyici Alev',
    category: 'flame',
    activeGas: false,
    hydrogenLevel: 'medium',
    hasSlag: false,
    containsHalides: false,
    penetrationBonus: 0.90,
    spatterRisk: false,
    flameChem: 'reducing',
    flameTempC: 2950,
    description:
      'Mavi-beyaz asetilen tüyü ile en düşük alev sıcaklığına sahiptir. Yüksek karbonlu çeliklerde CO₂ çıkışı kaynaklı karbon kaybını (dekarbürizasyonu) önler; Al ve Mg oksitlenmesini azaltır.'
  },
  NONE: {
    id: 'NONE',
    name: 'Korumasız / Ortam Havası',
    shortName: 'Korumasız (Hava)',
    category: 'none',
    activeGas: false,
    hydrogenLevel: 'ambient',
    hasSlag: false,
    containsHalides: false,
    penetrationBonus: 1.00,
    spatterRisk: true,
    flameChem: null,
    description:
      'Harici gaz veya flaks koruması yoktur. Direnç kaynağında (RSW) ve çelikte basit lazer kaynağında (LBW) çalışabilir; elektrik arkında ve EBW\'de şiddetli gözenek/oksidasyon doğurur.'
  }
};

// ============================================================================
// 2B. SARF MALZEMELER: ELEKTROT ÖRTÜSÜ (FLUX), İLAVE TEL, KAYNAK TOZU & TUNGSTEN
// ============================================================================
export const CONSUMABLES = {
  // --- SMAW (Örtülü Elektrot) ---
  E7018_BASIC: {
    id: 'E7018_BASIC',
    name: 'Bazik (E7018 — CaCO₃/CaF₂, Düşük H₂)',
    shortName: 'E7018 Bazik',
    kind: 'smaw_electrode',
    wireFamily: 'carbon_steel',
    fluxType: 'basic',
    shieldingId: 'BASIC_FLUX',
    hydrogenLevel: 'very_low',
    slagStyle: 'basic',
    coatingColorHex: '#bcb5a6',
    spatterFactor: 0.42,
    compatibleMaterials: ['LOW_CARBON_STEEL', 'HIGH_CE_STEEL'],
    description:
      'Kalsiyum karbonat/florür (CaCO₃/CaF₂) esaslı düşük hidrojenli örtüdür; yüksek C_eş çeliklerde soğuk çatlağı önler, yoğun ve kalın koyu mat koruyucu cüruf kabuğu oluşturur.'
  },
  E6013_RUTILE: {
    id: 'E6013_RUTILE',
    name: 'Rutil (E6013 — TiO₂, Kolay Ark / Yüksek H₂)',
    shortName: 'E6013 Rutil',
    kind: 'smaw_electrode',
    wireFamily: 'carbon_steel',
    fluxType: 'rutile',
    shieldingId: 'RUTILE_FLUX',
    hydrogenLevel: 'medium',
    slagStyle: 'rutile',
    coatingColorHex: '#d5d0c4',
    spatterFactor: 0.50,
    compatibleMaterials: ['LOW_CARBON_STEEL', 'HIGH_CE_STEEL'],
    description:
      'Titanyum dioksit (TiO₂) esaslı kolay tutuşan ark ve düzgün dikiş verir; orta kalınlıkta pürüzsüz-parlak cüruf bırakır ancak yüksek hidrojen içeriğiyle yüksek C_eş çelikte soğuk çatlak riski doğurur.'
  },
  E6010_CELLULOSIC: {
    id: 'E6010_CELLULOSIC',
    name: 'Selülozik (E6010 — Derin Nüfuziyet / Yüksek H₂)',
    shortName: 'E6010 Selülozik',
    kind: 'smaw_electrode',
    wireFamily: 'carbon_steel',
    fluxType: 'cellulosic',
    shieldingId: 'CELLULOSIC_FLUX',
    hydrogenLevel: 'high',
    slagStyle: 'cellulosic',
    coatingColorHex: '#6e3729',
    spatterFactor: 1.45,
    compatibleMaterials: ['LOW_CARBON_STEEL', 'HIGH_CE_STEEL'],
    description:
      'Organik selüloz kaplaması derin nüfuziyet, çok ince/seyrek cüruf ve yoğun gaz/sıçrantı üretir; yüksek H₂ salımı yüzünden yüksek C_eş çelikte soğuk çatlak riskini şiddetle artırır.'
  },
  E2209: {
    id: 'E2209',
    name: 'E2209 (Dubleks 2205 Bazik Örtülü Elektrot — 22Cr-9Ni-3Mo, Düşük H₂)',
    shortName: 'E2209 (Dubleks)',
    kind: 'smaw_electrode',
    wireFamily: 'duplex_ss',
    fluxType: 'basic',
    shieldingId: 'BASIC_FLUX',
    hydrogenLevel: 'very_low',
    slagStyle: 'basic',
    coatingColorHex: '#c4cdd6',
    spatterFactor: 0.40,
    compatibleMaterials: ['DUPLEX_SS_2205'],
    description:
      'Dubleks 2205 paslanmaz çelik için %9 Ni ve %3 Mo dengeli bazik örtülü elektrottur; dikiş metalinde %50 δ-ferrit + %50 γ-östenit dengesini ve korozyon direncini korur.'
  },
  E309L: {
    id: 'E309L',
    name: 'E309L (Farklı Metal Geçiş Elektrotu — 23Cr-13Ni, Düşük H₂)',
    shortName: 'E309L (23Cr-13Ni)',
    kind: 'smaw_electrode',
    wireFamily: 'overalloyed_ss',
    fluxType: 'basic',
    shieldingId: 'BASIC_FLUX',
    hydrogenLevel: 'very_low',
    slagStyle: 'basic',
    coatingColorHex: '#cfd8e2',
    spatterFactor: 0.42,
    compatibleMaterials: ['DISSIMILAR_CS_304', 'AUSTENITIC_SS', 'FERRITIC_SS_430'],
    description:
      'Aşırı alaşımlı (23Cr–13Ni) düşük karbonlu bazik örtülü geçiş elektrotudur; Karbon Çeliği + AISI 304 heterojen birleştirmesinde seyrelmeye rağmen bileşimi Schaeffler–Bystram diyagramında A+F güvenli bölgesinde tutar.'
  },

  // --- SAW (Tozaltı Granüler Kaynak Tozu) ---
  SAW_BASIC: {
    id: 'SAW_BASIC',
    name: 'Bazik Toz (CaO/MgO/CaF₂ — Yüksek Tokluk)',
    shortName: 'Bazik Toz (SAW)',
    kind: 'saw_flux',
    fluxType: 'saw_basic',
    shieldingId: 'GRANULAR_FLUX',
    hydrogenLevel: 'very_low',
    slagStyle: 'saw_basic',
    powderColorHex: '#cfc9bc',
    description:
      'Yüksek baziklik indeksiyle kaynak metalinde düşük oksijen ve hidrojen sağlar; kalın basınçlı kaplar ve yüksek tokluk isteyen çelik dikişlerinde standarttır.'
  },
  SAW_RUTILE: {
    id: 'SAW_RUTILE',
    name: 'Rutil Toz (TiO₂/SiO₂ — Düzgün Dikiş / Orta Tokluk)',
    shortName: 'Rutil Toz (SAW)',
    kind: 'saw_flux',
    fluxType: 'saw_rutile',
    shieldingId: 'GRANULAR_FLUX',
    hydrogenLevel: 'medium',
    slagStyle: 'saw_rutile',
    powderColorHex: '#cca774',
    description:
      'Kolay cüruf kalkması ve pürüzsüz dikiş görünümü verir; ancak kaynak metalinde daha yüksek O₂/H₂ tuttuğundan yüksek C_eş çeliklerde tokluk kaybı ve çatlak riski taşır.'
  },

  // --- FCAW (Özlü Tel — Tüp İçinde Flaks Özlü Sürekli Tel) ---
  E71T_8: {
    id: 'E71T_8',
    name: 'E71T-8 / E71T-5 (Bazik Düşük H₂ Özlü Tel — Yapı & YK Çelik)',
    shortName: 'E71T-8 Bazik (Özlü)',
    kind: 'filler_wire',
    fcawCored: true,
    fluxType: 'basic',
    hydrogenLevel: 'very_low',
    wireFamily: 'carbon_steel',
    wireColorHex: '#a89f91',
    compatibleMaterials: ['HIGH_CE_STEEL', 'LOW_CARBON_STEEL'],
    description:
      'İçi bazik CaF₂/CaCO₃ flaks özlü düşük hidrojenli tüp teldir; kendinden veya gaz korumalı FCAW şantiye kaynağında yüksek C_eş ve kalın yapı çeliklerinde soğuk çatlağı sınırlar.'
  },
  E71T_1: {
    id: 'E71T_1',
    name: 'E71T-1 (Rutil Gaz Korumalı Özlü Tel — Yapı Çeliği)',
    shortName: 'E71T-1 Rutil (Özlü)',
    kind: 'filler_wire',
    fcawCored: true,
    fluxType: 'rutile',
    hydrogenLevel: 'medium',
    wireFamily: 'carbon_steel',
    wireColorHex: '#b8946e',
    compatibleMaterials: ['LOW_CARBON_STEEL', 'HIGH_CE_STEEL'],
    description:
      'Rutil flaks özlü yüksek biriktirme hızlı tüp teldir (Ar+CO₂ / CO₂ ile); genel yapı çeliklerinde pürüzsüz dikiş verir, yüksek C_eş çeliklerde ise düşük H₂\'li E71T-8 bazik özlü tel tercih edilir.'
  },
  E308LT_1: {
    id: 'E308LT_1',
    name: 'E308LT1-1 (Östenitik Paslanmaz Özlü Tel — 19Cr-9Ni)',
    shortName: 'E308LT-1 (Özlü)',
    kind: 'filler_wire',
    fcawCored: true,
    wireFamily: 'austenitic_ss',
    wireColorHex: '#cfd8e2',
    compatibleMaterials: ['AUSTENITIC_SS', 'FERRITIC_SS_430'],
    description:
      'Düşük karbonlu östenitik paslanmaz özlü tel; AISI 304 birleştirmelerinde Cr₂₃C₆ duyarlılaşmasını önler ancak Karbon Çeliği + 304 geçişinde seyrelme nedeniyle yetersiz kalır (E309LT-1 gerekir).'
  },
  E309LT_1: {
    id: 'E309LT_1',
    name: 'E309LT1-1 (Farklı Metal Geçiş Özlü Teli — 23Cr-13Ni)',
    shortName: 'E309LT-1 (Özlü)',
    kind: 'filler_wire',
    fcawCored: true,
    wireFamily: 'overalloyed_ss',
    wireColorHex: '#d5dee8',
    compatibleMaterials: ['DISSIMILAR_CS_304', 'AUSTENITIC_SS', 'FERRITIC_SS_430', 'HIGH_CE_STEEL', 'LOW_CARBON_STEEL'],
    description:
      'Aşırı alaşımlı (23Cr–13Ni) flaks özlü geçiş teli; Karbon Çeliği + AISI 304 heterojen FCAW birleştirmesinde seyrelmeye rağmen dikişi Schaeffler–Bystram güvenli Ö + %5–10 δ-F bölgesinde tutar.'
  },
  E2209T_1: {
    id: 'E2209T_1',
    name: 'E2209T1-1 (Dubleks 2205 Paslanmaz Özlü Tel)',
    shortName: 'E2209T-1 (Özlü)',
    kind: 'filler_wire',
    fcawCored: true,
    wireFamily: 'duplex_ss',
    wireColorHex: '#c7d2dd',
    compatibleMaterials: ['DUPLEX_SS_2205'],
    description:
      '%9 Ni zenginleştirilmiş dubleks flaks özlü tel; Dubleks 2205 kaynağında %50 δ-ferrit + %50 γ-östenit dengesini korur.'
  },

  // --- İlave Tel / Dolgu Metali (MIG/MAG, TIG) ---
  ER70S_6: {
    id: 'ER70S_6',
    name: 'ER70S-6 / SG2 (Karbon Çeliği)',
    shortName: 'ER70S-6 / SG2',
    kind: 'filler_wire',
    wireFamily: 'carbon_steel',
    wireColorHex: '#c4864f',
    compatibleMaterials: ['LOW_CARBON_STEEL', 'HIGH_CE_STEEL'],
    description:
      'Mn–Si deoksidanlı alaşımsız karbon çeliği ilave teli; yapısal karbon çeliklerinde kararlı ark ve temiz dikiş verir. Paslanmaz veya farklı metal çiftinde martenzit/korozyon kaybına yol açar.'
  },
  ER308L: {
    id: 'ER308L',
    name: 'ER308L (Düşük C Paslanmaz — 19Cr-9Ni)',
    shortName: 'ER308L',
    kind: 'filler_wire',
    wireFamily: 'austenitic_ss',
    wireColorHex: '#cfd8e2',
    compatibleMaterials: ['AUSTENITIC_SS', 'FERRITIC_SS_430'],
    description:
      'Düşük karbonlu (%C ≤ 0,03) östenitik paslanmaz çelik dolgu teli; AISI 304/304L kaynağında Cr₂₃C₆ taneler arası korozyonu önler. Karbon çeliği + 304 geçişinde seyrelme nedeniyle yetersiz kalır (ER309L gerekir).'
  },
  ER309L: {
    id: 'ER309L',
    name: 'ER309L (Farklı Metal Geçişi — 23Cr-13Ni)',
    shortName: 'ER309L',
    kind: 'filler_wire',
    wireFamily: 'overalloyed_ss',
    wireColorHex: '#d5dee8',
    compatibleMaterials: ['DISSIMILAR_CS_304', 'AUSTENITIC_SS', 'FERRITIC_SS_430', 'HIGH_CE_STEEL', 'LOW_CARBON_STEEL'],
    description:
      'Aşırı alaşımlı (23Cr–13Ni) geçiş dolgu teli; Karbon Çeliği + AISI 304 birleştirmesinde seyrelmeye rağmen bileşimi Schaeffler–Bystram diyagramında martenzitten uzak tutup Ö + %5–10 δ-F bölgesinde korur.'
  },
  ER4043: {
    id: 'ER4043',
    name: 'ER4043 (Al-Si Ötektik — Sıcak Çatlak Önleyici)',
    shortName: 'ER4043 (Al-Si)',
    kind: 'filler_wire',
    wireFamily: 'al_si',
    wireColorHex: '#e2e8f0',
    compatibleMaterials: ['AL_2024_T6', 'COLD_WORKED_METAL', 'ASYM_COLD_WORKED', 'STEEL_AL_CLAD'],
    description:
      '%5 Si katkılı, düşük ergime noktalı (577°C ötektik) akışkan alüminyum dolgu teli; Al 2024-T6 gibi geniş katılaşma aralıklı alaşımlarda büzülme çatlaklarını (sıcak çatlak) besleyerek önler.'
  },
  ER5356: {
    id: 'ER5356',
    name: 'ER5356 (Al-Mg — Yüksek Mukavemet)',
    shortName: 'ER5356 (Al-Mg)',
    kind: 'filler_wire',
    wireFamily: 'al_mg',
    wireColorHex: '#dce3ec',
    compatibleMaterials: ['COLD_WORKED_METAL', 'ASYM_COLD_WORKED'],
    description:
      '%5 Mg içeren yüksek mukavemetli Al–Mg ilave teli (5xxx serisi için idealdir); ancak Al–Cu (2024-T6) gibi geniş katılaşma aralıklı alaşımlarda ötektik besleme sağlayamadığından sıcak çatlak riskini artırır.'
  },
  ER2209: {
    id: 'ER2209',
    name: 'ER2209 (Dubleks 2205 — Ni Zengin Paslanmaz)',
    shortName: 'ER2209 (Dubleks)',
    kind: 'filler_wire',
    wireFamily: 'duplex_ss',
    wireColorHex: '#c7d2dd',
    compatibleMaterials: ['DUPLEX_SS_2205'],
    description:
      '%9 Ni ile zenginleştirilmiş dubleks paslanmaz tel; dikiş metalinde %50 δ-ferrit + %50 γ-östenit dengesini koruyarak aşırı ferrit gevrekliğini önler.'
  },
  ERTI_5: {
    id: 'ERTI_5',
    name: 'ERTi-5 (Ti-6Al-4V Reaktif Titanyum Teli)',
    shortName: 'ERTi-5 (Ti)',
    kind: 'filler_wire',
    wireFamily: 'titanium',
    wireColorHex: '#9ba6b4',
    compatibleMaterials: ['TI_6AL_4V'],
    description:
      'Ti–6Al–4V havacılık alaşımıyla eşleşen yüksek saflıklı titanyum dolgu teli; yalnızca %100 saf Argon koruması altında kullanılır.'
  },
  ERCU_SI: {
    id: 'ERCU_SI',
    name: 'ERCuSi-A (Bakır / Pirinç / Cu-Ni Alaşımlı Tel)',
    shortName: 'ERCuSi-A (Cu)',
    kind: 'filler_wire',
    wireFamily: 'copper',
    wireColorHex: '#d4a64a',
    compatibleMaterials: ['BRASS_CUZN', 'COLD_WORKED_METAL', 'ASYM_COLD_WORKED', 'TUNGSTEN_COPPER'],
    description:
      'Bakır, pirinç ve soğuk şekillendirilmiş Cu-Ni alaşımları için silisyum bronz esaslı ilave tel.'
  }
};

export const TUNGSTEN_ELECTRODES = {
  AUTO: {
    id: 'AUTO',
    name: 'Otomatik Önerilen (Kutuplamaya Göre)',
    shortName: 'Otomatik Önerilen',
    diameterMm: null,
    tipShape: 'auto',
    description:
      'Seçili kutuplamaya göre en uygun çap ve uç geometrisini otomatik seçer: DCEN → 1,6 mm (sivri), AC → 2,4 mm (orta/yuvarlak), DCEP → 4,0–6,4 mm (kalın/künt).'
  },
  W_16: {
    id: 'W_16',
    name: '1.6 mm (İnce — Sivri Uç)',
    shortName: '1.6 mm (İnce - Sivri)',
    diameterMm: 1.6,
    tipShape: 'pointed',
    description:
      'İnce çaplı, sivri konik taşlanmış tungsten elektrot; ısının %70\'inin iş parçasına gittiği DCEN\'de odaklanmış kararlı ark verir. DCEP\'te aşırı ısınıp ucundan eriyerek havuza damlar!'
  },
  W_24: {
    id: 'W_24',
    name: '2.4 mm (Orta — Hafif Yuvarlatılmış Uç)',
    shortName: '2.4 mm (Orta)',
    diameterMm: 2.4,
    tipShape: 'rounded',
    description:
      'Orta çaplı genel amaçlı tungsten elektrot; %50/%50 ısı dağılımlı AC-TIG (Alüminyum) ve orta-yüksek akımlı DCEN için idealdir.'
  },
  W_40: {
    id: 'W_40',
    name: '4.0–6.4 mm (Kalın — Künt / Yuvarlatılmış Uç)',
    shortName: '4.0–6.4 mm (Kalın - Künt)',
    diameterMm: 4.8,
    tipShape: 'balled',
    description:
      'Yüksek ısı kapasiteli kalın ve topaklanmış uçlu tungsten; ısının ~%70\'i elektrot ucunda toplanan DCEP kutuplamada ucun erimesini önlemek için şarttır.'
  }
};

export const PWHT_OPTIONS = {
  NONE: {
    id: 'NONE',
    name: 'Yok (Kaynak Sonrası Ham Durum)',
    shortName: 'Yok',
    tempC: null,
    description: 'Kaynak sonrası herhangi bir ısıl işlem uygulanmaz; soğuma sonrası oluşan ham mikroyapı ve kalıntı gerilmeler korunur.'
  },
  TEMPER_650: {
    id: 'TEMPER_650',
    name: 'Gerilim Giderme / Menevişleme (650 °C — Ac₁ Altı PWHT)',
    shortName: 'Menevişleme / Gerilim Giderme (650 °C)',
    tempC: 650,
    description: 'Ac₁ sıcaklığının altındaki 650 °C işlemi kalıntı gerilmeleri azaltır, yüksek C_eş çelikte kırılgan martenziti temperleyip yumuşatır ve Ti-6Al-4V\'de α\' gevrekliğini giderir. Ac₁ altında kaldığından ESW\'nin kaba sütunsal döküm ve dev CGHAZ östenit tanelerini İNCELTEMEZ; AISI 430 iri tanelerini küçültemez; AISI 304/2205\'te karbür/σ fazı riski taşır.'
  },
  NORMALIZE_910: {
    id: 'NORMALIZE_910',
    name: 'Normalizasyon (~910 °C — Ac₃ Üstü Östenitleme + Havada Soğuma)',
    shortName: 'Normalizasyon (~910 °C)',
    tempC: 910,
    description: 'Ac₃ sıcaklığının üstünde (~910 °C) yeniden östenitleme ve sakin havada soğutma işlemidir. ESW\'nin kaba sütunsal döküm yapısını ve dev CGHAZ tanelerini gerçekten incelterek Charpy darbe tokluğunu belirgin biçimde yükseltir.'
  },
  T6_REAGE: {
    id: 'T6_REAGE',
    name: 'Çözeltiye Alma + T6 Yeniden Yaşlandırma (Al Alaşımı)',
    shortName: 'T6 Yeniden Yaşlandırma',
    tempC: 495,
    ageTempC: 190,
    description: 'Çökelme sertleşmeli Al 2024-T6\'da çözünmüş/kabalaşmış çökeltileri yeniden çözüp ince dağıtarak ITAB yumuşama çukurunu belirgin biçimde toparlar.'
  }
};

export function getConsumablesForMethod(methodId) {
  if (methodId === 'SMAW') {
    return [
      CONSUMABLES.E7018_BASIC,
      CONSUMABLES.E6013_RUTILE,
      CONSUMABLES.E6010_CELLULOSIC,
      CONSUMABLES.E2209,
      CONSUMABLES.E309L
    ];
  }
  if (methodId === 'SAW') {
    return [CONSUMABLES.SAW_BASIC, CONSUMABLES.SAW_RUTILE];
  }
  if (methodId === 'FCAW') {
    return [
      CONSUMABLES.E71T_8,
      CONSUMABLES.E71T_1,
      CONSUMABLES.E308LT_1,
      CONSUMABLES.E309LT_1,
      CONSUMABLES.E2209T_1
    ];
  }
  if (methodId === 'MIG_MAG' || methodId === 'TIG') {
    return [
      CONSUMABLES.ER70S_6,
      CONSUMABLES.ER308L,
      CONSUMABLES.ER309L,
      CONSUMABLES.ER4043,
      CONSUMABLES.ER5356,
      CONSUMABLES.ER2209,
      CONSUMABLES.ERTI_5,
      CONSUMABLES.ERCU_SI
    ];
  }
  return [];
}

export function getDefaultConsumable(methodId, materialId, shieldingId) {
  if (methodId === 'SMAW') {
    if (shieldingId === 'CELLULOSIC_FLUX') return 'E6010_CELLULOSIC';
    if (shieldingId === 'RUTILE_FLUX') return 'E6013_RUTILE';
    if (materialId === 'DUPLEX_SS_2205') return 'E2209';
    if (materialId === 'DISSIMILAR_CS_304' || materialId === 'AUSTENITIC_SS' || materialId === 'FERRITIC_SS_430') return 'E309L';
    return 'E7018_BASIC';
  }
  if (methodId === 'SAW') {
    return 'SAW_BASIC';
  }
  if (methodId === 'FCAW') {
    if (materialId === 'DISSIMILAR_CS_304' || materialId === 'FERRITIC_SS_430') return 'E309LT_1';
    if (materialId === 'AUSTENITIC_SS') return 'E308LT_1';
    if (materialId === 'DUPLEX_SS_2205') return 'E2209T_1';
    if (materialId === 'HIGH_CE_STEEL') return shieldingId === 'RUTILE_FLUX' ? 'E71T_1' : 'E71T_8';
    return shieldingId === 'BASIC_FLUX' ? 'E71T_8' : 'E71T_1';
  }
  if (methodId === 'MIG_MAG' || methodId === 'TIG') {
    const map = {
      AL_2024_T6: 'ER4043',
      STEEL_AL_CLAD: 'ER4043',
      AUSTENITIC_SS: 'ER308L',
      DISSIMILAR_CS_304: 'ER309L',
      FERRITIC_SS_430: 'ER309L',
      DUPLEX_SS_2205: 'ER2209',
      TI_6AL_4V: 'ERTI_5',
      BRASS_CUZN: 'ERCU_SI',
      COLD_WORKED_METAL: 'ERCU_SI',
      ASYM_COLD_WORKED: 'ERCU_SI',
      TUNGSTEN_COPPER: 'ERCU_SI',
      LOW_CARBON_STEEL: 'ER70S_6',
      HIGH_CE_STEEL: 'ER70S_6'
    };
    return map[materialId] || 'ER70S_6';
  }
  return null;
}

export function resolveTungsten(tungstenId, polarityId) {
  const sel = TUNGSTEN_ELECTRODES[tungstenId] ? tungstenId : 'AUTO';
  const isAuto = sel === 'AUTO';
  let effectiveId = sel;
  if (isAuto) {
    effectiveId = polarityId === 'DCEP' ? 'W_40' : polarityId === 'AC' ? 'W_24' : 'W_16';
  }
  const electrode = TUNGSTEN_ELECTRODES[effectiveId] || TUNGSTEN_ELECTRODES.W_16;
  return {
    selectedId: sel,
    effectiveId,
    isAuto,
    diameterMm: electrode.diameterMm,
    tipShape: electrode.tipShape,
    shortName: electrode.shortName,
    name: electrode.name
  };
}

// ============================================================================
// 3. KAYNAK YÖNTEMLERİ (METHODS)
// ============================================================================
export const METHODS = {
  SMAW: {
    id: 'SMAW',
    code: 'SMAW',
    name: 'Örtülü Elektrotlu Ark Kaynağı (SMAW)',
    shortName: 'SMAW (Örtülü)',
    family: 'Elektrik Ark — Harcanan Örtülü Elektrot',
    visualType: 'arc',
    torchStyle: 'stick',
    powerDensityWcm2: 1e4,
    powerDensityLabel: '10⁴ W/cm²',
    thermalEfficiency: 0.80,
    nominalVoltage: 24,
    aspectRatio: 0.58,
    isKeyholeCapable: false,
    isNugget: false,
    hazFactor: 1.15,
    hasSlag: true,
    usesPolarity: true,
    consumableElectrode: true,
    allowedPolarities: ['DCEP', 'DCEN', 'AC'],
    defaultPolarity: 'DCEP',
    allowedShielding: ['BASIC_FLUX', 'RUTILE_FLUX', 'CELLULOSIC_FLUX'],
    defaultShielding: 'BASIC_FLUX',
    currentRange: { min: 60, max: 260, default: 145, step: 5 },
    speedRange: { min: 1.5, max: 10, default: 3.5, step: 0.5 },
    automation: 'Düşük (Manuel — Açık şantiye dostu)',
    description:
      'Dışı kimyasal flaks kaplı çubuk elektrotlarla yapılır. Ekipmanı ucuz ve taşınabilirdir, rüzgarlı açık şantiyede ve tüm pozisyonlarda çalışır; ancak cüruf kırma ve vasıflı operatör gerektirir.'
  },
  TIG: {
    id: 'TIG',
    code: 'TIG / GTAW',
    name: 'TIG / GTAW (Harcanmayan Tungsten Elektrot)',
    shortName: 'TIG (GTAW)',
    family: 'Elektrik Ark — Harcanmayan Elektrot',
    visualType: 'arc',
    torchStyle: 'tig',
    powerDensityWcm2: 3e4,
    powerDensityLabel: '3×10⁴ W/cm²',
    thermalEfficiency: 0.68,
    nominalVoltage: 14,
    aspectRatio: 0.65,
    isKeyholeCapable: false,
    isNugget: false,
    hazFactor: 0.85,
    hasSlag: false,
    usesPolarity: true,
    consumableElectrode: false,
    allowedPolarities: ['DCEN', 'DCEP', 'AC'],
    defaultPolarity: 'DCEN',
    allowedShielding: ['ARGON'],
    defaultShielding: 'ARGON',
    currentRange: { min: 30, max: 260, default: 110, step: 5 },
    speedRange: { min: 1.5, max: 12, default: 4.0, step: 0.5 },
    automation: 'Orta (İnce kesit & hassas kalite)',
    description:
      'Harcanmayan tungsten elektrot (T_erg > 3400°C) ve soygaz (Ar/He) kullanır. İnce saclar, paslanmaz çelik ve reaktif metallerde (Ti, Al, Mg) çok temiz, cürufsuz dikiş verir; biriktirme hızı düşüktür ve DCEP\'de %70 ısı tungstende boşa gider.'
  },
  MIG_MAG: {
    id: 'MIG_MAG',
    code: 'GMAW (MIG/MAG)',
    name: 'Gazaltı Kaynağı (GMAW — MIG / MAG)',
    shortName: 'MIG / MAG',
    family: 'Elektrik Ark — Harcanan Sürekli Tel',
    visualType: 'arc',
    torchStyle: 'mig',
    powerDensityWcm2: 4e4,
    powerDensityLabel: '4×10⁴ W/cm²',
    thermalEfficiency: 0.82,
    nominalVoltage: 22,
    aspectRatio: 0.72,
    isKeyholeCapable: false,
    isNugget: false,
    hazFactor: 0.95,
    hasSlag: false,
    usesPolarity: true,
    consumableElectrode: true,
    allowedPolarities: ['DCEP', 'DCEN'],
    defaultPolarity: 'DCEP',
    allowedShielding: ['ARGON', 'AR_CO2', 'CO2_100'],
    defaultShielding: 'AR_CO2',
    currentRange: { min: 70, max: 350, default: 190, step: 5 },
    speedRange: { min: 2.5, max: 16, default: 7.0, step: 0.5 },
    automation: 'Yüksek (Sürekli tel — Robotik uyumlu)',
    description:
      'Sürekli beslenen harcanan tel elektrot kullanır. Argon ile MIG (Al/Ti için DCEP\'de %70 ısı teli eritip havuza taşır!), CO₂ veya Ar+CO₂ ile MAG (çeliklerde yüksek hız, cürufsuz) olarak çalışır.'
  },
  PAW: {
    id: 'PAW',
    code: 'PAW',
    name: 'Plazma Ark Kaynağı (PAW — Keyhole)',
    shortName: 'PAW (Plazma)',
    family: 'Elektrik Ark — Daraltılmış Harcanmayan W',
    visualType: 'arc',
    torchStyle: 'paw',
    powerDensityWcm2: 1.5e5,
    powerDensityLabel: '3×10⁴ – 3×10⁵ W/cm²',
    thermalEfficiency: 0.72,
    nominalVoltage: 25,
    aspectRatio: 2.4,
    isKeyholeCapable: true,
    isNugget: false,
    hazFactor: 0.52,
    hasSlag: false,
    usesPolarity: true,
    consumableElectrode: false,
    allowedPolarities: ['DCEN', 'AC'],
    defaultPolarity: 'DCEN',
    allowedShielding: ['ARGON'],
    defaultShielding: 'ARGON',
    currentRange: { min: 40, max: 260, default: 130, step: 5 },
    speedRange: { min: 3.0, max: 18, default: 8.5, step: 0.5 },
    automation: 'Yüksek (Hassas boru/levha)',
    description:
      'Su soğutmalı daraltıcı bakır nozul içinde odaklanmış plazma arkı üretir. TIG\'den çok daha yüksek güç yoğunluğu ile keyhole (anahtar deliği) nüfuziyeti, yüksek hız ve dar ITAB sağlar.'
  },
  FCAW: {
    id: 'FCAW',
    code: 'FCAW',
    name: 'Özlü Telli Ark Kaynağı (FCAW)',
    shortName: 'FCAW (Özlü Tel)',
    family: 'Elektrik Ark — İçi Flaks Sürekli Metal Tel',
    visualType: 'arc',
    torchStyle: 'fcaw',
    powerDensityWcm2: 3.5e4,
    powerDensityLabel: '3,5×10⁴ W/cm²',
    thermalEfficiency: 0.83,
    nominalVoltage: 26,
    aspectRatio: 0.76,
    isKeyholeCapable: false,
    isNugget: false,
    hazFactor: 1.05,
    hasSlag: true,
    usesPolarity: true,
    consumableElectrode: true,
    allowedPolarities: ['DCEP', 'DCEN'],
    defaultPolarity: 'DCEP',
    allowedShielding: ['BASIC_FLUX', 'RUTILE_FLUX', 'AR_CO2', 'CO2_100'],
    defaultShielding: 'BASIC_FLUX',
    currentRange: { min: 100, max: 360, default: 210, step: 5 },
    speedRange: { min: 3.0, max: 14, default: 6.5, step: 0.5 },
    automation: 'Yüksek (Yarı/Tam otomatik — Şantiye uyumlu)',
    description:
      'SMAW\'ın flaks koruması ile GMAW\'ın sürekli tel besleme hızını birleştirir: dışı ergiyen metal tüp, içi granül flaks özlüdür. Ağır çelik konstrüksiyonlarda yüksek biriktirme sağlar, cüruf temizliği gerektirir.'
  },
  SAW: {
    id: 'SAW',
    code: 'SAW',
    name: 'Tozaltı Kaynağı (SAW)',
    shortName: 'SAW (Tozaltı)',
    family: 'Elektrik Ark — Granül Flaks Altında Sürekli Tel',
    visualType: 'arc',
    torchStyle: 'saw',
    powerDensityWcm2: 5e4,
    powerDensityLabel: '5×10⁴ W/cm²',
    thermalEfficiency: 0.96,
    nominalVoltage: 30,
    aspectRatio: 0.88,
    isKeyholeCapable: false,
    isNugget: false,
    hazFactor: 1.35,
    hasSlag: true,
    usesPolarity: true,
    consumableElectrode: true,
    allowedPolarities: ['DCEP', 'DCEN', 'AC'],
    defaultPolarity: 'DCEP',
    allowedShielding: ['GRANULAR_FLUX'],
    defaultShielding: 'GRANULAR_FLUX',
    currentRange: { min: 220, max: 600, default: 400, step: 10 },
    speedRange: { min: 3.0, max: 14, default: 7.0, step: 0.5 },
    automation: 'Çok Yüksek (Yalnız Yatay / Basınçlı Kap)',
    description:
      'Ark kuru granül flaks örtüsünün altında yanar: ~%100 biriktirme verimi, sıfır ışık/sıçrama, geri kazanılan toz ve derin nüfuziyet. Yalnız yatay pozisyonda çalışır; YK çelikler ve Al/Mg/Ti (F/Cl/O₂ kontaminasyonu) için uygun değildir.'
  },
  EBW: {
    id: 'EBW',
    code: 'EBW',
    name: 'Elektron Işın Kaynağı (EBW — 20:1 Keyhole)',
    shortName: 'EBW (Elektron)',
    family: 'Yüksek Enerji Yoğunluklu Işın Kaynağı',
    visualType: 'beam',
    torchStyle: 'ebw',
    powerDensityWcm2: 5e7,
    powerDensityLabel: '10⁶ – 10⁸ W/cm²',
    thermalEfficiency: 0.99,
    nominalVoltage: 30,
    aspectRatio: 20.0,
    isKeyholeCapable: true,
    isNugget: false,
    hazFactor: 0.15,
    hasSlag: false,
    usesPolarity: true,
    consumableElectrode: false,
    allowedPolarities: ['DCEN'],
    defaultPolarity: 'DCEN',
    allowedShielding: ['VACUUM'],
    defaultShielding: 'VACUUM',
    currentRange: { min: 50, max: 400, default: 220, step: 10 },
    speedRange: { min: 8.0, max: 40, default: 22.0, step: 1.0 },
    automation: 'Tam Otomatik (Vakum Haznesi + X-Işını Zırhı)',
    description:
      'Vakumda manyetik merceklerle odaklanan elektron demeti %99 verim ve 20:1 iğne gibi keyhole nüfuziyeti sunar. En dar ITAB, yansıtıcılık sorunu yok, kalın Ti ve farklı metaller tek pasoda kaynar; ancak vakum zorunlu ve X-ışını yayar.'
  },
  LBW: {
    id: 'LBW',
    code: 'LBW',
    name: 'Lazer Işın Kaynağı (LBW — Nd:YAG / CO₂)',
    shortName: 'LBW (Lazer)',
    family: 'Yüksek Enerji Yoğunluklu Işın Kaynağı',
    visualType: 'beam',
    torchStyle: 'lbw',
    powerDensityWcm2: 5e6,
    powerDensityLabel: '5×10⁵ – 2×10⁷ W/cm²',
    thermalEfficiency: 0.12,
    nominalVoltage: 28,
    aspectRatio: 12.0,
    isKeyholeCapable: true,
    isNugget: false,
    hazFactor: 0.22,
    hasSlag: false,
    usesPolarity: false,
    consumableElectrode: false,
    allowedPolarities: [],
    defaultPolarity: 'DCEN',
    allowedShielding: ['ARGON', 'NONE', 'VACUUM'],
    defaultShielding: 'ARGON',
    currentRange: { min: 60, max: 400, default: 220, step: 10 },
    speedRange: { min: 8.0, max: 40, default: 20.0, step: 1.0 },
    automation: 'Tam Otomatik (Fiber Optik Robotik)',
    description:
      'Vakum gerektirmeyen ve X-ışını üretmeyen yüksek hızlı keyhole ışın kaynağıdır (ders verimi: %12). Çeliklerde çok dar ITAB ve minimum çarpılma verir; ancak Al ve Cu gibi yüksek serbest elektron yoğunluğuna ve yüksek elektriksel iletkenliğe sahip metaller lazer ışınını yansıtarak verimi çökertir.'
  },
  OAW: {
    id: 'OAW',
    code: 'OFW / OAW',
    name: 'Oksiasetilen Kaynağı (OFW / OAW)',
    shortName: 'Oksiasetilen',
    family: 'Kimyasal Ergitme Kaynağı (C₂H₂ + O₂)',
    visualType: 'flame',
    torchStyle: 'ofw',
    powerDensityWcm2: 5e2,
    powerDensityLabel: '10² – 10³ W/cm²',
    thermalEfficiency: 0.38,
    nominalVoltage: 20,
    aspectRatio: 0.35,
    isKeyholeCapable: false,
    isNugget: false,
    hazFactor: 2.05,
    hasSlag: false,
    usesPolarity: false,
    consumableElectrode: false,
    allowedPolarities: [],
    defaultPolarity: 'DCEN',
    allowedShielding: ['NEUTRAL_FLAME', 'OXIDIZING_FLAME', 'REDUCING_FLAME'],
    defaultShielding: 'NEUTRAL_FLAME',
    currentRange: { min: 60, max: 240, default: 140, step: 5 },
    speedRange: { min: 1.0, max: 6.0, default: 2.5, step: 0.5 },
    automation: 'Yok (Tam Manuel — Düşük tekrarlanabilirlik)',
    description:
      'Asetilen ve saf oksijenin şalomada yanmasıyla (iç alev 2800–3500°C) ergitme yapar. Güç yoğunluğu düşük olduğundan ITAB çok geniştir; ancak alev kimyasıyla pirinçte Cu₂O bariyeri, çelikte redükleyici koruma sağlanabilir. Ti için uygun değildir.'
  },
  RSW: {
    id: 'RSW',
    code: 'RSW',
    name: 'Direnç Punta Kaynağı (RSW — Joule Q=I²Rt)',
    shortName: 'Direnç (RSW)',
    family: 'Direnç Kaynağı — Bindirme Bağlantısı',
    visualType: 'resistance',
    torchStyle: 'rsw',
    powerDensityWcm2: 2e4,
    powerDensityLabel: '~15 kA Darbe (Q = I²Rt)',
    thermalEfficiency: 0.88,
    nominalVoltage: 3.5,
    aspectRatio: 0.48,
    isKeyholeCapable: false,
    isNugget: true,
    hazFactor: 0.35,
    hasSlag: false,
    usesPolarity: false,
    consumableElectrode: false,
    allowedPolarities: [],
    defaultPolarity: 'AC',
    allowedShielding: ['NONE'],
    defaultShielding: 'NONE',
    currentRange: { min: 100, max: 350, default: 250, step: 10 }, // 250 birim ≈ 15.0 kA
    speedRange: { min: 4.0, max: 20.0, default: 12.0, step: 1.0 },
    automation: 'Tam Robotik (Otomotiv ~10.000 punta)',
    description:
      'Su soğutmalı bakır çeneler arasında 5 aşamalı (Başlangıç-Sıkıştırma-Kaynak-Tutma-Bırakma) döngüyle yalnız bindirme ince saclarda iç çekirdek (nugget) oluşturur. Gaz/dolgu gerektirmez; çelik ve paslanmazda mükemmel, Al ve Cu\'da çok zordur.'
  },
  FSW: {
    id: 'FSW',
    code: 'FSW',
    name: 'Sürtünme Karıştırma Kaynağı (FSW — Omuz + Pim)',
    shortName: 'FSW (Sürtünme Karıştırma)',
    family: 'Katı Hal Kaynağı — Mikro Deformasyon (T < T_erg)',
    solidState: true,
    visualType: 'solid_state',
    torchStyle: 'fsw',
    powerDensityWcm2: 8e3,
    powerDensityLabel: 'Katı Hal (T < T_erg • Omuz + Pim)',
    thermalEfficiency: 0.90,
    nominalVoltage: 0,
    aspectRatio: 0.65,
    isKeyholeCapable: false,
    isNugget: false,
    hazFactor: 0.45,
    hasSlag: false,
    usesPolarity: false,
    usesShielding: false,
    usesSlider3: true,
    consumableElectrode: false,
    allowedPolarities: [],
    defaultPolarity: 'DCEN',
    allowedShielding: ['NONE'],
    defaultShielding: 'NONE',
    currentRange: { min: 300, max: 2000, default: 950, step: 50 },
    speedRange: { min: 1.0, max: 12.0, default: 3.5, step: 0.5 },
    preheatRange: { min: 50, max: 120, default: 95, step: 5 },
    controls: {
      current: { label: 'Devir Hızı (ω)', unit: 'RPM', decimals: 0 },
      speed: { label: 'İlerleme Hızı (v)', unit: 'mm/s', decimals: 1 },
      preheat: { label: 'Dalma / Omuz Baskısı', unit: '%', decimals: 0 },
      banner: 'Katı Hal Modu (T < T_erg) — Sıvı havuz, ark, kutuplama, koruyucu gaz ve cüruf yoktur. Isı üretimi devir/ilerleme oranına ve omuz baskısına bağlıdır.'
    },
    automation: 'Yüksek (CNC / Robotik — Alüminyum & Hafif Alaşımlar)',
    description:
      'İki plaka alın birleştirmesinde dönen omuz ve pim (shoulder + pin) takımıyla malzemeyi ergitmeden plastikleştirip mekanik olarak karıştırır. Sıvı havuz olmadığından katılaşma çatlağı ve hidrojen gözeneği oluşmaz; NZ/SZ → TMAZ → HAZ bölgeleriyle karakteristik W sertlik profili verir.'
  },
  EXW: {
    id: 'EXW',
    code: 'EXW / EW',
    name: 'Patlamalı Kaynak (EXW — Bindirme / Dalgalı Ara Yüzey)',
    shortName: 'EXW (Patlamalı)',
    family: 'Katı Hal Kaynağı — Makro Deformasyon (Patlayıcı Şok)',
    solidState: true,
    visualType: 'solid_state',
    torchStyle: 'exw',
    powerDensityWcm2: 1e6,
    powerDensityLabel: 'Katı Hal Şok Jet (T < T_erg)',
    thermalEfficiency: 0.85,
    nominalVoltage: 0,
    aspectRatio: 0.15,
    isKeyholeCapable: false,
    isNugget: false,
    hazFactor: 0.12,
    hasSlag: false,
    usesPolarity: false,
    usesShielding: false,
    usesSlider3: false,
    consumableElectrode: false,
    allowedPolarities: [],
    defaultPolarity: 'DCEN',
    allowedShielding: ['NONE'],
    defaultShielding: 'NONE',
    currentRange: { min: 30, max: 150, default: 85, step: 5 },
    speedRange: { min: 0.5, max: 6.0, default: 2.5, step: 0.5 },
    preheatRange: { min: 0, max: 0, default: 0, step: 1 },
    controls: {
      current: { label: 'Patlama / Çarpışma Enerjisi', unit: '%', decimals: 0 },
      speed: { label: 'Levhalar Arası Mesafe (Stand-off)', unit: 'mm', decimals: 1 },
      preheat: { label: 'Ön Isıtma', unit: '°C', decimals: 0 },
      banner: 'Katı Hal Modu (T < T_erg) — Kontrollü patlayıcı şok dalgası üst levhayı açılı çarptırarak hava ve oksitleri jet halinde dışarı süpürür; ark ve gaz yoktur.'
    },
    automation: 'Özel Saha / Patlatma Alanı (Büyük Kaplama Levhaları)',
    description:
      'Farklı iki metal levhanın bindirme birleştirmesinde kontrollü patlayıcı toz (TNT kadar yıkıcı olmayan) bir uçtan yürüyerek üst levhayı açılı çarptırır; oksit ve gazları dışarı süpürür. İdeal pencerede dalgalı ara yüzey (wavy interface), aşırı enerjide yerel kırılgan IMC cepleri oluşur.'
  },
  FRW: {
    id: 'FRW',
    code: 'FRW / FW',
    name: 'Döner Sürtünme Kaynağı (FRW — Eksenel Mil)',
    shortName: 'FRW (Döner Sürtünme)',
    family: 'Katı Hal Kaynağı — Mikro Deformasyon (Sürtünme + Yığma)',
    solidState: true,
    visualType: 'solid_state',
    torchStyle: 'frw',
    powerDensityWcm2: 1.2e4,
    powerDensityLabel: 'Katı Hal Mil Sürtünme + Yığma',
    thermalEfficiency: 0.92,
    nominalVoltage: 0,
    aspectRatio: 0.5,
    isKeyholeCapable: false,
    isNugget: false,
    hazFactor: 0.28,
    hasSlag: false,
    usesPolarity: false,
    usesShielding: false,
    usesSlider3: false,
    consumableElectrode: false,
    allowedPolarities: [],
    defaultPolarity: 'DCEN',
    allowedShielding: ['NONE'],
    defaultShielding: 'NONE',
    currentRange: { min: 1.0, max: 14.0, default: 5.5, step: 0.5 },
    speedRange: { min: 20, max: 220, default: 110, step: 10 },
    preheatRange: { min: 0, max: 0, default: 0, step: 1 },
    controls: {
      current: { label: 'Sürtünme Süresi (t_s)', unit: 'sn', decimals: 1 },
      speed: { label: 'Eksenel Yığma Basıncı (P_y)', unit: 'MPa', decimals: 0 },
      preheat: { label: 'Ön Isıtma', unit: '°C', decimals: 0 },
      banner: 'Katı Hal Modu (T < T_erg) — İki silindirik mil eksenel temasla dönerek plastikleşir, frenleme anında yığma basıncıyla oksitler çapak (flash) halinde dışarı atılır.'
    },
    automation: 'Yüksek (Otomatik Tezgâh — Mil, Şaft, Boru, Cıvata Başı)',
    description:
      'İki silindirik milin eksenel alın birleştirmesinde dönme sürtünmesiyle arayüzey T_erg altında plastikleştirilir, ardından frenleme ve eksenel yığma basıncıyla (upset pressure) oksitler simetrik çapak (flash) olarak dışarı atılır ve dar ITAB\'lı atomik bağ kurulur.'
  },
  DFW: {
    id: 'DFW',
    code: 'DFW / DW',
    name: 'Difüzyon Kaynağı (DFW — Vakum Fırını)',
    shortName: 'DFW (Difüzyon)',
    family: 'Katı Hal Kaynağı — Çok Az Deformasyon (Atomik Yayınma)',
    solidState: true,
    visualType: 'solid_state',
    torchStyle: 'dfw',
    powerDensityWcm2: 5e2,
    powerDensityLabel: 'Vakum Fırını (~%50–70 T_erg)',
    thermalEfficiency: 0.95,
    nominalVoltage: 0,
    aspectRatio: 0.1,
    isKeyholeCapable: false,
    isNugget: false,
    hazFactor: 0.08,
    hasSlag: false,
    usesPolarity: false,
    usesShielding: false,
    usesSlider3: true,
    consumableElectrode: false,
    allowedPolarities: [],
    defaultPolarity: 'DCEN',
    allowedShielding: ['VACUUM'],
    defaultShielding: 'VACUUM',
    currentRange: { min: 35, max: 95, default: 65, step: 5 },
    speedRange: { min: 2, max: 50, default: 18, step: 2 },
    preheatRange: { min: 5, max: 120, default: 45, step: 5 },
    controls: {
      current: { label: 'Sıcaklık Oranı (T / T_erg)', unit: '% T_erg', decimals: 0 },
      speed: { label: 'Uygulanan Basınç (P)', unit: 'MPa', decimals: 0 },
      preheat: { label: 'Bekleme Süresi (Vakum)', unit: 'dk', decimals: 0 },
      banner: 'Katı Hal Modu (Vakum Fırını, T < T_erg) — Tam otomatik vakum ortamında basınç ve bekleme süresiyle yüzey pürüzleri atomik yayınmayla kapanır; ark ve gaz yoktur.'
    },
    automation: 'Tam Otomatik Kapalı Vakum Fırını (Toz Metalurjisi Mantığı)',
    description:
      'Vakum ortamında, ergime sıcaklığının altında (~%50–70 T_erg), kontrollü basınç ve bekleme süresiyle atomik yayınma (difüzyon) sağlar. Ergime noktası ve ısıl genleşme farkı çok yüksek çiftlerde (ör. W–Cu, metal–seramik) makro deformasyonsuz ve lokal ITAB\'sız bağ kurar.'
  },
  CW: {
    id: 'CW',
    code: 'CW',
    name: 'Soğuk Basınç Kaynağı (CW — Oda Sıcaklığı Plastik Ezilme)',
    shortName: 'CW (Soğuk Basınç)',
    family: 'Katı Hal Kaynağı — Oda Sıcaklığı Plastik Deformasyon (E ≈ 0)',
    solidState: true,
    hideArcControls: true,
    visualType: 'solid_state',
    torchStyle: 'cw',
    powerDensityWcm2: 0,
    powerDensityLabel: 'Dış Isı Yok (T ≈ Oda Sıc. • %50–80 Ezilme)',
    thermalEfficiency: 0,
    nominalVoltage: 0,
    aspectRatio: 0.25,
    isKeyholeCapable: false,
    isNugget: false,
    hazFactor: 0,
    hasSlag: false,
    usesPolarity: false,
    usesShielding: false,
    usesSlider3: true,
    consumableElectrode: false,
    allowedPolarities: [],
    defaultPolarity: 'DCEN',
    allowedShielding: ['NONE'],
    defaultShielding: 'NONE',
    currentRange: { min: 15, max: 90, default: 65, step: 5 },
    speedRange: { min: 50, max: 500, default: 280, step: 10 },
    preheatRange: { min: 20, max: 100, default: 95, step: 5 },
    controls: {
      current: { label: 'Plastik Ezilme Oranı (ε)', unit: '%', decimals: 0 },
      speed: { label: 'Hidrolik Pres Basıncı (P)', unit: 'MPa', decimals: 0 },
      preheat: { label: 'Yüzey Temizliği (Fırçalama)', unit: '%', decimals: 0 },
      banner: 'Katı Hal Modu (Oda Sıcaklığı, E ≈ 0) — Dış ısı, sıvı havuz, ITAB, ark ve gaz yoktur. Yağdan arındırılmış ve tel fırçalanmış sünek metallerde %50–80 plastik ezilmeyle oksit kabuğu kırılıp atomik bağ kurulur.'
    },
    automation: 'Yüksek (Hidrolik Pres / Kalıp — Al–Cu & Sünek Metaller)',
    description:
      'Oda sıcaklığında dış ısı kullanmadan (E ≈ 0) yağdan arındırılmış ve tel fırçalanmış sünek metallerin yüksek plastik ezilme (%50–80) altında preslenmesiyle birleştirilmesidir. Ergime ve ITAB yoktur; kırılgan IMC oluşmadan soğuk pekleşme sertlik pikiyle güçlü atomik bağ kurulur.'
  },
  HPW: {
    id: 'HPW',
    code: 'HPW',
    name: 'Sıcak Basınç Kaynağı (HPW — 0,7–0,85 T_erg Sıcak Yığılma)',
    shortName: 'HPW (Sıcak Basınç)',
    family: 'Katı Hal Kaynağı — Sıcak Pres Yığılma (T_ykr < T < T_erg)',
    solidState: true,
    hideArcControls: true,
    visualType: 'solid_state',
    torchStyle: 'hpw',
    powerDensityWcm2: 4e3,
    powerDensityLabel: '0,70–0,85 T_erg İndüksiyon/Alev + Pres',
    thermalEfficiency: 0.86,
    nominalVoltage: 0,
    aspectRatio: 0.45,
    isKeyholeCapable: false,
    isNugget: false,
    hazFactor: 0.38,
    hasSlag: false,
    usesPolarity: false,
    usesShielding: false,
    usesSlider3: true,
    consumableElectrode: false,
    allowedPolarities: [],
    defaultPolarity: 'DCEN',
    allowedShielding: ['NONE'],
    defaultShielding: 'NONE',
    currentRange: { min: 45, max: 96, default: 78, step: 2 },
    speedRange: { min: 15, max: 180, default: 80, step: 5 },
    preheatRange: { min: 2, max: 30, default: 10, step: 1 },
    controls: {
      current: { label: 'Isıtma Sıcaklığı (T / T_erg)', unit: '% T_erg', decimals: 0 },
      speed: { label: 'Yığılma Basıncı (P_y)', unit: 'MPa', decimals: 0 },
      preheat: { label: 'Presleme Süresi (t_p)', unit: 'sn', decimals: 0 },
      banner: 'Katı Hal Modu (0,70–0,85 T_erg Sıcak Pres) — Parça uçları yeniden kristalleşme sıcaklığı üstüne ısıtılıp hidrolik presle alın alına yığılır (upset); sıvı ergime olmadan dinamik yeniden kristalleşmeyle ince eşeksenli bağ oluşur.'
    },
    automation: 'Yüksek (İndüksiyon / Hidrolik Pres — Çubuk & Boru)',
    description:
      'Parça uçları yeniden kristalleşme sıcaklığının üzerine (0,70–0,85 T_erg) ısıtılıp hidrolik presle alın alına bastırılarak simetrik sıcak yığılma (upset) oluşturulur. Ergime olmadan dinamik yeniden kristalleşme (DRX) ile ince eşeksenli tane yapısı ve yüksek dayanımlı bağ elde edilir.'
  },
  TW: {
    id: 'TW',
    code: 'TW',
    name: 'Alüminotermik / Termit Kaynağı (TW — Fe₂O₃ + 2Al Ekzotermik Döküm)',
    shortName: 'TW (Alüminotermik / Termit)',
    family: 'Kimyasal Ergitme Kaynağı — Ekzotermik Reaksiyon (~2700 °C)',
    solidState: false,
    hideArcControls: true,
    visualType: 'thermit',
    torchStyle: 'tw',
    powerDensityWcm2: 2e3,
    powerDensityLabel: 'Fe₂O₃ + 2Al → 2Fe + Al₂O₃ (~2700 °C)',
    thermalEfficiency: 0.78,
    nominalVoltage: 0,
    aspectRatio: 1.25,
    isKeyholeCapable: false,
    isNugget: false,
    hazFactor: 2.35,
    hasSlag: true,
    usesPolarity: false,
    usesShielding: false,
    usesSlider3: true,
    consumableElectrode: false,
    allowedPolarities: [],
    defaultPolarity: 'DCEN',
    allowedShielding: ['NONE'],
    defaultShielding: 'NONE',
    currentRange: { min: 60, max: 145, default: 100, step: 5 },
    speedRange: { min: 12, max: 44, default: 25, step: 1 },
    preheatRange: { min: 0, max: 1050, default: 900, step: 10 },
    controls: {
      current: { label: 'Termit Şarjı (Fe₂O₃ + 2Al)', unit: '%', decimals: 0 },
      speed: { label: 'Kalıp Döküm Aralığı', unit: 'mm', decimals: 0 },
      preheat: { label: 'Ray Ucu Ön Isıtma (T_ön)', unit: '°C', decimals: 0 },
      banner: 'Kimyasal Ergitme Modu (Elektriksiz Ekzotermik Döküm) — Fe₂O₃ + 2Al → 2Fe + Al₂O₃ + Isı (~2650–2750 °C). Refrakter kum kalıp içinde ray uçları 750–1000 °C\'ye ön ısıtılır (ideal ~850–950 °C); kalıp ve şarj kontrolü belirleyicidir.'
    },
    automation: 'Düşük (Saha / Elektriksiz Demiryolu Ray & Ağır Profil)',
    description:
      'Fe₂O₃ + 2Al → 2Fe + Al₂O₃ + Isı (~2600–2750 °C) ekzotermik tepkimesiyle üretilen sıvı çeliğin refrakter kum kalıba dökülmesiyle yapılır. Elektrik gerektirmez; kaba döküm dendritleri, geniş ITAB ve dış kenarda Ac₁ altı yumuşamış (küreselleşmiş perlit) bant oluşur; ray çeliğinde 750–1000 °C ön ısıtma zorunludur.'
  },
  USW: {
    id: 'USW',
    code: 'USW',
    name: 'Ultrasonik Kaynak (USW — 20–40 kHz Katı Hal Bindirme)',
    shortName: 'USW (Ultrasonik)',
    family: 'Katı Hal Kaynağı — Yüksek Frekanslı Akustik Titreşim (T < T_erg)',
    solidState: true,
    hideArcControls: true,
    visualType: 'solid_state',
    torchStyle: 'usw',
    powerDensityWcm2: 1.8e3,
    powerDensityLabel: '20–40 kHz Sonotrod Titreşimi • T ≈ 130–280 °C (ITAB Yok)',
    thermalEfficiency: 0.90,
    nominalVoltage: 0,
    aspectRatio: 0.2,
    isKeyholeCapable: false,
    isNugget: false,
    hazFactor: 0,
    hasSlag: false,
    usesPolarity: false,
    usesShielding: false,
    usesSlider3: true,
    consumableElectrode: false,
    allowedPolarities: [],
    defaultPolarity: 'DCEN',
    allowedShielding: ['NONE'],
    defaultShielding: 'NONE',
    currentRange: { min: 15, max: 100, default: 68, step: 5 },
    speedRange: { min: 0.4, max: 6.0, default: 2.2, step: 0.2 },
    preheatRange: { min: 0.1, max: 2.4, default: 0.7, step: 0.1 },
    controls: {
      current: { label: 'Titreşim Gücü / Genliği (20–40 kHz)', unit: '%', decimals: 0 },
      speed: { label: 'Sıkıştırma Basıncı (Statik Kuvvet)', unit: 'MPa', decimals: 1 },
      preheat: { label: 'Kaynak Süresi (t_usw)', unit: 'sn', decimals: 1 },
      banner: 'Katı Hal Modu (20–40 kHz Akustik Titreşim, T << T_erg) — Düşük statik sıkıştırma basıncı altında yüksek frekanslı yatay sonotrod titreşimi oksit filmini kırıp ergime, ITAB ve kırılgan intermetalik (IMC) olmadan ince folyo/batarya bağını kurar.'
    },
    automation: 'Çok Yüksek (Otomatik Batarya Tırnağı / İnce Folyo Presi)',
    description:
      'İnce sünek metal folyolar ve heterojen batarya bağlantıları (ör. Al–Cu) için 20–40 kHz yüksek frekanslı yatay sonotrod titreşimi ve düşük statik sıkıştırma basıncıyla ergimesiz, ITAB\'sız (E çok düşük) katı hal bindirme bağı kurar.'
  },
  ESW: {
    id: 'ESW',
    code: 'ESW',
    name: 'Elektrocuruf Kaynağı (ESW — Dikey Tek Paso Cüruf Dirençli Ergitme)',
    shortName: 'ESW (Elektrocuruf)',
    family: 'Cüruf Dirençli Ergitme Kaynağı — Dikey Tek Paso (40–150 mm)',
    solidState: false,
    hideArcControls: true,
    customRig: true,
    visualType: 'electroslag',
    torchStyle: 'esw',
    powerDensityWcm2: 1.5e3,
    powerDensityLabel: 'Joule Cüruf Direnci (~1700–1950 °C • Dikey Tek Paso)',
    thermalEfficiency: 0.88,
    nominalVoltage: 42,
    aspectRatio: 1.6,
    isKeyholeCapable: false,
    isNugget: false,
    hazFactor: 2.9,
    hasSlag: true,
    usesPolarity: false,
    usesShielding: false,
    usesSlider3: true,
    consumableElectrode: true,
    allowedPolarities: [],
    defaultPolarity: 'DCEP',
    allowedShielding: ['GRANULAR_FLUX'],
    defaultShielding: 'GRANULAR_FLUX',
    currentRange: { min: 260, max: 920, default: 560, step: 20 },
    speedRange: { min: 0.2, max: 1.8, default: 0.7, step: 0.1 },
    preheatRange: { min: 20, max: 85, default: 45, step: 5 },
    controls: {
      current: { label: 'Kaynak Akımı (I_esw)', unit: 'A', decimals: 0 },
      speed: { label: 'Dikey Yükselme Hızı (v_dikey)', unit: 'mm/s', decimals: 1 },
      preheat: { label: 'Cüruf Banyosu Derinliği (h_cüruf)', unit: 'mm', decimals: 0 },
      banner: 'Cüruf Dirençli Ergitme Modu (Dikey Tek Paso, 40–150 mm) — Başlangıç arkı söndükten sonra ergimiş iletken cürufun Joule elektrik direnciyle ısınır; su soğutmalı bakır pabuçlar havuzu tutar. Çok yüksek ısı girdisi nedeniyle kaba ITAB tokluğu için PWHT önerilir.'
    },
    automation: 'Çok Yüksek (Mekanize Dikey Kalın Levha Sistemi)',
    description:
      'Çok kalın çelik levhaların (40–150 mm) dikey tek pasoda birleştirilmesi için kullanılır. Başlangıç arkı söndükten sonra ergimiş iletken cürufun elektrik direnciyle ısınır; su soğutmalı bakır pabuçlar havuzu tutar. Çok yüksek ısı girdisi ve yavaş soğuma kaba sütunsal dendritler ve dev taneli ITAB (CGHAZ) doğurur; darbe tokluğu için PWHT gerekir.'
  }
};

// ============================================================================
// 4. KRİTİK MALZEMELER (MATERIALS)
// ============================================================================
export const MATERIALS = {
  HIGH_CE_STEEL: {
    id: 'HIGH_CE_STEEL',
    name: 'Yüksek C_eş (0,62) F+P Allotropik Çelik (Aile C)',
    shortName: 'Yüksek C_eş Çelik (F+P)',
    family: 'C',
    familyLabel: 'Aile C — Allotropik Dönüşüm (HMK ↔ YMK)',
    crystalStructure: 'BCC/FCC',
    baseHardnessHV: 185,
    hazBehavior: 'martensite_peak',
    hazBehaviorLabel: 'Martenzit Sertlik Piki (HMK → HMT)',
    carbonEquivalent: 0.62,
    recommendedPreheatC: 215, // 350 * sqrt(0.62 - 0.25) = 212.9°C
    meltingPointC: 1510,
    thermalConductivityWmK: 45,
    electricalResistanceFactor: 1.05,
    reflectivity: 0.35,
    oxideLayer: {
      formula: 'FeO / Fe₂O₃',
      meltingPointC: 1377,
      tenacious: false,
      intentionalBarrier: false
    },
    colorHex: '#6c7a89',
    risks: ['cold_crack', 'martensite_peak', 'decarburization'],
    description:
      'Ferrit + Perlit ana yapıya ve C_eş = 0,62 (Çok Zayıf kaynaklanabilirlik) değerine sahip allotropik yapı çeliğidir. Ön ısıtmasız hızlı soğumada ITAB (CGHAZ) sert/kırılgan HMT martenzite dönüşerek (~460–530 HV) yukarı sertlik piki yapar; düşük karbonlu E7018 / ER70S-6 dikiş metali (FZ) ise ~195–245 HV ile ITAB\'dan belirgin biçimde yumuşaktır. T_ön = 350√(C_eş−0,25) ≈ 215 °C ön ısıtma ve düşük H₂\'li ortam şarttır.'
  },
  AUSTENITIC_SS: {
    id: 'AUSTENITIC_SS',
    name: 'Östenitik Paslanmaz Çelik (AISI 304/316)',
    shortName: 'Östenitik P.Ç. (304)',
    family: 'SS_AUSTENITIC',
    familyLabel: 'Östenitik P.Ç. (Kararlı YMK — Cr-Ni Anomalisi)',
    crystalStructure: 'FCC',
    baseHardnessHV: 170,
    hazBehavior: 'mild_sensitization',
    hazBehaviorLabel: 'Hafif Tane İrileşmesi & Cr₂₃C₆ Duyarlılaşma Riski',
    carbonEquivalent: null,
    recommendedPreheatC: 0,
    meltingPointC: 1450,
    thermalConductivityWmK: 16,
    electricalResistanceFactor: 1.55, // Düşük ısıl iletkenlik + yüksek direnç → RSW çok iyi!
    reflectivity: 0.55,
    oxideLayer: {
      formula: 'Cr₂O₃',
      meltingPointC: 2435,
      tenacious: false,
      intentionalBarrier: false
    },
    colorHex: '#aeb8c4',
    risks: ['hot_crack', 'sensitization', 'sigma_phase'],
    description:
      'Paslanmaz çelikler içinde en iyi kaynaklanabilirliğe (3 > 1 > 2 > 4) sahiptir. Martenzit oluşturmaz; yüksek ısı girdisinde 1250°C tane sınırı sıcak çatlağı ve 450–850°C Cr₂₃C₆ taneler arası korozyon riski taşır. Normal kaynakta σ (sigma) fazı nadirdir; yalnızca aşırı yüksek ısı girdisi + çok yavaş soğumada veya 600–850°C bandında uzun süreli bekletme/PWHT\'de oluşur. Düşük ısıl iletkenliği nedeniyle direnç kaynağında çok iyidir.'
  },
  AL_2024_T6: {
    id: 'AL_2024_T6',
    name: 'Alüminyum 2024-T6 (Çökelme Sertleşmeli — Aile B)',
    shortName: 'Alüminyum 2024-T6',
    family: 'B',
    familyLabel: 'Aile B — Çökelme Sertleşmeli (Al₂Cu / T6)',
    crystalStructure: 'FCC',
    baseHardnessHV: 137,
    hazBehavior: 'overaging_dip',
    hazBehaviorLabel: 'Çökelti Çözünmesi (Sıcak ITAB) & Kısmi Aşırı Yaşlanma Yumuşaması',
    carbonEquivalent: null,
    recommendedPreheatC: 0,
    meltingPointC: 638,
    thermalConductivityWmK: 150,
    electricalResistanceFactor: 0.25,
    reflectivity: 0.91,
    oxideLayer: {
      formula: 'Al₂O₃',
      meltingPointC: 2050,
      tenacious: true,
      intentionalBarrier: false
    },
    colorHex: '#cfd8e3',
    risks: ['oxide_defect', 'porosity', 'hot_crack', 'overaging_dip', 'laser_reflection'],
    description:
      'Yapay yaşlandırılmış (T6) çökelme sertleşmeli 2xxx serisi (Al–Cu) alaşımdır; ergitme kaynağı en zor ve sıcak çatlamaya en yatkın alüminyum sınıfıdır (havacılıkta FSW tercih edilir). Yüzeydeki 2050°C ergimeli Al₂O₃ için DCEP katodik temizleme şarttır; 660°C\'de H₂ çözünürlüğü ~20× düşerek gözenek üretir; ergime sınırına komşu sıcak ITAB\'da çökelti çözünmesi (solutionized zone), dış/soğuk ITAB\'da kısmi aşırı yaşlanma yumuşaması oluşur ve yüksek serbest elektron yoğunluğu / elektriksel iletkenlik lazer ışınını yansıtır.'
  },
  COLD_WORKED_METAL: {
    id: 'COLD_WORKED_METAL',
    name: 'Soğuk Şekillendirilmiş Metal (%40 P.D. — Aile A)',
    shortName: 'Plastik Deformasyon (%40)',
    family: 'A',
    familyLabel: 'Aile A — Plastik Deformasyonlu (Allotropik Yok)',
    crystalStructure: 'FCC',
    baseHardnessHV: 125,
    hazBehavior: 'recrystallization_softening',
    hazBehaviorLabel: 'Yeniden Kristalleşme & Tane Kabalaşması Yumuşaması',
    carbonEquivalent: null,
    recommendedPreheatC: 0,
    meltingPointC: 960,
    thermalConductivityWmK: 95,
    electricalResistanceFactor: 0.55,
    reflectivity: 0.65,
    oxideLayer: {
      formula: 'İnce Metal Oksit',
      meltingPointC: 1150,
      tenacious: false,
      intentionalBarrier: false
    },
    colorHex: '#b89f82',
    risks: ['haz_softening', 'grain_coarsening'],
    description:
      'Allotropik dönüşüm göstermeyen (%40 soğuk haddelenmiş Cu-Ni/Al-5xxx tipi) pekleşmiş metaldir. Yüksek deformasyon yeniden kristalleşme sıcaklığını (T_ykr = 0,3–0,5·T_erg) düşürür; ITAB\'da aşırı tane kabalaşmasıyla derin sertlik kaybı yaşanır. Düşük ısı girdisi ve hızlı soğutma şarttır.'
  },
  BRASS_CUZN: {
    id: 'BRASS_CUZN',
    name: 'Pirinç (Cu–Zn %70–30 Alaşımı)',
    shortName: 'Pirinç (Cu-Zn)',
    family: 'NON_FERROUS_CUZN',
    familyLabel: 'Bakır-Çinko Alaşımı (Uçucu Zn: 907°C)',
    crystalStructure: 'FCC',
    baseHardnessHV: 115,
    hazBehavior: 'recrystallization_mild',
    hazBehaviorLabel: 'Hafif Tavlama Yumuşaması & Çinkosuzlaşma Riski',
    carbonEquivalent: null,
    recommendedPreheatC: 100,
    meltingPointC: 950,
    thermalConductivityWmK: 120,
    electricalResistanceFactor: 0.30,
    reflectivity: 0.88,
    oxideLayer: {
      formula: 'Cu₂O',
      meltingPointC: 1235,
      tenacious: false,
      intentionalBarrier: true
    },
    colorHex: '#d4af37',
    risks: ['zn_vaporization', 'porosity', 'laser_reflection', 'rsw_poor'],
    description:
      'Bakır (T_erg ≈ 1085°C) ergimeden çinko (T_kayn ≈ 907°C) buharlaşarak zehirli ZnO dumanı ve gözenek oluşturur. Oksigazda kasıtlı oksitleyici alevle yüzeyde ~1235°C ergimeli Cu₂O bariyeri kurulur. Yüksek serbest elektron yoğunluğu ve elektriksel iletkenliği lazer ışınını yansıtır; yüksek ısıl/elektriksel iletkenliği direnç kaynağını çok zorlaştırır.'
  },
  LOW_CARBON_STEEL: {
    id: 'LOW_CARBON_STEEL',
    name: 'Düşük Karbonlu Yapı Çeliği (S235, C_eş = 0,28)',
    shortName: 'Düşük C Çelik (S235)',
    family: 'LOW_C_STEEL',
    familyLabel: 'Alaşımsız Düşük C Çelik (Mükemmel Kaynaklanabilirlik)',
    crystalStructure: 'BCC/FCC',
    baseHardnessHV: 145,
    hazBehavior: 'mild_strengthening',
    hazBehaviorLabel: 'Sağlıklı Hafif Sertleşme (Martenzit Riski Düşük)',
    carbonEquivalent: 0.28,
    recommendedPreheatC: 0,
    meltingPointC: 1520,
    thermalConductivityWmK: 52,
    electricalResistanceFactor: 1.00,
    reflectivity: 0.32,
    oxideLayer: {
      formula: 'FeO',
      meltingPointC: 1377,
      tenacious: false,
      intentionalBarrier: false
    },
    colorHex: '#7f8c9a',
    risks: ['undercut', 'burn_through'],
    description:
      'C_eş < 0,35 ile mükemmel kaynaklanabilirliğe sahiptir. Direnç punta (RSW), tozaltı (SAW), MAG ve lazer kaynağında ön ısıtma gerektirmeden güvenle birleştirilir; ince sacda %100 CO₂ aşırı nüfuziyeti delinmeye yol açabilir.'
  },
  TI_6AL_4V: {
    id: 'TI_6AL_4V',
    name: 'Titanyum Ti–6Al–4V ((α+β)-Ti Alaşımı)',
    shortName: 'Titanyum Ti-6Al-4V',
    family: 'TI_ALPHA_BETA',
    familyLabel: 'Reaktif (α+β)-Ti (~995 °C β-Transus; saf Ti: 882 °C, α\' Martenziti)',
    crystalStructure: 'HCP/BCC',
    baseHardnessHV: 335,
    hazBehavior: 'ti_alpha_prime_peak',
    hazBehaviorLabel: 'α\' Titanyum Martenziti Sertlik Piki (600–700°C Tavlama)',
    carbonEquivalent: null,
    recommendedPreheatC: 0,
    meltingPointC: 1668,
    thermalConductivityWmK: 7,
    electricalResistanceFactor: 1.70,
    reflectivity: 0.50,
    oxideLayer: {
      formula: 'TiO₂',
      meltingPointC: 1843,
      tenacious: true,
      intentionalBarrier: false
    },
    colorHex: '#8d99ae',
    risks: ['oxide_defect', 'porosity', 'alpha_prime_embrittlement'],
    description:
      'Yüksek dayanımlı, ~995 °C β-transus geçiş sıcaklığına sahip (saf Ti: 882 °C) reaktif havacılık alaşımıdır (CP-Ti > α > α+β > β). Atmosferik O₂/N₂/H₂ ve SAW flaksındaki F/Cl bileşiklerine aşırı duyarlıdır; oksigazla kaynaklanamaz. Vakumlu EBW veya saf Ar korumalı TIG/PAW gerektirir; hızlı soğumada gevrek α\' oluşur (600–700°C 1 saat tavlama).'
  },
  DUPLEX_SS_2205: {
    id: 'DUPLEX_SS_2205',
    name: 'Dubleks Paslanmaz Çelik (2205 — %50 δ-Fe + %50 γ-Fe)',
    shortName: 'Dubleks P.Ç. (2205)',
    family: 'SS_DUPLEX',
    familyLabel: 'Dubleks P.Ç. (%50 δ-Ferrit + %50 γ-Östenit — Dar Soğuma Penceresi)',
    crystalStructure: 'BCC+FCC',
    baseHardnessHV: 255,
    hazBehavior: 'duplex_window',
    hazBehaviorLabel: 'Dar Soğuma Penceresi (Aşırı δ-Ferrit ↔ Kırılgan σ Fazı)',
    carbonEquivalent: null,
    recommendedPreheatC: 0,
    meltingPointC: 1440,
    thermalConductivityWmK: 19,
    electricalResistanceFactor: 1.45,
    reflectivity: 0.54,
    oxideLayer: {
      formula: 'Cr₂O₃',
      meltingPointC: 2435,
      tenacious: false,
      intentionalBarrier: false
    },
    colorHex: '#9fb0bf',
    risks: ['cold_crack', 'hot_crack'],
    description:
      'Mekanik dayanımı %50 δ-ferritten, sünekliği %50 γ-östenitten alan en hassas paslanmaz çelik sınıfıdır (3 > 1 > 2 > 4). TWI standardına göre ideal ısı girdisi 0,5–2,5 kJ/mm aralığıdır: <0,5 kJ/mm çok hızlı soğumada aşırı δ-ferrit gevrekliğine, >2,5 kJ/mm çok yavaş soğumada ise 560–980°C kırılgan σ (sigma) fazı / intermetalik çökelmesine yol açar.'
  },
  FERRITIC_SS_430: {
    id: 'FERRITIC_SS_430',
    name: 'Ferritik Paslanmaz Çelik (AISI 430 — %17 Cr)',
    shortName: 'Ferritik P.Ç. (430)',
    family: 'SS_FERRITIC',
    familyLabel: 'Ferritik P.Ç. (İri Ferrit Tanesi + Kısmi Tane Sınırı Martenziti)',
    crystalStructure: 'BCC',
    baseHardnessHV: 165,
    hazBehavior: 'ferritic_grain_growth',
    hazBehaviorLabel: 'İri Ferrit Tane Büyümesi & Tane Sınırı Martenziti Gevrekliği',
    carbonEquivalent: null,
    recommendedPreheatC: 0,
    meltingPointC: 1495,
    thermalConductivityWmK: 26,
    electricalResistanceFactor: 1.30,
    reflectivity: 0.52,
    oxideLayer: {
      formula: 'Cr₂O₃',
      meltingPointC: 2435,
      tenacious: false,
      intentionalBarrier: false
    },
    colorHex: '#94a1ad',
    risks: ['cold_crack', 'hot_crack'],
    description:
      'Tam (hacimsel) allotropik dönüşüm göstermeyen HMK (%17 Cr) ferritik paslanmaz çeliktir; yüksek ısı girdisinde aşırı büyüyen ferrit taneleri ısıl işlemle inceltilemez. Ayrıca yüksek sıcaklıktaki ITAB\'da tane sınırlarında kısmi östenit oluşup hızlı soğumada gevrek tane sınırı martenziti (grain-boundary martensite) meydana gelebilir. Çözüm: düşük ısı girdisi, saf Ar/He koruması ve TiN/TiC veya Nb(C,N) stabilizasyonudur.'
  },
  ASYM_COLD_WORKED: {
    id: 'ASYM_COLD_WORKED',
    name: 'Asimetrik Plastik Deformasyonlu Metal (%30 Sol vs. %45 Sağ)',
    shortName: 'Asimetrik P.D. (%30 vs %45)',
    family: 'A_ASYM',
    familyLabel: 'Aile A (Asimetrik) — %30 Sol vs. %45 Sağ Soğuk Deformasyon',
    crystalStructure: 'FCC',
    baseHardnessHV: 128,
    isAsymmetric: true,
    leftBaseHV: 118,
    rightBaseHV: 138,
    leftLabel: 'SOL (%30 P.D.)',
    rightLabel: 'SAĞ (%45 P.D.)',
    hazBehavior: 'asymmetric_recrystallization',
    hazBehaviorLabel: 'Asimetrik ITAB Yumuşaması (%45 Sağda Daha Geniş & Derin Çukur)',
    carbonEquivalent: null,
    recommendedPreheatC: 0,
    meltingPointC: 960,
    thermalConductivityWmK: 95,
    electricalResistanceFactor: 0.55,
    reflectivity: 0.65,
    oxideLayer: {
      formula: 'İnce Metal Oksit',
      meltingPointC: 1150,
      tenacious: false,
      intentionalBarrier: false
    },
    colorHex: '#c2a47e',
    secondaryColorHex: '#a68b67',
    risks: ['undercut'],
    description:
      'Allotropik dönüşüm göstermeyen aynı metalin iki farklı deformasyon oranlı (%30 Sol vs. %45 Sağ) birleştirmesidir. %45 deformasyonlu sağ tarafta baz sertlik daha yüksek fakat T_ykr daha düşük olduğundan aynı kaynak ısısı sağ ITAB\'da daha geniş ve daha derin yumuşama çukuru (kopma bölgesi) oluşturur.'
  },
  DISSIMILAR_CS_304: {
    id: 'DISSIMILAR_CS_304',
    name: 'Farklı Metal Çifti (Karbon Çeliği + AISI 304)',
    shortName: 'Karbon Çeliği + AISI 304',
    family: 'DISSIMILAR_CS_SS',
    familyLabel: 'Heterojen Çift (Karbon Çeliği Sol + AISI 304 Sağ — Schaeffler–Bystram)',
    crystalStructure: 'BCC/FCC',
    baseHardnessHV: 165,
    isAsymmetric: true,
    isDissimilar: true,
    leftBaseHV: 155,
    rightBaseHV: 175,
    leftLabel: 'SOL (Karbon Çeliği)',
    rightLabel: 'SAĞ (AISI 304)',
    hazBehavior: 'dissimilar_dilution',
    hazBehaviorLabel: 'Seyrelme & Schaeffler–Bystram Martenzit Riski',
    carbonEquivalent: 0.42,
    recommendedPreheatC: 80,
    meltingPointC: 1485,
    thermalConductivityWmK: 34,
    electricalResistanceFactor: 1.28,
    reflectivity: 0.44,
    oxideLayer: {
      formula: 'FeO / Cr₂O₃',
      meltingPointC: 1900,
      tenacious: false,
      intentionalBarrier: false
    },
    colorHex: '#687482',
    secondaryColorHex: '#d6dce3',
    risks: ['cold_crack', 'hot_crack'],
    description:
      'Karbon çeliği (Sol) ile östenitik AISI 304 paslanmaz çeliğin (Sağ) heterojen birleştirmesidir. Yüksek seyrelme (%D > %35) kaynak havuzundaki Cr/Ni oranını düşürüp bileşimi Schaeffler–Bystram diyagramında kırılgan martenzit bölgesine iter; düşük seyrelmeli dolgu kontrollü kaynak (309L stratejisi) şarttır.'
  },
  STEEL_AL_CLAD: {
    id: 'STEEL_AL_CLAD',
    name: 'Çelik + Alüminyum Çifti (EXW Geçiş Levhası)',
    shortName: 'Çelik + Alüminyum',
    family: 'DISSIMILAR_FE_AL',
    familyLabel: 'Heterojen Çift (Çelik Alt + Alüminyum Üst — Kırılgan Fe–Al IMC Riski)',
    crystalStructure: 'BCC/FCC',
    baseHardnessHV: 140,
    isAsymmetric: true,
    isDissimilar: true,
    leftBaseHV: 165,
    rightBaseHV: 110,
    leftLabel: 'ALT / SOL (Çelik)',
    rightLabel: 'ÜST / SAĞ (Alüminyum)',
    hazBehavior: 'solid_state_bimetal',
    hazBehaviorLabel: 'Çelik–Al Ara Yüzey (Dalgalı Bağ ↔ Kırılgan Fe–Al IMC)',
    carbonEquivalent: null,
    recommendedPreheatC: 0,
    meltingPointC: 660,
    thermalConductivityWmK: 110,
    electricalResistanceFactor: 0.55,
    reflectivity: 0.72,
    oxideLayer: {
      formula: 'FeO / Al₂O₃',
      meltingPointC: 2050,
      tenacious: true,
      intentionalBarrier: false
    },
    colorHex: '#5e6a77',
    secondaryColorHex: '#d6dfe9',
    risks: ['exw_imc_pockets', 'exw_weak_bond', 'oxide_defect'],
    description:
      'Karbon çeliği (T_erg ≈ 1520°C) ile alüminyumun (T_erg ≈ 660°C) geçiş levhası çiftidir. Ergitme kaynaklarında sıvı karışım kırılgan Fe–Al intermetalik (IMC) fazlar oluşturup anında çatlar; katı hal Patlamalı Kaynak (EXW) ile dalgalı ara yüzey (wavy interface) kurularak güvenle birleştirilir.'
  },
  TUNGSTEN_COPPER: {
    id: 'TUNGSTEN_COPPER',
    name: 'Tungsten–Bakır Çifti (W–Cu — Yüksek Sıcaklık)',
    shortName: 'Tungsten–Bakır (W–Cu)',
    family: 'DISSIMILAR_W_CU',
    familyLabel: 'Refrakter + İletken Çift (W: 3422°C vs. Cu: 1085°C — Çözünürlük Yok)',
    crystalStructure: 'BCC/FCC',
    baseHardnessHV: 230,
    isAsymmetric: true,
    isDissimilar: true,
    leftBaseHV: 360,
    rightBaseHV: 95,
    leftLabel: 'ALT / SOL (Tungsten W)',
    rightLabel: 'ÜST / SAĞ (Bakır Cu)',
    hazBehavior: 'solid_state_diffusion',
    hazBehaviorLabel: 'W–Cu Vakum Difüzyon Geçişi (360 HV ↔ 95 HV)',
    carbonEquivalent: null,
    recommendedPreheatC: 0,
    meltingPointC: 1085,
    thermalConductivityWmK: 260,
    electricalResistanceFactor: 0.22,
    reflectivity: 0.90,
    oxideLayer: {
      formula: 'WO₃ / Cu₂O',
      meltingPointC: 1473,
      tenacious: false,
      intentionalBarrier: false
    },
    colorHex: '#4a525e',
    secondaryColorHex: '#c87742',
    risks: ['dfw_microvoids', 'dfw_grain_growth', 'lack_of_fusion'],
    description:
      'Tungsten (3422°C, çok düşük ısıl genleşme) ile Bakır (1085°C, kaynama 2562°C, yüksek iletkenlik) sıvı halde karışmaz ve ergitme kaynağında bakır buharlaşırken ısıl gerilme çatlağı oluşur. Vakum altında ergime sıcaklığı altında (~%50–70 T_erg) Difüzyon Kaynağı (DFW) ile atomik yayınmayla birleştirilir.'
  }
};

// ============================================================================
// 4B. ORTAK SCHAEFFLER–BYSTRAM SINIFLANDIRMA & SEYRELME MOTORU (TEK KAYNAK)
// ============================================================================
export const SCHAEFFLER_FERROUS_MATERIALS = new Set([
  'LOW_CARBON_STEEL',
  'HIGH_CE_STEEL',
  'AUSTENITIC_SS',
  'DUPLEX_SS_2205',
  'FERRITIC_SS_430',
  'DISSIMILAR_CS_304'
]);

export const SCHAEFFLER_BASE_EQUIVALENTS = {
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

export const SCHAEFFLER_FILLER_EQUIVALENTS = {
  ER309L: { short: 'ER309L (23Cr-13Ni)', crEq: 23.8, niEq: 13.4, isStainless: true },
  E309L: { short: 'E309L (23Cr-13Ni)', crEq: 23.8, niEq: 13.4, isStainless: true },
  E309LT_1: { short: 'E309LT-1 Özlü (23Cr-13Ni)', crEq: 23.6, niEq: 13.2, isStainless: true },
  ER308L: { short: 'ER308L (19.5Cr-10Ni)', crEq: 19.8, niEq: 10.5, isStainless: true },
  E308LT_1: { short: 'E308LT-1 Özlü (19.5Cr-10Ni)', crEq: 19.6, niEq: 10.4, isStainless: true },
  ER2209: { short: 'ER2209 (22.5Cr-9Ni-3Mo)', crEq: 25.8, niEq: 10.2, isStainless: true },
  E2209: { short: 'E2209 (22.5Cr-9Ni-3Mo)', crEq: 25.8, niEq: 10.2, isStainless: true },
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

export const SCHAEFFLER_LINES = {
  aAmStart: [0, 21.5],
  aAmEnd: [15.2, 9.6],
  f0End: [26.0, 20.1],
  f5Start: [16.6, 9.4],
  f5End: [27.5, 19.2],
  f10Start: [18.0, 9.1],
  f10End: [29.2, 18.7],
  f100Start: [19.2, 5.2],
  f100End: [32.0, 15.0],
  amfLeft: [12.2, 6.8],
  amfTop: [15.2, 9.6],
  amfRight: [19.2, 5.2],
  mStart: [0, 13.0],
  mEnd: [16.5, 0],
  mfRightEnd: [19.8, 0]
};

function lineY(p0, p1, x) {
  return p0[1] + ((p1[1] - p0[1]) / (p1[0] - p0[0])) * (x - p0[0]);
}

/**
 * Verilen (Cr_eş, Ni_eş) koordinatının Schaeffler–Bystram diyagramındaki faz bölgesini
 * poligon sınırlarıyla %100 aynı doğrusal denklemlerden sınıflandırır.
 */
export function classifySchaefflerPoint(crEq, niEq) {
  const L = SCHAEFFLER_LINES;
  const niAusteniteMartensite = lineY(L.aAmStart, L.aAmEnd, crEq);
  const niZeroFerrite = lineY(L.aAmEnd, L.f0End, crEq);
  const ni5Ferrite = lineY(L.f5Start, L.f5End, crEq);
  const ni10Ferrite = lineY(L.f10Start, L.f10End, crEq);
  const niFullFerrite = lineY(L.f100Start, L.f100End, crEq);
  const niTripleUpper = lineY(L.amfTop, L.amfRight, crEq);
  const niTripleLeft = lineY(L.amfLeft, L.amfTop, crEq);
  const niTripleBottom = lineY(L.amfLeft, L.amfRight, crEq);
  const niPureMartensite = crEq <= L.amfLeft[0]
    ? lineY(L.mStart, L.amfLeft, crEq)
    : lineY(L.amfLeft, L.mEnd, crEq);

  if (crEq < L.aAmEnd[0]) {
    if (niEq >= niAusteniteMartensite) {
      return {
        code: 'A',
        zone: 'Saf Östenit (A — %0 δ-Ferrit)',
        ferritePct: 0,
        riskLevel: 'warn',
        riskText: 'Tam östenitik katılaşma (%0 δ-F): S/P safsızlıklarıyla düşük ergimeli tane sınırı filmi ve sıcak çatlak riski taşır.'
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
    if (crEq >= L.amfLeft[0] && niEq <= niTripleLeft && niEq >= niTripleBottom) {
      return {
        code: 'AMF',
        zone: 'Östenit + Martenzit + Ferrit (A+M+F)',
        ferritePct: 4,
        riskLevel: 'critical',
        riskText: 'Kısmi martenzit oluşumu nedeniyle füzyon sınırında gevrekleşme ve soğuk çatlak riski mevcuttur.'
      };
    }
    if (crEq >= L.amfLeft[0] && niEq < niTripleBottom) {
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
      zone: 'Östenit + Martenzit (A+M — Gevrek Geçiş)',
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

  if (crEq <= L.amfRight[0] && niEq < niTripleUpper) {
    if (niEq >= Math.max(0, niTripleBottom)) {
      return {
        code: 'AMF',
        zone: 'Östenit + Martenzit + Ferrit (A+M+F)',
        ferritePct: 6,
        riskLevel: 'critical',
        riskText: 'Geçiş üçgeni: Dikişte kısmi martenzit oluşumu ve soğuk çatlak tehlikesi!'
      };
    }
    if (niEq < lineY(L.amfLeft, L.mEnd, crEq)) {
      return {
        code: 'M',
        zone: 'Martenzit (M — Sert & Gevrek)',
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
    if (crEq < L.mfRightEnd[0] && niEq < lineY(L.f100Start, L.mfRightEnd, crEq)) {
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
      riskText: 'Kısmi tane sınırı östenit/martenzit eğilimli HMK ferritik bölge: Yüksek ısıda iri tane büyümesi ve gevreklik.'
    };
  }

  // A + F bölgesi (niFullFerrite < niEq < niZeroFerrite) — Martenzit kelimesi KULLANILMAZ
  if (niEq <= ni5Ferrite && niEq >= ni10Ferrite) {
    const fEst = round(5 + ((ni5Ferrite - niEq) / Math.max(0.2, ni5Ferrite - ni10Ferrite)) * 5, 1);
    return {
      code: 'AF_SAFE',
      zone: `Östenit + %${fEst} δ-Ferrit (A+F — Güvenli Pencere)`,
      ferritePct: fEst,
      riskLevel: 'ok',
      riskText: 'İdeal paslanmaz dikiş penceresi (A+F, %5–10 δ-Ferrit): P/S safsızlıklarını çözerek sıcak çatlağı önler ve gevrek faz oluşumundan uzak kalır.'
    };
  }

  if (niEq > ni5Ferrite) {
    const fEst = round(clamp(((niZeroFerrite - niEq) / Math.max(0.2, niZeroFerrite - ni5Ferrite)) * 5, 0.5, 4.9), 1);
    return {
      code: 'AF_LOW',
      zone: `Östenit + ~%${fEst} δ-Ferrit (A+F — Düşük Ferrit)`,
      ferritePct: fEst,
      riskLevel: 'ok',
      riskText: `Östenit + ~%${fEst} δ-ferrit (A+F) bölgesinde: Yüksek seyrelmede δ-ferrit güvenli %5–10 penceresinin altına inmiştir; sıcak çatlak payı azalır ancak yapı östenit + ferrittir.`
    };
  }

  const span = Math.max(0.4, ni10Ferrite - niFullFerrite);
  const fEst = round(clamp(10 + ((ni10Ferrite - niEq) / span) * 85, 10.5, 95), 0);
  const isDuplexIdeal = fEst >= 35 && fEst <= 65;
  return {
    code: isDuplexIdeal ? 'AF_DUPLEX' : 'AF_HIGH',
    zone: isDuplexIdeal
      ? `Dubleks Östenit + ~%${fEst} δ-Ferrit (A+F)`
      : `Östenit + ~%${fEst} δ-Ferrit (A+F — Yüksek Ferrit)`,
    ferritePct: fEst,
    riskLevel: fEst > 70 ? 'warn' : 'ok',
    riskText: isDuplexIdeal
      ? 'Dubleks 2205 dengeli A+F faz bölgesi; aşırı yüksek ısı girdisinde (>2.5 kJ/mm) σ (sigma) fazı çökelmesine dikkat edilmelidir.'
      : fEst > 30
      ? 'Yüksek δ-ferritli A+F oranı: >2.5 kJ/mm veya uzun süreli 560–980 °C bekletmede kırılgan σ fazı riski artar.'
      : 'Tampon tel / orta δ-ferritli östenitik A+F bölge; seyrelmeye karşı güvenli rezerv sağlar.'
  };
}

/**
 * Verilen parametre/değerlendirme için Schaeffler–Bystram karışım noktasını ve faz etiketini
 * tek kaynak üzerinden hesaplar.
 */
export function computeSchaefflerAnalysis({
  materialId,
  methodId,
  consumableId,
  shieldingId,
  dilutionPct,
  heatInputKjMm = 0.8,
  isSolidState = false
}) {
  const mat = MATERIALS[materialId];
  if (!SCHAEFFLER_FERROUS_MATERIALS.has(materialId)) {
    return {
      applicable: false,
      materialName: mat ? mat.name : materialId,
      notice:
        `Schaeffler–Bystram diyagramı yalnızca Fe–Cr–Ni esaslı çelik ve paslanmaz çelik sistemlerine özgüdür. ` +
        `Seçili malzeme (${mat ? mat.shortName : materialId}) için yaşlanma, yeniden kristalleşme veya katı hal termal çevrimini "2. CCT / Δt₈/₅ & PWHT" sekmesinden inceleyiniz.`
    };
  }
  if (methodId === 'CW' || methodId === 'HPW' || methodId === 'USW') {
    return {
      applicable: false,
      materialName: mat ? mat.name : materialId,
      notice:
        `${methodId} katı hal basınç kaynağı olduğundan sıvı ergime havuzu ve alaşım seyrelmesi (%D) oluşmaz. ` +
        `Sıcaklık/dönüşüm davranışını "2. CCT / Δt₈/₅ & PWHT" sekmesinden inceleyebilirsiniz.`
    };
  }

  const baseInfo = SCHAEFFLER_BASE_EQUIVALENTS[materialId];
  const filler = methodId === 'TW'
    ? { short: 'Termit Sıvı Fe (Fe₂O₃+2Al)', crEq: 0.7, niEq: 4.2, isStainless: false }
    : methodId === 'ESW'
    ? { short: 'ESW Elektrot Teli (S2Mo / EM12K)', crEq: 1.0, niEq: 3.8, isStainless: false }
    : (consumableId && SCHAEFFLER_FILLER_EQUIVALENTS[consumableId] ? SCHAEFFLER_FILLER_EQUIVALENTS[consumableId] : null);
  const consObj = consumableId ? CONSUMABLES[consumableId] : null;
  const hasIncompatibleNonFerrousFiller = Boolean(
    consObj && (consObj.kind === 'filler_wire' || consObj.kind === 'smaw_electrode') && !filler
  );

  const methodNominalD = {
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
  let effDil = dilutionPct;
  if (!Number.isFinite(effDil)) {
    if (isSolidState || !filler) effDil = 100;
    else {
      const baseD = methodNominalD[methodId] ?? 30;
      const heatAdj = clamp((heatInputKjMm - 0.85) * 12, -6, 18);
      effDil = round(clamp(baseD + heatAdj, 15, 85), 1);
    }
  }
  const dFrac = clamp(effDil / 100, 0, 1);

  let baseMix;
  if (baseInfo.isDissimilar) {
    const csShare = effDil > 36 ? 0.68 : effDil > 31 ? 0.60 : 0.50;
    const co2CarbonBoost = shieldingId === 'CO2_100' ? 1.2 : 0;
    baseMix = {
      label: `Ana Metal Karışımı (%${Math.round(csShare * 100)} CS + %${Math.round((1 - csShare) * 100)} 304)`,
      short: 'AM Karışım',
      crEq: round(baseInfo.a.crEq * csShare + baseInfo.b.crEq * (1 - csShare), 2),
      niEq: round(baseInfo.a.niEq * csShare + baseInfo.b.niEq * (1 - csShare) + co2CarbonBoost, 2)
    };
  } else {
    baseMix = { ...baseInfo.a };
  }

  const weldPoint = filler && !isSolidState
    ? {
        crEq: round(baseMix.crEq * dFrac + filler.crEq * (1 - dFrac), 2),
        niEq: round(baseMix.niEq * dFrac + filler.niEq * (1 - dFrac), 2)
      }
    : { crEq: baseMix.crEq, niEq: baseMix.niEq };

  let phase = classifySchaefflerPoint(weldPoint.crEq, weldPoint.niEq);
  if (hasIncompatibleNonFerrousFiller) {
    phase = {
      code: 'IMC_ERR',
      zone: `Uyumsuz Demir Dışı Sarf (${consObj.shortName}) — Kırılgan İntermetalik!`,
      ferritePct: 0,
      riskLevel: 'critical',
      riskText: `Çelik/paslanmaz kaynağında ${consObj.shortName} kullanılması Fe–Al / Fe–Ti / Fe–Cu kırılgan fazları ve sıcak çatlak üretir.`
    };
  }

  return {
    applicable: true,
    materialId,
    materialName: mat ? mat.shortName : materialId,
    isDissimilar: baseInfo.isDissimilar,
    baseA: baseInfo.a,
    baseB: baseInfo.b || null,
    baseMix,
    filler: !isSolidState ? filler : null,
    isAutogenous: Boolean(isSolidState || !filler),
    dilutionPct: isSolidState || !filler ? 100 : effDil,
    weldPoint,
    phase
  };
}

// ============================================================================
// 5. KAYNAK DEĞERLENDİRME MOTORU — evaluateWeld(params)
// ============================================================================
function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function round(val, digits = 2) {
  const f = Math.pow(10, digits);
  return Math.round(val * f) / f;
}

function applyPwhtToEvaluation({
  pwhtId,
  material,
  hardnessProfile,
  baseHV,
  leftBaseHV,
  rightBaseHV,
  defects,
  defectCodes,
  addDefect,
  annotationText
}) {
  const pwht = PWHT_OPTIONS[pwhtId] || PWHT_OPTIONS.NONE;
  let peakHV = -Infinity;
  let minHV = Infinity;
  let peakDistanceMm = 0;
  let minDistanceMm = 0;
  for (const pt of hardnessProfile) {
    if (pt.hardnessHV > peakHV) { peakHV = pt.hardnessHV; peakDistanceMm = pt.distanceMm; }
    if (pt.hardnessHV < minHV) { minHV = pt.hardnessHV; minDistanceMm = pt.distanceMm; }
  }
  if (!Number.isFinite(peakHV)) peakHV = baseHV;
  if (!Number.isFinite(minHV)) minHV = baseHV;

  const asWeldedPeakHV = peakHV;
  const asWeldedMinHV = minHV;
  let note = '';
  let effectType = 'none';

  if (pwht.id === 'TEMPER_650') {
    if (material.id === 'HIGH_CE_STEEL') {
      effectType = 'tempered_martensite';
      for (const pt of hardnessProfile) {
        const ref = baseHV + 34;
        if (pt.hardnessHV > ref) {
          pt.hardnessHV = round(ref + (pt.hardnessHV - ref) * 0.36, 1);
          if (pt.zone === 'HAZ') pt.subzone = 'Temperlenmiş Martenzit ITAB (650°C PWHT)';
          else if (pt.zone === 'FZ') pt.subzone = 'Menevişlenmiş Kaynak Metali (650°C PWHT)';
        }
      }
      // Yalnızca uyarı düzeyindeki kalıntı H2/gerilme riskini giderir; kaynak sırasında oluşmuş kritik çatlağı kapatamaz
      for (let i = defects.length - 1; i >= 0; i--) {
        if (defects[i].code === 'cold_crack' && defects[i].severity === 'warning') {
          defects.splice(i, 1);
          defectCodes.delete('cold_crack');
        }
      }
      note = `650 °C (Ac₁ altı) menevişleme / gerilim giderme kırılgan iğnesel martenziti temperlenmiş martenzite (ferrit + Fe₃C) dönüştürerek pik sertliği düşürdü ve kalıntı gerilmeyi azalttı (kaba östenit/döküm tanelerini inceltmez).`;
    } else if (material.id === 'TI_6AL_4V') {
      effectType = 'ti_stress_relief';
      for (const pt of hardnessProfile) {
        const ref = baseHV + 24;
        if (pt.hardnessHV > ref) {
          pt.hardnessHV = round(ref + (pt.hardnessHV - ref) * 0.45, 1);
        }
      }
      note = `650 °C gerilim giderme tavlaması α' titanyum martenzitinin gevrekliğini azaltıp tokluğu artırdı.`;
    } else if (material.id === 'LOW_CARBON_STEEL') {
      effectType = 'stress_relief';
      for (const pt of hardnessProfile) {
        const ref = baseHV + 16;
        if (pt.hardnessHV > ref) {
          pt.hardnessHV = round(ref + (pt.hardnessHV - ref) * 0.58, 1);
        }
      }
      note = `650 °C (Ac₁ altı) gerilim giderme / menevişleme kalıntı kaynak gerilmelerini düşürdü ve sertliği hafifçe dengeledi; ancak kaba döküm veya dev CGHAZ tanelerini inceltmez.`;
    } else if (material.id === 'FERRITIC_SS_430') {
      effectType = 'ferritic_irreversible';
      addDefect(
        'pwht_ineffective',
        'PWHT Etkisiz — Ferritik AISI 430 İri Taneleri İnceltilemez!',
        'warning',
        'Ferritik AISI 430 tam (hacimsel) α↔γ faz dönüşümü geçirmediği için 650 °C ısıl işlem kabalaşmış iri ferrit ITAB tanelerini kesinlikle inceltemez; yüksek ısıda oluşan tane sınırı martenziti temperlense de kaba tane gevrekliği sürer.'
      );
      note = `AISI 430'da tam α↔γ dönüşümü olmadığından 650 °C gerilim giderme/menevişleme iri ferrit tanelerini inceltemedi; kaba tane gevrekliği sürüyor!`;
    } else if (material.id === 'AUSTENITIC_SS') {
      effectType = 'sensitization_hazard';
      addDefect(
        'sensitization',
        '650 °C PWHT Tuzağı — Yoğun Cr₂₃C₆ Duyarlılaşması (AISI 304)',
        'critical',
        '650 °C fırın bekletmesi AISI 304\'ü tam 450–850 °C duyarlılaşma göbeğinde tutarak tane sınırlarında yoğun Cr₂₃C₆ karbür ağı çökeltir ve taneler arası korozyona yol açar!'
      );
      addDefect(
        'sigma_phase',
        '650 °C Uzun Süreli PWHT — AISI 304 σ (Sigma) Fazı Riski',
        'warning',
        'Normal kaynak soğumasında nadir olan σ (sigma) fazı, 600–850 °C bandında uzun süreli fırın bekletmesi/PWHT uygulandığında çökelerek sünekliği ve tokluğu düşürür.'
      );
      note = `Hatalı PWHT: 650 °C uzun süreli bekletme AISI 304'te Cr₂₃C₆ duyarlılaşması ve σ fazı riski yarattı!`;
    } else if (material.id === 'DUPLEX_SS_2205') {
      effectType = 'sigma_hazard';
      for (const pt of hardnessProfile) {
        if (pt.zone !== 'BM') pt.hardnessHV = round(pt.hardnessHV + 55, 1);
      }
      addDefect(
        'sigma_phase',
        '650 °C PWHT Tuzağı — Kırılgan σ (Sigma) Fazı Çökelmesi (2205)',
        'critical',
        '650 °C tavlama Dubleks 2205\'te 560–980 °C kırılgan intermetalik σ (sigma) fazı çökelmesini hızlandırarak darbe tokluğunu çökertir!'
      );
      note = `Hatalı PWHT: 650 °C Dubleks 2205'te kırılgan σ fazı çökeltti!`;
    } else if (material.id === 'DISSIMILAR_CS_304') {
      effectType = 'dissimilar_compromise';
      for (const pt of hardnessProfile) {
        if (pt.distanceMm <= 0 && pt.hardnessHV > 205) {
          pt.hardnessHV = round(205 + (pt.hardnessHV - 205) * 0.48, 1);
        }
      }
      addDefect(
        'sensitization',
        '650 °C PWHT — CS→304 Karbon Göçü & Cr₂₃C₆ Duyarlılaşması',
        'warning',
        '650 °C ısıl işlem karbon çeliği ITAB martenzitini yumuşatır ancak ara yüzeyde karbon göçünü ve AISI 304 tarafında Cr₂₃C₆ duyarlılaşmasını tetikler.'
      );
      note = `650 °C PWHT sol (CS) sertliğini düşürdü fakat sağ (304) tarafında Cr₂₃C₆ duyarlılaşma riski doğurdu.`;
    } else if (material.id === 'AL_2024_T6') {
      effectType = 'overtemp_melt';
      addDefect(
        'hot_crack',
        '650 °C PWHT Hatası — Al 2024-T6 Ergime / Yanma!',
        'critical',
        'Al 2024-T6 alaşımının katılaşma/ergime sınırı 502–638 °C\'dir; 650 °C çelik menevişleme fırını alüminyum parçayı ergitip tahrip eder! T6 Yeniden Yaşlandırma seçilmelidir.'
      );
      note = `Kritik Hata: 650 °C Al 2024-T6'nın ergime sınırını aştı!`;
    } else if (material.id === 'COLD_WORKED_METAL' || material.id === 'ASYM_COLD_WORKED') {
      effectType = 'full_anneal';
      for (const pt of hardnessProfile) {
        pt.hardnessHV = round(Math.min(pt.hardnessHV, 82), 1);
      }
      addDefect(
        'haz_softening',
        '650 °C Tavlama — Tüm Levhada Pekleşme Kaybı',
        'warning',
        '650 °C fırın tavlaması soğuk şekillendirilmiş ana metalin tamamını yeniden kristalleştirerek pekleşme dayanımını siler.'
      );
      note = `650 °C tavlama ana metal dahil tüm soğuk deformasyon sertliğini sildi.`;
    } else {
      effectType = 'stress_relief';
      note = `650 °C gerilim giderme / menevişleme uygulandı.`;
    }
  } else if (pwht.id === 'NORMALIZE_910') {
    if (material.id === 'LOW_CARBON_STEEL' || material.id === 'HIGH_CE_STEEL') {
      effectType = 'normalized_grain_refinement';
      for (const pt of hardnessProfile) {
        if (pt.zone === 'FZ') {
          pt.hardnessHV = round(baseHV + 12 + (material.id === 'HIGH_CE_STEEL' ? 12 : 4), 1);
          pt.subzone = '~910 °C Normalize Edilmiş İnce Eşeksenli Kaynak Metali';
        } else if (pt.zone === 'HAZ') {
          pt.hardnessHV = round(baseHV + 18 + (material.id === 'HIGH_CE_STEEL' ? 18 : 6), 1);
          pt.subzone = '~910 °C Normalize Edilmiş İnce Eşeksenli ITAB';
        }
      }
      for (let i = defects.length - 1; i >= 0; i--) {
        if (defects[i].code === 'cold_crack' && defects[i].severity === 'warning') {
          defects.splice(i, 1);
          defectCodes.delete('cold_crack');
        }
        if (defects[i].code === 'grain_growth' && defects[i].severity === 'warning') {
          defects.splice(i, 1);
          defectCodes.delete('grain_growth');
        }
      }
      note = `~910 °C (Ac₃ üstü östenitleme + havada soğuma) Normalizasyon kaba sütunsal döküm ve dev CGHAZ tanelerini incelterek ince eşeksenli ferrit-perlit yapı oluşturdu ve Charpy darbe tokluğunu belirgin artırdı.`;
    } else if (material.id === 'FERRITIC_SS_430') {
      effectType = 'ferritic_irreversible';
      addDefect(
        'pwht_ineffective',
        'Normalizasyon Etkisiz — Ferritik AISI 430 İri Ferrit Taneleri İnceltilemez!',
        'warning',
        'AISI 430 tam (hacimsel) α↔γ dönüşümü geçirmediği için ~910 °C normalizasyon kaba ferrit tanelerini inceltemez; tane büyümesi ve gevreklik sürer.'
      );
      note = `AISI 430'da tam α↔γ dönüşümü yoktur; ~910 °C normalizasyon kaba ferrit tanelerini inceltemedi.`;
    } else if (material.id === 'DUPLEX_SS_2205') {
      effectType = 'sigma_hazard';
      for (const pt of hardnessProfile) {
        if (pt.zone !== 'BM') pt.hardnessHV = round(pt.hardnessHV + 60, 1);
      }
      addDefect(
        'sigma_phase',
        '~910 °C Normalizasyon Tuzağı — Dubleks 2205 Kırılgan σ Fazı!',
        'critical',
        '~910 °C Dubleks 2205 için tam 560–980 °C σ (sigma) fazı çökelme tepesindedir (havada soğuma da yavaştır); 2205\'e yalnızca ~1050 °C çözeltiye alma + hızlı su verme uygulanır.'
      );
      note = `Hatalı Isıl İşlem: ~910 °C Dubleks 2205'te şiddetli σ fazı çökelmesi yarattı!`;
    } else if (material.id === 'AUSTENITIC_SS' || material.id === 'DISSIMILAR_CS_304') {
      effectType = 'sensitization_hazard';
      addDefect(
        'sensitization',
        '~910 °C Havada Soğuma — Cr₂₃C₆ Duyarlılaşma Riski',
        'warning',
        '~910 °C sonrası yavaş havada soğuma 450–850 °C bandından geçerken Cr₂₃C₆ karbür çökelmesi ve CS→304 karbon göçü riski doğurur.'
      );
      note = `~910 °C havada soğuma östenitik paslanmazda 450–850 °C duyarlılaşma riski doğurdu.`;
    } else if (material.id === 'AL_2024_T6' || material.id === 'BRASS_CUZN') {
      effectType = 'overtemp_melt';
      addDefect(
        'hot_crack',
        `~910 °C Normalizasyon Hatası — ${material.shortName} Ergime / Hasar!`,
        'critical',
        `~910 °C sıcaklığı ${material.shortName} alaşımının kullanım/ergime sınırını aşar veya yakınına çıkarak parçayı tahrip eder!`
      );
      note = `Kritik Hata: ~910 °C ${material.shortName} için aşırı yüksektir!`;
    } else if (material.id === 'COLD_WORKED_METAL' || material.id === 'ASYM_COLD_WORKED') {
      effectType = 'full_anneal';
      for (const pt of hardnessProfile) pt.hardnessHV = round(Math.min(pt.hardnessHV, 78), 1);
      addDefect(
        'haz_softening',
        '~910 °C Isıl İşlem — Tüm Pekleşme Dayanımının Kaybı',
        'warning',
        '~910 °C sıcaklığı soğuk şekillendirilmiş metalin tüm pekleşme yapısını siler.'
      );
      note = `~910 °C tüm soğuk deformasyon dayanımını sildi.`;
    } else {
      effectType = 'inapplicable';
      addDefect(
        'pwht_ineffective',
        `~910 °C Normalizasyon ${material.shortName} İçin Uygun Değil`,
        'warning',
        `~910 °C çelik normalizasyonu ${material.shortName} için önerilmez.`
      );
      note = `~910 °C normalizasyon ${material.shortName} için uygun değildir.`;
    }
  } else if (pwht.id === 'T6_REAGE') {
    if (material.id === 'AL_2024_T6') {
      effectType = 't6_recovery';
      for (const pt of hardnessProfile) {
        if (pt.zone === 'HAZ' || pt.zone === 'TMAZ') {
          pt.hardnessHV = round(baseHV - (baseHV - pt.hardnessHV) * 0.18, 1);
          pt.subzone = 'T6 Yeniden Yaşlandırılmış ITAB (Çökelti Toparlanması)';
        } else if (pt.zone === 'NZ') {
          pt.hardnessHV = round(baseHV - (baseHV - pt.hardnessHV) * 0.22, 1);
        } else if (pt.zone === 'FZ') {
          pt.hardnessHV = round(Math.max(pt.hardnessHV, 114), 1);
        }
      }
      for (let i = defects.length - 1; i >= 0; i--) {
        if (defects[i].code === 'fsw_overheat') {
          defects.splice(i, 1);
          defectCodes.delete('fsw_overheat');
        }
      }
      note = `495 °C çözeltiye alma + su verme + 190 °C yapay yaşlandırma (T6) çözünmüş/kabalaşmış Al₂Cu çökeltilerini yeniden ince dağıtarak ITAB yumuşama çukurunu belirgin biçimde toparladı.`;
    } else if (material.id === 'FERRITIC_SS_430') {
      effectType = 'ferritic_irreversible';
      addDefect(
        'pwht_ineffective',
        'PWHT Etkisiz — Ferritik AISI 430 İri Taneleri İnceltilemez!',
        'warning',
        'Ferritik AISI 430\'da tam faz dönüşümü ve çökelme sertleşmesi olmadığı için T6 ısıl işlemi iri ferrit ITAB tanelerini inceltemez; gevreklik aynen devam eder.'
      );
      note = `AISI 430'da çökelme sertleşmesi yoktur; seçilen ısıl işlem iri ITAB tanelerini inceltemez ve gevreklik sürer!`;
    } else {
      effectType = 'inapplicable';
      addDefect(
        'pwht_ineffective',
        `T6 Yaşlandırma ${material.shortName} İçin Geçersiz`,
        'warning',
        `Çözeltiye alma + 190 °C T6 yaşlandırma çökelme sertleşmeli alüminyum alaşımlarına (Al 2024-T6) özgüdür; ${material.shortName} üzerinde beklenen mikroyapısal iyileşmeyi sağlamaz.`
      );
      note = `T6 yeniden yaşlandırma ${material.shortName} için uygun ısıl işlem değildir.`;
    }
  }

  // Yeni pik/min hesapla
  peakHV = -Infinity;
  minHV = Infinity;
  for (const pt of hardnessProfile) {
    if (pt.hardnessHV > peakHV) { peakHV = pt.hardnessHV; peakDistanceMm = pt.distanceMm; }
    if (pt.hardnessHV < minHV) { minHV = pt.hardnessHV; minDistanceMm = pt.distanceMm; }
  }
  if (!Number.isFinite(peakHV)) peakHV = baseHV;
  if (!Number.isFinite(minHV)) minHV = baseHV;

  let nextAnnotation = annotationText;
  if (effectType === 'tempered_martensite') {
    nextAnnotation = `650 °C Menevişleme: Pik ${asWeldedPeakHV} → ${peakHV} HV (Tane İnceltmez)`;
  } else if (effectType === 'normalized_grain_refinement') {
    nextAnnotation = `~910 °C Normalizasyon: İnce Tane (${peakHV} HV • Yüksek Tokluk)`;
  } else if (effectType === 't6_recovery') {
    nextAnnotation = `T6 Yeniden Yaşlandırma: ITAB ${asWeldedMinHV} → ${minHV} HV Toparlandı`;
  } else if (effectType === 'ferritic_irreversible') {
    nextAnnotation = `PWHT Etkisiz! AISI 430 İri Ferrit İnceltilemez (${peakHV} HV)`;
  } else if (effectType === 'ti_stress_relief') {
    nextAnnotation = `650 °C Tavlama: α' Piki ${asWeldedPeakHV} → ${peakHV} HV`;
  } else if (effectType === 'sigma_hazard') {
    nextAnnotation = `PWHT σ Fazı Tuzağı: ${peakHV} HV (Gevrek!)`;
  } else if (effectType === 'sensitization_hazard') {
    nextAnnotation = `PWHT Cr₂₃C₆ Duyarlılaşma Tuzağı!`;
  }

  return {
    pwhtId: pwht.id,
    pwhtInfo: {
      id: pwht.id,
      name: pwht.name,
      shortName: pwht.shortName,
      active: pwht.id !== 'NONE',
      effectType,
      asWeldedPeakHV,
      asWeldedMinHV,
      afterPeakHV: peakHV,
      afterMinHV: minHV,
      note
    },
    peakHV,
    minHV,
    peakDistanceMm,
    minDistanceMm,
    annotationText: nextAnnotation,
    leftBaseHV,
    rightBaseHV
  };
}

// ----------------------------------------------------------------------------
// KATI HAL KAYNAĞI FİZİK MOTORU (FSW, EXW, FRW, DFW — T < T_erg, Sıvı Havuz Yok)
// ----------------------------------------------------------------------------
function evaluateSolidStateWeld(params, method, material) {
  const defects = [];
  const defectCodes = new Set();
  const addDefect = (code, title, severity, explanation) => {
    if (defectCodes.has(code)) {
      const existing = defects.find((d) => d.code === code);
      if (existing && severity === 'critical' && existing.severity !== 'critical') {
        existing.severity = 'critical';
        existing.explanation = explanation;
      }
      return;
    }
    defectCodes.add(code);
    defects.push({ code, title, severity, explanation });
  };

  const pRange = method.preheatRange || { min: 0, max: 120, default: 0 };
  const rawC = Number(params.current ?? method.currentRange.default);
  const rawS = Number(params.speed ?? method.speedRange.default);
  const rawP = Number(params.preheat ?? pRange.default);
  const rawT = Number(params.thickness ?? 6);

  const cur = clamp(Number.isFinite(rawC) ? rawC : method.currentRange.default, 0.1, 5000);
  const spd = clamp(Number.isFinite(rawS) ? rawS : method.speedRange.default, 0.1, 1000);
  const p3 = clamp(Number.isFinite(rawP) ? rawP : pRange.default, 0, 500);
  const thickness = clamp(Number.isFinite(rawT) ? rawT : 6, 0.5, 100);

  const baseHV = material.baseHardnessHV;
  const leftBaseHV = material.leftBaseHV ?? baseHV;
  const rightBaseHV = material.rightBaseHV ?? baseHV;

  let heatInputKjMm = 0.25;
  let depthMm = round(thickness * 0.96, 2);
  let widthMm = 8.0;
  let hazWidthMm = 2.0;
  let coolingClass = 'Orta';
  let coolingCode = 'medium';
  let coolingValue = 18.0;
  let distortionLevel = 'Çok Düşük';
  let profileShape = 'solid_state';
  let solidStateMetrics = {};
  let zonesOut = {};
  let hardnessProfile = [];
  let annotationText = '';
  let behaviorLabel = '';
  let hazTintHex = '#38bdf8';
  let beadColorHex = material.colorHex || '#c9d3de';

  // --------------------------------------------------------------------------
  // 1) FSW — SÜRTÜNME KARIŞTIRMA KAYNAĞI (Omuz + Pim, NZ/SZ → TMAZ → HAZ → BM)
  // --------------------------------------------------------------------------
  if (method.id === 'FSW') {
    const rpm = clamp(cur, 150, 3000);
    const feed = clamp(spd, 0.5, 25);
    const plunge = clamp(p3, 0, 150);

    const isSoftAl = ['AL_2024_T6', 'COLD_WORKED_METAL', 'ASYM_COLD_WORKED', 'BRASS_CUZN', 'STEEL_AL_CLAD'].includes(material.id);
    const matHeatScale = isSoftAl ? 0.90 : 1.25;
    const minRev = isSoftAl ? 2.4 : 3.0;
    const maxRev = isSoftAl ? 7.8 : 9.8;

    const revPerMm = rpm / (feed * 60); // devir / mm
    const plungeFactor = Math.pow(clamp(plunge, 25, 135) / 95, 0.78);
    heatInputKjMm = round(clamp(0.095 * revPerMm * plungeFactor * matHeatScale, 0.05, 3.2), 2);
    const peakTempPctTm = round(
      clamp(44 + 44 * (1 - Math.exp(-revPerMm / 4.2)) * Math.pow(clamp(plunge, 30, 135) / 95, 0.42), 34, 92),
      0
    );

    // Pim derinliği dalmaya bağlı; omuz genişliği kalınlıkla orantılı
    const plungeDepthRatio = clamp(plunge / 95, 0.45, 1.02);
    depthMm = round(clamp(thickness * Math.min(0.98, plungeDepthRatio * 0.97), 0.5, thickness), 2);
    widthMm = round(clamp(thickness * 2.2 + 3.0, 6.0, 22.0), 2); // Omuz izi genişliği

    // Hata kontrolleri (katı hal — gözenek, cüruf, katılaşma çatlağı YOK)
    if (material.id === 'TUNGSTEN_COPPER') {
      addDefect(
        'fsw_tool_limit',
        'Refrakter Tungsten — FSW Pimi Uyumsuz',
        'critical',
        'Tungsten (T_erg = 3422°C) çok yüksek sıcak sertliğe sahip olduğundan dönen FSW pimi hızla aşınır/kırılır; W–Cu çifti için vakumlu Difüzyon Kaynağı (DFW) seçilmelidir.'
      );
    }

    if (revPerMm < minRev) {
      const severe = revPerMm < minRev * 0.72;
      addDefect(
        'tunnel_void',
        'Tünel (Kurt Deliği) Boşluğu — Düşük Isı / Yetersiz Karıştırma',
        severe ? 'critical' : 'warning',
        `Devir/ilerleme oranı çok düşük (${round(revPerMm, 2)} dev/mm, T_pik ≈ %${peakTempPctTm} T_erg): Metal yeterince plastikleşip pim arkasına akamadığı için ilerleyen tarafta iç tünel boşluğu oluştu.`
      );
      addDefect(
        'kissing_bond',
        'Kök Birleşmeme (Kissing Bond)',
        severe ? 'critical' : 'warning',
        'Düşük sürtünme ısısı kök yüzeyindeki doğal oksit filmini kırıp karıştıramadığı için altta zayıf öpüşme çizgisi (kissing bond) kaldı.'
      );
    }

    if (plunge < 80) {
      addDefect(
        'kissing_bond',
        'Kök Birleşmeme (Kissing Bond) — Yetersiz Dalma',
        plunge < 70 ? 'critical' : 'warning',
        `Dalma / omuz baskısı (%${plunge}) düşük kaldığı için pim köke tam ulaşamadı ve kök yüzeyleri metalurjik bağ kuramadı (ideal: %85–105).`
      );
      if (plunge < 68) {
        addDefect(
          'tunnel_void',
          'Yetersiz Omuz Baskısı — Tünel (Kurt Deliği) Boşluğu',
          'critical',
          'Omuz yüzeyi plastikleşmiş metali dövüp kapatamadığı için dikiş içinde sürekli tünel boşluğu oluştu.'
        );
      }
    }

    if (revPerMm > maxRev) {
      const severe = revPerMm > maxRev * 1.32;
      addDefect(
        'fsw_overheat',
        'Aşırı Tane Kabalaşması & Geniş Overaging Çukuru',
        severe ? 'critical' : 'warning',
        `Devir/ilerleme oranı aşırı yüksek (${round(revPerMm, 2)} dev/mm, T_pik ≈ %${peakTempPctTm} T_erg): Aşırı sürtünme ısısı NZ/TMAZ tanelerini kabalaştırdı ve HAZ overaging yumuşama çukurunu tehlikeli biçimde genişletti.`
      );
      addDefect(
        'excessive_flash',
        'Aşırı Yüzey Çapağı (Flash)',
        revPerMm > maxRev * 1.45 ? 'critical' : 'warning',
        'Aşırı ısınan ve fazlaca yumuşayan metal omuz kenarından dışarı fışkırarak kalın yüzey çapağı (flash) ve kesit incelmesi oluşturdu.'
      );
    }

    if (plunge > 108) {
      addDefect(
        'excessive_flash',
        'Aşırı Dalma — Yüzey Çapağı (Flash) & Kesit İncelmesi',
        plunge > 115 ? 'critical' : 'warning',
        `Omuz dalması aşırı yüksek (%${plunge}): Omuz ana metale gömülerek plastikleşmiş metali kenarlardan dışarı sıvazladı ve kalın çapak bıraktı.`
      );
    }

    // Mikroyapı bölgeleri: NZ/SZ | TMAZ | HAZ | BM
    const nzHalfMm = round(clamp(1.6 + thickness * 0.24, 1.8, 3.6), 2);
    const tmazWidthMm = round(clamp(0.95 + heatInputKjMm * 1.45, 0.9, 3.0), 2);
    const hazBandMm = round(clamp(1.15 + heatInputKjMm * 2.95, 1.1, 7.5), 2);
    const tmazEndMm = round(nzHalfMm + tmazWidthMm, 2);
    const hazEndMm = round(tmazEndMm + hazBandMm, 2);
    const maxSide = round(hazEndMm + Math.max(2.6, hazEndMm * 0.36), 1);

    hazWidthMm = round(tmazWidthMm + hazBandMm, 2);
    coolingValue = round(clamp(32 / Math.max(0.18, heatInputKjMm), 8, 95), 1);
    coolingClass = coolingValue >= 45 ? 'Hızlı (Katı Hal)' : coolingValue >= 18 ? 'Orta (Katı Hal)' : 'Yavaş (Katı Hal)';
    coolingCode = coolingValue >= 45 ? 'fast' : coolingValue >= 18 ? 'medium' : 'slow';
    distortionLevel = heatInputKjMm > 1.0 ? 'Düşük' : 'Minimum (Katı Hal)';
    profileShape = 'fsw_basin';

    zonesOut = {
      mode: 'fsw',
      isBilateral: true,
      fzEndMm: nzHalfMm,
      nzLeftMm: -nzHalfMm,
      nzRightMm: nzHalfMm,
      tmazLeftMm: -tmazEndMm,
      tmazRightMm: tmazEndMm,
      hazLeftMm: -hazEndMm,
      hazRightMm: hazEndMm,
      hazEndMm,
      maxDistanceMm: maxSide,
      minDistanceMm: -maxSide,
      hazLeftWidthMm: hazWidthMm,
      hazRightWidthMm: hazWidthMm
    };

    // Gerçekçi "W" şekilli FSW Sertlik Profili (özellikle Al 2024-T6'da net W!)
    const overheatFactor = clamp((revPerMm - 4.5) / 8.0, 0, 1.2);
    const isAgeHardened = material.id === 'AL_2024_T6';
    const isWorkHardened = material.id === 'COLD_WORKED_METAL' || material.id === 'ASYM_COLD_WORKED';
    const samples = 88;

    for (let i = 0; i <= samples; i++) {
      const x = round(-maxSide + (2 * maxSide * i) / samples, 2);
      const ax = Math.abs(x);
      const sideBase = material.isAsymmetric ? (x < 0 ? leftBaseHV : rightBaseHV) : baseHV;
      let hv = sideBase;
      let zone = 'BM';
      let subzone = 'Ana Metal (BM)';

      if (ax <= nzHalfMm) {
        zone = 'NZ';
        subzone = 'NZ/SZ (Dinamik Yeniden Kristalleşmiş Karışma Bölgesi)';
        const u = ax / Math.max(0.1, nzHalfMm);
        if (isAgeHardened) {
          // Al 2024-T6 "W" merkez tepesi: İnce eşeksenli taneler + çözünmüş çökeleklerin doğal yaşlanması
          const nzCenter = 125 - overheatFactor * 16;
          const nzEdge = 113 - overheatFactor * 14;
          hv = nzCenter - (nzCenter - nzEdge) * (u * u);
        } else if (isWorkHardened) {
          const nzCenter = sideBase - 14 - overheatFactor * 14;
          const nzEdge = sideBase - 24 - overheatFactor * 14;
          hv = nzCenter - (nzCenter - nzEdge) * (u * u);
        } else if (material.id === 'HIGH_CE_STEEL' || material.id === 'LOW_CARBON_STEEL' || material.id === 'TI_6AL_4V') {
          // Katı hal tane incelmesi → ergitmedeki aşırı martenzit piki yerine dengeli ince taneli sertleşme
          const gain = material.id === 'HIGH_CE_STEEL' ? 68 - overheatFactor * 20 : 40 - overheatFactor * 12;
          hv = sideBase + gain * (1 - 0.16 * u * u);
        } else {
          const nzCenter = sideBase + (material.isDissimilar ? 12 : -8) - overheatFactor * 10;
          hv = nzCenter - 4 * u * u;
        }
        // Tünel boşluğu varsa ilerleyen tarafta yerel sertlik düşüşü
        if (defectCodes.has('tunnel_void') && x > nzHalfMm * 0.25 && x < nzHalfMm * 0.85) {
          hv -= 14;
        }
      } else if (ax <= tmazEndMm) {
        zone = 'TMAZ';
        subzone = 'TMAZ (Termomekanik Etkilenmiş Bölge)';
        const t = (ax - nzHalfMm) / Math.max(0.1, tmazWidthMm); // 0..1
        const advBias = x > 0 ? 2.5 : 0; // İlerleyen taraf (AS) hafifçe daha düşük
        if (isAgeHardened) {
          const nzEdge = 113 - overheatFactor * 14;
          const dipMin = 104 - overheatFactor * 19 - advBias;
          hv = nzEdge + (dipMin - nzEdge) * Math.sin(t * Math.PI * 0.5);
        } else if (isWorkHardened) {
          const nzEdge = sideBase - 24 - overheatFactor * 14;
          const dipMin = sideBase - 34 - overheatFactor * 18 - advBias;
          hv = nzEdge + (dipMin - nzEdge) * Math.sin(t * Math.PI * 0.5);
        } else if (material.id === 'HIGH_CE_STEEL' || material.id === 'LOW_CARBON_STEEL' || material.id === 'TI_6AL_4V') {
          const gain = material.id === 'HIGH_CE_STEEL' ? 56 - overheatFactor * 16 : 32 - overheatFactor * 10;
          hv = sideBase + gain * (1 - 0.65 * t);
        } else {
          hv = sideBase - (10 + overheatFactor * 10) * Math.sin(t * Math.PI * 0.5);
        }
      } else if (ax <= hazEndMm) {
        zone = 'HAZ';
        subzone = isAgeHardened
          ? 'HAZ / ITAB (Overaging Çukuru — W Dip Noktası)'
          : 'HAZ / ITAB (Isı Etkilenmiş Bölge)';
        const t = clamp((ax - tmazEndMm) / Math.max(0.1, hazBandMm), 0, 1); // 0..1
        const advBias = x > 0 ? 2.5 : 0;
        if (isAgeHardened) {
          const dipMin = 104 - overheatFactor * 19 - advBias;
          // Minimum TMAZ-HAZ geçişinin hemen içinde (t ≈ 0.18), sonra BM'ye pürüzsüz yükselir
          const dipCurve = Math.exp(-Math.pow((t - 0.14) / 0.42, 2));
          hv = sideBase - (sideBase - dipMin) * dipCurve * (1 - 0.12 * t);
        } else if (isWorkHardened) {
          const dipMin = sideBase - 34 - overheatFactor * 18 - advBias;
          const dipCurve = Math.exp(-Math.pow((t - 0.16) / 0.44, 2));
          hv = sideBase - (sideBase - dipMin) * dipCurve * (1 - 0.10 * t);
        } else if (material.id === 'HIGH_CE_STEEL' || material.id === 'LOW_CARBON_STEEL' || material.id === 'TI_6AL_4V') {
          const edgeGain = material.id === 'HIGH_CE_STEEL' ? 20 : 12;
          hv = sideBase + edgeGain * Math.pow(Math.max(0, 1 - t), 1.4);
        } else {
          hv = sideBase - (10 + overheatFactor * 10) * Math.pow(Math.max(0, 1 - t), 1.5);
        }
      }

      hv = round(clamp(hv, 45, 580), 1);
      hardnessProfile.push({ distanceMm: x, hardnessHV: hv, zone, subzone });
    }

    behaviorLabel = isAgeHardened
      ? 'FSW "W" Sertlik Profili (NZ/SZ Toparlanma • Dar Overaging)'
      : 'FSW Katı Hal Profili (NZ/SZ | TMAZ | HAZ | BM)';
    hazTintHex = isAgeHardened ? '#38bdf8' : '#f59e0b';
    beadColorHex = material.id === 'AL_2024_T6' ? '#cfd8e3' : material.colorHex || '#aeb8c4';
    solidStateMetrics = {
      type: 'FSW',
      rpm: Math.round(rpm),
      feedMmS: round(feed, 1),
      plungePct: Math.round(plunge),
      revPerMm: round(revPerMm, 2),
      peakTempPctTm,
      flashLevel: defectCodes.has('excessive_flash') ? 'excessive' : plunge >= 85 ? 'normal' : 'low',
      hasTunnel: defectCodes.has('tunnel_void'),
      hasKissingBond: defectCodes.has('kissing_bond'),
      nzHalfMm,
      tmazWidthMm,
      hazBandMm
    };
  }

  // --------------------------------------------------------------------------
  // 2) EXW — PATLAMALI KAYNAK (Bindirme, Dalgalı Ara Yüzey ↔ IMC Cepleri)
  // --------------------------------------------------------------------------
  else if (method.id === 'EXW') {
    const energy = clamp(cur, 20, 180);
    const standOff = clamp(spd, 0.2, 8.0);
    const impactIndex = round((energy / 85) * Math.pow(standOff / 2.5, 0.42), 2);
    heatInputKjMm = round(clamp(0.18 * impactIndex, 0.04, 1.6), 2);
    depthMm = round(thickness * 0.5, 2);
    widthMm = round(clamp(12 + standOff * 2.5, 8, 28), 2);
    hazWidthMm = round(clamp(0.32 + Math.max(0, impactIndex - 0.7) * 0.65, 0.25, 2.2), 2);
    coolingValue = 120;
    coolingClass = 'Ani Şok (Katı Hal)';
    coolingCode = 'very_fast';
    distortionLevel = 'Düşük (Makro Kaplama)';
    profileShape = 'exw_wavy';

    if (material.id === 'TUNGSTEN_COPPER') {
      addDefect(
        'exw_brittle_fracture',
        'Tungsten Gevrek Şok Kırılması',
        'critical',
        'Tungsten oda sıcaklığında yüksek gerinim hızına dayanamayıp patlayıcı şok dalgasında çatlar; W–Cu bağlantısı için vakumlu Difüzyon Kaynağı (DFW) kullanılmalıdır.'
      );
    }

    let interfaceType = 'Dalgalı Ara Yüzey (İdeal)';
    let interfaceState = 'wavy';
    let waveAmpMm = round(clamp(0.36 + (impactIndex - 0.75) * 0.48, 0.30, 0.68), 2);

    if (impactIndex < 0.78 || energy < 65 || standOff < 1.5) {
      const severe = impactIndex < 0.65 || energy < 55 || standOff < 1.0;
      interfaceType = 'Düz / Zayıf Bağ';
      interfaceState = 'flat';
      waveAmpMm = round(clamp(0.04 + impactIndex * 0.08, 0.03, 0.14), 2);
      addDefect(
        'exw_weak_bond',
        'Düz / Zayıf Ara Yüzey — Bağlanma Hatası',
        severe ? 'critical' : 'warning',
        `Patlama enerjisi (%${Math.round(energy)}) veya stand-off mesafesi (${round(standOff, 1)} mm) yetersiz kaldı: Üst levha yeterli çarpışma hızına ulaşamadı, yüzey oksitleri ve hava jet halinde dışarı süpürülemediği için düz ve zayıf bağ oluştu.`
      );
    } else if (impactIndex > 1.24 || energy > 110 || standOff > 4.5) {
      const severe = impactIndex > 1.36 || energy > 120 || standOff > 5.0;
      interfaceType = 'Aşırı Enerji — IMC Cepleri';
      interfaceState = 'imc';
      waveAmpMm = round(clamp(0.75 + (impactIndex - 1.2) * 0.55, 0.72, 1.35), 2);
      addDefect(
        'exw_imc_pockets',
        'Yerel Ergime & Kırılgan İntermetalik Faz (IMC) Cepleri',
        severe ? 'critical' : 'warning',
        `Aşırı patlama enerjisi (%${Math.round(energy)}, çarpışma indeksi ${impactIndex}) dalga girdap ceplerinde yerel adyabatik ergimeye ve kırılgan intermetalik faz (IMC) adacıklarına yol açtı (ders uyarısı: TNT kadar şiddetli patlayıcı hasar verir!).`
      );
    }

    const ifaceHalfMm = round(clamp(0.28 + waveAmpMm * 0.55, 0.25, 1.1), 2);
    const deformBandMm = hazWidthMm;
    const deformEndMm = round(ifaceHalfMm + deformBandMm, 2);
    const maxSide = round(Math.max(4.5, deformEndMm + 3.2), 1);

    zonesOut = {
      mode: 'exw',
      isBilateral: true,
      fzEndMm: ifaceHalfMm,
      fzLeftMm: -ifaceHalfMm,
      fzRightMm: ifaceHalfMm,
      hazLeftMm: -deformEndMm,
      hazRightMm: deformEndMm,
      hazEndMm: deformEndMm,
      maxDistanceMm: maxSide,
      minDistanceMm: -maxSide,
      hazLeftWidthMm: deformBandMm,
      hazRightWidthMm: deformBandMm,
      leftZoneName: material.isDissimilar ? (material.leftLabel || 'ALT LEVHA') : 'ALT LEVHA',
      rightZoneName: material.isDissimilar ? (material.rightLabel || 'ÜST LEVHA') : 'ÜST LEVHA'
    };

    const imcSpike = interfaceState === 'imc' ? clamp(150 + (impactIndex - 1.2) * 140, 145, 260) : 0;
    const workHardenGain = interfaceState === 'flat' ? 14 : 44;
    const samples = 80;
    for (let i = 0; i <= samples; i++) {
      const x = round(-maxSide + (2 * maxSide * i) / samples, 2);
      const ax = Math.abs(x);
      const sideBase = x < 0 ? leftBaseHV : rightBaseHV;
      const midBase = (leftBaseHV + rightBaseHV) / 2;
      let hv = sideBase;
      let zone = 'BM';
      let subzone = x < 0 ? `${zonesOut.leftZoneName} (Ana Metal)` : `${zonesOut.rightZoneName} (Ana Metal)`;

      if (ax <= ifaceHalfMm) {
        zone = 'IFACE';
        subzone = interfaceState === 'imc'
          ? 'Dalgalı Ara Yüzey — Kırılgan IMC Cebi!'
          : interfaceState === 'flat'
          ? 'Düz / Zayıf Ara Yüzey'
          : 'Dalgalı Ara Yüzey (Şok Pekleşmesi)';
        const tBlend = clamp((x + ifaceHalfMm) / (2 * ifaceHalfMm), 0, 1);
        const smoothBase = leftBaseHV + (rightBaseHV - leftBaseHV) * tBlend;
        const centerPeak = Math.exp(-Math.pow(ax / Math.max(0.12, ifaceHalfMm * 0.72), 2));
        hv = (interfaceState === 'imc' ? midBase : smoothBase) + workHardenGain * centerPeak + imcSpike * centerPeak;
        if (interfaceState === 'flat' && ax < ifaceHalfMm * 0.45) {
          hv -= 26 * (1 - ax / (ifaceHalfMm * 0.45));
        }
      } else if (ax <= deformEndMm) {
        zone = 'HAZ';
        subzone = 'Dar Plastik Deformasyon / Şok Pekleşmesi Bandı';
        const t = clamp((ax - ifaceHalfMm) / Math.max(0.1, deformBandMm), 0, 1);
        hv = sideBase + workHardenGain * 0.62 * Math.pow(Math.max(0, 1 - t), 1.7);
      }

      hv = round(clamp(hv, 45, 580), 1);
      hardnessProfile.push({ distanceMm: x, hardnessHV: hv, zone, subzone });
    }

    behaviorLabel = interfaceState === 'imc'
      ? 'EXW Ara Yüzey — Kırılgan IMC Sertlik Piki!'
      : interfaceState === 'flat'
      ? 'EXW Ara Yüzey — Düz / Zayıf Bağlanma'
      : 'EXW Dalgalı Ara Yüzey (Dar Şok Pekleşmesi)';
    hazTintHex = interfaceState === 'imc' ? '#ef4444' : interfaceState === 'flat' ? '#f59e0b' : '#22d3ee';
    solidStateMetrics = {
      type: 'EXW',
      energyPct: Math.round(energy),
      standOffMm: round(standOff, 1),
      impactIndex,
      interfaceType,
      interfaceState,
      waveAmpMm
    };
  }

  // --------------------------------------------------------------------------
  // 3) FRW — DÖNER SÜRTÜNME KAYNAĞI (Eksenel Silindirik Mil + Çapak / Flash)
  // --------------------------------------------------------------------------
  else if (method.id === 'FRW') {
    const frictionTime = clamp(cur, 0.5, 25);
    const upsetMPa = clamp(spd, 10, 300);

    const isSoft = ['AL_2024_T6', 'BRASS_CUZN', 'COLD_WORKED_METAL', 'ASYM_COLD_WORKED'].includes(material.id);
    const isHard = ['HIGH_CE_STEEL', 'DUPLEX_SS_2205', 'TI_6AL_4V', 'DISSIMILAR_CS_304'].includes(material.id);
    const yf = isSoft ? 0.68 : isHard ? 1.12 : 1.0;
    const upsetRatio = upsetMPa / (110 * yf);

    heatInputKjMm = round(clamp(0.11 * frictionTime * (0.65 + 0.35 * upsetRatio), 0.08, 2.8), 2);
    const flashMm = round(clamp(0.35 + frictionTime * 0.44 * Math.pow(Math.max(0.2, upsetRatio), 0.72), 0.2, 11.5), 1);
    const upsetMm = round(clamp(0.25 + frictionTime * 0.32 * upsetRatio, 0.2, 9.5), 1);
    depthMm = round(clamp(thickness * 0.5, 4, 20), 2); // Mil yarıçapı eşdeğeri
    widthMm = round(clamp(1.2 + frictionTime * 0.35, 1.2, 6.5), 2);
    hazWidthMm = round(clamp(0.85 + frictionTime * 0.28 + Math.max(0, frictionTime - 8.0) * 0.55, 0.8, 7.6), 2);
    coolingValue = round(clamp(42 / Math.max(0.25, heatInputKjMm), 8, 110), 1);
    coolingClass = coolingValue >= 45 ? 'Hızlı (Katı Hal)' : coolingValue >= 18 ? 'Orta (Katı Hal)' : 'Yavaş (Katı Hal)';
    coolingCode = coolingValue >= 45 ? 'fast' : coolingValue >= 18 ? 'medium' : 'slow';
    distortionLevel = 'Çok Düşük (Eksenel Simetrik)';
    profileShape = 'frw_shaft';

    if (material.id === 'TUNGSTEN_COPPER') {
      addDefect(
        'frw_unsuitable',
        'W–Cu Çifti Döner Sürtünme İçin Uygun Değil',
        'critical',
        'Tungsten çok yüksek sertlik/gevrekliğe sahipken bakır hızla sıvanıp akışkanlaşır; W–Cu eksenel bağlantısında vakumlu Difüzyon Kaynağı (DFW) seçilmelidir.'
      );
    }

    if (frictionTime < 3.5 || upsetRatio < 0.70) {
      const severe = frictionTime < 2.5 || upsetRatio < 0.52;
      addDefect(
        'frw_cold_bond',
        'Soğuk Bağ & Oksit Kalıntısı (Yetersiz Sürtünme / Yığma)',
        severe ? 'critical' : 'warning',
        `Sürtünme süresi (${round(frictionTime, 1)} sn) veya eksenel yığma basıncı (${Math.round(upsetMPa)} MPa) yetersiz: Temas yüzeyi yeterince plastikleşemedi ve oksitler çapak (flash) halinde dışarı atılamadı.`
      );
    }

    if (frictionTime > 8.5 || upsetRatio > 1.48) {
      const severe = frictionTime > 10.5 || upsetRatio > 1.72;
      addDefect(
        'frw_excess_flash',
        'Aşırı Büyük Çapak (Flash) & Kaba ITAB',
        severe ? 'critical' : 'warning',
        `Aşırı sürtünme süresi (${round(frictionTime, 1)} sn) veya yığma basıncı (${Math.round(upsetMPa)} MPa): Gereksiz büyük çapak (${flashMm} mm), aşırı eksenel kısalma (${upsetMm} mm) ve genişlemiş kaba taneli ITAB (${hazWidthMm} mm) oluştu.`
      );
    }

    const tmazHalfMm = round(clamp(0.55 + frictionTime * 0.10, 0.55, 2.2), 2);
    const hazEndMm = round(tmazHalfMm + hazWidthMm, 2);
    const maxSide = round(hazEndMm + Math.max(3.2, hazEndMm * 0.45), 1);

    zonesOut = {
      mode: 'frw',
      isBilateral: true,
      fzEndMm: tmazHalfMm,
      fzLeftMm: -tmazHalfMm,
      fzRightMm: tmazHalfMm,
      hazLeftMm: -hazEndMm,
      hazRightMm: hazEndMm,
      hazEndMm,
      maxDistanceMm: maxSide,
      minDistanceMm: -maxSide,
      hazLeftWidthMm: hazWidthMm,
      hazRightWidthMm: hazWidthMm
    };

    const isSoftenMat = ['AL_2024_T6', 'COLD_WORKED_METAL', 'ASYM_COLD_WORKED', 'BRASS_CUZN'].includes(material.id);
    const hasColdBond = defectCodes.has('frw_cold_bond');
    const hasExcess = defectCodes.has('frw_excess_flash');
    const samples = 80;

    for (let i = 0; i <= samples; i++) {
      const x = round(-maxSide + (2 * maxSide * i) / samples, 2);
      const ax = Math.abs(x);
      const sideBase = material.isAsymmetric ? (x < 0 ? leftBaseHV : rightBaseHV) : baseHV;
      let hv = sideBase;
      let zone = 'BM';
      let subzone = x < 0 ? 'Sol Mil (Ana Metal)' : 'Sağ Mil (Ana Metal)';

      if (ax <= tmazHalfMm) {
        zone = 'TMAZ';
        subzone = hasColdBond ? 'Sürtünme Hattı (Soğuk Bağ / Oksit!)' : 'Sürtünme Karışma / TMAZ Hattı';
        const u = ax / Math.max(0.1, tmazHalfMm);
        if (hasColdBond && ax < tmazHalfMm * 0.5) {
          hv = sideBase - 28 * (1 - ax / (tmazHalfMm * 0.5));
        } else if (isSoftenMat) {
          hv = sideBase - (16 + (hasExcess ? 14 : 0)) * (1 - 0.25 * u * u);
        } else {
          const fineGain = material.id === 'HIGH_CE_STEEL' ? (hasColdBond ? 135 : 72) : 38;
          hv = sideBase + fineGain * (1 - 0.18 * u * u) - (hasExcess ? 12 : 0);
        }
      } else if (ax <= hazEndMm) {
        zone = 'HAZ';
        subzone = hasExcess ? 'Genişlemiş Kaba ITAB (Aşırı Süre)' : 'Dar Isı Etkilenmiş Bant (ITAB)';
        const t = clamp((ax - tmazHalfMm) / Math.max(0.1, hazWidthMm), 0, 1);
        if (isSoftenMat) {
          const dip = (22 + (hasExcess ? 16 : 0)) * Math.exp(-Math.pow((t - 0.25) / 0.42, 2));
          hv = sideBase - dip;
        } else {
          const gain = (material.id === 'HIGH_CE_STEEL' ? 48 : 26) * Math.pow(Math.max(0, 1 - t), 1.5);
          hv = sideBase + gain;
        }
      }

      hv = round(clamp(hv, 45, 580), 1);
      hardnessProfile.push({ distanceMm: x, hardnessHV: hv, zone, subzone });
    }

    behaviorLabel = hasColdBond
      ? 'FRW Soğuk Bağ / Oksit Kalıntısı Riski'
      : hasExcess
      ? 'FRW Aşırı Çapak & Genişlemiş ITAB'
      : 'FRW Dar ITAB & İnce Taneli Mil Bağlantısı';
    hazTintHex = hasColdBond ? '#ef4444' : hasExcess ? '#f59e0b' : '#fb923c';
    solidStateMetrics = {
      type: 'FRW',
      frictionTimeS: round(frictionTime, 1),
      upsetMPa: Math.round(upsetMPa),
      upsetRatio: round(upsetRatio, 2),
      flashMm,
      upsetMm,
      hasColdBond,
      hasExcessFlash: hasExcess
    };
  }

  // --------------------------------------------------------------------------
  // 4) DFW — DİFÜZYON KAYNAĞI (Vakum Fırını, ~%50–70 T_erg, Basınç & Süre)
  // --------------------------------------------------------------------------
  else if (method.id === 'DFW') {
    const tempPct = clamp(cur, 25, 96);
    const pressureMPa = clamp(spd, 1, 80);
    const holdMin = clamp(p3, 0, 240);

    const diffScore =
      Math.exp(5.8 * ((tempPct - 62) / 62)) *
      Math.sqrt(Math.max(0.5, pressureMPa) / 16) *
      Math.sqrt(Math.max(0.5, holdMin) / 40);
    const bondPct = round(clamp(100 * (1 - Math.exp(-diffScore * 3.1)), 10, 100), 0);
    const tmK = material.meltingPointC + 273.15;
    const tempK = Math.round((tempPct / 100) * tmK);
    const tempC = Math.round((tempPct / 100) * tmK - 273.15);

    heatInputKjMm = round(clamp((tempPct / 100) * 0.45 * (0.5 + holdMin / 90), 0.05, 1.4), 2);
    depthMm = round(thickness * 0.5, 2);
    widthMm = round(thickness, 2);
    hazWidthMm = round(clamp(0.18 + Math.max(0, tempPct - 55) * 0.025 + holdMin * 0.008, 0.15, 2.2), 2);
    coolingValue = 3.5;
    coolingClass = 'Fırın Soğuması (Vakum)';
    coolingCode = 'slow';
    distortionLevel = pressureMPa > 36 ? 'Orta (Aşırı Basınç Ezilmesi)' : 'Yok / Çok Az (<%1)';
    profileShape = 'dfw_planar';

    if (tempPct < 55 || pressureMPa < 8 || holdMin < 20 || diffScore < 0.58) {
      const severe = tempPct < 48 || pressureMPa < 6 || holdMin < 15 || diffScore < 0.44;
      addDefect(
        'dfw_microvoids',
        'Ara Yüzey Mikro Boşlukları (Yetersiz Difüzyon)',
        severe ? 'critical' : 'warning',
        `Sıcaklık oranı (%${Math.round(tempPct)} T_m(K) ≈ ${tempC} °C / ${tempK} K), basınç (${Math.round(pressureMPa)} MPa) veya bekleme süresi (${Math.round(holdMin)} dk) yetersiz: Yüzey mikro pürüzleri tam kapanamadı ve atomik yayınma ara yüzeyde mikro boşluklar bıraktı (bağ oranı ≈ %${bondPct}).`
      );
    }

    if (tempPct > 78 || holdMin > 80 || diffScore > 2.35) {
      const severe = tempPct > 84 || holdMin > 95 || diffScore > 3.2;
      addDefect(
        'dfw_grain_growth',
        'Aşırı Tane Kabalaşması & Kırılgan Arayüz Faz Kalınlaşması',
        severe ? 'critical' : 'warning',
        `Aşırı sıcaklık (%${Math.round(tempPct)} T_m(K) ≈ ${tempC} °C / ${tempK} K) veya uzun bekleme süresi (${Math.round(holdMin)} dk): Ana metallerde aşırı tane kabalaşması ve ara yüzeyde kırılgan geçiş tabakası kalınlaşması oluştu.`
      );
    }

    if (pressureMPa > 36) {
      addDefect(
        'dfw_excess_deform',
        'Aşırı Makro Deformasyon (Boyutsal Bozulma)',
        pressureMPa > 44 ? 'critical' : 'warning',
        `Difüzyon kaynağında çok az deformasyon hedeflenir; aşırı basınç (${Math.round(pressureMPa)} MPa) yumuşak metal tarafında makro ezilme ve yanal şişmeye yol açtı.`
      );
    }

    const diffHalfMm = round(clamp(0.28 + Math.max(0, diffScore - 0.5) * 0.28, 0.25, 1.15), 2);
    const transEndMm = round(diffHalfMm + hazWidthMm, 2);
    const maxSide = round(Math.max(4.5, transEndMm + 3.2), 1);

    zonesOut = {
      mode: 'dfw',
      isBilateral: true,
      fzEndMm: diffHalfMm,
      fzLeftMm: -diffHalfMm,
      fzRightMm: diffHalfMm,
      hazLeftMm: -transEndMm,
      hazRightMm: transEndMm,
      hazEndMm: transEndMm,
      maxDistanceMm: maxSide,
      minDistanceMm: -maxSide,
      hazLeftWidthMm: hazWidthMm,
      hazRightWidthMm: hazWidthMm,
      leftZoneName: material.isDissimilar ? (material.leftLabel || 'SOL BLOK') : 'ALT / SOL BLOK',
      rightZoneName: material.isDissimilar ? (material.rightLabel || 'SAĞ BLOK') : 'ÜST / SAĞ BLOK'
    };

    const hasVoids = defectCodes.has('dfw_microvoids');
    const hasGrowth = defectCodes.has('dfw_grain_growth');
    const grainSoften = hasGrowth ? clamp((tempPct - 70) * 0.9 + Math.max(0, holdMin - 65) * 0.25, 10, 32) : 0;
    const phaseBump = hasGrowth ? clamp(45 + (tempPct - 74) * 3.5 + Math.max(0, holdMin - 75) * 0.8, 35, 115) : 0;
    const samples = 80;

    for (let i = 0; i <= samples; i++) {
      const x = round(-maxSide + (2 * maxSide * i) / samples, 2);
      const ax = Math.abs(x);
      let hv;
      let zone = 'BM';
      let subzone = x < 0 ? `${zonesOut.leftZoneName} (Üniform)` : `${zonesOut.rightZoneName} (Üniform)`;

      // Düzgün sigmoid difüzyon geçişi (lokal ITAB yok!)
      const sig = 1 / (1 + Math.exp(-x / Math.max(0.22, diffHalfMm * 0.7)));
      const smoothBase = leftBaseHV + (rightBaseHV - leftBaseHV) * sig;

      if (ax <= diffHalfMm) {
        zone = 'DIFF';
        subzone = hasVoids
          ? 'Difüzyon Hattı (Mikro Boşluklar!)'
          : hasGrowth
          ? 'Difüzyon Hattı (Kırılgan Faz Kalınlaşması!)'
          : 'Atomik Difüzyon Geçiş Bandı (Kusursuz)';
        const centerGauss = Math.exp(-Math.pow(ax / Math.max(0.12, diffHalfMm * 0.65), 2));
        hv = smoothBase - grainSoften * 0.35 + phaseBump * centerGauss - (hasVoids ? 42 * centerGauss : 0);
      } else if (ax <= transEndMm) {
        zone = 'HAZ';
        subzone = hasGrowth ? 'Tane Kabalaşması Etkili Bölge' : 'Üniform Fırın Bölgesi (Lokal ITAB Yok)';
        hv = smoothBase - grainSoften * 0.55;
      } else {
        hv = (x < 0 ? leftBaseHV : rightBaseHV) - grainSoften * 0.45;
      }

      hv = round(clamp(hv, 45, 580), 1);
      hardnessProfile.push({ distanceMm: x, hardnessHV: hv, zone, subzone });
    }

    behaviorLabel = hasVoids
      ? 'DFW Ara Yüzey Mikro Boşlukları (Yetersiz Yayınma)'
      : hasGrowth
      ? 'DFW Aşırı Tane Kabalaşması & Arayüz Fazı'
      : 'DFW Üniform Atomik Difüzyon (Lokal ITAB Yok)';
    hazTintHex = hasVoids ? '#38bdf8' : hasGrowth ? '#ef4444' : '#a855f7';
    solidStateMetrics = {
      type: 'DFW',
      tempPctTm: Math.round(tempPct),
      tempC,
      tempK,
      pressureMPa: Math.round(pressureMPa),
      holdMin: Math.round(holdMin),
      diffScore: round(diffScore, 2),
      bondPct,
      hasMicrovoids: hasVoids,
      hasGrainGrowth: hasGrowth,
      hasExcessDeform: defectCodes.has('dfw_excess_deform')
    };
  }

  // --------------------------------------------------------------------------
  // 5) CW — SOĞUK BASINÇ KAYNAĞI (Oda Sıcaklığı, E ≈ 0, ITAB Yok, Pekleşme Piki)
  // --------------------------------------------------------------------------
  else if (method.id === 'CW') {
    const deformationPct = clamp(cur, 15, 90);
    const pressureMPa = clamp(spd, 50, 500);
    const cleanlinessPct = clamp(p3, 20, 100);

    heatInputKjMm = round(clamp(0.01 + (deformationPct / 100) * (pressureMPa / 500) * 0.03, 0.01, 0.04), 2);
    const peakTempC = Math.round(clamp(35 + (deformationPct / 85) * 15, 35, 50));
    const flashMm = round(clamp((deformationPct / 100) * thickness * 1.15, 0.4, 12.0), 1);

    depthMm = round(thickness, 2);
    widthMm = round(clamp(0.6 + (deformationPct / 100) * 1.6, 0.8, 3.2), 2);
    hazWidthMm = 0; // Dış ısı yok -> ITAB yok!
    coolingValue = 2.5;
    coolingClass = 'Oda Sıcaklığı (ITAB Yok)';
    coolingCode = 'fast';
    distortionLevel = 'Yok (E ≈ 0, ITAB Yok)';
    profileShape = 'cw_cold_press';

    const unsuitableHard = ['TUNGSTEN_COPPER', 'HIGH_CE_STEEL', 'TI_6AL_4V', 'DUPLEX_SS_2205'].includes(material.id);
    const ductileNonFerrous = ['AL_2024_T6', 'COLD_WORKED_METAL', 'ASYM_COLD_WORKED', 'BRASS_CUZN', 'STEEL_AL_CLAD'].includes(material.id);
    const minReqMPa = ductileNonFerrous ? 180 : 300;

    if (unsuitableHard) {
      addDefect(
        'kissing_bond',
        'Soğuk Yapışma / Zayıf Bağ (Yetersiz Oda Sıcaklığı Sünekliği)',
        'critical',
        `${material.shortName} yüksek akma dayanımı / düşük oda sıcaklığı sünekliği nedeniyle soğuk basınçla (%50–80 plastik ezilme) akıp taze atomik yüzey oluşturamaz. Sıcak Basınç (HPW) veya Difüzyon (DFW) seçiniz.`
      );
    }

    if (deformationPct < 50 || pressureMPa < minReqMPa) {
      const severe = deformationPct < 42 || pressureMPa < minReqMPa * 0.8;
      addDefect(
        'kissing_bond',
        'Soğuk Yapışma / Zayıf Bağ (Kissing Bond — Düşük Ezilme/Basınç)',
        severe ? 'critical' : 'warning',
        `Ezilme oranı (%${Math.round(deformationPct)}) veya pres basıncı (${Math.round(pressureMPa)} MPa) yetersiz: Yüzeydeki kırılgan oksit kabuğu parçalanıp temiz metaller atomik temasa geçemedi (ideal: %50–80 ezilme, ≥${minReqMPa} MPa).`
      );
    }

    if (cleanlinessPct < 80) {
      addDefect(
        'kissing_bond',
        'Soğuk Yapışma / Zayıf Bağ (Kissing Bond — Kirli/Oksitli Yüzey)',
        cleanlinessPct < 68 ? 'critical' : 'warning',
        `Yüzey temizliği (%${Math.round(cleanlinessPct)}) yetersiz: Yağ, nem ve kalın oksit filmi soğuk basınç kaynağında taze metal-metal atomik bağını doğrudan engeller (≥%80 yağdan arındırma + tel fırçalama şarttır).`
      );
      addDefect(
        'oxide_defect',
        'Arayüz Oksit / Yağ Filmi Bariyeri',
        cleanlinessPct < 65 ? 'critical' : 'warning',
        'Oda sıcaklığında ısı olmadığı için oksit ve kirlilikler çözünemez; arayüz boyunca kesintisiz zayıf bariyer filmi halinde hapsolur.'
      );
    }

    if (deformationPct > 82 || pressureMPa > 450) {
      addDefect(
        'excessive_flash',
        'Aşırı Soğuk Ezilme & Kenar Çapak Yırtılması',
        deformationPct > 86 ? 'critical' : 'warning',
        `Aşırı plastik ezilme (%${Math.round(deformationPct)}) veya basınç (${Math.round(pressureMPa)} MPa) kesitte aşırı incelme ve çapak kenarında soğuk yırtılma oluşturdu.`
      );
    }

    const ifaceHalfMm = 0.45;
    const deformEndMm = round(clamp(0.95 + (deformationPct / 100) * 1.15, 1.0, 2.2), 2);
    const maxSide = round(deformEndMm + 3.4, 1);

    zonesOut = {
      mode: 'cw',
      isBilateral: true,
      fzEndMm: ifaceHalfMm,
      fzLeftMm: -ifaceHalfMm,
      fzRightMm: ifaceHalfMm,
      hazLeftMm: -deformEndMm,
      hazRightMm: deformEndMm,
      hazEndMm: deformEndMm,
      maxDistanceMm: maxSide,
      minDistanceMm: -maxSide,
      hazLeftWidthMm: 0,
      hazRightWidthMm: 0,
      leftZoneName: material.isDissimilar ? (material.leftLabel || 'SOL PARÇA') : 'SOL PARÇA',
      rightZoneName: material.isDissimilar ? (material.rightLabel || 'SAĞ PARÇA') : 'SAĞ PARÇA'
    };

    const hasKissing = defectCodes.has('kissing_bond');
    const workPeak = round(clamp(35 + (deformationPct / 80) * 37, 35, 72), 1);
    const samples = 80;
    for (let i = 0; i <= samples; i++) {
      const x = round(-maxSide + (2 * maxSide * i) / samples, 2);
      const ax = Math.abs(x);
      const sideBase = material.isAsymmetric ? (x < 0 ? leftBaseHV : rightBaseHV) : baseHV;
      let hv = sideBase;
      let zone = 'BM';
      let subzone = 'Ana Metal (BM — Isı Etkisi Yok)';

      if (ax <= ifaceHalfMm) {
        zone = 'IFACE';
        subzone = hasKissing
          ? 'Arayüz (Kissing Bond / Oksit Filmi!)'
          : 'Arayüz (Soğuk Pekleşme Sertlik Piki)';
        const peakShape = Math.exp(-Math.pow(ax / 0.32, 2));
        hv = sideBase + workPeak * peakShape;
        if (hasKissing && ax <= 0.25) {
          hv -= 28 * (1 - ax / 0.25);
        }
      } else if (ax <= deformEndMm) {
        zone = 'TMAZ';
        subzone = 'Soğuk Plastik Deformasyon Bandı (ITAB Yok)';
        const t = clamp((ax - ifaceHalfMm) / Math.max(0.1, deformEndMm - ifaceHalfMm), 0, 1);
        hv = sideBase + workPeak * 0.65 * Math.pow(Math.max(0, 1 - t), 1.65);
      }

      hv = round(clamp(hv, 45, 580), 1);
      hardnessProfile.push({ distanceMm: x, hardnessHV: hv, zone, subzone });
    }

    behaviorLabel = hasKissing
      ? 'CW Soğuk Yapışma Riski (Kissing Bond • ITAB Yok)'
      : 'CW Soğuk Pekleşme Piki (Ergime & ITAB Yok)';
    hazTintHex = hasKissing ? '#ef4444' : '#38bdf8';
    solidStateMetrics = {
      type: 'CW',
      deformationPct: Math.round(deformationPct),
      pressureMPa: Math.round(pressureMPa),
      cleanlinessPct: Math.round(cleanlinessPct),
      peakTempC,
      flashMm,
      hasKissingBond: hasKissing,
      hasOxide: defectCodes.has('oxide_defect')
    };
  }

  // --------------------------------------------------------------------------
  // 6) HPW — SICAK BASINÇ KAYNAĞI (0,7–0,85 T_erg + Simetrik Yığılma / DRX)
  // --------------------------------------------------------------------------
  else if (method.id === 'HPW') {
    const tempPct = clamp(cur, 45, 96);
    const pressureMPa = clamp(spd, 15, 180);
    const holdSec = clamp(p3, 2, 30);

    const rawTempC = Math.round((tempPct / 100) * (material.meltingPointC + 273.15) - 273.15);
    const tempC = clamp(rawTempC, 280, material.meltingPointC - 35);

    heatInputKjMm = round(clamp(0.35 + (tempPct / 100) * 0.55 * (0.65 + holdSec / 25), 0.25, 1.55), 2);
    const upsetCollarMm = round(clamp(0.6 + Math.max(0.05, (tempPct - 50) / 35) * (pressureMPa / 75) * 3.2, 0.4, 7.8), 1);
    depthMm = round(thickness * 0.98, 2);
    widthMm = round(clamp(1.6 + upsetCollarMm * 0.85, 1.8, 9.2), 2);
    hazWidthMm = round(clamp(1.3 + Math.max(0, tempPct - 62) * 0.085 + holdSec * 0.07, 1.2, 6.2), 2);
    coolingValue = round(clamp(28 / Math.max(0.45, heatInputKjMm), 6, 48), 1);
    coolingClass = coolingValue >= 28 ? 'Hızlı (Katı Hal)' : coolingValue >= 14 ? 'Orta (Katı Hal)' : 'Yavaş (Sıcak Pres)';
    coolingCode = coolingValue >= 28 ? 'fast' : coolingValue >= 14 ? 'medium' : 'slow';
    distortionLevel = pressureMPa > 140 ? 'Orta (Yığılma Burkulması)' : 'Çok Düşük (Eksenel Simetrik)';
    profileShape = 'hpw_upset';

    if (material.id === 'TUNGSTEN_COPPER') {
      addDefect(
        'lack_of_fusion',
        'W–Cu Sıcak Basınç Uyumsuzluğu (Vakumlu DFW Gerekir)',
        'critical',
        'W (3422 °C) ve Cu (1085 °C) arasındaki devasa ergime noktası farkı nedeniyle sıcak yığılmada bakır ezilip akar, tungsten plastikleşemez. Vakumlu Difüzyon Kaynağı (DFW) kullanınız.'
      );
    }

    if (tempPct < 70 || pressureMPa < 50 || holdSec < 4) {
      const severe = tempPct < 64 || pressureMPa < 38 || holdSec < 3;
      addDefect(
        'oxide_defect',
        'Arayüz Oksit Kapanımı (Düşük Sıcaklık / Yetersiz Yığılma)',
        severe ? 'critical' : 'warning',
        `Isıtma oranı (%${Math.round(tempPct)} T_erg, ~${tempC} °C), yığılma basıncı (${Math.round(pressureMPa)} MPa) veya pres süresi (${Math.round(holdSec)} sn) yetersiz: Oksitler dışarı yığılamayıp arayüzde hapsoldu.`
      );
      addDefect(
        'lack_of_fusion',
        'Yetersiz Sıcak Yığılma & Eksik Katı Hal Bağı',
        severe ? 'critical' : 'warning',
        'Dinamik yeniden kristalleşme tamamlanamadığı için alın arayüzünde yetersiz metalurjik bütünleşme oluştu (ideal: %70–85 T_erg, 50–140 MPa, 4–22 sn).'
      );
    }

    if (tempPct > 85 || holdSec > 22) {
      const severe = tempPct > 90 || holdSec > 26;
      addDefect(
        'grain_growth',
        'Aşırı Tane Büyümesi & Tane Sınırı Yanması (>0,85 T_erg)',
        severe ? 'critical' : 'warning',
        `Aşırı sıcaklık (%${Math.round(tempPct)} T_erg, ~${tempC} °C) veya uzun bekleme (${Math.round(holdSec)} sn) arayüzde kaba tane büyümesine ve tane sınırı yanmasına yol açarak tokluğu düşürdü.`
      );
    }

    if (pressureMPa > 140 && tempPct >= 75) {
      addDefect(
        'excessive_flash',
        'Aşırı Yığılma Şişkinliği & Burkulma Riski',
        pressureMPa > 160 ? 'critical' : 'warning',
        `Yüksek sıcaklıkta aşırı yığılma basıncı (${Math.round(pressureMPa)} MPa) gereksiz büyük şişkinlik (${upsetCollarMm} mm) ve eksenel burkulma riski doğurdu.`
      );
    }

    const drxHalfMm = round(clamp(0.75 + upsetCollarMm * 0.14, 0.7, 2.0), 2);
    const hazEndMm = round(drxHalfMm + hazWidthMm, 2);
    const maxSide = round(hazEndMm + Math.max(3.2, hazEndMm * 0.42), 1);

    zonesOut = {
      mode: 'hpw',
      isBilateral: true,
      fzEndMm: drxHalfMm,
      fzLeftMm: -drxHalfMm,
      fzRightMm: drxHalfMm,
      hazLeftMm: -hazEndMm,
      hazRightMm: hazEndMm,
      hazEndMm,
      maxDistanceMm: maxSide,
      minDistanceMm: -maxSide,
      hazLeftWidthMm: hazWidthMm,
      hazRightWidthMm: hazWidthMm,
      leftZoneName: material.isDissimilar ? (material.leftLabel || 'SOL PARÇA') : 'SOL PARÇA',
      rightZoneName: material.isDissimilar ? (material.rightLabel || 'SAĞ PARÇA') : 'SAĞ PARÇA'
    };

    const hasOxide = defectCodes.has('oxide_defect');
    const hasGrainGrowth = defectCodes.has('grain_growth');
    const isSoftenMat = ['AL_2024_T6', 'COLD_WORKED_METAL', 'ASYM_COLD_WORKED', 'BRASS_CUZN'].includes(material.id);
    const samples = 80;
    for (let i = 0; i <= samples; i++) {
      const x = round(-maxSide + (2 * maxSide * i) / samples, 2);
      const ax = Math.abs(x);
      const sideBase = material.isAsymmetric ? (x < 0 ? leftBaseHV : rightBaseHV) : baseHV;
      let hv = sideBase;
      let zone = 'BM';
      let subzone = x < 0 ? 'Sol Parça (Ana Metal)' : 'Sağ Parça (Ana Metal)';

      if (ax <= drxHalfMm) {
        zone = 'NZ';
        subzone = hasOxide
          ? 'Arayüz (Oksit Kapanımı!)'
          : hasGrainGrowth
          ? 'Aşırı Isınmış Kaba Taneli Bölge'
          : 'DRX — İnce Eşeksenli Yeniden Kristalleşmiş Bölge';
        const u = ax / Math.max(0.1, drxHalfMm);
        if (hasOxide && ax < drxHalfMm * 0.45) {
          hv = sideBase - 34 * (1 - ax / (drxHalfMm * 0.45));
        } else if (hasGrainGrowth) {
          hv = sideBase - 22 * (1 - 0.25 * u * u);
        } else if (isSoftenMat) {
          hv = sideBase - 14 * (1 - 0.2 * u * u);
        } else {
          const drxGain = clamp(24 + (pressureMPa / 140) * 20, 22, 48);
          hv = sideBase + drxGain * (1 - 0.15 * u * u);
        }
      } else if (ax <= hazEndMm) {
        zone = 'HAZ';
        subzone = hasGrainGrowth ? 'Genişlemiş Kaba Tane ITAB' : 'Sıcak Yığılma Geçiş ITAB';
        const t = clamp((ax - drxHalfMm) / Math.max(0.1, hazWidthMm), 0, 1);
        if (isSoftenMat || hasGrainGrowth) {
          hv = sideBase - (hasGrainGrowth ? 26 : 16) * Math.pow(Math.max(0, 1 - t), 1.45);
        } else {
          hv = sideBase + 22 * Math.pow(Math.max(0, 1 - t), 1.5);
        }
      }

      hv = round(clamp(hv, 45, 328), 1);
      hardnessProfile.push({ distanceMm: x, hardnessHV: hv, zone, subzone });
    }

    behaviorLabel = hasOxide
      ? 'HPW Arayüz Oksit Kapanımı / Yetersiz Yığılma'
      : hasGrainGrowth
      ? 'HPW Aşırı Tane Büyümesi / Yanma (>0,85 T_erg)'
      : 'HPW DRX İnce Eşeksenli Bağ (0,7–0,85 T_erg)';
    hazTintHex = hasOxide || hasGrainGrowth ? '#ef4444' : '#f59e0b';
    solidStateMetrics = {
      type: 'HPW',
      tempPctTm: Math.round(tempPct),
      tempC,
      pressureMPa: Math.round(pressureMPa),
      holdSec: Math.round(holdSec),
      upsetCollarMm,
      hasOxide,
      hasGrainGrowth
    };
  }

  // --------------------------------------------------------------------------
  // 7) USW — ULTRASONİK KAYNAK (20–40 kHz Katı Hal Bindirme, ITAB Yok)
  // --------------------------------------------------------------------------
  else if (method.id === 'USW') {
    const ampPct = clamp(cur, 15, 100);
    const pressureMPa = clamp(spd, 0.4, 6.0);
    const weldTimeS = clamp(p3, 0.1, 2.4);

    const freqKhz = 20;
    const amplitudeUm = round(8 + (ampPct / 100) * 42, 1);
    const peakTempC = Math.round(
      clamp(
        85 + (ampPct / 100) * 110 + (pressureMPa / 4.0) * 45 + weldTimeS * 32,
        120,
        Math.min(285, Math.max(135, material.meltingPointC * 0.45))
      )
    );
    heatInputKjMm = round(clamp(0.02 + (ampPct / 100) * (pressureMPa / 3.0) * weldTimeS * 0.055, 0.02, 0.14), 2);
    depthMm = round(clamp(thickness * 0.95, 0.3, 3.0), 2);
    widthMm = round(clamp(3.2 + (pressureMPa / 3.0) * 1.4, 3.0, 6.5), 2);
    hazWidthMm = 0;
    coolingValue = 55;
    coolingClass = 'Anlık (Ergime Altı Sürtünme)';
    coolingCode = 'very_fast';
    distortionLevel = 'Yok (ITAB = 0 mm, E Çok Düşük)';
    profileShape = 'usw_lap';

    if (
      material.id === 'TUNGSTEN_COPPER' ||
      (['HIGH_CE_STEEL', 'DUPLEX_SS_2205'].includes(material.id) && thickness > 3.5)
    ) {
      addDefect(
        'lack_of_fusion',
        'USW Kalın/Refrakter Kesit Sınırı — Yalnızca İnce Folyo/Tırnak',
        'critical',
        `${material.shortName} (${thickness} mm) ultrasonik titreşim enerjisini arayüze iletmek için aşırı kalın veya refrakterdir. USW yalnızca ince sünek folyo/batarya bağlantıları (Al, Cu, ince sac) için uygundur.`
      );
    }

    if (ampPct < 50 || pressureMPa < 1.4 || weldTimeS < 0.35) {
      const severe = ampPct < 38 || pressureMPa < 1.0 || weldTimeS < 0.22;
      addDefect(
        'kissing_bond',
        'Zayıf Arayüz Bağı / Eksik Kaynak (Düşük Genlik/Basınç veya Yüzey Oksit Filmi)',
        severe ? 'critical' : 'warning',
        `Titreşim genliği (%${Math.round(ampPct)}, ~${amplitudeUm} µm), sıkıştırma basıncı (${round(pressureMPa, 1)} MPa) veya kaynak süresi (${round(weldTimeS, 1)} sn) yetersiz: Yüzey oksit filmi tam parçalanamadı ve güçlü metal-metal bağ kurulamadı.`
      );
      if (ampPct < 42 || weldTimeS < 0.25) {
        addDefect(
          'oxide_defect',
          'Dağılmamış Arayüz Oksit / Kirlilik Filmi',
          severe ? 'critical' : 'warning',
          'Yetersiz akustik sürtünme enerjisi nedeniyle ince oksit tabakası arayüzde kopuk/sürekli bariyer halinde kaldı.'
        );
      }
    }

    if (ampPct > 82 || pressureMPa > 3.6 || weldTimeS > 1.5 || ampPct * pressureMPa > 245) {
      const severe = ampPct > 90 || pressureMPa > 4.4 || weldTimeS > 1.9;
      addDefect(
        'usw_foil_tear',
        'Folyo Yırtılması / Sonotrod İz Hasarı (Aşırı Genlik veya Basınç)',
        severe ? 'critical' : 'warning',
        `Aşırı ultrasonik genlik (%${Math.round(ampPct)}), yüksek sıkıştırma basıncı (${round(pressureMPa, 1)} MPa) veya uzun süre (${round(weldTimeS, 1)} sn) ince folyo/batarya tırnağında ezilme, sonotrod diş izi hasarı ve kenar yırtılması oluşturdu.`
      );
    }

    const ifaceHalfMm = 0.35;
    const bandEndMm = 0.95;
    const maxSide = 3.2;
    zonesOut = {
      mode: 'usw',
      isBilateral: true,
      fzEndMm: ifaceHalfMm,
      fzLeftMm: -ifaceHalfMm,
      fzRightMm: ifaceHalfMm,
      hazLeftMm: -bandEndMm,
      hazRightMm: bandEndMm,
      hazEndMm: bandEndMm,
      maxDistanceMm: maxSide,
      minDistanceMm: -maxSide,
      hazLeftWidthMm: 0,
      hazRightWidthMm: 0,
      leftZoneName: material.isDissimilar ? (material.leftLabel || 'ALT ŞERİT (Cu)') : 'ALT FOLYO / ŞERİT',
      rightZoneName: material.isDissimilar ? (material.rightLabel || 'ÜST ŞERİT (Al)') : 'ÜST FOLYO / ŞERİT'
    };

    const hasWeakBond = defectCodes.has('kissing_bond');
    const hasFoilTear = defectCodes.has('usw_foil_tear');
    const acousticPeak = round(clamp(14 + (ampPct / 100) * 10, 14, 24), 1);
    const samples = 72;
    for (let i = 0; i <= samples; i++) {
      const x = round(-maxSide + (2 * maxSide * i) / samples, 2);
      const ax = Math.abs(x);
      const sideBase = material.isAsymmetric ? (x < 0 ? leftBaseHV : rightBaseHV) : baseHV;
      let hv = sideBase;
      let zone = 'BM';
      let subzone = 'Ana Metal (ITAB Yok — T << T_erg)';

      if (ax <= ifaceHalfMm) {
        zone = 'IFACE';
        subzone = hasWeakBond
          ? 'USW Arayüzü (Zayıf Bağ / Oksit Filmi!)'
          : hasFoilTear
          ? 'USW Arayüzü (Folyo Ezilme / Yırtılma!)'
          : 'USW Mikro-Dalgalı Arayüz (Akustik Pekleşme)';
        if (hasWeakBond) {
          hv = sideBase - 22 * (1 - ax / ifaceHalfMm);
        } else {
          hv = sideBase + acousticPeak * Math.exp(-Math.pow(ax / 0.25, 2));
        }
      } else if (ax <= bandEndMm) {
        zone = 'TMAZ';
        subzone = 'Akustik Yüzey Teması Bandı (ITAB Yok)';
        const t = clamp((ax - ifaceHalfMm) / (bandEndMm - ifaceHalfMm), 0, 1);
        hv = hasWeakBond ? sideBase : sideBase + acousticPeak * 0.35 * (1 - t);
      }

      hv = round(clamp(hv, 40, 520), 1);
      hardnessProfile.push({ distanceMm: x, hardnessHV: hv, zone, subzone });
    }

    behaviorLabel = hasWeakBond
      ? 'USW Zayıf Arayüz Bağı (Eksik Kaynak • ITAB Yok)'
      : hasFoilTear
      ? 'USW Folyo Yırtılması / Sonotrod İz Hasarı'
      : 'USW Katı Hal Bindirme (Ergime, ITAB & IMC Yok)';
    hazTintHex = hasWeakBond || hasFoilTear ? '#ef4444' : '#22d3ee';
    solidStateMetrics = {
      type: 'USW',
      freqKhz,
      ampPct: Math.round(ampPct),
      amplitudeUm,
      pressureMPa: round(pressureMPa, 1),
      weldTimeS: round(weldTimeS, 1),
      peakTempC,
      hasWeakBond,
      hasFoilTear
    };
  }

  // Sertlik profili özet istatistikleri
  let peakHV = -Infinity;
  let minHV = Infinity;
  let peakDistanceMm = 0;
  let minDistanceMm = 0;
  for (let i = 0; i < hardnessProfile.length; i++) {
    const pt = hardnessProfile[i];
    if (pt.hardnessHV > peakHV) {
      peakHV = pt.hardnessHV;
      peakDistanceMm = pt.distanceMm;
    }
    if (pt.hardnessHV < minHV) {
      minHV = pt.hardnessHV;
      minDistanceMm = pt.distanceMm;
    }
  }
  if (!Number.isFinite(peakHV)) peakHV = baseHV;
  if (!Number.isFinite(minHV)) minHV = baseHV;

  if (method.id === 'FSW') {
    annotationText =
      material.id === 'AL_2024_T6'
        ? `W Profili • NZ: ~${round(hardnessProfile[Math.floor(hardnessProfile.length / 2)]?.hardnessHV ?? baseHV, 0)} HV | Dip: ${minHV} HV`
        : `FSW Profili • Pik: ${peakHV} HV | Min: ${minHV} HV`;
  } else if (method.id === 'EXW') {
    annotationText = defectCodes.has('exw_imc_pockets')
      ? `Kırılgan IMC Piki: ${peakHV} HV!`
      : defectCodes.has('exw_weak_bond')
      ? `Zayıf Düz Ara Yüzey (Bağ Hatası)`
      : `Dalgalı Ara Yüzey Pekleşmesi: ${peakHV} HV`;
  } else if (method.id === 'FRW') {
    annotationText = defectCodes.has('frw_cold_bond')
      ? `Soğuk Bağ / Oksit Çukuru: ${minHV} HV`
      : `FRW Dar ITAB (${hazWidthMm} mm) • Pik: ${peakHV} HV`;
  } else if (method.id === 'DFW') {
    annotationText = defectCodes.has('dfw_microvoids')
      ? `Mikro Boşluklu Ara Yüzey (%${solidStateMetrics.bondPct} Bağ)`
      : defectCodes.has('dfw_grain_growth')
      ? `Arayüz Faz Kalınlaşması: ${peakHV} HV`
      : `Bütünleşmiş Difüzyon (%${solidStateMetrics.bondPct} Bağ)`;
  } else if (method.id === 'CW') {
    annotationText = defectCodes.has('kissing_bond')
      ? `Kissing Bond / Zayıf Bağ (%${solidStateMetrics.deformationPct} Ezilme)`
      : `Soğuk Pekleşme Piki: ${peakHV} HV (ITAB Yok!)`;
  } else if (method.id === 'HPW') {
    annotationText = defectCodes.has('oxide_defect')
      ? `Oksit Kapanımı / Yetersiz Yığılma (${solidStateMetrics.tempC}°C)`
      : defectCodes.has('grain_growth')
      ? `Kaba Tane / Yanma (>0,85 T_erg): ${minHV} HV`
      : `DRX İnce Eşeksenli Bağ (${solidStateMetrics.tempC}°C): ${peakHV} HV`;
  } else if (method.id === 'USW') {
    annotationText = defectCodes.has('kissing_bond')
      ? `Zayıf Arayüz Bağı / Eksik Kaynak (USW)`
      : defectCodes.has('usw_foil_tear')
      ? `Folyo Yırtılması / Sonotrod İz Hasarı`
      : `USW Bağ (~${solidStateMetrics.peakTempC}°C, ITAB = 0 mm): ${peakHV} HV`;
  }

  const pwhtRes = applyPwhtToEvaluation({
    pwhtId: params.pwht,
    material,
    hardnessProfile,
    baseHV,
    leftBaseHV,
    rightBaseHV,
    defects,
    defectCodes,
    addDefect,
    annotationText
  });
  peakHV = pwhtRes.peakHV;
  minHV = pwhtRes.minHV;
  peakDistanceMm = pwhtRes.peakDistanceMm;
  minDistanceMm = pwhtRes.minDistanceMm;
  annotationText = pwhtRes.annotationText;

  const criticalCount = defects.filter((d) => d.severity === 'critical').length;
  const warningCount = defects.filter((d) => d.severity === 'warning').length;
  const status = criticalCount > 0 ? 'fail' : warningCount > 0 ? 'warning' : 'pass';
  const qualityScore = clamp(Math.round(100 - criticalCount * 32 - warningCount * 14), 0, 100);
  const aspectRatio = round(depthMm / Math.max(0.2, widthMm), 2);

  let summaryText = `${method.shortName} (Katı Hal — T < T_erg) | ${material.shortName}: `;
  if (method.id === 'FSW') {
    summaryText += `${solidStateMetrics.rpm} RPM, ${solidStateMetrics.feedMmS} mm/s, %${solidStateMetrics.plungePct} dalma (T_pik ≈ %${solidStateMetrics.peakTempPctTm} T_erg, TMAZ+HAZ ${hazWidthMm} mm). `;
  } else if (method.id === 'EXW') {
    summaryText += `Enerji %${solidStateMetrics.energyPct}, stand-off ${solidStateMetrics.standOffMm} mm → ${solidStateMetrics.interfaceType} (dalga genliği ${solidStateMetrics.waveAmpMm} mm). `;
  } else if (method.id === 'FRW') {
    summaryText += `Sürtünme ${solidStateMetrics.frictionTimeS} sn, yığma ${solidStateMetrics.upsetMPa} MPa → çapak ${solidStateMetrics.flashMm} mm, kısalma ${solidStateMetrics.upsetMm} mm, ITAB ${hazWidthMm} mm. `;
  } else if (method.id === 'DFW') {
    summaryText += `Vakum fırını %${solidStateMetrics.tempPctTm} T_m(K) (~${solidStateMetrics.tempC} °C / ${solidStateMetrics.tempK} K), ${solidStateMetrics.pressureMPa} MPa, ${solidStateMetrics.holdMin} dk → difüzyon bağı %${solidStateMetrics.bondPct}. `;
  } else if (method.id === 'CW') {
    summaryText += `Oda sıcaklığı (E ≈ 0, ITAB yok), %${solidStateMetrics.deformationPct} ezilme, ${solidStateMetrics.pressureMPa} MPa pres, %${solidStateMetrics.cleanlinessPct} yüzey temizliği → çapak ${solidStateMetrics.flashMm} mm. `;
  } else if (method.id === 'HPW') {
    summaryText += `%${solidStateMetrics.tempPctTm} T_erg (~${solidStateMetrics.tempC}°C), ${solidStateMetrics.pressureMPa} MPa yığılma, ${solidStateMetrics.holdSec} sn → simetrik şişkinlik ${solidStateMetrics.upsetCollarMm} mm. `;
  } else if (method.id === 'USW') {
    summaryText += `${solidStateMetrics.freqKhz} kHz, genlik %${solidStateMetrics.ampPct} (~${solidStateMetrics.amplitudeUm} µm), baskı ${solidStateMetrics.pressureMPa} MPa, süre ${solidStateMetrics.weldTimeS} sn → T_pik ≈ ${solidStateMetrics.peakTempC}°C (E = ${heatInputKjMm} kJ/mm, ITAB = 0 mm). `;
  }
  summaryText +=
    status === 'pass'
      ? `Sıvı havuz ve ark olmadan hatasız katı hal birleştirme sağlandı (${annotationText}).`
      : `${defects.length} adet katı hal proses bulgusu tespit edildi: ${defects.map((d) => d.title).join('; ')}.`;
  if (pwhtRes.pwhtInfo.active && pwhtRes.pwhtInfo.note) {
    summaryText += ` [PWHT: ${pwhtRes.pwhtInfo.note}]`;
  }

  return {
    params: {
      method: method.id,
      material: material.id,
      polarity: 'NONE',
      shielding: method.defaultShielding || 'NONE',
      consumable: null,
      tungsten: null,
      pwht: pwhtRes.pwhtId,
      current: cur,
      speed: spd,
      preheat: p3,
      thickness
    },
    pwhtInfo: pwhtRes.pwhtInfo,
    consumableInfo: null,
    tungstenInfo: null,
    isSolidState: true,
    solidStateMetrics,
    effectiveMethodLabel: `${method.shortName} [Katı Hal]`,
    heatInputKjMm,
    voltage: 0,
    beamPowerKw: null,
    rswCurrentKa: null,
    dilutionPct: null,
    schaefflerZone: null,
    coolingRate: {
      class: coolingClass,
      code: coolingCode,
      valueCPerSec: coolingValue
    },
    penetration: {
      depthMm,
      widthMm,
      aspectRatio,
      isKeyhole: false,
      isNugget: false,
      profileShape
    },
    hazWidthMm,
    distortionLevel,
    zones: zonesOut,
    hardnessProfile,
    hardnessSummary: {
      baseHV,
      peakHV,
      minHV,
      peakDistanceMm,
      minDistanceMm,
      behaviorLabel,
      annotationText,
      isBilateral: true,
      leftBaseHV,
      rightBaseHV,
      leftLabel: material.leftLabel || (method.id === 'FRW' ? 'SOL MİL' : 'SOL'),
      rightLabel: material.rightLabel || (method.id === 'FRW' ? 'SAĞ MİL' : 'SAĞ'),
      leftHazWidthMm: hazWidthMm,
      rightHazWidthMm: hazWidthMm
    },
    defects,
    status,
    qualityScore,
    summaryText,
    visualHints: {
      visualType: 'solid_state',
      torchStyle: method.torchStyle,
      solidState: true,
      solidStateType: method.id,
      flameType: null,
      hasSlag: false,
      showSpatter: false,
      showZnFume: false,
      showLaserReflection: false,
      showCathodicCleaning: false,
      showKeyhole: false,
      showNugget: false,
      beadColorHex,
      hazTintHex
    }
  };
}

/**
 * Verilen proses ve malzeme parametrelerine göre mühendislik çıktılarını,
 * Sertlik–Mesafe (ITAB) profilini ve metalurjik kaynak hatalarını hesaplar.
 *
 * @param {Object} params
 * @param {string} params.method     METHODS anahtarı
 * @param {string} params.material   MATERIALS anahtarı
 * @param {string} params.polarity   POLARITIES anahtarı ('DCEN'|'DCEP'|'AC')
 * @param {string} params.shielding  SHIELDING anahtarı
 * @param {number} params.current    Akım [A] (LBW/EBW'de güç eşdeğeri, RSW'de 250≈15kA)
 * @param {number} params.speed      İlerleme hızı [mm/s]
 * @param {number} params.preheat    Ön ısıtma sıcaklığı [°C] (0..400)
 * @param {number} [params.thickness] Opsiyonel parça kalınlığı [mm] (varsayılan 6)
 */
// ----------------------------------------------------------------------------
// ALÜMİNOTERMİK / TERMİT KAYNAĞI (TW — Fe₂O₃ + 2Al → 2Fe + Al₂O₃ + Isı ~2700°C)
// ----------------------------------------------------------------------------
function evaluateThermitWeld(params, method, material) {
  const defects = [];
  const defectCodes = new Set();
  const addDefect = (code, title, severity, explanation) => {
    if (defectCodes.has(code)) {
      const existing = defects.find((d) => d.code === code);
      if (existing && severity === 'critical' && existing.severity !== 'critical') {
        existing.severity = 'critical';
        existing.explanation = explanation;
      }
      return;
    }
    defectCodes.add(code);
    defects.push({ code, title, severity, explanation });
  };

  const pRange = method.preheatRange || { min: 0, max: 1050, default: 900 };
  const rawC = Number(params.current ?? method.currentRange.default);
  const rawS = Number(params.speed ?? method.speedRange.default);
  const rawP = Number(params.preheat ?? pRange.default);
  const rawT = Number(params.thickness ?? 36);

  const chargePct = clamp(Number.isFinite(rawC) ? rawC : method.currentRange.default, 60, 145);
  const gapMm = clamp(Number.isFinite(rawS) ? rawS : method.speedRange.default, 12, 44);
  const preheat = clamp(Number.isFinite(rawP) ? rawP : pRange.default, 0, 1050);
  const thickness = clamp(Number.isFinite(rawT) ? rawT : 36, 8, 100);

  const reactionTempC = Math.round(clamp(2620 + (chargePct - 80) * 1.8, 2600, 2750));
  const heatInputKjMm = round(clamp(2.35 + (chargePct / 100) * 1.30 + (gapMm / 25) * 0.60, 2.0, 5.1), 2);
  const hazWidthMm = round(clamp(10.5 + heatInputKjMm * 1.65 + preheat * 0.005, 11.0, 22.0), 2);
  const fillRatio = (chargePct / 100) / (gapMm / 25);

  const coolingValue = round(clamp(46 - preheat * 0.042, 4.5, 48), 1);
  let coolingClass = 'Yavaş (İdeal Ray Soğuması)';
  let coolingCode = 'slow';
  if (coolingValue >= 28) {
    coolingClass = 'Hızlı (Soğuk Ray Chill)';
    coolingCode = 'fast';
  } else if (coolingValue >= 14) {
    coolingClass = 'Orta (Yetersiz Ön Isıtma)';
    coolingCode = 'medium';
  }

  const baseHV = material.baseHardnessHV;
  const isNonFerrous = ['AL_2024_T6', 'TI_6AL_4V', 'BRASS_CUZN', 'STEEL_AL_CLAD', 'TUNGSTEN_COPPER', 'COLD_WORKED_METAL', 'ASYM_COLD_WORKED'].includes(material.id);
  const isStainless = ['AUSTENITIC_SS', 'DUPLEX_SS_2205', 'FERRITIC_SS_430'].includes(material.id);

  if (isNonFerrous) {
    addDefect(
      'hot_crack',
      'Alüminotermik Demir Döküm Uyumsuzluğu (~2700 °C Sıvı Fe)',
      'critical',
      `Termit tepkimesi (Fe₂O₃ + 2Al) ~${reactionTempC} °C saf sıvı çelik üretir; düşük ergime noktalı veya demir dışı ${material.shortName} parçaları eritip tahrip eder ve kırılgan intermetalik fazlar oluşturur.`
    );
  } else if (isStainless) {
    addDefect(
      'sensitization',
      'Alaşımsız Sıvı Fe Termit Dolgusu — Paslanmazlık & Faz Dengesi Kaybı',
      'critical',
      `${material.shortName} gibi Cr–Ni alaşımlı paslanmaz çeliklerde alaşımsız termit demiri hem korozyon direncini hem de östenit/ferrit faz dengesini bozar.`
    );
  }

  if (material.id === 'HIGH_CE_STEEL' && preheat < 250) {
    addDefect(
      'cold_crack',
      'Soğuk Çatlak & Hızlı Soğuma Martenziti (Kritik Düşük Ray Ön Isıtması)',
      'critical',
      `Yüksek C_eş ray çeliğinde ön ısıtma (${Math.round(preheat)} °C) kritik derecede düşük! Soğuk ray gövdesi döküm sınırında su verme (chill) etkisi yaparak kırılgan martenzit ve soğuk çatlak doğurur (literatür standardı: 750–1000 °C, ideal ~850–950 °C).`
    );
    if (preheat < 140) {
      addDefect(
        'slag',
        'Al₂O₃ Cüruf Kapanımı (Soğuk Kalıp Erken Donması)',
        preheat < 80 ? 'critical' : 'warning',
        `Ön ısıtmasız kalıpta (${Math.round(preheat)} °C) yoğunluğu düşük Al₂O₃ korund cürufu üst havuza yüzemeden erken katılaşarak döküm içine hapsolur.`
      );
    }
  } else if (material.id === 'HIGH_CE_STEEL' && preheat < 750) {
    addDefect(
      'cold_crack',
      'Yetersiz Ray Ucu Ön Isıtması (750–1000 °C Gerekir)',
      'warning',
      `${Math.round(preheat)} °C ön ısıtma (özellikle 250–450 °C gibi düşük ark ön ısıtma değerleri) termit ray kaynağı için yetersizdir! Ray uçlarının nemini almak, soğuma hızını kontrol etmek ve martenzit/eksik ergime riskini önlemek için literatür standardı 750–1000 °C (hedef ~850–950 °C) uygulanmalıdır.`
    );
  } else if (material.id === 'HIGH_CE_STEEL' && preheat > 1000) {
    addDefect(
      'oxide_defect',
      'Aşırı Ray Ucu Ön Isıtması (> 1000 °C) — Tufal & Tane Kabalaşması',
      'warning',
      `Ön ısıtma (${Math.round(preheat)} °C) 1000 °C üstüne çıktığında ray alın yüzeyinde aşırı oksidasyon/tufal ve ITAB tane kabalaşması oluşur (ideal: 750–1000 °C).`
    );
  } else if ((material.id === 'LOW_CARBON_STEEL' || material.id === 'DISSIMILAR_CS_304') && preheat < 150) {
    addDefect(
      'slag',
      'Al₂O₃ Cüruf Kapanımı & Kalıp Nemi Riski (Yetersiz Ön Isıtma)',
      preheat < 90 ? 'critical' : 'warning',
      `Kalıp ve profil uçları yeterince ön ısıtılmadığı (${Math.round(preheat)} °C) için nem ve erken katılaşma Al₂O₃ cüruf kapanımına yol açar.`
    );
  }

  if (chargePct < 85 || gapMm > 34 || fillRatio < 0.78) {
    const sev = chargePct < 78 || gapMm > 38 || fillRatio < 0.70 ? 'critical' : 'warning';
    addDefect(
      'shrinkage_cavity',
      'Çekme Boşluğu (Shrinkage Cavity — Yetersiz Termit Şarjı / Geniş Kalıp)',
      sev,
      `Termit şarjı (%${Math.round(chargePct)}) ile döküm aralığı (${Math.round(gapMm)} mm, dolum oranı ${round(fillRatio, 2)}) dengesiz: Sıvı çelik katılaşırken büzülmeyi besleyemedi ve üst merkezde çekme boşluğu açıldı.`
    );
    addDefect(
      'slag',
      'Al₂O₃ Korund Cüruf Kapanımı (Yetersiz Besleyici Yüzdürmesi)',
      sev,
      'Düşük sıvı çelik hacmi Al₂O₃ cüruf tabakasını besleyici yükseltecine yeterince yukarı taşıyamadığı için dikiş içinde cüruf kapanımı kaldı.'
    );
  } else if (gapMm < 18) {
    const sev = gapMm < 15 ? 'critical' : 'warning';
    addDefect(
      'slag',
      'Al₂O₃ Cüruf Kapanımı (Dar Kalıp Aralığı)',
      sev,
      `Kalıp döküm aralığı (${Math.round(gapMm)} mm) çok dar: Al₂O₃ cüruf akışı kısıtlanıp kalıp içinde sıkıştı.`
    );
    addDefect(
      'lack_of_fusion',
      'Ray Ucu Eksik Ergimesi (Dar Döküm Boşluğu)',
      sev,
      'Yeterli sıvı çelik kütlesi ray/profil alın yüzeylerine geçemediği için eksik ergime (soğuk döküm) oluştu.'
    );
  } else if (chargePct > 125 || fillRatio > 1.32) {
    addDefect(
      'grain_growth',
      'Aşırı Kaba Döküm Dendritleri & Kalıp Taşması (Aşırı Şarj)',
      chargePct > 135 ? 'critical' : 'warning',
      `Aşırı termit şarjı (%${Math.round(chargePct)}) ısı girdisini ve soğuma süresini gereksiz uzatarak aşırı kaba döküm dendritleri ve kalıp taşması oluşturdu.`
    );
  }

  const fzEndMm = round(clamp(gapMm * 0.56, 8.0, 26.0), 2);
  const hazEndMm = round(fzEndMm + hazWidthMm, 2);
  const maxSide = round(hazEndMm + 8.0, 1);

  const zonesOut = {
    mode: 'tw',
    isBilateral: true,
    fzEndMm,
    fzLeftMm: -fzEndMm,
    fzRightMm: fzEndMm,
    hazLeftMm: -hazEndMm,
    hazRightMm: hazEndMm,
    hazEndMm,
    maxDistanceMm: maxSide,
    minDistanceMm: -maxSide,
    hazLeftWidthMm: hazWidthMm,
    hazRightWidthMm: hazWidthMm,
    leftZoneName: 'SOL RAY / PROFİL',
    rightZoneName: 'SAĞ RAY / PROFİL'
  };

  const coldMartensite = material.id === 'HIGH_CE_STEEL' && preheat < 750;
  const martensiteGain = coldMartensite ? clamp((750 - preheat) * 0.34, 45, 225) : 0;
  const hardnessProfile = [];
  const samples = 84;
  for (let i = 0; i <= samples; i++) {
    const x = round(-maxSide + (2 * maxSide * i) / samples, 2);
    const ax = Math.abs(x);
    let hv = baseHV;
    let zone = 'BM';
    let subzone = 'Ana Metal (Ray / Kalın Çelik Profil)';

    if (ax <= fzEndMm) {
      zone = 'FZ';
      subzone = defectCodes.has('shrinkage_cavity')
        ? 'Kaba Dendritik Döküm FZ (Çekme Boşluğu!)'
        : 'Kaba Dendritik Alüminotermik Döküm (FZ)';
      const u = ax / Math.max(0.1, fzEndMm);
      hv = (material.id === 'HIGH_CE_STEEL' ? 235 : baseHV + 35) + (coldMartensite ? martensiteGain * 0.25 : 0) + 12 * u * u;
      if (defectCodes.has('shrinkage_cavity') && ax < fzEndMm * 0.25) {
        hv -= 45 * (1 - ax / (fzEndMm * 0.25));
      }
    } else if (ax <= hazEndMm) {
      zone = 'HAZ';
      const t = clamp((ax - fzEndMm) / Math.max(0.1, hazWidthMm), 0, 1);
      if (t >= 0.68 && t <= 0.96) {
        // Ray çeliği TW dış ITAB kenarında (Ac₁ altı) yumuşamış küreselleşmiş perlit çukuru
        subzone = 'Yumuşamış Dış ITAB Çukuru (Ac₁ Altı Küreselleşmiş Perlit)';
        const trough = Math.sin(((t - 0.68) / 0.28) * Math.PI);
        const drop = material.id === 'HIGH_CE_STEEL' ? 32 : 24;
        hv = baseHV - drop * trough;
      } else if (coldMartensite) {
        subzone = 'Geniş ITAB (Yetersiz Ön Isıtma — Martenzit Riski!)';
        hv = baseHV + martensiteGain * Math.exp(-Math.pow((t - 0.16) / 0.28, 2));
      } else {
        subzone = 'Geniş Kaba Taneli Döküm ITAB';
        hv = baseHV + 34 * Math.pow(Math.max(0, 1 - t / 0.68), 1.3) - (defectCodes.has('grain_growth') ? 14 * (1 - t) : 0);
      }
    }

    hv = round(clamp(hv, 45, 580), 1);
    hardnessProfile.push({ distanceMm: x, hardnessHV: hv, zone, subzone });
  }

  let peakHV = -Infinity;
  let minHV = Infinity;
  let peakDistanceMm = 0;
  let minDistanceMm = 0;
  for (const pt of hardnessProfile) {
    if (pt.hardnessHV > peakHV) { peakHV = pt.hardnessHV; peakDistanceMm = pt.distanceMm; }
    if (pt.hardnessHV < minHV) { minHV = pt.hardnessHV; minDistanceMm = pt.distanceMm; }
  }
  let annotationText = coldMartensite
    ? `Yetersiz Ön Isıtma (${Math.round(preheat)} °C) • Pik: ${peakHV} HV`
    : defectCodes.has('shrinkage_cavity')
    ? `Çekme Boşluğu & Al₂O₃ Cüruf Riski`
    : `Döküm FZ • Yumuşamış Dış ITAB Çukuru: ${minHV} HV`;

  const pwhtRes = applyPwhtToEvaluation({
    pwhtId: params.pwht,
    material,
    hardnessProfile,
    baseHV,
    leftBaseHV: baseHV,
    rightBaseHV: baseHV,
    defects,
    defectCodes,
    addDefect,
    annotationText
  });
  peakHV = pwhtRes.peakHV;
  minHV = pwhtRes.minHV;
  peakDistanceMm = pwhtRes.peakDistanceMm;
  minDistanceMm = pwhtRes.minDistanceMm;
  annotationText = pwhtRes.annotationText;

  const criticalCount = defects.filter((d) => d.severity === 'critical').length;
  const warningCount = defects.filter((d) => d.severity === 'warning').length;
  const status = criticalCount > 0 ? 'fail' : warningCount > 0 ? 'warning' : 'pass';
  const qualityScore = clamp(Math.round(100 - criticalCount * 32 - warningCount * 14), 0, 100);
  const depthMm = round(thickness, 2);
  const widthMm = round(gapMm * 1.12, 2);
  const aspectRatio = round(depthMm / Math.max(0.2, widthMm), 2);

  let summaryText = `${method.shortName} (Fe₂O₃ + 2Al → 2Fe + Al₂O₃, ~${reactionTempC} °C) | ${material.shortName}: `;
  summaryText += `Termit şarjı %${Math.round(chargePct)}, kalıp aralığı ${Math.round(gapMm)} mm (dolum ${round(fillRatio, 2)}), ön ısıtma ${Math.round(preheat)} °C → E = ${heatInputKjMm} kJ/mm, geniş ITAB ${hazWidthMm} mm. `;
  summaryText +=
    status === 'pass'
      ? `Ön ısıtmalı ve dengeli alüminotermik döküm tamamlandı (${annotationText}).`
      : `${defects.length} adet döküm/termal kusur tespit edildi: ${defects.map((d) => d.title).join('; ')}.`;
  if (pwhtRes.pwhtInfo.active && pwhtRes.pwhtInfo.note) {
    summaryText += ` [PWHT: ${pwhtRes.pwhtInfo.note}]`;
  }

  return {
    params: {
      method: method.id,
      material: material.id,
      polarity: 'NONE',
      shielding: 'NONE',
      consumable: null,
      tungsten: null,
      pwht: pwhtRes.pwhtId,
      current: chargePct,
      speed: gapMm,
      preheat,
      thickness
    },
    pwhtInfo: pwhtRes.pwhtInfo,
    consumableInfo: null,
    tungstenInfo: null,
    isSolidState: false,
    isThermit: true,
    thermitMetrics: {
      reactionTempC,
      chargePct: Math.round(chargePct),
      gapMm: Math.round(gapMm),
      fillRatio: round(fillRatio, 2),
      hasShrinkage: defectCodes.has('shrinkage_cavity'),
      hasAl2O3Slag: defectCodes.has('slag')
    },
    effectiveMethodLabel: `${method.shortName} [Ekzotermik Döküm]`,
    heatInputKjMm,
    voltage: 0,
    beamPowerKw: null,
    rswCurrentKa: null,
    dilutionPct: 35,
    schaefflerZone: isStainless ? 'Uyumsuz Alaşımsız Fe Dökümü' : 'Alaşımlı / Karbon Çeliği Döküm (F+P)',
    coolingRate: {
      class: coolingClass,
      code: coolingCode,
      valueCPerSec: coolingValue
    },
    penetration: {
      depthMm,
      widthMm,
      aspectRatio,
      isKeyhole: false,
      isNugget: false,
      profileShape: 'tw_cast'
    },
    hazWidthMm,
    distortionLevel: 'Düşük (Kalıplı Döküm)',
    zones: zonesOut,
    hardnessProfile,
    hardnessSummary: {
      baseHV,
      peakHV,
      minHV,
      peakDistanceMm,
      minDistanceMm,
      behaviorLabel: coldMartensite
        ? 'TW Soğuk Ray Chill Martenziti & Soğuk Çatlak'
        : 'TW Kaba Dendritik Döküm + Geniş ITAB',
      annotationText,
      isBilateral: true,
      leftBaseHV: baseHV,
      rightBaseHV: baseHV,
      leftLabel: 'SOL RAY',
      rightLabel: 'SAĞ RAY',
      leftHazWidthMm: hazWidthMm,
      rightHazWidthMm: hazWidthMm
    },
    defects,
    status,
    qualityScore,
    summaryText,
    visualHints: {
      visualType: 'thermit',
      torchStyle: 'tw',
      customRig: true,
      flameType: null,
      hasSlag: true,
      slagStyle: 'al2o3_thermit',
      showSpatter: true,
      showZnFume: false,
      showLaserReflection: false,
      showCathodicCleaning: false,
      showKeyhole: false,
      showNugget: false,
      beadColorHex: '#8d96a1',
      hazTintHex: coldMartensite ? '#ef4444' : '#f97316'
    }
  };
}

// ----------------------------------------------------------------------------
// ELEKTROCURUF KAYNAĞI (ESW — Dikey Tek Paso, Cüruf Dirençli Ergitme)
// ----------------------------------------------------------------------------
function evaluateElectroslagWeld(params, method, material) {
  const defects = [];
  const defectCodes = new Set();
  const addDefect = (code, title, severity, explanation) => {
    if (defectCodes.has(code)) {
      const existing = defects.find((d) => d.code === code);
      if (existing && severity === 'critical' && existing.severity !== 'critical') {
        existing.severity = 'critical';
        existing.explanation = explanation;
      }
      return;
    }
    defectCodes.add(code);
    defects.push({ code, title, severity, explanation });
  };

  const pRange = method.preheatRange || { min: 20, max: 85, default: 45 };
  const rawC = Number(params.current ?? method.currentRange.default);
  const rawS = Number(params.speed ?? method.speedRange.default);
  const rawP = Number(params.preheat ?? pRange.default);
  const rawT = Number(params.thickness ?? 65);

  const currentA = clamp(Number.isFinite(rawC) ? rawC : method.currentRange.default, 260, 920);
  const climbSpeedMmS = clamp(Number.isFinite(rawS) ? rawS : method.speedRange.default, 0.2, 1.8);
  const slagDepthMm = clamp(Number.isFinite(rawP) ? rawP : pRange.default, 20, 85);
  const thickness = clamp(Number.isFinite(rawT) ? rawT : 65, 20, 160);

  const voltage = round(clamp(34 + (currentA - 300) * 0.022 + (45 - slagDepthMm) * 0.12, 32, 54), 1);
  const slagTempC = Math.round(clamp(1690 + (currentA - 300) * 0.36 - (slagDepthMm - 45) * 1.8, 1700, 1950));
  const heatInputKjMm = round(clamp((0.88 * voltage * currentA) / (1000 * Math.max(0.2, climbSpeedMmS)), 9.5, 44.0), 2);
  const hazWidthMm = round(clamp(11.5 + Math.sqrt(heatInputKjMm) * 2.0, 13.0, 26.0), 1);
  const coolingValue = round(clamp(22 / Math.sqrt(heatInputKjMm), 2.0, 7.2), 1);
  const coolingClass = 'Çok Yavaş (ESW Cüruf Direnci)';
  const coolingCode = 'slow';

  const baseHV = material.baseHardnessHV;
  const isNonFerrous = [
    'AL_2024_T6', 'TI_6AL_4V', 'BRASS_CUZN', 'STEEL_AL_CLAD',
    'TUNGSTEN_COPPER', 'COLD_WORKED_METAL', 'ASYM_COLD_WORKED'
  ].includes(material.id);

  if (isNonFerrous) {
    addDefect(
      'hot_crack',
      'ESW Malzeme Uyumsuzluğu — Çok Kalın Çelik Yöntemi',
      'critical',
      `Elektrocuruf kaynağı (ESW) ~${slagTempC} °C dirençli cüruf banyosuyla çok kalın yapısal çelik levhalar (40–150 mm) için tasarlanmıştır; ${material.shortName} parçaları aşırı ısınmayla eritip tahrip eder.`
    );
  } else if (material.id === 'DUPLEX_SS_2205') {
    addDefect(
      'sigma_phase',
      'ESW Çok Yavaş Soğuma — Yoğun Kırılgan σ (Sigma) Fazı',
      'critical',
      'ESW aşırı yüksek ısı girdisi Dubleks 2205\'i 560–980 °C bandında uzun süre tutarak yıkıcı σ fazı çökelmesine yol açar.'
    );
  } else if (material.id === 'FERRITIC_SS_430') {
    addDefect(
      'grain_growth',
      'ESW Aşırı Isı Girdisi — Dev Ferrit Tane Gevrekliği (İnceltilemez)',
      'critical',
      'Allotropik dönüşümsüz AISI 430\'da ESW ısısı PWHT ile inceltilemeyen dev ferrit taneleri ve şiddetli gevreklik üretir.'
    );
  } else if (material.id === 'AUSTENITIC_SS') {
    addDefect(
      'sensitization',
      'ESW Çok Yavaş Soğuma — Yoğun Cr₂₃C₆ Duyarlılaşması',
      'critical',
      'ESW yüksek ısı girdisi AISI 304\'ü 450–850 °C duyarlılaşma aralığında çok uzun süre tutarak taneler arası korozyon doğurur.'
    );
  }

  if (currentA < 460 || slagDepthMm > 60 || climbSpeedMmS > 1.25) {
    const severe = currentA < 400 || slagDepthMm > 70 || climbSpeedMmS > 1.45;
    addDefect(
      'lack_of_fusion',
      'Yan Duvar Birleşmeme (Lack of Fusion — Düşük Akım / Aşırı Derin Cüruf Banyosu)',
      severe ? 'critical' : 'warning',
      `Düşük akım (${Math.round(currentA)} A), aşırı derin cüruf banyosu (${Math.round(slagDepthMm)} mm) veya hızlı dikey ilerleme (${round(climbSpeedMmS, 1)} mm/s) nedeniyle kalın levha yan duvarları tam ergimedi.`
    );
  }

  if (slagDepthMm < 30) {
    addDefect(
      'slag',
      'Sığ Cüruf Banyosu — Ark Çakması & Cüruf Kapanımı',
      slagDepthMm < 25 ? 'critical' : 'warning',
      `Cüruf banyosu (${Math.round(slagDepthMm)} mm) fazla sığ: Kararlı Joule direnç rejimi bozulup açık ark çakması ve cüruf kapanımı oluştu (ideal: 35–55 mm).`
    );
  }

  const overheatCrit = currentA > 700 || climbSpeedMmS < 0.45 || currentA / Math.max(0.2, climbSpeedMmS) > 1350;
  if (overheatCrit) {
    const severe = currentA > 780 || climbSpeedMmS <= 0.30 || currentA / Math.max(0.2, climbSpeedMmS) > 1650;
    addDefect(
      'hot_crack',
      'Merkez Hattı Sıcak Çatlağı (Dik Form Faktörü & Kaba Sütunsal Dendrit Ayrışması)',
      severe ? 'critical' : 'warning',
      `Aşırı yüksek akım (${Math.round(currentA)} A) veya çok yavaş dikey hız (${round(climbSpeedMmS, 1)} mm/s) derin/dar banyo form faktörü yarattı; kaba sütunsal dendritler merkezde büzülme gerilmesiyle yırtıldı.`
    );
    addDefect(
      'grain_growth',
      'Aşırı Kaba Sütunsal Dendrit & Dev Taneli ITAB (CGHAZ)',
      severe ? 'critical' : 'warning',
      `Çok yüksek ısı girdisi (${heatInputKjMm} kJ/mm) ve çok yavaş soğuma (${coolingValue} °C/s) dev taneli CGHAZ oluşturarak Charpy darbe tokluğunu kritik düzeye düşürdü.`
    );
  }

  const isSteelTarget = ['LOW_CARBON_STEEL', 'HIGH_CE_STEEL', 'DISSIMILAR_CS_304'].includes(material.id);
  const pwhtId = params.pwht || 'NONE';
  const pwhtRefined = isSteelTarget && pwhtId === 'NORMALIZE_910';
  const pwhtTemperedOnly = isSteelTarget && pwhtId === 'TEMPER_650';
  if (isSteelTarget && !overheatCrit && !pwhtRefined) {
    addDefect(
      'grain_growth',
      pwhtTemperedOnly
        ? '650 °C Menevişleme Kaba ESW Tanelerini İnceltemez — ~910 °C Normalizasyon Gerekir'
        : 'Çok Geniş Kaba Taneli ITAB (CGHAZ) & Düşük Charpy Tokluğu — ~910 °C Normalizasyon Önerilir',
      'warning',
      pwhtTemperedOnly
        ? `650 °C gerilim giderme/menevişleme Ac₁ sıcaklığının altında kaldığından kalıntı gerilmeyi azaltır fakat ESW'nin kaba sütunsal döküm ve dev CGHAZ (${hazWidthMm} mm) östenit tanelerini inceltmez! Darbe tokluğunu belirgin artırmak için ~910 °C Normalizasyon (Ac₃ üstü + havada soğuma) uygulanmalıdır.`
        : `ESW dikey tek paso işlemi doğası gereği çok yüksek ısı girdisi (${heatInputKjMm} kJ/mm) ve çok geniş CGHAZ (${hazWidthMm} mm) üretir. Kaba sütunsal döküm ve CGHAZ tanelerini incelterek Charpy darbe tokluğunu artırmak için ~910 °C Normalizasyon uygulanmalıdır.`
    );
  }

  const fzEndMm = round(clamp(12 + (currentA / 560) * 4.5, 11.0, 22.0), 1);
  const hazEndMm = round(fzEndMm + hazWidthMm, 1);
  const maxSide = round(hazEndMm + 9.0, 1);

  const zonesOut = {
    mode: 'esw',
    isBilateral: true,
    fzEndMm,
    fzLeftMm: -fzEndMm,
    fzRightMm: fzEndMm,
    hazLeftMm: -hazEndMm,
    hazRightMm: hazEndMm,
    hazEndMm,
    maxDistanceMm: maxSide,
    minDistanceMm: -maxSide,
    hazLeftWidthMm: hazWidthMm,
    hazRightWidthMm: hazWidthMm,
    leftZoneName: 'SOL KALIN LEVHA',
    rightZoneName: 'SAĞ KALIN LEVHA'
  };

  const hasLof = defectCodes.has('lack_of_fusion');
  const hasHotCrack = defectCodes.has('hot_crack');
  const hardnessProfile = [];
  const samples = 84;
  for (let i = 0; i <= samples; i++) {
    const x = round(-maxSide + (2 * maxSide * i) / samples, 2);
    const ax = Math.abs(x);
    let hv = baseHV;
    let zone = 'BM';
    let subzone = 'Ana Metal (Kalın Yapısal Çelik Levha)';

    if (ax <= fzEndMm) {
      zone = 'FZ';
      subzone = hasHotCrack
        ? 'Kaba Sütunsal Döküm FZ (Merkez Sıcak Çatlağı!)'
        : pwhtRefined
        ? '~910 °C Normalize Edilmiş İnce Eşeksenli ESW Kaynak Metali'
        : pwhtTemperedOnly
        ? '650 °C Menevişlenmiş Kaba Sütunsal ESW FZ (Tane İncelmez!)'
        : 'Kaba Sütunsal Döküm Dendritleri (ESW FZ)';
      const t = ax / Math.max(1, fzEndMm);
      hv = baseHV + (material.id === 'HIGH_CE_STEEL' ? 68 : 34) * (1 - 0.14 * t * t);
      if (hasHotCrack && ax < 2.2) hv -= 26;
      if (hasLof && ax > fzEndMm - 2.6) hv -= 28;
    } else if (ax <= hazEndMm) {
      zone = 'HAZ';
      const u = (ax - fzEndMm) / Math.max(1, hazWidthMm);
      subzone = u < 0.55
        ? (pwhtRefined
            ? '~910 °C Normalize Edilmiş İnce Eşeksenli ITAB'
            : pwhtTemperedOnly
            ? '650 °C Menevişlenmiş Dev Taneli CGHAZ (Tane İncelmez!)'
            : 'Çok Geniş Kaba Taneli ITAB (CGHAZ)')
        : 'İnce Taneli Geçiş ITAB (FGHAZ)';
      const hazGain = material.id === 'HIGH_CE_STEEL' ? 92 : 44;
      hv = baseHV + hazGain * Math.pow(Math.max(0, 1 - u), 1.35);
    }

    hv = round(clamp(hv, 60, 480), 1);
    hardnessProfile.push({ distanceMm: x, hardnessHV: hv, zone, subzone });
  }

  const pwhtRes = applyPwhtToEvaluation({
    pwhtId,
    material,
    hardnessProfile,
    baseHV,
    leftBaseHV: baseHV,
    rightBaseHV: baseHV,
    defects,
    defectCodes,
    addDefect,
    annotationText: pwhtRefined
      ? `ESW + ~910 °C Normalizasyon: İnce Eşeksenli Yapı (${hazWidthMm} mm)`
      : pwhtTemperedOnly
      ? `650 °C Menevişleme: Kaba CGHAZ Korundu (${hazWidthMm} mm)`
      : `Kaba CGHAZ (${hazWidthMm} mm) • E = ${heatInputKjMm} kJ/mm`
  });

  if (pwhtRefined) {
    pwhtRes.pwhtInfo.note =
      'ESW sonrası uygulanan ~910 °C Normalizasyon (Ac₃ üstü östenitleme + havada soğuma) kaba sütunsal döküm ve dev CGHAZ tanelerini gerçekten incelterek Charpy darbe tokluğunu belirgin biçimde yükseltti.';
  } else if (pwhtTemperedOnly) {
    pwhtRes.pwhtInfo.note =
      '650 °C Gerilim Giderme / Menevişleme Ac₁ altında kaldığı için kalıntı gerilmeleri azaltır fakat ESW\'nin kaba sütunsal döküm ve dev CGHAZ tanelerini İNCELTEMEZ; ~910 °C Normalizasyon gereklidir.';
  }

  const criticalCount = defects.filter((d) => d.severity === 'critical').length;
  const warningCount = defects.filter((d) => d.severity === 'warning').length;
  const status = criticalCount > 0 ? 'fail' : warningCount > 0 ? 'warning' : 'pass';
  const qualityScore = clamp(Math.round(100 - criticalCount * 32 - warningCount * 14), 0, 100);
  const depthMm = round(thickness, 1);
  const widthMm = round(fzEndMm * 2, 1);

  let summaryText = `ESW (Elektrocuruf — Dikey Tek Paso) | ${material.shortName} (${thickness} mm): I = ${Math.round(currentA)} A, v_dikey = ${round(climbSpeedMmS, 1)} mm/s, h_cüruf = ${Math.round(slagDepthMm)} mm (T_cüruf ≈ ${slagTempC} °C, E = ${heatInputKjMm} kJ/mm, CGHAZ = ${hazWidthMm} mm). `;
  summaryText += status === 'pass'
    ? 'Ergimiş iletken cürufun elektrik direnciyle yan duvar birleşmeme ve merkez sıcak çatlağı olmadan tek pasoda birleşti; ~910 °C Normalizasyon ile kaba CGHAZ taneleri inceltilip darbe tokluğu yükseltildi.'
    : `${defects.length} adet ESW bulgusu tespit edildi: ${defects.map((d) => d.title).join('; ')}.`;

  return {
    params: {
      method: method.id,
      material: material.id,
      polarity: 'NONE',
      shielding: 'GRANULAR_FLUX',
      consumable: null,
      tungsten: null,
      pwht: pwhtRes.pwhtId,
      current: currentA,
      speed: climbSpeedMmS,
      preheat: slagDepthMm,
      thickness
    },
    pwhtInfo: pwhtRes.pwhtInfo,
    consumableInfo: null,
    tungstenInfo: null,
    isSolidState: false,
    isThermit: false,
    isElectroslag: true,
    eswMetrics: {
      currentA: Math.round(currentA),
      voltage,
      climbSpeedMmS: round(climbSpeedMmS, 1),
      slagDepthMm: Math.round(slagDepthMm),
      slagTempC,
      pwhtRefined,
      pwhtTemperedOnly,
      hasLof,
      hasHotCrack
    },
    effectiveMethodLabel: 'ESW (Elektrocuruf) [Cüruf Dirençli Ergitme]',
    heatInputKjMm,
    voltage,
    beamPowerKw: null,
    rswCurrentKa: null,
    dilutionPct: 48,
    schaefflerZone: null,
    coolingRate: {
      class: coolingClass,
      code: coolingCode,
      valueCPerSec: coolingValue
    },
    penetration: {
      depthMm,
      widthMm,
      aspectRatio: round(depthMm / Math.max(1, widthMm), 2),
      isKeyhole: false,
      isNugget: false,
      profileShape: 'electroslag_vertical'
    },
    hazWidthMm,
    distortionLevel: 'Düşük (Dikey Simetrik Tek Paso)',
    zones: zonesOut,
    hardnessProfile,
    hardnessSummary: {
      baseHV,
      peakHV: pwhtRes.peakHV,
      minHV: pwhtRes.minHV,
      peakDistanceMm: pwhtRes.peakDistanceMm,
      minDistanceMm: pwhtRes.minDistanceMm,
      behaviorLabel: pwhtRefined
        ? 'ESW + ~910 °C Normalizasyon (İnce Eşeksenli Yapı)'
        : pwhtTemperedOnly
        ? 'ESW + 650 °C Menevişleme (Kaba CGHAZ Korundu)'
        : 'ESW Kaba Sütunsal Dendrit & Çok Geniş CGHAZ',
      annotationText: pwhtRes.annotationText,
      isBilateral: true,
      leftBaseHV: baseHV,
      rightBaseHV: baseHV,
      leftLabel: 'SOL LEVHA',
      rightLabel: 'SAĞ LEVHA',
      leftHazWidthMm: hazWidthMm,
      rightHazWidthMm: hazWidthMm
    },
    defects,
    status,
    qualityScore,
    summaryText,
    visualHints: {
      visualType: 'electroslag',
      torchStyle: 'esw',
      customRig: true,
      solidState: false,
      flameType: null,
      hasSlag: true,
      showSpatter: false,
      showZnFume: false,
      showLaserReflection: false,
      showCathodicCleaning: false,
      showKeyhole: false,
      showNugget: false,
      beadColorHex: '#8b95a2',
      hazTintHex: hasHotCrack || hasLof ? '#ef4444' : pwhtRefined ? '#38bdf8' : '#f97316'
    }
  };
}

export function evaluateWeld(params) {
  const method = METHODS[params.method] || METHODS.SMAW;
  const material = MATERIALS[params.material] || MATERIALS.HIGH_CE_STEEL;
  if (method.solidState) {
    return evaluateSolidStateWeld(params, method, material);
  }
  if (method.id === 'TW') {
    return evaluateThermitWeld(params, method, material);
  }
  if (method.id === 'ESW') {
    return evaluateElectroslagWeld(params, method, material);
  }
  const polarity = POLARITIES[params.polarity] || POLARITIES[method.defaultPolarity] || POLARITIES.DCEN;
  let shielding = SHIELDING[params.shielding] || SHIELDING[method.defaultShielding] || SHIELDING.ARGON;

  // Sarf malzeme (Elektrot Örtüsü / Kaynak Tozu / İlave Tel) ve TIG Tungsten çözümleme
  const allowedCons = getConsumablesForMethod(method.id);
  const rawConsumable = params.consumable === 'E7018' ? 'E7018_BASIC' : params.consumable;
  let consumableId = null;
  if (method.id === 'SMAW') {
    if (rawConsumable && CONSUMABLES[rawConsumable]?.kind === 'smaw_electrode') {
      consumableId = rawConsumable;
      const linkedSh = CONSUMABLES[consumableId].shieldingId;
      if (linkedSh && SHIELDING[linkedSh] && (!params.shielding || SHIELDING[params.shielding]?.category === 'flux_coated')) {
        shielding = SHIELDING[linkedSh];
      }
    } else {
      consumableId = getDefaultConsumable('SMAW', material.id, shielding.id);
    }
  } else if (allowedCons.length) {
    const validIds = allowedCons.map((c) => c.id);
    consumableId = validIds.includes(rawConsumable)
      ? rawConsumable
      : getDefaultConsumable(method.id, material.id, shielding.id);
  }
  const consumable = consumableId ? CONSUMABLES[consumableId] : null;
  const tungstenResolved = method.id === 'TIG' ? resolveTungsten(params.tungsten || 'AUTO', polarity.id) : null;
  let tungstenMelting = false;
  let tungstenOverheated = false;

  const rawCurrent = Number(params.current ?? method.currentRange.default);
  const current = clamp(Number.isFinite(rawCurrent) ? rawCurrent : method.currentRange.default, 1, 2000);
  const rawSpeed = Number(params.speed ?? method.speedRange.default);
  const speed = clamp(Number.isFinite(rawSpeed) ? rawSpeed : method.speedRange.default, 0.5, 100);
  const rawPreheat = Number(params.preheat ?? 0);
  const preheat = clamp(Number.isFinite(rawPreheat) ? rawPreheat : 0, 0, 1050);
  const rawThickness = Number(params.thickness ?? 6);
  const thickness = clamp(Number.isFinite(rawThickness) ? rawThickness : 6, 0.5, 100);

  const defects = [];
  const defectCodes = new Set();
  const addDefect = (code, title, severity, explanation) => {
    if (defectCodes.has(code)) {
      const existing = defects.find((d) => d.code === code);
      if (existing && severity === 'critical' && existing.severity !== 'critical') {
        existing.severity = 'critical';
        existing.explanation = explanation;
      }
      return;
    }
    defectCodes.add(code);
    defects.push({ code, title, severity, explanation });
  };

  // --- A) Isı Girdisi (E, kJ/mm) & Etkin Güç Hesabı ---
  let voltage = method.nominalVoltage;
  let effectiveEfficiency = method.thermalEfficiency;
  let heatInputKjMm = 0;
  let beamPowerKw = null;
  let rswCurrentKa = null;
  let laserReflected = false;

  if (method.id === 'EBW') {
    // 220 birim ≈ 5.5 kW elektron ışını, %99 verim
    beamPowerKw = round(current * 0.025, 2);
    const vacuumFactor = shielding.id === 'VACUUM' ? 1.0 : 0.12;
    heatInputKjMm = (effectiveEfficiency * vacuumFactor * beamPowerKw) / speed;
  } else if (method.id === 'LBW') {
    // 220 birim ≈ 5.5 kW çıkışlı lazer ışını (ders verimi %12 duvar prizi, iş parçası soğurumu kafese bağlı)
    beamPowerKw = round(current * 0.025, 2);
    const absorption = 1 - material.reflectivity; // Çelik ~0.65, Al 0.09, Pirinç 0.12
    laserReflected = material.reflectivity >= 0.80;
    heatInputKjMm = (beamPowerKw * Math.max(0.10, absorption)) / speed;
  } else if (method.id === 'OAW') {
    // Oksiasetilen alev gücü (kW) — düşük güç yoğunluğu, yavaş hız → yüksek toplam ısı girdisi
    const flameFactor =
      shielding.flameChem === 'oxidizing' ? 1.12 : shielding.flameChem === 'reducing' ? 0.90 : 1.0;
    const flamePowerKw = (2.6 + current * 0.032) * flameFactor;
    heatInputKjMm = (effectiveEfficiency * flamePowerKw) / speed;
  } else if (method.id === 'RSW') {
    // Joule yasası Q = I^2 * R * t — 250 birim ≈ 15.0 kA
    rswCurrentKa = round(current * 0.06, 1);
    const jouleFactor = Math.pow(rswCurrentKa / 15.0, 2) * material.electricalResistanceFactor;
    heatInputKjMm = 0.28 * jouleFactor * (12.0 / Math.max(4, speed));
  } else {
    // Elektrik ark yöntemleri: E = eta * (V * I) / (v * 1000)
    voltage = round(method.nominalVoltage + 0.025 * (current - 120), 1);
    let polarityHeatTransfer = 1.0;
    if (method.usesPolarity) {
      if (polarity.id === 'DCEP') {
        // Kritik sınav kuralı: TIG/PAW harcanmayan W'de %70 ısı boşa gider; MIG/SMAW/FCAW/SAW'de telle havuza döner!
        polarityHeatTransfer = method.consumableElectrode ? 1.05 : 0.58;
      } else if (polarity.id === 'DCEN') {
        polarityHeatTransfer = method.consumableElectrode ? 0.95 : 1.10;
      } else {
        polarityHeatTransfer = 0.88;
      }
    }
    heatInputKjMm = (effectiveEfficiency * polarityHeatTransfer * voltage * current) / (speed * 1000);
  }
  heatInputKjMm = round(clamp(heatInputKjMm, 0.03, 5.5), 2);

  // --- B) Nüfuziyet Profili (Derinlik, Genişlik, Keyhole / Nugget) ---
  let depthMm = 0;
  let widthMm = 0;
  let isKeyhole = false;
  let isNugget = false;
  let profileShape = 'standard';

  const condPenalty = material.thermalConductivityWmK >= 110 ? 0.78 : material.thermalConductivityWmK <= 20 ? 1.18 : 1.0;
  const preheatBoost = 1 + preheat / 900;

  if (method.id === 'EBW') {
    if (shielding.id === 'VACUUM') {
      isKeyhole = true;
      profileShape = 'keyhole';
      depthMm = clamp(beamPowerKw * 4.8 * (20 / Math.max(8, speed)) * preheatBoost, 3.0, 38.0);
      widthMm = clamp(depthMm / 20.0, 0.45, 2.2);
    } else {
      isKeyhole = false;
      profileShape = 'wide_shallow';
      depthMm = 0.5;
      widthMm = 3.2;
    }
  } else if (method.id === 'LBW') {
    if (laserReflected) {
      isKeyhole = false;
      profileShape = 'wide_shallow';
      depthMm = clamp(beamPowerKw * 0.22, 0.4, 1.3);
      widthMm = clamp(depthMm * 2.1, 1.2, 2.8);
    } else {
      isKeyhole = current >= 120;
      profileShape = isKeyhole ? 'keyhole' : 'deep_v';
      depthMm = clamp(beamPowerKw * 1.95 * (18 / Math.max(8, speed)) * condPenalty * preheatBoost, 1.5, 16.0);
      widthMm = clamp(depthMm / (isKeyhole ? 12.0 : 3.5), 0.55, 2.5);
    }
  } else if (method.id === 'RSW') {
    isNugget = true;
    profileShape = 'nugget';
    const nuggetEnergy = Math.pow(rswCurrentKa / 15.0, 1.6) * material.electricalResistanceFactor;
    depthMm = clamp(2.1 * nuggetEnergy, 0.25, 4.2);
    widthMm = clamp(5.2 * Math.sqrt(Math.max(0.1, nuggetEnergy)), 1.4, 8.0);
  } else if (method.id === 'PAW') {
    isKeyhole = current >= 110 && shielding.id === 'ARGON';
    profileShape = isKeyhole ? 'keyhole' : 'deep_v';
    depthMm = clamp(3.4 * Math.sqrt(heatInputKjMm) * (isKeyhole ? 1.55 : 1.0) * condPenalty * preheatBoost, 1.2, 12.0);
    widthMm = clamp(depthMm / (isKeyhole ? 2.4 : 1.15), 1.4, 6.5);
  } else if (method.id === 'OAW') {
    profileShape = 'wide_shallow';
    depthMm = clamp(2.4 * Math.sqrt(heatInputKjMm) * condPenalty * preheatBoost, 0.9, 7.0);
    widthMm = clamp(depthMm / method.aspectRatio, 4.5, 14.0);
  } else {
    // SMAW, TIG, MIG_MAG, FCAW, SAW
    const polPen = method.consumableElectrode && polarity.id === 'DCEP' ? 1.08 : polarity.penetrationMultiplier;
    const polWid = method.consumableElectrode && polarity.id === 'DCEP' ? 1.05 : polarity.widthMultiplier;
    const gasPen = shielding.penetrationBonus || 1.0;

    depthMm = clamp(3.8 * Math.sqrt(heatInputKjMm) * polPen * gasPen * condPenalty * preheatBoost, 0.7, 18.0);
    widthMm = clamp((depthMm / method.aspectRatio) * (polWid / Math.max(0.7, polPen)), 2.2, 18.0);

    if (shielding.id === 'CO2_100' || polarity.id === 'DCEN' || method.id === 'SAW') {
      profileShape = 'deep_v';
    } else if (!method.consumableElectrode && polarity.id === 'DCEP') {
      profileShape = 'wide_shallow';
    } else {
      profileShape = 'standard';
    }
  }

  depthMm = round(depthMm, 2);
  widthMm = round(widthMm, 2);
  const aspectRatio = round(depthMm / Math.max(0.2, widthMm), 2);

  // --- C) ITAB (HAZ) Genişliği ve Soğuma Hızı ---
  const condHazBoost = 0.75 + Math.sqrt(material.thermalConductivityWmK / 45) * 0.35;
  const preheatHazBoost = 1 + preheat / 480;
  let hazWidthMm = 0;

  if (method.id === 'EBW') {
    hazWidthMm = clamp(0.45 + heatInputKjMm * 1.4 * preheatHazBoost, 0.35, 1.8);
  } else if (method.id === 'LBW') {
    hazWidthMm = clamp(0.65 + heatInputKjMm * 1.8 * preheatHazBoost, 0.5, 2.4);
  } else if (method.id === 'RSW') {
    hazWidthMm = clamp(0.75 + heatInputKjMm * 2.2, 0.5, 2.5);
  } else {
    hazWidthMm = clamp(
      (1.4 + heatInputKjMm * 3.1) * method.hazFactor * condHazBoost * preheatHazBoost,
      1.1,
      20.0
    );
  }
  hazWidthMm = round(hazWidthMm, 2);

  // Soğuma hızı (°C/s, 800→500°C eşdeğeri): ısı girdisi ve ön ısıtma arttıkça yavaşlar
  const thicknessCoolFactor = clamp(thickness / 6.0, 0.45, 2.5);
  const preheatCoolFactor = Math.pow(Math.max(0.18, (600 - preheat) / 600), 1.75);
  const methodCoolBoost = method.visualType === 'beam' ? 2.6 : method.id === 'RSW' ? 2.2 : 1.0;
  const rawCoolingRate =
    (28 * thicknessCoolFactor * preheatCoolFactor * methodCoolBoost * Math.sqrt(material.thermalConductivityWmK / 45)) /
    Math.max(0.15, heatInputKjMm);
  const coolingValue = round(clamp(rawCoolingRate, 2.5, 320), 1);

  let coolingClass = 'Orta';
  let coolingCode = 'medium';
  if (coolingValue >= 65) {
    coolingClass = 'Çok Hızlı';
    coolingCode = 'very_fast';
  } else if (coolingValue >= 28) {
    coolingClass = 'Hızlı';
    coolingCode = 'fast';
  } else if (coolingValue >= 11) {
    coolingClass = 'Orta';
    coolingCode = 'medium';
  } else {
    coolingClass = 'Yavaş';
    coolingCode = 'slow';
  }

  // --- D) Metalurjik Hata Kontrolü (8 Standart Hata Kodu) ---
  // 1. EBW Vakum Kısıtı
  if (method.id === 'EBW' && shielding.id !== 'VACUUM') {
    addDefect(
      'porosity',
      'Vakumsuz EBW — Elektron Saçılması ve Hava Kirliliği',
      'critical',
      'Elektron ışını hava molekülleriyle çarpışıp saçılır ve ergiyik havuz atmosferden O₂/N₂ kapar. EBW mutlaka yüksek vakum haznesinde uygulanmalıdır.'
    );
    addDefect(
      'lack_of_fusion',
      'Keyhole Çöküşü (Yetersiz Ergime)',
      'critical',
      'Vakum olmadan elektron demeti odaklanamaz; 20:1 anahtar deliği (keyhole) oluşmaz ve metal ergitilemez.'
    );
  }

  // 2. LBW Yansıtıcılık Sorunu (Al & Pirinç — Yüksek serbest elektron yoğunluğu / iletkenlik)
  if (method.id === 'LBW' && laserReflected) {
    addDefect(
      'lack_of_fusion',
      'Yüksek Lazer Yansıtıcılığı — Yetersiz Ergime',
      'critical',
      `${material.shortName} yüksek serbest elektron yoğunluğu ve yüksek elektriksel iletkenliği nedeniyle lazer ışınını (%${Math.round(material.reflectivity * 100)}) soğurmak yerine geri yansıtarak kararsız keyhole ve eksik ergimeye yol açar.`
    );
  }

  // 3. Direnç Kaynağı (RSW) Malzeme ve Kalınlık Kısıtları
  if (method.id === 'RSW') {
    if (material.id === 'AL_2024_T6') {
      addDefect(
        'oxide_defect',
        'Al₂O₃ Direnç Bariyeri ve Elektrot Yapışması',
        'critical',
        'Alüminyumun yüksek ısıl/elektriksel iletkenliği ve refrakter Al₂O₃ (2050°C) filmi direnç nokta kaynağını çok zorlaştırır; endüstride bunun yerine MIG (DCEP) tercih edilir.'
      );
      addDefect(
        'lack_of_fusion',
        'Yetersiz Kaynak Çekirdeği (Nugget)',
        'warning',
        'Düşük arayüzey elektrik direnci nedeniyle Q = I²Rt ile kararlı bir kaynak çekirdeği oluşturmak güçtür.'
      );
    } else if (material.id === 'BRASS_CUZN') {
      addDefect(
        'lack_of_fusion',
        'Bakır Alaşımında Arayüzey Ergimemesi (RSW)',
        'critical',
        'Bakır/pirinç ve bakır elektrotun her ikisi de çok yüksek iletkenliğe sahiptir; ısı hızla kaçar, çekirdek ergimez ve elektrot yapışır (WC uçlu elektrot olmadan direnç kaynak kabiliyeti kötüdür).'
      );
    }
    if (thickness > 6) {
      addDefect(
        'lack_of_fusion',
        'RSW Kalınlık Sınırı Aşıldı',
        'critical',
        `Direnç kaynağı yalnızca ince sac bindirme bağlantılarıyla (< 3–6 mm) sınırlıdır; ${thickness} mm kesitte merkez arayüzeyde çekirdek ergitilemez.`
      );
    }
    if (rswCurrentKa < 9.5 && (material.id === 'LOW_CARBON_STEEL' || material.id === 'HIGH_CE_STEEL')) {
      addDefect(
        'lack_of_fusion',
        'Düşük Darbe Akımı (Zayıf Çekirdek)',
        'warning',
        `RSW akımı (${rswCurrentKa} kA) yeterli Joule ısısı üretemedi; punta çekirdeği yetersiz kaldı (çelikte tipik ~12–16 kA).`
      );
    }
    if (rswCurrentKa > 19.0) {
      addDefect(
        'undercut',
        'Çekirdek Fışkırması (Expulsion)',
        'warning',
        `Aşırı darbe akımı (${rswCurrentKa} kA) arayüzeydeki ergiyik çekirdeğin dışarı fışkırmasına ve sac incelmesine yol açar.`
      );
    }
  }

  // 4. SAW Malzeme ve Flaks Kısıtları (F, Cl, O2)
  if (method.id === 'SAW') {
    if (shielding.id !== 'GRANULAR_FLUX') {
      addDefect(
        'porosity',
        'Flaks Tozu Eksikliği (Açık Ark)',
        'critical',
        'Tozaltı kaynağında (SAW) ark kuru granül flaks örtüsü altında yanmalıdır; korumasız veya uyumsuz ortam şiddetli gözenek üretir.'
      );
    }
    if (material.id === 'AL_2024_T6' || material.id === 'TI_6AL_4V' || material.id === 'BRASS_CUZN') {
      addDefect(
        'slag',
        'SAW Flaks Halojen Kontaminasyonu (F, Cl, O₂)',
        'critical',
        `SAW granül flaks tozundaki F, Cl ve O₂ bileşikleri reaktif/demir dışı ${material.shortName} ile reaksiyona girerek şiddetli cüruf kirliliği, gevreklik ve korozyon hassasiyeti yaratır.`
      );
    }
    if (material.id === 'HIGH_CE_STEEL' && preheat < 180) {
      addDefect(
        'cold_crack',
        'Yüksek Karbonlu Çelikte SAW Soğuk Çatlak Riski',
        'critical',
        'Ders kuralı ("YK hariç çelikler"): Yüksek C_eş çeliklerde ön ısıtmasız SAW, yüksek gerilme ve sert martenzitik ITAB nedeniyle soğuk çatlak doğurur.'
      );
    }
  }

  // 5. Oksiasetilen (OAW) Alev Kimyası Kuralları (9. Hafta)
  if (method.id === 'OAW') {
    if (shielding.category !== 'flame') {
      addDefect(
        'oxide_defect',
        'Geçersiz Alev Rejimi',
        'critical',
        'Oksiasetilen kaynağında (OAW) koruyucu ortam olarak Nötr, Oksitleyici veya Redükleyici Alev seçilmelidir.'
      );
    }
    if (material.id === 'TI_6AL_4V') {
      addDefect(
        'oxide_defect',
        'Titanyum Oksigaz Kaynağına Uygun Değildir',
        'critical',
        '9. Hafta kuralı: Titanyum aşırı reaktif ve değerli bir metaldir; redükleyici alev bile atmosferik gazlardan koruyamaz (TIG, MIG veya vakumlu EBW şarttır).'
      );
    }
    if (material.id === 'HIGH_CE_STEEL' && shielding.flameChem === 'oxidizing') {
      addDefect(
        'oxide_defect',
        'Çelikte Dekarbürizasyon (Karbon Kaybı)',
        'critical',
        '9. Hafta Hoca Vurgusu: Oksitleyici alevdeki fazla O₂, çelikteki karbonla birleşip CO₂ olarak uzaklaşır ve malzeme özelliğini bozar. Çelikte karbonu korumak için redükleyici alev seçilmelidir.'
      );
    }
    if (material.id === 'AL_2024_T6' && shielding.flameChem !== 'reducing') {
      addDefect(
        'oxide_defect',
        'Alüminyumda Aşırı Al₂O₃ Oksitlenmesi',
        'critical',
        'Alüminyum oksigaz kaynağında oksitleyici/nötr alev yüzeydeki Al₂O₃ (2050°C) tabakasını kalınlaştırır; indirgeyici (redükleyici) alev gereklidir.'
      );
    }
    if (material.id === 'BRASS_CUZN' && shielding.flameChem !== 'oxidizing') {
      addDefect(
        'zn_vaporization',
        'Çinkosuzlaşma ve Zehirli ZnO Dumanı',
        'critical',
        'Pirinçte bakır (1085°C) ergimeden çinko (907°C) buharlaşır! Oksitleyici alevle yüzeyde ~1235°C ergimeli kasıtlı Cu₂O bariyer kapağı oluşturulmadığı için Zn kaçışı gerçekleşti.'
      );
      addDefect(
        'porosity',
        'Çinko Buharı Kaynaklı Gözeneklilik',
        'warning',
        'Ergiyik havuzdan kaçmaya çalışan çinko buharı kabarcıkları katılaşma sırasında gözenek oluşturur.'
      );
    }
  }

  // 6. Pirinçte Yüksek Enerjili Açık Ark → Çinko Buharlaşması
  if (material.id === 'BRASS_CUZN' && method.visualType === 'arc') {
    addDefect(
      'zn_vaporization',
      'Yüksek Ark Sıcaklığında Çinko Buharlaşması',
      'critical',
      'Elektrik arkının çok yüksek sıcaklığı (5000–10000 K), kaynama noktası 907°C olan çinkoyu hızla buharlaştırarak zehirli ZnO dumanı ve alaşım kaybı doğurur (OAW oksitleyici alev daha kontrollüdür).'
    );
    addDefect(
      'porosity',
      'Zn Buharı Gözenekliliği',
      'warning',
      'Şiddetli çinko buharlaşması kaynak dikişinde yoğun gaz boşlukları bırakır.'
    );
  }

  // 7. Alüminyum (2024-T6) Mühendislik Uyarısı, Oksit, Polarite, Aktif Gaz, H₂ Gözenek ve Sıcak Çatlak
  if (material.id === 'AL_2024_T6') {
    addDefect(
      'al2024_weldability',
      'Al 2024 (2xxx Al–Cu) Yüksek Sıcak Çatlama Riski & Düşük Ergitme Kaynaklanabilirliği',
      'warning',
      'Al 2024-T6 yüksek bakır içeriği ve geniş katılaşma aralığı nedeniyle ergitme kaynağında sıcak çatlamaya en yatkın, kaynağı en zor alüminyum alaşımıdır (havacılıkta birincil olarak katı hal FSW tercih edilir). Ergitme zorunluysa yalnızca ER4043 (%5 Si ötektik tel) ve çok düşük ısı girdisi (≤ 0,75 kJ/mm, ön ısıtmasız) ile kontrollü uygulanabilir.'
    );
    if (method.usesPolarity && polarity.id === 'DCEN') {
      addDefect(
        'oxide_defect',
        'Al₂O₃ Oksit Tabakası Temizlenemedi (DCEN Hatası)',
        'critical',
        'Alüminyum yüzeyindeki 2050°C ergimeli Al₂O₃ filmi 660°C\'lik havuzda ergimez. Katodik oksit temizleme için mutlaka DCEP (ters kutuplama) veya AC kullanılmalıdır.'
      );
    }
    if (method.id === 'TIG' && polarity.id === 'DCEP') {
      const effW = tungstenResolved?.effectiveId;
      if (effW === 'W_40' && current > 185) {
        addDefect(
          'oxide_defect',
          'Yüksek Akımda Tungsten Aşınması Riski (TIG-DCEP)',
          'warning',
          'TIG-DCEP\'de ısının %70\'i harcanmayan tungsten elektrota gider ve boşa harcanır; çok yüksek akımda kalın tungstende dahi uç aşınması başlar (Alüminyumda MIG-DCEP çok daha verimlidir).'
        );
      } else if (depthMm < 2.0 && effW === 'W_40') {
        addDefect(
          'lack_of_fusion',
          'TIG-DCEP Düşük Isıl Verim (Sığ Nüfuziyet)',
          'warning',
          'Harcanmayan tungsten elektrota giden %70 ısı iş parçasına dönemediği için nüfuziyet sığ kaldı; MIG-DCEP\'de bu ısı eriyen alüminyum teliyle havuza taşınır.'
        );
      }
    }
    if (shielding.activeGas || shielding.category === 'flux_coated') {
      addDefect(
        'oxide_defect',
        'Aktif Gaz / Örtü ile Alüminyum Oksidasyonu',
        'critical',
        'CO₂/O₂ içeren MAG aktif gazları veya çubuk örtüleri reaktif alüminyumda yoğun Al₂O₃ kirliliği ve kırılgan dikiş oluşturur; saf Argon (%100 Ar) şarttır.'
      );
    }
    if (speed > 13.5 && method.visualType === 'arc') {
      addDefect(
        'porosity',
        'Hidrojen Gözenekliliği (20× Çözünürlük Düşüşü)',
        'warning',
        'Alüminyum 660°C\'de katılaşırken H₂ çözünürlüğü ~20 kat ani düşüş gösterir; aşırı yüksek kaynak hızı hidrojen kabarcıklarının çıkışına zaman bırakmaz.'
      );
    }
    if (heatInputKjMm > 0.80 && method.id !== 'RSW') {
      addDefect(
        'hot_crack',
        '2024-T6 Katılaşma & ITAB Sıvılaşma Çatlağı',
        heatInputKjMm > 1.15 ? 'critical' : 'warning',
        '2xxx serisi geniş katılaşma aralığına sahiptir; yüksek ısı girdisi (> 0,80 kJ/mm) dikişte katılaşma çatlağına ve ITAB tane sınırlarında (Al₂Cu) sıvılaşma çatlağına yol açar (ER4043 Si\'li düşük T_erg dolgu + çok düşük ısı girdisi veya FSW gerekir).'
      );
    }
  }

  // 8. Titanyum (Ti-6Al-4V) Atmosferik Koruma ve H₂/O₂ Kontaminasyonu
  if (material.id === 'TI_6AL_4V') {
    const tiSafeShielding = shielding.id === 'ARGON' || shielding.id === 'VACUUM';
    if (!tiSafeShielding && method.id !== 'RSW') {
      addDefect(
        'oxide_defect',
        'Titanyumda TiO₂ / Azot Gevrekleşmesi',
        'critical',
        'Titanyum yüksek sıcaklıkta O₂, N₂ ve H₂ ile anında tepkimeye girip cam gibi kırılganlaşır; yalnızca yüksek vakum (EBW) veya %100 saf Argon (TIG/MIG/PAW) kullanılabilir.'
      );
      addDefect(
        'porosity',
        'Hidrojen Gözenekliliği (Ti-6Al-4V)',
        'warning',
        'Yetersiz inert koruma sıvı titanyuma H₂ girişine ve katılaşma gözeneklerine yol açar.'
      );
    }
  }

  // 9. Östenitik Paslanmaz Çelik (AISI 304) Aktif Gaz, Cr₂₃C₆ Duyarlılaşma & Aşırı Koşulda σ Fazı
  if (material.id === 'AUSTENITIC_SS') {
    if (shielding.id === 'CO2_100') {
      addDefect(
        'sensitization',
        'Aktif %100 CO₂ Karbon Alımı & Cr₂₃C₆ Duyarlılaşması',
        'critical',
        'Saf CO₂ paslanmaz çelik havuzuna karbon katarak Cr₂₃C₆ taneler arası korozyon (duyarlılaşma) riskini şiddetle yükseltir; saf Argon tercih edilmelidir.'
      );
    }
    if (heatInputKjMm > 1.25 && method.id !== 'RSW') {
      addDefect(
        'sensitization',
        'Cr₂₃C₆ Duyarlılaşması (450–850 °C) & Taneler Arası Korozyon Riski',
        heatInputKjMm > 1.85 ? 'critical' : 'warning',
        'Yüksek ısı girdisi ve yavaş soğuma parçayı 450–850 °C bandında uzun süre tutarak tane sınırlarında Cr₂₃C₆ karbür çökelmesine (taneler arası korozyon) yol açar (ER308L düşük C dolgu ve düşük enerji şarttır; normal kaynakta σ fazı nadirdir).'
      );
    }
    if (preheat > 120) {
      addDefect(
        'sensitization',
        'Östenitik Çelikte Gereksiz Ön Isıtma (Cr₂₃C₆ Duyarlılaşma Riski)',
        'warning',
        'Östenitik paslanmaz çelik martenzit oluşturmaz; gereksiz ön ısıtma soğumayı yavaşlatarak Cr₂₃C₆ çökelmesini artırır.'
      );
    }
    if (method.id !== 'RSW' && heatInputKjMm >= 2.80 && coolingValue <= 6.5) {
      addDefect(
        'sigma_phase',
        'Aşırı Isı Girdisi + Çok Yavaş Soğuma — σ (Sigma) Fazı Riski (AISI 304)',
        'warning',
        `Normal kaynakta nadir olan σ fazı, aşırı yüksek ısı girdisi (${heatInputKjMm} kJ/mm) ve çok yavaş soğumada (${coolingValue} °C/s) 600–850 °C bandında uzun kalış nedeniyle oluşabilir.`
      );
    }
  }

  // 10. Yüksek C_eş Allotropik Çelik — Martenzit & Hidrojen Soğuk Çatlağı
  if (material.id === 'HIGH_CE_STEEL') {
    const highHydrogen =
      shielding.hydrogenLevel === 'high' || shielding.hydrogenLevel === 'medium' || shielding.id === 'NONE';
    if (preheat < 175 && (coolingCode === 'very_fast' || coolingCode === 'fast' || highHydrogen)) {
      addDefect(
        'cold_crack',
        'Hidrojen Kaynaklı Soğuk Çatlak (Martenzitik ITAB)',
        'critical',
        `C_eş = 0,62 çelikte ön ısıtma (${preheat}°C) yetersiz (T_ön = 350√(0,62−0,25) ≈ 215°C). Kritik soğuma hızı aşıldığı için ITAB\'da kırılgan HMT martenzit oluştu ve soğuk çatlak tetiklendi.`
      );
    } else if (shielding.id === 'CELLULOSIC_FLUX') {
      addDefect(
        'cold_crack',
        'Selülozik Örtü (E6010) Yüksek Hidrojen Tuzağı',
        'critical',
        'Selülozik örtü (E6010 — C₆H₁₀O₅) yoğun atomik H₂ salarak sertleşebilir yüksek C_eş çelikte gecikmeli soğuk çatlağa yol açar; mutlaka fırınlanmış Bazik (E7018, Low-Hydrogen) elektrot seçilmelidir.'
      );
    } else if (shielding.id === 'RUTILE_FLUX') {
      addDefect(
        'cold_crack',
        'Rutil Örtü (E6013) Yüksek Hidrojen Riski',
        preheat < 195 ? 'critical' : 'warning',
        'Rutil (E6013 — TiO₂) örtü yüksek hidrojen içeriği nedeniyle sertleşebilir yüksek C_eş çeliklerde soğuk çatlak riski taşır; Bazik (E7018 — CaCO₃/CaF₂) elektrot ve ≥ 215°C ön ısıtma seçilmelidir.'
      );
    }
  }

  // 10a-bis. SAW Rutil Toz — Yüksek C_eş Çelikte Hidrojen/Oksijen & Tokluk Riski
  if (method.id === 'SAW' && consumableId === 'SAW_RUTILE' && material.id === 'HIGH_CE_STEEL') {
    addDefect(
      'cold_crack',
      'Rutil SAW Tozu — Yüksek C_eş Çelikte Tokluk & H₂ Riski',
      'warning',
      'Rutil/asit toz (TiO₂/SiO₂) kaynak metalinde daha yüksek O₂ ve H₂ bırakır; yüksek C_eş kritik çeliklerde yüksek darbe tokluğu için Bazik Toz tercih edilmelidir.'
    );
  }

  // 10a-ter. TIG (GTAW) — Kutuplamaya Göre Tungsten Çapı ve Uç Geometrisi Kuralları
  if (method.id === 'TIG' && tungstenResolved) {
    const effW = tungstenResolved.effectiveId;
    if (polarity.id === 'DCEP') {
      if (effW === 'W_16') {
        tungstenMelting = true;
        tungstenOverheated = true;
        addDefect(
          'tungsten_inclusion',
          'Tungsten Ucu Erimesi & Tungsten Kalıntısı (DCEP + 1,6 mm İnce W)',
          'critical',
          'DCEP kutuplamada ark ısısının ~%70\'i elektrot ucunda toplanır. 1,6 mm ince ve sivri tungsten bu ısı yüküne dayanamayıp aşırı ısınır, ucundan eriyerek kaynak havuzuna damlar ve kırılgan/radyopak tungsten kalıntısı (W inclusion) oluşturur! DCEP\'te 4,0–6,4 mm kalın tungsten kullanın veya DCEN/AC\'ye geçin.'
        );
      } else if (effW === 'W_24') {
        tungstenOverheated = true;
        if (current >= 85) {
          addDefect(
            'tungsten_inclusion',
            'DCEP\'te Orta Tungsten (2,4 mm) Aşırı Isınma & Kalıntı Riski',
            'warning',
            'DCEP kutuplamada ark ısısının ~%70\'i tungsten uca aktarılır; 2,4 mm elektrot bu akımda uç erimesi ve tungsten kalıntısı riski taşır. DCEP\'te 4,0–6,4 mm kalın künt tungsten seçilmelidir.'
          );
        }
      }
    } else if (polarity.id === 'DCEN') {
      if (effW === 'W_40' && current <= 220) {
        addDefect(
          'lack_of_fusion',
          'DCEN\'de Aşırı Kalın/Künt Tungsten (4,0–6,4 mm) — Ark Gezinmesi',
          'warning',
          'DCEN\'de ısının %70\'i iş parçasına aktarıldığından 1,6–2,4 mm ince ve sivri taşlanmış tungsten odaklanmış, kararlı ark verir; 4,0–6,4 mm künt uç ark odağını dağıtır ve sığ/kararsız dikiş üretir.'
        );
      }
    } else if (polarity.id === 'AC') {
      if (effW === 'W_16' && current >= 115) {
        tungstenOverheated = true;
        addDefect(
          'tungsten_inclusion',
          'AC-TIG\'de İnce (1,6 mm) Tungsten Aşırı Isınma Riski',
          'warning',
          'AC kutuplamada ısının %50\'si elektrota gider; yüksek akımda 1,6 mm ince uç aşırı ısınıp topaklanabilir. AC-TIG için 2,4 mm orta çap + yuvarlatılmış uç idealdir.'
        );
      }
    }
  }

  // 10b. Dubleks Paslanmaz Çelik (2205) — Dar Soğuma Penceresi (Aşırı δ-Ferrit vs. Kırılgan σ Fazı)
  if (material.id === 'DUPLEX_SS_2205') {
    if (shielding.id === 'CO2_100') {
      addDefect(
        'sensitization',
        'Aktif %100 CO₂ Karbon Alımı ve Korozyon Kaybı (2205)',
        'critical',
        'Saf CO₂ dubleks paslanmaz havuzuna karbon katarak Cr₂₃C₆ çökelmesini ve korozyon hassasiyetini artırır; saf Argon veya Bazik düşük H₂\'li örtü seçilmelidir.'
      );
    }
    if (method.id !== 'RSW') {
      if (coolingCode === 'very_fast' || heatInputKjMm < 0.50) {
        addDefect(
          'excess_ferrite',
          'Aşırı δ-Ferrit Gevrekliği (Çok Hızlı Soğuma / < 0,5 kJ/mm)',
          heatInputKjMm < 0.35 || coolingValue > 75 ? 'critical' : 'warning',
          `Soğuma aşırı hızlı (${coolingValue} °C/s, E = ${heatInputKjMm} kJ/mm < 0,50 kJ/mm): δ-ferritin γ-östenite dönüşmesine zaman kalmadı (%75–85 δ-Fe). TWI standardına göre kabul aralığı 0,50–2,50 kJ/mm\'dir.`
        );
      } else if (heatInputKjMm > 2.50 || preheat > 150) {
        addDefect(
          'sigma_phase',
          'Kırılgan σ (Sigma) / İntermetalik Faz Riski (> 2,5 kJ/mm)',
          heatInputKjMm > 3.10 || preheat > 200 ? 'critical' : 'warning',
          `Isı girdisi veya pasolar arası sıcaklık TWI sınırını aştı (E = ${heatInputKjMm} kJ/mm, T_ön = ${preheat} °C; sınır ≤ 2,50 kJ/mm ve ≤ 150 °C): 560–980 °C aralığında uzun kalış kırılgan σ (sigma) fazı ve intermetalik çökelmesine yol açar.`
        );
      }
    }
  }

  // 10c. Ferritik Paslanmaz Çelik (AISI 430) — İri Tane Gevrekliği & Cr₂₃C₆/H₂ Kontrolü
  if (material.id === 'FERRITIC_SS_430') {
    if (shielding.id === 'CO2_100' || shielding.id === 'CELLULOSIC_FLUX') {
      addDefect(
        'sensitization',
        'Karbon / Hidrojen Alımı — Cr₂₃C₆ & Gevreklik (AISI 430)',
        'critical',
        'Ferritik paslanmaz çelikte C ve N çözünürlüğü çok düşüktür; aktif CO₂ veya yüksek H₂\'li selülozik örtü tane sınırlarında Cr₂₃C₆/CrN korozyonu ve hidrojen gevrekliği oluşturur. Saf Argon kullanılmalıdır.'
      );
    }
    if (method.id !== 'RSW' && (heatInputKjMm > 0.80 || hazWidthMm > 4.2)) {
      addDefect(
        'grain_growth',
        'İri Ferrit Tane Büyümesi & Tane Sınırı Martenziti Gevrekliği',
        heatInputKjMm > 1.15 || hazWidthMm > 5.8 ? 'critical' : 'warning',
        `AISI 430 tam (hacimsel) α↔γ dönüşümü göstermediği için aşırı ısı girdisiyle (${heatInputKjMm} kJ/mm, ITAB ${hazWidthMm} mm) büyüyen ferrit taneleri ısıl işlemle inceltilemez. Ek olarak yüksek sıcaklıktaki ITAB'da tane sınırlarında kısmi östenit oluşup hızlı soğumada gevrek tane sınırı martenziti meydana gelir (düşük E + TiN/TiC stabilizasyon şarttır).`
      );
    }
    if (preheat > 120) {
      addDefect(
        'grain_growth',
        'AISI 430\'da Aşırı Ön Isıtma — Tane Büyümesi & Gevrekleşme',
        preheat > 180 ? 'critical' : 'warning',
        `Ferritik paslanmaz çelikte yüksek ön ısıtma (${preheat}°C) ITAB tane kabalaşmasını ve Cr₂₃C₆/475°C gevrekliğini şiddetlendirir.`
      );
    }
  }

  // 10d. Farklı Metal Çifti (Karbon Çeliği + AISI 304) — Seyrelme & Schaeffler–Bystram Tek Ortak Karar Fonksiyonu
  let dilutionPct = null;
  let schaefflerZone = null;
  let schaefflerCode = null;
  let isSchaefflerMartensite = false;
  if (material.id === 'DISSIMILAR_CS_304') {
    const baseDilutionByMethod = {
      TIG: 24,
      MIG_MAG: 25,
      SMAW: 26,
      FCAW: 28,
      PAW: 36,
      OAW: 42,
      RSW: 52,
      SAW: 54,
      LBW: 60,
      EBW: 64
    };
    const baseDil = baseDilutionByMethod[method.id] ?? 30;
    const polDilAdj = method.usesPolarity && method.consumableElectrode && polarity.id === 'DCEN' ? 8 : 0;
    const gasDilAdj = shielding.id === 'CO2_100' ? 16 : shielding.id === 'CELLULOSIC_FLUX' ? 12 : 0;
    const heatDilAdj = (heatInputKjMm - 0.70) * 14;
    const preheatDilAdj = preheat > 150 ? 6 : 0;
    dilutionPct = round(clamp(baseDil + polDilAdj + gasDilAdj + heatDilAdj + preheatDilAdj, 16, 78), 1);

    const sch = computeSchaefflerAnalysis({
      materialId: material.id,
      methodId: method.id,
      consumableId,
      shieldingId: shielding.id,
      dilutionPct,
      heatInputKjMm,
      isSolidState: false
    });
    schaefflerZone = sch.phase.zone;
    schaefflerCode = sch.phase.code;
    isSchaefflerMartensite = ['M', 'AM', 'AMF', 'MF'].includes(schaefflerCode);

    if (isSchaefflerMartensite) {
      addDefect(
        'cold_crack',
        `Schaeffler–Bystram ${schaefflerZone} (Seyrelme %${dilutionPct})`,
        'critical',
        `Seyrelme (%${dilutionPct}) veya seçilen sarf malzeme havuz bileşimini Schaeffler–Bystram diyagramında ${schaefflerZone} bölgesine düşürdü (Cr_eş=${sch.weldPoint.crEq}, Ni_eş=${sch.weldPoint.niEq}). Kırılgan martenzit çatlağını önlemek için E309L/ER309L ve düşük seyrelme (%D ≤ %30) kullanılmalıdır.`
      );
    } else if (dilutionPct > 36 && schaefflerCode === 'AF_LOW') {
      addDefect(
        'dilution_low_ferrite',
        `Yüksek Seyrelme (%${dilutionPct}) — Düşük δ-Ferrit (${schaefflerZone})`,
        'warning',
        `Diyagram noktası (Cr_eş=${sch.weldPoint.crEq}, Ni_eş=${sch.weldPoint.niEq}) ${schaefflerZone} bölgesindedir; martenzit oluşmasa da δ-ferrit güvenli %5–10 aralığının altına inmiştir. Isı girdisini düşürerek seyrelmeyi ≤ %30 tutun.`
      );
    } else if (dilutionPct > 31) {
      addDefect(
        'dilution_margin',
        `Sınırda Seyrelme (%${dilutionPct}) — ${schaefflerZone}`,
        'warning',
        `Seyrelme oranı (%${dilutionPct}) önerilen %30 hedefinin hemen üzerinde (Cr_eş=${sch.weldPoint.crEq}, Ni_eş=${sch.weldPoint.niEq}). Isı girdisini düşürerek güvenli rezervde kalın.`
      );
    }

    if (shielding.id === 'CO2_100') {
      addDefect(
        'sensitization',
        '%100 CO₂ Karbon Alımı & 304 Duyarlılaşma Riski',
        'critical',
        'Farklı metal kaynağında %100 CO₂ hem nüfuziyet/seyrelmeyi yükseltir hem de 304 arayüzeyinde karbon alımıyla Cr₂₃C₆ duyarlılaşmasını tetikler.'
      );
    }
    if (shielding.id === 'CELLULOSIC_FLUX') {
      addDefect(
        'cold_crack',
        'Selülozik Örtü Hidrojen Gevrekliği (Farklı Metal Arayüzeyi)',
        'critical',
        'Yüksek H₂ salan selülozik örtü karbon çeliği – paslanmaz füzyon sınırında hidrojen kaynaklı soğuk çatlağı tetikler; Bazik (Low-H) E309L veya saf Argon seçilmelidir.'
      );
    }
    if (method.id !== 'RSW' && (heatInputKjMm > 1.35 || preheat > 160)) {
      addDefect(
        'sensitization',
        'Karbon Göçü & AISI 304 Tarafında Cr₂₃C₆ Duyarlılaşması',
        heatInputKjMm > 1.80 || preheat > 220 ? 'critical' : 'warning',
        `Yüksek ısı girdisi (${heatInputKjMm} kJ/mm) veya yüksek ön ısıtma (${preheat}°C) karbon çeliğinden paslanmaza karbon göçünü ve 304 ITAB'ında Cr₂₃C₆ çökelmesini hızlandırır.`
      );
    }
  }

  // 10d-bis. İlave Tel / Örtülü Elektrot Sarf Malzeme Uyumluluk Kontrolü (MIG/MAG, TIG, FCAW, SMAW)
  let fillerMartensiteBoost = 0;
  if (consumable && (consumable.kind === 'filler_wire' || consumable.kind === 'smaw_electrode')) {
    const wf = consumable.wireFamily;
    if (material.id === 'AL_2024_T6') {
      if (consumable.id === 'ER5356') {
        addDefect(
          'hot_crack',
          'ER5356 (Al-Mg) Dolgu Uyumsuzluğu — 2024-T6 Sıcak Çatlak Riski',
          'critical',
          'Geniş katılaşma aralıklı Al–Cu (2024-T6) alaşımında Al–Mg esaslı ER5356 teli ötektik besleme sağlayamaz ve kırılgan Al–Cu–Mg fazlarıyla katılaşma (sıcak) çatlağını tetikler; 577°C ötektikli ER4043 (Al-Si) seçilmelidir.'
        );
      } else if (consumable.id !== 'ER4043') {
        addDefect(
          'hot_crack',
          `Uyumsuz Dolgu (${consumable.shortName}) — Alüminyumda Kırılgan İntermetalik & Sıcak Çatlak`,
          'critical',
          `${consumable.name} teli Alüminyum 2024-T6 ile metalurjik olarak uyumsuzdur; kırılgan intermetalik bileşikler ve anında sıcak çatlak oluşturur. ER4043 (Al-Si Ötektik) seçilmelidir.`
        );
      }
    } else if (material.id === 'DISSIMILAR_CS_304') {
      if (wf === 'austenitic_ss') {
        addDefect(
          'cold_crack',
          `Yetersiz Alaşımlı Dolgu (${consumable.shortName}) — Seyrelme Rezervi Yetersiz`,
          'critical',
          `Karbon Çeliği + AISI 304 birleştirmesinde ${consumable.shortName} yeterli Cr/Ni fazlasına sahip değildir; küçük seyrelme artışlarında bileşim Schaeffler–Bystram diyagramında martenzit bölgesine kayar. Aşırı alaşımlı E309L / ER309L / E309LT-1 (23Cr-13Ni) geçiş sarfı kullanılmalıdır!`
        );
      } else if (wf === 'carbon_steel') {
        fillerMartensiteBoost = 145;
        addDefect(
          'cold_crack',
          `Uyumsuz Sarf Malzeme (${consumable.shortName}) — Seyrelme Martenziti & Çatlama Riski`,
          'critical',
          `Karbon çeliği sarf malzemesi (${consumable.shortName}) AISI 304 paslanmaz tarafında Cr/Ni oranını hızla düşürerek kırılgan martenzitik sertleşme, soğuk çatlama ve korozyon kaybı yaratır; E309L / ER309L / E309LT-1 geçiş sarfı şarttır!`
        );
      } else if (wf !== 'overalloyed_ss') {
        addDefect(
          'hot_crack',
          `Uyumsuz Sarf Malzeme (${consumable.shortName}) — Farklı Metal Gevrekliği`,
          'critical',
          `${consumable.name} Karbon Çeliği + AISI 304 birleştirmesinde kırılgan fazlar ve çatlak oluşturur; E309L / ER309L / E309LT-1 seçilmelidir.`
        );
      }
    } else if (material.id === 'AUSTENITIC_SS') {
      if (wf === 'carbon_steel') {
        addDefect(
          'cold_crack',
          `Uyumsuz Sarf Malzeme (${consumable.shortName}) — AISI 304 Martenzit & Korozyon Kaybı`,
          'critical',
          'Östenitik AISI 304\'te karbon çeliği elektrot/teli kullanılması havuzda Cr/Ni düşüşüne, kırılgan martenzit oluşumuna ve korozyon direncinin kaybına yol açar; ER308L / E308LT-1 / E309L seçilmelidir.'
        );
      } else if (wf !== 'austenitic_ss' && wf !== 'overalloyed_ss' && wf !== 'duplex_ss') {
        addDefect(
          'hot_crack',
          `Uyumsuz Dolgu (${consumable.shortName}) — Paslanmaz Çelikte Gevreklik`,
          'critical',
          `${consumable.shortName} teli östenitik paslanmaz çelikte kırılgan intermetalik fazlar ve sıcak çatlak oluşturur; ER308L / E309L seçilmelidir.`
        );
      }
    } else if (material.id === 'DUPLEX_SS_2205') {
      if (wf === 'carbon_steel') {
        addDefect(
          'cold_crack',
          `Uyumsuz Sarf Malzeme (${consumable.shortName}) — Dubleks 2205 Faz Dengesi & Korozyon Çöküşü`,
          'critical',
          `Dubleks 2205 paslanmaz çelikte karbon çeliği elektrot/teli (${consumable.shortName}) %50 δ + %50 γ faz dengesini, korozyon direncini ve tokluğu çökertir; Ni/Mo zengin E2209 / ER2209 / E2209T-1 seçilmelidir.`
        );
      } else if (wf === 'austenitic_ss' || wf === 'overalloyed_ss') {
        addDefect(
          'excess_ferrite',
          `Uyumlu Olmayan Paslanmaz Sarf (${consumable.shortName}) — Dubleks 2205 Mo/N & Faz Dengesi Uyarısı`,
          'warning',
          `${consumable.shortName}, Dubleks 2205 için yetersiz Mo/N ve dengesiz Cr/Ni oranı içerir; korozyon direnci ve %50 δ + %50 γ faz dengesi için E2209 / ER2209 / E2209T-1 kullanılmalıdır.`
        );
      } else if (wf !== 'duplex_ss') {
        addDefect(
          'hot_crack',
          `Uyumsuz Dolgu (${consumable.shortName}) — Dubleks 2205 Çatlak Riski`,
          'critical',
          `${consumable.shortName} Dubleks 2205 ile metalurjik olarak uyumsuzdur; E2209 / ER2209 seçilmelidir.`
        );
      }
    } else if (material.id === 'FERRITIC_SS_430') {
      if (wf === 'carbon_steel') {
        addDefect(
          'sensitization',
          `Karbon Çeliği Sarfı (${consumable.shortName}) — AISI 430 Korozyon & Süneklik Kaybı`,
          'warning',
          'Ferritik AISI 430 paslanmaz kaynağında alaşımsız karbon çeliği elektrot/teli dikişte Cr oranını %12 altına düşürerek paslanmazlığı ve sünekliği yok eder; östenitik E309L / ER309L veya ER308L seçilmelidir.'
        );
      } else if (wf !== 'austenitic_ss' && wf !== 'overalloyed_ss' && wf !== 'duplex_ss') {
        addDefect(
          'hot_crack',
          `Uyumsuz Dolgu (${consumable.shortName}) — AISI 430 Gevrekliği`,
          'critical',
          `${consumable.shortName} AISI 430\'da kırılgan faz ve sıcak çatlak oluşturur; E309L / ER309L veya ER308L seçilmelidir.`
        );
      }
    } else if (material.id === 'LOW_CARBON_STEEL' || material.id === 'HIGH_CE_STEEL') {
      if (wf === 'al_si' || wf === 'al_mg' || wf === 'titanium') {
        addDefect(
          'hot_crack',
          `Uyumsuz Dolgu (${consumable.shortName}) — Çelikte Kırılgan İntermetalik Çatlak`,
          'critical',
          `Çelik kaynağında ${consumable.shortName} kullanılması kırılgan Fe–Al / Fe–Ti intermetalik bileşikleri ve anında sıcak çatlak oluşturur; E7018 / ER70S-6 / E71T-8 seçilmelidir.`
        );
      } else if (wf === 'austenitic_ss' || wf === 'duplex_ss') {
        addDefect(
          'cold_crack',
          `${consumable.shortName} Sarfı — Karbon Çeliğinde Aşırı Alaşımlı / Seyrelme Martenziti Riski`,
          'warning',
          `Alaşımsız/yapısal karbon çeliğinde ${consumable.shortName} kullanımı gereksiz/uyumsuzdur ve seyrelmeyle kırılgan sınır bantları oluşturabilir; E7018 / ER70S-6 / E71T-8 seçilmelidir.`
        );
      } else if (wf === 'copper') {
        addDefect(
          'hot_crack',
          'Bakır Esaslı Tel — Çelikte Tane Sınırı Sıvı Metal Gevrekliği',
          'warning',
          'Yapısal karbon çeliği ergitme kaynağında bakır esaslı tel yerine E7018 / ER70S-6 / E71T-8 seçilmelidir.'
        );
      } else if (material.id === 'HIGH_CE_STEEL' && consumable.id === 'E71T_1') {
        addDefect(
          'cold_crack',
          'Rutil Özlü Tel (E71T-1) — Yüksek C_eş Çelikte Hidrojen Riski',
          preheat < 195 ? 'critical' : 'warning',
          'Rutil özlü tel (E71T-1) orta düzeyde H₂ bırakır; yüksek C_eş çeliklerde düşük hidrojenli E71T-8 Bazik özlü tel ve ≥ 215 °C ön ısıtma tercih edilmelidir.'
        );
      }
    } else if (material.id === 'TI_6AL_4V') {
      if (consumable.id !== 'ERTI_5') {
        addDefect(
          'hot_crack',
          `Uyumsuz Dolgu (${consumable.shortName}) — Titanyumda Kırılgan İntermetalik Faz`,
          'critical',
          `Titanyum Ti–6Al–4V kaynağında yabancı metal teli (${consumable.shortName}) cam gibi kırılgan intermetalik fazlar ve çatlak oluşturur; yalnızca ERTi-5 kullanılmalıdır.`
        );
      }
    } else if (material.id === 'BRASS_CUZN') {
      if (consumable.id !== 'ERCU_SI') {
        addDefect(
          'hot_crack',
          `Uyumsuz Dolgu (${consumable.shortName}) — Pirinçte Kırılgan Faz Uyumsuzluğu`,
          'critical',
          `Pirinç (Cu–Zn) birleştirmesinde ${consumable.shortName} metalurjik olarak uyumsuzdur; bakır alaşımlı ERCuSi-A seçilmelidir.`
        );
      }
    } else if (material.id === 'COLD_WORKED_METAL' || material.id === 'ASYM_COLD_WORKED') {
      if (wf === 'carbon_steel' || wf === 'austenitic_ss' || wf === 'overalloyed_ss' || wf === 'duplex_ss' || wf === 'titanium') {
        addDefect(
          'hot_crack',
          `Uyumsuz Dolgu (${consumable.shortName}) — Demir Dışı Pekleşmiş Metalde İntermetalik Gevreklik`,
          'critical',
          `Soğuk şekillendirilmiş demir dışı (Cu-Ni / Al-5xxx) alaşımda ${consumable.shortName} kullanılması kırılgan intermetalik bileşikler ve çatlak oluşturur; ERCuSi-A, ER5356 veya ER4043 seçilmelidir.`
        );
      }
    }
  }

  // 10e. Soğuk Şekillendirilmiş (Plastik Deformasyonlu — Aile A & Asimetrik) Aşırı ITAB Yumuşaması
  if (material.id === 'COLD_WORKED_METAL' || material.id === 'ASYM_COLD_WORKED') {
    const isAsym = material.id === 'ASYM_COLD_WORKED';
    const effHaz = isAsym ? round(clamp(hazWidthMm * 1.28, 0.35, 24.0), 2) : hazWidthMm;
    if (method.id !== 'RSW' && (preheat > 40 || effHaz > 5.0 || heatInputKjMm > 0.85)) {
      const severe = preheat > 80 || effHaz > 8.5 || heatInputKjMm > 1.25;
      addDefect(
        'haz_softening',
        isAsym
          ? `Asimetrik Sağ (%45) ITAB Aşırı Yumuşaması (${effHaz} mm)`
          : `Aşırı ITAB Yeniden Kristalleşme Yumuşaması (${effHaz} mm)`,
        severe ? 'critical' : 'warning',
        isAsym
          ? `Yüksek ısı girdisi (${heatInputKjMm} kJ/mm) veya ön ısıtma (${preheat}°C), T_ykr\'si daha düşük olan %45 deformasyonlu sağ tarafta geniş (${effHaz} mm) ve kaba taneli yumuşama bandı oluşturdu. Ön ısıtmayı 0°C yapıp düşük enerjili (PAW/EBW/LBW) kaynağa geçin.`
          : `Yüksek ısı girdisi (${heatInputKjMm} kJ/mm) veya ön ısıtma (${preheat}°C) T_ykr üzerinde geniş (${effHaz} mm) kaba taneli yeniden kristalleşme yumuşaması oluşturdu. 0°C ön ısıtma ve yüksek güç yoğunluklu yöntem gerekir.`
      );
    }
  }

  // 10f. Ergitme Kaynağında Uyumsuz Heterojen Çiftler (Çelik+Al ve W–Cu)
  if (material.id === 'STEEL_AL_CLAD') {
    addDefect(
      'hot_crack',
      'Kırılgan Fe–Al İntermetalik Faz (IMC) & Ergitme Uyumsuzluğu',
      'critical',
      'Çelik (1520°C) ile Alüminyum (660°C) sıvı halde karıştığında aşırı kırılgan Fe–Al intermetalik bileşikleri oluşur ve dikiş katılaşırken çatlar. Bu geçiş levhası için katı hal Patlamalı Kaynak (EXW) kullanılmalıdır.'
    );
  }
  if (material.id === 'TUNGSTEN_COPPER') {
    addDefect(
      'lack_of_fusion',
      'W–Cu Ergitme İmkânsızlığı (3422°C vs. 1085°C — Çözünürlük Yok)',
      'critical',
      'Tungsten (3422°C) ergimeden bakır (kaynama 2562°C) buharlaşır; ayrıca W ve Cu sıvı halde karışmaz ve büyük ısıl genleşme farkı çatlak doğurur. Vakum altında katı hal Difüzyon Kaynağı (DFW) kullanılmalıdır.'
    );
  }

  // 11. Genel Koruyucu Gaz / Korumasız Ark Kontrolleri
  if (method.visualType === 'arc') {
    if (shielding.id === 'NONE') {
      addDefect(
        'porosity',
        'Korumasız Ark — Atmosferik Gözeneklilik',
        'critical',
        'Koruyucu gaz veya flaks örtüsü olmadan açık havada yanan ark O₂ ve N₂ emer; kaynak dikişi süngerimsi gözenek ve kırılgan nitrürlerle dolar.'
      );
    }
    if ((method.id === 'TIG' || method.id === 'PAW') && shielding.id !== 'ARGON' && shielding.id !== 'NONE') {
      addDefect(
        'oxide_defect',
        'Harcanmayan Tungsten Elektrot Kontaminasyonu',
        'critical',
        'TIG/PAW yönteminde aktif gaz (CO₂) veya örtülü flaks kullanılamaz; tungsten elektrot hızla oksitlenip parçalanır. Yalnızca inert soygaz (%100 Ar) kullanılmalıdır.'
      );
    }
    if (method.id === 'MIG_MAG' && shielding.category !== 'inert_gas' && shielding.category !== 'active_gas') {
      addDefect(
        'porosity',
        'Gazaltı Kaynağına Uyumsuz Koruyucu Ortam',
        'critical',
        'GMAW (MIG/MAG) sürekli çıplak tel kullanır; koruma mutlaka soygaz (Ar) veya aktif gaz (CO₂ / Ar+CO₂) ile sağlanmalıdır.'
      );
    }
    if (method.id === 'SMAW' && shielding.category !== 'flux_coated') {
      addDefect(
        'porosity',
        'SMAW İçin Elektrot Örtüsü Seçilmedi',
        'critical',
        'Örtülü elektrotlu ark kaynağında (SMAW) koruma Bazik, Rutil veya Selülozik kaplama ile sağlanır.'
      );
    }
  }

  // 12. Cüruf Kapanı (Slag Inclusion) — Cüruflu yöntemlerde aşırı hız veya çok düşük akım
  if (method.hasSlag && shielding.hasSlag && !defectCodes.has('slag')) {
    if (current < method.currentRange.min * 1.15 || speed > method.speedRange.max * 0.85) {
      addDefect(
        'slag',
        'Cüruf Kalıntısı (Slag Inclusion) Riski',
        'warning',
        'Düşük akım veya aşırı ilerleme hızı nedeniyle ergiyik havuz erken katılaştı; düşük yoğunluklu cüruf yüzeye çıkamadan dikiş içinde hapsoldu.'
      );
    }
  }

  // 13. Yanma Oluğu (Undercut) / İnce Sac Delinmesi
  if (method.visualType === 'arc') {
    const highCurrentRatio = (current - method.currentRange.min) / Math.max(1, method.currentRange.max - method.currentRange.min);
    const highSpeedRatio = (speed - method.speedRange.min) / Math.max(0.1, method.speedRange.max - method.speedRange.min);
    if (shielding.id === 'CO2_100' && thickness <= 2.0 && current >= 120) {
      addDefect(
        'undercut',
        '%100 CO₂ İnce Sac Delinmesi ve Sıçrama',
        'critical',
        `%100 saf CO₂ (6000–10000 K) aşırı derin nüfuziyetle ${thickness} mm ince sacı deler ve yoğun ark sıçraması üretir; ince sacta Ar+CO₂, TIG veya RSW seçilmelidir.`
      );
    } else if (highCurrentRatio > 0.82 && highSpeedRatio > 0.72) {
      addDefect(
        'undercut',
        'Yanma Oluğu (Undercut)',
        'warning',
        'Aşırı yüksek akım ve çok hızlı ilerleme kombinasyonu dikiş kenarındaki ana metali oyarak kesit daralmasına ve çentik etkisine (yanma oluğu) neden oldu.'
      );
    }
  }

  // 14. Yetersiz Ergime / Eksik Nüfuziyet (Genel Düşük Isı Girdisi)
  if (!defectCodes.has('lack_of_fusion') && method.id !== 'RSW') {
    const minNeededDepth = Math.min(thickness * 0.55, 1.4);
    if (depthMm < minNeededDepth) {
      addDefect(
        'lack_of_fusion',
        'Eksik Nüfuziyet / Yetersiz Ergime',
        depthMm < minNeededDepth * 0.65 ? 'critical' : 'warning',
        `Hesaplanan nüfuziyet (${depthMm} mm) yetersiz kaldı. Akımı artırın, ilerleme hızını düşürün veya çelikte daha derin profil veren DCEN kutuplamaya geçin.`
      );
    }
  }

  // --- E) Mesafeye Bağlı Sertlik–Mesafe Profili (0 mm Merkez → ITAB → Ana Metal; Asimetriklerde -mm ↔ +mm) ---
  const fzEndMm = round(Math.max(0.4, widthMm / 2), 2);
  const hazEndMm = round(fzEndMm + hazWidthMm, 2);
  const baseMarginMm = round(Math.max(4.0, hazEndMm * 0.55), 2);
  let maxDistanceMm = round(hazEndMm + baseMarginMm, 1);

  const hardnessProfile = [];
  const baseHV = material.baseHardnessHV;

  let peakHV = -Infinity;
  let minHV = Infinity;
  let peakDistanceMm = 0;
  let minDistanceMm = 0;

  let zonesOut = {
    fzEndMm,
    hazEndMm,
    maxDistanceMm,
    isBilateral: false
  };
  let extraSummary = {};

  if (material.isAsymmetric) {
    // Çift taraflı (bilateral) asimetrik profil: Sol (-mm) | Kaynak Merkezi (0) | Sağ (+mm)
    const isDissimilar = Boolean(material.isDissimilar);
    const leftBaseHV = material.leftBaseHV ?? baseHV;
    const rightBaseHV = material.rightBaseHV ?? baseHV;

    // Sol ve sağ ITAB genişlikleri (Asimetrik P.D.'de %45 sağ 1.28× daha geniş; Karbon Çeliği+304'te CS sol daha geniş)
    const hazLeftWidthMm = round(clamp(hazWidthMm * (isDissimilar ? 1.18 : 0.78), 0.35, 22.0), 2);
    const hazRightWidthMm = round(clamp(hazWidthMm * (isDissimilar ? 0.82 : 1.28), 0.35, 24.0), 2);
    const hazLeftEndMm = round(fzEndMm + hazLeftWidthMm, 2);
    const hazRightEndMm = round(fzEndMm + hazRightWidthMm, 2);
    const maxSide = round(Math.max(hazLeftEndMm, hazRightEndMm) + Math.max(3.5, Math.max(hazLeftEndMm, hazRightEndMm) * 0.48), 1);
    maxDistanceMm = maxSide;

    zonesOut = {
      fzEndMm,
      hazEndMm: round(Math.max(hazLeftEndMm, hazRightEndMm), 2),
      maxDistanceMm: maxSide,
      minDistanceMm: -maxSide,
      isBilateral: true,
      fzLeftMm: -fzEndMm,
      fzRightMm: fzEndMm,
      hazLeftMm: -hazLeftEndMm,
      hazRightMm: hazRightEndMm,
      hazLeftWidthMm,
      hazRightWidthMm
    };

    const asymLeftDrop = clamp(24 + heatInputKjMm * 10 + preheat * 0.05, 18, 42);
    const asymRightDrop = clamp(48 + heatInputKjMm * 18 + preheat * 0.09, 40, 72);
    const dil = dilutionPct ?? 25;
    const fzMartensiteGain =
      (isSchaefflerMartensite ? clamp((dil - 20) * 6.5, 90, 245) : clamp(18 + Math.max(0, dil - 18) * 0.8, 16, 36)) + fillerMartensiteBoost;
    const csHazGain = clamp(85 * Math.pow(clamp(coolingValue / 40, 0.3, 1.3), 0.5) * (1 - preheat / 480), 30, 145);

    const bilateralSamples = 80;
    let leftMinHV = Infinity;
    let rightMinHV = Infinity;

    for (let i = 0; i <= bilateralSamples; i++) {
      const x = round(-maxSide + (2 * maxSide * i) / bilateralSamples, 2);
      const ax = Math.abs(x);
      let hv = x < 0 ? leftBaseHV : rightBaseHV;
      let zone = 'BM';
      let subzone = x < 0 ? `${material.leftLabel} — Ana Metal` : `${material.rightLabel} — Ana Metal`;

      if (ax <= fzEndMm) {
        zone = 'FZ';
        const u = fzEndMm > 0 ? ax / fzEndMm : 0;
        if (!isDissimilar) {
          subzone = 'Kaynak Metali (Döküm Yapı)';
          const centerHV = 88 - clamp(heatInputKjMm * 4, 0, 10);
          const tilt = (x / Math.max(0.1, fzEndMm)) * 2.5;
          hv = centerHV - tilt + 3 * u * u;
        } else if (material.id === 'STEEL_AL_CLAD') {
          subzone = 'Kaynak Metali (Kırılgan Fe–Al IMC!)';
          hv = 365 + 45 * (1 - u * u);
        } else if (material.id === 'TUNGSTEN_COPPER') {
          subzone = 'Kaynak Metali (Karışmayan W–Cu / Çatlak!)';
          hv = 240 + (x < 0 ? 75 : -85) * u;
        } else {
          subzone = `Kaynak Metali (${schaefflerZone || 'Östenitik 309L'})`;
          const fusionBoundarySpike = x < 0 && u > 0.72 && isSchaefflerMartensite ? 22 * ((u - 0.72) / 0.28) : 0;
          hv = 175 + fzMartensiteGain * (0.94 + 0.06 * (1 - u * u)) + fusionBoundarySpike;
        }
      } else if (x < 0 && ax <= hazLeftEndMm) {
        zone = 'HAZ';
        const t = (ax - fzEndMm) / Math.max(0.1, hazLeftWidthMm); // 0 erime sınırı .. 1 ana metal
        if (!isDissimilar) {
          subzone = 'Sol ITAB (%30 P.D. — Orta Yumuşama)';
          const trough = Math.exp(-Math.pow((t - 0.22) / 0.42, 2));
          hv = leftBaseHV - asymLeftDrop * trough * (1 - 0.10 * t);
        } else {
          subzone = t < 0.45 ? 'Sol ITAB (Karbon Çeliği — Sertleşmiş Bant)' : 'Sol ITAB (Karbon Çeliği — Geçiş)';
          const peakShape = Math.exp(-Math.pow((t - 0.16) / 0.36, 2));
          hv = leftBaseHV + csHazGain * peakShape * (1 - 0.15 * t);
        }
      } else if (x > 0 && ax <= hazRightEndMm) {
        zone = 'HAZ';
        const t = (ax - fzEndMm) / Math.max(0.1, hazRightWidthMm);
        if (!isDissimilar) {
          subzone = t < 0.58 ? 'Sağ ITAB (%45 P.D. — Aşırı İri Tane / EN ZAYIF!)' : 'Sağ ITAB (%45 P.D. — Kısmi Ykr)';
          const trough = Math.exp(-Math.pow((t - 0.24) / 0.44, 2));
          hv = rightBaseHV - asymRightDrop * trough * (1 - 0.08 * t);
        } else {
          subzone = t < 0.5 ? 'Sağ ITAB (AISI 304 — Tane İrileşmesi)' : 'Sağ ITAB (AISI 304 — Cr₂₃C₆ Bandı)';
          const dip = (10 + heatInputKjMm * 7 + preheat * 0.04) * Math.exp(-Math.pow((t - 0.34) / 0.36, 2));
          hv = rightBaseHV - dip;
        }
      }

      hv = round(clamp(hv, 40, 650), 1);
      hardnessProfile.push({ distanceMm: x, hardnessHV: hv, zone, subzone });

      if (hv > peakHV) {
        peakHV = hv;
        peakDistanceMm = x;
      }
      if (hv < minHV) {
        minHV = hv;
        minDistanceMm = x;
      }
      if (x < 0 && zone === 'HAZ' && hv < leftMinHV) leftMinHV = hv;
      if (x > 0 && zone === 'HAZ' && hv < rightMinHV) rightMinHV = hv;
    }

    extraSummary = {
      isBilateral: true,
      leftBaseHV,
      rightBaseHV,
      leftLabel: material.leftLabel,
      rightLabel: material.rightLabel,
      leftHazWidthMm: hazLeftWidthMm,
      rightHazWidthMm: hazRightWidthMm,
      leftMinHV: Number.isFinite(leftMinHV) ? leftMinHV : leftBaseHV,
      rightMinHV: Number.isFinite(rightMinHV) ? rightMinHV : rightBaseHV,
      ...(isDissimilar ? { dilutionPct, schaefflerZone } : {})
    };
  } else {
    const sampleCount = 56;

    // Martenzit/overaging/recrystallization/duplex/ferritic şiddet parametreleri
    const highCeMartensiteGain =
      material.id === 'HIGH_CE_STEEL'
        ? clamp(335 * Math.pow(clamp(coolingValue / 45, 0.25, 1.25), 0.58) * (1 - preheat / 440), 55, 355)
        : 0;
    const overagingDrop =
      material.id === 'AL_2024_T6'
        ? clamp(48 + heatInputKjMm * 14 + preheat * 0.06, 38, 68)
        : 0;
    const recrystDrop =
      material.id === 'COLD_WORKED_METAL'
        ? clamp(42 + heatInputKjMm * 15 + preheat * 0.08, 34, 62)
        : 0;
    const duplexFastGain =
      material.id === 'DUPLEX_SS_2205' && (coolingCode === 'very_fast' || heatInputKjMm < 0.50)
        ? clamp(72 + (0.52 - Math.min(0.52, heatInputKjMm)) * 120 + Math.max(0, coolingValue - 60) * 0.5, 55, 125)
        : 0;
    const duplexSigmaGain =
      material.id === 'DUPLEX_SS_2205' && (heatInputKjMm > 2.50 || preheat > 150)
        ? clamp(85 + Math.max(0, heatInputKjMm - 2.40) * 65 + Math.max(0, preheat - 140) * 0.35, 65, 155)
        : 0;
    const ferriticCoarseDrop =
      material.id === 'FERRITIC_SS_430'
        ? clamp(12 + heatInputKjMm * 24 + preheat * 0.06, 10, 48)
        : 0;
    const ferriticGbMartensiteGain =
      material.id === 'FERRITIC_SS_430'
        ? clamp(28 + (coolingCode === 'very_fast' || coolingCode === 'fast' ? 28 : 14) + Math.max(0, heatInputKjMm - 0.5) * 14, 24, 66)
        : 0;

    for (let i = 0; i <= sampleCount; i++) {
      const x = round((maxDistanceMm * i) / sampleCount, 2);
      let hv = baseHV;
      let zone = 'BM';
      let subzone = 'Ana Metal';

      if (x <= fzEndMm) {
        zone = 'FZ';
        subzone = 'Kaynak Metali';
        const u = fzEndMm > 0 ? x / fzEndMm : 0; // 0 merkez .. 1 erime sınırı

        if (material.id === 'HIGH_CE_STEEL') {
          const isAutogenousHighCe = ['EBW', 'LBW', 'RSW', 'PAW'].includes(method.id);
          if (isAutogenousHighCe) {
            subzone = 'Otojen Kaynak Metali (Ana Metal Karışımı)';
            hv = baseHV + highCeMartensiteGain * (0.86 + 0.10 * u * u);
          } else if (consumable && ['austenitic_ss', 'overalloyed_ss', 'duplex_ss'].includes(consumable.wireFamily)) {
            subzone = `Östenitik / Alaşımlı Dikiş Metali (${consumable.shortName})`;
            hv = 200 + 18 * u * u;
          } else if (method.id === 'SAW') {
            subzone = 'Yüksek Seyrelmeli Dikiş Metali (SAW FZ)';
            hv = 212 + Math.min(48, highCeMartensiteGain * 0.14) + 18 * u * u;
          } else {
            // E7018 / ER70S-6 / E71T-8 düşük karbonlu bazik dolgu → ITAB'dan belirgin yumuşak!
            const cLabel = consumable?.shortName || 'Düşük C Dolgu';
            subzone = `Düşük Karbonlu Kaynak Metali (${cLabel} — FZ)`;
            const fzBase = method.id === 'SMAW' ? 196 : 198;
            const dilAdd = Math.min(28, highCeMartensiteGain * 0.08);
            hv = fzBase + dilAdd + 22 * u * u;
          }
        } else if (material.id === 'AL_2024_T6') {
          hv = baseHV - 48 + 4 * u; // Döküm dendritik dikiş ~89 HV
        } else if (material.id === 'COLD_WORKED_METAL') {
          hv = baseHV - recrystDrop * 0.88 - 4 * u;
        } else if (material.id === 'AUSTENITIC_SS') {
          hv = baseHV + 14 - 6 * u;
        } else if (material.id === 'BRASS_CUZN') {
          const znLossPenalty = defectCodes.has('zn_vaporization') ? 22 : 0;
          hv = baseHV - 25 - znLossPenalty + 3 * u;
        } else if (material.id === 'LOW_CARBON_STEEL') {
          hv = baseHV + 42 + 8 * u;
        } else if (material.id === 'TI_6AL_4V') {
          const contamBoost = defectCodes.has('oxide_defect') ? 85 : 0;
          hv = baseHV + 95 + contamBoost + 12 * u;
        } else if (material.id === 'DUPLEX_SS_2205') {
          hv = baseHV + 18 + duplexFastGain * 0.92 + duplexSigmaGain * 0.72 + 4 * u;
        } else if (material.id === 'FERRITIC_SS_430') {
          hv = baseHV + 16 - ferriticCoarseDrop * 0.35 - 4 * u;
        }
      } else if (x <= hazEndMm) {
        zone = 'HAZ';
        const t = (x - fzEndMm) / Math.max(0.1, hazWidthMm); // 0 (erime sınırı) .. 1 (ana metal sınırı)

        if (material.id === 'HIGH_CE_STEEL') {
          subzone = t < 0.45 ? 'İç ITAB (Martenzit + Kalıntı Östenit)' : 'Dış ITAB (M + F + P)';
          const peakShape = Math.exp(-Math.pow((t - 0.14) / 0.36, 2));
          hv = baseHV + highCeMartensiteGain * peakShape * (1 - 0.15 * t);
        } else if (material.id === 'AL_2024_T6') {
          if (t < 0.48) {
            subzone = 'Sıcak ITAB — Çökelti Çözünmesi (Solutionized Zone, T > T_solvus)';
            const dipSol = Math.exp(-Math.pow((t - 0.18) / 0.34, 2));
            hv = baseHV - overagingDrop * (0.78 + 0.22 * dipSol);
          } else {
            subzone = t < 0.84 ? 'Dış/Soğuk ITAB — Kısmi Aşırı Yaşlanma / Kaba Çökelti (250–380 °C)' : 'T6 Geçiş Bandı';
            const u = (t - 0.48) / 0.52;
            const edgeDip = overagingDrop * 0.78 * (1 - u * u) + 12 * Math.exp(-Math.pow((t - 0.62) / 0.16, 2));
            hv = baseHV - edgeDip * (1 - 0.9 * Math.pow(u, 2.2));
          }
        } else if (material.id === 'COLD_WORKED_METAL') {
          subzone = t < 0.55 ? 'Kaba Taneli Yeniden Kristalleşme (En Zayıf)' : 'Kısmi Yeniden Kristalleşme';
          const trough = Math.exp(-Math.pow((t - 0.18) / 0.42, 2));
          hv = baseHV - recrystDrop * trough * (1 - 0.12 * t);
        } else if (material.id === 'AUSTENITIC_SS') {
          subzone = t < 0.5 ? 'Tane İrileşme Bandı' : 'Cr₂₃C₆ Duyarlılaşma Bandı';
          const dip = (8 + heatInputKjMm * 6) * Math.exp(-Math.pow((t - 0.35) / 0.35, 2));
          const sigmaBump = defectCodes.has('sigma_phase') ? 28 * Math.exp(-Math.pow((t - 0.55) / 0.22, 2)) : 0;
          hv = baseHV - dip + sigmaBump;
        } else if (material.id === 'BRASS_CUZN') {
          subzone = 'Tavlama Yumuşama Bandı';
          const dip = 26 * Math.exp(-Math.pow((t - 0.25) / 0.38, 2));
          hv = baseHV - dip;
        } else if (material.id === 'LOW_CARBON_STEEL') {
          subzone = 'İnce Perlit / Beynit ITAB';
          const mildPeak = (42 + clamp(coolingValue * 0.45, 0, 40)) * Math.exp(-Math.pow((t - 0.18) / 0.36, 2));
          hv = baseHV + mildPeak;
        } else if (material.id === 'TI_6AL_4V') {
          subzone = 'β → α\' Titanyum Martenziti ITAB';
          const contamBoost = defectCodes.has('oxide_defect') ? 75 : 0;
          const tiPeak = (105 + contamBoost) * Math.exp(-Math.pow((t - 0.15) / 0.38, 2));
          hv = baseHV + tiPeak;
        } else if (material.id === 'DUPLEX_SS_2205') {
          if (duplexSigmaGain > 0) {
            subzone = t < 0.4 ? 'Yüksek Sıcaklık Ferrit Bandı' : '560–980°C Kırılgan σ Fazı Bandı';
            const sigmaPeak = duplexSigmaGain * Math.exp(-Math.pow((t - 0.42) / 0.30, 2));
            hv = baseHV + 14 + sigmaPeak;
          } else if (duplexFastGain > 0) {
            subzone = 'Aşırı δ-Ferrit İç ITAB (Gevrek!)';
            const ferrPeak = duplexFastGain * Math.exp(-Math.pow((t - 0.16) / 0.34, 2));
            hv = baseHV + 12 + ferrPeak;
          } else {
            subzone = 'Dengeli %50 δ-Fe + %50 γ-Fe ITAB';
            const mild = 22 * Math.exp(-Math.pow((t - 0.22) / 0.38, 2));
            hv = baseHV + mild;
          }
        } else if (material.id === 'FERRITIC_SS_430') {
          if (t < 0.45) {
            subzone = 'Yüksek Sıcaklık ITAB (İri Ferrit + Tane Sınırı Martenziti)';
            const gbPeak = ferriticGbMartensiteGain * Math.exp(-Math.pow((t - 0.16) / 0.24, 2));
            hv = baseHV + gbPeak - ferriticCoarseDrop * 0.22;
          } else {
            subzone = 'Dış ITAB (İri Ferrit & Cr₂₃C₆ / CrN Geçişi)';
            const grainDip = ferriticCoarseDrop * Math.exp(-Math.pow((t - 0.62) / 0.30, 2));
            hv = baseHV - grainDip * 0.72;
          }
        }
      } else {
        zone = 'BM';
        subzone = 'Ana Metal';
        hv = baseHV;
      }

      hv = round(clamp(hv, 40, 650), 1);
      hardnessProfile.push({ distanceMm: x, hardnessHV: hv, zone, subzone });

      if (hv > peakHV) {
        peakHV = hv;
        peakDistanceMm = x;
      }
      if (hv < minHV) {
        minHV = hv;
        minDistanceMm = x;
      }
    }
  }

  let annotationText = material.hazBehaviorLabel;
  if (material.id === 'HIGH_CE_STEEL') {
    annotationText =
      peakHV >= 380
        ? `Martenzit Piki: ${peakHV} HV (Çatlak Riski!)`
        : `Kontrollü ITAB Piki: ${peakHV} HV (Ön Isıtma Etkili)`;
  } else if (material.id === 'AL_2024_T6') {
    annotationText = `Çökelti Çözünmesi & ITAB Yumuşaması: ${minHV} HV`;
  } else if (material.id === 'COLD_WORKED_METAL') {
    annotationText = `Yeniden Kristalleşme Yumuşaması: ${minHV} HV`;
  } else if (material.id === 'TI_6AL_4V') {
    annotationText = `α' Ti Martenziti Piki: ${peakHV} HV`;
  } else if (material.id === 'DUPLEX_SS_2205') {
    if (coolingCode === 'very_fast' || heatInputKjMm < 0.50) {
      annotationText = `Aşırı δ-Ferrit Piki: ${peakHV} HV (< 0.5 kJ/mm!)`;
    } else if (heatInputKjMm > 2.50 || preheat > 150) {
      annotationText = `Kırılgan σ Fazı Riski: ${peakHV} HV (> 2.5 kJ/mm!)`;
    } else {
      annotationText = `Dengeli %50 δ + %50 γ ITAB (TWI 0.5–2.5 kJ/mm): ${peakHV} HV`;
    }
  } else if (material.id === 'FERRITIC_SS_430') {
    annotationText =
      heatInputKjMm > 0.80 || hazWidthMm > 4.2
        ? `İri Ferrit + Tane Sınırı Martenziti (${hazWidthMm} mm): ${peakHV} HV`
        : `Kontrollü ITAB + Kısmi Tane Sınırı Martenziti (${hazWidthMm} mm): ${peakHV} HV`;
  } else if (material.id === 'ASYM_COLD_WORKED') {
    annotationText = `Sağ (%45) En Zayıf Çukur: ${extraSummary.rightMinHV} HV (Sol: ${extraSummary.leftMinHV} HV)`;
  } else if (material.id === 'DISSIMILAR_CS_304') {
    annotationText = isSchaefflerMartensite
      ? `Schaeffler ${schaefflerZone}: ${peakHV} HV (%D=%${dilutionPct})`
      : `${schaefflerZone} (%D=%${dilutionPct})`;
  } else if (material.id === 'STEEL_AL_CLAD') {
    annotationText = `Kırılgan Fe–Al IMC Piki: ${peakHV} HV (EXW Gerekir!)`;
  } else if (material.id === 'TUNGSTEN_COPPER') {
    annotationText = `W–Cu Ergitme Uyumsuzluğu (Vakumlu DFW Gerekir!)`;
  }

  // --- E2) Kaynak Sonrası Isıl İşlem (PWHT) Etkisi ---
  const pwhtRes = applyPwhtToEvaluation({
    pwhtId: params.pwht,
    material,
    hardnessProfile,
    baseHV,
    leftBaseHV: material.leftBaseHV ?? baseHV,
    rightBaseHV: material.rightBaseHV ?? baseHV,
    defects,
    defectCodes,
    addDefect,
    annotationText
  });
  peakHV = pwhtRes.peakHV;
  minHV = pwhtRes.minHV;
  peakDistanceMm = pwhtRes.peakDistanceMm;
  minDistanceMm = pwhtRes.minDistanceMm;
  annotationText = pwhtRes.annotationText;

  // --- F) Genel Durum, Çarpılma & Kalite Puanı ---
  const criticalCount = defects.filter((d) => d.severity === 'critical').length;
  const warningCount = defects.filter((d) => d.severity === 'warning').length;
  const status = criticalCount > 0 ? 'fail' : warningCount > 0 ? 'warning' : 'pass';
  const qualityScore = clamp(Math.round(100 - criticalCount * 32 - warningCount * 14), 0, 100);

  let distortionLevel = 'Orta';
  if (method.visualType === 'beam' || method.id === 'RSW') {
    distortionLevel = 'Minimum';
  } else if (method.id === 'OAW' || heatInputKjMm > 1.8) {
    distortionLevel = 'Çok Yüksek';
  } else if (method.usesPolarity && polarity.id === 'DCEP' && heatInputKjMm < 0.9) {
    distortionLevel = 'Düşük';
  } else if (method.usesPolarity && polarity.id === 'DCEN' && heatInputKjMm > 1.1) {
    distortionLevel = 'Yüksek';
  }

  // Kısa Türkçe metalurjik özet
  const effectiveMethodLabel =
    method.id === 'MIG_MAG'
      ? shielding.activeGas
        ? 'MAG (GMAW — Aktif Gaz)'
        : 'MIG (GMAW — İnert Gaz)'
      : method.shortName;

  let summaryText = `${effectiveMethodLabel} | ${material.shortName}: Isı girdisi ${heatInputKjMm} kJ/mm, nüfuziyet ${depthMm}×${widthMm} mm (oran ${aspectRatio}:1), ITAB genişliği ${hazWidthMm} mm (${coolingClass} soğuma)${dilutionPct != null ? `, seyrelme %${dilutionPct} (${schaefflerZone})` : ''}. `;
  if (status === 'pass') {
    summaryText += `Metalurjik açıdan kararlı ve hatasız birleştirme elde edildi (${annotationText}).`;
  } else {
    summaryText += `${defects.length} adet kritik/uyarı bulgusu tespit edildi: ${defects.map((d) => d.title).join('; ')}.`;
  }
  if (pwhtRes.pwhtInfo.active && pwhtRes.pwhtInfo.note) {
    summaryText += ` [PWHT: ${pwhtRes.pwhtInfo.note}]`;
  }

  // 3B Sahne Görsel İpuçları (scene3d.js için)
  const slagStyle =
    method.id === 'SMAW'
      ? consumable?.slagStyle || (shielding.id === 'CELLULOSIC_FLUX' ? 'cellulosic' : shielding.id === 'RUTILE_FLUX' ? 'rutile' : 'basic')
      : method.id === 'SAW'
      ? consumable?.slagStyle || 'saw_basic'
      : method.id === 'FCAW'
      ? 'fcaw'
      : null;

  const visualHints = {
    visualType: method.visualType, // 'arc' | 'beam' | 'flame' | 'resistance'
    torchStyle: method.torchStyle,
    flameType: method.id === 'OAW' ? shielding.flameChem || 'neutral' : null,
    hasSlag: Boolean(method.hasSlag && shielding.hasSlag),
    slagStyle,
    fluxType: consumable?.fluxType || null,
    coatingColorHex: consumable?.coatingColorHex || null,
    powderColorHex: consumable?.powderColorHex || null,
    wireColorHex: consumable?.wireColorHex || null,
    spatterBoost: consumable?.spatterFactor ?? null,
    showFillerRod: method.id === 'TIG',
    tungstenDiameterMm: tungstenResolved?.diameterMm ?? null,
    tungstenTipShape: tungstenResolved?.tipShape ?? null,
    tungstenEffectiveId: tungstenResolved?.effectiveId ?? null,
    tungstenMelting,
    tungstenOverheated,
    showSpatter: Boolean(shielding.spatterRisk || defectCodes.has('undercut') || consumableId === 'E6010_CELLULOSIC'),
    showZnFume: defectCodes.has('zn_vaporization'),
    showLaserReflection: laserReflected,
    showCathodicCleaning: Boolean(method.usesPolarity && polarity.cathodicCleaning && material.oxideLayer.tenacious),
    showKeyhole: isKeyhole,
    showNugget: isNugget,
    beadColorHex:
      defectCodes.has('oxide_defect')
        ? '#5b534b'
        : material.id === 'BRASS_CUZN'
        ? '#c7a436'
        : material.id === 'AL_2024_T6'
        ? '#d9e2ec'
        : material.id === 'DISSIMILAR_CS_304'
        ? '#bfc9d4'
        : material.id === 'DUPLEX_SS_2205' || material.id === 'FERRITIC_SS_430'
        ? '#c2ccd6'
        : '#9aa7b8',
    hazTintHex:
      material.id === 'HIGH_CE_STEEL' || material.id === 'DISSIMILAR_CS_304'
        ? peakHV >= 350
          ? '#ef4444'
          : '#f59e0b'
        : material.id === 'DUPLEX_SS_2205'
        ? peakHV >= 310
          ? '#ef4444'
          : '#22d3ee'
        : material.id === 'AL_2024_T6' || material.id === 'COLD_WORKED_METAL' || material.id === 'ASYM_COLD_WORKED' || material.id === 'FERRITIC_SS_430'
        ? '#38bdf8'
        : '#f97316'
  };

  return {
    params: {
      method: method.id,
      material: material.id,
      polarity: polarity.id,
      shielding: shielding.id,
      consumable: consumableId,
      tungsten: tungstenResolved ? tungstenResolved.selectedId : null,
      pwht: pwhtRes.pwhtId,
      current,
      speed,
      preheat,
      thickness
    },
    pwhtInfo: pwhtRes.pwhtInfo,
    consumableInfo: consumable
      ? {
          id: consumable.id,
          name: consumable.name,
          shortName: consumable.shortName,
          kind: consumable.kind,
          fluxType: consumable.fluxType || null,
          slagStyle: consumable.slagStyle || null,
          wireFamily: consumable.wireFamily || null
        }
      : null,
    tungstenInfo: tungstenResolved
      ? {
          ...tungstenResolved,
          isMelting: tungstenMelting,
          isOverheated: tungstenOverheated
        }
      : null,
    effectiveMethodLabel,
    heatInputKjMm,
    voltage,
    beamPowerKw,
    rswCurrentKa,
    dilutionPct,
    schaefflerZone,
    schaefflerCode,
    coolingRate: {
      class: coolingClass,
      code: coolingCode,
      valueCPerSec: coolingValue
    },
    penetration: {
      depthMm,
      widthMm,
      aspectRatio,
      isKeyhole,
      isNugget,
      profileShape
    },
    hazWidthMm,
    distortionLevel,
    zones: zonesOut,
    hardnessProfile,
    hardnessSummary: {
      baseHV,
      peakHV,
      minHV,
      peakDistanceMm,
      minDistanceMm,
      behaviorLabel: material.hazBehaviorLabel,
      annotationText,
      ...extraSummary
    },
    defects,
    status,
    qualityScore,
    summaryText,
    visualHints
  };
}

// ============================================================================
// 6. SINAV VAKA SENARYOLARI (10 GERÇEKÇİ VAKA — 1. & 2. VİZE HARMANLI)
// ============================================================================
function toGrade(score) {
  if (score >= 90) return 'AA';
  if (score >= 82) return 'BA';
  if (score >= 75) return 'BB';
  if (score >= 68) return 'CB';
  if (score >= 60) return 'CC';
  return 'FF';
}

function buildScoreResult(rubric, modelAnswer) {
  const totalScore = clamp(
    Math.round(rubric.reduce((acc, r) => acc + r.earned, 0)),
    0,
    100
  );
  const passed = totalScore >= 70;
  const lines = rubric.map(
    (r) => `[${r.earned}/${r.max}] ${r.criterion}: ${r.note}`
  );
  return {
    totalScore,
    passed,
    grade: toGrade(totalScore),
    rubric,
    feedback: `${passed ? 'BAŞARILI' : 'YETERSİZ'} (${totalScore}/100 — ${toGrade(totalScore)})\n` +
      lines.join('\n') +
      `\n\nPuanlama Anahtarı Özeti: ${modelAnswer}`
  };
}

export const EXAM_CASES = [
  // --------------------------------------------------------------------------
  // VAKA 1: Alüminyum 2024-T6 Elektrikli Araç Batarya Kasası (MIG DCEP)
  // --------------------------------------------------------------------------
  {
    id: 'case_01',
    number: 1,
    title: 'Elektrikli Araç Alüminyum 2024-T6 Batarya Muhafaza Gövdesi',
    shortTitle: 'Al 2024-T6 Batarya Kasası (MIG-DCEP vs. TIG/LBW)',
    category: '1. Vize (Aile B) + 2. Vize (10–12. Hafta)',
    difficulty: 'Orta',
    material: 'AL_2024_T6',
    thicknessMm: 4,
    jointType: 'Alın & T-Birleştirme',
    brief:
      '4 mm kalınlığındaki çökelme sertleşmeli Alüminyum 2024-T6 batarya muhafaza profilleri ergitme kaynağında değerlendirilecektir. Yüksek Cu\'lu 2xxx serisi sıcak çatlamaya en yatkın ve kaynağı en zor Al alaşımı olduğundan havacılıkta birincil olarak katı hal FSW tercih edilir; ergitme zorunluysa yalnızca ER4043 (%5 Si ötektik tel), DCEP katodik Al₂O₃ temizliği, %100 Ar ve çok düşük ısı girdisi (≤ 0,75 kJ/mm) ile açık risk uyarısı altında uygulanabilir.',
    constraints: [
      'Malzeme sabit: Alüminyum 2024-T6 (4 mm — yüksek sıcak çatlama riski; FSW tercih edilir)',
      'Katodik oksit temizleme (Al₂O₃) için MIG-DCEP + %100 Ar ve zorunlu ER4043 (%5 Si) dolgu',
      'Çökelti çözünmesi ve sıcak çatlağı sınırlamak için çok düşük ısı girdisi (≤ 0,75 kJ/mm, ön ısıtmasız)',
      'Mühendislik notu: Ergitme kaynağı her zaman düşük kaynaklanabilirlik uyarısıyla yürütülür'
    ],
    initialParams: {
      method: 'TIG',
      material: 'AL_2024_T6',
      polarity: 'DCEN',
      shielding: 'ARGON',
      consumable: 'ER4043',
      tungsten: 'AUTO',
      current: 150,
      speed: 4.5,
      preheat: 0
    },
    idealParams: {
      methods: ['MIG_MAG'],
      material: 'AL_2024_T6',
      polarities: ['DCEP'],
      shieldings: ['ARGON'],
      consumables: ['ER4043'],
      currentRange: [145, 185],
      speedRange: [8.0, 11.5],
      preheatRange: [0, 20],
      maxHeatInput: 0.75
    },
    score(params, evalResult) {
      const rubric = [];
      // 1. Yöntem (35p)
      if (params.method === 'MIG_MAG') {
        rubric.push({ criterion: 'Yöntem Seçimi (MIG)', earned: 35, max: 35, status: 'ok', note: 'Doğru: MIG-DCEP\'de elektrota giden %70 ısı alüminyum telini ergitip havuza taşır; seri üretime uygundur.' });
      } else if (params.method === 'TIG') {
        rubric.push({ criterion: 'Yöntem Seçimi (MIG)', earned: 15, max: 35, status: 'partial', note: 'Kısmi: TIG temiz dikiş verir ancak DCEP\'de %70 ısı harcanmayan tungstende boşa gider ve seri üretim için çok yavaştır.' });
      } else if (params.method === 'LBW') {
        rubric.push({ criterion: 'Yöntem Seçimi (MIG)', earned: 0, max: 35, status: 'fail', note: 'Hatalı: Alüminyum yüksek serbest elektron yoğunluğu ve elektriksel iletkenliği nedeniyle lazer ışınını yansıtır (%91) ve verim çöker.' });
      } else {
        rubric.push({ criterion: 'Yöntem Seçimi (MIG)', earned: 0, max: 35, status: 'fail', note: 'Hatalı yöntem: 4 mm seri Alüminyum üretiminde MIG (GMAW) seçilmelidir (SAW flaksı F/Cl içerir, RSW yalnız bindirmedir).' });
      }
      // 2. Kutuplama (25p)
      if (params.polarity === 'DCEP') {
        rubric.push({ criterion: 'Kutuplama (Katodik Temizleme)', earned: 25, max: 25, status: 'ok', note: 'Doğru: DCEP pozitif iyonlarla 2050°C\'lik Al₂O₃ filmini katodik olarak temizler.' });
      } else if (params.polarity === 'AC' && params.method === 'TIG') {
        rubric.push({ criterion: 'Kutuplama (Katodik Temizleme)', earned: 18, max: 25, status: 'partial', note: 'Kısmi: AC yarı periyotta oksit temizler ancak seri üretimde MIG-DCEP idealdir.' });
      } else {
        rubric.push({ criterion: 'Kutuplama (Katodik Temizleme)', earned: 0, max: 25, status: 'fail', note: 'Hatalı: DCEN\'de katodik temizleme yoktur, Al₂O₃ havuza karışır.' });
      }
      // 3. Koruyucu Gaz (20p)
      if (params.shielding === 'ARGON') {
        rubric.push({ criterion: 'Koruyucu Gaz (%100 Ar)', earned: 20, max: 20, status: 'ok', note: 'Doğru: İnert %100 Argon (MIG) alüminyumu oksidasyondan korur.' });
      } else {
        rubric.push({ criterion: 'Koruyucu Gaz (%100 Ar)', earned: 0, max: 20, status: 'fail', note: 'Hatalı: Aktif CO₂/O₂ gazları veya flaks reaktif alüminyumu kirletir; saf Argon gereklidir.' });
      }
      // 4. Isı Girdisi, Dolgu (ER4043), Çökelti Çözünmesi & Sıcak Çatlak Kontrolü (20p)
      const crit = evalResult.defects.filter((d) => d.severity === 'critical').length;
      const otherWarn = evalResult.defects.filter((d) => d.severity === 'warning' && d.code !== 'al2024_weldability').length;
      const usesFiller = ['MIG_MAG', 'TIG', 'FCAW'].includes(params.method);
      const badAlFiller = usesFiller && evalResult.params.consumable && evalResult.params.consumable !== 'ER4043';
      if (badAlFiller) {
        const cName = CONSUMABLES[evalResult.params.consumable]?.shortName || evalResult.params.consumable;
        rubric.push({
          criterion: 'Dolgu Teli (ER4043), Düşük E & Risk Kontrolü',
          earned: crit === 0 ? 5 : 0,
          max: 20,
          status: 'fail',
          note: `Uyumsuz Dolgu (${cName}): Geniş katılaşma aralıklı Al 2024-T6'da ER5356 / yabancı tel ötektik besleme sağlayamaz ve sıcak çatlak riski doğurur; mutlaka ER4043 (%5 Si) seçilmelidir.`
        });
      } else if (crit === 0 && otherWarn === 0 && evalResult.heatInputKjMm <= 0.75 && params.preheat <= 20) {
        rubric.push({ criterion: 'Dolgu Teli (ER4043), Düşük E & Risk Kontrolü', earned: 20, max: 20, status: 'ok', note: `Kontrollü Ergitme Başarılı: ER4043 ve ${evalResult.heatInputKjMm} kJ/mm ile sıcak çatlak riski sınırlandı (Not: Al 2024 ergitme kaynağı her zaman risk uyarılıdır; havacılıkta FSW tercih edilir).` });
      } else if (crit === 0) {
        rubric.push({ criterion: 'Dolgu Teli (ER4043), Düşük E & Risk Kontrolü', earned: 10, max: 20, status: 'partial', note: `Kritik hata yok fakat ısı girdisi (${evalResult.heatInputKjMm} kJ/mm > 0,75), ön ısıtma (${params.preheat}°C) veya ek uyarı sıcak çatlak riskini büyütüyor.` });
      } else {
        rubric.push({ criterion: 'Dolgu Teli (ER4043), Düşük E & Risk Kontrolü', earned: 0, max: 20, status: 'fail', note: `${crit} kritik kaynak hatası oluştu (gözenek/oksit/sıcak çatlak).` });
      }
      return buildScoreResult(
        rubric,
        'Al 2024-T6 sıcak çatlamaya en yatkın 2xxx Al–Cu alaşımıdır (havacılıkta birincil olarak FSW tercih edilir). Ergitme zorunluysa DCEP katodik temizleme + %100 Ar + ER4043 (%5 Si ötektik tel) + çok düşük ısı girdisi (≤ 0,75 kJ/mm, ön ısıtmasız) ile risk uyarısı altında uygulanır.'
      );
    }
  },

  // --------------------------------------------------------------------------
  // VAKA 2: Rüzgarlı Şantiyede Yüksek C_eş (0,62) F+P Çelik Kiriş Onarımı
  // --------------------------------------------------------------------------
  {
    id: 'case_02',
    number: 2,
    title: 'Rüzgarlı Şantiyede Yüksek C_eş (0,62) Çelik Vinç Kirişi Onarımı',
    shortTitle: 'Yüksek C_eş Çelik Şantiye Onarımı (SMAW Bazik + Ön Isıtma)',
    category: '1. Vize (Aile C & C_eş) + 2. Vize (11. Hafta SMAW)',
    difficulty: 'Orta',
    material: 'HIGH_CE_STEEL',
    thicknessMm: 18,
    jointType: 'Alın / Dik-Tavan Şantiye Onarımı',
    brief:
      'Açık havada ve rüzgarlı bir maden sahasında 18 mm kalınlığındaki yüksek karbon eşdeğerli (C_eş = 0,62, F+P allotropik) çelik vinç kirişi dik ve tavan pozisyonlarında yerinde onarılacaktır. Gaz tüpü ve ağır makine götürülemiyor; hidrojen kaynaklı soğuk çatlak ve aşırı martenzit sertliği kesinlikle önlenmelidir.',
    constraints: [
      'Malzeme sabit: Yüksek C_eş (0,62) Allotropik Çelik (18 mm)',
      'Rüzgarlı açık şantiye + tüm pozisyonlar (gaz korumalı yöntemler ve SAW uygun değil)',
      'Ön ısıtma hesabı: T_ön = 350√(0,62 − 0,25) ≈ 215°C',
      'Hidrojen gevrekliğine karşı düşük H₂\'li kaplama zorunlu'
    ],
    initialParams: {
      method: 'SMAW',
      material: 'HIGH_CE_STEEL',
      polarity: 'DCEP',
      shielding: 'CELLULOSIC_FLUX',
      consumable: 'E6010_CELLULOSIC',
      current: 150,
      speed: 4.0,
      preheat: 0
    },
    idealParams: {
      methods: ['SMAW', 'FCAW'],
      material: 'HIGH_CE_STEEL',
      polarities: ['DCEP', 'DCEN'],
      shieldings: ['BASIC_FLUX'],
      consumables: ['E7018_BASIC', 'ER70S_6'],
      currentRange: [120, 210],
      speedRange: [2.5, 6.0],
      preheatRange: [195, 260]
    },
    score(params, evalResult) {
      const rubric = [];
      if (params.method === 'SMAW') {
        rubric.push({ criterion: 'Şantiye Yöntemi (SMAW)', earned: 30, max: 30, status: 'ok', note: 'Doğru: SMAW ucuz, taşınabilir, tüm pozisyonlara ve rüzgarlı açık sahaya en uygun yöntemdir.' });
      } else if (params.method === 'FCAW') {
        rubric.push({ criterion: 'Şantiye Yöntemi (SMAW)', earned: 24, max: 30, status: 'partial', note: 'İyi alternatif: Kendinden korumalı özlü tel (FCAW) sahada çalışabilir ancak taşınabilir onarımda SMAW birincildir.' });
      } else {
        rubric.push({ criterion: 'Şantiye Yöntemi (SMAW)', earned: 0, max: 30, status: 'fail', note: 'Hatalı: Rüzgarda gaz zarfı dağılır (MIG/TIG); SAW ise yalnız yatay pozisyonda ve sabit atölyede çalışır.' });
      }

      if (params.shielding === 'BASIC_FLUX') {
        rubric.push({ criterion: 'Düşük Hidrojenli Örtü (Bazik)', earned: 30, max: 30, status: 'ok', note: 'Doğru: Bazik (CaCO₃/CaF₂, Low-Hydrogen) örtü hidrojen kaynaklı soğuk çatlağı önler.' });
      } else if (params.shielding === 'RUTILE_FLUX') {
        rubric.push({ criterion: 'Düşük Hidrojenli Örtü (Bazik)', earned: 10, max: 30, status: 'partial', note: 'Yetersiz: Rutil örtü orta düzey H₂ içerir; kritik 18 mm yüksek C_eş kirişte Bazik elektrot gerekir.' });
      } else {
        rubric.push({ criterion: 'Düşük Hidrojenli Örtü (Bazik)', earned: 0, max: 30, status: 'fail', note: 'Tehlikeli: Selülozik örtü yüksek H₂ salarak soğuk çatlağı tetikler; gazlar ise rüzgarda bozulur.' });
      }

      if (params.preheat >= 195 && params.preheat <= 270) {
        rubric.push({ criterion: 'Ön Isıtma (T_ön ≈ 215°C)', earned: 25, max: 25, status: 'ok', note: `Doğru: ${params.preheat}°C ön ısıtma soğuma hızını düşürerek ITAB martenzit pikini (${evalResult.hardnessSummary.peakHV} HV) güvenli sınıra çekti.` });
      } else if (params.preheat >= 150) {
        rubric.push({ criterion: 'Ön Isıtma (T_ön ≈ 215°C)', earned: 12, max: 25, status: 'partial', note: `Kısmi: ${params.preheat}°C biraz düşük/yüksek; formül T_ön = 350√(0,62−0,25) ≈ 215°C verir.` });
      } else {
        rubric.push({ criterion: 'Ön Isıtma (T_ön ≈ 215°C)', earned: 0, max: 25, status: 'fail', note: `Hatalı: ${params.preheat}°C ile soğuma çok hızlı kaldı; kırılgan HMT martenzit (${evalResult.hardnessSummary.peakHV} HV) oluştu.` });
      }

      const crit = evalResult.defects.filter((d) => d.severity === 'critical').length;
      rubric.push({
        criterion: 'Çatlaksız Nüfuziyet',
        earned: crit === 0 ? 15 : 0,
        max: 15,
        status: crit === 0 ? 'ok' : 'fail',
        note: crit === 0 ? 'Soğuk çatlak ve eksik nüfuziyet olmadan güvenli onarım sağlandı.' : `${crit} kritik kusur tespit edildi.`
      });

      return buildScoreResult(
        rubric,
        'Rüzgarlı şantiyede SMAW + fırınlanmış Bazik (Low-H) elektrot + T_ön = 350√(0,62−0,25) ≈ 215°C ön ısıtma (ve kaynak sonrası menevişleme) soğuk çatlağı ve martenzit pikini önler.'
      );
    }
  },

  // --------------------------------------------------------------------------
  // VAKA 3: Pirinç (Cu-Zn) Vana Gövdesi Oksiasetilen Onarımı (Kasıtlı Cu2O)
  // --------------------------------------------------------------------------
  {
    id: 'case_03',
    number: 3,
    title: 'Pirinç (Cu–Zn) Döküm Vana Gövdesi Oksiasetilen Onarımı',
    shortTitle: 'Pirinç Vana Onarımı (OAW Oksitleyici Alev & Cu₂O)',
    category: '1. Vize (Cu Alaşımları) + 2. Vize (9. Hafta OAW)',
    difficulty: 'Temel',
    material: 'BRASS_CUZN',
    thicknessMm: 5,
    jointType: 'Alın / Çatlak Onarımı',
    brief:
      '5 mm cidarlı pirinç (Cu–Zn) vana gövdesindeki çatlak oksigaz atölyesinde onarılacaktır. Önceki denemede nötr/redükleyici alev kullanıldığında yoğun beyaz ZnO dumanı çıkmış ve dikiş gözenekli kalmıştır. Çinko buharlaşmasını (907°C) bakır ergimesi (1085°C) sırasında durduracak doğru rejimi kurunuz.',
    constraints: [
      'Malzeme sabit: Pirinç (Cu–Zn, 5 mm)',
      'Kasıtlı Cu₂O (~1235°C) oksit bariyer tabakası oluşturulmalı',
      'Çinkosuzlaşma (zn_vaporization) ve gözeneklilik tamamen engellenmeli'
    ],
    initialParams: {
      method: 'OAW',
      material: 'BRASS_CUZN',
      polarity: 'DCEN',
      shielding: 'REDUCING_FLAME',
      current: 140,
      speed: 2.5,
      preheat: 80
    },
    idealParams: {
      methods: ['OAW'],
      material: 'BRASS_CUZN',
      polarities: [],
      shieldings: ['OXIDIZING_FLAME'],
      currentRange: [100, 190],
      speedRange: [1.5, 4.5],
      preheatRange: [50, 180]
    },
    score(params, evalResult) {
      const rubric = [];
      if (params.method === 'OAW') {
        rubric.push({ criterion: 'Yöntem Seçimi (OAW)', earned: 35, max: 35, status: 'ok', note: 'Doğru: Oksiasetilen şaloması alev kimyasıyla yüzeyde koruyucu Cu₂O oluşturmaya imkân verir.' });
      } else {
        rubric.push({ criterion: 'Yöntem Seçimi (OAW)', earned: 0, max: 35, status: 'fail', note: 'Hatalı: Elektrik arkı çinkoyu şiddetle buharlaştırır; lazer yüksek serbest elektron yoğunluğu/iletkenlik nedeniyle pirinçte yansır; direnç kaynağı iletkenlik nedeniyle başarısızdır.' });
      }

      if (params.shielding === 'OXIDIZING_FLAME') {
        rubric.push({ criterion: 'Alev Rejimi (Oksitleyici Alev)', earned: 45, max: 45, status: 'ok', note: 'Mükemmel! Fazla O₂ ile bakırdan yüksek ergimeli (~1235°C) pasif Cu₂O kapağı oluşarak Zn (907°C) kaçışı durduruldu.' });
      } else {
        rubric.push({ criterion: 'Alev Rejimi (Oksitleyici Alev)', earned: 0, max: 45, status: 'fail', note: 'Hatalı: Nötr/redükleyici alevde Cu₂O bariyeri oluşmaz, çinko 907°C\'de kaynayıp beyaz ZnO dumanı olarak uçar!' });
      }

      const noZn = !evalResult.defects.some((d) => d.code === 'zn_vaporization');
      const noCrit = evalResult.defects.filter((d) => d.severity === 'critical').length === 0;
      rubric.push({
        criterion: 'Çinkosuzlaşmasız Sağlam Dikiş',
        earned: noZn && noCrit ? 20 : noZn ? 10 : 0,
        max: 20,
        status: noZn && noCrit ? 'ok' : noZn ? 'partial' : 'fail',
        note: noZn && noCrit ? 'Çinko kaybı ve kritik gözeneklilik tamamen önlendi.' : 'Parametre dengesizliği veya çinko buharlaşması tespit edildi.'
      });

      return buildScoreResult(
        rubric,
        'Al/Mg\'nin tam tersine pirinçte oksit tabakası FAYDALIDIR: Oksiasetilen (OAW) + Oksitleyici Alev ile oluşturulan Cu₂O (~1235°C) kapağı, bakır (1085°C) ergirken uçucu çinkonun (907°C) buharlaşmasını engeller.'
      );
    }
  },

  // --------------------------------------------------------------------------
  // VAKA 4: Havacılık Ti-6Al-4V 28 mm Türbin Bileşeni (EBW 20:1 Keyhole)
  // --------------------------------------------------------------------------
  {
    id: 'case_04',
    number: 4,
    title: 'Havacılık Ti–6Al–4V 28 mm Türbin Gövdesi (Tek Paso Keyhole)',
    shortTitle: 'Havacılık Ti-6Al-4V Kalın Gövde (EBW Vakum 20:1)',
    category: '1. Vize (Titanyum) + 2. Vize (12. Hafta EBW)',
    difficulty: 'Orta',
    material: 'TI_6AL_4V',
    thicknessMm: 28,
    jointType: 'Alın (Hassas Havacılık)',
    brief:
      '28 mm kalınlığında yüksek saflıkta Ti–6Al–4V havacılık türbin bileşeni tek pasoda, sıfıra yakın boyutsal çarpılmayla, en dar ITAB ile ve atmosferik O₂/N₂/H₂ kirliliğinden mutlak biçimde korunarak birleştirilecektir.',
    constraints: [
      'Malzeme sabit: Titanyum Ti–6Al–4V (28 mm kalın kesit)',
      '20:1 iğne keyhole derin nüfuziyet ve %99 enerji verimi',
      'Atmosferden mutlak izolasyon (Vakum) ve en dar ITAB (< 1,2 mm)'
    ],
    initialParams: {
      method: 'TIG',
      material: 'TI_6AL_4V',
      polarity: 'DCEN',
      shielding: 'ARGON',
      consumable: 'ERTI_5',
      tungsten: 'AUTO',
      current: 160,
      speed: 4.0,
      preheat: 0
    },
    idealParams: {
      methods: ['EBW'],
      material: 'TI_6AL_4V',
      polarities: ['DCEN'],
      shieldings: ['VACUUM'],
      currentRange: [200, 360],
      speedRange: [12.0, 26.0],
      preheatRange: [0, 50]
    },
    score(params, evalResult) {
      const rubric = [];
      if (params.method === 'EBW') {
        rubric.push({ criterion: 'Yöntem Seçimi (EBW)', earned: 40, max: 40, status: 'ok', note: 'Doğru: EBW 10⁶–10⁸ W/cm² güç yoğunluğu, %99 verim ve 20:1 keyhole ile 28 mm Ti\'yi tek pasoda kaynatır.' });
      } else if (params.method === 'LBW') {
        rubric.push({ criterion: 'Yöntem Seçimi (EBW)', earned: 15, max: 40, status: 'partial', note: 'İkinci plan: LBW verimi %12\'dir, 28 mm derinliği tek pasoda EBW gibi 20:1 profille geçemez ve vakum koruması sunmaz.' });
      } else {
        rubric.push({ criterion: 'Yöntem Seçimi (EBW)', earned: 0, max: 40, status: 'fail', note: 'Hatalı: 28 mm hassas Ti\'de TIG çok paso ve geniş ITAB doğurur; SAW flaksı Ti\'yi kirletir; OAW kesinlikle yasaktır.' });
      }

      if (params.shielding === 'VACUUM') {
        rubric.push({ criterion: 'Vakum Ortamı', earned: 30, max: 30, status: 'ok', note: 'Doğru: Vakum haznesi elektron saçılmasını engeller ve reaktif Ti–6Al–4V\'yi mutlak temizlikte korur.' });
      } else {
        rubric.push({ criterion: 'Vakum Ortamı', earned: 0, max: 30, status: 'fail', note: 'Hatalı: EBW için vakum zorunludur; vakumsuz ortamda elektronlar saçılır ve Ti oksitlenip gevrekleşir.' });
      }

      const deepEnough = evalResult.penetration.depthMm >= 18 && evalResult.penetration.isKeyhole;
      const narrowHaz = evalResult.hazWidthMm <= 1.3;
      rubric.push({
        criterion: '20:1 Keyhole Derinliği & Dar ITAB',
        earned: deepEnough && narrowHaz ? 30 : deepEnough || narrowHaz ? 15 : 0,
        max: 30,
        status: deepEnough && narrowHaz ? 'ok' : deepEnough || narrowHaz ? 'partial' : 'fail',
        note: `Nüfuziyet: ${evalResult.penetration.depthMm} mm (${evalResult.penetration.aspectRatio}:1), ITAB: ${evalResult.hazWidthMm} mm. (Not: Kaynak sonrası α' martenziti için 600–700°C 1 saat tavlama önerilir.)`
      });

      return buildScoreResult(
        rubric,
        '28 mm Ti–6Al–4V için EBW + Vakum (%99 verim, 20:1 keyhole, X-ışını zırhı) en dar ITAB ve mutlak temizlik sağlar. (α+β)-Ti hızlı soğumada gevrek α\' oluşturduğundan kaynak sonrası 600–700°C\'de 1 saat tavlama yapılır.'
      );
    }
  },

  // --------------------------------------------------------------------------
  // VAKA 5: Otomotiv Şanzıman Çelik Dişli Grubu (LBW + Kontrollü Ön Isıtma)
  // --------------------------------------------------------------------------
  {
    id: 'case_05',
    number: 5,
    title: 'Otomotiv Şanzıman Yüksek C_eş Çelik Dişli Grubu Robotik Kaynağı',
    shortTitle: 'Şanzıman Çelik Dişlisi (LBW Vakumsuz Robotik)',
    category: '1. Vize (Allotropik Çelik) + 2. Vize (12. Hafta LBW)',
    difficulty: 'İleri',
    material: 'HIGH_CE_STEEL',
    thicknessMm: 6,
    jointType: 'Hassas Alın / Flanş',
    brief:
      'Hassas taşlanmış 6 mm kesitli yüksek C_eş çelik şanzıman dişlileri, dakikada birden fazla parça üreten vakumsuz robotik hatta minimum çarpılma ve çok dar ITAB (< 2 mm) ile birleştirilecektir. Ayrıca hızlı soğumada martenzitik soğuk çatlağı önlemek için kontrollü lokal ön ısıtma uygulanmalıdır.',
    constraints: [
      'Malzeme sabit: Yüksek C_eş Çelik (6 mm, hassas dişli toleransı)',
      'Vakum haznesi ve X-ışını olmadan yüksek hızlı robotik keyhole kaynak',
      'Minimum çarpılma, ITAB ≤ 2,0 mm, oksidasyon önleyici inert gaz',
      'Martenzitik soğuk çatlağı önleyen lokal ön ısıtma (180–250°C)'
    ],
    initialParams: {
      method: 'MIG_MAG',
      material: 'HIGH_CE_STEEL',
      polarity: 'DCEP',
      shielding: 'CO2_100',
      consumable: 'ER70S_6',
      current: 220,
      speed: 7.0,
      preheat: 0
    },
    idealParams: {
      methods: ['LBW'],
      material: 'HIGH_CE_STEEL',
      polarities: [],
      shieldings: ['ARGON'],
      currentRange: [180, 340],
      speedRange: [12.0, 26.0],
      preheatRange: [180, 260]
    },
    score(params, evalResult) {
      const rubric = [];
      if (params.method === 'LBW') {
        rubric.push({ criterion: 'Robotik Işın Yöntemi (LBW)', earned: 35, max: 35, status: 'ok', note: 'Doğru: Nd:YAG LBW vakum ve X-ışını gerektirmeden fiber optikle robotik seri üretimde keyhole nüfuziyet ve minimum çarpılma verir.' });
      } else if (params.method === 'EBW') {
        rubric.push({ criterion: 'Robotik Işın Yöntemi (LBW)', earned: 12, max: 35, status: 'partial', note: 'Kısıt ihlali: EBW vakumlama süresi ve X-ışını zırhı nedeniyle yüksek hacimli otomotiv seri hattında darboğaz yaratır.' });
      } else {
        rubric.push({ criterion: 'Robotik Işın Yöntemi (LBW)', earned: 0, max: 35, status: 'fail', note: 'Hatalı: Ark yöntemleri taşlanmış dişlilerde kabul edilemez termal çarpılma ve geniş ITAB oluşturur.' });
      }

      if (params.shielding === 'ARGON') {
        rubric.push({ criterion: 'İnert Gaz Koruması (Ar)', earned: 20, max: 20, status: 'ok', note: 'Doğru: Hava ortamında çalışan LBW\'de nozuldan Argon üflenerek oksidasyon önlenir.' });
      } else if (params.shielding === 'NONE') {
        rubric.push({ criterion: 'İnert Gaz Koruması (Ar)', earned: 10, max: 20, status: 'partial', note: 'Kısmi: LBW havada çalışabilir ancak hassas dişli yüzeyinde oksidasyonu önlemek için Argon tercih edilmelidir.' });
      } else {
        rubric.push({ criterion: 'İnert Gaz Koruması (Ar)', earned: 0, max: 20, status: 'fail', note: 'Hatalı koruyucu ortam seçimi.' });
      }

      if (params.preheat >= 180 && params.preheat <= 265) {
        rubric.push({ criterion: 'Lokal Ön Isıtma (Soğuk Çatlak Önleme)', earned: 25, max: 25, status: 'ok', note: `Doğru: ${params.preheat}°C lokal ön ısıtma çok hızlı soğuyan LBW ITAB\'ında martenzit çatlağını engelledi.` });
      } else {
        rubric.push({ criterion: 'Lokal Ön Isıtma (Soğuk Çatlak Önleme)', earned: 0, max: 25, status: 'fail', note: `Yetersiz ön ısıtma (${params.preheat}°C): Yüksek C_eş çelikte aşırı hızlı LBW soğuması kırılgan martenzit çatlağı doğurur.` });
      }

      const okPen = evalResult.penetration.depthMm >= 4.5 && evalResult.hazWidthMm <= 2.2 && evalResult.defects.filter((d) => d.severity === 'critical').length === 0;
      rubric.push({
        criterion: '6 mm Nüfuziyet & Dar ITAB',
        earned: okPen ? 20 : 5,
        max: 20,
        status: okPen ? 'ok' : 'partial',
        note: `Nüfuziyet: ${evalResult.penetration.depthMm} mm, ITAB: ${evalResult.hazWidthMm} mm.`
      });

      return buildScoreResult(
        rubric,
        'Çelik şanzıman dişlisinde fiber optik uyumlu Nd:YAG LBW + Argon koruması vakumsuz seri üretim ve minimum çarpılma sağlar; yüksek C_eş çeliğin çatlamaması için ~200°C lokal ön ısıtma eklenir. (Alüminyuma geçilirse yüksek serbest elektron yoğunluğu ve elektriksel iletkenliğe bağlı lazer yansıtıcılığı nedeniyle MIG-DCEP veya FSW gerekir!)'
      );
    }
  },

  // --------------------------------------------------------------------------
  // VAKA 6: AISI 304 Östenitik Paslanmaz İnce Cidarlı Boru (TIG DCEN)
  // --------------------------------------------------------------------------
  {
    id: 'case_06',
    number: 6,
    title: 'AISI 304 Östenitik Paslanmaz Çelik İnce Cidarlı İlaç Borusu',
    shortTitle: 'AISI 304 Hijyenik İnce Boru (TIG-DCEN & Düşük Enerji)',
    category: '1. Vize (Östenitik P.Ç.) + 2. Vize (10. Hafta TIG/PAW)',
    difficulty: 'Temel',
    material: 'AUSTENITIC_SS',
    thicknessMm: 1.5,
    jointType: 'Alın (Hijyenik İnce Boru)',
    brief:
      'Bir ilaç tesisinde 1,5 mm et kalınlığındaki AISI 304 östenitik paslanmaz çelik borular sıfır cüruf, pürüzsüz kök ve yüksek korozyon direnciyle alın kaynağı yapılacaktır. 1250°C sıcak çatlak ve 450–850°C Cr₂₃C₆ taneler arası korozyon (duyarlılaşma) riskini önlemek için ısı girdisi düşük tutulmalıdır (normal kaynak soğumasında σ fazı nadirdir).',
    constraints: [
      'Malzeme sabit: Östenitik Paslanmaz Çelik (1,5 mm ince cidar)',
      'Cürufsuz, hassas akım kontrollü, ince çaplı tungsten elektrot kullanılabilir rejim',
      'Saf Argon koruması, düşük ısı girdisi (≤ 0,55 kJ/mm) ve ön ısıtmasız kaynak'
    ],
    initialParams: {
      method: 'SMAW',
      material: 'AUSTENITIC_SS',
      polarity: 'DCEP',
      shielding: 'RUTILE_FLUX',
      consumable: 'E6013_RUTILE',
      current: 135,
      speed: 3.5,
      preheat: 150
    },
    idealParams: {
      methods: ['TIG', 'PAW'],
      material: 'AUSTENITIC_SS',
      polarities: ['DCEN'],
      shieldings: ['ARGON'],
      consumables: ['ER308L', 'ER309L'],
      tungsten: 'AUTO',
      currentRange: [55, 115],
      speedRange: [3.5, 9.0],
      preheatRange: [0, 30],
      maxHeatInput: 0.55
    },
    score(params, evalResult) {
      const rubric = [];
      if (params.method === 'TIG' || params.method === 'PAW') {
        rubric.push({ criterion: 'Hassas Yöntem (TIG / PAW)', earned: 30, max: 30, status: 'ok', note: `Doğru: ${params.method} cürufsuz, hassas ısı kontrollü ve 1,5 mm ince cidar için idealdir.` });
      } else {
        rubric.push({ criterion: 'Hassas Yöntem (TIG / PAW)', earned: 0, max: 30, status: 'fail', note: 'Hatalı: SMAW cüruf üretir ve ince boruyu deler; MAG aktif gazları korozyon direncini bozar.' });
      }

      const thickTungsten = params.method === 'TIG' && evalResult.tungstenInfo?.effectiveId === 'W_40';
      if (params.polarity === 'DCEN' && !thickTungsten) {
        rubric.push({ criterion: 'Düz Kutuplama (DCEN — İnce W Elektrot)', earned: 25, max: 25, status: 'ok', note: 'Doğru: DCEN %70 ısıyı iş parçasına odaklayıp ince/sivri tungsten elektrot ile kararlı ark sağlar.' });
      } else if (params.polarity === 'DCEN' && thickTungsten) {
        rubric.push({ criterion: 'Düz Kutuplama (DCEN — İnce W Elektrot)', earned: 10, max: 25, status: 'partial', note: 'Eksik: DCEN kutuplama doğru ancak 4,0–6,4 mm kalın/künt tungsten seçildiği için ark geziniyor; 1,6–2,4 mm ince sivri tungsten (veya Otomatik) seçilmelidir.' });
      } else {
        rubric.push({ criterion: 'Düz Kutuplama (DCEN — İnce W Elektrot)', earned: 0, max: 25, status: 'fail', note: 'Hatalı: DCEP\'de ince tungsten elektrot %70 ısıyla eriyip kırılgan W kalıntısı yapar.' });
      }

      if (params.shielding === 'ARGON') {
        rubric.push({ criterion: 'Soygaz Koruması (%100 Ar)', earned: 20, max: 20, status: 'ok', note: 'Doğru: %100 Argon temiz ve oksitsiz hijyenik dikiş sağlar.' });
      } else {
        rubric.push({ criterion: 'Soygaz Koruması (%100 Ar)', earned: 0, max: 20, status: 'fail', note: 'Hatalı: TIG/PAW yalnızca inert soygaz (Ar/He) ile çalışır.' });
      }

      const crit = evalResult.defects.filter((d) => d.severity === 'critical').length;
      const warn = evalResult.defects.filter((d) => d.severity === 'warning').length;
      const usesFiller = ['TIG', 'MIG_MAG', 'FCAW'].includes(params.method);
      const badSsFiller = usesFiller && evalResult.params.consumable && !['ER308L', 'ER309L', 'E308LT_1', 'E309LT_1'].includes(evalResult.params.consumable);
      const lowEnergy = evalResult.heatInputKjMm <= 0.55 && params.preheat <= 30 && crit === 0 && warn === 0 && !badSsFiller;
      rubric.push({
        criterion: 'Düşük Isı Girdisi & Dolgu (Cr₂₃C₆ Önleme)',
        earned: badSsFiller ? (crit === 0 ? 6 : 0) : lowEnergy ? 25 : (crit === 0 && evalResult.heatInputKjMm <= 0.55 && params.preheat <= 30 ? 14 : 8),
        max: 25,
        status: badSsFiller ? 'fail' : lowEnergy ? 'ok' : 'partial',
        note: badSsFiller
          ? `Uyumsuz Dolgu (${CONSUMABLES[evalResult.params.consumable]?.shortName || evalResult.params.consumable}): AISI 304 hijyenik boruda düşük karbonlu östenitik ER308L (veya ER309L) dolgu teli kullanılmalıdır.`
          : lowEnergy
          ? `Mükemmel: ${evalResult.heatInputKjMm} kJ/mm, ön ısıtmasız hızlı soğuma ve ER308L dolgu ile Cr₂₃C₆ duyarlılaşması engellendi.`
          : `Isı girdisi (${evalResult.heatInputKjMm} kJ/mm), ön ısıtma (${params.preheat}°C) veya uyarı bulgusu östenitik P.Ç. için iyileştirilmeli.`
      });

      return buildScoreResult(
        rubric,
        '1,5 mm AISI 304 boruda TIG/PAW + DCEN (1,6 mm ince sivri W elektrot!) + %100 Ar + düşük ısı girdisi (ön ısıtmasız) sıcak çatlak ve Cr₂₃C₆ taneler arası korozyonu engeller (dolgu: ER308L). σ fazı normal kaynak soğumasında nadirdir; 600–850 °C uzun süreli bekletme/PWHT\'de görülür.'
      );
    }
  },

  // --------------------------------------------------------------------------
  // VAKA 7: %40 Soğuk Şekillendirilmiş (Plastik Def.) Metal (Aile A)
  // --------------------------------------------------------------------------
  {
    id: 'case_07',
    number: 7,
    title: 'Soğuk Şekillendirilmiş (%40 P.D.) Metalde ITAB Yumuşaması Kontrolü',
    shortTitle: '%40 Plastik Deformasyonlu Metal (Aile A ITAB Kontrolü)',
    category: '1. Vize (Aile A — Çıkmış Vize) + 2. Vize (Yüksek Güç Yoğunluğu)',
    difficulty: 'İleri',
    material: 'COLD_WORKED_METAL',
    thicknessMm: 3,
    jointType: 'Alın',
    brief:
      'Allotropik dönüşüm göstermeyen ve %40 soğuk plastik deformasyonla sertleştirilmiş 3 mm levha alın kaynağı yapılacaktır. Yüksek deformasyon yeniden kristalleşme sıcaklığını (T_ykr) düşürdüğünden, kaynak sonrası en zayıf bölge olan kaba taneli ITAB yumuşama bandı mümkün olan en dar genişlikte (< 2,5 mm) tutulmalıdır.',
    constraints: [
      'Malzeme sabit: Soğuk Şekillendirilmiş Metal (%40 P.D., 3 mm)',
      'Yeniden kristalleşme yumuşamasını sınırlamak için çok düşük ısı girdisi (≤ 0,45 kJ/mm)',
      'Ön ısıtma KESİNLİKLE uygulanmamalı (0°C) ve ITAB genişliği ≤ 2,5 mm olmalı'
    ],
    initialParams: {
      method: 'OAW',
      material: 'COLD_WORKED_METAL',
      polarity: 'DCEN',
      shielding: 'NEUTRAL_FLAME',
      current: 150,
      speed: 2.0,
      preheat: 150
    },
    idealParams: {
      methods: ['PAW', 'EBW', 'LBW', 'TIG'],
      material: 'COLD_WORKED_METAL',
      polarities: ['DCEN'],
      shieldings: ['ARGON', 'VACUUM'],
      consumables: ['ERCU_SI', 'ER5356', 'ER4043'],
      tungsten: 'AUTO',
      currentRange: [80, 220],
      speedRange: [7.0, 25.0],
      preheatRange: [0, 20],
      maxHeatInput: 0.45
    },
    score(params, evalResult) {
      const rubric = [];
      const highDensity = ['PAW', 'EBW', 'LBW'].includes(params.method);
      if (highDensity) {
        rubric.push({ criterion: 'Dar ITAB Yöntem Seçimi', earned: 35, max: 35, status: 'ok', note: `Mükemmel: ${params.method} yüksek güç yoğunluğuyla T_ykr üstünde kalan ITAB bandını minimumda tutar.` });
      } else if (params.method === 'TIG' || params.method === 'MIG_MAG') {
        rubric.push({ criterion: 'Dar ITAB Yöntem Seçimi', earned: 24, max: 35, status: 'partial', note: 'Kabul edilebilir: Hızlı TIG/MIG ile düşük ısı girdisi sağlanabilir ancak PAW/LBW/EBW daha dar ITAB verir.' });
      } else {
        rubric.push({ criterion: 'Dar ITAB Yöntem Seçimi', earned: 0, max: 35, status: 'fail', note: 'Hatalı: OAW/SAW/SMAW çok geniş ITAB oluşturarak %40 deformasyonlu metalin dayanımını çökertir.' });
      }

      if (params.preheat <= 20) {
        rubric.push({ criterion: 'Ön Isıtma Yasağı (0°C)', earned: 25, max: 25, status: 'ok', note: 'Doğru: Plastik deformasyonlu metalde ön ısıtma değil, tam tersine hızlı soğutma (Cu altlık / hava-su yağmurlama) gerekir.' });
      } else {
        rubric.push({ criterion: 'Ön Isıtma Yasağı (0°C)', earned: 0, max: 25, status: 'fail', note: `Hatalı: ${params.preheat}°C ön ısıtma T_ykr üzerindeki süreyi uzatarak ITAB tane kabalaşmasını şiddetlendirir!` });
      }

      if (evalResult.heatInputKjMm <= 0.45 && evalResult.hazWidthMm <= 2.5) {
        rubric.push({ criterion: 'Düşük Isı Girdisi & Dar ITAB', earned: 25, max: 25, status: 'ok', note: `Başarılı: ${evalResult.heatInputKjMm} kJ/mm ve ${evalResult.hazWidthMm} mm dar ITAB ile yumuşama bölgesi sınırlandı.` });
      } else if (evalResult.heatInputKjMm <= 0.65 && evalResult.hazWidthMm <= 4.0) {
        rubric.push({ criterion: 'Düşük Isı Girdisi & Dar ITAB', earned: 12, max: 25, status: 'partial', note: `Orta: Isı girdisi (${evalResult.heatInputKjMm} kJ/mm) veya ITAB (${evalResult.hazWidthMm} mm) biraz daha düşürülebilir (hızı artırın).` });
      } else {
        rubric.push({ criterion: 'Düşük Isı Girdisi & Dar ITAB', earned: 0, max: 25, status: 'fail', note: `ITAB çok geniş (${evalResult.hazWidthMm} mm) — yeniden kristalleşme çukuru genişledi.` });
      }

      const crit = evalResult.defects.filter((d) => d.severity === 'critical').length;
      const warn = evalResult.defects.filter((d) => d.severity === 'warning').length;
      const badCwFiller = ['TIG', 'MIG_MAG', 'FCAW'].includes(params.method) && evalResult.params.consumable && !['ERCU_SI', 'ER5356', 'ER4043'].includes(evalResult.params.consumable);
      rubric.push({
        criterion: 'Hatasız Birleştirme & Uyumlu Sarf',
        earned: crit === 0 && warn === 0 && !badCwFiller ? 15 : crit === 0 && !badCwFiller ? 7 : 0,
        max: 15,
        status: crit === 0 && warn === 0 && !badCwFiller ? 'ok' : crit === 0 && !badCwFiller ? 'partial' : 'fail',
        note: badCwFiller
          ? `Uyumsuz Dolgu (${CONSUMABLES[evalResult.params.consumable]?.shortName || evalResult.params.consumable}): Demir dışı pekleşmiş alaşımda ERCuSi-A / ER5356 / ER4043 kullanılmalıdır.`
          : crit === 0 && warn === 0
          ? 'Kritik veya uyarı kusuru olmadan temiz kaynak elde edildi.'
          : crit === 0
          ? `${warn} adet proses/tungsten uyarısı mevcut.`
          : `${crit} kritik hata mevcut.`
      });

      return buildScoreResult(
        rubric,
        '%40 plastik deformasyonlu allotropik olmayan metallerde T_ykr düşer ve ITAB\'da yeniden kristalleşme/tane kabalaşması sertliği düşürür. Çözüm: PAW/EBW/LBW (veya hızlı TIG), 0°C ön ısıtma, düşük ısı girdisi (≤0,45 kJ/mm), bakır altlık ve hava–su yağmurlama.'
      );
    }
  },

  // --------------------------------------------------------------------------
  // VAKA 8: Ağır Sanayi 22 mm Düşük C Çelik Basınçlı Kap (SAW Tozaltı)
  // --------------------------------------------------------------------------
  {
    id: 'case_08',
    number: 8,
    title: 'Ağır Sanayi 22 mm Düşük Karbonlu Çelik Basınçlı Kap Üretimi',
    shortTitle: '22 mm Çelik Basınçlı Kap (SAW ~%100 Biriktirme)',
    category: '1. Vize (Düşük C_eş) + 2. Vize (11. Hafta SAW)',
    difficulty: 'Temel',
    material: 'LOW_CARBON_STEEL',
    thicknessMm: 22,
    jointType: 'Yatay Boyuna Alın Dikişi',
    brief:
      '12 metre uzunluğunda, 22 mm et kalınlığındaki düşük karbonlu çelik (S235, C_eş = 0,28) basınçlı kap gövdesi yatay döndürücü üzerinde imal edilecektir. ~%100 biriktirme verimi, görünür ark/sıçrama olmadan derin nüfuziyet ve geri kazanılabilir flaks istenmektedir.',
    constraints: [
      'Malzeme sabit: Düşük Karbonlu Yapı Çeliği (22 mm, yatay pozisyon)',
      '~%100 biriktirme verimliliği, görünmez ark ve çok derin nüfuziyet (≥ 8 mm)',
      'Kuru granül flaks örtüsü altında tam otomatik kaynak'
    ],
    initialParams: {
      method: 'SMAW',
      material: 'LOW_CARBON_STEEL',
      polarity: 'DCEP',
      shielding: 'RUTILE_FLUX',
      consumable: 'E6013_RUTILE',
      current: 160,
      speed: 3.5,
      preheat: 0
    },
    idealParams: {
      methods: ['SAW'],
      material: 'LOW_CARBON_STEEL',
      polarities: ['DCEP', 'DCEN', 'AC'],
      shieldings: ['GRANULAR_FLUX'],
      consumables: ['SAW_BASIC', 'SAW_RUTILE'],
      currentRange: [340, 560],
      speedRange: [4.5, 10.0],
      preheatRange: [0, 100]
    },
    score(params, evalResult) {
      const rubric = [];
      if (params.method === 'SAW') {
        rubric.push({ criterion: 'Yöntem Seçimi (SAW)', earned: 40, max: 40, status: 'ok', note: 'Doğru: SAW ~%100 biriktirme, sıfır ışık/sıçrama ve geri kazanılan granül flaksla 22 mm yatay basınçlı kapta rakipsizdir.' });
      } else {
        rubric.push({ criterion: 'Yöntem Seçimi (SAW)', earned: 0, max: 40, status: 'fail', note: 'Hatalı: 12 m × 22 mm yatay basınçlı kapta en yüksek biriktirme ve verimi SAW sağlar.' });
      }

      if (params.shielding === 'GRANULAR_FLUX') {
        rubric.push({ criterion: 'Granül Flaks Örtüsü', earned: 25, max: 25, status: 'ok', note: 'Doğru: Kuru granül flaks arkı gizler, ısı kaybını minimize eder (η ≈ 0,96) ve vakumla geri kazanılır.' });
      } else {
        rubric.push({ criterion: 'Granül Flaks Örtüsü', earned: 0, max: 25, status: 'fail', note: 'Hatalı: SAW mutlaka kuru granül flaks tozu ile çalışır.' });
      }

      const deepPen = evalResult.penetration.depthMm >= 7.5;
      rubric.push({
        criterion: 'Derin Nüfuziyet (≥ 7,5 mm)',
        earned: deepPen ? 20 : 8,
        max: 20,
        status: deepPen ? 'ok' : 'partial',
        note: `Hesaplanan nüfuziyet: ${evalResult.penetration.depthMm} mm (akım ${params.current} A, hız ${params.speed} mm/s).`
      });

      const crit = evalResult.defects.filter((d) => d.severity === 'critical').length;
      rubric.push({
        criterion: 'Hatasız Kalite',
        earned: crit === 0 ? 15 : 0,
        max: 15,
        status: crit === 0 ? 'ok' : 'fail',
        note: crit === 0 ? 'Düşük C_eş çelikte çatlak veya gözeneksiz temiz dikiş.' : `${crit} kritik kusur oluştu.`
      });

      return buildScoreResult(
        rubric,
        '22 mm yatay düşük karbonlu çelik basınçlı kapta SAW + Granül Flaks (~%100 biriktirme, η ≈ 0,96) idealdir. (Not: Aynı kap 80 mm dikey tek paso olsaydı ESW seçilirdi; Al/Ti veya ön ısıtmasız YK çelikte SAW uygulanmaz!)'
      );
    }
  },

  // --------------------------------------------------------------------------
  // VAKA 9: Otomotiv 0,9 mm Gövde Sacı Seri Bindirme (RSW Punta)
  // --------------------------------------------------------------------------
  {
    id: 'case_09',
    number: 9,
    title: 'Otomotiv 0,9 mm Düşük Karbonlu Gövde Sacı Seri Bindirme',
    shortTitle: 'Otomotiv 0,9 mm Gövde Sacı (RSW Punta ~15 kA)',
    category: '1. Vize (Düşük C Çelik) + 2. Vize (12. Hafta RSW)',
    difficulty: 'Temel',
    material: 'LOW_CARBON_STEEL',
    thicknessMm: 0.9,
    jointType: 'Bindirme (Lap Joint)',
    brief:
      'Bir otomobil gövde hattında 0,9 mm kalınlığında üst üste bindirilmiş düşük karbonlu çelik saclar dakikada onlarca noktada tam robotik olarak birleştirilecektir. Dolgu metali ve koruyucu gaz maliyeti sıfır olmalı, ince sac delinmemeli ve çarpılma minimumda kalmalıdır.',
    constraints: [
      'Malzeme sabit: Düşük Karbonlu Çelik (0,9 mm ince sac, bindirme bağlantısı)',
      'Sıfır dolgu metali & sıfır koruyucu gaz maliyeti',
      'Joule yasası (Q = I²Rt) ile ~12–17 kA iç kaynak çekirdeği (nugget)',
      '%100 CO₂ MAG ince sac delinme tuzağından kaçınılmalı'
    ],
    initialParams: {
      method: 'MIG_MAG',
      material: 'LOW_CARBON_STEEL',
      polarity: 'DCEP',
      shielding: 'CO2_100',
      consumable: 'ER70S_6',
      current: 190,
      speed: 7.0,
      preheat: 0
    },
    idealParams: {
      methods: ['RSW'],
      material: 'LOW_CARBON_STEEL',
      polarities: [],
      shieldings: ['NONE'],
      currentRange: [190, 290], // 11.4 .. 17.4 kA
      speedRange: [8.0, 20.0],
      preheatRange: [0, 0]
    },
    score(params, evalResult) {
      const rubric = [];
      if (params.method === 'RSW') {
        rubric.push({ criterion: 'Yöntem Seçimi (RSW)', earned: 45, max: 45, status: 'ok', note: 'Doğru: RSW ince düşük C çelik bindirme saclarında dolgu/gaz masrafı olmadan tam robotik (~10.000 punta/araç) üretim yapar.' });
      } else {
        rubric.push({ criterion: 'Yöntem Seçimi (RSW)', earned: 0, max: 45, status: 'fail', note: 'Hatalı: MAG %100 CO₂ 0,9 mm ince sacı deler ve sarf maliyeti getirir; OAW otomasyona uygun değildir.' });
      }

      if (params.shielding === 'NONE') {
        rubric.push({ criterion: 'Gazsız / Dolgusuz Proses', earned: 20, max: 20, status: 'ok', note: 'Doğru: İki sac arasındaki kapalı arayüzeyde koruyucu gaz gerekmez.' });
      } else {
        rubric.push({ criterion: 'Gazsız / Dolgusuz Proses', earned: 5, max: 20, status: 'partial', note: 'Direnç kaynağında harici gaz/flaks kullanılmaz (Korumasız seçin).' });
      }

      const ka = evalResult.rswCurrentKa || 0;
      if (params.method === 'RSW' && ka >= 11.5 && ka <= 17.5 && params.preheat === 0) {
        rubric.push({ criterion: 'Punta Akımı (~15 kA) & Çekirdek Kalitesi', earned: 35, max: 35, status: 'ok', note: `Mükemmel: ${ka} kA darbe ile su soğutmalı Cu çeneler arasında sağlam kaynak çekirdeği (${evalResult.penetration.widthMm} mm çap) oluştu.` });
      } else {
        rubric.push({ criterion: 'Punta Akımı (~15 kA) & Çekirdek Kalitesi', earned: 10, max: 35, status: 'partial', note: `Akım mertebesini (~15 kA için ~250 birim) ve ön ısıtmayı (0°C) ayarlayın.` });
      }

      return buildScoreResult(
        rubric,
        '0,9 mm düşük karbonlu çelik bindirme bağlantısında RSW (~15 kA, su soğutmalı Cu elektrot, 5 aşamalı Başlangıç-Sıkıştırma-Kaynak-Tutma-Bırakma döngüsü) en ekonomik ve hızlı yöntemdir.'
      );
    }
  },

  // --------------------------------------------------------------------------
  // VAKA 10: Yüksek Karbonlu Çelikte Oksiasetilen Dekarbürizasyon Tuzağı
  // --------------------------------------------------------------------------
  {
    id: 'case_10',
    number: 10,
    title: 'Yüksek C_eş Çelik Saha Tamiratında Oksiasetilen Alev Tuzağı',
    shortTitle: 'Yüksek C Çelik OAW (Redükleyici Alev & Dekarbürizasyon)',
    category: '1. Vize (Allotropik Çelik) + 2. Vize (9. Hafta Hoca Vurgusu)',
    difficulty: 'İleri',
    material: 'HIGH_CE_STEEL',
    thicknessMm: 4,
    jointType: 'Alın (Saha Onarımı)',
    brief:
      'Elektrik bulunmayan küçük bir bakım atölyesinde 4 mm kalınlığındaki yüksek C_eş (0,62) çelik parça oksiasetilen şalomasıyla (OAW) tamir edilecektir. Çeliğin tasarlanmış karbon oranını korumak (CO₂ çıkışıyla dekarbürizasyonu önlemek) ve martenzitik soğuk çatlağı engellemek için doğru alev rejimi ve ön ısıtmayı ayarlayınız.',
    constraints: [
      'Malzeme sabit: Yüksek C_eş Çelik (4 mm) — Yöntem: Oksiasetilen (OAW)',
      '9. Hafta kritik tuzağı: Karbon kaybını (dekarbürizasyon) önleyen alev tipi!',
      'Soğuk çatlak önlemi: Ön ısıtma (185–250°C)'
    ],
    initialParams: {
      method: 'OAW',
      material: 'HIGH_CE_STEEL',
      polarity: 'DCEN',
      shielding: 'OXIDIZING_FLAME',
      current: 135,
      speed: 2.5,
      preheat: 0
    },
    idealParams: {
      methods: ['OAW'],
      material: 'HIGH_CE_STEEL',
      polarities: [],
      shieldings: ['REDUCING_FLAME'],
      currentRange: [100, 175],
      speedRange: [1.5, 4.5],
      preheatRange: [185, 260]
    },
    score(params, evalResult) {
      const rubric = [];
      if (params.method === 'OAW') {
        rubric.push({ criterion: 'Elektriksiz Yöntem (OAW)', earned: 25, max: 25, status: 'ok', note: 'Doğru: Elektriksiz atölyede ince kesit tamiri için Oksiasetilen (OAW) seçildi.' });
      } else {
        rubric.push({ criterion: 'Elektriksiz Yöntem (OAW)', earned: 0, max: 25, status: 'fail', note: 'Kısıt ihlali: Elektrik enerjisi olmadığından bu görevde OAW kullanılmalıdır.' });
      }

      if (params.shielding === 'REDUCING_FLAME') {
        rubric.push({ criterion: 'Alev Kimyası (Redükleyici / Karbürleyici)', earned: 40, max: 40, status: 'ok', note: 'Mükemmel! 9. Hafta Hoca Vurgusu: Fazla C₂H₂ (asetilen tüyü) karbon kaybını (dekarbürizasyonu) önleyip çeliğin bileşimini korur.' });
      } else if (params.shielding === 'NEUTRAL_FLAME') {
        rubric.push({ criterion: 'Alev Kimyası (Redükleyici / Karbürleyici)', earned: 18, max: 40, status: 'partial', note: 'Kısmi: Nötr alev düşük C çelikte standarttır; ancak yüksek karbonlu çelikte karbonu korumak için Redükleyici Alev istenir.' });
      } else {
        rubric.push({ criterion: 'Alev Kimyası (Redükleyici / Karbürleyici)', earned: 0, max: 40, status: 'fail', note: 'Kritik Tuzak! Oksitleyici alev çelikteki karbonu CO₂ olarak yakıp uzaklaştırır (dekarbürizasyon) ve malzemeyi bozar.' });
      }

      if (params.preheat >= 185 && params.preheat <= 265) {
        rubric.push({ criterion: 'Ön Isıtma (Martenzit Kontrolü)', earned: 25, max: 25, status: 'ok', note: `Doğru: ${params.preheat}°C ön ısıtma ile ITAB pik sertliği (${evalResult.hardnessSummary.peakHV} HV) kontrol altında tutuldu.` });
      } else {
        rubric.push({ criterion: 'Ön Isıtma (Martenzit Kontrolü)', earned: 0, max: 25, status: 'fail', note: `Yetersiz ön ısıtma (${params.preheat}°C): Yüksek C_eş çelikte ~215°C ön ısıtma şarttır.` });
      }

      const crit = evalResult.defects.filter((d) => d.severity === 'critical').length;
      rubric.push({
        criterion: 'Hatasız Tamir',
        earned: crit === 0 ? 10 : 0,
        max: 10,
        status: crit === 0 ? 'ok' : 'fail',
        note: crit === 0 ? 'Dekarbürizasyon ve soğuk çatlak olmadan tamir tamamlandı.' : `${crit} kritik hata oluştu.`
      });

      return buildScoreResult(
        rubric,
        'Yüksek karbonlu çelik oksiasetilen kaynağında amaç karbonu yakmak değil KORUMAKTIR: Redükleyici (karbürleyici) alev CO₂ çıkışıyla dekarbürizasyonu önler; ~215°C ön ısıtma ise allotropik martenzit çatlağını durdurur.'
      );
    }
  },

  // --------------------------------------------------------------------------
  // VAKA 11: AISI 304 Duyarlılaşma Tuzağı (450–850°C Cr23C6 & Taneler Arası Korozyon)
  // --------------------------------------------------------------------------
  {
    id: 'case_11',
    number: 11,
    title: 'AISI 304 Duyarlılaşma Tuzağı (450–850°C Cr₂₃C₆ & Taneler Arası Korozyon)',
    shortTitle: 'AISI 304 Duyarlılaşma Tuzağı (Cr₂₃C₆ & Hızlı Soğuma)',
    category: '1. Vize — Paslanmaz Çelik Metalurjisi (Duyarlılaşma)',
    difficulty: 'Orta',
    material: 'AUSTENITIC_SS',
    thicknessMm: 4,
    jointType: 'Alın (Asit / Kimyasal Depolama Tankı)',
    brief:
      '4 mm kalınlığındaki AISI 304 (%18,5 Cr – %9 Ni – %0,07 C) östenitik paslanmaz çelik kimyasal tank levhaları alın kaynağıyla birleştirilecektir. Önceki denemede yüksek ısı girdisi, gereksiz ön ısıtma ve %100 CO₂ kullanımı nedeniyle ITAB 450–850°C kritik duyarlılaşma bandında uzun süre kalmış, tane sınırlarında Cr₂₃C₆ çökelerek taneler arası korozyona yol açmıştır. Düşük ısı girdisi ve hızlı soğuma ile duyarlılaşmayı önleyiniz.',
    constraints: [
      'Malzeme sabit: Östenitik Paslanmaz Çelik AISI 304 (4 mm)',
      '450–850°C Cr₂₃C₆ duyarlılaşma aralığını hızla geçmek için düşük ısı girdisi (≤ 0,65 kJ/mm) ve dar ITAB (≤ 3,8 mm)',
      'Ön ısıtma YASAK (≤ 20°C) — hızlı soğuma (≥ 22 °C/s) zorunlu',
      'Karbon alımını önlemek için %100 saf Argon koruması (CO₂ yasak; dolgu stratejisi: 316L / 304L)'
    ],
    initialParams: {
      method: 'MIG_MAG',
      material: 'AUSTENITIC_SS',
      polarity: 'DCEP',
      shielding: 'CO2_100',
      consumable: 'ER308L',
      current: 255,
      speed: 3.5,
      preheat: 200
    },
    idealParams: {
      methods: ['TIG', 'PAW', 'MIG_MAG', 'LBW'],
      material: 'AUSTENITIC_SS',
      polarities: ['DCEN', 'DCEP'],
      shieldings: ['ARGON'],
      consumables: ['ER308L', 'ER309L'],
      tungsten: 'AUTO',
      currentRange: [95, 175],
      speedRange: [4.5, 11.0],
      preheatRange: [0, 20],
      maxHeatInput: 0.65
    },
    score(params, evalResult) {
      const rubric = [];
      // 1. Düşük ısı girdisi & dar ITAB (30p)
      if (evalResult.heatInputKjMm <= 0.65 && evalResult.hazWidthMm <= 3.8) {
        rubric.push({
          criterion: 'Düşük Isı Girdisi & 450–850°C Duyarlılaşma Kontrolü',
          earned: 30,
          max: 30,
          status: 'ok',
          note: `Mükemmel: E = ${evalResult.heatInputKjMm} kJ/mm ve ITAB = ${evalResult.hazWidthMm} mm ile 450–850°C Cr₂₃C₆ çökelme bandı hızla geçildi.`
        });
      } else if (evalResult.heatInputKjMm <= 1.05) {
        rubric.push({
          criterion: 'Düşük Isı Girdisi & 450–850°C Duyarlılaşma Kontrolü',
          earned: 15,
          max: 30,
          status: 'partial',
          note: `Kısmi: Isı girdisi (${evalResult.heatInputKjMm} kJ/mm) veya ITAB (${evalResult.hazWidthMm} mm) sınırda; hızı artırıp akımı düşürün.`
        });
      } else {
        rubric.push({
          criterion: 'Düşük Isı Girdisi & 450–850°C Duyarlılaşma Kontrolü',
          earned: 0,
          max: 30,
          status: 'fail',
          note: `Tehlikeli: Yüksek ısı girdisi (${evalResult.heatInputKjMm} kJ/mm) ITAB'ı 450–850°C bandında tutarak Cr₂₃C₆ taneler arası korozyon ve 1250°C sıcak çatlağı tetikledi.`
        });
      }

      // 2. Hızlı soğuma & ön ısıtma yasağı (25p)
      if (params.preheat <= 20 && evalResult.coolingRate.valueCPerSec >= 22) {
        rubric.push({
          criterion: 'Hızlı Soğuma & Ön Isıtma Yasağı (≤ 20°C)',
          earned: 25,
          max: 25,
          status: 'ok',
          note: `Doğru: Ön ısıtmasız (${params.preheat}°C) ve hızlı soğuma (${evalResult.coolingRate.valueCPerSec} °C/s) krom karbür difüzyonuna zaman bırakmadı.`
        });
      } else if (params.preheat <= 80) {
        rubric.push({
          criterion: 'Hızlı Soğuma & Ön Isıtma Yasağı (≤ 20°C)',
          earned: 10,
          max: 25,
          status: 'partial',
          note: `Kısmi: Östenitik 304 martenzit oluşturmaz; ön ısıtmayı 0°C'ye çekip soğuma hızını (≥ 22 °C/s) yükseltin.`
        });
      } else {
        rubric.push({
          criterion: 'Hızlı Soğuma & Ön Isıtma Yasağı (≤ 20°C)',
          earned: 0,
          max: 25,
          status: 'fail',
          note: `Hatalı: ${params.preheat}°C ön ısıtma soğumayı yavaşlatarak Cr₂₃C₆ çökelmesini büyütür (normal kaynakta σ fazı nadirdir).`
        });
      }

      // 3. Karbonsuz inert koruma (25p)
      if (params.shielding === 'ARGON') {
        rubric.push({
          criterion: 'İnert Koruyucu Gaz (%100 Ar — Karbonsuz)',
          earned: 25,
          max: 25,
          status: 'ok',
          note: 'Doğru: %100 Argon havuza karbon katmadan pasif Cr₂O₃ tabakasının sürekliliğini korur.'
        });
      } else {
        rubric.push({
          criterion: 'İnert Koruyucu Gaz (%100 Ar — Karbonsuz)',
          earned: 0,
          max: 25,
          status: 'fail',
          note: 'Hatalı: %100 CO₂ veya aktif gaz/örtü havuza karbon katarak Cr₂₃C₆ duyarlılaşmasını ağırlaştırır.'
        });
      }

      // 4. Yöntem & hatasız nüfuziyet (20p)
      const crit = evalResult.defects.filter((d) => d.severity === 'critical').length;
      const cleanMethod = ['TIG', 'PAW', 'MIG_MAG', 'LBW', 'EBW'].includes(params.method);
      if (cleanMethod && crit === 0 && evalResult.penetration.depthMm >= 1.8) {
        rubric.push({
          criterion: 'Temiz Proses & Hatasız Nüfuziyet',
          earned: 20,
          max: 20,
          status: 'ok',
          note: `Başarılı: ${evalResult.effectiveMethodLabel} ile ${evalResult.penetration.depthMm} mm nüfuziyet ve kritik kusursuz dikiş.`
        });
      } else {
        rubric.push({
          criterion: 'Temiz Proses & Hatasız Nüfuziyet',
          earned: crit === 0 ? 10 : 0,
          max: 20,
          status: crit === 0 ? 'partial' : 'fail',
          note: crit > 0 ? `${crit} kritik hata mevcut.` : `Nüfuziyet (${evalResult.penetration.depthMm} mm) veya yöntem seçimi geliştirilmeli.`
        });
      }

      return buildScoreResult(
        rubric,
        'AISI 304 duyarlılaşma (450–850°C Cr₂₃C₆ taneler arası korozyon) tuzağından kaçış: düşük ısı girdisi (≤ 0,65 kJ/mm), 0°C ön ısıtma, hızlı soğuma, %100 Argon (TIG-DCEN / PAW / MIG-DCEP) ve endüstride 304L/316L düşük karbonlu (Cr_eş/Ni_eş > 1,5) dolgu.'
      );
    }
  },

  // --------------------------------------------------------------------------
  // VAKA 12: Dubleks Paslanmaz Çelik (2205) Soğuma Penceresi
  // --------------------------------------------------------------------------
  {
    id: 'case_12',
    number: 12,
    title: 'Dubleks Paslanmaz Çelik (2205) Soğuma Penceresi (δ-Ferrit ↔ σ Fazı)',
    shortTitle: 'Dubleks 2205 Soğuma Penceresi (Ferrit vs. σ Fazı)',
    category: '1. Vize — Paslanmaz Çelik Metalurjisi (Dubleks 2205)',
    difficulty: 'İleri',
    material: 'DUPLEX_SS_2205',
    thicknessMm: 10,
    jointType: 'Alın (Deniz Suyu Soğutma Borusu)',
    brief:
      'Deniz suyu soğutma hattındaki 10 mm kalınlığında Dubleks Paslanmaz Çelik (2205 — %50 δ-Fe + %50 γ-Fe) boru alın kaynağı yapılacaktır. İlk vardiyanın çok hızlı soğutması %80+ aşırı δ-ferrit gevrekliği, ikinci vardiyanın çok yavaş soğutması ise 560–980°C aralığında kırılgan σ (sigma) fazı oluşturmuştur. İki tuzak arasındaki ideal orta soğuma penceresini tutturunuz.',
    constraints: [
      'Malzeme sabit: Dubleks Paslanmaz Çelik 2205 (10 mm)',
      'TWI uyumlu ısı girdisi aralığı: 0,50 – 2,50 kJ/mm (<0,5 aşırı ferrit, >2,5 σ fazı riski)',
      'Uygun dubleks sarf malzeme zorunlu: E2209 / ER2209 / E2209T-1 (E7018 kullanılamaz!)',
      'Pasolar arası / ön ısıtma üst sınırı ≤ 150°C ve karbonsuz temiz koruma (Ar / Bazik)'
    ],
    initialParams: {
      method: 'TIG',
      material: 'DUPLEX_SS_2205',
      polarity: 'DCEN',
      shielding: 'ARGON',
      consumable: 'ER2209',
      tungsten: 'AUTO',
      current: 95,
      speed: 9.0,
      preheat: 0
    },
    idealParams: {
      methods: ['MIG_MAG', 'TIG', 'SMAW', 'PAW'],
      material: 'DUPLEX_SS_2205',
      polarities: ['DCEP', 'DCEN'],
      shieldings: ['ARGON', 'BASIC_FLUX'],
      consumables: ['ER2209', 'E2209', 'E2209T_1'],
      tungsten: 'AUTO',
      currentRange: [145, 240],
      speedRange: [2.5, 6.0],
      preheatRange: [50, 130],
      minHeatInput: 0.55,
      maxHeatInput: 2.50
    },
    score(params, evalResult) {
      const rubric = [];
      const E = evalResult.heatInputKjMm;
      const cool = evalResult.coolingRate.valueCPerSec;

      // 1. İdeal ısı girdisi penceresi (30p — TWI 0.50–2.50 kJ/mm)
      if (E >= 0.50 && E <= 2.50) {
        rubric.push({
          criterion: 'TWI Isı Girdisi Penceresi (0,50–2,50 kJ/mm)',
          earned: 30,
          max: 30,
          status: 'ok',
          note: `Doğru: E = ${E} kJ/mm TWI kabul aralığındadır; ne aşırı ferrit (<0,50) ne de σ fazı (>2,50) riski tetiklendi.`
        });
      } else if (E >= 0.42 && E <= 2.75) {
        rubric.push({
          criterion: 'TWI Isı Girdisi Penceresi (0,50–2,50 kJ/mm)',
          earned: 14,
          max: 30,
          status: 'partial',
          note: `Sınırda: E = ${E} kJ/mm; TWI güvenli 0,50–2,50 kJ/mm penceresine çekmek için akım/hız dengesini ayarlayın.`
        });
      } else {
        rubric.push({
          criterion: 'TWI Isı Girdisi Penceresi (0,50–2,50 kJ/mm)',
          earned: 0,
          max: 30,
          status: 'fail',
          note: E < 0.50
            ? `Çok düşük ısı girdisi (${E} kJ/mm < 0,50): Aşırı δ-ferrit gevrekliği oluştu!`
            : `Çok yüksek ısı girdisi (${E} kJ/mm > 2,50): 560–980°C kırılgan σ (sigma) fazı / intermetalik riski tetiklendi!`
        });
      }

      // 2. Soğuma dengesi — %50 δ + %50 γ (30p)
      if (cool >= 7 && cool <= 48) {
        rubric.push({
          criterion: 'Orta Soğuma Dengesi (%50 δ-Fe + %50 γ-Fe)',
          earned: 30,
          max: 30,
          status: 'ok',
          note: `Mükemmel: ${cool} °C/s (${evalResult.coolingRate.class}) ile δ→γ dönüşümü dengelendi ve σ fazı riski sınırlandı.`
        });
      } else if (cool >= 5 && cool <= 62) {
        rubric.push({
          criterion: 'Orta Soğuma Dengesi (%50 δ-Fe + %50 γ-Fe)',
          earned: 14,
          max: 30,
          status: 'partial',
          note: `Kısmi: Soğuma hızı ${cool} °C/s ideal pencerenin kenarında.`
        });
      } else {
        rubric.push({
          criterion: 'Orta Soğuma Dengesi (%50 δ-Fe + %50 γ-Fe)',
          earned: 0,
          max: 30,
          status: 'fail',
          note: cool > 62
            ? `Aşırı hızlı soğuma (${cool} °C/s): δ-ferrit östenite dönüşemedi, yapı kırılganlaştı!`
            : `Aşırı yavaş soğuma (${cool} °C/s): Kırılgan intermetalik σ fazı riski doğdu!`
        });
      }

      // 3. Ön ısıtma / pasolar arası sıcaklık kontrolü (20p)
      if (params.preheat <= 150) {
        rubric.push({
          criterion: 'Pasolar Arası / Ön Isıtma Limiti (≤ 150°C)',
          earned: 20,
          max: 20,
          status: 'ok',
          note: `Doğru: T_ön = ${params.preheat}°C (≤ 150°C) σ fazı çökelmesini önleyecek güvenli sınırda.`
        });
      } else {
        rubric.push({
          criterion: 'Pasolar Arası / Ön Isıtma Limiti (≤ 150°C)',
          earned: 0,
          max: 20,
          status: 'fail',
          note: `Hatalı: ${params.preheat}°C ön ısıtma dubleks 2205'te 150°C pasolar arası sınırını aşarak kırılgan σ fazına yol açar.`
        });
      }

      // 4. Doğru dubleks sarf malzeme (E2209 / ER2209), temiz koruma & hatasız dikiş (20p)
      const crit = evalResult.defects.filter((d) => d.severity === 'critical').length;
      const warn = evalResult.defects.filter((d) => d.severity === 'warning').length;
      const cleanSh = ['ARGON', 'BASIC_FLUX', 'AR_CO2'].includes(params.shielding);
      const usesCons = ['SMAW', 'MIG_MAG', 'TIG', 'FCAW'].includes(params.method);
      const consId = evalResult.params.consumable;
      const validDuplexCons = !usesCons || ['E2209', 'ER2209', 'E2209T_1'].includes(consId);
      if (!validDuplexCons) {
        const cName = CONSUMABLES[consId]?.shortName || consId;
        rubric.push({
          criterion: 'Dubleks Sarf Malzeme (E2209 / ER2209) & Korozyon Dengesi',
          earned: 0,
          max: 20,
          status: 'fail',
          note: `Hatalı Sarf Malzeme (${cName}): Dubleks 2205\'te karbon çeliği (E7018/ER70S-6) veya Mo/N yetersiz tel faz dengesini ve korozyon direncini çökertir! Mutlaka E2209 / ER2209 / E2209T-1 seçilmelidir.`
        });
      } else if (cleanSh && crit === 0 && warn === 0) {
        rubric.push({
          criterion: 'Dubleks Sarf Malzeme (E2209 / ER2209) & Temiz Koruma',
          earned: 20,
          max: 20,
          status: 'ok',
          note: 'Kusursuz: E2209/ER2209 ile %50 δ + %50 γ faz dengesi korundu; ne aşırı ferrit ne σ fazı ne de aktif gaz kirliliği oluştu.'
        });
      } else if (cleanSh && crit === 0) {
        rubric.push({
          criterion: 'Dubleks Sarf Malzeme (E2209 / ER2209) & Temiz Koruma',
          earned: 12,
          max: 20,
          status: 'partial',
          note: `Kritik hata yok ancak ${warn} uyarı mevcut; soğuma/akım dengesini rafine edin.`
        });
      } else {
        rubric.push({
          criterion: 'Dubleks Sarf Malzeme (E2209 / ER2209) & Temiz Koruma',
          earned: 0,
          max: 20,
          status: 'fail',
          note: 'Kritik hata veya uyumsuz koruyucu ortam (%100 CO₂/flaks hatası) oluştu.'
        });
      }

      // E7018 veya uyumsuz karbon çeliği elektrodu seçildiğinde toplam puanın asla 100 olmaması ve sert ceza
      if (usesCons && consId && !['E2209', 'ER2209', 'E2209T_1'].includes(consId)) {
        const isCarbon = ['carbon_steel'].includes(CONSUMABLES[consId]?.wireFamily);
        if (isCarbon) {
          rubric[1].earned = Math.min(rubric[1].earned, 8);
          rubric[1].status = 'fail';
          rubric[1].note = `Yanlış sarf malzeme (${CONSUMABLES[consId]?.shortName}) %50 δ + %50 γ faz dengesini bozdu; E2209/ER2209 şarttır.`;
        }
      }

      return buildScoreResult(
        rubric,
        'Dubleks 2205 paslanmaz çelikte (%50 δ-Fe + %50 γ-Fe) TWI standardına uygun 0,50–2,50 kJ/mm ısı girdisi (<0,50 aşırı ferrit, >2,50 σ/intermetalik riski), pasolar arası ≤ 150°C ve doğru dubleks sarf malzeme (E2209 / ER2209 / E2209T-1) şarttır.'
      );
    }
  },

  // --------------------------------------------------------------------------
  // VAKA 13: Alüminyum Katılaşma Çatlağı & Düşük Seyrelme / Ötektik Stratejisi
  // --------------------------------------------------------------------------
  {
    id: 'case_13',
    number: 13,
    title: 'Alüminyum Katılaşma Çatlağı & Düşük Seyrelme / 4043 Ötektik Stratejisi',
    shortTitle: 'Al Katılaşma & Sıvılaşma Çatlağı (4043 Ötektik)',
    category: '1. Vize — Alüminyum Metalurjisi (Sıcak Çatlak & H₂)',
    difficulty: 'İleri',
    material: 'AL_2024_T6',
    thicknessMm: 5,
    jointType: 'Alın (4043 %5 Si Ötektik Dolgu Stratejisi)',
    brief:
      'Geniş katılaşma aralığına (ΔT) sahip 5 mm kalınlığındaki Alüminyum 2024-T6 levhalar ergitme kaynağında sıcak çatlamaya en yatkın, kaynağı en zor Al alaşımıdır (havacılıkta FSW tercih edilir). Önceki yüksek enerjili denemede merkezde katılaşma çatlağı ve ITAB\'da sıvılaşma çatlağı oluşmuştur. ER4043 (%5 Si, 577 °C ötektik) dolgu stratejisiyle çok düşük ısı girdisi (≤ 0,75 kJ/mm), katodik Al₂O₃ temizliği ve gözeneksiz (≤ 13 mm/s) kontrollü rejimi kurunuz.',
    constraints: [
      'Malzeme sabit: Alüminyum 2024-T6 (5 mm — en zor kaynaklanan 2xxx Al–Cu; FSW tercih edilir)',
      'Sıcak/sıvılaşma çatlağını sınırlayan ER4043 (%5 Si) tel + çok düşük ısı girdisi (≤ 0,75 kJ/mm, ön ısıtmasız)',
      '2050 °C Al₂O₃ filmi için katodik temizleme (DCEP veya AC) + %100 saf Argon',
      '660 °C 20× H₂ çözünürlük düşüşüne karşı aşırı yüksek hızdan kaçınma (≤ 13 mm/s)'
    ],
    initialParams: {
      method: 'MIG_MAG',
      material: 'AL_2024_T6',
      polarity: 'DCEP',
      shielding: 'ARGON',
      consumable: 'ER4043',
      current: 310,
      speed: 3.5,
      preheat: 120
    },
    idealParams: {
      methods: ['MIG_MAG', 'TIG'],
      material: 'AL_2024_T6',
      polarities: ['DCEP', 'AC'],
      shieldings: ['ARGON'],
      consumables: ['ER4043'],
      tungsten: 'AUTO',
      currentRange: [150, 185],
      speedRange: [7.5, 11.0],
      preheatRange: [0, 20],
      maxHeatInput: 0.75
    },
    score(params, evalResult) {
      const rubric = [];
      const hasHotCrack = evalResult.defects.some((d) => d.code === 'hot_crack');
      const hasPorosity = evalResult.defects.some((d) => d.code === 'porosity');
      const crit = evalResult.defects.filter((d) => d.severity === 'critical').length;
      const usesFiller = ['MIG_MAG', 'TIG', 'FCAW'].includes(params.method);
      const ok4043 = !usesFiller || evalResult.params.consumable === 'ER4043';

      // 1. Düşük ısı girdisi, ER4043 & sıcak/sıvılaşma çatlağı önleme (30p)
      if (!hasHotCrack && ok4043 && evalResult.heatInputKjMm <= 0.75 && params.preheat <= 20) {
        rubric.push({
          criterion: 'Katılaşma & Sıvılaşma Çatlağı Kontrolü (ER4043 • ≤ 0,75 kJ/mm)',
          earned: 30,
          max: 30,
          status: 'ok',
          note: `Kontrollü Ergitme: E = ${evalResult.heatInputKjMm} kJ/mm, ER4043 (%5 Si) ötektik dolgu ve 0–20°C ön ısıtmasız rejimle risk sınırlandı (Not: Al 2024 her zaman yüksek sıcak çatlama uyarısı taşır; havacılıkta FSW tercih edilir).`
        });
      } else if (ok4043 && evalResult.heatInputKjMm <= 0.95 && params.preheat <= 40) {
        rubric.push({
          criterion: 'Katılaşma & Sıvılaşma Çatlağı Kontrolü (ER4043 • ≤ 0,75 kJ/mm)',
          earned: 14,
          max: 30,
          status: 'partial',
          note: `Sınırda: E = ${evalResult.heatInputKjMm} kJ/mm — sıcak çatlak payını artırmak için enerjiyi ≤ 0,75 kJ/mm ve ön ısıtmayı 0°C yapın.`
        });
      } else {
        rubric.push({
          criterion: 'Katılaşma & Sıvılaşma Çatlağı Kontrolü (ER4043 • ≤ 0,75 kJ/mm)',
          earned: 0,
          max: 30,
          status: 'fail',
          note: `Hatalı: Uyumsuz dolgu, yüksek ısı girdisi (${evalResult.heatInputKjMm} kJ/mm) veya ön ısıtma (${params.preheat}°C) geniş katılaşma aralığında sıcak çatlak ve ITAB Al₂Cu sıvılaşmasını tetikledi.`
        });
      }

      // 2. Katodik temizleme + inert Ar (30p)
      const validAlMethod = ['MIG_MAG', 'TIG', 'PAW'].includes(params.method);
      const validPol = params.polarity === 'DCEP' || params.polarity === 'AC';
      if (validAlMethod && validPol && params.shielding === 'ARGON') {
        rubric.push({
          criterion: 'Al₂O₃ Katodik Temizleme & %100 Ar Koruması',
          earned: 30,
          max: 30,
          status: 'ok',
          note: `Doğru: ${params.method} + ${params.polarity} + %100 Ar ile 2050°C Al₂O₃ bariyeri parçalandı (not: temizlik sonrası ≤ 2 saat içinde kaynak!).`
        });
      } else {
        rubric.push({
          criterion: 'Al₂O₃ Katodik Temizleme & %100 Ar Koruması',
          earned: params.shielding === 'ARGON' && validAlMethod ? 10 : 0,
          max: 30,
          status: params.shielding === 'ARGON' && validAlMethod ? 'partial' : 'fail',
          note: 'Alüminyumda DCEP/AC katodik temizleme ve %100 Argon şarttır (DCEN oksidi temizleyemez, LBW yansıtır, SAW flaksı kirletir).'
        });
      }

      // 3. H2 gözenek kontrolü (20p)
      if (!hasPorosity && params.speed <= 13.0) {
        rubric.push({
          criterion: 'H₂ Gözenek Kontrolü (660°C 20× Çözünürlük Düşüşü)',
          earned: 20,
          max: 20,
          status: 'ok',
          note: `Doğru: Dengeli ilerleme hızı (${params.speed} mm/s) hidrojen kabarcıklarının katılaşmadan önce havuzdan çıkışına izin verdi.`
        });
      } else {
        rubric.push({
          criterion: 'H₂ Gözenek Kontrolü (660°C 20× Çözünürlük Düşüşü)',
          earned: 0,
          max: 20,
          status: 'fail',
          note: `Aşırı hız (${params.speed} mm/s) veya gaz hatası 660°C'de ~20 kat düşen H₂ çözünürlüğü nedeniyle gözenek oluşturdu.`
        });
      }

      // 4. Nüfuziyet & hatasız kalite (20p)
      if (crit === 0 && evalResult.penetration.depthMm >= 1.6) {
        rubric.push({
          criterion: 'Yeterli Nüfuziyet & Kritik Hatasız Ötektik Dikiş',
          earned: 20,
          max: 20,
          status: 'ok',
          note: `Sağlam birleştirme: Nüfuziyet ${evalResult.penetration.depthMm} mm, kritik hata yok.`
        });
      } else {
        rubric.push({
          criterion: 'Yeterli Nüfuziyet & Kritik Hatasız Ötektik Dikiş',
          earned: crit === 0 ? 10 : 0,
          max: 20,
          status: crit === 0 ? 'partial' : 'fail',
          note: crit > 0 ? `${crit} kritik kusur oluştu.` : `Nüfuziyet (${evalResult.penetration.depthMm} mm) artırılmalı.`
        });
      }

      return buildScoreResult(
        rubric,
        '2xxx/6xxx/7xxx Al katılaşma ve ITAB sıvılaşma çatlağını önlemek için (havacılıkta FSW tercih edilir): ER4043 (%5 Si) ötektik dolgu, çok düşük ısı girdisi (≤ 0,75 kJ/mm, ön ısıtmasız), MIG-DCEP veya TIG-AC + %100 Ar, temizlik sonrası ≤ 2 saat kuralı ve H₂ çıkışına izin veren hız (≤ 13 mm/s) gerekir; Al 2024 ergitme kaynağı her zaman risk uyarısıyla yürütülür.'
      );
    }
  },

  // --------------------------------------------------------------------------
  // VAKA 14: Asimetrik Plastik Deformasyon (%30 Sol vs. %45 Sağ) — Klasik Sınav
  // --------------------------------------------------------------------------
  {
    id: 'case_14',
    number: 14,
    title: 'Asimetrik Plastik Deformasyon (%30 Sol vs. %45 Sağ) — ITAB Yumuşama Kontrolü',
    shortTitle: 'Asimetrik P.D. (%30 vs. %45) — Çift Taraflı ITAB',
    category: '1. Vize — Aile A (Klasik Sınav Sorusu: Asimetrik Deformasyon)',
    difficulty: 'İleri',
    material: 'ASYM_COLD_WORKED',
    thicknessMm: 3,
    jointType: 'Alın (%30 Sol ↔ %45 Sağ Asimetrik Levha)',
    brief:
      'Allotropik dönüşüm göstermeyen aynı alaşımdan iki 3 mm levha alın kaynağında birleştirilecektir: Sol levha %30 (118 HV), Sağ levha %45 (138 HV) soğuk plastik deformasyona uğramıştır. %45 deforme sağ tarafta T_ykr daha düşük olduğundan aynı kaynak ısısı sağ ITAB\'da daha geniş ve derin bir yumuşama çukuru (en zayıf kopma bölgesi) oluşturur. Asimetrik 2B grafikte sağ ITAB yumuşamasını en aza indirecek yüksek güç yoğunluklu, ön ısıtmasız rejimi kurunuz.',
    constraints: [
      'Malzeme sabit: Asimetrik Plastik Deformasyon (%30 Sol vs. %45 Sağ, 3 mm)',
      'Yüksek güç yoğunluklu dar ITAB yöntemi (PAW / EBW / LBW)',
      'Ön ısıtma KESİNLİKLE YASAK (≤ 20°C — gerçekte Cu altlık + hava-su yağmurlama)',
      'Çok düşük ısı girdisi (≤ 0,40 kJ/mm) ve %45 Sağ ITAB genişliği ≤ 2,8 mm'
    ],
    initialParams: {
      method: 'OAW',
      material: 'ASYM_COLD_WORKED',
      polarity: 'DCEN',
      shielding: 'NEUTRAL_FLAME',
      current: 160,
      speed: 2.0,
      preheat: 140
    },
    idealParams: {
      methods: ['PAW', 'EBW', 'LBW'],
      material: 'ASYM_COLD_WORKED',
      polarities: ['DCEN'],
      shieldings: ['ARGON', 'VACUUM'],
      currentRange: [100, 220],
      speedRange: [9.0, 28.0],
      preheatRange: [0, 20],
      maxHeatInput: 0.40
    },
    score(params, evalResult) {
      const rubric = [];
      const rightHaz = evalResult.zones?.hazRightWidthMm ?? evalResult.hazWidthMm;
      const leftHaz = evalResult.zones?.hazLeftWidthMm ?? evalResult.hazWidthMm;
      const crit = evalResult.defects.filter((d) => d.severity === 'critical').length;

      // 1. Yüksek güç yoğunluklu dar ITAB yöntem (30p)
      if (['PAW', 'EBW', 'LBW'].includes(params.method)) {
        rubric.push({
          criterion: 'Yüksek Güç Yoğunluklu Dar ITAB Yöntem',
          earned: 30,
          max: 30,
          status: 'ok',
          note: `Mükemmel: ${params.method} odaklanmış enerji ile %45 deformasyonlu sağ tarafta T_ykr üstünde kalan bandı minimize etti.`
        });
      } else if (params.method === 'TIG' || params.method === 'MIG_MAG') {
        rubric.push({
          criterion: 'Yüksek Güç Yoğunluklu Dar ITAB Yöntem',
          earned: 18,
          max: 30,
          status: 'partial',
          note: 'Kısmi: Hızlı TIG/MIG kabul edilebilir ancak PAW/LBW/EBW %45 tarafındaki yumuşamayı çok daha dar tutar.'
        });
      } else {
        rubric.push({
          criterion: 'Yüksek Güç Yoğunluklu Dar ITAB Yöntem',
          earned: 0,
          max: 30,
          status: 'fail',
          note: 'Hatalı: OAW/SMAW/SAW gibi düşük yoğunluklu veya yüksek ısılı yöntemler %45 sağ ITAB\'da devasa kaba tane yumuşaması yaratır.'
        });
      }

      // 2. Ön ısıtma yasağı (25p)
      if (params.preheat <= 20) {
        rubric.push({
          criterion: 'Ön Isıtma Yasağı & Hızlı Soğutma (0°C)',
          earned: 25,
          max: 25,
          status: 'ok',
          note: 'Doğru: Plastik deformasyonlu metalde ön ısıtma yapılmaz; bakır (Cu) altlık ve hava–su yağmurlama ile ısı hızla çekilir.'
        });
      } else {
        rubric.push({
          criterion: 'Ön Isıtma Yasağı & Hızlı Soğutma (0°C)',
          earned: 0,
          max: 25,
          status: 'fail',
          note: `Hatalı: ${params.preheat}°C ön ısıtma her iki tarafta — özellikle T_ykr\'si daha düşük olan %45 sağ tarafta — tane kabalaşmasını şiddetlendirdi!`
        });
      }

      // 3. Sağ (%45) asimetrik ITAB sınırı (30p)
      if (evalResult.heatInputKjMm <= 0.40 && rightHaz <= 2.8) {
        rubric.push({
          criterion: 'Sağ (%45) Asimetrik ITAB Kontrolü (E ≤ 0,40 • Sağ ITAB ≤ 2,8 mm)',
          earned: 30,
          max: 30,
          status: 'ok',
          note: `Başarılı: E = ${evalResult.heatInputKjMm} kJ/mm • Sol (%30) ITAB ${leftHaz} mm, Sağ (%45) ITAB ${rightHaz} mm ile en zayıf bölge dar sınırlandı.`
        });
      } else if (evalResult.heatInputKjMm <= 0.65 && rightHaz <= 4.2) {
        rubric.push({
          criterion: 'Sağ (%45) Asimetrik ITAB Kontrolü (E ≤ 0,40 • Sağ ITAB ≤ 2,8 mm)',
          earned: 14,
          max: 30,
          status: 'partial',
          note: `Orta: Sağ (%45) ITAB ${rightHaz} mm (Sol ${leftHaz} mm); hızı artırıp ısı girdisini ≤ 0,40 kJ/mm yapın.`
        });
      } else {
        rubric.push({
          criterion: 'Sağ (%45) Asimetrik ITAB Kontrolü (E ≤ 0,40 • Sağ ITAB ≤ 2,8 mm)',
          earned: 0,
          max: 30,
          status: 'fail',
          note: `Sağ (%45) ITAB çok geniş (${rightHaz} mm) — 2B grafikteki derin yumuşama çukuru çekme dayanımını çökertti.`
        });
      }

      // 4. Hatasız birleştirme & sarf uyumu (15p)
      const warn = evalResult.defects.filter((d) => d.severity === 'warning').length;
      const badAsymFiller = ['TIG', 'MIG_MAG', 'FCAW'].includes(params.method) && evalResult.params.consumable && !['ERCU_SI', 'ER5356', 'ER4043'].includes(evalResult.params.consumable);
      rubric.push({
        criterion: 'Hatasız Birleştirme & Uyumlu Sarf',
        earned: crit === 0 && warn === 0 && !badAsymFiller ? 15 : crit === 0 && !badAsymFiller ? 7 : 0,
        max: 15,
        status: crit === 0 && warn === 0 && !badAsymFiller ? 'ok' : crit === 0 && !badAsymFiller ? 'partial' : 'fail',
        note: badAsymFiller
          ? `Uyumsuz Dolgu (${CONSUMABLES[evalResult.params.consumable]?.shortName || evalResult.params.consumable}): Demir dışı asimetrik levhada ERCuSi-A / ER5356 / ER4043 seçilmelidir.`
          : crit === 0 && warn === 0
          ? 'Kritik veya uyarı kusuru oluşmadan temiz dikiş sağlandı.'
          : crit === 0
          ? `${warn} adet proses/tungsten uyarısı mevcut.`
          : `${crit} kritik kusur tespit edildi.`
      });

      return buildScoreResult(
        rubric,
        'Allotropik olmayan %30 Sol vs. %45 Sağ deformasyonlu birleştirmede %45 tarafın baz sertliği yüksek ama T_ykr\'si düşük olduğundan sağ ITAB daha geniş ve en derin sertlik çukurunu (kopma bölgesi) oluşturur. Çözüm: PAW/EBW/LBW, 0°C ön ısıtma, E ≤ 0,40 kJ/mm, Cu altlık ve hava–su yağmurlama.'
      );
    }
  },

  // --------------------------------------------------------------------------
  // VAKA 15: Farklı Metal Birleştirme (Karbon Çeliği + AISI 304) — Schaeffler–Bystram
  // --------------------------------------------------------------------------
  {
    id: 'case_15',
    number: 15,
    title: 'Farklı Metal Birleştirme (Karbon Çeliği + AISI 304) — Seyrelme & Schaeffler',
    shortTitle: 'Karbon Çeliği + AISI 304 (Seyrelme & Schaeffler)',
    category: '1. Vize — Schaeffler–Bystram Diyagramı & Seyrelme',
    difficulty: 'İleri',
    material: 'DISSIMILAR_CS_304',
    thicknessMm: 8,
    jointType: 'Alın (Karbon Çeliği Sol ↔ AISI 304 Sağ)',
    brief:
      '8 mm kalınlığındaki Karbon Çeliği (Sol plaka) ile AISI 304 Östenitik Paslanmaz Çelik (Sağ plaka) heterojen alın kaynağında birleştirilecektir. Aşırı nüfuziyetli/otojen kaynakta (SAW, EBW, LBW veya %100 CO₂) seyrelme %35\'i aşarak havuz bileşimini Schaeffler–Bystram diyagramında kırılgan MARTENZİT bölgesine düşürür. 309L dolgu stratejisine uygun düşük seyrelmeli (%D ≤ %30), hidrojen/karbonsuz rejimi kurunuz.',
    constraints: [
      'Malzeme sabit: Farklı Metal Çifti (Karbon Çeliği Sol + AISI 304 Sağ, 8 mm)',
      'Düşük seyrelmeli dolgu kontrollü ark yöntemi (SMAW / MIG / TIG / FCAW — SAW ve otojen EBW/LBW yasak!)',
      'Aşırı alaşımlı geçiş sarfı zorunlu: E309L / ER309L / E309LT-1 (E7018 kullanılamaz!)',
      'Schaeffler–Bystram güvenli bölgesi için seyrelme oranı %D ≤ %30 ve ön ısıtma ≤ 150°C'
    ],
    initialParams: {
      method: 'SAW',
      material: 'DISSIMILAR_CS_304',
      polarity: 'DCEP',
      shielding: 'GRANULAR_FLUX',
      consumable: 'SAW_BASIC',
      current: 440,
      speed: 6.0,
      preheat: 0
    },
    idealParams: {
      methods: ['SMAW', 'MIG_MAG', 'TIG', 'FCAW'],
      material: 'DISSIMILAR_CS_304',
      polarities: ['DCEP', 'DCEN'],
      shieldings: ['BASIC_FLUX', 'ARGON', 'AR_CO2'],
      consumables: ['ER309L', 'E309L', 'E309LT_1'],
      tungsten: 'AUTO',
      currentRange: [100, 185],
      speedRange: [3.5, 9.0],
      preheatRange: [0, 140],
      maxDilution: 30
    },
    score(params, evalResult) {
      const rubric = [];
      const dil = evalResult.dilutionPct ?? 50;
      const crit = evalResult.defects.filter((d) => d.severity === 'critical').length;
      const hasColdCrack = evalResult.defects.some((d) => d.code === 'cold_crack');
      const usesCons = ['SMAW', 'MIG_MAG', 'TIG', 'FCAW'].includes(params.method);
      const consId = evalResult.params.consumable;
      const valid309 = !usesCons || ['ER309L', 'E309L', 'E309LT_1'].includes(consId);
      const cName = CONSUMABLES[consId]?.shortName || consId;

      // 1. Düşük seyrelmeli dolgu kontrollü yöntem (30p)
      if (['SMAW', 'MIG_MAG', 'TIG', 'FCAW'].includes(params.method)) {
        rubric.push({
          criterion: 'Dolgu Kontrollü Düşük Seyrelmeli Yöntem',
          earned: 30,
          max: 30,
          status: 'ok',
          note: `Doğru: ${evalResult.effectiveMethodLabel} aşırı alaşımlı 309L dolgu oranını (~%70) koruyarak karbon çeliği seyrelmesini sınırlar.`
        });
      } else {
        rubric.push({
          criterion: 'Dolgu Kontrollü Düşük Seyrelmeli Yöntem',
          earned: 0,
          max: 30,
          status: 'fail',
          note: `Hatalı: ${params.method} çok yüksek nüfuziyet/otojen ergimeyle (%D = %${dil}) havuzu Schaeffler martenzit bölgesine düşürür.`
        });
      }

      // 2. Schaeffler–Bystram seyrelme & sarf kontrolü (30p)
      if (!valid309) {
        rubric.push({
          criterion: 'Schaeffler–Bystram Seyrelme & Geçiş Sarfı (E309L / ER309L)',
          earned: 0,
          max: 30,
          status: 'fail',
          note: `Kritik Sarf Hatası (${cName}): Karbon Çeliği + AISI 304 geçişinde E7018 / ER70S-6 / ER308L kullanılamaz; seyrelme kaynaklı martenzitik sertleşme ve çatlama önlemi için E309L / ER309L / E309LT-1 şarttır!`
        });
      } else if (dil <= 30) {
        rubric.push({
          criterion: 'Schaeffler–Bystram Seyrelme & Geçiş Sarfı (%D ≤ %30)',
          earned: 30,
          max: 30,
          status: 'ok',
          note: `Mükemmel: ${cName} ve seyrelme %${dil} → ${evalResult.schaefflerZone}. Dikiş kırılgan martenzit bölgesinden güvenle uzak tutuldu.`
        });
      } else if (dil <= 36) {
        rubric.push({
          criterion: 'Schaeffler–Bystram Seyrelme & Geçiş Sarfı (%D ≤ %30)',
          earned: 15,
          max: 30,
          status: 'partial',
          note: `Sınırda: Seyrelme %${dil} → ${evalResult.schaefflerZone}; ısı girdisini/akımı düşürerek veya DCEP seçerek %30 altına indirin.`
        });
      } else {
        rubric.push({
          criterion: 'Schaeffler–Bystram Seyrelme & Geçiş Sarfı (%D ≤ %30)',
          earned: 5,
          max: 30,
          status: 'fail',
          note: `Yüksek seyrelme (%${dil} > %35) → ${evalResult.schaefflerZone}. Isı girdisini düşürün.`
        });
      }

      // 3. Koruma & ısı kontrolü (25p)
      const safeSh = ['ARGON', 'AR_CO2', 'BASIC_FLUX'].includes(params.shielding);
      if (safeSh && params.preheat <= 150 && evalResult.heatInputKjMm <= 1.15) {
        rubric.push({
          criterion: 'Düşük H₂ / Karbonsuz Koruma & Isı Kontrolü',
          earned: 25,
          max: 25,
          status: 'ok',
          note: `Doğru: ${SHIELDING[params.shielding]?.shortName}, E = ${evalResult.heatInputKjMm} kJ/mm ve T_ön = ${params.preheat}°C ile hem H₂ çatlağı hem 304 tarafı Cr₂₃C₆ duyarlılaşması engellendi.`
        });
      } else if (safeSh) {
        rubric.push({
          criterion: 'Düşük H₂ / Karbonsuz Koruma & Isı Kontrolü',
          earned: 12,
          max: 25,
          status: 'partial',
          note: `Koruyucu ortam uygun fakat ısı girdisi (${evalResult.heatInputKjMm} kJ/mm) veya ön ısıtma (${params.preheat}°C) 304 tarafında karbon göçü/duyarlılaşma riski yaratıyor.`
        });
      } else {
        rubric.push({
          criterion: 'Düşük H₂ / Karbonsuz Koruma & Isı Kontrolü',
          earned: 0,
          max: 25,
          status: 'fail',
          note: 'Hatalı ortam: %100 CO₂ karbon alımı ve yüksek seyrelme; selülozik örtü ise hidrojen soğuk çatlağı doğurur.'
        });
      }

      // 4. Martenzit çatlaksız sağlam dikiş (15p)
      rubric.push({
        criterion: 'Martenzit Çatlaksız Heterojen Dikiş',
        earned: crit === 0 && !hasColdCrack && valid309 ? 15 : 0,
        max: 15,
        status: crit === 0 && !hasColdCrack && valid309 ? 'ok' : 'fail',
        note: crit === 0 && !hasColdCrack && valid309
          ? 'Karbon çeliği – AISI 304 arayüzeyinde E309L/ER309L ile martenzit çatlağı olmadan güvenli birleştirme sağlandı.'
          : 'Arayüzeyde uyumsuz sarf (E7018/ER70S-6/308L), martenzit/soğuk çatlak veya kritik kusur tespit edildi.'
      });

      return buildScoreResult(
        rubric,
        'Karbon çeliği + AISI 304 birleştirmesinde %70 aşırı alaşımlı östenitik (309L) dolgu + %15 A + %15 B (%D ≤ %30) seyrelmesi Schaeffler–Bystram diyagramında martenzit bölgesinden kaçıp Ö + %5–10 δ-F bölgesinde kalmayı sağlar: SMAW-Bazik, TIG-Ar veya MIG-Ar/Ar+CO₂ ile düşük-orta ısı girdisi.'
      );
    }
  },

  // --------------------------------------------------------------------------
  // VAKA 16: Ferritik Paslanmaz Çelik (AISI 430) — İri Tane Gevrekliği Kontrolü
  // --------------------------------------------------------------------------
  {
    id: 'case_16',
    number: 16,
    title: 'Ferritik Paslanmaz Çelik (AISI 430) — İri ITAB Tane Gevrekliği Kontrolü',
    shortTitle: 'Ferritik AISI 430 (Düşük Isı Girdisi & İri Tane)',
    category: '1. Vize — Ferritik Paslanmaz Çelik (Tane Büyümesi & Stabilizasyon)',
    difficulty: 'Orta',
    material: 'FERRITIC_SS_430',
    thicknessMm: 3,
    jointType: 'Alın (Isı Eşanjörü Plakası)',
    brief:
      '3 mm kalınlığındaki Ferritik Paslanmaz Çelik (AISI 430, %17 Cr) ısı eşanjörü plakaları alın kaynağında birleştirilecektir. Tam (hacimsel) α↔γ dönüşümü olmadığından yüksek ısı girdisinde büyüyen iri ferrit taneleri ısıl işlemle inceltilemez; ek olarak yüksek sıcaklıktaki ITAB\'da tane sınırlarında kısmi östenit oluşup hızlı soğumada gevrek tane sınırı martenziti meydana gelebilir. Düşük ısı girdisi ve saf inert korumayla bu gevrekliği sınırlayınız.',
    constraints: [
      'Malzeme sabit: Ferritik Paslanmaz Çelik AISI 430 (3 mm — iri ferrit + kısmi tane sınırı martenziti)',
      'İri ITAB tane büyümesini frenlemek için düşük ısı girdisi (≤ 0,55 kJ/mm) ve dar ITAB (≤ 3,2 mm)',
      'H₂ / N₂ / CO₂ kontaminasyonuna karşı saf Argon veya Vakum koruması',
      'Tane büyümesi ve 475°C gevrekliğinden kaçınmak için düşük/sıfır ön ısıtma (≤ 80°C)'
    ],
    initialParams: {
      method: 'SMAW',
      material: 'FERRITIC_SS_430',
      polarity: 'DCEP',
      shielding: 'CELLULOSIC_FLUX',
      consumable: 'E6010_CELLULOSIC',
      current: 185,
      speed: 2.5,
      preheat: 200
    },
    idealParams: {
      methods: ['TIG', 'PAW', 'LBW', 'EBW', 'MIG_MAG'],
      material: 'FERRITIC_SS_430',
      polarities: ['DCEN', 'DCEP'],
      shieldings: ['ARGON', 'VACUUM'],
      consumables: ['ER309L', 'ER308L'],
      tungsten: 'AUTO',
      currentRange: [70, 145],
      speedRange: [4.0, 14.0],
      preheatRange: [0, 60],
      maxHeatInput: 0.55
    },
    score(params, evalResult) {
      const rubric = [];
      const crit = evalResult.defects.filter((d) => d.severity === 'critical').length;

      // 1. Düşük ısı girdisi & dar ITAB (35p)
      if (evalResult.heatInputKjMm <= 0.55 && evalResult.hazWidthMm <= 3.2) {
        rubric.push({
          criterion: 'Düşük Isı Girdisi & İri Tane Sınırlandırması (E ≤ 0,55 • ITAB ≤ 3,2 mm)',
          earned: 35,
          max: 35,
          status: 'ok',
          note: `Mükemmel: E = ${evalResult.heatInputKjMm} kJ/mm ve ITAB = ${evalResult.hazWidthMm} mm ile ısıl işlemle inceltilemeyen tane büyümesi sıkıca sınırlandı.`
        });
      } else if (evalResult.heatInputKjMm <= 0.80 && evalResult.hazWidthMm <= 4.2) {
        rubric.push({
          criterion: 'Düşük Isı Girdisi & İri Tane Sınırlandırması (E ≤ 0,55 • ITAB ≤ 3,2 mm)',
          earned: 15,
          max: 35,
          status: 'partial',
          note: `Kısmi: E = ${evalResult.heatInputKjMm} kJ/mm, ITAB = ${evalResult.hazWidthMm} mm — akımı düşürüp hızı artırarak ITAB'ı daha da daraltın.`
        });
      } else {
        rubric.push({
          criterion: 'Düşük Isı Girdisi & İri Tane Sınırlandırması (E ≤ 0,55 • ITAB ≤ 3,2 mm)',
          earned: 0,
          max: 35,
          status: 'fail',
          note: `Kritik: E = ${evalResult.heatInputKjMm} kJ/mm ve ITAB = ${evalResult.hazWidthMm} mm aşırı iri ferrit taneleri ve gevrek kırılma oluşturdu.`
        });
      }

      // 2. İnert koruma (25p)
      if (params.shielding === 'ARGON' || params.shielding === 'VACUUM') {
        rubric.push({
          criterion: 'H₂ / N₂ / CO₂\'siz Saf İnert Koruma',
          earned: 25,
          max: 25,
          status: 'ok',
          note: 'Doğru: Saf Argon/Vakum Cr₂₃C₆/CrN çökelmesini ve iri ferrit tanelerindeki hidrojen gevrekliğini engelledi.'
        });
      } else if (params.shielding === 'BASIC_FLUX') {
        rubric.push({
          criterion: 'H₂ / N₂ / CO₂\'siz Saf İnert Koruma',
          earned: 10,
          max: 25,
          status: 'partial',
          note: 'Kısmi: Bazik örtü düşük H₂\'lidir ancak 3 mm AISI 430 ısı eşanjöründe saf Argon (TIG/PAW) çok daha temiz ve düşük ısılıdır.'
        });
      } else {
        rubric.push({
          criterion: 'H₂ / N₂ / CO₂\'siz Saf İnert Koruma',
          earned: 0,
          max: 25,
          status: 'fail',
          note: 'Tehlikeli: Selülozik örtü (yüksek H₂) veya %100 CO₂ ferritik çelikte Cr₂₃C₆ korozyonu ve hidrojen gevrekliği oluşturur.'
        });
      }

      // 3. Ön ısıtma sınırı (20p)
      if (params.preheat <= 80) {
        rubric.push({
          criterion: 'Isı & Ön Isıtma Sınırı (≤ 80°C)',
          earned: 20,
          max: 20,
          status: 'ok',
          note: `Doğru: T_ön = ${params.preheat}°C ile gereksiz tane kabalaşması ve 475°C gevrekliği önlendi.`
        });
      } else {
        rubric.push({
          criterion: 'Isı & Ön Isıtma Sınırı (≤ 80°C)',
          earned: 0,
          max: 20,
          status: 'fail',
          note: `Hatalı: ${params.preheat}°C ön ısıtma ferritik ITAB'ı genişleterek tane büyümesini büyüttü.`
        });
      }

      // 4. Yöntem, dolgu uyumu & hatasız nüfuziyet (20p)
      const warn = evalResult.defects.filter((d) => d.severity === 'warning').length;
      const goodMethod = ['TIG', 'PAW', 'LBW', 'EBW', 'MIG_MAG'].includes(params.method);
      const usesFiller = ['TIG', 'MIG_MAG', 'FCAW'].includes(params.method);
      const bad430Filler = usesFiller && evalResult.params.consumable && !['ER309L', 'ER308L', 'E309LT_1', 'E308LT_1'].includes(evalResult.params.consumable);
      if (bad430Filler) {
        const cName = CONSUMABLES[evalResult.params.consumable]?.shortName || evalResult.params.consumable;
        rubric.push({
          criterion: 'Düşük Enerjili Proses, Dolgu & Hatasız Nüfuziyet',
          earned: 4,
          max: 20,
          status: 'fail',
          note: `Uyumsuz Dolgu (${cName}): Ferritik AISI 430 paslanmaz eşanjörde karbon çeliği veya yabancı tel Cr oranını seyreltip korozyon direncini ve sünekliği yok eder; östenitik ER309L veya ER308L seçilmelidir!`
        });
      } else if (goodMethod && crit === 0 && warn === 0 && evalResult.penetration.depthMm >= 1.5) {
        rubric.push({
          criterion: 'Düşük Enerjili Proses, Dolgu & Hatasız Nüfuziyet',
          earned: 20,
          max: 20,
          status: 'ok',
          note: `Başarılı: ${evalResult.effectiveMethodLabel} ile ${evalResult.penetration.depthMm} mm nüfuziyet ve hatasız dikiş (dolgu: östenitik ER309L/ER308L + TiN/TiC stabilizasyon).`
        });
      } else {
        rubric.push({
          criterion: 'Düşük Enerjili Proses, Dolgu & Hatasız Nüfuziyet',
          earned: crit === 0 ? 11 : 0,
          max: 20,
          status: crit === 0 ? 'partial' : 'fail',
          note: crit > 0 ? `${crit} kritik kusur tespit edildi.` : 'Uyarı bulgularını (tungsten/enerji) veya nüfuziyet derinliğini optimize edin.'
        });
      }

      return buildScoreResult(
        rubric,
        'Ferritik AISI 430\'da tam (hacimsel) α↔γ dönüşümü olmadığından iri ferrit taneleri ısıl işlemle inceltilemez; ek olarak yüksek sıcaklık ITAB tane sınırlarında kısmi östenitten hızlı soğumada gevrek tane sınırı martenziti oluşabilir. Çözüm: düşük ısı girdisi (≤ 0,55 kJ/mm), saf Ar/Vakum, düşük/sıfır ön ısıtma, östenitik dolgu metali ve TiN/TiC veya Nb(C,N) stabilizasyonudur.'
      );
    }
  },

  // --------------------------------------------------------------------------
  // VAKA 17: Al 2024-T6 Panel — Katı Hal Seçimi (FSW vs. Ergitme)
  // --------------------------------------------------------------------------
  {
    id: 'case_17',
    number: 17,
    title: 'Al 2024-T6 Havacılık Paneli — Katı Hal Seçimi (FSW vs. Ergitme)',
    shortTitle: 'Al 2024-T6 Panel — Katı Hal (FSW vs. Ergitme)',
    category: 'Katı Hal Kaynağı — 9. Hafta (FSW & W Sertlik Profili)',
    difficulty: 'Orta',
    material: 'AL_2024_T6',
    thicknessMm: 5,
    jointType: 'Alın (Katı Hal Panel — Omuz + Pim)',
    brief:
      '5 mm kalınlığındaki çökelme sertleşmeli Alüminyum 2024-T6 uçak gövde panelleri alın kaynağıyla birleştirilecektir. Ergitme kaynaklarında ortaya çıkan katılaşma çatlağı, 660°C hidrojen gözeneği ve geniş/derin döküm bölgesi yumuşaması kesinlikle istenmemektedir. Ergime sıcaklığının altında (T < T_erg) çalışan doğru katı hal yöntemini seçiniz; devir hızı, ilerleme hızı ve dalma/omuz baskısını dengeleyerek tünel boşluğu, kök birleşmeme (kissing bond) ve aşırı overaging/çapak oluşumunu önleyiniz.',
    constraints: [
      'Malzeme sabit: Alüminyum 2024-T6 (5 mm — sıvı havuz, gözenek ve katılaşma çatlağı yasak)',
      'Sürtünme Karıştırma Kaynağı (FSW) ile katı hal W-şekilli sertlik profili',
      'Dengeli devir/ilerleme oranı (2,5 – 7,5 dev/mm): ne tünel boşluğu ne de aşırı overaging',
      'Uygun dalma/omuz baskısı (%85 – %105): kök birleşmeme (kissing bond) ve aşırı çapak yok'
    ],
    initialParams: {
      method: 'MIG_MAG',
      material: 'AL_2024_T6',
      polarity: 'DCEP',
      shielding: 'ARGON',
      consumable: 'ER4043',
      current: 220,
      speed: 5.5,
      preheat: 0
    },
    idealParams: {
      methods: ['FSW'],
      material: 'AL_2024_T6',
      polarities: [],
      shieldings: ['NONE'],
      currentRange: [800, 1150],
      speedRange: [2.5, 5.0],
      preheatRange: [85, 105]
    },
    score(params, evalResult) {
      const rubric = [];
      const m = evalResult.solidStateMetrics || {};
      const crit = evalResult.defects.filter((d) => d.severity === 'critical').length;
      const warn = evalResult.defects.filter((d) => d.severity === 'warning').length;

      // 1. Katı hal yöntemi seçimi (35p)
      if (params.method === 'FSW') {
        rubric.push({
          criterion: 'Katı Hal Yöntemi Seçimi (FSW)',
          earned: 35,
          max: 35,
          status: 'ok',
          note: 'Doğru: FSW malzemeyi ergitmeden (T < T_erg) karıştırdığı için Al 2024-T6\'da katılaşma çatlağı ve hidrojen gözeneği oluşmaz; NZ/SZ ince taneli kalır.'
        });
      } else {
        rubric.push({
          criterion: 'Katı Hal Yöntemi Seçimi (FSW)',
          earned: 0,
          max: 35,
          status: 'fail',
          note: 'Hatalı: Ergitme kaynakları sıvı havuz oluşturarak 2024-T6\'da katılaşma çatlağı, H₂ gözeneği ve derin döküm yumuşaması yaratır; düz panellerde FSW seçilmelidir.'
        });
      }

      // 2. Devir / ilerleme ısı dengesi (25p)
      if (params.method === 'FSW' && m.revPerMm >= 2.4 && m.revPerMm <= 7.8) {
        rubric.push({
          criterion: 'Devir–İlerleme Dengesi (Tünel ↔ Overaging)',
          earned: 25,
          max: 25,
          status: 'ok',
          note: `Mükemmel: ${m.rpm} RPM ve ${m.feedMmS} mm/s (${m.revPerMm} dev/mm, T_pik ≈ %${m.peakTempPctTm} T_erg) ile hem tünel boşluğu hem aşırı overaging önlendi.`
        });
      } else if (params.method === 'FSW') {
        rubric.push({
          criterion: 'Devir–İlerleme Dengesi (Tünel ↔ Overaging)',
          earned: 8,
          max: 25,
          status: 'partial',
          note: m.revPerMm < 2.4
            ? `Çok soğuk (${m.revPerMm} dev/mm): Yetersiz plastikleşme tünel (kurt deliği) boşluğu oluşturdu; devri artırın veya ilerlemeyi yavaşlatın.`
            : `Çok sıcak (${m.revPerMm} dev/mm): Aşırı sürtünme ısısı overaging çukurunu genişletti ve çapak artırdı; devri azaltın veya ilerlemeyi artırın.`
        });
      } else {
        rubric.push({
          criterion: 'Devir–İlerleme Dengesi (Tünel ↔ Overaging)',
          earned: 0,
          max: 25,
          status: 'fail',
          note: 'Önce FSW yöntemini seçip devir ve ilerleme hızını dengeleyin.'
        });
      }

      // 3. Dalma / omuz baskı kontrolü (20p)
      if (params.method === 'FSW' && m.plungePct >= 85 && m.plungePct <= 105) {
        rubric.push({
          criterion: 'Dalma / Omuz Baskısı (%85–%105)',
          earned: 20,
          max: 20,
          status: 'ok',
          note: `Doğru: %${m.plungePct} omuz baskısı pim ucunu köke indirip kissing-bond hatasını önledi ve aşırı çapak yapmadı.`
        });
      } else if (params.method === 'FSW' && m.plungePct >= 80 && m.plungePct <= 108) {
        rubric.push({
          criterion: 'Dalma / Omuz Baskısı (%85–%105)',
          earned: 12,
          max: 20,
          status: 'partial',
          note: `Sınırda (%${m.plungePct}): En temiz kök ve yüzey için %85–%105 aralığında tutun.`
        });
      } else {
        rubric.push({
          criterion: 'Dalma / Omuz Baskısı (%85–%105)',
          earned: 0,
          max: 20,
          status: 'fail',
          note: params.method === 'FSW'
            ? (m.plungePct < 80 ? 'Yetersiz dalma kökte birleşmeme (kissing bond) bıraktı.' : 'Aşırı dalma kalın yüzey çapağı (flash) oluşturdu.')
            : 'FSW dalma/omuz baskısı uygulanmadı.'
        });
      }

      // 4. Hatasız W-profilli katı hal dikişi (20p)
      if (params.method === 'FSW' && crit === 0 && warn === 0) {
        rubric.push({
          criterion: 'Hatasız W-Profilli Katı Hal Birleştirme',
          earned: 20,
          max: 20,
          status: 'ok',
          note: `Kusursuz: 0 hata, NZ/SZ → TMAZ → HAZ → BM W-profili (TMAZ+HAZ ${evalResult.hazWidthMm} mm).`
        });
      } else {
        rubric.push({
          criterion: 'Hatasız W-Profilli Katı Hal Birleştirme',
          earned: params.method === 'FSW' && crit === 0 ? 10 : 0,
          max: 20,
          status: params.method === 'FSW' && crit === 0 ? 'partial' : 'fail',
          note: crit > 0 ? `${crit} kritik kusur tespit edildi.` : 'Uyarı bulgularını gidermek için parametreleri ince ayarlayın.'
        });
      }

      return buildScoreResult(
        rubric,
        'Al 2024-T6 panellerde FSW (omuz + pim, ~900–1100 RPM, 3–4,5 mm/s, %90–100 dalma) sıvı havuz olmadan katılaşma çatlağını ve hidrojen gözeneğini tamamen ortadan kaldırır; NZ/SZ dinamik yeniden kristalleşmesiyle kompakt "W" sertlik profili üretir.'
      );
    }
  },

  // --------------------------------------------------------------------------
  // VAKA 18: Çelik + Alüminyum Geçiş Levhası (EXW — Dalgalı Ara Yüzey)
  // --------------------------------------------------------------------------
  {
    id: 'case_18',
    number: 18,
    title: 'Çelik + Alüminyum Geçiş Levhası (EXW — Dalgalı Ara Yüzey)',
    shortTitle: 'Çelik + Alüminyum Geçiş Levhası (EXW Dalgalı Bağ)',
    category: 'Katı Hal Kaynağı — 9. Hafta (EXW Makro Deformasyon)',
    difficulty: 'Orta',
    material: 'STEEL_AL_CLAD',
    thicknessMm: 10,
    jointType: 'Bindirme / Kaplama (Bimetal Geçiş Levhası)',
    brief:
      'Gemi üst yapısındaki alüminyum blokları çelik gövdeye bağlamak için 10 mm toplam kalınlıkta Çelik + Alüminyum bimetal geçiş levhası üretilecektir. Ergitme yöntemlerinde sıvı karışım kırılgan Fe–Al intermetalik (IMC) fazlar oluşturup kesiti çatlatır. Doğru katı hal bindirme yöntemini (EXW) seçip patlama/çarpışma enerjisi ile stand-off mesafesini ideal pencerede tutarak karakteristik dalgalı ara yüzeyi (wavy interface) elde ediniz.',
    constraints: [
      'Malzeme sabit: Çelik + Alüminyum Çifti (10 mm bindirme geçiş levhası)',
      'Patlamalı Kaynak (EXW) ile oksit ve hava boşluklarını jet halinde dışarı süpürme',
      'İdeal patlama enerjisi (%65–%105) ve stand-off mesafesi (1,5–4,0 mm)',
      'Düşük enerjide düz/zayıf bağı ve aşırı enerjide kırılgan IMC ceplerini önleme'
    ],
    initialParams: {
      method: 'MIG_MAG',
      material: 'STEEL_AL_CLAD',
      polarity: 'DCEP',
      shielding: 'ARGON',
      consumable: 'ER4043',
      current: 200,
      speed: 6.0,
      preheat: 0
    },
    idealParams: {
      methods: ['EXW'],
      material: 'STEEL_AL_CLAD',
      polarities: [],
      shieldings: ['NONE'],
      currentRange: [70, 100],
      speedRange: [2.0, 3.5],
      preheatRange: [0, 0]
    },
    score(params, evalResult) {
      const rubric = [];
      const m = evalResult.solidStateMetrics || {};
      const crit = evalResult.defects.filter((d) => d.severity === 'critical').length;
      const warn = evalResult.defects.filter((d) => d.severity === 'warning').length;

      // 1. Yöntem seçimi (35p)
      if (params.method === 'EXW') {
        rubric.push({
          criterion: 'Yöntem Seçimi (EXW — Patlamalı Kaynak)',
          earned: 35,
          max: 35,
          status: 'ok',
          note: 'Doğru: EXW geniş Çelik + Alüminyum levhaları ergitmeden açılı şok dalgasıyla birleştirip yüzey oksitlerini dışarı süpürür.'
        });
      } else {
        rubric.push({
          criterion: 'Yöntem Seçimi (EXW — Patlamalı Kaynak)',
          earned: 0,
          max: 35,
          status: 'fail',
          note: 'Hatalı: Ergitme kaynakları kırılgan Fe–Al IMC çatlağı oluşturur; büyük bimetal bindirme geçiş levhalarında Patlamalı Kaynak (EXW) seçilmelidir.'
        });
      }

      // 2. Patlama / çarpışma enerjisi penceresi (25p)
      if (params.method === 'EXW' && m.energyPct >= 65 && m.energyPct <= 105) {
        rubric.push({
          criterion: 'Patlama / Çarpışma Enerjisi Penceresi (%65–%105)',
          earned: 25,
          max: 25,
          status: 'ok',
          note: `Doğru: %${m.energyPct} kontrollü patlayıcı enerjisi (TNT gibi yıkıcı olmadan) güvenli dalgalı birleşme penceresinde.`
        });
      } else if (params.method === 'EXW') {
        rubric.push({
          criterion: 'Patlama / Çarpışma Enerjisi Penceresi (%65–%105)',
          earned: 5,
          max: 25,
          status: 'fail',
          note: m.energyPct < 65
            ? `Enerji çok düşük (%${m.energyPct}): Yeterli jetting oluşmadı, ara yüzey düz ve zayıf kaldı.`
            : `Enerji aşırı yüksek (%${m.energyPct}): Dalga ceplerinde yerel ergime ve kırılgan Fe–Al IMC adacıkları oluştu!`
        });
      } else {
        rubric.push({
          criterion: 'Patlama / Çarpışma Enerjisi Penceresi (%65–%105)',
          earned: 0,
          max: 25,
          status: 'fail',
          note: 'Önce EXW yöntemini seçin.'
        });
      }

      // 3. Stand-off mesafesi (20p)
      if (params.method === 'EXW' && m.standOffMm >= 1.5 && m.standOffMm <= 4.0) {
        rubric.push({
          criterion: 'Stand-off Mesafesi (1,5–4,0 mm)',
          earned: 20,
          max: 20,
          status: 'ok',
          note: `Doğru: ${m.standOffMm} mm açıklık üst alüminyum levhanın ideal çarpışma açısına ve hızına ulaşmasını sağladı.`
        });
      } else if (params.method === 'EXW') {
        rubric.push({
          criterion: 'Stand-off Mesafesi (1,5–4,0 mm)',
          earned: 6,
          max: 20,
          status: 'partial',
          note: m.standOffMm < 1.5
            ? `Stand-off çok dar (${m.standOffMm} mm): Üst levha hızlanamadan çarptı, hava/oksit dışarı atılamadı.`
            : `Stand-off çok geniş (${m.standOffMm} mm): Çarpışma enerjisi ve açı kararsızlaşarak yerel IMC riskini büyüttü.`
        });
      } else {
        rubric.push({
          criterion: 'Stand-off Mesafesi (1,5–4,0 mm)',
          earned: 0,
          max: 20,
          status: 'fail',
          note: 'EXW stand-off mesafesi ayarlanmadı.'
        });
      }

      // 4. Dalgalı ara yüzey & IMC'siz bağ (20p)
      if (params.method === 'EXW' && m.interfaceState === 'wavy' && crit === 0 && warn === 0) {
        rubric.push({
          criterion: 'Dalgalı Ara Yüzey (Wavy Interface) & IMC\'siz Bağ',
          earned: 20,
          max: 20,
          status: 'ok',
          note: `Mükemmel: Sinüzoidal dalgalı ara yüzey (genlik ${m.waveAmpMm} mm), kırılgan IMC cebi yok.`
        });
      } else {
        rubric.push({
          criterion: 'Dalgalı Ara Yüzey (Wavy Interface) & IMC\'siz Bağ',
          earned: params.method === 'EXW' && crit === 0 ? 10 : 0,
          max: 20,
          status: params.method === 'EXW' && crit === 0 ? 'partial' : 'fail',
          note: 'Dalgalı ara yüzey penceresini (enerji + stand-off dengesi) tutturunuz.'
        });
      }

      return buildScoreResult(
        rubric,
        'Çelik + Alüminyum geçiş levhasında Patlamalı Kaynak (EXW) kontrollü patlama enerjisi (~%75–95) ve uygun stand-off (2,0–3,5 mm) ile hava/oksitleri dışarı süpürüp IMC\'siz dalgalı ara yüzey (wavy interface) kurar.'
      );
    }
  },

  // --------------------------------------------------------------------------
  // VAKA 19: Eksenel Çelik Mil Birleştirme (FRW — Döner Sürtünme)
  // --------------------------------------------------------------------------
  {
    id: 'case_19',
    number: 19,
    title: 'Eksenel Çelik Mil Birleştirme (FRW — Sürtünme & Yığma Dengesi)',
    shortTitle: 'Eksenel Çelik Mil (FRW Sürtünme + Yığma)',
    category: 'Katı Hal Kaynağı — 9. Hafta (FRW Mikro Deformasyon)',
    difficulty: 'Temel',
    material: 'LOW_CARBON_STEEL',
    thicknessMm: 24,
    jointType: 'Eksenel Silindirik Mil Alın',
    brief:
      '24 mm çapında iki silindirik düşük karbonlu çelik tahrik mili eksenel alın birleştirmesiyle seri üretimde kaynatılacaktır. Dolgu metali ve koruyucu gaz kullanmadan tam kesit birleşmesi, dar ITAB ve simetrik çapak (flash) istenmektedir. Döner Sürtünme Kaynağı (FRW) seçip sürtünme süresi ile eksenel yığma basıncını (upset pressure) dengeleyerek soğuk bağ/oksit kalıntısını ve aşırı çapak/kaba ITAB\'ı önleyiniz.',
    constraints: [
      'Malzeme sabit: Düşük Karbonlu Çelik Mil (Ø 24 mm, eksenel alın birleştirme)',
      'Döner Sürtünme Kaynağı (FRW) — dolgu ve koruyucu gaz yok',
      'Sürtünme süresi (4,0 – 8,0 sn) ve eksenel yığma basıncı (85 – 145 MPa) dengesi',
      'Simetrik çapak (flash) ile oksit atımı, dar ITAB (≤ 3,5 mm) ve sıfır soğuk bağ'
    ],
    initialParams: {
      method: 'SMAW',
      material: 'LOW_CARBON_STEEL',
      polarity: 'DCEP',
      shielding: 'RUTILE_FLUX',
      consumable: 'E6013_RUTILE',
      current: 165,
      speed: 3.5,
      preheat: 0
    },
    idealParams: {
      methods: ['FRW'],
      material: 'LOW_CARBON_STEEL',
      polarities: [],
      shieldings: ['NONE'],
      currentRange: [4.5, 7.5],
      speedRange: [90, 140],
      preheatRange: [0, 0]
    },
    score(params, evalResult) {
      const rubric = [];
      const m = evalResult.solidStateMetrics || {};
      const crit = evalResult.defects.filter((d) => d.severity === 'critical').length;
      const warn = evalResult.defects.filter((d) => d.severity === 'warning').length;

      // 1. Eksenel mil yöntemi (35p)
      if (params.method === 'FRW') {
        rubric.push({
          criterion: 'Eksenel Mil Yöntemi (FRW — Döner Sürtünme)',
          earned: 35,
          max: 35,
          status: 'ok',
          note: 'Doğru: Döner sürtünme kaynağı (FRW) silindirik şaft, boru ve mil eksenel birleştirmelerinde gaz/dolgu olmadan tam kesit katı hal bağı kurar.'
        });
      } else {
        rubric.push({
          criterion: 'Eksenel Mil Yöntemi (FRW — Döner Sürtünme)',
          earned: 0,
          max: 35,
          status: 'fail',
          note: 'Hatalı: Silindirik millerin gazsız/dolgusuz eksenel seri birleştirmesi için Döner Sürtünme Kaynağı (FRW) seçilmelidir.'
        });
      }

      // 2. Sürtünme süresi dengesi (25p)
      if (params.method === 'FRW' && m.frictionTimeS >= 3.5 && m.frictionTimeS <= 8.5) {
        rubric.push({
          criterion: 'Sürtünme Süresi Dengesi (3,5–8,5 sn)',
          earned: 25,
          max: 25,
          status: 'ok',
          note: `Doğru: ${m.frictionTimeS} sn sürtünme süresi arayüzeyi T_erg altında ideal plastikleştirdi ve ITAB'ı dar (${evalResult.hazWidthMm} mm) tuttu.`
        });
      } else if (params.method === 'FRW') {
        rubric.push({
          criterion: 'Sürtünme Süresi Dengesi (3,5–8,5 sn)',
          earned: 6,
          max: 25,
          status: 'fail',
          note: m.frictionTimeS < 3.5
            ? `Süre yetersiz (${m.frictionTimeS} sn): Arayüzey yeterince ısınamadı ve soğuk bağ riski oluştu.`
            : `Süre aşırı uzun (${m.frictionTimeS} sn): Gereksiz büyük çapak ve kaba ITAB (${evalResult.hazWidthMm} mm) oluştu.`
        });
      } else {
        rubric.push({
          criterion: 'Sürtünme Süresi Dengesi (3,5–8,5 sn)',
          earned: 0,
          max: 25,
          status: 'fail',
          note: 'Önce FRW yöntemini seçin.'
        });
      }

      // 3. Eksenel yığma basıncı (20p)
      if (params.method === 'FRW' && m.upsetMPa >= 80 && m.upsetMPa <= 155) {
        rubric.push({
          criterion: 'Eksenel Yığma Basıncı (80–155 MPa)',
          earned: 20,
          max: 20,
          status: 'ok',
          note: `Doğru: ${m.upsetMPa} MPa yığma basıncı oksit filmini simetrik çapak (${m.flashMm} mm) halinde dışarı atıp gözeneksiz bağ kurdu.`
        });
      } else if (params.method === 'FRW') {
        rubric.push({
          criterion: 'Eksenel Yığma Basıncı (80–155 MPa)',
          earned: 6,
          max: 20,
          status: 'partial',
          note: m.upsetMPa < 80
            ? `Basınç yetersiz (${m.upsetMPa} MPa): Oksitler arayüzeyde hapsoldu (soğuk bağ).`
            : `Basınç aşırı yüksek (${m.upsetMPa} MPa): Aşırı çapak (${m.flashMm} mm) ve gereksiz mil kısalması oluştu.`
        });
      } else {
        rubric.push({
          criterion: 'Eksenel Yığma Basıncı (80–155 MPa)',
          earned: 0,
          max: 20,
          status: 'fail',
          note: 'FRW yığma basıncı ayarlanmadı.'
        });
      }

      // 4. Hatasız dar ITAB'lı mil bağlantısı (20p)
      if (params.method === 'FRW' && crit === 0 && warn === 0 && evalResult.hazWidthMm <= 3.6) {
        rubric.push({
          criterion: 'Hatasız Simetrik Çapak & Dar ITAB',
          earned: 20,
          max: 20,
          status: 'ok',
          note: `Kusursuz: Çapak ${m.flashMm} mm, eksenel kısalma ${m.upsetMm} mm, dar ITAB ${evalResult.hazWidthMm} mm.`
        });
      } else {
        rubric.push({
          criterion: 'Hatasız Simetrik Çapak & Dar ITAB',
          earned: params.method === 'FRW' && crit === 0 ? 10 : 0,
          max: 20,
          status: params.method === 'FRW' && crit === 0 ? 'partial' : 'fail',
          note: 'Soğuk bağ ve aşırı çapak olmadan dengeli birleştirme sağlayınız.'
        });
      }

      return buildScoreResult(
        rubric,
        'Ø 24 mm çelik millerde Döner Sürtünme Kaynağı (FRW) — ~5–7 sn sürtünme süresi ve ~100–130 MPa eksenel yığma basıncı — oksitleri simetrik çapak (flash) halinde dışarı atarak dar ITAB\'lı sağlam eksenel bağ sağlar.'
      );
    }
  },

  // --------------------------------------------------------------------------
  // VAKA 20: Tungsten–Bakır (W–Cu) Yüksek Sıcaklık Bağlantısı (DFW — Vakum)
  // --------------------------------------------------------------------------
  {
    id: 'case_20',
    number: 20,
    title: 'Tungsten–Bakır (W–Cu) Yüksek Sıcaklık Bağlantısı (DFW — Vakum)',
    shortTitle: 'Tungsten–Bakır (W–Cu) Bağlantısı (DFW Vakum)',
    category: 'Katı Hal Kaynağı — 9. Hafta (DFW Atomik Yayınma)',
    difficulty: 'İleri',
    material: 'TUNGSTEN_COPPER',
    thicknessMm: 12,
    jointType: 'Yüzey Temas / Blok (Kapalı Vakum Fırını)',
    brief:
      'Yüksek ısı akılı bir plazma/soğutucu bloğunda Tungsten (W, T_erg ≈ 3422 °C) ile Bakır (Cu, T_m ≈ 1085 °C = 1358.15 K) blokları makro deformasyon olmadan birleştirilecektir. Ergime noktası ve ısıl genleşme farkı ile sıvı halde karşılıklı çözünürlük yokluğu nedeniyle tüm ergitme kaynakları (vakumlu EBW dahil!) başarısız olur; tungstenin gevrekliği nedeniyle patlamalı/sürtünme şoku da uygulanamaz. Vakum altında Difüzyon Kaynağı (DFW) ile Kelvin cinsinden sıcaklık oranını (%55–75 T_m(K); %65 T_m ≈ 610 °C / 883 K), basıncı ve bekleme süresini ideal pencerede ayarlayınız.',
    constraints: [
      'Malzeme sabit: Tungsten–Bakır (W–Cu, 12 mm blok)',
      'Vakum ortamında Difüzyon Kaynağı (DFW) — toz metalurjisi mantığıyla uyumsuz çift birleştirme',
      'Mutlak sıcaklık (Kelvin) oranıyla %55–75 T_m(K) (bakır için %65 T_m ≈ 610 °C / 883 K), 10–32 MPa ve 25–75 dk',
      'Ara yüzey mikro boşlukları, aşırı tane kabalaşması ve makro ezilme kesinlikle olmamalı'
    ],
    initialParams: {
      method: 'EBW',
      material: 'TUNGSTEN_COPPER',
      polarity: 'DCEN',
      shielding: 'VACUUM',
      current: 220,
      speed: 20.0,
      preheat: 0
    },
    idealParams: {
      methods: ['DFW'],
      material: 'TUNGSTEN_COPPER',
      polarities: [],
      shieldings: ['VACUUM'],
      currentRange: [60, 70],
      speedRange: [12, 28],
      preheatRange: [30, 70]
    },
    score(params, evalResult) {
      const rubric = [];
      const m = evalResult.solidStateMetrics || {};
      const crit = evalResult.defects.filter((d) => d.severity === 'critical').length;
      const warn = evalResult.defects.filter((d) => d.severity === 'warning').length;

      // 1. Yöntem seçimi (35p)
      if (params.method === 'DFW') {
        rubric.push({
          criterion: 'Yöntem Seçimi (DFW — Vakumlu Difüzyon)',
          earned: 35,
          max: 35,
          status: 'ok',
          note: 'Doğru: Vakumlu Difüzyon Kaynağı (DFW), toz metalurjisi mantığıyla W ve Cu gibi ergitme ile birleşmeyen uyumsuz çiftleri T < T_erg altında atomik yayınmayla birleştirir.'
        });
      } else {
        rubric.push({
          criterion: 'Yöntem Seçimi (DFW — Vakumlu Difüzyon)',
          earned: 0,
          max: 35,
          status: 'fail',
          note: 'Hatalı: EBW/TIG/LBW bakırı buharlaştırıp çatlatır; EXW/FRW gevrek tungsteni kırar. W–Cu için vakumlu Difüzyon Kaynağı (DFW) şarttır.'
        });
      }

      // 2. Sıcaklık oranı (25p) — Kelvin (K) hesabı
      if (params.method === 'DFW' && m.tempPctTm >= 55 && m.tempPctTm <= 75) {
        rubric.push({
          criterion: 'Sıcaklık Oranı (%55–%75 T_m(K))',
          earned: 25,
          max: 25,
          status: 'ok',
          note: `Doğru: %${m.tempPctTm} T_m(K) (~${m.tempC} °C / ${m.tempK} K) bakırı ergitmeden atomik difüzyonu hızlandırıp boşlukları kapattı.`
        });
      } else if (params.method === 'DFW') {
        rubric.push({
          criterion: 'Sıcaklık Oranı (%55–%75 T_m(K))',
          earned: 5,
          max: 25,
          status: 'fail',
          note: m.tempPctTm < 55
            ? `Sıcaklık çok düşük (%${m.tempPctTm} T_m(K) ≈ ${m.tempC} °C): Atomik yayınma yetersiz kaldı, ara yüzeyde mikro boşluklar açık kaldı.`
            : `Sıcaklık aşırı yüksek (%${m.tempPctTm} T_m(K) ≈ ${m.tempC} °C): Aşırı tane kabalaşması ve kırılgan arayüz faz kalınlaşması oluştu.`
        });
      } else {
        rubric.push({
          criterion: 'Sıcaklık Oranı (%55–%75 T_m(K))',
          earned: 0,
          max: 25,
          status: 'fail',
          note: 'Önce DFW yöntemini seçin.'
        });
      }

      // 3. Basınç & bekleme süresi dengesi (20p)
      if (params.method === 'DFW' && m.pressureMPa >= 10 && m.pressureMPa <= 32 && m.holdMin >= 25 && m.holdMin <= 75) {
        rubric.push({
          criterion: 'Basınç (10–32 MPa) & Süre (25–75 dk) Dengesi',
          earned: 20,
          max: 20,
          status: 'ok',
          note: `Mükemmel: ${m.pressureMPa} MPa ve ${m.holdMin} dk vakum beklemesi makro deformasyon yapmadan yüzey pürüzlerini kapattı.`
        });
      } else if (params.method === 'DFW') {
        rubric.push({
          criterion: 'Basınç (10–32 MPa) & Süre (25–75 dk) Dengesi',
          earned: 7,
          max: 20,
          status: 'partial',
          note: `Basınç (${m.pressureMPa} MPa) veya bekleme süresi (${m.holdMin} dk) ideal pencere dışında (10–32 MPa, 25–75 dk).`
        });
      } else {
        rubric.push({
          criterion: 'Basınç (10–32 MPa) & Süre (25–75 dk) Dengesi',
          earned: 0,
          max: 20,
          status: 'fail',
          note: 'DFW basınç ve bekleme süresi uygulanmadı.'
        });
      }

      // 4. Hatasız bütünleşmiş ara yüzey (20p)
      if (params.method === 'DFW' && crit === 0 && warn === 0 && (m.bondPct || 0) >= 85) {
        rubric.push({
          criterion: 'Hatasız Bütünleşmiş W–Cu Difüzyon Ara Yüzeyi',
          earned: 20,
          max: 20,
          status: 'ok',
          note: `Kusursuz: %${m.bondPct} atomik difüzyon bağı, mikro boşluk ve tane kabalaşması yok.`
        });
      } else {
        rubric.push({
          criterion: 'Hatasız Bütünleşmiş W–Cu Difüzyon Ara Yüzeyi',
          earned: params.method === 'DFW' && crit === 0 ? 10 : 0,
          max: 20,
          status: params.method === 'DFW' && crit === 0 ? 'partial' : 'fail',
          note: 'Mikro boşlukları ve tane kabalaşmasını önleyecek DFW penceresini yakalayınız.'
        });
      }

      return buildScoreResult(
        rubric,
        'W (3422 °C) ve Cu (1085 °C = 1358.15 K) büyük ergime/genleşme farkı ve sıvı karışmazlık yüzünden ergitme ile birleşemez. Tam otomatik vakum fırınında Difüzyon Kaynağı (DFW: Kelvin hesabı T = oran × (T_m + 273.15) − 273.15; %65 T_m ≈ 610 °C / 883 K, 14–26 MPa, 35–60 dk) makro deformasyonsuz atomik yayınma bağı sağlar.'
      );
    }
  },

  // --------------------------------------------------------------------------
  // VAKA 21: Isıya Duyarlı Sünek İletken Şerit — Soğuk Basınç Kaynağı (CW)
  // --------------------------------------------------------------------------
  {
    id: 'case_21',
    number: 21,
    title: 'Isıya Duyarlı Sünek İletken Şeritte ITAB\'sız Soğuk Basınç Kaynağı (CW)',
    shortTitle: 'Sünek İletken Şerit (CW Soğuk Basınç)',
    category: 'Katı Hal Kaynağı — Soğuk Basınç (E ≈ 0, ITAB Yok)',
    difficulty: 'Orta',
    material: 'COLD_WORKED_METAL',
    thicknessMm: 3,
    jointType: 'Alın / Bindirme Sünek İletken Şerit',
    brief:
      '3 mm kalınlığındaki soğuk şekillendirilmiş sünek iletken metal şeritlerde ısı girdisi olmadan (E ≈ 0), ITAB yumuşama çukuru veya kırılgan intermetalik faz (IMC) oluşturmadan birleştirme yapılacaktır. Düşük ezilme veya kirli oksitli yüzey soğuk yapışma (kissing bond) doğurur. Doğru katı hal soğuk basınç yöntemini (CW) seçip yeterli plastik ezilme (%50–80), pres basıncı ve yüzey temizliğini ayarlayınız.',
    constraints: [
      'Malzeme sabit: Soğuk Şekillendirilmiş Sünek Metal (3 mm — ısı/ITAB yasak)',
      'Soğuk Basınç Kaynağı (CW) ile E ≈ 0, ITAB = 0 mm ve kırılgan IMC\'siz bağ',
      'Plastik ezilme oranı %50–80 ve pres basıncı ≥ 180 MPa (aşırı çapak yırtılması ≤ 450 MPa)',
      'Yağdan arındırılmış ve tel fırçalanmış yüzey temizliği ≥ %80 (kissing bond önleme)'
    ],
    initialParams: {
      method: 'TIG',
      material: 'COLD_WORKED_METAL',
      polarity: 'DCEN',
      shielding: 'ARGON',
      consumable: 'ERCU_SI',
      current: 165,
      speed: 3.0,
      preheat: 80
    },
    idealParams: {
      methods: ['CW'],
      material: 'COLD_WORKED_METAL',
      polarities: [],
      shieldings: ['NONE'],
      currentRange: [55, 78],
      speedRange: [210, 390],
      preheatRange: [85, 100]
    },
    score(params, evalResult) {
      const rubric = [];
      const m = evalResult.solidStateMetrics || {};
      const crit = evalResult.defects.filter((d) => d.severity === 'critical').length;
      const warn = evalResult.defects.filter((d) => d.severity === 'warning').length;

      if (params.method === 'CW') {
        rubric.push({
          criterion: 'Yöntem Seçimi (CW — Soğuk Basınç)',
          earned: 35,
          max: 35,
          status: 'ok',
          note: 'Doğru: CW dış ısı olmadan (E ≈ 0) ITAB ve kırılgan IMC oluşturmadan soğuk pekleşme sertlik pikiyle bağ kurar.'
        });
      } else {
        rubric.push({
          criterion: 'Yöntem Seçimi (CW — Soğuk Basınç)',
          earned: 0,
          max: 35,
          status: 'fail',
          note: 'Hatalı: Isı girdili yöntemler soğuk şekillendirilmiş metalde yeniden kristalleşme/ITAB yumuşaması ve IMC riski yaratır; CW seçilmelidir.'
        });
      }

      if (params.method === 'CW' && m.deformationPct >= 50 && m.deformationPct <= 82 && m.pressureMPa >= 180 && m.pressureMPa <= 450) {
        rubric.push({
          criterion: 'Plastik Ezilme (%50–80) & Pres Basıncı',
          earned: 25,
          max: 25,
          status: 'ok',
          note: `Doğru: %${m.deformationPct} ezilme ve ${m.pressureMPa} MPa pres basıncı oksit kabuğunu kırıp temiz atomik temas sağladı.`
        });
      } else if (params.method === 'CW') {
        rubric.push({
          criterion: 'Plastik Ezilme (%50–80) & Pres Basıncı',
          earned: 6,
          max: 25,
          status: 'partial',
          note: `Ezilme (%${m.deformationPct}) veya basınç (${m.pressureMPa} MPa) ideal aralık dışında (%50–80, 180–450 MPa).`
        });
      } else {
        rubric.push({
          criterion: 'Plastik Ezilme (%50–80) & Pres Basıncı',
          earned: 0,
          max: 25,
          status: 'fail',
          note: 'Önce CW yöntemini seçiniz.'
        });
      }

      if (params.method === 'CW' && m.cleanlinessPct >= 80) {
        rubric.push({
          criterion: 'Yüzey Temizliği / Tel Fırçalama (≥ %80)',
          earned: 20,
          max: 20,
          status: 'ok',
          note: `Doğru: %${m.cleanlinessPct} yüzey temizliği sayesinde yağ ve oksit filmi atomik bağı engellemedi.`
        });
      } else if (params.method === 'CW') {
        rubric.push({
          criterion: 'Yüzey Temizliği / Tel Fırçalama (≥ %80)',
          earned: 4,
          max: 20,
          status: 'fail',
          note: `Kirli/oksitli yüzey (%${m.cleanlinessPct}) soğuk yapışma (kissing bond) oluşturdu; ≥%80 temizlik şarttır.`
        });
      } else {
        rubric.push({
          criterion: 'Yüzey Temizliği / Tel Fırçalama (≥ %80)',
          earned: 0,
          max: 20,
          status: 'fail',
          note: 'CW yüzey temizliği uygulanmadı.'
        });
      }

      if (params.method === 'CW' && crit === 0 && warn === 0 && evalResult.hazWidthMm === 0) {
        rubric.push({
          criterion: 'Kissing-Bond\'suz ve ITAB\'sız Bağ',
          earned: 20,
          max: 20,
          status: 'ok',
          note: `Mükemmel: ITAB = 0 mm, kissing bond yok, arayüzde soğuk pekleşme piki (${evalResult.hardnessSummary.peakHV} HV).`
        });
      } else {
        rubric.push({
          criterion: 'Kissing-Bond\'suz ve ITAB\'sız Bağ',
          earned: params.method === 'CW' && crit === 0 ? 10 : 0,
          max: 20,
          status: params.method === 'CW' && crit === 0 ? 'partial' : 'fail',
          note: 'Soğuk yapışma veya çapak yırtılması uyarısını gideriniz.'
        });
      }

      return buildScoreResult(
        rubric,
        'Isıya duyarlı sünek metallerde Soğuk Basınç Kaynağı (CW): dış ısı yok (E ≈ 0, ITAB = 0 mm), %50–80 plastik ezilme, ≥180 MPa pres basıncı ve ≥%80 yağdan arındırılmış/tel fırçalanmış yüzey temizliği.'
      );
    }
  },

  // --------------------------------------------------------------------------
  // VAKA 22: Yüksek Dayanımlı Çelik Çubuk — Sıcak Basınç Kaynağı (HPW)
  // --------------------------------------------------------------------------
  {
    id: 'case_22',
    number: 22,
    title: 'Yüksek Dayanımlı Çelik Çubukta Dinamik Yeniden Kristalleşmeli Sıcak Basınç Kaynağı (HPW)',
    shortTitle: 'Çelik Çubuk (HPW Sıcak Yığılma)',
    category: 'Katı Hal Kaynağı — Sıcak Basınç (0,7–0,85 T_erg)',
    difficulty: 'Orta',
    material: 'HIGH_CE_STEEL',
    thicknessMm: 20,
    jointType: 'Alın (Çelik Çubuk / Boru Sıcak Pres)',
    brief:
      '20 mm çaplı yüksek dayanımlı çelik çubuklar sıvı ergime olmadan alın alına birleştirilecektir. Parça uçları yeniden kristalleşme sıcaklığının üzerine (0,70–0,85 T_erg) ısıtılıp hidrolik presle yığılmalıdır (upset). Düşük sıcaklık ve yetersiz basınç arayüz oksit kapanımına, aşırı sıcaklık ise tane büyümesi ve yanmaya yol açar.',
    constraints: [
      'Malzeme sabit: Yüksek C_eş Çelik (20 mm çubuk / boru)',
      'Sıcak Basınç Kaynağı (HPW) — simetrik sıcak yığılma (upset) ve DRX ince taneler',
      'Isıtma sıcaklığı %70–85 T_erg (aşırı tane büyümesi ve oksit kapanımı yok)',
      'Yığılma basıncı 50–140 MPa ve presleme süresi 4–22 sn'
    ],
    initialParams: {
      method: 'HPW',
      material: 'HIGH_CE_STEEL',
      polarity: 'NONE',
      shielding: 'NONE',
      current: 54,
      speed: 25,
      preheat: 4
    },
    idealParams: {
      methods: ['HPW'],
      material: 'HIGH_CE_STEEL',
      polarities: [],
      shieldings: ['NONE'],
      currentRange: [72, 84],
      speedRange: [60, 120],
      preheatRange: [6, 18]
    },
    score(params, evalResult) {
      const rubric = [];
      const m = evalResult.solidStateMetrics || {};
      const crit = evalResult.defects.filter((d) => d.severity === 'critical').length;
      const warn = evalResult.defects.filter((d) => d.severity === 'warning').length;

      if (params.method === 'HPW') {
        rubric.push({
          criterion: 'Yöntem Seçimi (HPW — Sıcak Basınç)',
          earned: 35,
          max: 35,
          status: 'ok',
          note: 'Doğru: HPW ergime sıcaklığı altında simetrik sıcak yığılma ve dinamik yeniden kristalleşmeyle yüksek dayanımlı bağ kurar.'
        });
      } else {
        rubric.push({
          criterion: 'Yöntem Seçimi (HPW — Sıcak Basınç)',
          earned: 0,
          max: 35,
          status: 'fail',
          note: 'Hatalı: Bu görevde yeniden kristalleşme üstü sıcak presleme yapan HPW seçilmelidir.'
        });
      }

      if (params.method === 'HPW' && m.tempPctTm >= 70 && m.tempPctTm <= 85) {
        rubric.push({
          criterion: 'Isıtma Sıcaklığı (0,70–0,85 T_erg)',
          earned: 25,
          max: 25,
          status: 'ok',
          note: `Doğru: %${m.tempPctTm} T_erg (~${m.tempC} °C) dinamik yeniden kristalleşme penceresinde.`
        });
      } else if (params.method === 'HPW') {
        rubric.push({
          criterion: 'Isıtma Sıcaklığı (0,70–0,85 T_erg)',
          earned: 5,
          max: 25,
          status: 'fail',
          note: m.tempPctTm < 70
            ? `Sıcaklık düşük (%${m.tempPctTm} T_erg): Oksit kapanımı ve yetersiz yığılma oluştu.`
            : `Sıcaklık aşırı yüksek (%${m.tempPctTm} T_erg): Aşırı tane büyümesi ve yanma riski oluştu.`
        });
      } else {
        rubric.push({
          criterion: 'Isıtma Sıcaklığı (0,70–0,85 T_erg)',
          earned: 0,
          max: 25,
          status: 'fail',
          note: 'Önce HPW yöntemini seçiniz.'
        });
      }

      if (params.method === 'HPW' && m.pressureMPa >= 50 && m.pressureMPa <= 140 && m.holdSec >= 4 && m.holdSec <= 22) {
        rubric.push({
          criterion: 'Yığılma Basıncı (50–140 MPa) & Süre Dengesi',
          earned: 20,
          max: 20,
          status: 'ok',
          note: `Doğru: ${m.pressureMPa} MPa ve ${m.holdSec} sn ile simetrik sıcak yığılma (${m.upsetCollarMm} mm) elde edildi.`
        });
      } else if (params.method === 'HPW') {
        rubric.push({
          criterion: 'Yığılma Basıncı (50–140 MPa) & Süre Dengesi',
          earned: 6,
          max: 20,
          status: 'partial',
          note: `Basınç (${m.pressureMPa} MPa) veya süre (${m.holdSec} sn) ideal pencere dışında.`
        });
      } else {
        rubric.push({
          criterion: 'Yığılma Basıncı (50–140 MPa) & Süre Dengesi',
          earned: 0,
          max: 20,
          status: 'fail',
          note: 'HPW yığılma basıncı ve süresi ayarlanmadı.'
        });
      }

      if (params.method === 'HPW' && crit === 0 && warn === 0) {
        rubric.push({
          criterion: 'Oksit Kapanımsız ve Yanmasız İnce Taneli Bağ',
          earned: 20,
          max: 20,
          status: 'ok',
          note: `Mükemmel: İnce eşeksenli DRX bağ, pik sertlik ${evalResult.hardnessSummary.peakHV} HV (martenzit/oksit yok).`
        });
      } else {
        rubric.push({
          criterion: 'Oksit Kapanımsız ve Yanmasız İnce Taneli Bağ',
          earned: params.method === 'HPW' && crit === 0 ? 10 : 0,
          max: 20,
          status: params.method === 'HPW' && crit === 0 ? 'partial' : 'fail',
          note: 'Oksit kapanımı, aşırı tane büyümesi veya şişkinlik uyarısını gideriniz.'
        });
      }

      return buildScoreResult(
        rubric,
        'Çelik çubuk/boru Sıcak Basınç Kaynağında (HPW) 0,70–0,85 T_erg ısıtma, 50–140 MPa yığılma basıncı ve 4–22 sn pres süresi oksit kapanımı olmadan ince eşeksenli dinamik yeniden kristalleşmiş (DRX) bağ sağlar.'
      );
    }
  },

  // --------------------------------------------------------------------------
  // VAKA 23: Demiryolu Ray Çeliği — Alüminotermik / Termit Kaynağı (TW)
  // --------------------------------------------------------------------------
  {
    id: 'case_23',
    number: 23,
    title: 'Demiryolu Ray Çeliğinde Elektriksiz Alüminotermik (Termit) Döküm Kaynağı (TW)',
    shortTitle: 'Demiryolu Rayı (TW Termit Döküm)',
    category: 'Kimyasal Ergitme — Alüminotermik (~2700 °C Döküm)',
    difficulty: 'İleri',
    material: 'HIGH_CE_STEEL',
    thicknessMm: 36,
    jointType: 'Demiryolu Ray Alın Döküm (Saha)',
    brief:
      'Elektrik erişimi olmayan demiryolu sahasında 36 mm kalınlıklı yüksek C_eş ray çeliği alın birleştirmesi yapılacaktır. Fe₂O₃ + 2Al → 2Fe + Al₂O₃ + Isı (~2700 °C) ekzotermik tepkimesiyle refrakter kum kalıba döküm yapılır. 250–450 °C gibi düşük ön ısıtmalar termit ray kaynağı için YETERSİZDİR (soğuk ray chill etkisi & martenzitik çatlak); literatür standardı 750–1000 °C (hedef ~850–950 °C) ön ısıtma ve dengeli şarj/kalıp aralığı uygulanmalıdır.',
    constraints: [
      'Malzeme sabit: Yüksek C_eş Ray Çeliği (36 mm — elektriksiz saha)',
      'Alüminotermik / Termit Kaynağı (TW) — refrakter kum kalıp & pota dökümü',
      'Literatür ray ucu ön ısıtması: 750–1000 °C (ideal ~850–950 °C; 250–450 °C yetersizdir!)',
      'Dengeli termit şarjı (%90–120) ve kalıp aralığı (20–30 mm) — çekme boşluğu ve Al₂O₃ cüruf kapanımı yok'
    ],
    initialParams: {
      method: 'TW',
      material: 'HIGH_CE_STEEL',
      polarity: 'NONE',
      shielding: 'NONE',
      current: 70,
      speed: 38,
      preheat: 320
    },
    idealParams: {
      methods: ['TW'],
      material: 'HIGH_CE_STEEL',
      polarities: [],
      shieldings: ['NONE'],
      currentRange: [95, 115],
      speedRange: [21, 29],
      preheatRange: [850, 950]
    },
    score(params, evalResult) {
      const rubric = [];
      const tm = evalResult.thermitMetrics || {};
      const crit = evalResult.defects.filter((d) => d.severity === 'critical').length;
      const warn = evalResult.defects.filter((d) => d.severity === 'warning').length;

      if (params.method === 'TW') {
        rubric.push({
          criterion: 'Saha Elektriksiz Ray Yöntemi (TW)',
          earned: 30,
          max: 30,
          status: 'ok',
          note: 'Doğru: TW elektrik gerektirmeden Fe₂O₃ + 2Al ekzotermik tepkimesiyle ray profilini refrakter kum kalıpta birleştirir.'
        });
      } else {
        rubric.push({
          criterion: 'Saha Elektriksiz Ray Yöntemi (TW)',
          earned: 0,
          max: 30,
          status: 'fail',
          note: 'Hatalı: Elektriksiz demiryolu sahasında ray alın dökümü için Alüminotermik (TW) seçilmelidir.'
        });
      }

      if (params.method === 'TW' && params.preheat >= 750 && params.preheat <= 1000) {
        rubric.push({
          criterion: 'Ray Ucu Ön Isıtması (750–1000 °C)',
          earned: 30,
          max: 30,
          status: 'ok',
          note: `Doğru: ${Math.round(params.preheat)} °C ön ısıtma (literatür standardı 750–1000 °C) soğuk ray chill etkisini kaldırıp martenzitik soğuk çatlağı önledi.`
        });
      } else if (params.method === 'TW' && params.preheat >= 250 && params.preheat < 750) {
        rubric.push({
          criterion: 'Ray Ucu Ön Isıtması (750–1000 °C)',
          earned: 10,
          max: 30,
          status: 'partial',
          note: `Yetersiz Ön Isıtma (${Math.round(params.preheat)} °C): 250–450 °C gibi düşük ark değerleri termit ray kaynağı için yetersizdir; 750–1000 °C (hedef ~850–950 °C) gerekir.`
        });
      } else if (params.method === 'TW' && params.preheat > 1000) {
        rubric.push({
          criterion: 'Ray Ucu Ön Isıtması (750–1000 °C)',
          earned: 18,
          max: 30,
          status: 'partial',
          note: `Aşırı Ön Isıtma (${Math.round(params.preheat)} °C > 1000 °C): Yüzey oksidasyonu ve tane kabalaşması riski; 750–1000 °C bandında kalın.`
        });
      } else {
        rubric.push({
          criterion: 'Ray Ucu Ön Isıtması (750–1000 °C)',
          earned: 0,
          max: 30,
          status: 'fail',
          note: 'Kritik yetersiz ön ısıtma martenzit ve soğuk çatlak oluşturdu (750–1000 °C gerekir).'
        });
      }

      if (params.method === 'TW' && tm.chargePct >= 90 && tm.chargePct <= 120 && tm.gapMm >= 20 && tm.gapMm <= 30 && tm.fillRatio >= 0.80 && tm.fillRatio <= 1.30) {
        rubric.push({
          criterion: 'Termit Şarjı & Kalıp Aralığı Dengesi',
          earned: 25,
          max: 25,
          status: 'ok',
          note: `Doğru: %${tm.chargePct} şarj ve ${tm.gapMm} mm kalıp aralığı (dolum ${tm.fillRatio}) çekme boşluğunu ve cüruf sıkışmasını önledi.`
        });
      } else if (params.method === 'TW') {
        rubric.push({
          criterion: 'Termit Şarjı & Kalıp Aralığı Dengesi',
          earned: 8,
          max: 25,
          status: 'partial',
          note: `Şarj (%${tm.chargePct}) veya kalıp aralığı (${tm.gapMm} mm) dengesiz (ideal: %90–120, 20–30 mm).`
        });
      } else {
        rubric.push({
          criterion: 'Termit Şarjı & Kalıp Aralığı Dengesi',
          earned: 0,
          max: 25,
          status: 'fail',
          note: 'TW termit şarjı ve kalıp aralığı uygulanmadı.'
        });
      }

      if (params.method === 'TW' && crit === 0 && warn === 0) {
        rubric.push({
          criterion: 'Çekme Boşluksuz, Al₂O₃ Cürufsuz & Çatlaksız Döküm',
          earned: 15,
          max: 15,
          status: 'ok',
          note: `Mükemmel: ~${tm.reactionTempC} °C temiz döküm, ITAB ${evalResult.hazWidthMm} mm, kritik veya uyarı kusuru yok.`
        });
      } else {
        rubric.push({
          criterion: 'Çekme Boşluksuz, Al₂O₃ Cürufsuz & Çatlaksız Döküm',
          earned: params.method === 'TW' && crit === 0 ? 8 : 0,
          max: 15,
          status: params.method === 'TW' && crit === 0 ? 'partial' : 'fail',
          note: 'Çekme boşluğu, Al₂O₃ cüruf kapanımı veya soğuk çatlak bulgularını gideriniz.'
        });
      }

      return buildScoreResult(
        rubric,
        'Demiryolu ray çeliğinde (yüksek C_eş) saha şartlarında elektriksiz Alüminotermik (TW) döküm: 750–1000 °C (hedef ~850–950 °C; 250–450 °C yetersizdir!) ray ucu ön ısıtması, %95–115 termit şarjı ve 20–30 mm kalıp aralığı ile martenzitik soğuk çatlaktan, çekme boşluğundan ve Al₂O₃ cüruf kapanımından kaçınılır. Dış ITAB\'da (Ac₁ altı) yumuşamış küreselleşmiş perlit bandı oluşur.'
      );
    }
  },

  // --------------------------------------------------------------------------
  // VAKA 24: İnce Batarya Tırnağı (Al/Cu Folyo) — Ultrasonik Kaynak (USW)
  // --------------------------------------------------------------------------
  {
    id: 'case_24',
    number: 24,
    title: 'İnce Batarya Tırnağı (Al/Cu Folyo) Bindirme Birleştirmesinde Ultrasonik Kaynak (USW)',
    shortTitle: 'Batarya Tırnağı (USW Ultrasonik)',
    category: 'Katı Hal Kaynağı — 20–40 kHz Ultrasonik (ITAB Yok)',
    difficulty: 'Orta',
    material: 'AL_2024_T6',
    thicknessMm: 0.8,
    jointType: 'İnce Batarya Tırnağı Bindirme (Al/Cu — 0,8 mm)',
    brief:
      '0,8 mm kalınlığındaki ince sünek/heterojen batarya tırnağı (Al/Cu folyo) bindirme birleştirmesinde sıvı ergime, ITAB yumuşaması ve kırılgan intermetalik faz (IMC) oluşmadan yüksek iletkenlikli bağ kurulmalıdır. Düşük titreşim genliği veya baskı zayıf arayüz bağına, aşırı genlik/baskı ise folyo yırtılmasına ve sonotrod iz hasarına yol açar.',
    constraints: [
      'Malzeme sabit: İnce Alüminyum / Batarya Folyo Tırnağı (0,8 mm — ergime & ITAB yasak)',
      'Ultrasonik Kaynak (USW) — 20–40 kHz yatay sonotrod titreşimi, ITAB = 0 mm',
      'Titreşim genliği %50–82 ve sıkıştırma basıncı 1,4–3,6 MPa',
      'Kaynak süresi 0,35–1,5 sn — zayıf bağ ve folyo yırtılması yok'
    ],
    initialParams: {
      method: 'TIG',
      material: 'AL_2024_T6',
      polarity: 'AC',
      shielding: 'ARGON',
      consumable: 'ER4043',
      current: 135,
      speed: 3.0,
      preheat: 0
    },
    idealParams: {
      methods: ['USW'],
      material: 'AL_2024_T6',
      polarities: [],
      shieldings: ['NONE'],
      currentRange: [55, 78],
      speedRange: [1.6, 3.2],
      preheatRange: [0.5, 1.2]
    },
    score(params, evalResult) {
      const rubric = [];
      const m = evalResult.solidStateMetrics || {};
      const crit = evalResult.defects.filter((d) => d.severity === 'critical').length;
      const warn = evalResult.defects.filter((d) => d.severity === 'warning').length;

      if (params.method === 'USW') {
        rubric.push({
          criterion: 'Yöntem Seçimi (USW — Ultrasonik)',
          earned: 35,
          max: 35,
          status: 'ok',
          note: 'Doğru: USW ergime, ITAB ve kırılgan IMC oluşturmadan 20–40 kHz titreşimle ince batarya tırnaklarını birleştirir.'
        });
      } else {
        rubric.push({
          criterion: 'Yöntem Seçimi (USW — Ultrasonik)',
          earned: 0,
          max: 35,
          status: 'fail',
          note: 'Hatalı: Ergitme yöntemleri ince folyoda aşırı ısınma, ITAB overaging ve kırılgan Al–Cu IMC doğurur; USW seçilmelidir.'
        });
      }

      if (params.method === 'USW' && m.ampPct >= 50 && m.ampPct <= 82 && m.pressureMPa >= 1.4 && m.pressureMPa <= 3.6 && m.ampPct * m.pressureMPa <= 245) {
        rubric.push({
          criterion: 'Titreşim Genliği (%50–82) & Sıkıştırma Basıncı',
          earned: 25,
          max: 25,
          status: 'ok',
          note: `Doğru: %${m.ampPct} genlik ve ${m.pressureMPa} MPa sıkıştırma basıncı oksit filmini kırıp folyoyu yırtmadan bağ kurdu.`
        });
      } else if (params.method === 'USW') {
        rubric.push({
          criterion: 'Titreşim Genliği (%50–82) & Sıkıştırma Basıncı',
          earned: 6,
          max: 25,
          status: 'partial',
          note: `Genlik (%${m.ampPct}) veya baskı (${m.pressureMPa} MPa) ideal pencere dışında (%50–82, 1,4–3,6 MPa).`
        });
      } else {
        rubric.push({
          criterion: 'Titreşim Genliği (%50–82) & Sıkıştırma Basıncı',
          earned: 0,
          max: 25,
          status: 'fail',
          note: 'Önce USW yöntemini seçiniz.'
        });
      }

      if (params.method === 'USW' && m.weldTimeS >= 0.35 && m.weldTimeS <= 1.5) {
        rubric.push({
          criterion: 'Kaynak Süresi (0,35–1,5 sn)',
          earned: 20,
          max: 20,
          status: 'ok',
          note: `Doğru: ${m.weldTimeS} sn süre yeterli atomik temas sağlayıp aşırı ısınmayı önledi (~${m.peakTempC} °C).`
        });
      } else if (params.method === 'USW') {
        rubric.push({
          criterion: 'Kaynak Süresi (0,35–1,5 sn)',
          earned: 6,
          max: 20,
          status: 'partial',
          note: `Kaynak süresi (${m.weldTimeS} sn) ideal pencere dışında (0,35–1,5 sn).`
        });
      } else {
        rubric.push({
          criterion: 'Kaynak Süresi (0,35–1,5 sn)',
          earned: 0,
          max: 20,
          status: 'fail',
          note: 'USW kaynak süresi ayarlanmadı.'
        });
      }

      if (params.method === 'USW' && crit === 0 && warn === 0 && evalResult.hazWidthMm === 0) {
        rubric.push({
          criterion: 'Zayıf Bağ ve Folyo Yırtılması Olmayan ITAB\'sız Bağ',
          earned: 20,
          max: 20,
          status: 'ok',
          note: `Mükemmel: ITAB = 0 mm, E = ${evalResult.heatInputKjMm} kJ/mm, pik sertlik ${evalResult.hardnessSummary.peakHV} HV (hatasız).`
        });
      } else {
        rubric.push({
          criterion: 'Zayıf Bağ ve Folyo Yırtılması Olmayan ITAB\'sız Bağ',
          earned: params.method === 'USW' && crit === 0 ? 10 : 0,
          max: 20,
          status: params.method === 'USW' && crit === 0 ? 'partial' : 'fail',
          note: 'Zayıf arayüz bağını veya folyo yırtılması / sonotrod iz hasarını gideriniz.'
        });
      }

      return buildScoreResult(
        rubric,
        'İnce Al/Cu batarya tırnaklarında Ultrasonik Kaynak (USW): 20–40 kHz yatay sonotrod titreşimi (%50–82 genlik), 1,4–3,6 MPa sıkıştırma basıncı ve 0,35–1,5 sn süreyle ergime, ITAB ve kırılgan IMC olmadan güvenilir bağ kurulur.'
      );
    }
  },

  // --------------------------------------------------------------------------
  // VAKA 25: Kalın Yapısal Çelik — Elektrocuruf Kaynağı (ESW) + PWHT
  // --------------------------------------------------------------------------
  {
    id: 'case_25',
    number: 25,
    title: 'Kalın Yapısal Çelik Levhaların Dikey Tek Paso Elektrocuruf Kaynağı (ESW) ve PWHT Tokluk İyileştirmesi',
    shortTitle: 'Kalın Çelik Dikey (ESW + PWHT)',
    category: 'Cüruf Dirençli Ergitme — Dikey Tek Paso (40–150 mm)',
    difficulty: 'İleri',
    material: 'LOW_CARBON_STEEL',
    thicknessMm: 75,
    jointType: 'Kalın Yapısal Çelik Dikey Tek Paso Alın (75 mm)',
    brief:
      '75 mm kalınlığındaki yapısal çelik levhalar dikey konumda tek pasoda birleştirilecektir. Elektrocuruf kaynağı (ESW) ile başlangıç arkı söndükten sonra ergimiş iletken cürufun elektrik direnciyle ısınan havuz su soğutmalı bakır pabuçlarla tutulur. Yan duvar birleşmeme ve merkez hattı sıcak çatlağından kaçınmalı, ayrıca çok geniş kaba taneli döküm ve CGHAZ tanelerini gerçekten incelterek darbe tokluğunu artırmak için ~910 °C Normalizasyon (Ac₃ üstü + havada soğuma) uygulamalısınız (650 °C menevişleme tane inceltmez).',
    constraints: [
      'Malzeme sabit: Düşük Karbonlu Yapı Çeliği (75 mm kalın dikey levha)',
      'Elektrocuruf Kaynağı (ESW) — dikey tek paso, su soğutmalı bakır pabuçlar',
      'Akım 460–700 A, dikey yükselme hızı 0,45–1,25 mm/s, cüruf banyosu derinliği 30–60 mm',
      'Kaba döküm ve CGHAZ tanelerini incelterek Charpy tokluğunu artırmak için ~910 °C Normalizasyon (650 °C menevişleme tane inceltmez!)'
    ],
    initialParams: {
      method: 'ESW',
      material: 'LOW_CARBON_STEEL',
      polarity: 'NONE',
      shielding: 'GRANULAR_FLUX',
      pwht: 'NONE',
      current: 360,
      speed: 0.3,
      preheat: 70
    },
    idealParams: {
      methods: ['ESW'],
      material: 'LOW_CARBON_STEEL',
      polarities: [],
      shieldings: ['GRANULAR_FLUX', 'NONE'],
      pwht: 'NORMALIZE_910',
      currentRange: [500, 660],
      speedRange: [0.6, 1.0],
      preheatRange: [35, 55]
    },
    score(params, evalResult) {
      const rubric = [];
      const m = evalResult.eswMetrics || {};
      const crit = evalResult.defects.filter((d) => d.severity === 'critical').length;
      const warn = evalResult.defects.filter((d) => d.severity === 'warning').length;

      if (params.method === 'ESW') {
        rubric.push({
          criterion: 'Dikey Tek Paso Yöntemi (ESW)',
          earned: 30,
          max: 30,
          status: 'ok',
          note: 'Doğru: ESW 40–150 mm kalın levhaları iletken cüruf direnciyle dikey tek pasoda birleştirir.'
        });
      } else {
        rubric.push({
          criterion: 'Dikey Tek Paso Yöntemi (ESW)',
          earned: 0,
          max: 30,
          status: 'fail',
          note: 'Hatalı: 75 mm kalın levhanın dikey tek paso kaynağı için ESW seçilmelidir.'
        });
      }

      const paramOk =
        params.method === 'ESW' &&
        m.currentA >= 460 && m.currentA <= 700 &&
        m.climbSpeedMmS >= 0.45 && m.climbSpeedMmS <= 1.25 &&
        m.slagDepthMm >= 30 && m.slagDepthMm <= 60 &&
        (m.currentA / Math.max(0.2, m.climbSpeedMmS)) <= 1350;
      if (paramOk) {
        rubric.push({
          criterion: 'Akım, Dikey Hız & Cüruf Banyosu Dengesi',
          earned: 25,
          max: 25,
          status: 'ok',
          note: `Doğru: ${m.currentA} A, ${m.climbSpeedMmS} mm/s ve ${m.slagDepthMm} mm cüruf derinliği kararlı direnç ergitmesi sağladı.`
        });
      } else if (params.method === 'ESW') {
        rubric.push({
          criterion: 'Akım, Dikey Hız & Cüruf Banyosu Dengesi',
          earned: 7,
          max: 25,
          status: 'partial',
          note: `Parametreler pencere dışında (${m.currentA} A, ${m.climbSpeedMmS} mm/s, ${m.slagDepthMm} mm); yan duvar birleşmeme veya sıcak çatlak riski var.`
        });
      } else {
        rubric.push({
          criterion: 'Akım, Dikey Hız & Cüruf Banyosu Dengesi',
          earned: 0,
          max: 25,
          status: 'fail',
          note: 'Önce ESW yöntemini seçiniz.'
        });
      }

      if (params.method === 'ESW' && params.pwht === 'NORMALIZE_910') {
        rubric.push({
          criterion: 'Kaba ITAB (CGHAZ) Tane İnceltme (~910 °C Normalizasyon)',
          earned: 25,
          max: 25,
          status: 'ok',
          note: 'Doğru: ~910 °C (Ac₃ üstü + havada soğuma) Normalizasyon ESW\'nin kaba sütunsal döküm ve dev CGHAZ tanelerini gerçekten incelterek Charpy darbe tokluğunu belirgin artırdı.'
        });
      } else if (params.method === 'ESW' && params.pwht === 'TEMPER_650') {
        rubric.push({
          criterion: 'Kaba ITAB (CGHAZ) Tane İnceltme (~910 °C Normalizasyon)',
          earned: 10,
          max: 25,
          status: 'partial',
          note: 'Kısmi/Yetersiz: 650 °C yalnızca Gerilim Giderme / Menevişleme (Ac₁ altı) işlemidir; kalıntı gerilmeyi azaltır fakat ESW\'nin kaba CGHAZ tanelerini İNCELTEMEZ! Tam puan için ~910 °C Normalizasyon seçilmelidir.'
        });
      } else {
        rubric.push({
          criterion: 'Kaba ITAB (CGHAZ) Tane İnceltme (~910 °C Normalizasyon)',
          earned: 0,
          max: 25,
          status: 'fail',
          note: 'Eksik/Hatalı: ESW yüksek ısı girdili kaba CGHAZ yapısını inceltip darbe tokluğunu yükseltmek için ~910 °C Normalizasyon uygulanmalıdır.'
        });
      }

      if (params.method === 'ESW' && crit === 0 && warn === 0) {
        rubric.push({
          criterion: 'Birleşmemesiz & Sıcak Çatlaksız Dikey Dikiş',
          earned: 20,
          max: 20,
          status: 'ok',
          note: `Mükemmel: Yan duvar birleşmeme ve merkez hattı sıcak çatlağı yok (T_cüruf ≈ ${m.slagTempC} °C, E = ${evalResult.heatInputKjMm} kJ/mm).`
        });
      } else {
        rubric.push({
          criterion: 'Birleşmemesiz & Sıcak Çatlaksız Dikey Dikiş',
          earned: params.method === 'ESW' && crit === 0 ? 10 : 0,
          max: 20,
          status: params.method === 'ESW' && crit === 0 ? 'partial' : 'fail',
          note: 'Yan duvar birleşmeme, merkez hattı sıcak çatlağı veya yetersiz ısıl işlem (~910 °C Normalizasyon eksikliği) uyarısını gideriniz.'
        });
      }

      return buildScoreResult(
        rubric,
        'Çok kalın çelik levhaların (40–150 mm) Elektrocuruf (ESW) dikey tek paso kaynağında dengeli akım (460–700 A), dikey yükselme hızı (0,45–1,25 mm/s) ve cüruf banyosu derinliği (30–60 mm) ile yan duvar birleşmeme ve merkez çatlağı önlenir. 650 °C menevişleme yalnızca gerilim giderir ve kaba taneleri inceltmez; kaba sütunsal döküm ve dev CGHAZ tanelerini incelterek darbe tokluğunu artıran doğru işlem ~910 °C Normalizasyon (Ac₃ üstü + havada soğuma)dır.'
      );
    }
  }
];

/**
 * Verilen sınav vakası (EXAM_CASES elemanı) için kaydırıcı adımlarına yuvarlanmış,
 * 100/100 (AA) ve 0 hata veren somut ideal parametre nesnesini üretir.
 */
export function getIdealParamsForCase(examCase) {
  if (!examCase || !examCase.idealParams) return null;
  const ip = examCase.idealParams;
  const methodId = ip.methods[0];
  const m = METHODS[methodId] || METHODS.SMAW;
  const polarity = (ip.polarities && ip.polarities[0]) || m.defaultPolarity || 'DCEN';
  const shielding = (ip.shieldings && ip.shieldings[0]) || m.defaultShielding || 'ARGON';
  const consumable = m.solidState
    ? null
    : (ip.consumables && ip.consumables[0]) || getDefaultConsumable(methodId, examCase.material, shielding);
  const tungsten = methodId === 'TIG' ? (ip.tungsten || 'AUTO') : null;
  const thickness = Number(examCase.thicknessMm) || 6;

  const snap = (val, range) => {
    if (!range) return val;
    const step = range.step || 1;
    const clamped = clamp(val, range.min, range.max);
    return round(range.min + Math.round((clamped - range.min) / step) * step, 2);
  };

  const pRange = m.preheatRange || { min: 0, max: 400, step: 10 };
  const cLo = ip.currentRange ? ip.currentRange[0] : m.currentRange.min;
  const cHi = ip.currentRange ? ip.currentRange[1] : m.currentRange.max;
  const sLo = ip.speedRange ? ip.speedRange[0] : m.speedRange.min;
  const sHi = ip.speedRange ? ip.speedRange[1] : m.speedRange.max;
  const pLo = ip.preheatRange ? ip.preheatRange[0] : 0;
  const pHi = ip.preheatRange ? ip.preheatRange[1] : 0;
  const basePreheat = pLo === 0 && pHi <= 35 ? 0 : snap((pLo + pHi) / 2, pRange);

  let bestParams = null;
  let bestRank = -1;
  const fracs = [0.5, 0.35, 0.65, 0.22, 0.78];
  for (const fc of fracs) {
    for (const fs of fracs) {
      const cand = {
        method: methodId,
        material: examCase.material,
        polarity,
        shielding,
        consumable,
        tungsten,
        pwht: ip.pwht || 'NONE',
        current: snap(cLo + (cHi - cLo) * fc, m.currentRange),
        speed: snap(sLo + (sHi - sLo) * fs, m.speedRange),
        preheat: basePreheat,
        thickness
      };
      const ev = evaluateWeld(cand);
      const sc = examCase.score(cand, ev);
      const nonInherentDefects = ev.defects.filter((d) => d.code !== 'al2024_weldability');
      const rank = sc.totalScore * 10 - nonInherentDefects.length * 3;
      if (rank > bestRank) {
        bestRank = rank;
        bestParams = cand;
      }
      if (sc.totalScore === 100 && nonInherentDefects.length === 0) {
        return cand;
      }
    }
  }
  return bestParams;
}

// ============================================================================
// 7. ARIZA DEDEKTİFİ (ADLİ METALURJİ / TERSİNE MÜHENDİSLİK — 8 VAKA)
// ============================================================================
export const DETECTIVE_CASES = [
  {
    id: 'DET_01',
    number: 1,
    shortTitle: '24 Saat Sonra Çatlayan Çelik Kiriş',
    title: 'Şantiyede Kaynak Sonrası 24 Saat İçinde Çatlayan Yüksek C_eş Çelik Kiriş',
    sector: 'Çelik Konstrüksiyon / Şantiye',
    hintTools: '3B Kesit + Sertlik Grafiği + Mikroskop (İri ITAB) + NDT (RT/UT)',
    fieldReport:
      'Yüksek mukavemetli yapı çeliğinden (C_eş = 0,62) imal edilen 18 mm kalınlığındaki köprü kirişi, şantiyede ön ısıtma yapılmadan örtülü elektrotla kaynatıldı. Kaynak anında sorun görünmezken ertesi gün (24 saat sonra) dikiş kenarından boydan boya keskin bir çatlak tespit edildi.',
    specimenParams: {
      method: 'SMAW',
      material: 'HIGH_CE_STEEL',
      polarity: 'DCEP',
      shielding: 'CELLULOSIC_FLUX',
      current: 140,
      speed: 5.5,
      preheat: 0,
      thickness: 18
    },
    rootCauseOptions: [
      'Ön ısıtmasız hızlı soğumayla ITAB\'da kırılgan iğnesel martenzit oluşması ve selülozik örtü kaynaklı hidrojenin gecikmeli soğuk çatlağı tetiklemesi',
      'Dikişin merkezinde geniş katılaşma aralığından kaynaklanan yüksek sıcaklık (sıcak) çatlağı oluşması',
      'Yüzeydeki yüksek ergime noktalı oksit tabakasının katodik temizleme olmadan ergiyememesi',
      'Aşırı ön ısıtma nedeniyle ferrit tanelerinin büyüyüp yumuşama çukuru oluşturması'
    ],
    correctCauseIndex: 0,
    fixOptions: [
      'İlerleme hızını iki katına çıkarıp parçayı kaynak sonrası suyla hızla soğutmak',
      'T_ön ≈ 215 °C ön ısıtma uygulayıp soğumayı yavaşlatmak ve fırınlanmış düşük hidrojenli (Bazik) elektrot kullanmak',
      'Koruyucu ortamı %100 saf CO₂ yapıp akımı düşürmek',
      'Oksitleyici oksiasetilen alevine geçip yüzeyde oksit kapağı kurmak'
    ],
    correctFixIndex: 1,
    explanation:
      'C_eş = 0,62 çelikte ön ısıtmasız hızlı soğuma ITAB\'da sert/kırılgan HMT martenzit piki oluşturur. Selülozik örtüden gelen atomik hidrojen bu sert yapıya difüze olup kalıntı çekme gerilmesi altında saatler içinde gecikmeli soğuk çatlak başlatır. Çözüm: T_ön = 350·√(C_eş−0,25) ≈ 215 °C ön ısıtma + kuru Bazik (düşük H₂) elektrottur.'
  },
  {
    id: 'DET_02',
    number: 2,
    shortTitle: '6 Ay Sonra Sızdıran AISI 304 Boru',
    title: 'Kimyasal Tankta 6 Ay Sonra Dikiş Kenarından Sızdıran AISI 304 Boru',
    sector: 'Kimya Prosesi / Basınçlı Hat',
    hintTools: 'Mikroskop (İri / İnce ITAB) + Analiz Özeti',
    fieldReport:
      'Asidik çözelti taşıyan 8 mm et kalınlığındaki östenitik AISI 304 paslanmaz boru hattı, yüksek ısı girdisi ve gereksiz 180 °C ön ısıtmayla kaynatıldı. Montaj testinden geçen hat, 6 ay servis sonrası dikişin kendisinden değil, dikişin birkaç milimetre yanındaki hattan sızdırmaya başladı.',
    specimenParams: {
      method: 'SMAW',
      material: 'AUSTENITIC_SS',
      polarity: 'DCEP',
      shielding: 'RUTILE_FLUX',
      consumable: 'E309L',
      current: 175,
      speed: 2.0,
      preheat: 180,
      thickness: 8
    },
    rootCauseOptions: [
      'ITAB\'da aşırı sert HMT martenzit oluşarak hidrojen çatlağı başlatması',
      'Hızlı soğuma yüzünden aşırı δ-ferrit oluşup gevreklik yaratması',
      'Yüksek ısı girdisi ve yavaş soğumayla 450–850 °C bandında tane sınırlarına Cr₂₃C₆ karbür çökelmesi (duyarlılaşma) ve krom fakirleşmesiyle taneler arası korozyon gelişmesi',
      'Alüminyum oksit filminin kök bölgesinde birleşmeme oluşturması'
    ],
    correctCauseIndex: 2,
    fixOptions: [
      'Ön ısıtmayı 250 °C\'ye çıkarıp parçayı fırında çok yavaş soğutmak',
      'Koruyucu gazı %100 saf CO₂ ile değiştirip karbon miktarını artırmak',
      'Ön ısıtmayı kaldırıp (0 °C) düşük ısı girdisiyle hızlı soğutmak; saf Argon altında düşük karbonlu (304L) veya Ti/Nb stabilize dolgu kullanmak',
      'Oksiasetilen redükleyici aleviyle dikişi yavaşça tekrar ergitmek'
    ],
    correctFixIndex: 2,
    explanation:
      'Östenitik AISI 304 martenzit yapmaz; ön ısıtma ve yüksek ısı girdisi parçayı 450–850 °C duyarlılaşma aralığında uzun süre tutar. Karbon tane sınırlarında kromla birleşip koyu Cr₂₃C₆ ağı kurar, sınır çevresi kromca fakirleşir ve dikişe paralel ITAB bandından taneler arası korozyonla sızıntı başlar. Çözüm: 0 °C ön ısıtma, düşük ısı girdisi, hızlı soğuma ve düşük karbonlu/stabilize alaşımdır.'
  },
  {
    id: 'DET_03',
    number: 3,
    shortTitle: 'Dikiş Yanından Kopan Al 2024-T6',
    title: 'Batarya Kasasında Çekme Testinde Dikiş Yanından Kopan Al 2024-T6 Parça',
    sector: 'Otomotiv / Hafif Yapı',
    hintTools: '2B Sertlik Grafiği + Mikroskop (ITAB vs. Ana Metal) + NDT',
    fieldReport:
      '5 mm kalınlığındaki yapay yaşlandırılmış Al 2024-T6 batarya taşıyıcı plakası, saf Argon ve DCEP ile temiz şekilde kaynatıldı. Röntgen ve ultrasonik taramada çatlak veya gözenek bulunmamasına rağmen çekme testinde parça beklenenden düşük yükte dikişin birkaç milimetre yanından koptu.',
    specimenParams: {
      method: 'MIG_MAG',
      material: 'AL_2024_T6',
      polarity: 'DCEP',
      shielding: 'ARGON',
      current: 175,
      speed: 4.5,
      preheat: 80,
      thickness: 5
    },
    rootCauseOptions: [
      'Kaynak ısısının ITAB\'daki 250–380 °C bandında ince T6 çökeltilerini kabalaştırarak aşırı yaşlanma (overaging) yumuşama çukuru oluşturması',
      'Dikişin içinde çinko buharlaşmasından kaynaklanan süngerimsi gözeneklilik',
      'ITAB\'da sert iğnesel martenzit piki oluşması',
      'DCEN kutuplama yüzünden yüzey oksidinin temizlenememesi'
    ],
    correctCauseIndex: 0,
    fixOptions: [
      'Parçayı kaynak öncesi 250 °C\'ye ön ısıtıp çok yavaş soğutmak',
      'Ön ısıtmayı kaldırıp (0 °C) çok düşük ısı girdisi uygulamak veya ergimesiz katı hal Sürtünme Karıştırma Kaynağı (FSW) tercih etmek (gerektiğinde kaynak sonrası çözeltiye alma + T6 yaşlandırma)',
      'Koruyucu gazı %100 CO₂ yaparak nüfuziyeti artırmak',
      'Düz kutuplamaya (DCEN) geçip akımı artırmak'
    ],
    correctFixIndex: 1,
    explanation:
      'Al 2024-T6 dayanımını ince dağılmış Al₂Cu çökeltilerinden alır. Kaynak ısısı 250–380 °C tepe sıcaklığına ulaşan ITAB bandında bu çökeltileri kabalaştırıp (overaging) uyumluluğunu bozar; bu en yumuşak bant RT/UT\'de boşluk vermese de çekmede kopma yeridir. Çözüm: ön ısıtmasız minimum ısı girdisi, katı hal FSW veya kaynak sonrası T6 ısıl işlemidir.'
  },
  {
    id: 'DET_04',
    number: 4,
    shortTitle: 'Kökte Tutmayan Oksitli Alüminyum',
    title: 'Kökte Hiç Tutmamış ve İçinden Oksit Çıkan Alüminyum Birleştirme',
    sector: 'Havacılık / Alüminyum İmalat',
    hintTools: 'NDT (RT & UT) + 3B Kesit + Mikroskop (FZ)',
    fieldReport:
      '4 mm kalınlığındaki Al 2024-T6 parçalar saf Argon korumalı TIG kaynağı ile birleştirildi. Operatör derin nüfuziyet almak amacıyla düz kutuplama (DCEN) seçti. Kaynak yüzeyi mat ve kırışık çıktı; kırma testinde birleşmenin kökte hiç tutmadığı ve ara yüzeyden sert gri oksit kalıntıları çıktığı görüldü.',
    specimenParams: {
      method: 'TIG',
      material: 'AL_2024_T6',
      polarity: 'DCEN',
      shielding: 'ARGON',
      current: 130,
      speed: 4.5,
      preheat: 0,
      thickness: 4
    },
    rootCauseOptions: [
      'Aşırı yüksek kaynak hızı nedeniyle hidrojen kabarcıklarının yüzeye çıkamaması',
      'DCEN kutuplamada katodik oksit temizleme etkisi oluşmadığı için 2050 °C ergime noktalı inatçı Al₂O₃ filminin 660 °C\'lik havuzda ergiyemeyip oksit kalıntısı ve birleşmeme yaratması',
      'Koruyucu gaz olarak saf Argon kullanılmasının alüminyumla tepkimeye girmesi',
      'Östenit tane sınırlarında Cr₂₃C₆ karbür çökelmesi'
    ],
    correctCauseIndex: 1,
    fixOptions: [
      'Yine DCEN\'de kalıp ön ısıtmayı 300 °C\'ye yükseltmek',
      'Granül flaks tozlu tozaltı kaynağına (SAW) geçmek',
      'Katodik oksit temizleme sağlayan Ters Kutuplama (MIG-DCEP) veya Alternatif Akım (AC-TIG) ve %100 saf Argon kullanmak',
      'Koruyucu gazı Ar + %20 CO₂ karışımına çevirmek'
    ],
    correctFixIndex: 2,
    explanation:
      'Alüminyumun yüzeyindeki Al₂O₃ tabakası ~2050 °C\'de ergirken alttaki alüminyum 660 °C\'de sıvılaşır. DCEN\'de iyon bombardımanı iş parçasına yönelmediği için oksit kabuğu parçalanamaz ve havuza hapsolur. Çözüm: pozitif iyon bombardımanıyla katodik temizleme sağlayan MIG-DCEP veya AC-TIG (%100 Ar) kullanmaktır.'
  },
  {
    id: 'DET_05',
    number: 5,
    shortTitle: 'Sünger Gibi Gözenekli Pirinç Vana',
    title: 'İçi Sünger Gibi Gözenekli ve Rengi Solmuş Pirinç Vana Onarımı',
    sector: 'Bakım-Onarım / Sıhhi Tesisat & Vana',
    hintTools: 'NDT (RT & UT) + Mikroskop (FZ & ITAB) + 3B Kesit',
    fieldReport:
      '5 mm et kalınlığındaki bakır-çinko (%70–30 pirinç) vana gövdesi oksiasetilen üfleciyle onarıldı. Operatör metalin oksitlenmesini önlemek düşüncesiyle redükleyici (asetilence zengin) alev seçti. Kaynak sırasında yoğun beyaz duman çıktı, vana yüzeyi bakırımsı soluk renk aldı ve dikişin içi sünger gibi gözenekle doldu.',
    specimenParams: {
      method: 'OAW',
      material: 'BRASS_CUZN',
      polarity: 'NONE',
      shielding: 'REDUCING_FLAME',
      current: 130,
      speed: 2.5,
      preheat: 80,
      thickness: 5
    },
    rootCauseOptions: [
      'Redükleyici/nötr alevde yüzeyde koruyucu Cu₂O tabakası kurulamadığı için düşük kaynama noktalı çinkonun (907 °C) bakır ergimeden buharlaşarak ZnO dumanı ve süngerimsi gözenek oluşturması',
      'Oksitleyici alevin pirinçteki karbonu yakarak dekarbürizasyon yapması',
      'Yüksek soğuma hızı nedeniyle pirinçte iğnesel martenzit oluşması',
      'Lazer ışınının yüksek serbest elektron yoğunluğu ve iletkenlik nedeniyle yansıyıp nüfuz edememesi'
    ],
    correctCauseIndex: 0,
    fixOptions: [
      'Asetilen oranını daha da artırarak daha güçlü redükleyici alev kullanmak',
      'Oksiasetilen kaynağında kasıtlı olarak Oksitleyici Alev seçip yüzeyde ~1235 °C ergimeli koruyucu Cu₂O oksit bariyeri kurarak çinko buharlaşmasını önlemek',
      'Direnç punta kaynağına (RSW) geçip yüksek akım uygulamak',
      'Su altında çok hızlı soğutma yapmak'
    ],
    correctFixIndex: 1,
    explanation:
      'Pirinçte bakır (~1085 °C) ergimeden çinko (907 °C) kaynayıp buharlaşır; bu hem zehirli beyaz ZnO dumanı hem de süngerimsi gözenek ve çinkosuzlaşma (renk solması) doğurur. Çözüm, ders notlarındaki klasik oksit istisnasıdır: kasıtlı Oksitleyici Alevle yüzeyde ~1235 °C ergimeli koruyucu Cu₂O kapağı kurmak çinkoyu hapseder.'
  },
  {
    id: 'DET_06',
    number: 6,
    shortTitle: 'Aniden Kırılan Ferritik AISI 430 Sac',
    title: 'Dikiş Kenarından Aniden Kırılan Kalın Ferritik AISI 430 Sac',
    sector: 'Endüstriyel Egzoz / Fırın Gövdesi',
    hintTools: 'Mikroskop (İri ITAB vs. Ana Metal) + 3B Kesit + Analiz',
    fieldReport:
      '8 mm kalınlığındaki ferritik AISI 430 (%17 Cr) paslanmaz sac, 160 °C ön ısıtma ve yavaş ilerlemeyle yüksek ısı girdili ark kaynağıyla birleştirildi. Montaj sırasında hafif bir darbe alan parça hiçbir plastik uzama göstermeden doğrudan dikiş kenarından gevrek biçimde ikiye ayrıldı.',
    specimenParams: {
      method: 'SMAW',
      material: 'FERRITIC_SS_430',
      polarity: 'DCEP',
      shielding: 'RUTILE_FLUX',
      consumable: 'E309L',
      current: 165,
      speed: 2.2,
      preheat: 160,
      thickness: 8
    },
    rootCauseOptions: [
      'ITAB\'da yeniden kristalleşmeyle çok ince taneli yumuşak bir bant oluşması',
      'AISI 430\'da tam α↔γ dönüşümü olmadığından aşırı ısı girdisi ve ön ısıtmanın ısıl işlemle inceltilemeyen iri ferrit taneleri ve yüksek sıcaklık ITAB\'ında kısmi tane sınırı martenziti oluşturarak şiddetli gevreklik yaratması',,
      'Yüzeydeki Al₂O₃ tabakasının temizlenememesi',
      'Dikişin içinde sadece cüruf kalıntısı kalması'
    ],
    correctCauseIndex: 1,
    fixOptions: [
      'Kaynak sonrası normalizasyon tavlaması yaparak iri ferrit tanelerini inceltmek',
      'Ön ısıtmayı 250 °C\'ye çıkarıp daha yüksek akımda yavaş kaynak yapmak',
      'Ön ısıtmayı kaldırıp düşük ısı girdili ve hızlı ilerlemeli saf Argon korumalı TIG/PAW (ve TiN/TiC stabilize dolgu) uygulamak',
      'Selülozik örtülü elektrotla çok pasolu yavaş kaynak yapmak'
    ],
    correctFixIndex: 2,
    explanation:
      'Ferritik AISI 430 tam (hacimsel) α↔γ dönüşümü geçirmez; bu yüzden yüksek ısı girdisiyle ITAB\'da kabalaşan iri ferrit taneleri ısıl işlemle inceltilemez. Ayrıca yüksek sıcaklıktaki ITAB\'da tane sınırlarında kısmi östenitten hızlı soğumada gevrek tane sınırı martenziti oluşur ve darbe tokluğu çöker. Çözüm: ön ısıtmasız minimum ısı girdisi, hızlı soğuma, saf Argon koruması ve TiN/TiC (veya Nb) tane sabitleyicileridir.'
  },
  {
    id: 'DET_07',
    number: 7,
    shortTitle: 'Merkezden Yırtılmış Alüminyum Dikiş',
    title: 'Merkez Hattı Boyunca Boydan Boya Yırtılmış İnce Alüminyum Dikiş',
    sector: 'İnce Cidarlı Alüminyum Gövde',
    hintTools: 'NDT (RT & UT) + Mikroskop (FZ) + 3B Kesit',
    fieldReport:
      '3 mm kalınlığındaki Al 2024-T6 levha AC-TIG ve saf Argon kullanılarak kaynatıldı. Oksit temizliği düzgün olmasına rağmen, kaynak havuzu katılaşırken tam dikiş merkez hattı boyunca boydan boya uzanan keskin bir yırtılma oluştu. Röntgen filminde merkezde ince koyu zikzak hat seçiliyor.',
    specimenParams: {
      method: 'TIG',
      material: 'AL_2024_T6',
      polarity: 'AC',
      shielding: 'ARGON',
      current: 195,
      speed: 2.0,
      preheat: 0,
      thickness: 3
    },
    rootCauseOptions: [
      'Hidrojenin 24 saat sonra oda sıcaklığında martenzit içinde soğuk çatlak başlatması',
      'Geniş katılaşma aralığına sahip Al 2024 alaşımında aşırı ısı girdisinin son katılaşan dendrit sınırlarındaki sıvı filmleri büzülme gerilmesiyle yırtması (katılaşma / sıcak çatlağı)',
      'Koruyucu gazın saf Argon olması nedeniyle oksit tabakasının erimesi',
      '560–980 °C bandında kırılgan sigma fazı çökelmesi'
    ],
    correctCauseIndex: 1,
    fixOptions: [
      'Akımı daha da artırıp ilerleme hızını iyice yavaşlatmak',
      'Düz kutuplamaya (DCEN) geçip koruyucu gazı kapatmak',
      'Isı girdisini düşürüp hızı dengelemek ve düşük ergime noktalı silisyum katkılı (ötektik beslemeli 4043 tipi) dolgu teli kullanmak',
      'Parçaya 300 °C ön ısıtma uygulayıp yavaş soğutmak'
    ],
    correctFixIndex: 2,
    explanation:
      'Al 2024-T6 (Al–Cu) geniş bir katılaşma sıcaklık aralığına sahiptir. Yüksek ısı girdisinde kolonsal dendritler merkezde buluşurken aradaki düşük ergimeli son sıvı filmi katılaşma büzülmesine dayanamayıp yırtılır (sıcak çatlak). Çözüm: ısı girdisini düşürmek ve katılaşma büzülmesini sıvı ötektikle besleyen 4043 (Al–Si) dolgu teli kullanmaktır.'
  },
  {
    id: 'DET_08',
    number: 8,
    shortTitle: 'Geniş Yumuşama Çukurlu Pekleşmiş Levha',
    title: 'Sertlik Grafiğinde İki Yanda Geniş Yumuşama Çukuru Görülen Soğuk Şekillendirilmiş Levha',
    sector: 'Soğuk Haddelenmiş Yapısal Levha',
    hintTools: '2B Sertlik Grafiği + Mikroskop (Ana Metal vs. İri ITAB)',
    fieldReport:
      '%40 soğuk şekillendirme (plastik deformasyon) ile mukavemetlendirilmiş 5 mm kalınlığındaki allotropik dönüşümsüz metal levha, 120 °C ön ısıtma ve yavaş oksigaz kaynağıyla birleştirildi. Kesitte çatlak veya gözenek olmamasına rağmen sertlik ölçümünde dikişin iki yanında çok geniş ve derin yumuşama çukurları çıktı.',
    specimenParams: {
      method: 'OAW',
      material: 'COLD_WORKED_METAL',
      polarity: 'NONE',
      shielding: 'NEUTRAL_FLAME',
      current: 140,
      speed: 2.0,
      preheat: 120,
      thickness: 5
    },
    rootCauseOptions: [
      'Yüksek ısı girdisi ve ön ısıtmanın, soğuk şekillendirilmiş metalin düşük yeniden kristalleşme sıcaklığını (T_ykr) aşarak geniş ITAB\'da yeniden kristalleşme ve tane kabalaşması yumuşaması oluşturması',
      'Hızlı soğuma sonucu ITAB\'da sert iğnesel martenzit piki meydana gelmesi',
      'Çinko buharlaşması yüzünden dikiş içinde gözeneklerin birikmesi',
      'Tane sınırlarında Cr₂₃C₆ karbür ağı çökelmesi'
    ],
    correctCauseIndex: 0,
    fixOptions: [
      'Ön ısıtmayı 250 °C\'ye çıkarıp daha düşük hızla kaynak yapmak',
      'Oksitleyici alevle ısı girdisini artırmak',
      'Ön ısıtmayı tamamen kaldırıp (0 °C) düşük ısı girdili, yüksek güç yoğunluklu yöntemlerle (LBW / EBW / PAW veya hızlı TIG) ITAB\'ı olabildiğince daraltmak',
      'Kaynak sonrası yüksek sıcaklıkta uzun süreli tavlama yapmak'
    ],
    correctFixIndex: 2,
    explanation:
      'Allotropik dönüşümsüz soğuk şekillendirilmiş metaller dayanımlarını haddeleme sırasındaki ezilmiş/uzamış tanelerden ve yüksek dislokasyon yoğunluğundan alır. Aşırı ısı girdisi ve ön ısıtma T_ykr = 0,3–0,5·T_erg eşiğini aşarak yeni iri eşeksenli taneler doğurur ve pekleşme sertliğini siler. Çözüm: 0 °C ön ısıtma + yüksek güç yoğunluklu, minimum ısı girdili kaynaktır.'
  }
];
