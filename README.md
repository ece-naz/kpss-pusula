# KPSS Pusula — Veri Odaklı KPSS Hazırlık & Tercih Platformu

KPSS **Lisans (P3)**, **Ön Lisans (P93)** ve **Ortaöğretim (P94)** adayları için geliştirilmiş; puan hesaplama, 130 dakikalık sınav kronometresi, darboğaz analizi, akıllı tercih simülatörü, 30 tercih listesi, nitelik kodu çözücü, kurum maaş karşılaştırma rehberi, hata kumbarası, bilgi kartları ve çevrimdışı PWA desteği sunan modern web uygulaması.

## Öne Çıkan Özellikler

- **Seviye Ayrımı & Kişiselleştirme:** İlk girişte veya üst bardan tek tıkla **Lisans (P3)**, **Ön Lisans (P93)**, **Ortaöğretim (P94)** ve mezuniyet bölümü seçimi; kişiye özel isimle hitap ve Açık/Koyu tema.
- **Ana Panel (Dashboard):** Sınav düzeyine göre canlı geri sayım sayacı, hedef puan ilerleme çubuğu, haftalık çalışma özeti ve 4 maddelik güncel ilan özet kartları.
- **Puan, 130 Dk Kronometre, Darboğaz Analizi & Hedef Net Planlayıcı:**
  - 4 yanlış 1 doğru kuralıyla anlık P3/P93/P94 puan hesaplama.
  - Ders bazlı süre takibi, son 15 dk sesli uyarısı ve tam ekran **Odak Modu** bulunan 130 dakikalık sınav kronometresi.
  - Recharts destekli dinamik **Konu-Net Darboğaz Analizi** ve tersine **Hedef Net Planlayıcı**.
- **Akıllı Tercih Simülatörü & 30 Tercih Listem:** Mevcut puan ve bölüme göre yerleşme ihtimali (*Yüksek %80+*, *Sınırda %50-%79*, *Düşük*), sürükle-bırak 30 tercih sıralama, risk dengesi analizi ve **PDF / Yazdır** çıktısı.
- **Taban Puanlar, Kontenjan & Nitelik Kodu Çözücü:** 42 kadroluk filtrelenebilir veri tabanı, kodların üzerine gelindiğinde anlık açıklama, entegre sözlük ve dışarıdan ÖSYM `.csv`/`.json` içe aktarma.
- **Kurum Maaş & Çalışma Şartları Rehberi:** 18 kamu kurumunun başlangıç maaş aralığı, vardiya, tayin kolaylığı ve yükselme imkanlarını 4 kuruma kadar yan yana karşılaştırma.
- **Ders Takip & Düzenlenebilir Akıllı Program:** Darboğaz derslerine ağırlık veren haftalık plan oluşturucu, oturum ekleme/düzenleme/silme, günlük hatırlatma bildirimleri.
- **Hata Kumbarası, Bilgi Kartları & Günlük 5 Soruluk Quiz:** Aralıklı tekrar kuyruğu, çevrilebilir flashcard'lar ve günlük seri (streak) takibi.
- **PWA & Veri Yedekleme:** Çevrimdışı çalışan Service Worker, telefona kurulum rehberi, JSON yedek indir/geri yükle.

## Teknoloji Yığını

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS 4
- **Grafikler & İkonlar:** Recharts, Lucide React
- **Kalıcılık & PWA:** `localStorage`, Web Notifications API, Service Worker (`public/sw.js`), Web App Manifest (`public/manifest.json`)

## Kurulum ve Çalıştırma

```bash
npm install
npm run dev
```

### Test ve Üretim Derlemesi

```bash
npm test
npm run build
```

## Yayınlama (Vercel / Netlify)

Proje kökünde `vercel.json` ve `netlify.toml` hazır olarak bulunur:
- **Vercel:** GitHub reposunu bağlayıp doğrudan deploy edin (`Build: npm run build`, `Output: dist`).
- **Netlify:** GitHub reposunu bağlayın veya `npm run build` sonrası `dist/` klasörünü [app.netlify.com/drop](https://app.netlify.com/drop) üzerine sürükleyip bırakın.
