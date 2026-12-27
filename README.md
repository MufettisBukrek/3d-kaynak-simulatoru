# 3B Kaynak Teknolojileri Laboratuvarı & Sınav Vaka Simülatörü

Kaynak teknolojileri ve metalurji eğitimi için tarayıcı tabanlı, etkileşimli 3B simülatör. Kurulum gerektirmeden doğrudan modern tarayıcılarda çalışır; tüm kütüphaneler (`Three.js r170` ve `OrbitControls`) yerel olarak paketlenmiştir.

## Canlı Demo

🔗 [https://mufettisbukrek.github.io/3d-kaynak-simulatoru/](https://mufettisbukrek.github.io/3d-kaynak-simulatoru/)

## Öne Çıkan Özellikler

- **14 Kaynak Yöntemi**
  - **Ergitme ve Direnç (10):** SMAW, TIG, MIG/MAG, PAW, FCAW, SAW, EBW, LBW, OAW, RSW
  - **Katı Hal (4):** FSW (Sürtünme Karıştırma), EXW (Patlamalı Kaynak), FRW (Döner Sürtünme), DFW (Difüzyon Kaynağı)
- **13 Malzeme & Heterojen Çift**
  - Yüksek ve düşük karbonlu çelikler, östenitik (AISI 304), dubleks (2205) ve ferritik (AISI 430) paslanmaz çelikler, Al 2024-T6, Ti-6Al-4V, pirinç, soğuk şekillendirilmiş (simetrik ve asimetrik %30 / %45) metaller, farklı metal çiftleri (Karbon Çeliği + AISI 304, Çelik + Alüminyum geçiş levhası, W–Cu).
- **3 Çalışma Modu**
  - **Serbest 3B Laboratuvar:** Akım/enerji, ilerleme hızı, ön ısıtma, kutuplama ve koruyucu ortam parametreleriyle canlı deneme ortamı.
  - **Sınav Vaka Modu (20 Vaka / 2000 Puan):** Rubrik tabanlı otomatik değerlendirme ve metalurjik geri bildirim.
  - **Arıza Dedektifi (8 Vaka / 800 Puan):** Adli metalurji senaryolarında 2 aşamalı teşhis (kök neden + çözüm).
- **Gelişmiş Analiz ve Muayene Araçları**
  - **Canlı Enine Kesit & 2B Sertlik–Mesafe (ITAB/HAZ) Grafiği:** A/B referans eğrisi sabitleme, asimetrik profil ve FSW "W" sertlik eğrisi desteği.
  - **Sanal Optik Metalografi Mikroskobu:** Kesit yüzeyine tıklayarak veya araç çubuğundan `200× / 500×` büyütmeli prosedürel mikroyapı incelemesi.
  - **Tahribatsız Muayene (NDT):** Röntgen (RT) negatif film görünümü ve `0–100 mm` interaktif problu Ultrasonik (UT A-Scan) osiloskop.
  - **FLIR Termal Kamera (IR) Görünümü:** `25 °C – 1500+ °C` dinamik izoterm haritası.
  - **Prosedürel Kaynak Sesi:** Harici ses dosyası olmadan Web Audio API ile 14 yönteme özgü sentez.

## Yerel Çalıştırma

Uygulama ES modülleri kullandığı için yerel bir HTTP sunucusuyla çalıştırılması gerekir:

```bash
python -m http.server 8000
```

Ardından tarayıcıda `http://localhost:8000` adresini açın.

## Proje Dosya Yapısı

```text
├── .nojekyll
├── README.md
├── index.html
├── style.css
├── app.js
├── data.js
├── charts.js
├── scene3d.js
├── audio.js
├── microscope.js
├── ndt.js
└── lib/
    ├── three.module.min.js
    └── OrbitControls.js
```
