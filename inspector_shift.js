/**
 * inspector_shift.js — FAZ 2: Papers, Please Tarzı "Kalite Kontrol Vardiyası"
 *
 * Mevcut Arıza Dedektifi (#detective-panel) içine sekme olarak entegre edilir:
 *   [ 🔍 Adli Vakalar (8) | 🛃 Kalite Kontrol Vardiyası ]
 *
 * Özellikler:
 * - Her vardiyada sırayla 5 kaynatılmış 3B numune + resmi WPS & İmalat Fişi
 * - Zengin 16 şablonluk mühendislik havuzu (kusursuz geçerli parçalar, görsel/cüruf altı kusurlar,
 *   sinsi iç/metalurjik/WPS kusurları: CW kissing-bond, Dubleks 2205 σ fazı, AISI 304 650 °C PWHT
 *   duyarlılaşması, Yüksek C_eş soğuk çatlak, ESW PWHT'siz kaba tane, Al 2024 sıcak çatlak, vb.)
 * - 1.000 Kredi muayene bütçesi, Süresiz (Rahat) / Süreli (Arcade) modu ve Tahribatlı Test İkilemi
 * - Fiziksel ONAYLA / REDDET mühür damgası ("GÜM!" + ekran sarsıntısı), Saha Felaketi Gazete Kupürü,
 *   S/A/B/C Başmüfettiş Rütbesi, 📅 Günlük Vardiya (Daily Seed) ve Wordle tarzı emoji skor kartı.
 */
import { METHODS, MATERIALS, POLARITIES, SHIELDING, CONSUMABLES, PWHT_OPTIONS } from './data.js';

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

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const REJECT_REASONS = [
  {
    id: 'volumetric_surface',
    label: '🕳 Yüzey / Hacimsel Kusur (Gözenek, Cüruf, Yanma Oluğu, Zn Buharı)'
  },
  {
    id: 'planar_crack_bond',
    label: '⚡ Çatlak / Birleşmeme / Kissing-Bond (Soğuk/Sıcak Çatlak, LOF)'
  },
  {
    id: 'metallurgy_phase',
    label: '🧬 Gevrek Mikroyapı / Korozyon Fazı (σ Fazı, Cr₂₃C₆, Martenzit, Kaba Tane)'
  },
  {
    id: 'wps_noncompliance',
    label: '📋 WPS / Sarf / Isıl İşlem İhlali (Yanlış Tel/Alev, Eksik T_ön veya PWHT)'
  }
];

export const TOOL_COSTS = {
  visual: 0,
  wps_thermal: 100,
  ndt: 200,
  destructive: 300
};

/**
 * 16 Mühendislik Vardiya Numune Şablonu
 */
export const SHIFT_SPECIMEN_POOL = [
  // ======================== KUSURSUZ / GEÇERLİ (KABUL) ========================
  {
    id: 'SH_VALID_BRIDGE',
    category: 'valid',
    shouldAccept: true,
    validReasons: [],
    wpsCode: 'WPS-TR-104/B',
    serviceEnv: 'Kuzey Anadolu Otoyol Köprüsü Ana Kirişi (−20 °C Kış Şartı)',
    wpsRequirement: 'C_eş=0.62 çelikte kuru E7018 Bazik elektrot, T_ön ≥ 200 °C ve 650 °C menevişleme zorunludur.',
    visualNote: 'Cüruf kabuğu homojen; cüruf kırıldığında dikiş dalgaları düzenli, yanma oluğu veya çatlak izi yok.',
    wpsAuditNote: 'WPS TAM UYUMLU: E7018 düşük H₂ bazik örtü + 225 °C ön ısıtma + 650 °C PWHT uygulanmış (ITAB tokluğu ~78 J).',
    truthSummary: 'Ön ısıtma, düşük hidrojenli E7018 bazik elektrot ve 650 °C menevişleme WPS şartlarını eksiksiz karşılıyor; kusursuz numune.',
    params: {
      method: 'SMAW', material: 'HIGH_CE_STEEL', polarity: 'DCEP', shielding: 'BASIC_FLUX',
      consumable: 'E7018_BASIC', pwht: 'TEMPER_650', current: 155, speed: 3.4, preheat: 225, thickness: 16
    }
  },
  {
    id: 'SH_VALID_PHARMA',
    category: 'valid',
    shouldAccept: true,
    validReasons: [],
    wpsCode: 'WPS-SS-304/A',
    serviceEnv: 'Steril İlaç & Gıda Reaktörü Paslanmaz Boru Hattı',
    wpsRequirement: 'AISI 304 hatta %100 Ar TIG (DCEN), ER308L tel, T_ön = 0 °C ve düşük ısı girdisi (duyarlılaşmasız).',
    visualNote: 'Parlak gümüş-saman sarısı temiz TIG dikişi; yüzeyde gözenek, yanma oluğu veya oksit kararması yok.',
    wpsAuditNote: 'WPS TAM UYUMLU: ER308L + %100 Ar + T_ön=0 °C + PWHT Yok. Tane sınırı Cr₂₃C₆ çökelmesi yok.',
    truthSummary: 'Düşük ısı girdili, ön ısıtmasız DCEN-TIG kaynağı AISI 304 boruyu duyarlılaşma olmadan tertemiz birleştirdi.',
    params: {
      method: 'TIG', material: 'AUSTENITIC_SS', polarity: 'DCEN', shielding: 'ARGON',
      consumable: 'ER308L', tungsten: 'W_16', pwht: 'NONE', current: 110, speed: 3.8, preheat: 0, thickness: 3.5
    }
  },
  {
    id: 'SH_VALID_AERO_FSW',
    category: 'valid',
    shouldAccept: true,
    validReasons: [],
    wpsCode: 'WPS-AIR-2024/FSW',
    serviceEnv: 'Kargo Uçağı Gövde Kabuk Paneli (Al 2024-T6)',
    wpsRequirement: 'Al 2024-T6 panelde ergimesiz katı hal FSW + kaynak sonrası T6 yeniden yaşlandırma.',
    visualNote: 'Yarım ay FSW omuz izleri son derece düzenli; kenar çapağı veya yüzey yırtılması yok.',
    wpsAuditNote: 'WPS TAM UYUMLU: Katı hal FSW (T < T_erg) sıcak çatlağı önledi, T6 PWHT ise ITAB dayanımını ~%95 seviyesine geri kazandırdı.',
    truthSummary: 'İdeal FSW devir/ilerleme/dalma rejimi ve T6 yeniden yaşlandırma ile tünel boşluksuz, yüksek dayanımlı havacılık dikişi.',
    params: {
      method: 'FSW', material: 'AL_2024_T6', polarity: 'DCEN', shielding: 'ARGON',
      pwht: 'T6_REAGE', current: 950, speed: 3.5, preheat: 95, thickness: 5
    }
  },
  {
    id: 'SH_VALID_RAIL_TW',
    category: 'valid',
    shouldAccept: true,
    validReasons: [],
    wpsCode: 'WPS-TCDD-TW/900',
    serviceEnv: 'Yüksek Hızlı Tren (250 km/sa) Ana Hat Vignole Rayı',
    wpsRequirement: 'Termit (TW) ray kaynağında 750–1000 °C ray ucu ön ısıtması, tam şarj ve ~910 °C normalizasyon şarttır.',
    visualNote: 'Üstteki Al₂O₃ korund cüruf şapkası kırıldığında döküm yakası tam dolu ve pürüzsüz.',
    wpsAuditNote: 'WPS TAM UYUMLU: 860 °C ön ısıtma soğuk çatlağı ve eksik ergimeyi önledi; 910 °C normalizasyon darbe tokluğunu 64+ J düzeyine çıkardı.',
    truthSummary: 'Doğru ön ısıtmalı ve normalize edilmiş kusursuz alüminotermik ray kaynağı.',
    params: {
      method: 'TW', material: 'HIGH_CE_STEEL', polarity: 'DCEN', shielding: 'NONE',
      pwht: 'NORMALIZE_910', current: 100, speed: 22, preheat: 860, thickness: 36
    }
  },
  {
    id: 'SH_VALID_EV_USW',
    category: 'valid',
    shouldAccept: true,
    validReasons: [],
    wpsCode: 'WPS-EV-USW/08',
    serviceEnv: 'Elektrikli Araç Batarya Paketi Hücre Toplayıcı Barası',
    wpsRequirement: '20 kHz ultrasonik katı hal birleştirme; folyo yırtılması veya soğuk yapışma bulunmamalı.',
    visualNote: 'Sonotrod tırtık baskı izi temiz ve simetrik; kenarlarda folyo yırtılması yok.',
    wpsAuditNote: 'WPS TAM UYUMLU: %72 genlik ve 2.2 MPa sıkıştırma ile oksit filmi kırılmış, ITAB oluşmadan tam metalurjik bağ kurulmuş.',
    truthSummary: 'Ergimesiz ve ITAB yumuşamasız kusursuz ultrasonik batarya bara bağlantısı.',
    params: {
      method: 'USW', material: 'COLD_WORKED_METAL', polarity: 'DCEN', shielding: 'NONE',
      pwht: 'NONE', current: 72, speed: 0.55, preheat: 2.2, thickness: 0.8
    }
  },

  // ======================== GÖRSEL / CÜRUF ALTI KUSURLAR (RED) ========================
  {
    id: 'SH_SURF_UNDERCUT',
    category: 'surface',
    shouldAccept: false,
    validReasons: ['volumetric_surface', 'wps_noncompliance'],
    wpsCode: 'WPS-PV-210/MAG',
    serviceEnv: '16 Bar Endüstriyel Kompresör Basınçlı Hava Tankı',
    wpsRequirement: 'EN ISO 5817 Kalite B: Yanma oluğu (undercut) ve kesit daralması kabul edilemez.',
    visualNote: '⚠ GÖRSEL BULGU: Aşırı yüksek akım ve hız nedeniyle dikiş eteklerinde derin yanma oluğu (undercut) ve yoğun sıçrantı mevcut!',
    wpsAuditNote: '325 A ve 11 mm/s hız (%100 CO₂ altında) aşırı agresif; dikiş kenarlarını oyarak yorulma çentiği oluşturmuş.',
    disasterHeadline: 'FABRİKADA BASINÇLI HAVA TANKI YORULMAYLA YIRTILDI!',
    disasterStory: 'Onaylanan kompresör tankı devreye alındıktan 4 hafta sonra basınç çevrimleri altında dikiş kenarındaki derin yanma oluğundan (undercut) başlayan yorulma çatlağıyla patladı.',
    truthSummary: 'Aşırı akım ve ilerleme hızı dikiş kenarında yanma oluğu (undercut) yarattı; 0 Kredi görsel muayeneyle reddedilmeliydi.',
    params: {
      method: 'MIG_MAG', material: 'LOW_CARBON_STEEL', polarity: 'DCEP', shielding: 'CO2_100',
      consumable: 'ER70S_6', pwht: 'NONE', current: 335, speed: 11.5, preheat: 0, thickness: 6
    }
  },
  {
    id: 'SH_SURF_BRASS_ZN',
    category: 'surface',
    shouldAccept: false,
    validReasons: ['volumetric_surface', 'wps_noncompliance'],
    wpsCode: 'WPS-MAR-CUZN/04',
    serviceEnv: 'Gemi Makine Dairesi Deniz Suyu Pirinç Ana Vana Gövdesi',
    wpsRequirement: 'Cu–Zn pirinç OAW kaynağında çinko buharlaşmasını bastırmak için Oksitleyici Alev zorunludur.',
    visualNote: '⚠ GÖRSEL BULGU: Dikiş çevresinde yoğun beyaz ZnO toz kalıntısı, bakırımsı renk solması ve yüzey gözenekleri görülüyor!',
    wpsAuditNote: 'WPS İHLALİ: Oksitleyici alev yerine Redükleyici Alev kullanılmış; Cu₂O oksit kapağı oluşmadığı için çinko (907 °C) kaynayıp uçmuş!',
    disasterHeadline: 'GEMİ MAKİNE DAİRESİNİ SU BASTI: SÜNGER GİBİ PİRİNÇ VANA GÖVDESİ DAĞILDI!',
    disasterStory: 'Redükleyici alevle kaynatıldığı için çinkosu buharlaşan gözenekli pirinç vana deniz suyu basıncı altında parçalandı.',
    truthSummary: 'Pirinçte redükleyici alev seçimi Zn buharlaşması ve süngerimsi gözeneklilik doğurdu.',
    params: {
      method: 'OAW', material: 'BRASS_CUZN', polarity: 'DCEN', shielding: 'REDUCING_FLAME',
      pwht: 'NONE', current: 135, speed: 2.4, preheat: 70, thickness: 5
    }
  },
  {
    id: 'SH_SLAG_LOF',
    category: 'surface',
    shouldAccept: false,
    validReasons: ['planar_crack_bond', 'volumetric_surface'],
    wpsCode: 'WPS-PIPE-112/SMAW',
    serviceEnv: 'Doğalgaz Dağıtım İstasyonu Çelik Boru Kök Pasosu',
    wpsRequirement: 'Tam kök nüfuziyeti şarttır; eksik ergime ve cüruf kapanımı kesin ret nedenidir.',
    visualNote: 'Üstü cüruf kaplı; 🔨 Cüruf Kır uygulandığında cılız dikiş ve düzensiz ergime sınırı dikkat çekiyor.',
    wpsAuditNote: '10 mm et kalınlığı için 65 A akım ve 8.0 mm/s hız çok düşük ısı girdisi veriyor (kök ergimesi yetersiz!).',
    disasterHeadline: 'DOĞALGAZ İSTASYONUNDA BORU KÖK PASOSU BASINÇ TESTİNDE KOPTU!',
    disasterStory: 'Düşük akım ve aşırı hızla çekilen kök pasosunda ergime derinliği yetersiz kaldı; hat basınç altında kök boşluğundan yırtıldı.',
    truthSummary: 'Yetersiz ısı girdisi kaynaklı eksik kök nüfuziyeti (lack of fusion) ve cüruf kapanımı.',
    params: {
      method: 'SMAW', material: 'LOW_CARBON_STEEL', polarity: 'DCEP', shielding: 'RUTILE_FLUX',
      consumable: 'E6013_RUTILE', pwht: 'NONE', current: 65, speed: 8.0, preheat: 0, thickness: 10
    }
  },

  // ======================== SİNSİ İÇ / METALURJİK / WPS KUSURLARI (RED) ========================
  {
    id: 'SH_SNEAKY_CW_KISSING',
    category: 'sneaky',
    shouldAccept: false,
    validReasons: ['planar_crack_bond', 'wps_noncompliance'],
    wpsCode: 'WPS-CRYO-CW/09',
    serviceEnv: 'Süperiletken Mıknatıs Alüminyum Akım Barası (CW)',
    wpsRequirement: 'CW soğuk kaynakta tel fırçalı yağsız yüzey (≥%90 temizlik) ve ≥%65 plastik ezilme zorunludur.',
    visualNote: 'Dışarıdan pürüzsüz metalik temas hattı görünüyor, soğuk çapak beklenenden biraz küçük.',
    wpsAuditNote: '⛔ WPS İHLALİ: Ezilme sadece %32 ve yüzey temizliği %40 (yağlı/oksitli)! Oksit kabuğu kırılmadığı için "Kissing-Bond" riski çok yüksek (RT röntgende GÖRÜNMEZ!).',
    disasterHeadline: 'TRAFO MERKEZİNDE SOĞUK YAPIŞMALI BARA ARK PATLAMASIYLA AYRILDI!',
    disasterStory: 'Röntgen filminde temiz göründüğü için onaylanan CW bara aslında sadece mekanik temas halindeydi (kissing-bond); elektromanyetik kuvvet altında aniden koptu.',
    truthSummary: 'Sinsi CW Kissing-Bond (soğuk yapışma): RT röntgende görünmez, düşük ezilme/temizlik WPS ihlali veya yük testiyle yakalanır.',
    params: {
      method: 'CW', material: 'AL_2024_T6', polarity: 'DCEN', shielding: 'NONE',
      pwht: 'NONE', current: 32, speed: 135, preheat: 40, thickness: 4
    }
  },
  {
    id: 'SH_SNEAKY_DUPLEX_SIGMA',
    category: 'sneaky',
    shouldAccept: false,
    validReasons: ['metallurgy_phase', 'wps_noncompliance'],
    wpsCode: 'WPS-OFF-2205/D',
    serviceEnv: 'Açık Deniz (Offshore) Deniz Suyu Tuzdan Arındırma Ana Hattı',
    wpsRequirement: 'Dubleks 2205: E = 0.5–2.5 kJ/mm dar soğuma penceresi, T_ön = 0 °C ve 560–980 °C PWHT KESİNLİKLE YASAKTIR!',
    visualNote: 'Dış yüzey kusursuz, geometrik profil mükemmel (hacimsel hata belirtisi yok).',
    wpsAuditNote: '⛔ KRİTİK METALURJİ & WPS İHLALİ: Dubleks 2205 parçaya 650 °C PWHT ve yüksek ısı girdisi uygulanmış! 560–980 °C bandında cam gibi kırılgan Sigma (σ) Fazı çökeldi (Charpy = 9 J!).',
    disasterHeadline: 'OFFSHORE PLATFORMUNDA DENİZ SUYU HATTI CAM GİBİ TUZLA BUZ OLDU!',
    disasterStory: 'Röntgen muayenesinden tam not alan Dubleks 2205 boru, yanlışlıkla uygulanan 650 °C ısıl işlemin çökelttiği kırılgan sigma (σ) fazı yüzünden koç darbesinde gevrek kırıldı.',
    truthSummary: 'Dubleks 2205 paslanmazda σ (sigma) fazı gevrekliği: RT/UT temiz görünür ancak CCT/Mikroskop/Yük Testi felaketi ortaya çıkarır.',
    params: {
      method: 'TIG', material: 'DUPLEX_SS_2205', polarity: 'DCEN', shielding: 'ARGON',
      consumable: 'ER2209', tungsten: 'W_16', pwht: 'TEMPER_650', current: 185, speed: 1.5, preheat: 180, thickness: 6
    }
  },
  {
    id: 'SH_SNEAKY_304_SENS',
    category: 'sneaky',
    shouldAccept: false,
    validReasons: ['metallurgy_phase', 'wps_noncompliance'],
    wpsCode: 'WPS-CHEM-304/S',
    serviceEnv: 'Kimya Fabrikası Sıcak Nitrik Asit Depolama Tankı',
    wpsRequirement: 'AISI 304 tankta taneler arası korozyonu önlemek için T_ön = 0 °C ve 450–850 °C bandından hızlı geçiş şarttır.',
    visualNote: 'Dikiş geometrisi düzgün, yüzeyde çatlak veya gözenek yok.',
    wpsAuditNote: '⛔ WPS İHLALİ: Östenitik AISI 304 tanka 160 °C ön ısıtma + 650 °C gerilme giderme PWHT uygulanmış! Tane sınırlarında Cr₂₃C₆ krom karbür ağı (duyarlılaşma) oluştu.',
    disasterHeadline: 'ASİT TANKI 3 AY SONRA DİKİŞ KENARINDAN SIZDIRDI: TESİS TAHLİYE EDİLDİ!',
    disasterStory: 'Röntgende ve çekme testinde sağlam görünen AISI 304 tank, 650 °C PWHT yüzünden kromca fakirleşen ITAB tane sınırlarından (bıçak çizgisi korozyonu) delindi.',
    truthSummary: 'AISI 304 paslanmazda 650 °C PWHT kaynaklı Cr₂₃C₆ duyarlılaşması (taneler arası korozyon tuzağı).',
    params: {
      method: 'MIG_MAG', material: 'AUSTENITIC_SS', polarity: 'DCEP', shielding: 'ARGON',
      consumable: 'ER308L', pwht: 'TEMPER_650', current: 185, speed: 3.0, preheat: 160, thickness: 8
    }
  },
  {
    id: 'SH_SNEAKY_COLD_CRACK',
    category: 'sneaky',
    shouldAccept: false,
    validReasons: ['planar_crack_bond', 'metallurgy_phase', 'wps_noncompliance'],
    wpsCode: 'WPS-STR-690/K',
    serviceEnv: 'Erzurum Viyadüğü Yüksek Mukavemetli Çelik Kiriş (C_eş = 0.62)',
    wpsRequirement: 'C_eş = 0.62 kalın kirişte T_ön ≥ 210 °C ve fırınlanmış Bazik (E7018) düşük H₂ elektrot zorunludur.',
    visualNote: 'Koyu kahverengi ince selülozik cüruf kalıntısı mevcut; dış yüzeyde ilk anda çatlak seçilmiyor.',
    wpsAuditNote: '⛔ AĞIR WPS İHLALİ: Ön ısıtma 0 °C bırakılmış ve yüksek hidrojenli Selülozik (E6010) elektrot kullanılmış! ITAB sertliği >430 HV (martenzit + gecikmeli H₂ soğuk çatlağı!).',
    disasterHeadline: 'HATALI ONAYLANAN VİYADÜK KİRİŞİ KIŞ SOĞUĞUNDA İKİYE AYRILDI!',
    disasterStory: 'Ön ısıtmasız ve selülozik elektrotla kaynatılan C_eş=0.62 çelik kiriş, montajdan 36 saat sonra gecikmeli hidrojen soğuk çatlağının yürümesiyle ani gevrek kırılmaya uğradı.',
    truthSummary: 'Yüksek C_eş çelikte ön ısıtmasız + yüksek hidrojenli E6010 kullanımı: iğnesel martenzit ve gecikmeli soğuk çatlak.',
    params: {
      method: 'SMAW', material: 'HIGH_CE_STEEL', polarity: 'DCEP', shielding: 'CELLULOSIC_FLUX',
      consumable: 'E6010_CELLULOSIC', pwht: 'NONE', current: 145, speed: 5.2, preheat: 0, thickness: 18
    }
  },
  {
    id: 'SH_SNEAKY_ESW_NOPWHT',
    category: 'sneaky',
    shouldAccept: false,
    validReasons: ['metallurgy_phase', 'wps_noncompliance'],
    wpsCode: 'WPS-HES-ESW/65',
    serviceEnv: 'Baraj Hidroelektrik Türbin Salyangoz Gövdesi (65 mm Kalın Çelik)',
    wpsRequirement: 'ESW sonrası kaba döküm ve CGHAZ tanelerini inceltmek için ~910 °C Normalizasyon PWHT ve CVN ≥ 47 J şarttır.',
    visualNote: '65 mm dikey tek paso ESW dikişi dışarıdan pürüzsüz ve tam dolu görünüyor.',
    wpsAuditNote: '⛔ WPS İHLALİ: PWHT = Yok bırakılmış! RT/UT temiz olsa da aşırı ısı girdili ESW dev sütunsal taneleri inceltilmediği için Charpy darbe tokluğu sadece 17 J (< 27 J)!',
    disasterHeadline: 'BARAJ TÜRBİN GÖVDESİ SU DARBESİNDE GEVREK ÇATLADI!',
    disasterStory: 'Normalizasyon ısıl işlemi atlanan 65 mm ESW kaynaklı türbin gövdesi, kaba taneli CGHAZ bölgesinin 17 J darbe tokluğu nedeniyle basınç dalgasında boydan boya yarıldı.',
    truthSummary: 'ESW kalın çelik kaynağında ~910 °C normalizasyon PWHT eksikliği → aşırı kaba tane ve düşük darbe tokluğu (17 J).',
    params: {
      method: 'ESW', material: 'LOW_CARBON_STEEL', polarity: 'DCEP', shielding: 'NONE',
      pwht: 'NONE', current: 520, speed: 1.2, preheat: 46, thickness: 65
    }
  },
  {
    id: 'SH_SNEAKY_AL_HOTCRACK',
    category: 'sneaky',
    shouldAccept: false,
    validReasons: ['planar_crack_bond', 'wps_noncompliance'],
    wpsCode: 'WPS-AV-AL2024/T',
    serviceEnv: 'İHA İniş Takımı Al 2024-T6 Taşıyıcı Bağlantısı',
    wpsRequirement: 'Al 2024 alaşımında yüksek ısı girdili ergitme ve 5xxx Mg telli sıcak çatlak rejiminden kaçınılmalıdır.',
    visualNote: 'AC-TIG katodik temizleme izi parlak; ancak mercek altında merkez krater hattında kılcal ayrılma şüphesi var.',
    wpsAuditNote: '⛔ KRİTİK RİSK: Geniş katılaşma aralıklı Al 2024-T6 üzerinde 195 A / 2.0 mm/s aşırı ısı girdisi ve ER5356 tel seçilmiş → merkez katılaşma sıcak çatlağı!',
    disasterHeadline: 'İHA SERT İNİŞTE KIRILDI: KAYNAK MERKEZİNDE KATILAŞMA ÇATLAĞI BULUNDU!',
    disasterStory: 'Adli metalografi incelemesinde Al 2024 dikişinin daha katılaşma anında dendritler arası sıvı filmin yırtılmasıyla merkezden çatlamış olduğu kanıtlandı.',
    truthSummary: 'Al 2024-T6 yüksek ısı girdili ergitme kaynağında merkez katılaşma (sıcak) çatlağı (RT ve kesitte net görünür).',
    params: {
      method: 'TIG', material: 'AL_2024_T6', polarity: 'AC', shielding: 'ARGON',
      consumable: 'ER5356', tungsten: 'W_24', pwht: 'NONE', current: 195, speed: 2.0, preheat: 0, thickness: 3.5
    }
  },
  {
    id: 'SH_SNEAKY_DISSIMILAR',
    category: 'sneaky',
    shouldAccept: false,
    validReasons: ['wps_noncompliance', 'metallurgy_phase', 'planar_crack_bond'],
    wpsCode: 'WPS-PWR-309L/M',
    serviceEnv: 'Termik Santral Buhar Kazanı (Karbon Çeliği + AISI 304 Geçişi)',
    wpsRequirement: 'Karbon çeliği + AISI 304 birleştirmesinde aşırı alaşımlı ER309L (23Cr-13Ni) geçiş teli zorunludur.',
    visualNote: 'Çift tonlu iki farklı metal arasındaki MAG dikişi dışarıdan düzgün profilde görünüyor.',
    wpsAuditNote: '⛔ AĞIR SARF İHLALİ: ER309L yerine sıradan ER70S-6 karbon çeliği teli kullanılmış! Seyrelmiş dikiş Schaeffler diyagramında doğrudan kırılgan Martenzit bölgesine düştü!',
    disasterHeadline: 'SANTRAL BUHAR HATTI DEVREYE ALMA SIRASINDA DİKİŞTEN KOPTU!',
    disasterStory: 'Maliyet düşürmek için ER309L yerine ER70S-6 teliyle kaynatılan çelik–paslanmaz geçiş dikişi tamamen gevrek dikiş martenzitine dönüştü ve ilk termal şokta koptu.',
    truthSummary: 'Karbon Çeliği + AISI 304 heterojen kaynakta yanlış dolgu teli (ER70S-6) → Schaeffler martenzit bölgesi ve çatlak.',
    params: {
      method: 'MIG_MAG', material: 'DISSIMILAR_CS_304', polarity: 'DCEP', shielding: 'AR_CO2',
      consumable: 'ER70S_6', pwht: 'NONE', current: 190, speed: 3.6, preheat: 0, thickness: 8
    }
  },
  {
    id: 'SH_SNEAKY_EXW_IMC',
    category: 'sneaky',
    shouldAccept: false,
    validReasons: ['metallurgy_phase', 'planar_crack_bond', 'wps_noncompliance'],
    wpsCode: 'WPS-LNG-EXW/18',
    serviceEnv: 'LNG Tankeri Kriyojenik Çelik–Alüminyum Güverte Geçiş Plakası',
    wpsRequirement: 'EXW patlamalı kaynakta temiz dalgalı arayüz şarttır; aşırı enerji kaynaklı Fe–Al IMC cepleri yasaktır.',
    visualNote: 'Üst alüminyum levha çelik tabana tam yapışmış görünüyor; kenarlarda hafif ergime sıçrantısı izi var.',
    wpsAuditNote: '⛔ AŞIRI PATLAMA ENERJİSİ (%96, stand-off 5.6 mm): Çarpışma kinetik enerjisi dalga girdaplarında yerel ergime ve cam gibi gevrek FeAl₃ intermetalik (IMC) cepleri oluşturdu!',
    disasterHeadline: 'LNG GEMİSİ GÜVERTE GEÇİŞİNDE FIRTINA YÜKÜNDE GEVREK AYRILMA!',
    disasterStory: 'Aşırı patlayıcı şarjıyla üretilen çelik–alüminyum geçiş levhası ara yüzeyindeki kırılgan FeAl₃ intermetalik tabakası dalga yükü altında boydan boya ayrıldı.',
    truthSummary: 'EXW patlamalı kaynakta aşırı enerji nedeniyle ara yüzeyde kırılgan Fe–Al intermetalik (IMC) cepleri.',
    params: {
      method: 'EXW', material: 'STEEL_AL_CLAD', polarity: 'DCEN', shielding: 'NONE',
      pwht: 'NONE', current: 96, speed: 5.6, preheat: 0, thickness: 10
    }
  }
];

function getTodayDateKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Belirli bir seed (veya YYYY-MM-DD günlük tohum) için dengeli 5 parçalık vardiya üretir.
 */
export function generateShiftSpecimens(seedStr) {
  const rnd = mulberry32(hashStr(String(seedStr)));
  const pickShuffled = (arr, count) => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, count);
  };

  const valids = SHIFT_SPECIMEN_POOL.filter((s) => s.category === 'valid');
  const surfaces = SHIFT_SPECIMEN_POOL.filter((s) => s.category === 'surface');
  const sneakies = SHIFT_SPECIMEN_POOL.filter((s) => s.category === 'sneaky');

  // 2 Kusursuz (KABUL) + 1 Görsel/Yüzey (RED) + 2 Sinsi İç/Metalurjik/WPS (RED) = 5 Parça
  const chosen = [
    ...pickShuffled(valids, 2),
    ...pickShuffled(surfaces, 1),
    ...pickShuffled(sneakies, 2)
  ];
  for (let i = chosen.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [chosen[i], chosen[j]] = [chosen[j], chosen[i]];
  }
  return chosen.map((tpl, idx) => ({
    ...tpl,
    partNumber: idx + 1,
    serialNo: `LOT-${(1000 + Math.floor(rnd() * 8999))}-${idx + 1}`,
    unlockedTools: { visual: true, wps_thermal: false, ndt: false, destructive: false },
    destroyed: false,
    decision: null, // 'accept' | 'reject'
    rejectReason: null,
    correctDecision: false,
    reasonMatched: false,
    wastedValidSample: false,
    falseAcceptDisaster: false
  }));
}

export class InspectorShiftController {
  constructor({
    detectivePanelEl,
    audio,
    scene,
    onLoadSpecimen,
    onOpenTool,
    onTabChange,
    onShiftFinish
  }) {
    this.detectivePanelEl = detectivePanelEl;
    this.audio = audio;
    this.scene = scene;
    this.onLoadSpecimen = onLoadSpecimen;
    this.onOpenTool = onOpenTool;
    this.onTabChange = onTabChange;
    this.onShiftFinish = onShiftFinish;

    this.activeTab = 'classic'; // 'classic' | 'shift'
    this.isDaily = false;
    this.dailyKey = getTodayDateKey();
    this.seedStr = `shift-${Date.now()}`;
    this.timedMode = false; // false = Süresiz (Rahat), true = Süreli (180 sn Arcade)
    this.timeLeftSec = 180;
    this._timerId = null;

    this.credits = 1000;
    this.initialCredits = 1000;
    this.currentIndex = 0;
    this.parts = [];
    this.shiftFinished = false;
    this.pendingRejectOpen = false;
    this.selectedRejectReason = REJECT_REASONS[1].id;
    this.pendingDestructiveTool = null;
    this.lastSummary = null;

    this._injectDom();
  }

  _injectDom() {
    if (!this.detectivePanelEl) return;

    // Mevcut klasik Arıza Dedektifi içeriğini hiç ID bozmadan #detective-classic-pane içine sar
    const classicWrap = document.createElement('div');
    classicWrap.id = 'detective-classic-pane';
    classicWrap.className = 'detective-classic-pane';
    while (this.detectivePanelEl.firstChild) {
      classicWrap.appendChild(this.detectivePanelEl.firstChild);
    }

    // Üst Sekme Çubuğu: [ 🔍 Adli Vakalar (8) | 🛃 Kalite Kontrol Vardiyası ]
    const tabsBar = document.createElement('div');
    tabsBar.id = 'detective-subtabs';
    tabsBar.className = 'detective-subtabs';
    tabsBar.setAttribute('role', 'tablist');
    tabsBar.innerHTML = `
      <button id="btn-det-tab-classic" type="button" role="tab" aria-selected="true" class="det-subtab-btn active">
        🔍 Adli Vakalar (8)
      </button>
      <button id="btn-det-tab-shift" type="button" role="tab" aria-selected="false" class="det-subtab-btn">
        🛃 Kalite Kontrol Vardiyası
      </button>
    `;

    // Kalite Kontrol Vardiyası Bölmesi
    const shiftPane = document.createElement('div');
    shiftPane.id = 'inspector-shift-pane';
    shiftPane.className = 'inspector-shift-pane hidden';
    shiftPane.innerHTML = `
      <div class="ish-topbar">
        <div class="ish-mode-row">
          <button id="btn-ish-new" type="button" class="ish-mini-btn active" title="Rastgele 5 parçalık yeni vardiya">🎲 Vardiya</button>
          <button id="btn-ish-daily" type="button" class="ish-mini-btn" title="Bugünün tarih tohumlu resmi günlük vardiyası">📅 Günlük</button>
          <button id="btn-ish-timer-toggle" type="button" class="ish-mini-btn" title="Süresiz (Rahat) veya 180 sn Süreli (Arcade) vardiya">♾ Rahat</button>
        </div>
        <div class="ish-stats-row">
          <span id="ish-part-pill" class="ish-stat-pill part">Parça 1 / 5</span>
          <span id="ish-credit-pill" class="ish-stat-pill credit">💰 1000 Kr</span>
          <span id="ish-timer-pill" class="ish-stat-pill timer hidden">⏱ 03:00</span>
        </div>
      </div>

      <!-- RESMİ WPS & İMALAT EVRAK DOSYASI -->
      <div id="ish-wps-dossier" class="ish-wps-dossier">
        <div class="wps-doc-header">
          <div>
            <span id="ish-wps-code" class="wps-code">WPS-TR-104/B</span>
            <strong id="ish-serial-no" class="wps-serial">LOT-4812-1</strong>
          </div>
          <span id="ish-destroyed-tag" class="wps-destroyed-tag hidden">✂ TAHRİP EDİLDİ</span>
        </div>
        <div id="ish-service-env" class="wps-service-env"></div>
        <div id="ish-wps-table" class="wps-spec-grid"></div>
        <div id="ish-wps-req" class="wps-req-box"></div>
        <div id="ish-stamp-overlay" class="ish-stamp-overlay hidden"></div>
      </div>

      <!-- MUAYENE ARAÇLARI VE BÜTÇE MALİYETLERİ -->
      <div class="ish-tools-section">
        <div class="ish-sec-title">MUAYENE ARAÇLARI &amp; BÜTÇE</div>
        <div class="ish-tools-grid">
          <button id="btn-ish-tool-visual" type="button" class="ish-tool-btn">
            <span>👁 Görsel &amp; 🔨 Cüruf</span>
            <small id="cost-ish-visual" class="ish-cost free">0 Kr</small>
          </button>
          <button id="btn-ish-tool-wps" type="button" class="ish-tool-btn">
            <span>📈 WPS &amp; 🔥 Termal</span>
            <small id="cost-ish-wps" class="ish-cost">100 Kr</small>
          </button>
          <button id="btn-ish-tool-ndt" type="button" class="ish-tool-btn">
            <span>📡 NDT (RT / UT)</span>
            <small id="cost-ish-ndt" class="ish-cost">200 Kr</small>
          </button>
          <button id="btn-ish-tool-dest" type="button" class="ish-tool-btn destructive">
            <span>◫ Kesit / ⚙ Yük Testi</span>
            <small id="cost-ish-dest" class="ish-cost warn">300 Kr ⚠ Tahrip</small>
          </button>
        </div>

        <!-- Tahribatlı Test Uyarı Onayı (window.confirm bloklaması olmadan oyun içi onay) -->
        <div id="ish-destruct-confirm" class="ish-destruct-confirm hidden">
          <p><strong>⚠ DİKKAT — NUMUNEYİ TAHRİP EDER (300 Kredi):</strong> 3B Kesit, Mikroskop ve Mekanik/3B Yük Testi parçayı kesip kırar. Parça hatalıysa harika kanıttır; ancak <strong>kusursuz parçayı boş yere tahrip ederseniz −75 Puan "Şahit Numune İsrafı"</strong> uygulanır!</p>
          <div class="ish-dc-btns">
            <button id="btn-ish-dc-yes" type="button" class="btn-ish-reject-confirm">✂ Kes &amp; Tahrip Et (300 Kr)</button>
            <button id="btn-ish-dc-no" type="button" class="btn-ghost">Vazgeç</button>
          </div>
        </div>

        <!-- Aktif Muayene Bulgu Günlüğü -->
        <div id="ish-findings-log" class="ish-findings-log"></div>
      </div>

      <!-- FİZİKSEL DAMGA (ONAYLA / REDDET) -->
      <div id="ish-stamp-desk" class="ish-stamp-desk">
        <div class="ish-stamp-buttons">
          <button id="btn-ish-accept" type="button" class="ish-stamp-btn accept">
            <span class="st-ico">✅</span>
            <span><strong>ONAYLA</strong><small>KABUL &amp; SEVK ET</small></span>
          </button>
          <button id="btn-ish-reject" type="button" class="ish-stamp-btn reject">
            <span class="st-ico">❌</span>
            <span><strong>REDDET</strong><small>İADE &amp; RAPORLA</small></span>
          </button>
        </div>

        <div id="ish-reject-drawer" class="ish-reject-drawer hidden">
          <label for="sel-ish-reject-reason">Ret Gerekçesi / Kusur Sınıfı Seçin (+25 Tam İsabet Bonusu):</label>
          <select id="sel-ish-reject-reason"></select>
          <button id="btn-ish-confirm-reject" type="button" class="btn-ish-reject-confirm">🔴 REDDET DAMGASINI VUR ("GÜM!")</button>
        </div>
      </div>

      <!-- Parça Damga Sonrası Kısa Geri Bildirim & Sonraki Parça -->
      <div id="ish-part-feedback" class="ish-part-feedback hidden"></div>

      <!-- VARDİYA SONU KARNESİ + SAHA FELAKETİ GAZETESİ + EMOJİ SKOR KARTI -->
      <div id="ish-summary-card" class="ish-summary-card hidden"></div>
    `;

    this.detectivePanelEl.appendChild(tabsBar);
    this.detectivePanelEl.appendChild(classicWrap);
    this.detectivePanelEl.appendChild(shiftPane);

    this.classicPane = classicWrap;
    this.shiftPane = shiftPane;
    this.btnTabClassic = tabsBar.querySelector('#btn-det-tab-classic');
    this.btnTabShift = tabsBar.querySelector('#btn-det-tab-shift');

    this.btnNewShift = shiftPane.querySelector('#btn-ish-new');
    this.btnDailyShift = shiftPane.querySelector('#btn-ish-daily');
    this.btnTimerToggle = shiftPane.querySelector('#btn-ish-timer-toggle');
    this.partPill = shiftPane.querySelector('#ish-part-pill');
    this.creditPill = shiftPane.querySelector('#ish-credit-pill');
    this.timerPill = shiftPane.querySelector('#ish-timer-pill');

    this.dossierEl = shiftPane.querySelector('#ish-wps-dossier');
    this.toolsSectionEl = shiftPane.querySelector('.ish-tools-section');
    this.wpsCodeEl = shiftPane.querySelector('#ish-wps-code');
    this.serialNoEl = shiftPane.querySelector('#ish-serial-no');
    this.destroyedTagEl = shiftPane.querySelector('#ish-destroyed-tag');
    this.serviceEnvEl = shiftPane.querySelector('#ish-service-env');
    this.wpsTableEl = shiftPane.querySelector('#ish-wps-table');
    this.wpsReqEl = shiftPane.querySelector('#ish-wps-req');
    this.stampOverlayEl = shiftPane.querySelector('#ish-stamp-overlay');

    this.btnToolVisual = shiftPane.querySelector('#btn-ish-tool-visual');
    this.btnToolWps = shiftPane.querySelector('#btn-ish-tool-wps');
    this.btnToolNdt = shiftPane.querySelector('#btn-ish-tool-ndt');
    this.btnToolDest = shiftPane.querySelector('#btn-ish-tool-dest');
    this.costWpsEl = shiftPane.querySelector('#cost-ish-wps');
    this.costNdtEl = shiftPane.querySelector('#cost-ish-ndt');
    this.costDestEl = shiftPane.querySelector('#cost-ish-dest');

    this.destructConfirmEl = shiftPane.querySelector('#ish-destruct-confirm');
    this.btnDcYes = shiftPane.querySelector('#btn-ish-dc-yes');
    this.btnDcNo = shiftPane.querySelector('#btn-ish-dc-no');
    this.findingsLogEl = shiftPane.querySelector('#ish-findings-log');

    this.stampDeskEl = shiftPane.querySelector('#ish-stamp-desk');
    this.btnAccept = shiftPane.querySelector('#btn-ish-accept');
    this.btnReject = shiftPane.querySelector('#btn-ish-reject');
    this.rejectDrawerEl = shiftPane.querySelector('#ish-reject-drawer');
    this.selRejectReason = shiftPane.querySelector('#sel-ish-reject-reason');
    this.btnConfirmReject = shiftPane.querySelector('#btn-ish-confirm-reject');

    this.partFeedbackEl = shiftPane.querySelector('#ish-part-feedback');
    this.summaryCardEl = shiftPane.querySelector('#ish-summary-card');

    if (this.selRejectReason) {
      this.selRejectReason.innerHTML = REJECT_REASONS
        .map((r) => `<option value="${esc(r.id)}">${esc(r.label)}</option>`)
        .join('');
    }

    this._bindEvents();
  }

  _bindEvents() {
    this.btnTabClassic?.addEventListener('click', () => this.setTab('classic'));
    this.btnTabShift?.addEventListener('click', () => this.setTab('shift'));

    this.btnNewShift?.addEventListener('click', () => this.startShift({ daily: false }));
    this.btnDailyShift?.addEventListener('click', () => this.startShift({ daily: true }));
    this.btnTimerToggle?.addEventListener('click', () => {
      this.timedMode = !this.timedMode;
      this.startShift({ daily: this.isDaily, seed: this.isDaily ? this.dailyKey : `shift-${Date.now()}` });
    });

    this.btnToolVisual?.addEventListener('click', () => this.useTool('visual'));
    this.btnToolWps?.addEventListener('click', () => this.useTool('wps_thermal'));
    this.btnToolNdt?.addEventListener('click', () => this.useTool('ndt'));
    this.btnToolDest?.addEventListener('click', () => this.requestDestructiveTool());

    this.btnDcYes?.addEventListener('click', () => this.confirmDestructiveTool());
    this.btnDcNo?.addEventListener('click', () => {
      this.destructConfirmEl?.classList.add('hidden');
    });

    this.btnAccept?.addEventListener('click', () => this.stampDecision('accept'));
    this.btnReject?.addEventListener('click', () => {
      if (this.shiftFinished || this.currentPart()?.decision) return;
      this.pendingRejectOpen = !this.pendingRejectOpen;
      this.rejectDrawerEl?.classList.toggle('hidden', !this.pendingRejectOpen);
    });
    this.btnConfirmReject?.addEventListener('click', () => {
      const reason = this.selRejectReason?.value || REJECT_REASONS[0].id;
      this.stampDecision('reject', reason);
    });
  }

  setTab(tab) {
    const isShift = tab === 'shift';
    this.activeTab = isShift ? 'shift' : 'classic';
    this.btnTabClassic?.classList.toggle('active', !isShift);
    this.btnTabClassic?.setAttribute('aria-selected', String(!isShift));
    this.btnTabShift?.classList.toggle('active', isShift);
    this.btnTabShift?.setAttribute('aria-selected', String(isShift));
    this.classicPane?.classList.toggle('hidden', isShift);
    this.shiftPane?.classList.toggle('hidden', !isShift);

    if (isShift) {
      if (!this.parts.length) {
        this.startShift({ daily: false });
      } else {
        this._syncSceneToCurrentPart();
      }
    } else {
      this._stopTimer();
    }
    this.onTabChange?.(this.activeTab);
    return this.activeTab;
  }

  isShiftActive() {
    return this.activeTab === 'shift';
  }

  currentPart() {
    return this.parts[this.currentIndex] || null;
  }

  startShift({ daily = false, seed = null } = {}) {
    this._stopTimer();
    this.isDaily = Boolean(daily);
    this.dailyKey = getTodayDateKey();
    this.seedStr = seed ? String(seed) : (this.isDaily ? `DAILY-${this.dailyKey}` : `SHIFT-${Date.now()}-${Math.floor(Math.random() * 9999)}`);
    this.credits = this.initialCredits;
    this.currentIndex = 0;
    this.shiftFinished = false;
    this.pendingRejectOpen = false;
    this.lastSummary = null;
    this.parts = generateShiftSpecimens(this.seedStr);

    this.btnNewShift?.classList.toggle('active', !this.isDaily);
    this.btnDailyShift?.classList.toggle('active', this.isDaily);
    if (this.btnTimerToggle) {
      this.btnTimerToggle.textContent = this.timedMode ? '⏱ 180 sn' : '♾ Rahat';
      this.btnTimerToggle.classList.toggle('active', this.timedMode);
    }

    if (this.timedMode) {
      this.timeLeftSec = 180;
      this.timerPill?.classList.remove('hidden');
      this._updateTimerUi();
      this._timerId = setInterval(() => {
        if (!this.isShiftActive() || this.shiftFinished) return;
        this.timeLeftSec = Math.max(0, this.timeLeftSec - 1);
        this._updateTimerUi();
        if (this.timeLeftSec <= 0) {
          this._finishShiftByTimeout();
        }
      }, 1000);
    } else {
      this.timerPill?.classList.add('hidden');
    }

    this.summaryCardEl?.classList.add('hidden');
    this.dossierEl?.classList.remove('hidden');
    this.toolsSectionEl?.classList.remove('hidden');
    this.stampDeskEl?.classList.remove('hidden');
    this._loadPart(0);
    return this.parts;
  }

  _stopTimer() {
    if (this._timerId) {
      clearInterval(this._timerId);
      this._timerId = null;
    }
  }

  _updateTimerUi() {
    if (!this.timerPill) return;
    const m = String(Math.floor(this.timeLeftSec / 60)).padStart(2, '0');
    const s = String(this.timeLeftSec % 60).padStart(2, '0');
    this.timerPill.textContent = `⏱ ${m}:${s}`;
    this.timerPill.classList.toggle('urgent', this.timeLeftSec <= 30);
  }

  _finishShiftByTimeout() {
    this._stopTimer();
    // Karar verilmemiş parçaları zaman aşımı olarak işaretle
    for (const p of this.parts) {
      if (!p.decision) {
        p.decision = 'timeout';
        p.correctDecision = false;
      }
    }
    this._finalizeShift();
  }

  _loadPart(index) {
    this.currentIndex = Math.max(0, Math.min(this.parts.length - 1, index));
    this.pendingRejectOpen = false;
    this.rejectDrawerEl?.classList.add('hidden');
    this.destructConfirmEl?.classList.add('hidden');
    this.partFeedbackEl?.classList.add('hidden');
    this.stampOverlayEl?.classList.add('hidden');
    this.stampOverlayEl.className = 'ish-stamp-overlay hidden';
    this.stampDeskEl?.classList.remove('hidden');

    this._renderHeaderStats();
    this._renderDossier();
    this._renderToolButtons();
    this._renderFindings();
    this._syncSceneToCurrentPart();
  }

  _syncSceneToCurrentPart() {
    const part = this.currentPart();
    if (!part) return;
    this.onLoadSpecimen?.(part.params, part);
  }

  _renderHeaderStats() {
    const part = this.currentPart();
    if (this.partPill && part) {
      this.partPill.textContent = `Parça ${part.partNumber} / ${this.parts.length}`;
    }
    if (this.creditPill) {
      this.creditPill.textContent = `💰 ${this.credits} Kr`;
      this.creditPill.classList.toggle('low', this.credits < 200);
    }
  }

  _renderDossier() {
    const part = this.currentPart();
    if (!part) return;
    const p = part.params;
    const meth = METHODS[p.method];
    const mat = MATERIALS[p.material];
    const pol = POLARITIES[p.polarity];
    const sh = SHIELDING[p.shielding];
    const cons = p.consumable ? CONSUMABLES[p.consumable] : null;
    const pwht = PWHT_OPTIONS[p.pwht || 'NONE'] || PWHT_OPTIONS.NONE;

    if (this.wpsCodeEl) this.wpsCodeEl.textContent = part.wpsCode;
    if (this.serialNoEl) this.serialNoEl.textContent = part.serialNo;
    this.destroyedTagEl?.classList.toggle('hidden', !part.destroyed);
    if (this.serviceEnvEl) {
      this.serviceEnvEl.innerHTML = `<strong>📍 SAHA GÖREVİ:</strong> ${esc(part.serviceEnv)}`;
    }

    let paramSummary = `I = ${p.current} A • v = ${p.speed} mm/s • T_ön = ${p.preheat} °C`;
    if (meth?.solidState && meth.controls) {
      paramSummary = `${meth.controls.current.label}: ${p.current} ${meth.controls.current.unit} • ${meth.controls.speed.label}: ${p.speed} ${meth.controls.speed.unit}`;
      if (meth.usesSlider3 !== false && meth.controls.preheat) {
        paramSummary += ` • ${meth.controls.preheat.label}: ${p.preheat} ${meth.controls.preheat.unit}`;
      }
    } else if (p.method === 'TW') {
      paramSummary = `Şarj: %${p.current} • Aralık: ${p.speed} mm • T_ön: ${p.preheat} °C`;
    } else if (p.method === 'ESW') {
      paramSummary = `I = ${p.current} A • v_dikey = ${p.speed} mm/s • Cüruf = ${p.preheat} mm`;
    } else if (p.method === 'OAW') {
      paramSummary = `Alev Gücü: ${p.current} br • v = ${p.speed} mm/s • T_ön = ${p.preheat} °C`;
    }

    const consLabel = cons ? cons.shortName : (meth?.solidState || meth?.hideArcControls ? 'Sarfsız / Katı Hal' : 'Otojen / Yok');
    const envLabel = (meth?.solidState || ['TW', 'ESW'].includes(p.method))
      ? (p.method === 'DFW' ? 'Vakum Fırını' : p.method === 'ESW' ? 'İletken Cüruf' : 'Atmosfer')
      : `${sh ? sh.shortName : p.shielding}${meth?.usesPolarity && pol ? ' • ' + pol.shortName : ''}`;

    if (this.wpsTableEl) {
      this.wpsTableEl.innerHTML = `
        <div><span>YÖNTEM</span><strong>${esc(meth ? meth.shortName : p.method)}</strong></div>
        <div><span>MALZEME</span><strong>${esc(mat ? mat.shortName : p.material)} (${p.thickness} mm)</strong></div>
        <div><span>SARF / DOLGU</span><strong>${esc(consLabel)}</strong></div>
        <div><span>ORTAM / KUTUP</span><strong>${esc(envLabel)}</strong></div>
        <div class="span-2"><span>KAYITLI REJİM</span><strong>${esc(paramSummary)}</strong></div>
        <div class="span-2"><span>PWHT (ISIL İŞLEM)</span><strong>${esc(pwht.shortName)}</strong></div>
      `;
    }
    if (this.wpsReqEl) {
      this.wpsReqEl.innerHTML = `<strong>📋 ŞARTNAME:</strong> ${esc(part.wpsRequirement)}`;
    }
  }

  _renderToolButtons() {
    const part = this.currentPart();
    if (!part) return;
    const locked = Boolean(part.decision) || this.shiftFinished;

    const setBtn = (btn, costEl, unlocked, cost, defaultTxt) => {
      if (!btn) return;
      btn.classList.toggle('unlocked', unlocked);
      btn.disabled = locked || (!unlocked && this.credits < cost);
      if (costEl) {
        costEl.textContent = unlocked ? '✓ Açık (0 Kr)' : defaultTxt;
      }
    };

    if (this.btnToolVisual) this.btnToolVisual.disabled = locked;
    setBtn(this.btnToolWps, this.costWpsEl, part.unlockedTools.wps_thermal, TOOL_COSTS.wps_thermal, '100 Kr');
    setBtn(this.btnToolNdt, this.costNdtEl, part.unlockedTools.ndt, TOOL_COSTS.ndt, '200 Kr');
    setBtn(this.btnToolDest, this.costDestEl, part.unlockedTools.destructive, TOOL_COSTS.destructive, '300 Kr ⚠ Tahrip');
  }

  _renderFindings() {
    const part = this.currentPart();
    if (!part || !this.findingsLogEl) return;
    const lines = [];
    lines.push(`<div class="ish-find-item"><strong>👁 Görsel (0 Kr):</strong> ${esc(part.visualNote)}</div>`);
    if (part.unlockedTools.wps_thermal) {
      lines.push(`<div class="ish-find-item wps"><strong>📈 WPS &amp; Metalurji (100 Kr):</strong> ${esc(part.wpsAuditNote)}</div>`);
    }
    if (part.unlockedTools.ndt) {
      lines.push(`<div class="ish-find-item ndt"><strong>📡 NDT Röntgen/UT (200 Kr):</strong> RT ve UT A-Scan paneli açıldı (tekrar görmek için tıklayın). <em>Unutmayın: Kissing-bond ve boşluksuz fazlar (σ / Cr₂₃C₆ / kaba tane) RT'de görünmez!</em></div>`);
    }
    if (part.unlockedTools.destructive) {
      lines.push(`<div class="ish-find-item dest"><strong>✂ Tahribatlı Test (300 Kr):</strong> Numune kesildi! 3B Kesit, Mikroskop, Çekme/Charpy ve 💥 3B Yük Testi erişime açıldı.</div>`);
    }
    this.findingsLogEl.innerHTML = lines.join('');
  }

  useTool(tier) {
    const part = this.currentPart();
    if (!part || this.shiftFinished || part.decision) return false;

    if (tier === 'visual') {
      // Cüruf varsa kır ve kamerayı yaklaştır
      this.onOpenTool?.('visual', part);
      this._renderFindings();
      return true;
    }

    if (tier === 'destructive') {
      return this.requestDestructiveTool();
    }

    const cost = TOOL_COSTS[tier] || 0;
    if (!part.unlockedTools[tier]) {
      if (this.credits < cost) return false;
      this.credits -= cost;
      part.unlockedTools[tier] = true;
      this._renderHeaderStats();
      this._renderToolButtons();
      this._renderFindings();
    }
    this.onOpenTool?.(tier, part);
    return true;
  }

  requestDestructiveTool() {
    const part = this.currentPart();
    if (!part || this.shiftFinished || part.decision) return false;
    if (part.unlockedTools.destructive) {
      this.onOpenTool?.('destructive', part);
      return true;
    }
    if (this.credits < TOOL_COSTS.destructive) return false;
    this.destructConfirmEl?.classList.remove('hidden');
    return true;
  }

  confirmDestructiveTool() {
    const part = this.currentPart();
    if (!part || this.shiftFinished || part.decision) return false;
    this.destructConfirmEl?.classList.add('hidden');
    if (!part.unlockedTools.destructive) {
      if (this.credits < TOOL_COSTS.destructive) return false;
      this.credits -= TOOL_COSTS.destructive;
      part.unlockedTools.destructive = true;
      part.destroyed = true;
      this.destroyedTagEl?.classList.remove('hidden');
      this._renderHeaderStats();
      this._renderToolButtons();
      this._renderFindings();
    }
    this.onOpenTool?.('destructive', part);
    return true;
  }

  /**
   * Müfettiş mührü vurur: decision = 'accept' | 'reject'
   */
  stampDecision(decision, rejectReason = null) {
    const part = this.currentPart();
    if (!part || this.shiftFinished || part.decision) return null;

    const isAccept = decision === 'accept';
    part.decision = isAccept ? 'accept' : 'reject';
    part.rejectReason = isAccept ? null : (rejectReason || REJECT_REASONS[0].id);
    part.correctDecision = isAccept ? part.shouldAccept : !part.shouldAccept;
    part.reasonMatched = !isAccept && !part.shouldAccept && part.validReasons.includes(part.rejectReason);
    part.wastedValidSample = Boolean(part.shouldAccept && part.destroyed);
    part.falseAcceptDisaster = Boolean(!part.shouldAccept && isAccept);

    // "GÜM!" sesi + ekran sarsıntısı + mühür animasyonu
    this.audio?.playInspectorStamp?.(isAccept);
    this.scene?.triggerShake?.(0.58, 0.22);

    if (this.stampOverlayEl) {
      this.stampOverlayEl.textContent = isAccept ? 'ONAYLANDI • SEVK' : 'REDDEDİLDİ • İADE';
      this.stampOverlayEl.className = `ish-stamp-overlay ${isAccept ? 'accept' : 'reject'} stamp-slam`;
    }

    this.pendingRejectOpen = false;
    this.rejectDrawerEl?.classList.add('hidden');
    this.destructConfirmEl?.classList.add('hidden');
    this.stampDeskEl?.classList.add('hidden');
    this._renderToolButtons();

    const isLast = this.currentIndex >= this.parts.length - 1;
    this._renderPartFeedback(part, isLast);
    return part;
  }

  _renderPartFeedback(part, isLast) {
    if (!this.partFeedbackEl) return;
    const ok = part.correctDecision;
    let badgeTxt = ok ? '✓ DOĞRU KARAR (+200 Puan)' : (part.falseAcceptDisaster ? '💥 HATALI ONAY — SAHA FELAKETİ RİSKİ!' : '✗ HATALI RET (Sağlam Parça İade Edildi)');
    if (part.reasonMatched) badgeTxt += ' • +25 Kusur Sınıfı Bonusu';
    if (part.wastedValidSample) badgeTxt += ' • ⚠ Şahit Numune İsrafı (−75 Puan)';

    this.partFeedbackEl.className = `ish-part-feedback ${ok && !part.wastedValidSample ? 'ok' : part.falseAcceptDisaster ? 'fail' : 'warn'}`;
    this.partFeedbackEl.innerHTML = `
      <div class="ish-pf-head">${esc(badgeTxt)}</div>
      <p class="ish-pf-body">${esc(part.truthSummary)}</p>
      <button id="btn-ish-next-part" type="button" class="btn-primary">
        ${isLast ? '📊 Vardiya Karnesini & Gazeteyi Gör' : `▶ Sıradaki Numuneyi Getir (${part.partNumber + 1}/${this.parts.length})`}
      </button>
    `;
    this.partFeedbackEl.classList.remove('hidden');
    this.partFeedbackEl.querySelector('#btn-ish-next-part')?.addEventListener('click', () => {
      if (isLast) this._finalizeShift();
      else this._loadPart(this.currentIndex + 1);
    });
  }

  nextPart() {
    if (this.currentIndex >= this.parts.length - 1) {
      return this._finalizeShift();
    }
    this._loadPart(this.currentIndex + 1);
    return this.currentPart();
  }

  _finalizeShift() {
    this._stopTimer();
    this.shiftFinished = true;
    this.partFeedbackEl?.classList.add('hidden');
    this.dossierEl?.classList.add('hidden');
    this.toolsSectionEl?.classList.add('hidden');
    this.stampDeskEl?.classList.add('hidden');

    let correctCount = 0;
    let reasonBonus = 0;
    let wastePenalty = 0;
    let wasteCount = 0;
    let disasterPenalty = 0;
    const disasters = [];
    const emojis = [];

    for (const p of this.parts) {
      if (p.correctDecision) {
        correctCount++;
        if (p.reasonMatched) reasonBonus += 25;
        if (p.wastedValidSample) {
          emojis.push('⚠️');
        } else if (p.destroyed) {
          emojis.push('🛠️');
        } else {
          emojis.push('🟩');
        }
      } else {
        if (p.falseAcceptDisaster) {
          disasters.push(p);
          disasterPenalty += 150;
          emojis.push('💥');
        } else {
          emojis.push('🟥');
        }
      }
      if (p.wastedValidSample) {
        wasteCount++;
        wastePenalty += 75;
      }
    }

    const baseScore = correctCount * 200;
    const creditBonus = Math.round(this.credits * 0.15);
    const totalScore = Math.max(0, baseScore + reasonBonus + creditBonus - wastePenalty - disasterPenalty);

    let rank = 'C';
    let rankTitle = 'Stajyer Denetçi — Yeniden Eğitim Gerekli';
    if (correctCount === this.parts.length && disasters.length === 0 && wasteCount === 0) {
      rank = 'S';
      rankTitle = 'Başmüfettiş — Kusursuz Kalite Otoritesi';
    } else if (totalScore >= 850 && disasters.length === 0) {
      rank = 'A';
      rankTitle = 'Kıdemli Kaynak Kalite Mühendisi';
    } else if (totalScore >= 580 && disasters.length <= 1) {
      rank = 'B';
      rankTitle = 'Saha Kalite Kontrol Mühendisi';
    }

    const modeTag = this.isDaily ? `📅 Günlük Vardiya #${this.dailyKey}` : '🎲 Standart Vardiya';
    const emojiRow = emojis.join('');
    const shareText =
      `🛃 Kaynak Teknolojileri Lab v4.0 — Kalite Kontrol Vardiyası\n` +
      `${modeTag} | Rütbe: ${rank} (${totalScore} Puan)\n` +
      `${emojiRow}  ${correctCount}/${this.parts.length} Doğru • 💰 ${this.credits} Kr Kaldı • 🗞 ${disasters.length} Saha Felaketi`;

    this.lastSummary = {
      rank,
      rankTitle,
      totalScore,
      correctCount,
      totalParts: this.parts.length,
      remainingCredits: this.credits,
      wasteCount,
      disastersCount: disasters.length,
      emojiRow,
      shareText
    };

    if (disasters.length > 0) {
      this.audio?.playDisasterPaper?.();
    } else if (rank === 'S' || rank === 'A') {
      this.audio?.playSuccessFanfare?.();
    }

    this._renderSummaryCard(this.lastSummary, disasters);
    this.onShiftFinish?.(this.lastSummary);
    return this.lastSummary;
  }

  _renderSummaryCard(sum, disasters) {
    if (!this.summaryCardEl) return;

    const newspaperHtml = disasters.length
      ? `
        <div class="ish-newspaper" role="alert">
          <div class="np-masthead">
            <span>🗞 MÜHENDİSLİK POSTASI</span>
            <small>SAHA FELAKETİ ÖZEL BASKISI</small>
          </div>
          ${disasters.map((d) => `
            <article class="np-article">
              <h4>${esc(d.disasterHeadline || 'HATALI ONAYLANAN KAYNAK SAHADA KIRILDI!')}</h4>
              <p>${esc(d.disasterStory || d.truthSummary)}</p>
              <span class="np-meta">Dosya: ${esc(d.wpsCode)} (${esc(d.serialNo)}) — Kaçırılan Kök Neden</span>
            </article>
          `).join('')}
        </div>
      `
      : `
        <div class="ish-zero-disaster">
          🛡️ <strong>SIFIR SAHA FELAKETİ!</strong> Hiçbir kusurlu parça müşteriye sızmadı.
        </div>
      `;

    this.summaryCardEl.innerHTML = `
      <div class="ish-sum-head">
        <div>
          <span class="ish-sum-kicker">VARDİYA SONU KARNESİ</span>
          <h3>${esc(sum.rankTitle)}</h3>
        </div>
        <div class="ish-rank-seal rank-${sum.rank.toLowerCase()}">${esc(sum.rank)}</div>
      </div>

      <div class="ish-emoji-strip">
        <span class="ish-emojis">${sum.emojiRow}</span>
        <strong>${sum.totalScore} Puan</strong>
      </div>

      <div class="ish-sum-metrics">
        <div><span>Doğru Karar</span><strong>${sum.correctCount} / ${sum.totalParts}</strong></div>
        <div><span>Artan Bütçe</span><strong>💰 ${sum.remainingCredits} Kr</strong></div>
        <div><span>Numune İsrafı</span><strong>${sum.wasteCount} Adet</strong></div>
        <div><span>Saha Felaketi</span><strong>${sum.disastersCount} Adet</strong></div>
      </div>

      ${newspaperHtml}

      <div class="ish-sum-actions">
        <button id="btn-ish-copy-score" type="button" class="btn-primary">📋 Emoji Skor Kartını Kopyala</button>
        <div class="ish-sum-subactions">
          <button id="btn-ish-replay-new" type="button" class="btn-secondary">🎲 Yeni Vardiya</button>
          <button id="btn-ish-replay-daily" type="button" class="btn-secondary">📅 Günlük Vardiya</button>
        </div>
      </div>
    `;
    this.summaryCardEl.classList.remove('hidden');

    const copyBtn = this.summaryCardEl.querySelector('#btn-ish-copy-score');
    copyBtn?.addEventListener('click', async () => {
      let copied = false;
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(sum.shareText);
          copied = true;
        }
      } catch (_) { /* fallback */ }
      if (!copied) {
        try {
          const ta = document.createElement('textarea');
          ta.value = sum.shareText;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
          copied = true;
        } catch (_) {}
      }
      if (copyBtn) {
        copyBtn.textContent = copied ? '✓ Panoya Kopyalandı!' : '✓ Skor Kartı Hazır';
      }
    });

    this.summaryCardEl.querySelector('#btn-ish-replay-new')?.addEventListener('click', () => this.startShift({ daily: false }));
    this.summaryCardEl.querySelector('#btn-ish-replay-daily')?.addEventListener('click', () => this.startShift({ daily: true }));
    this.summaryCardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

export default InspectorShiftController;
