# 3B Kaynak Teknolojileri Laboratuvarı & Sınav Vaka Simülatörü — v4.0

Kaynak teknolojileri, kaynak metalurjisi ve tahribatlı/tahribatsız muayene eğitimi için tarayıcı tabanlı, etkileşimli 3B mühendislik oyunu ve simülatörü. Sıfır harici ses/model bağımlılığıyla doğrudan modern tarayıcılarda çalışır; tüm 3B kütüphaneler (`Three.js r170` ve `OrbitControls`) yerel olarak paketlenmiştir.

## Canlı Demo

🔗 [https://mufettisbukrek.github.io/3d-kaynak-simulatoru/](https://mufettisbukrek.github.io/3d-kaynak-simulatoru/)

## v4.0 Yenilikleri ("Oyunlaştırma & Usta Eli" Paketi)

- **Faz 1 — "Usta Eli" Manuel Kaynak & Otomatik Kararan Maske (`manual_weld.js`):** Otomatik akışı bozmayan `[🤖 Otomatik | 🥽 Usta Eli]` seçici; **Yeşil / Kehribar** filtreli ADF kaynak camı (DIN 3 → 11) ve kıvılcım HUD'u. `SMAW`, `TIG`, `MIG/MAG`, `FCAW`, `OAW`, `PAW` yöntemlerinde fare/dokunmatik ile ilerleme hızı, yanal merkezleme, kombo sayacı, havuz sarkması/delinme (`burn_through`), `SMAW` elektrot erimesi ve yapışma/silkeleyerek kurtarma (`stick`), `TIG` ritmik tel daldırma (`dab`) ve tungsten teması (`tungsten_inclusion`). Makine çevrimli yöntemlerde (`SAW`, `EXW`, `EBW`, `LBW`, `RSW`, `FSW`, `FRW`, `DFW`, `CW`, `HPW`, `TW`, `USW`, `ESW`) etkileşimli operatör tetikleme konsolu sunulur; üretilen tüm el kusurları 3B dikiş/kesit, NDT (RT/UT) ve Mekanik Teste canlı yansır.
- **Faz 2 — "Kalite Kontrol Vardiyası" (`inspector_shift.js`):** Arıza Dedektifi içinde `[🔍 Adli Vakalar (8) | 🛃 Kalite Kontrol Vardiyası]` sekmesi. 16 şablonluk havuzdan seçilen **5 parçalık vardiya** + resmi **WPS & İmalat Fişi**; **1.000 Kredi** muayene bütçesi (Görsel `0 Kr`, WPS/Termal `100 Kr`, NDT `200 Kr`, Tahribatlı Kesit/Mikroskop/Yük Testi `300 Kr` + tahrip uyarısı), Süresiz/Süreli (`180 sn`) mod, `ONAYLA` / `REDDET` fiziksel mühür damgası (`"GÜM!"` sesi + sarsıntı), hatalı onayda **Saha Felaketi Gazete Kupürü**, `S/A/B/C` Başmüfettiş rütbesi, **📅 Günlük Vardiya** ve panoya kopyalanan Wordle tarzı emoji skor kartı.
- **Faz 3 — 3B Sahne Üstü Hidrolik Yük & Kırılma Testi (`stresstest3d.js`):** `💥 3B Yük Testi` ile kaynatılan parça doğrudan 3B sahnede U-bükme, ray tekerlek darbe (`TW`), eksenel mil eğme (`FRW/HPW`) veya arayüz ayırma yüküne sokulur. Sağlam kaynakta **"ISO 5173 / SAHA YÜK TESTİ GEÇTİ"**, kusurlu/gevrek kaynakta `mechtest.js` ile uyumlu *hit-stop*, keskin `"ÇAAAT!"` kırılma sesi, parçacık sıçraması ve **FZ / CGHAZ** bölgesinden gerçek 3B ayrılma gerçekleşir; test kapatıldığında sahne kayıpsız eski haline döner.
- **Prosedürel Web Audio SFX & Game Juice (`audio.js`, `scene3d.js`):** Maske iniş/kalkış, kombo uyumlu ark cızırtısı, 50 Hz trafo yapışma uğultusu, TIG tel daldırma & tungsten teması, delinme, mühür `"GÜM!"`, gazete darbesi, hidrolik esneme, gevrek kırılma, başarı fanfarı ve `prefers-reduced-motion` uyumlu kamera sarsıntısı.

## v3.0 Özellikleri (Korundu & Geliştirildi)

- **Sade / Uzman Arayüz Modu (`localStorage` kalıcı):** Üst çubuktaki tek tık anahtarıyla varsayılan **Sade** (ders/projektör) modunda 3 adımlı sol akış (*Kurulum → Temel Parametreler → Kaynak & Canlı Değerler*), bağlama duyarlı sahne hapı (`Kesit`, `Termal (IR)`, ilgili yöntemde `Çarpılma / Cüruf Kır`), kompakt sertlik profili ve bloklamayan ilk açılış rehber şeridi sunulur. **Uzman** modunda PWHT, kutuplama, koruyucu gaz, kamera açıları, tam telemetri ve analiz özeti eksiksiz açılır.
- **Açık / Koyu Tema (Sınıf Projektörü Desteği):** Tek tık anahtarıyla yüksek kontrastlı açık tema (`#f4f6f9` / `#ffffff` / koyu arduvaz metin) ve koyu tema arasında anlık geçiş yapılır; ölçüm tuvalleri (sertlik, NDT, diyagramlar, mekanik test, mikroskop) her iki temada da koyu yüksek kontrastlı enstrüman çerçevesinde korunur.
- **Modern Tasarım Sistemi & Kalabalıksız Üst Çubuk:** Dağınık üst butonlar tek bir **"Analiz & Laboratuvar"** açılır menüsünde toplandı; iç içe kenarlıklar ve ağır gölgeler kaldırıldı, `tabular-nums` tipografik hiyerarşi ile `100dvh` yatay tablet (`1280×620`, `1024×600`) ve mobil (`390×844`) uyumu yenilendi.
- **14 Maddelik Akademik & Metalurjik Hakem Revizyonu (Korundu & Bütünleşti):**
  - Vaka 12/15 elektrot-dolgu düzeltmeleri (`E2209`/`ER2209`, `E309L`/`ER309L`) ve Schaeffler koordinat ↔ etiket ortak karar fonksiyonu
  - Vaka 25 (ESW) için `650 °C` menevişleme vs. `~910 °C` normalizasyon ayrımı ve Vaka 2 FZ vs. CGHAZ sertlik ayrımı
  - Ti-6Al-4V `β`-transus (`~995 °C`), Vaka 20 DFW Kelvin hesabı (`~610 °C / 883 K`), Al 2024-T6 çökelti çözünmesi / aşırı yaşlanma ve LBW serbest elektron yansıma açıklaması
  - Vaka 1/13 Al 2024 ergitme uyarısı, AISI 304 `σ` fazı, Duplex 2205 TWI (`0,5–2,5 kJ/mm`), AISI 430 kısmi tane sınırı martenziti, Vaka 23 Termit ray ön ısıtması (`750–1000 °C`) ve kissing bond UT düşük genlikli sinyal gerçekçiliği

## Öne Çıkan Özellikler

- **19 Kaynak Yöntemi**
  - **Ergitme ve Direnç (10):** SMAW, TIG, MIG/MAG, PAW, FCAW, SAW, EBW, LBW, OAW, RSW
  - **Kimyasal / Cüruf Dirençli Ergitme (2):** TW (Alüminotermik / Termit Kaynağı — `Fe₂O₃ + 2Al`, ~2700 °C ray/ağır profil döküm), ESW (Elektrocuruf Kaynağı — dikey tek paso 40–150 mm kalın çelik, iletken cüruf direnci, su soğutmalı bakır pabuçlar & PWHT tokluk iyileştirmesi)
  - **Katı Hal — SSW (7):** FSW (Sürtünme Karıştırma), EXW (Patlamalı Kaynak), FRW (Döner Sürtünme), DFW (Vakum Difüzyon), CW (Soğuk Basınç — `E ≈ 0`, ITAB yok), HPW (Sıcak Basınç — `0,70–0,85 T_erg` DRX sıcak yığılma), USW (Ultrasonik Kaynak — 20–40 kHz sonotrod titreşimi, ITAB ve IMC olmadan ince Al–Cu / batarya tırnağı)
- **13 Malzeme & Heterojen Çift**
  - Yüksek ve düşük karbonlu çelikler, östenitik (AISI 304), dubleks (2205) ve ferritik (AISI 430) paslanmaz çelikler, Al 2024-T6, Ti-6Al-4V, pirinç (Cu–Zn), soğuk şekillendirilmiş (simetrik ve asimetrik %30 / %45) metaller, heterojen çiftler (Karbon Çeliği + AISI 304, Çelik + Alüminyum geçiş levhası, W–Cu).
- **Sarf Malzemeler, Örtü/Toz Tipleri & 3B Tungsten Geometrisi**
  - **SMAW / SAW:** Bazik (E7018), Rutil (E6013), Selülozik (E6010), Dubleks (E2209) ve Heterojen Geçiş (E309L) örtülü elektrotlar ile Bazik/Rutil tozaltı flaksları; 3B elektrot örtü rengi, cüruf kalınlığı ve sıçrama yoğunluğu farkları.
  - **TIG / MIG / FCAW:** Malzemeye uygun ve uyumsuz dolgu telleri (ER70S-6, ER308L, ER309L aşırı alaşımlı geçiş teli, ER2209 dubleks, ER4043, ERTi-5 vb.).
  - **TIG Tungsten Seçimi:** `1,6 mm` (sivri / DCEN), `2,4 mm` (yuvarlatılmış / AC) ve `4,0–6,4 mm` (künt / DCEP) 3B uç geometrisi; hatalı DCEP + ince tungsten seçiminde canlı uç erimesi ve havuzda tungsten kalıntısı.
- **PWHT (Kaynak Sonrası Isıl İşlem) Motoru**
  - `650 °C` Gerilim Giderme / Menevişleme (`Ac₁` altı — kalıntı gerilmeyi azaltır, martenziti yumuşatır; kaba taneleri inceltmez), `~910 °C` Normalizasyon (`Ac₃` üstü + havada soğuma — ESW kaba döküm ve dev CGHAZ tanelerini gerçekten inceltir) ve `T6 Yeniden Yaşlandırma` (Al 2024-T6) seçenekleri.
  - Gerçek metalurjik tepkiler: Yüksek karbonlu çelikte martenzit menevişleme ve tokluk artışı, ESW'de `~910 °C` normalizasyonla tane inceltme, Al 2024-T6 ITAB toparlanması, AISI 304 duyarlılaşma (Cr₂₃C₆) ve uzun bekletme σ fazı uyarısı, Dubleks 2205 TWI (`0,5–2,5 kJ/mm`) faz dengesi / σ fazı riski ve Ferritik AISI 430 iri ferrit + kısmi tane sınırı martenziti davranışı.
- **Canlı İleri Metalurji Diyagramları**
  - **Schaeffler–Bystram Diyagramı:** Ana metal(ler), dolgu teli ve canlı `%D` seyrelme vektörüyle `Cr_eş` / `Ni_eş` havuz noktası, güvenli `Ö + %5–10 δ-Ferrit` penceresi ve martenzit/sıcak çatlak sınırları.
  - **Mini CCT / Sürekli Soğuma (`Δt 8/5`) & PWHT Çevrimi:** Kritik dönüşüm burunları (Martenzit `M_s`, Beynit/Perlit, Cr₂₃C₆, σ fazı, Al₂Cu overaging) ve kesikli PWHT ısıl işlem adımı.
- **Sanal Tahribatlı Mekanik Test İstasyonu**
  - **Enine Çekme Testi (`σ–ε`):** Canlı çekme ve kopma animasyonu, kopma yeri (Ana Metal / ITAB / Kaynak Dikişi) ve kırılma modu (sünek / gevrek), `R_m` (MPa) ve kopma uzaması (`%ε`).
  - **Charpy V-Çentik Darbe Testi (Joule):** Ana Metal vs FZ vs ITAB darbe enerjisi kıyaslaması, `27 J` mühendislik eşiği ve PWHT öncesi/sonrası tokluk değişimi.
- **2B ↔ 3B İmleç Senkronu, Mikroskop, NDT ve FLIR Termal**
  - **2B Sertlik–Mesafe (ITAB/HAZ) Grafiği ↔ 3B Kesit Probu:** Grafikte imleç gezdirdikçe 3B canlı kesit yüzeyinde eşzamanlı prob halkası kayar; tıklanan bölge doğrudan Sanal Mikroskopta açılır. A/B referans eğrisi sabitleme ve sınav ideal çözüm kıyaslaması desteklenir.
  - **Sanal Optik Metalografi Mikroskobu (`200× / 500×`):** 3B kesit yüzeyine tıklayarak veya araç çubuğundan prosedürel mikroyapı incelemesi.
  - **Tahribatsız Muayene (NDT):** Negatif Röntgen (RT) filmi (tıklama ve dokunmatik parmakla sürükleme destekli) + senkronize `0–100 mm` Ultrasonik (UT A-Scan) osiloskop.
  - **FLIR Termal Kamera (IR):** `25 °C – 2750 °C` dinamik Ironbow izoterm haritası (Rosenthal hareketli kaynak, RSW punta, CW soğuk plastik deformasyon `~35–50 °C`, USW ultrasonik sürtünme `~130–280 °C`, HPW indüksiyon sıcak yığılma `~950–1150 °C`, ESW dikey cüruf banyosu `~1700–1950 °C`, TW alüminotermik döküm `~2600–2750 °C`, FRW sürtünme düzlemi, DFW vakum fırını ve EXW şok cephesi) + 3B açısal çarpılma ve etkileşimli cüruf çekici (`SMAW/FCAW/SAW/TW Al₂O₃`).
  - **Prosedürel Kaynak Sesi:** Harici ses dosyası olmadan Web Audio API ile 19 yönteme özgü gerçek zamanlı ses sentezi.
- **3 Çalışma Modu & Mobil/Dizüstü Uyumlu Arayüz**
  - **Serbest 3B Laboratuvar**, **Sınav Vaka Modu (25 Vaka / 2500 Puan + İdeal A/B Kıyaslama)** ve **Arıza Dedektifi (8 Adli Metalurji Vakası / 800 Puan)**.
  - Masaüstü (`1920×1080`), dizüstü (`1366×768`) ve mobil (`390×844`) ekranlara uyarlanmış HUD, yapışık Mobil Mini Kaynak Barı ve tek parmakla sayfa kaydırma için 3B döndürme/kaydırma kilidi.

## Yerel Çalıştırma

Uygulama ES modülleri kullandığı için yerel bir HTTP sunucusuyla çalıştırılması gerekir:

```bash
python -m http.server 8000
```

Ardından tarayıcıda `http://localhost:8000` adresini açın.

## Proje Dosya Yapısı

```text
├── .nojekyll
├── LICENSE
├── README.md
├── index.html
├── manifest.json
├── style.css
├── app.js
├── data.js
├── charts.js
├── scene3d.js
├── audio.js
├── manual_weld.js
├── inspector_shift.js
├── stresstest3d.js
├── microscope.js
├── ndt.js
├── metallurgy.js
├── mechtest.js
├── icons/
└── lib/
    ├── three.module.min.js
    └── OrbitControls.js
```

## Lisans

Bu proje [MIT Lisansı](./LICENSE) altında lisanslanmıştır.
